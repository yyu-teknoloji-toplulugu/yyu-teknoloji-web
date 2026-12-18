import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import {
  EventStatus,
  MembershipStatus,
  RegistrationStatus,
} from "@prisma/client";
import {
  extractQrToken,
  formatQrPayload,
  generateQrToken,
} from "../common/utils/slug.util";
import { PrismaService } from "../prisma/prisma.service";

@Injectable()
export class RegistrationsService {
  constructor(private readonly prisma: PrismaService) {}

  async registerForEvent(eventId: string, userId: string) {
    return this.prisma.$transaction(async (tx) => {
      const user = await tx.user.findUnique({
        where: { id: userId },
        select: {
          id: true,
          isActive: true,
          membership: {
            select: { id: true, status: true },
          },
        },
      });

      if (
        !user ||
        !user.isActive ||
        user.membership?.status !== MembershipStatus.ACTIVE
      ) {
        throw new ForbiddenException(
          "Etkinliğe katılmak için onaylı ve aktif topluluk üyeliğiniz bulunmalıdır.",
        );
      }

      // Son kontenjan yarış durumunu önlemek için etkinlik satırını kilitle
      await tx.$queryRaw`SELECT id FROM "events" WHERE id = ${eventId} FOR UPDATE`;

      const event = await tx.event.findUnique({
        where: { id: eventId },
        select: {
          id: true,
          title: true,
          slug: true,
          startsAt: true,
          location: true,
          capacity: true,
          status: true,
          _count: {
            select: {
              registrations: {
                where: { status: { not: RegistrationStatus.CANCELLED } },
              },
            },
          },
        },
      });

      if (!event) {
        throw new NotFoundException("Etkinlik bulunamadı.");
      }

      if (
        event.status === EventStatus.CANCELLED ||
        event.status === EventStatus.COMPLETED
      ) {
        throw new BadRequestException("Bu etkinlik için kayıtlar kapalıdır.");
      }

      const existing = await tx.eventRegistration.findUnique({
        where: { eventId_userId: { eventId, userId } },
        select: { id: true, status: true, qrToken: true },
      });

      if (existing && existing.status !== RegistrationStatus.CANCELLED) {
        throw new ConflictException("Bu etkinliğe zaten kayıtlısınız.");
      }

      if (
        event.capacity !== null &&
        event._count.registrations >= event.capacity
      ) {
        throw new BadRequestException("Etkinlik kontenjanı dolmuştur.");
      }

      const qrToken = generateQrToken();
      const registration = existing
        ? await tx.eventRegistration.update({
            where: { id: existing.id },
            data: {
              status: RegistrationStatus.REGISTERED,
              qrToken,
              checkedInAt: null,
              checkedInById: null,
            },
            select: {
              id: true,
              eventId: true,
              qrToken: true,
              status: true,
              createdAt: true,
            },
          })
        : await tx.eventRegistration.create({
            data: {
              eventId,
              userId,
              qrToken,
            },
            select: {
              id: true,
              eventId: true,
              qrToken: true,
              status: true,
              createdAt: true,
            },
          });

      return {
        ...registration,
        qrPayload: formatQrPayload(event.id, registration.qrToken),
        event: {
          id: event.id,
          title: event.title,
          slug: event.slug,
          startsAt: event.startsAt,
          location: event.location,
        },
      };
    });
  }

  async getMyRegistrations(userId: string) {
    const registrations = await this.prisma.eventRegistration.findMany({
      where: {
        userId,
        status: { not: RegistrationStatus.CANCELLED },
      },
      orderBy: { event: { startsAt: "asc" } },
      select: {
        id: true,
        qrToken: true,
        status: true,
        checkedInAt: true,
        createdAt: true,
        event: {
          select: {
            id: true,
            title: true,
            slug: true,
            location: true,
            startsAt: true,
            endsAt: true,
            status: true,
            coverImageUrl: true,
          },
        },
      },
    });

    return registrations.map((item) => ({
      ...item,
      qrPayload: formatQrPayload(item.event.id, item.qrToken),
    }));
  }

  async checkInByQr(
    eventId: string,
    rawQrInput: string,
    staffUserId: string,
    ipHash: string | null,
  ) {
    const token = extractQrToken(rawQrInput);
    if (!token) {
      throw new BadRequestException("Geçersiz QR bilet kodu.");
    }

    return this.prisma.$transaction(async (tx) => {
      // Eşzamanlı QR okutma yarış durumunu önlemek için bilet satırını kilitle
      await tx.$queryRaw`SELECT id FROM "event_registrations" WHERE "qr_token" = ${token} FOR UPDATE`;

      const registration = await tx.eventRegistration.findUnique({
        where: { qrToken: token },
        select: {
          id: true,
          eventId: true,
          status: true,
          checkedInAt: true,
          event: {
            select: {
              status: true,
            },
          },
          user: {
            select: {
              id: true,
              fullName: true,
              email: true,
              department: true,
              studentNumber: true,
              isActive: true,
              membership: {
                select: { status: true },
              },
            },
          },
        },
      });

      if (!registration) {
        throw new NotFoundException("Geçersiz QR bilet kodu.");
      }

      if (registration.eventId !== eventId) {
        throw new BadRequestException(
          "Bu QR bilet seçili etkinliğe ait değildir.",
        );
      }

      if (registration.event.status === EventStatus.CANCELLED) {
        throw new BadRequestException("Bu etkinlik iptal edilmiştir.");
      }

      if (registration.status === RegistrationStatus.CANCELLED) {
        throw new BadRequestException("Bu etkinlik kaydı iptal edilmiştir.");
      }

      if (
        !registration.user.isActive ||
        registration.user.membership?.status === MembershipStatus.SUSPENDED ||
        registration.user.membership?.status === MembershipStatus.REVOKED
      ) {
        throw new ForbiddenException(
          "Katılımcının topluluk üyeliği aktif değil.",
        );
      }

      if (registration.status === RegistrationStatus.ATTENDED) {
        return {
          alreadyCheckedIn: true,
          status: registration.status,
          checkedInAt: registration.checkedInAt,
          attendee: {
            id: registration.user.id,
            fullName: registration.user.fullName,
            email: registration.user.email,
            department: registration.user.department,
            studentNumber: registration.user.studentNumber,
          },
        };
      }

      const now = new Date();
      const claim = await tx.eventRegistration.updateMany({
        where: {
          id: registration.id,
          status: RegistrationStatus.REGISTERED,
        },
        data: {
          status: RegistrationStatus.ATTENDED,
          checkedInAt: now,
          checkedInById: staffUserId,
        },
      });

      if (claim.count !== 1) {
        const latest = await tx.eventRegistration.findUnique({
          where: { id: registration.id },
          select: { status: true, checkedInAt: true },
        });
        return {
          alreadyCheckedIn: true,
          status: latest?.status ?? RegistrationStatus.ATTENDED,
          checkedInAt: latest?.checkedInAt ?? registration.checkedInAt,
          attendee: {
            id: registration.user.id,
            fullName: registration.user.fullName,
            email: registration.user.email,
            department: registration.user.department,
            studentNumber: registration.user.studentNumber,
          },
        };
      }

      await tx.auditLog.create({
        data: {
          actorId: staffUserId,
          action: "EVENT_CHECK_IN",
          entityType: "event_registration",
          entityId: registration.id,
          ipHash,
          metadata: { eventId, attendeeId: registration.user.id },
        },
      });

      return {
        alreadyCheckedIn: false,
        status: RegistrationStatus.ATTENDED,
        checkedInAt: now,
        attendee: {
          id: registration.user.id,
          fullName: registration.user.fullName,
          email: registration.user.email,
          department: registration.user.department,
          studentNumber: registration.user.studentNumber,
        },
      };
    });
  }
}

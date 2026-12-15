import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { EventStatus, RegistrationStatus } from "@prisma/client";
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
      const registration = await tx.eventRegistration.findUnique({
        where: { qrToken: token },
        select: {
          id: true,
          eventId: true,
          status: true,
          checkedInAt: true,
          user: {
            select: {
              id: true,
              fullName: true,
              email: true,
              department: true,
              studentNumber: true,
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

      if (registration.status === RegistrationStatus.CANCELLED) {
        throw new BadRequestException("Bu etkinlik kaydı iptal edilmiştir.");
      }

      if (registration.status === RegistrationStatus.ATTENDED) {
        return {
          alreadyCheckedIn: true,
          status: registration.status,
          checkedInAt: registration.checkedInAt,
          attendee: registration.user,
        };
      }

      const now = new Date();
      const updated = await tx.eventRegistration.update({
        where: { id: registration.id },
        data: {
          status: RegistrationStatus.ATTENDED,
          checkedInAt: now,
          checkedInById: staffUserId,
        },
        select: {
          status: true,
          checkedInAt: true,
        },
      });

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
        status: updated.status,
        checkedInAt: updated.checkedInAt,
        attendee: registration.user,
      };
    });
  }
}

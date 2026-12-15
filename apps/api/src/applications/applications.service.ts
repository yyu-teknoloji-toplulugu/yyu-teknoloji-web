import { BadRequestException, Injectable } from "@nestjs/common";
import { ApplicationType } from "@prisma/client";
import { PrismaService } from "../prisma/prisma.service";
import { CreateApplicationDto } from "./dto/create-application.dto";

@Injectable()
export class ApplicationsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(dto: CreateApplicationDto) {
    if (dto.type === ApplicationType.COMMITTEE && !dto.committeeId) {
      throw new BadRequestException(
        "Komite başvuruları için komite seçimi zorunludur.",
      );
    }

    if (dto.committeeId) {
      const committee = await this.prisma.committee.findUnique({
        where: { id: dto.committeeId },
        select: { id: true, isActive: true },
      });
      if (!committee || !committee.isActive) {
        throw new BadRequestException("Seçilen komite bulunamadı veya pasif.");
      }
    }

    const application = await this.prisma.application.create({
      data: {
        type: dto.type,
        fullName: dto.fullName.trim(),
        email: dto.email.trim().toLowerCase(),
        phone: dto.phone?.trim(),
        studentNumber: dto.studentNumber?.trim(),
        department: dto.department.trim(),
        grade: dto.grade.trim(),
        motivation: dto.motivation.trim(),
        committeeId: dto.committeeId,
      },
      select: {
        id: true,
        type: true,
        status: true,
        createdAt: true,
      },
    });

    return application;
  }
}

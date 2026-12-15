import { Injectable, NotFoundException } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";

@Injectable()
export class CommitteesService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll() {
    return this.prisma.committee.findMany({
      where: { isActive: true },
      orderBy: { name: "asc" },
      select: {
        id: true,
        name: true,
        slug: true,
        description: true,
        iconName: true,
        lead: {
          select: {
            id: true,
            fullName: true,
            avatarUrl: true,
          },
        },
      },
    });
  }

  async findBySlug(slug: string) {
    const committee = await this.prisma.committee.findUnique({
      where: { slug },
      select: {
        id: true,
        name: true,
        slug: true,
        description: true,
        iconName: true,
        isActive: true,
        lead: {
          select: {
            id: true,
            fullName: true,
            avatarUrl: true,
          },
        },
        events: {
          take: 5,
          orderBy: { startsAt: "desc" },
          select: {
            id: true,
            title: true,
            slug: true,
            startsAt: true,
            status: true,
          },
        },
      },
    });

    if (!committee || !committee.isActive) {
      throw new NotFoundException("Komite bulunamadı.");
    }

    return committee;
  }
}

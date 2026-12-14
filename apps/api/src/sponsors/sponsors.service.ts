import { Injectable } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";

@Injectable()
export class SponsorsService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll() {
    return this.prisma.sponsor.findMany({
      where: { isActive: true },
      orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
      select: {
        id: true,
        name: true,
        logoUrl: true,
        websiteUrl: true,
        tier: true,
      },
    });
  }
}

import { Injectable } from "@nestjs/common";
import { PaginationQueryDto } from "../common/dto/pagination-query.dto";
import { PrismaService } from "../prisma/prisma.service";

@Injectable()
export class AnnouncementsService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(query: PaginationQueryDto) {
    const skip = (query.page - 1) * query.limit;
    const where = query.search
      ? {
          OR: [
            { title: { contains: query.search, mode: "insensitive" as const } },
            { content: { contains: query.search, mode: "insensitive" as const } },
          ],
        }
      : {};

    const [items, total] = await Promise.all([
      this.prisma.announcement.findMany({
        where,
        skip,
        take: query.limit,
        orderBy: [{ isPinned: "desc" }, { publishedAt: "desc" }],
        select: {
          id: true,
          title: true,
          slug: true,
          content: true,
          isPinned: true,
          publishedAt: true,
          author: {
            select: {
              id: true,
              fullName: true,
            },
          },
        },
      }),
      this.prisma.announcement.count({ where }),
    ]);

    return {
      data: items,
      meta: {
        page: query.page,
        limit: query.limit,
        total,
        totalPages: Math.ceil(total / query.limit),
      },
    };
  }
}

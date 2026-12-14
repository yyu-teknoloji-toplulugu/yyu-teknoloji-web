import { Injectable, NotFoundException } from "@nestjs/common";
import { Prisma } from "@prisma/client";
import { PrismaService } from "../prisma/prisma.service";
import { EventsQueryDto } from "./dto/events-query.dto";

@Injectable()
export class EventsService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(query: EventsQueryDto) {
    const skip = (query.page - 1) * query.limit;
    const where: Prisma.EventWhereInput = {
      ...(query.status ? { status: query.status } : {}),
      ...(query.search
        ? {
            OR: [
              { title: { contains: query.search, mode: "insensitive" } },
              { summary: { contains: query.search, mode: "insensitive" } },
              { location: { contains: query.search, mode: "insensitive" } },
            ],
          }
        : {}),
    };

    const [items, total] = await Promise.all([
      this.prisma.event.findMany({
        where,
        skip,
        take: query.limit,
        orderBy: { startsAt: "asc" },
        select: {
          id: true,
          title: true,
          slug: true,
          summary: true,
          location: true,
          coverImageUrl: true,
          startsAt: true,
          endsAt: true,
          capacity: true,
          status: true,
          committee: {
            select: { id: true, name: true, slug: true },
          },
          _count: {
            select: { registrations: true },
          },
        },
      }),
      this.prisma.event.count({ where }),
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

  async findBySlug(slug: string) {
    const event = await this.prisma.event.findUnique({
      where: { slug },
      select: {
        id: true,
        title: true,
        slug: true,
        summary: true,
        description: true,
        location: true,
        coverImageUrl: true,
        startsAt: true,
        endsAt: true,
        capacity: true,
        status: true,
        committee: {
          select: { id: true, name: true, slug: true },
        },
        _count: {
          select: { registrations: true },
        },
      },
    });

    if (!event) {
      throw new NotFoundException("Etkinlik bulunamadı.");
    }

    return event;
  }
}

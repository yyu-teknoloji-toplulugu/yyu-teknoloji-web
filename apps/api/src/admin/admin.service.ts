import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { ApplicationStatus, BlogPostStatus, Role } from "@prisma/client";
import { AuthenticatedUser } from "../common/decorators/current-user.decorator";
import { PaginationQueryDto } from "../common/dto/pagination-query.dto";
import { calculateReadingTime, slugifyTr } from "../common/utils/slug.util";
import { PrismaService } from "../prisma/prisma.service";
import { CreateAnnouncementDto } from "./dto/admin-announcement.dto";
import { CreateEventDto, UpdateEventDto } from "./dto/admin-event.dto";
import { CreateBlogPostDto, UpdateBlogPostDto } from "./dto/blog-post.dto";
import { ReviewApplicationDto } from "./dto/review-application.dto";

@Injectable()
export class AdminService {
  constructor(private readonly prisma: PrismaService) {}

  async listBlogPosts(actor: AuthenticatedUser, query: PaginationQueryDto) {
    const skip = (query.page - 1) * query.limit;
    const where = {
      ...(actor.role === Role.EDITOR ? { authorId: actor.id } : {}),
      ...(query.search
        ? { title: { contains: query.search, mode: "insensitive" as const } }
        : {}),
    };

    const [items, total] = await Promise.all([
      this.prisma.blogPost.findMany({
        where,
        skip,
        take: query.limit,
        orderBy: { updatedAt: "desc" },
        select: {
          id: true,
          title: true,
          slug: true,
          status: true,
          readingTimeMinutes: true,
          publishedAt: true,
          updatedAt: true,
          author: { select: { id: true, fullName: true } },
          category: { select: { id: true, name: true } },
        },
      }),
      this.prisma.blogPost.count({ where }),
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

  async createBlogPost(
    actor: AuthenticatedUser,
    dto: CreateBlogPostDto,
    ipHash: string | null,
  ) {
    const requestedStatus = dto.status ?? BlogPostStatus.DRAFT;
    if (
      actor.role === Role.EDITOR &&
      requestedStatus === BlogPostStatus.PUBLISHED
    ) {
      throw new ForbiddenException(
        "Editör rolü yazıyı doğrudan yayınlayamaz; incelemeye (IN_REVIEW) gönderebilir.",
      );
    }

    const baseSlug = slugifyTr(dto.title);
    const uniqueSlug = `${baseSlug}-${Date.now().toString(36)}`;
    const readingTimeMinutes = calculateReadingTime(dto.contentMd);

    const post = await this.prisma.blogPost.create({
      data: {
        title: dto.title.trim(),
        slug: uniqueSlug,
        excerpt: dto.excerpt.trim(),
        contentMd: dto.contentMd,
        coverImageUrl: dto.coverImageUrl,
        categoryId: dto.categoryId,
        status: requestedStatus,
        readingTimeMinutes,
        authorId: actor.id,
        publishedAt:
          requestedStatus === BlogPostStatus.PUBLISHED ? new Date() : null,
        tags: dto.tagIds?.length
          ? { create: dto.tagIds.map((tagId) => ({ tagId })) }
          : undefined,
      },
      select: {
        id: true,
        title: true,
        slug: true,
        status: true,
        readingTimeMinutes: true,
        publishedAt: true,
      },
    });

    await this.writeAudit(
      actor.id,
      "BLOG_POST_CREATE",
      "blog_post",
      post.id,
      ipHash,
      { status: post.status },
    );
    return post;
  }

  async updateBlogPost(
    actor: AuthenticatedUser,
    postId: string,
    dto: UpdateBlogPostDto,
    ipHash: string | null,
  ) {
    const existing = await this.prisma.blogPost.findUnique({
      where: { id: postId },
      select: { id: true, authorId: true, status: true },
    });

    if (!existing) {
      throw new NotFoundException("Blog yazısı bulunamadı.");
    }

    if (actor.role === Role.EDITOR) {
      if (existing.authorId !== actor.id) {
        throw new ForbiddenException(
          "Yalnızca kendi blog yazılarınızı düzenleyebilirsiniz.",
        );
      }
      if (dto.status === BlogPostStatus.PUBLISHED) {
        throw new ForbiddenException(
          "Editör rolü yazıyı doğrudan yayınlayamaz.",
        );
      }
    }

    const nextStatus = dto.status ?? existing.status;
    const updated = await this.prisma.blogPost.update({
      where: { id: postId },
      data: {
        ...(dto.title ? { title: dto.title.trim() } : {}),
        ...(dto.excerpt ? { excerpt: dto.excerpt.trim() } : {}),
        ...(dto.contentMd
          ? {
              contentMd: dto.contentMd,
              readingTimeMinutes: calculateReadingTime(dto.contentMd),
            }
          : {}),
        ...(dto.coverImageUrl !== undefined
          ? { coverImageUrl: dto.coverImageUrl }
          : {}),
        ...(dto.categoryId !== undefined ? { categoryId: dto.categoryId } : {}),
        ...(dto.status ? { status: dto.status } : {}),
        ...(nextStatus === BlogPostStatus.PUBLISHED &&
        existing.status !== BlogPostStatus.PUBLISHED
          ? { publishedAt: new Date() }
          : {}),
      },
      select: {
        id: true,
        title: true,
        slug: true,
        status: true,
        readingTimeMinutes: true,
        publishedAt: true,
        updatedAt: true,
      },
    });

    await this.writeAudit(
      actor.id,
      "BLOG_POST_UPDATE",
      "blog_post",
      updated.id,
      ipHash,
      { status: updated.status },
    );
    return updated;
  }

  async deleteBlogPost(
    actor: AuthenticatedUser,
    postId: string,
    ipHash: string | null,
  ) {
    const existing = await this.prisma.blogPost.findUnique({
      where: { id: postId },
      select: { id: true },
    });
    if (!existing) {
      throw new NotFoundException("Blog yazısı bulunamadı.");
    }

    await this.prisma.blogPost.delete({ where: { id: postId } });
    await this.writeAudit(
      actor.id,
      "BLOG_POST_DELETE",
      "blog_post",
      postId,
      ipHash,
    );
    return { deleted: true };
  }

  async createEvent(
    actor: AuthenticatedUser,
    dto: CreateEventDto,
    ipHash: string | null,
  ) {
    const uniqueSlug = `${slugifyTr(dto.title)}-${Date.now().toString(36)}`;
    const event = await this.prisma.event.create({
      data: {
        title: dto.title.trim(),
        slug: uniqueSlug,
        summary: dto.summary.trim(),
        description: dto.description,
        location: dto.location.trim(),
        coverImageUrl: dto.coverImageUrl,
        startsAt: new Date(dto.startsAt),
        endsAt: dto.endsAt ? new Date(dto.endsAt) : null,
        capacity: dto.capacity,
        committeeId: dto.committeeId,
        createdById: actor.id,
      },
      select: {
        id: true,
        title: true,
        slug: true,
        startsAt: true,
        status: true,
      },
    });

    await this.writeAudit(actor.id, "EVENT_CREATE", "event", event.id, ipHash);
    return event;
  }

  async updateEvent(
    actor: AuthenticatedUser,
    eventId: string,
    dto: UpdateEventDto,
    ipHash: string | null,
  ) {
    const existing = await this.prisma.event.findUnique({
      where: { id: eventId },
      select: { id: true },
    });
    if (!existing) {
      throw new NotFoundException("Etkinlik bulunamadı.");
    }

    const updated = await this.prisma.event.update({
      where: { id: eventId },
      data: {
        ...(dto.title ? { title: dto.title.trim() } : {}),
        ...(dto.summary ? { summary: dto.summary.trim() } : {}),
        ...(dto.description ? { description: dto.description } : {}),
        ...(dto.location ? { location: dto.location.trim() } : {}),
        ...(dto.status ? { status: dto.status } : {}),
        ...(dto.capacity !== undefined ? { capacity: dto.capacity } : {}),
      },
      select: {
        id: true,
        title: true,
        slug: true,
        status: true,
        updatedAt: true,
      },
    });

    await this.writeAudit(
      actor.id,
      "EVENT_UPDATE",
      "event",
      updated.id,
      ipHash,
    );
    return updated;
  }

  async createAnnouncement(
    actor: AuthenticatedUser,
    dto: CreateAnnouncementDto,
    ipHash: string | null,
  ) {
    const uniqueSlug = `${slugifyTr(dto.title)}-${Date.now().toString(36)}`;
    const announcement = await this.prisma.announcement.create({
      data: {
        title: dto.title.trim(),
        slug: uniqueSlug,
        content: dto.content,
        isPinned: dto.isPinned ?? false,
        authorId: actor.id,
      },
      select: {
        id: true,
        title: true,
        slug: true,
        isPinned: true,
        publishedAt: true,
      },
    });

    await this.writeAudit(
      actor.id,
      "ANNOUNCEMENT_CREATE",
      "announcement",
      announcement.id,
      ipHash,
    );
    return announcement;
  }

  async listApplications(query: PaginationQueryDto) {
    const skip = (query.page - 1) * query.limit;
    const [items, total] = await Promise.all([
      this.prisma.application.findMany({
        skip,
        take: query.limit,
        orderBy: { createdAt: "desc" },
        select: {
          id: true,
          type: true,
          fullName: true,
          email: true,
          department: true,
          grade: true,
          motivation: true,
          status: true,
          reviewNote: true,
          createdAt: true,
          committee: { select: { id: true, name: true } },
        },
      }),
      this.prisma.application.count(),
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

  async reviewApplication(
    actor: AuthenticatedUser,
    applicationId: string,
    dto: ReviewApplicationDto,
    ipHash: string | null,
  ) {
    const existing = await this.prisma.application.findUnique({
      where: { id: applicationId },
      select: { id: true },
    });
    if (!existing) {
      throw new NotFoundException("Başvuru bulunamadı.");
    }

    if (dto.status === ApplicationStatus.PENDING) {
      throw new ForbiddenException(
        "Başvuru inceleme durumu APPROVED veya REJECTED olmalıdır.",
      );
    }

    const updated = await this.prisma.application.update({
      where: { id: applicationId },
      data: {
        status: dto.status,
        reviewNote: dto.reviewNote?.trim(),
        reviewedById: actor.id,
        reviewedAt: new Date(),
      },
      select: {
        id: true,
        status: true,
        reviewNote: true,
        reviewedAt: true,
      },
    });

    await this.writeAudit(
      actor.id,
      "APPLICATION_REVIEW",
      "application",
      updated.id,
      ipHash,
      { status: updated.status },
    );
    return updated;
  }

  async listAuditLogs(query: PaginationQueryDto) {
    const skip = (query.page - 1) * query.limit;
    const [items, total] = await Promise.all([
      this.prisma.auditLog.findMany({
        skip,
        take: query.limit,
        orderBy: { createdAt: "desc" },
        select: {
          id: true,
          action: true,
          entityType: true,
          entityId: true,
          metadata: true,
          createdAt: true,
          actor: { select: { id: true, fullName: true, role: true } },
        },
      }),
      this.prisma.auditLog.count(),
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

  private async writeAudit(
    actorId: string,
    action: string,
    entityType: string,
    entityId: string,
    ipHash: string | null,
    metadata?: Record<string, unknown>,
  ): Promise<void> {
    await this.prisma.auditLog.create({
      data: {
        actorId,
        action,
        entityType,
        entityId,
        ipHash,
        metadata: metadata ? (metadata as object) : undefined,
      },
    });
  }
}

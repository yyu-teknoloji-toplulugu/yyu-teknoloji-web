import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { ApplicationStatus, BlogPostStatus, Role } from "@prisma/client";
import { AuthenticatedUser } from "../common/decorators/current-user.decorator";
import { PaginationQueryDto } from "../common/dto/pagination-query.dto";
import {
  maskEmail,
  maskPhone,
  maskStudentNumber,
} from "../common/utils/mask.util";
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
        contentType: dto.contentType,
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
        ...(dto.contentType ? { contentType: dto.contentType } : {}),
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

  async getDashboardSummary(actor: AuthenticatedUser) {
    const canViewAuditLogs =
      actor.role === Role.SUPER_ADMIN || actor.role === Role.BOARD_MEMBER;

    const [
      totalEvents,
      upcomingEvents,
      pendingApplications,
      draftPosts,
      inReviewPosts,
      publishedPosts,
      totalAnnouncements,
      activeMembers,
      recentAuditLogs,
    ] = await Promise.all([
      this.prisma.event.count(),
      this.prisma.event.count({ where: { status: "UPCOMING" } }),
      this.prisma.application.count({ where: { status: ApplicationStatus.PENDING } }),
      this.prisma.blogPost.count({ where: { status: BlogPostStatus.DRAFT } }),
      this.prisma.blogPost.count({ where: { status: BlogPostStatus.IN_REVIEW } }),
      this.prisma.blogPost.count({ where: { status: BlogPostStatus.PUBLISHED } }),
      this.prisma.announcement.count(),
      this.prisma.user.count({ where: { isActive: true } }),
      canViewAuditLogs
        ? this.prisma.auditLog.findMany({
            take: 5,
            orderBy: { createdAt: "desc" },
            select: {
              id: true,
              action: true,
              entityType: true,
              entityId: true,
              createdAt: true,
              actor: { select: { id: true, fullName: true, role: true } },
            },
          })
        : Promise.resolve([]),
    ]);

    return {
      counts: {
        totalEvents,
        upcomingEvents,
        pendingApplications,
        blog: {
          draft: draftPosts,
          inReview: inReviewPosts,
          published: publishedPosts,
        },
        totalAnnouncements,
        activeMembers,
      },
      recentAuditLogs,
    };
  }

  async listEvents(query: PaginationQueryDto) {
    const skip = (query.page - 1) * query.limit;
    const where = query.search
      ? {
          OR: [
            { title: { contains: query.search, mode: "insensitive" as const } },
            { location: { contains: query.search, mode: "insensitive" as const } },
          ],
        }
      : {};

    const [items, total] = await Promise.all([
      this.prisma.event.findMany({
        where,
        skip,
        take: query.limit,
        orderBy: { startsAt: "desc" },
        select: {
          id: true,
          title: true,
          slug: true,
          location: true,
          startsAt: true,
          endsAt: true,
          capacity: true,
          status: true,
          committee: { select: { id: true, name: true } },
          _count: { select: { registrations: true } },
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

  async deleteEvent(
    actor: AuthenticatedUser,
    eventId: string,
    ipHash: string | null,
  ) {
    const existing = await this.prisma.event.findUnique({
      where: { id: eventId },
      select: { id: true, title: true },
    });
    if (!existing) {
      throw new NotFoundException("Etkinlik bulunamadı.");
    }

    await this.prisma.event.delete({ where: { id: eventId } });
    await this.writeAudit(actor.id, "EVENT_DELETE", "event", eventId, ipHash, {
      title: existing.title,
    });
    return { deleted: true };
  }

  async listAnnouncements(query: PaginationQueryDto) {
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
          isPinned: true,
          publishedAt: true,
          author: { select: { id: true, fullName: true } },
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

  async deleteAnnouncement(
    actor: AuthenticatedUser,
    announcementId: string,
    ipHash: string | null,
  ) {
    const existing = await this.prisma.announcement.findUnique({
      where: { id: announcementId },
      select: { id: true, title: true },
    });
    if (!existing) {
      throw new NotFoundException("Duyuru bulunamadı.");
    }

    await this.prisma.announcement.delete({ where: { id: announcementId } });
    await this.writeAudit(
      actor.id,
      "ANNOUNCEMENT_DELETE",
      "announcement",
      announcementId,
      ipHash,
      { title: existing.title },
    );
    return { deleted: true };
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

  async listApplications(actor: AuthenticatedUser, query: PaginationQueryDto) {
    const skip = (query.page - 1) * query.limit;
    const isCommitteeLead = actor.role === Role.COMMITTEE_LEAD;
    const where = isCommitteeLead ? { committee: { leadId: actor.id } } : {};

    const [items, total] = await Promise.all([
      this.prisma.application.findMany({
        where,
        skip,
        take: query.limit,
        orderBy: { createdAt: "desc" },
        select: {
          id: true,
          type: true,
          fullName: true,
          email: true,
          phone: true,
          studentNumber: true,
          department: true,
          grade: true,
          motivation: true,
          status: true,
          reviewNote: true,
          createdAt: true,
          committee: { select: { id: true, name: true } },
        },
      }),
      this.prisma.application.count({ where }),
    ]);

    const data = isCommitteeLead
      ? items.map((item) => ({
          ...item,
          email: maskEmail(item.email),
          phone: maskPhone(item.phone),
          studentNumber: maskStudentNumber(item.studentNumber),
        }))
      : items;

    return {
      data,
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

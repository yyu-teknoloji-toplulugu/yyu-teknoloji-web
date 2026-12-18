import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import {
  ApplicationStatus,
  ApplicationType,
  BlogPostStatus,
  EmailTemplateType,
  MembershipStatus,
  Prisma,
  Role,
} from "@prisma/client";
import { AuthenticatedUser } from "../common/decorators/current-user.decorator";
import { PaginationQueryDto } from "../common/dto/pagination-query.dto";
import {
  maskEmail,
  maskPhone,
  maskStudentNumber,
} from "../common/utils/mask.util";
import { calculateReadingTime, slugifyTr } from "../common/utils/slug.util";
import { generateOneTimeToken } from "../common/utils/token.util";
import { MailService } from "../mail/mail.service";
import { PrismaService } from "../prisma/prisma.service";
import {
  CreateAnnouncementDto,
  UpdateAnnouncementDto,
} from "./dto/admin-announcement.dto";
import { CreateEventDto, UpdateEventDto } from "./dto/admin-event.dto";
import {
  ListMembersQueryDto,
  UpdateMembershipStatusDto,
} from "./dto/admin-member.dto";
import { CreateBlogPostDto, UpdateBlogPostDto } from "./dto/blog-post.dto";
import { ReviewApplicationDto } from "./dto/review-application.dto";

@Injectable()
export class AdminService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly mailService: MailService,
  ) {}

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

  async getBlogPostById(actor: AuthenticatedUser, postId: string) {
    const post = await this.prisma.blogPost.findUnique({
      where: { id: postId },
      select: {
        id: true,
        title: true,
        slug: true,
        excerpt: true,
        contentMd: true,
        coverImageUrl: true,
        contentType: true,
        status: true,
        readingTimeMinutes: true,
        publishedAt: true,
        createdAt: true,
        updatedAt: true,
        authorId: true,
        author: { select: { id: true, fullName: true } },
        category: { select: { id: true, name: true, slug: true } },
        tags: {
          select: {
            tag: { select: { id: true, name: true, slug: true } },
          },
        },
      },
    });

    if (!post) {
      throw new NotFoundException("Blog yazısı bulunamadı.");
    }

    if (actor.role === Role.EDITOR && post.authorId !== actor.id) {
      throw new ForbiddenException(
        "Yalnızca kendi blog yazılarınızı görüntüleyebilirsiniz.",
      );
    }

    return {
      ...post,
      tags: post.tags.map((item) => item.tag),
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

  async updateAnnouncement(
    actor: AuthenticatedUser,
    announcementId: string,
    dto: UpdateAnnouncementDto,
    ipHash: string | null,
  ) {
    const existing = await this.prisma.announcement.findUnique({
      where: { id: announcementId },
      select: { id: true },
    });
    if (!existing) {
      throw new NotFoundException("Duyuru bulunamadı.");
    }

    const updated = await this.prisma.announcement.update({
      where: { id: announcementId },
      data: {
        ...(dto.title !== undefined ? { title: dto.title.trim() } : {}),
        ...(dto.content !== undefined ? { content: dto.content } : {}),
        ...(dto.isPinned !== undefined ? { isPinned: dto.isPinned } : {}),
      },
      select: {
        id: true,
        title: true,
        slug: true,
        content: true,
        isPinned: true,
        publishedAt: true,
        updatedAt: true,
      },
    });

    await this.writeAudit(
      actor.id,
      "ANNOUNCEMENT_UPDATE",
      "announcement",
      updated.id,
      ipHash,
      { isPinned: updated.isPinned },
    );
    return updated;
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
    if (dto.status === ApplicationStatus.PENDING) {
      throw new ForbiddenException(
        "Başvuru inceleme durumu APPROVED veya REJECTED olmalıdır.",
      );
    }

    const now = new Date();
    const txResult = await this.prisma.$transaction(async (tx) => {
      const existing = await tx.application.findUnique({
        where: { id: applicationId },
        include: { membership: true },
      });
      if (!existing) {
        throw new NotFoundException("Başvuru bulunamadı.");
      }

      const wasAlreadySameStatus = existing.status === dto.status;

      const updated = await tx.application.update({
        where: { id: applicationId },
        data: {
          status: dto.status,
          reviewNote: dto.reviewNote?.trim(),
          reviewedById: actor.id,
          reviewedAt: now,
        },
        select: {
          id: true,
          status: true,
          reviewNote: true,
          reviewedAt: true,
        },
      });

      let rawActivationToken: string | null = null;
      let membershipId: string | null = existing.membership?.id ?? null;

      if (existing.type === ApplicationType.MEMBERSHIP) {
        const normalizedEmail = existing.email.trim().toLowerCase();

        if (dto.status === ApplicationStatus.APPROVED) {
          const byEmail = await tx.membership.findUnique({
            where: { email: normalizedEmail },
          });

          if (byEmail && byEmail.status === MembershipStatus.ACTIVE) {
            membershipId = byEmail.id;
            if (!byEmail.applicationId) {
              await tx.membership.update({
                where: { id: byEmail.id },
                data: { applicationId: existing.id },
              });
            }
          } else {
            const membership = byEmail
              ? await tx.membership.update({
                  where: { id: byEmail.id },
                  data: {
                    applicationId: byEmail.applicationId ?? existing.id,
                    fullName: existing.fullName,
                    studentNumber: existing.studentNumber,
                    department: existing.department,
                    status: MembershipStatus.ACTIVATION_PENDING,
                    approvedAt: byEmail.approvedAt ?? now,
                    approvedById: byEmail.approvedById ?? actor.id,
                    revokedAt: null,
                    suspendedAt: null,
                  },
                })
              : await tx.membership.create({
                  data: {
                    applicationId: existing.id,
                    email: normalizedEmail,
                    fullName: existing.fullName,
                    studentNumber: existing.studentNumber,
                    department: existing.department,
                    status: MembershipStatus.ACTIVATION_PENDING,
                    approvedAt: now,
                    approvedById: actor.id,
                  },
                });
            membershipId = membership.id;

            // Tekrarlanan onaylarda gereksiz yeni token & tekrar e-postası oluşturma
            if (!wasAlreadySameStatus) {
              await tx.accountActivationToken.updateMany({
                where: {
                  membershipId: membership.id,
                  usedAt: null,
                  revokedAt: null,
                },
                data: { revokedAt: now },
              });

              const { rawToken, tokenHash } = generateOneTimeToken();
              await tx.accountActivationToken.create({
                data: {
                  membershipId: membership.id,
                  tokenHash,
                  expiresAt: new Date(now.getTime() + 24 * 60 * 60 * 1000),
                  createdById: actor.id,
                },
              });
              rawActivationToken = rawToken;
            }
          }
        } else if (dto.status === ApplicationStatus.REJECTED) {
          const byEmail =
            existing.membership ??
            (await tx.membership.findUnique({
              where: { email: normalizedEmail },
            }));
          if (byEmail && byEmail.status !== MembershipStatus.ACTIVE) {
            await tx.membership.update({
              where: { id: byEmail.id },
              data: {
                status: MembershipStatus.REVOKED,
                revokedAt: now,
                statusReason: "Üyelik başvurusu reddedildi.",
              },
            });
            await tx.accountActivationToken.updateMany({
              where: {
                membershipId: byEmail.id,
                usedAt: null,
                revokedAt: null,
              },
              data: { revokedAt: now },
            });
          }
        }
      }

      await tx.auditLog.create({
        data: {
          actorId: actor.id,
          action: "APPLICATION_REVIEW",
          entityType: "application",
          entityId: updated.id,
          ipHash,
          metadata: {
            status: updated.status,
            type: existing.type,
            membershipId,
          },
        },
      });

      return {
        updated,
        existing,
        wasAlreadySameStatus,
        rawActivationToken,
        membershipId,
      };
    });

    let emailDeliveryStatus: string | null = null;
    if (
      txResult.existing.type === ApplicationType.MEMBERSHIP &&
      !txResult.wasAlreadySameStatus
    ) {
      if (
        dto.status === ApplicationStatus.APPROVED &&
        txResult.rawActivationToken
      ) {
        const activationUrl = `${this.mailService.getWebAppUrl()}/hesap-aktivasyonu?token=${encodeURIComponent(txResult.rawActivationToken)}`;
        const delivery = await this.mailService.sendTemplatedEmail({
          templateType: EmailTemplateType.APPLICATION_APPROVED_ACTIVATION,
          recipientEmail: txResult.existing.email,
          fullName: txResult.existing.fullName,
          actionUrl: activationUrl,
          dedupeKey: `app-approved:${txResult.updated.id}`,
          entityType: "membership",
          entityId: txResult.membershipId ?? txResult.updated.id,
        });
        emailDeliveryStatus = delivery.status;
      } else if (dto.status === ApplicationStatus.REJECTED) {
        const delivery = await this.mailService.sendTemplatedEmail({
          templateType: EmailTemplateType.APPLICATION_REJECTED,
          recipientEmail: txResult.existing.email,
          fullName: txResult.existing.fullName,
          dedupeKey: `app-rejected:${txResult.updated.id}`,
          entityType: "application",
          entityId: txResult.updated.id,
        });
        emailDeliveryStatus = delivery.status;
      }
    }

    return {
      ...txResult.updated,
      membershipId: txResult.membershipId,
      emailDeliveryStatus,
    };
  }

  async listMembers(query: ListMembersQueryDto) {
    const skip = (query.page - 1) * query.limit;
    const search = query.q?.trim();
    const where: Prisma.MembershipWhereInput = {
      ...(query.status ? { status: query.status } : {}),
      ...(search
        ? {
            OR: [
              { fullName: { contains: search, mode: "insensitive" } },
              { email: { contains: search, mode: "insensitive" } },
              { department: { contains: search, mode: "insensitive" } },
            ],
          }
        : {}),
    };

    const [
      items,
      total,
      totalMembers,
      activeMembers,
      activationPendingMembers,
      suspendedMembers,
      legacyApprovedApplications,
    ] = await Promise.all([
      this.prisma.membership.findMany({
        where,
        skip,
        take: query.limit,
        orderBy: { updatedAt: "desc" },
        include: {
          user: { select: { id: true, role: true, isActive: true } },
          activationTokens: {
            orderBy: { createdAt: "desc" },
            take: 1,
            select: { expiresAt: true, usedAt: true, revokedAt: true },
          },
        },
      }),
      this.prisma.membership.count({ where }),
      this.prisma.membership.count(),
      this.prisma.membership.count({
        where: { status: MembershipStatus.ACTIVE },
      }),
      this.prisma.membership.count({
        where: {
          status: {
            in: [MembershipStatus.APPROVED, MembershipStatus.ACTIVATION_PENDING],
          },
        },
      }),
      this.prisma.membership.count({
        where: {
          status: {
            in: [MembershipStatus.SUSPENDED, MembershipStatus.REVOKED],
          },
        },
      }),
      this.prisma.application.findMany({
        where: {
          type: ApplicationType.MEMBERSHIP,
          status: ApplicationStatus.APPROVED,
          membership: { is: null },
        },
        orderBy: { reviewedAt: "desc" },
        take: 25,
        select: {
          id: true,
          fullName: true,
          email: true,
          department: true,
          reviewedAt: true,
          createdAt: true,
        },
      }),
    ]);

    return {
      items: items.map((m) => ({
        id: m.id,
        userId: m.userId,
        applicationId: m.applicationId,
        fullName: m.fullName,
        email: m.email,
        department: m.department,
        status: m.status,
        approvedAt: m.approvedAt,
        activatedAt: m.activatedAt,
        suspendedAt: m.suspendedAt,
        revokedAt: m.revokedAt,
        statusReason: m.statusReason,
        createdAt: m.createdAt,
        userRole: m.user?.role ?? null,
        latestToken: m.activationTokens[0] ?? null,
      })),
      total,
      page: query.page,
      limit: query.limit,
      stats: {
        total: totalMembers,
        active: activeMembers,
        activationPending: activationPendingMembers,
        suspended: suspendedMembers,
      },
      legacyApprovedApplications,
    };
  }

  async getMemberDetail(membershipId: string) {
    const member = await this.prisma.membership.findUnique({
      where: { id: membershipId },
      include: {
        user: {
          select: {
            id: true,
            email: true,
            fullName: true,
            role: true,
            isActive: true,
            createdAt: true,
          },
        },
        application: {
          select: {
            id: true,
            status: true,
            grade: true,
            createdAt: true,
            reviewedAt: true,
          },
        },
        approvedBy: { select: { id: true, fullName: true } },
        activationTokens: {
          orderBy: { createdAt: "desc" },
          take: 5,
          select: {
            id: true,
            expiresAt: true,
            usedAt: true,
            revokedAt: true,
            createdAt: true,
          },
        },
      },
    });
    if (!member) {
      throw new NotFoundException("Üyelik kaydı bulunamadı.");
    }

    const emailDeliveries = await this.prisma.emailDelivery.findMany({
      where: { recipientEmail: member.email },
      orderBy: { createdAt: "desc" },
      take: 10,
      select: {
        id: true,
        templateType: true,
        status: true,
        attempts: true,
        lastError: true,
        sentAt: true,
        createdAt: true,
      },
    });

    return {
      ...member,
      emailDeliveries,
    };
  }

  async inviteFromApprovedApplication(
    actor: AuthenticatedUser,
    applicationId: string,
    ipHash: string | null,
  ) {
    const app = await this.prisma.application.findUnique({
      where: { id: applicationId },
      include: { membership: true },
    });
    if (!app || app.type !== ApplicationType.MEMBERSHIP) {
      throw new NotFoundException("Üyelik başvurusu bulunamadı.");
    }
    if (app.status !== ApplicationStatus.APPROVED) {
      throw new BadRequestException(
        "Yalnızca onaylanmış başvurular için aktivasyon daveti gönderilebilir.",
      );
    }

    const now = new Date();
    const normalizedEmail = app.email.trim().toLowerCase();

    const { membership, rawToken } = await this.prisma.$transaction(
      async (tx) => {
        const existingByEmail = await tx.membership.findUnique({
          where: { email: normalizedEmail },
        });
        if (existingByEmail?.status === MembershipStatus.ACTIVE) {
          throw new BadRequestException("Bu e-posta zaten aktif bir üyeliğe sahip.");
        }

        const m = existingByEmail
          ? await tx.membership.update({
              where: { id: existingByEmail.id },
              data: {
                applicationId: existingByEmail.applicationId ?? app.id,
                status: MembershipStatus.ACTIVATION_PENDING,
                approvedAt: existingByEmail.approvedAt ?? app.reviewedAt ?? now,
                approvedById: existingByEmail.approvedById ?? actor.id,
              },
            })
          : await tx.membership.create({
              data: {
                applicationId: app.id,
                email: normalizedEmail,
                fullName: app.fullName,
                studentNumber: app.studentNumber,
                department: app.department,
                status: MembershipStatus.ACTIVATION_PENDING,
                approvedAt: app.reviewedAt ?? now,
                approvedById: app.reviewedById ?? actor.id,
              },
            });

        await tx.accountActivationToken.updateMany({
          where: { membershipId: m.id, usedAt: null, revokedAt: null },
          data: { revokedAt: now },
        });

        const token = generateOneTimeToken();
        await tx.accountActivationToken.create({
          data: {
            membershipId: m.id,
            tokenHash: token.tokenHash,
            expiresAt: new Date(now.getTime() + 24 * 60 * 60 * 1000),
            createdById: actor.id,
          },
        });

        await tx.auditLog.create({
          data: {
            actorId: actor.id,
            action: "MEMBERSHIP_ACTIVATION_INVITE",
            entityType: "membership",
            entityId: m.id,
            ipHash,
            metadata: { applicationId: app.id },
          },
        });

        return { membership: m, rawToken: token.rawToken };
      },
    );

    const activationUrl = `${this.mailService.getWebAppUrl()}/hesap-aktivasyonu?token=${encodeURIComponent(rawToken)}`;
    const delivery = await this.mailService.sendTemplatedEmail({
      templateType: EmailTemplateType.APPLICATION_APPROVED_ACTIVATION,
      recipientEmail: membership.email,
      fullName: membership.fullName,
      actionUrl: activationUrl,
      entityType: "membership",
      entityId: membership.id,
    });

    return {
      membershipId: membership.id,
      emailDeliveryStatus: delivery.status,
      emailError: delivery.errorMessage ?? null,
    };
  }

  async resendMemberActivation(
    actor: AuthenticatedUser,
    membershipId: string,
    ipHash: string | null,
  ) {
    const member = await this.prisma.membership.findUnique({
      where: { id: membershipId },
    });
    if (!member) {
      throw new NotFoundException("Üyelik kaydı bulunamadı.");
    }
    if (member.status === MembershipStatus.ACTIVE && member.userId) {
      throw new BadRequestException("Bu üyelik zaten aktifleştirilmiştir.");
    }
    if (
      member.status === MembershipStatus.SUSPENDED ||
      member.status === MembershipStatus.REVOKED
    ) {
      throw new BadRequestException(
        "Askıya alınmış veya iptal edilmiş üyeliklere aktivasyon daveti gönderilemez.",
      );
    }

    const now = new Date();
    const { rawToken, tokenHash } = generateOneTimeToken();

    await this.prisma.$transaction(async (tx) => {
      await tx.accountActivationToken.updateMany({
        where: { membershipId: member.id, usedAt: null, revokedAt: null },
        data: { revokedAt: now },
      });

      await tx.accountActivationToken.create({
        data: {
          membershipId: member.id,
          tokenHash,
          expiresAt: new Date(now.getTime() + 24 * 60 * 60 * 1000),
          createdById: actor.id,
        },
      });

      await tx.membership.update({
        where: { id: member.id },
        data: { status: MembershipStatus.ACTIVATION_PENDING },
      });

      await tx.auditLog.create({
        data: {
          actorId: actor.id,
          action: "MEMBERSHIP_ACTIVATION_RESEND",
          entityType: "membership",
          entityId: member.id,
          ipHash,
        },
      });
    });

    const activationUrl = `${this.mailService.getWebAppUrl()}/hesap-aktivasyonu?token=${encodeURIComponent(rawToken)}`;
    const delivery = await this.mailService.sendTemplatedEmail({
      templateType: EmailTemplateType.ACTIVATION_RESEND,
      recipientEmail: member.email,
      fullName: member.fullName,
      actionUrl: activationUrl,
      entityType: "membership",
      entityId: member.id,
    });

    return {
      membershipId: member.id,
      emailDeliveryStatus: delivery.status,
      emailError: delivery.errorMessage ?? null,
    };
  }

  async updateMembershipStatus(
    actor: AuthenticatedUser,
    membershipId: string,
    dto: UpdateMembershipStatusDto,
    ipHash: string | null,
  ) {
    if (
      dto.status !== MembershipStatus.ACTIVE &&
      dto.status !== MembershipStatus.SUSPENDED &&
      dto.status !== MembershipStatus.REVOKED
    ) {
      throw new BadRequestException(
        "Üyelik durumu yalnızca ACTIVE, SUSPENDED veya REVOKED olarak güncellenebilir.",
      );
    }

    const existing = await this.prisma.membership.findUnique({
      where: { id: membershipId },
      select: { id: true, userId: true, status: true },
    });
    if (!existing) {
      throw new NotFoundException("Üyelik kaydı bulunamadı.");
    }

    if (
      existing.userId === actor.id &&
      (dto.status === MembershipStatus.SUSPENDED ||
        dto.status === MembershipStatus.REVOKED)
    ) {
      throw new ForbiddenException(
        "Kendi yönetici hesabınızın üyelik erişimini askıya alamaz veya iptal edemezsiniz.",
      );
    }

    if (dto.status === MembershipStatus.ACTIVE && !existing.userId) {
      throw new BadRequestException(
        "Henüz kullanıcı hesabı etkinleştirilmemiş bir üyelik doğrudan ACTIVE yapılamaz.",
      );
    }

    const now = new Date();
    const updated = await this.prisma.$transaction(async (tx) => {
      const m = await tx.membership.update({
        where: { id: membershipId },
        data: {
          status: dto.status,
          statusReason: dto.reason?.trim() || null,
          suspendedAt:
            dto.status === MembershipStatus.SUSPENDED ? now : null,
          revokedAt: dto.status === MembershipStatus.REVOKED ? now : null,
          activatedAt:
            dto.status === MembershipStatus.ACTIVE ? now : undefined,
        },
        select: {
          id: true,
          status: true,
          statusReason: true,
          suspendedAt: true,
          revokedAt: true,
        },
      });

      if (
        dto.status === MembershipStatus.SUSPENDED ||
        dto.status === MembershipStatus.REVOKED
      ) {
        await tx.accountActivationToken.updateMany({
          where: { membershipId, usedAt: null, revokedAt: null },
          data: { revokedAt: now },
        });
      }

      await tx.auditLog.create({
        data: {
          actorId: actor.id,
          action: "MEMBERSHIP_STATUS_CHANGE",
          entityType: "membership",
          entityId: membershipId,
          ipHash,
          metadata: {
            previousStatus: existing.status,
            nextStatus: dto.status,
          },
        },
      });

      return m;
    });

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

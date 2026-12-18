import { hasPermission } from "@/lib/admin/permissions";
import { IS_DEMO_AUTH_ENABLED } from "@/lib/api/auth";
import { getDemoApplicationsSnapshotForDashboard } from "@/lib/api/admin-applications";
import { getDemoEventsSnapshotForDashboard } from "@/lib/api/admin-events";
import { getDemoBlogSnapshotForDashboard } from "@/lib/api/blog-admin";
import { apiRequest } from "@/lib/api/client";
import { mockAuditLogs } from "@/mocks/admin";
import { mockApplicationAnalyticsSeries } from "@/mocks/dashboard";
import type {
  AdminBlogPostSummary,
  AuditLogItem,
  BlogPostStatus,
  UserRole,
} from "@/types/admin";
import type {
  AnalyticsTimeRange,
  ApplicationAnalytics,
  ContentDistribution,
  DashboardDataPayload,
  DashboardSectionState,
  DashboardStatistics,
  RecentActivitySummary,
  RecentApplicationSummary,
  RecentArticleSummary,
  UpcomingEventSummary,
} from "@/types/dashboard";

const UNAVAILABLE_MESSAGE = "Bu veri şu anda kullanılamıyor.";

function unavailableSection<T>(
  reason = UNAVAILABLE_MESSAGE,
): DashboardSectionState<T> {
  return {
    data: null,
    source: "UNAVAILABLE",
    error: null,
    unavailableReason: reason,
  };
}

function buildContentDistributionFromCounts(counts: {
  draft: number;
  inReview: number;
  published: number;
}): ContentDistribution {
  const total = counts.draft + counts.inReview + counts.published;
  const defs: {
    status: BlogPostStatus;
    label: string;
    color: string;
    count: number;
  }[] = [
    { status: "DRAFT", label: "Taslak", color: "#94A3B8", count: counts.draft },
    {
      status: "IN_REVIEW",
      label: "İncelemede",
      color: "#F59E0B",
      count: counts.inReview,
    },
    {
      status: "PUBLISHED",
      label: "Yayında",
      color: "#2DD4BF",
      count: counts.published,
    },
  ];

  return {
    total,
    items: defs.map((def) => ({
      status: def.status,
      label: def.label,
      count: def.count,
      percentage: total > 0 ? Math.round((def.count / total) * 100) : 0,
      color: def.color,
    })),
  };
}

function buildContentDistribution(
  posts: AdminBlogPostSummary[],
): ContentDistribution {
  return buildContentDistributionFromCounts({
    draft: posts.filter((p) => p.status === "DRAFT").length,
    inReview: posts.filter((p) => p.status === "IN_REVIEW").length,
    published: posts.filter((p) => p.status === "PUBLISHED").length,
  });
}

interface BackendDashboardResponse {
  counts: {
    totalEvents: number;
    upcomingEvents: number;
    pendingApplications: number;
    blog: {
      draft: number;
      inReview: number;
      published: number;
    };
    totalAnnouncements: number;
    activeMembers: number;
  };
  recentAuditLogs: {
    id: string;
    action: string;
    entityType: string;
    entityId: string;
    createdAt: string;
    actor: {
      id: string;
      fullName: string;
      role: UserRole;
    };
  }[];
}

interface BackendApplicationRow {
  id: string;
  type: "MEMBERSHIP" | "COMMITTEE";
  fullName: string;
  department: string;
  grade: string;
  status: "PENDING" | "APPROVED" | "REJECTED";
  createdAt: string;
  committee: { id: string; name: string } | null;
}

export async function getDashboardData(params: {
  role: UserRole;
  userId: string;
  isDemo: boolean;
  accessToken?: string | null;
  analyticsRange: AnalyticsTimeRange;
  signal?: AbortSignal;
}): Promise<DashboardDataPayload> {
  const { role, userId, isDemo, accessToken, analyticsRange, signal } = params;

  if (signal?.aborted) {
    throw new DOMException("Aborted", "AbortError");
  }

  const canBlog = hasPermission(role, "blog:view");
  const canEvents = hasPermission(role, "events:manage");
  const canApplications = hasPermission(role, "applications:view");
  const canAudit = hasPermission(role, "audit_logs:view");

  const useDevMocks = isDemo && IS_DEMO_AUTH_ENABLED;

  // Gerçek API modu
  if (!useDevMocks) {
    if (!accessToken) {
      return {
        fetchedAt: Date.now(),
        statistics: unavailableSection("Oturum belirteci bulunamadı."),
        applicationAnalytics: unavailableSection(),
        contentDistribution: unavailableSection(),
        upcomingEvents: unavailableSection(),
        recentApplications: unavailableSection(),
        recentBlogPosts: unavailableSection(),
        recentActivity: unavailableSection(),
      };
    }

    const [
      dashboardRes,
      eventsRes,
      blogRes,
      applicationsRes,
    ] = await Promise.allSettled([
      apiRequest<BackendDashboardResponse>("/admin/dashboard", {
        accessToken,
        signal,
      }),
      canEvents
        ? apiRequest<UpcomingEventSummary[]>("/admin/events", {
            accessToken,
            query: { page: 1, limit: 10 },
            signal,
          })
        : Promise.resolve(null),
      canBlog
        ? apiRequest<AdminBlogPostSummary[]>("/admin/blog/posts", {
            accessToken,
            query: { page: 1, limit: 5 },
            signal,
          })
        : Promise.resolve(null),
      canApplications
        ? apiRequest<BackendApplicationRow[]>("/admin/applications", {
            accessToken,
            query: { page: 1, limit: 5 },
            signal,
          })
        : Promise.resolve(null),
    ]);

    const dashData =
      dashboardRes.status === "fulfilled" ? dashboardRes.value.data : null;
    const dashError =
      dashboardRes.status === "rejected"
        ? dashboardRes.reason instanceof Error
          ? dashboardRes.reason.message
          : "Yönetim özeti alınamadı."
        : null;

    // EDITOR için global sayılar yerine kendi yazılarının sayısı kullanılır
    const blogItems =
      canBlog && blogRes.status === "fulfilled" && blogRes.value
        ? blogRes.value.data
        : [];

    const statistics: DashboardSectionState<DashboardStatistics> = dashData
      ? {
          data: {
            upcomingEventsCount: canEvents
              ? dashData.counts.upcomingEvents
              : null,
            pendingApplicationsCount: canApplications
              ? dashData.counts.pendingApplications
              : null,
            draftOrReviewPostsCount: canBlog
              ? role === "EDITOR"
                ? null
                : dashData.counts.blog.draft + dashData.counts.blog.inReview
              : null,
            publishedPostsCount: canBlog
              ? role === "EDITOR"
                ? null
                : dashData.counts.blog.published
              : null,
          },
          source: "REAL_API",
          error: null,
        }
      : {
          data: null,
          source: "UNAVAILABLE",
          error: dashError,
        };

    const contentDistribution: DashboardSectionState<ContentDistribution> =
      !canBlog
        ? unavailableSection()
        : role === "EDITOR"
          ? unavailableSection(
              "Editör rolü için yalnızca kendi yazılarınıza özel dağılım özeti backend tarafından henüz ayrıştırılmadı.",
            )
          : dashData
            ? {
                data: buildContentDistributionFromCounts(dashData.counts.blog),
                source: "REAL_API",
                error: null,
              }
            : { data: null, source: "UNAVAILABLE", error: dashError };

    const upcomingEvents: DashboardSectionState<UpcomingEventSummary[]> =
      !canEvents
        ? unavailableSection()
        : eventsRes.status === "fulfilled" && eventsRes.value
          ? {
              data: eventsRes.value.data
                .filter((ev) => ev.status === "UPCOMING")
                .sort(
                  (a, b) =>
                    new Date(a.startsAt).getTime() -
                    new Date(b.startsAt).getTime(),
                )
                .slice(0, 5),
              source: "REAL_API",
              error: null,
            }
          : {
              data: null,
              source: "UNAVAILABLE",
              error:
                eventsRes.status === "rejected" &&
                eventsRes.reason instanceof Error
                  ? eventsRes.reason.message
                  : "Etkinlikler yüklenemedi.",
            };

    const recentBlogPosts: DashboardSectionState<RecentArticleSummary[]> =
      !canBlog
        ? unavailableSection()
        : blogRes.status === "fulfilled" && blogRes.value
          ? {
              data: blogItems.slice(0, 5),
              source: "REAL_API",
              error: null,
            }
          : {
              data: null,
              source: "UNAVAILABLE",
              error:
                blogRes.status === "rejected" &&
                blogRes.reason instanceof Error
                  ? blogRes.reason.message
                  : "Blog yazıları yüklenemedi.",
            };

    const recentApplications: DashboardSectionState<
      RecentApplicationSummary[]
    > = !canApplications
      ? unavailableSection()
      : applicationsRes.status === "fulfilled" && applicationsRes.value
        ? {
            data: applicationsRes.value.data.slice(0, 5).map((app) => ({
              id: app.id,
              type: app.type,
              status: app.status,
              fullName: app.fullName,
              department: app.department,
              grade: app.grade,
              committeeName: app.committee?.name ?? null,
              createdAt: app.createdAt,
            })),
            source: "REAL_API",
            error: null,
          }
        : {
            data: null,
            source: "UNAVAILABLE",
            error:
              applicationsRes.status === "rejected" &&
              applicationsRes.reason instanceof Error
                ? applicationsRes.reason.message
                : "Başvurular yüklenemedi.",
          };

    const recentActivity: DashboardSectionState<RecentActivitySummary[]> =
      !canAudit
        ? unavailableSection()
        : dashData
          ? {
              data: dashData.recentAuditLogs.map(
                (log): AuditLogItem => ({
                  id: log.id,
                  action: log.action,
                  entityType: log.entityType,
                  entityId: log.entityId,
                  actorName: log.actor?.fullName ?? "Sistem / Silinmiş Kullanıcı",
                  createdAt: log.createdAt,
                }),
              ),
              source: "REAL_API",
              error: null,
            }
          : { data: null, source: "UNAVAILABLE", error: dashError };

    return {
      fetchedAt: Date.now(),
      statistics,
      applicationAnalytics: unavailableSection(
        "Tarihsel başvuru zaman serisi uç noktası henüz backend'de bulunmuyor.",
      ),
      contentDistribution,
      upcomingEvents,
      recentApplications,
      recentBlogPosts,
      recentActivity,
    };
  }

  // Geliştirme Demo Modu
  let upcomingEventsSection: DashboardSectionState<UpcomingEventSummary[]> =
    unavailableSection();

  if (canEvents) {
    try {
      const events = getDemoEventsSnapshotForDashboard();
      const sortedUpcoming = events
        .filter((event) => event.status === "UPCOMING")
        .sort(
          (a, b) =>
            new Date(a.startsAt).getTime() - new Date(b.startsAt).getTime(),
        )
        .slice(0, 5)
        .map((ev) => ({
          ...ev,
          summary: "",
          coverImageUrl: null,
          committee: ev.committee
            ? { ...ev.committee, slug: ev.committee.id }
            : null,
        }));

      upcomingEventsSection = {
        data: sortedUpcoming,
        source: "DEVELOPMENT_MOCK",
        error: null,
      };
    } catch {
      upcomingEventsSection = {
        data: null,
        source: "UNAVAILABLE",
        error: "Yaklaşan etkinlikler yüklenirken bir sorun oluştu.",
      };
    }
  }

  const authorizedPosts: AdminBlogPostSummary[] = canBlog
    ? getDemoBlogSnapshotForDashboard(role, userId)
        .slice()
        .sort(
          (a, b) =>
            new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime(),
        )
    : [];

  const recentBlogPostsSection: DashboardSectionState<RecentArticleSummary[]> =
    canBlog
      ? {
          data: authorizedPosts.slice(0, 5),
          source: "DEVELOPMENT_MOCK",
          error: null,
        }
      : unavailableSection();

  const contentDistributionSection: DashboardSectionState<ContentDistribution> =
    canBlog
      ? {
          data: buildContentDistribution(authorizedPosts),
          source: "DEVELOPMENT_MOCK",
          error: null,
        }
      : unavailableSection();

  const demoApps = canApplications
    ? getDemoApplicationsSnapshotForDashboard()
    : [];

  const recentApplicationsList: RecentApplicationSummary[] = canApplications
    ? demoApps
        .slice()
        .sort(
          (a, b) =>
            new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
        )
        .slice(0, 5)
        .map((app) => ({
          id: app.id,
          type: app.type,
          status: app.status,
          fullName: app.fullName,
          department: app.department,
          grade: app.grade,
          committeeName: app.committee?.name ?? null,
          createdAt: app.createdAt,
        }))
    : [];

  const recentApplicationsSection: DashboardSectionState<
    RecentApplicationSummary[]
  > = canApplications
    ? {
        data: recentApplicationsList,
        source: "DEVELOPMENT_MOCK",
        error: null,
      }
    : unavailableSection();

  const applicationAnalyticsSection: DashboardSectionState<ApplicationAnalytics> =
    canApplications
      ? {
          data: {
            range: analyticsRange,
            points: mockApplicationAnalyticsSeries[analyticsRange].points,
            totalsByCurrentStatus:
              mockApplicationAnalyticsSeries[analyticsRange]
                .totalsByCurrentStatus,
            note: "Zaman serisi başvuru oluşturma tarihine göre, durum dağılımı mevcut duruma göre hesaplanmıştır.",
          },
          source: "DEVELOPMENT_MOCK",
          error: null,
        }
      : unavailableSection();

  const recentActivitySection: DashboardSectionState<RecentActivitySummary[]> =
    canAudit
      ? {
          data: mockAuditLogs
            .slice()
            .sort(
              (a, b) =>
                new Date(b.createdAt).getTime() -
                new Date(a.createdAt).getTime(),
            )
            .slice(0, 5),
          source: "DEVELOPMENT_MOCK",
          error: null,
        }
      : unavailableSection();

  const statisticsSection: DashboardSectionState<DashboardStatistics> = {
    data: {
      upcomingEventsCount:
        canEvents && upcomingEventsSection.data
          ? upcomingEventsSection.data.length
          : null,
      pendingApplicationsCount: canApplications
        ? demoApps.filter((app) => app.status === "PENDING").length
        : null,
      draftOrReviewPostsCount: canBlog
        ? authorizedPosts.filter((post) => post.status !== "PUBLISHED").length
        : null,
      publishedPostsCount: canBlog
        ? authorizedPosts.filter((post) => post.status === "PUBLISHED").length
        : null,
    },
    source: "DEVELOPMENT_MOCK",
    error: null,
  };

  return {
    fetchedAt: Date.now(),
    statistics: statisticsSection,
    applicationAnalytics: applicationAnalyticsSection,
    contentDistribution: contentDistributionSection,
    upcomingEvents: upcomingEventsSection,
    recentApplications: recentApplicationsSection,
    recentBlogPosts: recentBlogPostsSection,
    recentActivity: recentActivitySection,
  };
}

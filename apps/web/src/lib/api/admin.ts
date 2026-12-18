import { hasPermission } from "@/lib/admin/permissions";
import { IS_DEMO_AUTH_ENABLED } from "@/lib/api/auth";
import { getEvents } from "@/lib/api/events";
import {
  mockAdminApplications,
  mockAdminBlogPosts,
  mockAuditLogs,
} from "@/mocks/admin";
import type { AdminDashboardSummary, UserRole } from "@/types/admin";

export async function getAdminDashboardSummary(
  role: UserRole,
  userId: string,
  isDemo: boolean,
): Promise<AdminDashboardSummary> {
  if (!isDemo && !IS_DEMO_AUTH_ENABLED) {
    throw new Error(
      "Canlı Admin API bağlantısı henüz yapılandırılmadı; mock veriye fallback devre dışıdır.",
    );
  }

  const events = await getEvents({ status: "UPCOMING" });

  const canBlog = hasPermission(role, "blog:view");
  const canEvents = hasPermission(role, "events:manage");
  const canApplications = hasPermission(role, "applications:view");
  const canAudit = hasPermission(role, "audit_logs:view");

  const visiblePosts = canBlog
    ? role === "EDITOR"
      ? mockAdminBlogPosts.filter((post) => post.author.id === userId)
      : mockAdminBlogPosts
    : [];

  const visibleApplications = canApplications ? mockAdminApplications : [];
  const visibleAuditLogs = canAudit ? mockAuditLogs : [];

  return {
    upcomingEventsCount: canEvents ? events.length : null,
    pendingApplicationsCount: canApplications
      ? visibleApplications.filter((app) => app.status === "PENDING").length
      : null,
    draftOrReviewPostsCount: canBlog
      ? visiblePosts.filter((post) => post.status !== "PUBLISHED").length
      : null,
    publishedPostsCount: canBlog
      ? visiblePosts.filter((post) => post.status === "PUBLISHED").length
      : null,
    recentPosts: visiblePosts.slice(0, 5),
    recentApplications: visibleApplications.slice(0, 5),
    recentAuditLogs: visibleAuditLogs.slice(0, 5),
    isMockData: true,
  };
}

import { hasPermission } from "@/lib/admin/permissions";
import { IS_DEMO_AUTH_ENABLED } from "@/lib/api/auth";
import { apiRequest } from "@/lib/api/client";
import { mockAdminAuditLogsList } from "@/mocks/audit-admin";
import type { UserRole } from "@/types/admin";
import type {
  AdminAuditLogFilters,
  AdminAuditLogItem,
  AdminAuditLogResponse,
} from "@/types/audit-admin";
import type { PaginationMeta } from "@/types/event";

export async function listAdminAuditLogs(options: {
  role: UserRole;
  isDemo: boolean;
  accessToken?: string | null;
  filters?: AdminAuditLogFilters;
  signal?: AbortSignal;
}): Promise<AdminAuditLogResponse> {
  const { role, isDemo, accessToken, filters = {}, signal } = options;

  if (!hasPermission(role, "audit_logs:view")) {
    throw new Error("Denetim kayıtlarını görüntüleme yetkiniz bulunmuyor.");
  }

  const page = Math.max(1, filters.page ?? 1);
  const limit = Math.min(50, Math.max(1, filters.limit ?? 10));

  if (isDemo && IS_DEMO_AUTH_ENABLED) {
    if (signal?.aborted) {
      throw new DOMException("Aborted", "AbortError");
    }

    const sorted = mockAdminAuditLogsList
      .slice()
      .sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
      );

    const total = sorted.length;
    const totalPages = Math.max(1, Math.ceil(total / limit));
    const safePage = Math.min(page, totalPages);
    const start = (safePage - 1) * limit;

    return {
      items: sorted.slice(start, start + limit),
      meta: { page: safePage, limit, total, totalPages },
      isMockData: true,
    };
  }

  const { data, meta } = await apiRequest<AdminAuditLogItem[], PaginationMeta>(
    "/admin/audit-logs",
    {
      accessToken,
      query: { page, limit },
      signal,
    },
  );

  const items = Array.isArray(data) ? data : [];

  return {
    items,
    meta: meta ?? {
      page,
      limit,
      total: items.length,
      totalPages: 1,
    },
    isMockData: false,
  };
}

import { hasPermission } from "@/lib/admin/permissions";
import { IS_DEMO_AUTH_ENABLED } from "@/lib/api/auth";
import { apiRequest } from "@/lib/api/client";
import { mockAdminApplicationsList } from "@/mocks/applications-admin";
import type { UserRole } from "@/types/admin";
import type {
  AdminApplicationFilters,
  AdminApplicationListItem,
  AdminApplicationListResult,
  AdminApplicationReviewInput,
  AdminApplicationReviewResponse,
} from "@/types/application-admin";
import type { PaginationMeta } from "@/types/event";

const DEMO_APPLICATIONS_SESSION_KEY = "yyu-admin-demo-applications-v1";

function readDemoApplicationsStore(): AdminApplicationListItem[] {
  if (!IS_DEMO_AUTH_ENABLED) return [];
  try {
    const raw = window.sessionStorage.getItem(DEMO_APPLICATIONS_SESSION_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as AdminApplicationListItem[];
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {
    // sessionStorage kullanılamazsa başlangıç verisi döndürülür
  }
  return mockAdminApplicationsList.map((item) => ({ ...item }));
}

function writeDemoApplicationsStore(items: AdminApplicationListItem[]): void {
  if (!IS_DEMO_AUTH_ENABLED) return;
  try {
    window.sessionStorage.setItem(
      DEMO_APPLICATIONS_SESSION_KEY,
      JSON.stringify(items),
    );
  } catch {
    // sessizce geç
  }
}

export function clearDemoApplicationsStore(): void {
  if (typeof window === "undefined") return;
  try {
    window.sessionStorage.removeItem(DEMO_APPLICATIONS_SESSION_KEY);
  } catch {
    // yoksay
  }
}

export function getDemoApplicationsSnapshotForDashboard(): AdminApplicationListItem[] {
  if (!IS_DEMO_AUTH_ENABLED) return [];
  return readDemoApplicationsStore();
}

export function validateReviewInput(
  input: AdminApplicationReviewInput,
): string | null {
  if (input.status !== "APPROVED" && input.status !== "REJECTED") {
    return "Geçerli bir değerlendirme kararı (Onayla veya Reddet) seçilmelidir.";
  }

  if (input.reviewNote !== undefined) {
    const trimmed = input.reviewNote.trim();
    if (trimmed.length > 500) {
      return "Değerlendirme notu en fazla 500 karakter olabilir.";
    }
  }

  return null;
}

export async function listAdminApplications(options: {
  role: UserRole;
  isDemo: boolean;
  accessToken?: string | null;
  filters?: AdminApplicationFilters;
  signal?: AbortSignal;
}): Promise<AdminApplicationListResult> {
  const { role, isDemo, accessToken, filters = {}, signal } = options;

  if (!hasPermission(role, "applications:view")) {
    throw new Error("Başvuruları görüntüleme yetkiniz bulunmuyor.");
  }

  const page = Math.max(1, filters.page ?? 1);
  const limit = filters.limit ?? 10;
  const canSeeEmail = hasPermission(role, "applications:review");

  if (isDemo && IS_DEMO_AUTH_ENABLED) {
    if (signal?.aborted) {
      throw new DOMException("Aborted", "AbortError");
    }

    const all = readDemoApplicationsStore().sort(
      (a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
    );

    const stats = {
      total: all.length,
      pending: all.filter((item) => item.status === "PENDING").length,
      approved: all.filter((item) => item.status === "APPROVED").length,
      rejected: all.filter((item) => item.status === "REJECTED").length,
    };

    const total = all.length;
    const totalPages = Math.max(1, Math.ceil(total / limit));
    const safePage = Math.min(page, totalPages);
    const start = (safePage - 1) * limit;

    const items = all.slice(start, start + limit).map((item) => ({
      ...item,
      email: canSeeEmail ? item.email : null,
    }));

    return {
      items,
      meta: { page: safePage, limit, total, totalPages },
      stats,
      isMockData: true,
    };
  }

  const { data, meta } = await apiRequest<
    AdminApplicationListItem[],
    PaginationMeta
  >("/admin/applications", {
    accessToken,
    query: { page, limit },
    signal,
  });

  const rawItems = Array.isArray(data) ? data : [];
  const items = rawItems.map((item) => ({
    ...item,
    email: canSeeEmail ? item.email : null,
  }));

  const totalCount = meta?.total ?? items.length;

  return {
    items,
    meta: meta ?? {
      page,
      limit,
      total: items.length,
      totalPages: 1,
    },
    stats: {
      total: totalCount,
      pending: null,
      approved: null,
      rejected: null,
    },
    isMockData: false,
  };
}

export async function reviewAdminApplication(options: {
  id: string;
  role: UserRole;
  isDemo: boolean;
  accessToken?: string | null;
  input: AdminApplicationReviewInput;
}): Promise<AdminApplicationReviewResponse> {
  const { id, role, isDemo, accessToken, input } = options;

  if (!hasPermission(role, "applications:review")) {
    throw new Error("Bu başvuruyu değerlendirme yetkiniz yok.");
  }

  const validationError = validateReviewInput(input);
  if (validationError) {
    throw new Error(validationError);
  }

  const trimmedNote = input.reviewNote?.trim();

  if (isDemo && IS_DEMO_AUTH_ENABLED) {
    const store = readDemoApplicationsStore();
    const index = store.findIndex((item) => item.id === id);
    if (index === -1) {
      throw new Error("Değerlendirilecek başvuru bulunamadı.");
    }

    const updatedItem: AdminApplicationListItem = {
      ...store[index],
      status: input.status,
      reviewNote: trimmedNote || null,
    };

    const nextStore = store.slice();
    nextStore[index] = updatedItem;
    writeDemoApplicationsStore(nextStore);

    return {
      id: updatedItem.id,
      status: updatedItem.status,
      reviewNote: updatedItem.reviewNote,
      reviewedAt: new Date().toISOString(),
    };
  }

  const { data } = await apiRequest<AdminApplicationReviewResponse>(
    `/admin/applications/${id}`,
    {
      method: "PATCH",
      accessToken,
      body: {
        status: input.status,
        ...(trimmedNote ? { reviewNote: trimmedNote } : {}),
      },
    },
  );

  return data;
}

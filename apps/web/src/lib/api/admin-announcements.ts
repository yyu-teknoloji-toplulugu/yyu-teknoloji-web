import { hasPermission } from "@/lib/admin/permissions";
import { IS_DEMO_AUTH_ENABLED } from "@/lib/api/auth";
import { apiRequest } from "@/lib/api/client";
import {
  mockAdminAnnouncements,
  type DemoAnnouncementRecord,
} from "@/mocks/announcements-admin";
import type { UserRole } from "@/types/admin";
import type {
  AdminAnnouncementCreateInput,
  AdminAnnouncementCreateResponse,
  AdminAnnouncementDeleteResponse,
  AdminAnnouncementFilters,
  AdminAnnouncementListItem,
  AdminAnnouncementListResult,
} from "@/types/announcement-admin";
import type { PaginationMeta } from "@/types/event";

const DEMO_ANNOUNCEMENTS_SESSION_KEY = "yyu-admin-demo-announcements-v1";

function readDemoAnnouncementsStore(): DemoAnnouncementRecord[] {
  if (!IS_DEMO_AUTH_ENABLED) return [];
  try {
    const raw = window.sessionStorage.getItem(DEMO_ANNOUNCEMENTS_SESSION_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as DemoAnnouncementRecord[];
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {
    // sessionStorage kullanılamazsa başlangıç verisi döndürülür
  }
  return mockAdminAnnouncements.map((item) => ({ ...item }));
}

function writeDemoAnnouncementsStore(items: DemoAnnouncementRecord[]): void {
  if (!IS_DEMO_AUTH_ENABLED) return;
  try {
    window.sessionStorage.setItem(
      DEMO_ANNOUNCEMENTS_SESSION_KEY,
      JSON.stringify(items),
    );
  } catch {
    // sessizce geç
  }
}

export function clearDemoAnnouncementsStore(): void {
  if (typeof window === "undefined") return;
  try {
    window.sessionStorage.removeItem(DEMO_ANNOUNCEMENTS_SESSION_KEY);
  } catch {
    // yoksay
  }
}

function slugifyTr(input: string): string {
  const map: Record<string, string> = {
    ç: "c",
    Ç: "c",
    ğ: "g",
    Ğ: "g",
    ı: "i",
    I: "i",
    İ: "i",
    ö: "o",
    Ö: "o",
    ş: "s",
    Ş: "s",
    ü: "u",
    Ü: "u",
  };
  return input
    .split("")
    .map((ch) => map[ch] ?? ch)
    .join("")
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

export function validateCreateAnnouncementInput(
  input: AdminAnnouncementCreateInput,
): string | null {
  const title = input.title.trim();
  if (!title) {
    return "Duyuru başlığı zorunludur.";
  }
  if (title.length < 3) {
    return "Duyuru başlığı en az 3 karakter olmalıdır.";
  }
  if (title.length > 160) {
    return "Duyuru başlığı 160 karakteri geçemez.";
  }

  const content = input.content.trim();
  if (!content) {
    return "Duyuru içeriği zorunludur.";
  }
  if (content.length < 10) {
    return "Duyuru içeriği en az 10 karakter olmalıdır.";
  }

  return null;
}

export async function listAdminAnnouncements(options: {
  role: UserRole;
  isDemo: boolean;
  accessToken?: string | null;
  filters?: AdminAnnouncementFilters;
  signal?: AbortSignal;
}): Promise<AdminAnnouncementListResult> {
  const { role, isDemo, accessToken, filters = {}, signal } = options;

  if (!hasPermission(role, "announcements:create")) {
    throw new Error("Duyuruları görüntüleme yetkiniz bulunmuyor.");
  }

  const page = filters.page ?? 1;
  const limit = filters.limit ?? 10;
  const search = filters.search?.trim().toLocaleLowerCase("tr") ?? "";

  if (isDemo && IS_DEMO_AUTH_ENABLED) {
    if (signal?.aborted) {
      throw new DOMException("Aborted", "AbortError");
    }

    const all = readDemoAnnouncementsStore();
    const pinnedCount = all.filter((item) => item.isPinned).length;

    const filtered = all
      .filter((item) => {
        if (!search) return true;
        return (
          item.title.toLocaleLowerCase("tr").includes(search) ||
          item.content.toLocaleLowerCase("tr").includes(search)
        );
      })
      .sort((a, b) => {
        if (a.isPinned !== b.isPinned) return a.isPinned ? -1 : 1;
        return (
          new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime()
        );
      });

    const total = filtered.length;
    const totalPages = Math.max(1, Math.ceil(total / limit));
    const safePage = Math.min(page, totalPages);
    const start = (safePage - 1) * limit;

    const items: AdminAnnouncementListItem[] = filtered
      .slice(start, start + limit)
      .map(({ id, title, slug, isPinned, publishedAt, author }) => ({
        id,
        title,
        slug,
        isPinned,
        publishedAt,
        author,
      }));

    return {
      items,
      meta: { page: safePage, limit, total, totalPages },
      stats: { total: all.length, pinned: pinnedCount },
      isMockData: true,
    };
  }

  const { data, meta } = await apiRequest<
    AdminAnnouncementListItem[],
    PaginationMeta
  >("/admin/announcements", {
    accessToken,
    query: {
      page,
      limit,
      search: filters.search?.trim() || undefined,
    },
    signal,
  });

  const items = Array.isArray(data) ? data : [];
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
      pinned: null,
    },
    isMockData: false,
  };
}

export async function createAdminAnnouncement(options: {
  role: UserRole;
  userId: string;
  fullName: string;
  isDemo: boolean;
  accessToken?: string | null;
  input: AdminAnnouncementCreateInput;
}): Promise<AdminAnnouncementCreateResponse> {
  const { role, userId, fullName, isDemo, accessToken, input } = options;

  if (!hasPermission(role, "announcements:create")) {
    throw new Error("Duyuru oluşturma yetkiniz bulunmuyor.");
  }

  const validationError = validateCreateAnnouncementInput(input);
  if (validationError) {
    throw new Error(validationError);
  }

  const payload = {
    title: input.title.trim(),
    content: input.content.trim(),
    isPinned: Boolean(input.isPinned),
  };

  if (isDemo && IS_DEMO_AUTH_ENABLED) {
    const newRecord: DemoAnnouncementRecord = {
      id: `ann-demo-${Date.now()}`,
      title: payload.title,
      slug: `${slugifyTr(payload.title)}-${Date.now().toString(36)}`,
      content: payload.content,
      isPinned: payload.isPinned,
      publishedAt: new Date().toISOString(),
      author: {
        id: userId,
        fullName,
      },
    };

    const store = readDemoAnnouncementsStore();
    writeDemoAnnouncementsStore([newRecord, ...store]);

    return {
      id: newRecord.id,
      title: newRecord.title,
      slug: newRecord.slug,
      isPinned: newRecord.isPinned,
      publishedAt: newRecord.publishedAt,
    };
  }

  const { data } = await apiRequest<AdminAnnouncementCreateResponse>(
    "/admin/announcements",
    {
      method: "POST",
      accessToken,
      body: payload,
    },
  );

  return data;
}

export async function deleteAdminAnnouncement(options: {
  id: string;
  role: UserRole;
  isDemo: boolean;
  accessToken?: string | null;
}): Promise<AdminAnnouncementDeleteResponse> {
  const { id, role, isDemo, accessToken } = options;

  if (!hasPermission(role, "announcements:delete")) {
    throw new Error("Duyuru silme yetkiniz bulunmuyor.");
  }

  if (isDemo && IS_DEMO_AUTH_ENABLED) {
    const store = readDemoAnnouncementsStore();
    if (!store.some((item) => item.id === id)) {
      throw new Error("Silinecek duyuru bulunamadı.");
    }
    writeDemoAnnouncementsStore(store.filter((item) => item.id !== id));
    return { deleted: true };
  }

  const { data } = await apiRequest<AdminAnnouncementDeleteResponse>(
    `/admin/announcements/${id}`,
    {
      method: "DELETE",
      accessToken,
    },
  );

  return data;
}

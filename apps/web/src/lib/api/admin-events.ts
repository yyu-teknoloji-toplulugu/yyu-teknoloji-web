import { hasPermission } from "@/lib/admin/permissions";
import { IS_DEMO_AUTH_ENABLED } from "@/lib/api/auth";
import { apiRequest } from "@/lib/api/client";
import { mockCommittees } from "@/mocks/community";
import { mockAdminEvents } from "@/mocks/events-admin";
import type { UserRole } from "@/types/admin";
import type { EventStatus, PaginationMeta } from "@/types/event";
import type {
  AdminEventCreateInput,
  AdminEventCreateResponse,
  AdminEventDeleteResponse,
  AdminEventFilters,
  AdminEventListItem,
  AdminEventListResult,
  AdminEventUpdateInput,
  AdminEventUpdateResponse,
} from "@/types/event-admin";

const DEMO_EVENTS_SESSION_KEY = "yyu-admin-demo-events-v1";

function readDemoEventsStore(): AdminEventListItem[] {
  if (!IS_DEMO_AUTH_ENABLED) return [];
  try {
    const raw = window.sessionStorage.getItem(DEMO_EVENTS_SESSION_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as AdminEventListItem[];
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {
    // sessionStorage kullanılamazsa başlangıç verisi döndürülür
  }
  return mockAdminEvents.map((item) => ({ ...item }));
}

function writeDemoEventsStore(items: AdminEventListItem[]): void {
  if (!IS_DEMO_AUTH_ENABLED) return;
  try {
    window.sessionStorage.setItem(DEMO_EVENTS_SESSION_KEY, JSON.stringify(items));
  } catch {
    // sessizce geç
  }
}

export function clearDemoEventsStore(): void {
  if (typeof window === "undefined") return;
  try {
    window.sessionStorage.removeItem(DEMO_EVENTS_SESSION_KEY);
  } catch {
    // yoksay
  }
}

export function getDemoEventsSnapshotForDashboard(): AdminEventListItem[] {
  if (!IS_DEMO_AUTH_ENABLED) return [];
  return readDemoEventsStore();
}

/**
 * Europe/Istanbul (UTC+03:00) saat dilimindeki tarih ve saat girdilerini
 * backend için ISO-8601 UTC zaman damgasına dönüştürür.
 */
export function istanbulDateTimeToIso(
  dateStr: string,
  timeStr: string,
): string | null {
  if (!dateStr || !timeStr) return null;
  const parsed = new Date(`${dateStr}T${timeStr}:00+03:00`);
  if (Number.isNaN(parsed.getTime())) return null;
  return parsed.toISOString();
}

export function formatIstanbulDateRange(
  startsAt: string,
  endsAt: string | null,
): { dateText: string; timeText: string } {
  const startDate = new Date(startsAt);
  const dateText = new Intl.DateTimeFormat("tr-TR", {
    timeZone: "Europe/Istanbul",
    day: "numeric",
    month: "long",
    year: "numeric",
    weekday: "long",
  }).format(startDate);

  const startTime = new Intl.DateTimeFormat("tr-TR", {
    timeZone: "Europe/Istanbul",
    hour: "2-digit",
    minute: "2-digit",
  }).format(startDate);

  if (!endsAt) {
    return { dateText, timeText: startTime };
  }

  const endTime = new Intl.DateTimeFormat("tr-TR", {
    timeZone: "Europe/Istanbul",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(endsAt));

  return { dateText, timeText: `${startTime} – ${endTime}` };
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

export function validateCreateEventInput(
  input: AdminEventCreateInput,
): string | null {
  const title = input.title.trim();
  if (title.length < 3 || title.length > 160) {
    return "Etkinlik başlığı 3 ile 160 karakter arasında olmalıdır.";
  }

  const summary = input.summary.trim();
  if (summary.length < 10 || summary.length > 400) {
    return "Kısa açıklama 10 ile 400 karakter arasında olmalıdır.";
  }

  const description = input.description.trim();
  if (description.length < 20) {
    return "Detaylı açıklama en az 20 karakter olmalıdır.";
  }

  const location = input.location.trim();
  if (location.length < 2 || location.length > 200) {
    return "Etkinlik konumu 2 ile 200 karakter arasında olmalıdır.";
  }

  if (input.coverImageUrl) {
    try {
      const parsed = new URL(input.coverImageUrl);
      if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
        return "Kapak görseli URL'si yalnızca http veya https olabilir.";
      }
    } catch {
      return "Geçerli bir kapak görseli URL'si girin.";
    }
  }

  const startMs = Date.parse(input.startsAt);
  if (Number.isNaN(startMs)) {
    return "Geçerli bir başlangıç tarihi ve saati seçin.";
  }

  if (input.endsAt) {
    const endMs = Date.parse(input.endsAt);
    if (Number.isNaN(endMs)) {
      return "Geçerli bir bitiş tarihi ve saati seçin.";
    }
    if (endMs <= startMs) {
      return "Bitiş tarihi başlangıç tarihinden sonra olmalıdır.";
    }
  }

  if (input.capacity !== undefined) {
    if (!Number.isInteger(input.capacity) || input.capacity < 1) {
      return "Kontenjan pozitif bir tam sayı olmalıdır.";
    }
  }

  return null;
}

export function validateUpdateEventInput(
  input: AdminEventUpdateInput,
): string | null {
  if (input.title !== undefined) {
    const t = input.title.trim();
    if (t.length < 3 || t.length > 160) {
      return "Etkinlik başlığı 3 ile 160 karakter arasında olmalıdır.";
    }
  }
  if (input.summary !== undefined) {
    const s = input.summary.trim();
    if (s.length < 10 || s.length > 400) {
      return "Kısa açıklama 10 ile 400 karakter arasında olmalıdır.";
    }
  }
  if (input.description !== undefined && input.description.trim().length < 20) {
    return "Detaylı açıklama en az 20 karakter olmalıdır.";
  }
  if (input.location !== undefined) {
    const l = input.location.trim();
    if (l.length < 2 || l.length > 200) {
      return "Etkinlik konumu 2 ile 200 karakter arasında olmalıdır.";
    }
  }
  if (input.capacity !== undefined) {
    if (!Number.isInteger(input.capacity) || input.capacity < 1) {
      return "Kontenjan pozitif bir tam sayı olmalıdır.";
    }
  }
  return null;
}

export async function listAdminEvents(options: {
  role: UserRole;
  isDemo: boolean;
  accessToken?: string | null;
  filters?: AdminEventFilters;
  signal?: AbortSignal;
}): Promise<AdminEventListResult> {
  const { role, isDemo, accessToken, filters = {}, signal } = options;

  if (!hasPermission(role, "events:manage")) {
    throw new Error("Etkinlikleri görüntüleme yetkiniz bulunmuyor.");
  }

  const page = filters.page ?? 1;
  const limit = filters.limit ?? 10;
  const search = filters.search?.trim().toLocaleLowerCase("tr") ?? "";
  const statusFilter: EventStatus | "ALL" = filters.status ?? "ALL";

  if (isDemo && IS_DEMO_AUTH_ENABLED) {
    if (signal?.aborted) {
      throw new DOMException("Aborted", "AbortError");
    }

    const all = readDemoEventsStore();
    const stats = {
      total: all.length,
      upcoming: all.filter((e) => e.status === "UPCOMING").length,
      ongoing: all.filter((e) => e.status === "ONGOING").length,
      totalRegistrations: all.reduce(
        (acc, e) => acc + (e._count?.registrations ?? 0),
        0,
      ),
    };

    const filtered = all
      .filter((ev) => {
        if (statusFilter !== "ALL" && ev.status !== statusFilter) return false;
        if (search) {
          const match =
            ev.title.toLocaleLowerCase("tr").includes(search) ||
            ev.location.toLocaleLowerCase("tr").includes(search);
          if (!match) return false;
        }
        return true;
      })
      .sort(
        (a, b) =>
          new Date(b.startsAt).getTime() - new Date(a.startsAt).getTime(),
      );

    const total = filtered.length;
    const totalPages = Math.max(1, Math.ceil(total / limit));
    const safePage = Math.min(page, totalPages);
    const start = (safePage - 1) * limit;

    return {
      items: filtered.slice(start, start + limit),
      meta: { page: safePage, limit, total, totalPages },
      stats,
      isMockData: true,
      clientFilteredNotice: false,
    };
  }

  const { data, meta } = await apiRequest<
    AdminEventListItem[],
    PaginationMeta
  >("/admin/events", {
    accessToken,
    query: {
      page,
      limit,
      search: filters.search?.trim() || undefined,
    },
    signal,
  });

  const items = Array.isArray(data) ? data : [];
  const clientFilteredNotice = statusFilter !== "ALL";
  const filteredItems =
    statusFilter === "ALL"
      ? items
      : items.filter((item) => item.status === statusFilter);

  return {
    items: filteredItems,
    meta: meta ?? {
      page,
      limit,
      total: filteredItems.length,
      totalPages: 1,
    },
    stats: null,
    isMockData: false,
    clientFilteredNotice,
  };
}

export async function findAdminEventById(options: {
  role: UserRole;
  isDemo: boolean;
  accessToken?: string | null;
  eventId: string;
  signal?: AbortSignal;
}): Promise<AdminEventListItem | null> {
  const { role, isDemo, accessToken, eventId, signal } = options;
  let page = 1;
  let totalPages = 1;

  while (page <= totalPages) {
    if (signal?.aborted) return null;
    const res = await listAdminEvents({
      role,
      isDemo,
      accessToken,
      filters: { page, limit: 50 },
      signal,
    });
    const match = res.items.find((ev) => ev.id === eventId);
    if (match) return match;
    totalPages = res.meta.totalPages;
    page += 1;
  }

  return null;
}

export async function createAdminEvent(options: {
  role: UserRole;
  isDemo: boolean;
  accessToken?: string | null;
  input: AdminEventCreateInput;
}): Promise<AdminEventCreateResponse> {
  const { role, isDemo, accessToken, input } = options;

  if (!hasPermission(role, "events:manage")) {
    throw new Error("Etkinlik oluşturma yetkiniz bulunmuyor.");
  }

  const validationError = validateCreateEventInput(input);
  if (validationError) {
    throw new Error(validationError);
  }

  if (isDemo && IS_DEMO_AUTH_ENABLED) {
    const id = `evt-demo-${Date.now()}`;
    const slug = `${slugifyTr(input.title)}-${Date.now().toString(36)}`;
    const matchedCommittee = input.committeeId
      ? mockCommittees.find((c) => c.id === input.committeeId) ?? null
      : null;

    const newItem: AdminEventListItem = {
      id,
      title: input.title.trim(),
      slug,
      location: input.location.trim(),
      startsAt: input.startsAt,
      endsAt: input.endsAt ?? null,
      capacity: input.capacity ?? null,
      status: "UPCOMING",
      committee: matchedCommittee
        ? { id: matchedCommittee.id, name: matchedCommittee.name }
        : null,
      _count: { registrations: 0 },
    };

    const store = readDemoEventsStore();
    writeDemoEventsStore([newItem, ...store]);

    return {
      id: newItem.id,
      title: newItem.title,
      slug: newItem.slug,
      startsAt: newItem.startsAt,
      status: newItem.status,
    };
  }

  const { data } = await apiRequest<AdminEventCreateResponse>("/admin/events", {
    method: "POST",
    accessToken,
    body: {
      title: input.title.trim(),
      summary: input.summary.trim(),
      description: input.description.trim(),
      location: input.location.trim(),
      startsAt: input.startsAt,
      ...(input.endsAt ? { endsAt: input.endsAt } : {}),
      ...(input.coverImageUrl?.trim()
        ? { coverImageUrl: input.coverImageUrl.trim() }
        : {}),
      ...(input.capacity !== undefined ? { capacity: input.capacity } : {}),
      ...(input.committeeId ? { committeeId: input.committeeId } : {}),
    },
  });

  return data;
}

export async function updateAdminEvent(options: {
  id: string;
  role: UserRole;
  isDemo: boolean;
  accessToken?: string | null;
  input: AdminEventUpdateInput;
}): Promise<AdminEventUpdateResponse> {
  const { id, role, isDemo, accessToken, input } = options;

  if (!hasPermission(role, "events:manage")) {
    throw new Error("Etkinlik güncelleme yetkiniz bulunmuyor.");
  }

  const validationError = validateUpdateEventInput(input);
  if (validationError) {
    throw new Error(validationError);
  }

  if (isDemo && IS_DEMO_AUTH_ENABLED) {
    const store = readDemoEventsStore();
    const idx = store.findIndex((e) => e.id === id);
    if (idx === -1) {
      throw new Error("Güncellenecek etkinlik bulunamadı.");
    }

    const existing = store[idx];
    const updatedItem: AdminEventListItem = {
      ...existing,
      title: input.title !== undefined ? input.title.trim() : existing.title,
      location:
        input.location !== undefined ? input.location.trim() : existing.location,
      status: input.status ?? existing.status,
      capacity: input.capacity !== undefined ? input.capacity : existing.capacity,
    };

    const nextStore = store.slice();
    nextStore[idx] = updatedItem;
    writeDemoEventsStore(nextStore);

    return {
      id: updatedItem.id,
      title: updatedItem.title,
      slug: updatedItem.slug,
      status: updatedItem.status,
      updatedAt: new Date().toISOString(),
    };
  }

  const { data } = await apiRequest<AdminEventUpdateResponse>(
    `/admin/events/${id}`,
    {
      method: "PATCH",
      accessToken,
      body: {
        ...(input.title !== undefined ? { title: input.title.trim() } : {}),
        ...(input.summary !== undefined
          ? { summary: input.summary.trim() }
          : {}),
        ...(input.description !== undefined
          ? { description: input.description.trim() }
          : {}),
        ...(input.location !== undefined
          ? { location: input.location.trim() }
          : {}),
        ...(input.status !== undefined ? { status: input.status } : {}),
        ...(input.capacity !== undefined ? { capacity: input.capacity } : {}),
      },
    },
  );

  return data;
}

export async function deleteAdminEvent(options: {
  id: string;
  role: UserRole;
  isDemo: boolean;
  accessToken?: string | null;
}): Promise<AdminEventDeleteResponse> {
  const { id, role, isDemo, accessToken } = options;

  if (!hasPermission(role, "events:delete")) {
    throw new Error("Etkinlik silme yetkiniz bulunmuyor.");
  }

  if (isDemo && IS_DEMO_AUTH_ENABLED) {
    const store = readDemoEventsStore();
    if (!store.some((e) => e.id === id)) {
      throw new Error("Silinecek etkinlik bulunamadı.");
    }
    writeDemoEventsStore(store.filter((e) => e.id !== id));
    return { deleted: true };
  }

  const { data } = await apiRequest<AdminEventDeleteResponse>(
    `/admin/events/${id}`,
    {
      method: "DELETE",
      accessToken,
    },
  );

  return data;
}

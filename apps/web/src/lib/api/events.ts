import { cache } from "react";
import { webEnv } from "@/lib/env";
import type {
  EventDetail,
  EventGalleryPhoto,
  EventGalleryResult,
  EventStatus,
  EventSummary,
} from "@/types/event";

export interface GetEventsOptions {
  search?: string;
  status?: EventStatus;
  page?: number;
  limit?: number;
}

function getBaseApiUrl(): string {
  if (typeof window === "undefined") {
    return (process.env.API_INTERNAL_URL ?? webEnv.apiUrl).replace(/\/$/, "");
  }
  return webEnv.apiUrl.replace(/\/$/, "");
}

function sanitizePhotoUrl(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  if (!trimmed) return null;
  if (trimmed.startsWith("/") && !trimmed.startsWith("//")) {
    return trimmed;
  }
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === "https:" || parsed.protocol === "http:") {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
}

function asNonEmptyString(value: unknown): string | null {
  return typeof value === "string" && value.trim().length > 0
    ? value.trim()
    : null;
}

function asNullableNumber(value: unknown): number | null {
  return typeof value === "number" && Number.isFinite(value) ? value : null;
}

function normalizeGalleryPhoto(
  raw: unknown,
  index: number,
  eventTitleFallback?: string,
): EventGalleryPhoto | null {
  if (!raw || typeof raw !== "object") return null;
  const record = raw as Record<string, unknown>;
  const media =
    record.media && typeof record.media === "object"
      ? (record.media as Record<string, unknown>)
      : record.mediaAsset && typeof record.mediaAsset === "object"
        ? (record.mediaAsset as Record<string, unknown>)
        : null;

  const url = sanitizePhotoUrl(
    record.url ??
      record.imageUrl ??
      record.photoUrl ??
      record.mediaUrl ??
      media?.url,
  );
  if (!url) return null;

  const caption =
    asNonEmptyString(record.caption) ??
    asNonEmptyString(record.description) ??
    asNonEmptyString(record.title) ??
    null;

  const altText =
    asNonEmptyString(record.altText) ??
    asNonEmptyString(record.alt) ??
    asNonEmptyString(media?.altText) ??
    caption ??
    (eventTitleFallback
      ? `${eventTitleFallback} - Fotoğraf ${index + 1}`
      : `Etkinlik fotoğrafı ${index + 1}`);

  return {
    id: asNonEmptyString(record.id) ?? `gallery-photo-${index}`,
    url,
    thumbnailUrl: sanitizePhotoUrl(
      record.thumbnailUrl ?? record.thumbUrl ?? media?.thumbnailUrl,
    ),
    altText,
    caption,
    width: asNullableNumber(record.width ?? media?.width),
    height: asNullableNumber(record.height ?? media?.height),
    sortOrder:
      asNullableNumber(record.sortOrder ?? record.order ?? record.position) ??
      index,
    takenAt: asNonEmptyString(record.takenAt ?? record.capturedAt),
    createdAt: asNonEmptyString(record.createdAt ?? media?.createdAt),
  };
}

async function fetchPublicJson<T>(path: string): Promise<T | null> {
  try {
    const response = await fetch(`${getBaseApiUrl()}${path}`, {
      method: "GET",
      cache: "no-store",
    });

    if (!response.ok) {
      return null;
    }

    const parsed = (await response.json().catch(() => null)) as
      | { success?: boolean; data?: T }
      | null;

    if (parsed && typeof parsed === "object" && "data" in parsed) {
      return (parsed.data ?? null) as T | null;
    }

    return (parsed ?? null) as T | null;
  } catch {
    return null;
  }
}

export async function getEvents(
  options: GetEventsOptions = {},
): Promise<EventSummary[]> {
  const params = new URLSearchParams();
  if (options.search?.trim()) {
    params.set("search", options.search.trim());
  }
  if (options.status) {
    params.set("status", options.status);
  }
  if (options.page) {
    params.set("page", String(options.page));
  }
  params.set("limit", String(options.limit ?? 50));

  const qs = params.toString();
  const data = await fetchPublicJson<EventSummary[]>(
    `/events${qs ? `?${qs}` : ""}`,
  );

  return Array.isArray(data) ? data : [];
}

export const getEventBySlug = cache(
  async (slug: string): Promise<EventDetail | null> => {
    const trimmed = slug.trim();
    if (!trimmed) return null;

    return fetchPublicJson<EventDetail>(
      `/events/${encodeURIComponent(trimmed)}`,
    );
  },
);

export async function getNextUpcomingEvent(): Promise<EventSummary | null> {
  const upcomingEvents = await getEvents({ status: "UPCOMING", limit: 20 });
  const now = Date.now();

  const candidates = upcomingEvents
    .filter((event) => {
      if (event.status === "CANCELLED" || event.status === "COMPLETED") {
        return false;
      }
      const startsAtMs = Date.parse(event.startsAt);
      return Number.isFinite(startsAtMs) && startsAtMs > now;
    })
    .sort((a, b) => Date.parse(a.startsAt) - Date.parse(b.startsAt));

  return candidates[0] ?? null;
}

export async function getEventGallery(
  slug: string,
  eventTitleFallback?: string,
): Promise<EventGalleryResult> {
  const trimmed = slug.trim();
  if (!trimmed) {
    return {
      items: [],
      error: "Geçersiz etkinlik adresi.",
      statusCode: 400,
    };
  }

  try {
    const response = await fetch(
      `${getBaseApiUrl()}/events/${encodeURIComponent(trimmed)}/gallery`,
      {
        method: "GET",
        cache: "no-store",
      },
    );

    const parsed = (await response.json().catch(() => null)) as
      | {
          success?: boolean;
          data?:
            | unknown[]
            | {
                items?: unknown[];
                photos?: unknown[];
                gallery?: unknown[];
              };
          message?: unknown;
        }
      | unknown[]
      | null;

    if (!response.ok) {
      const serverMessage =
        parsed &&
        !Array.isArray(parsed) &&
        typeof parsed === "object" &&
        typeof parsed.message === "string" &&
        parsed.message.trim().length > 0
          ? parsed.message.trim()
          : null;

      return {
        items: [],
        error:
          response.status === 404
            ? (serverMessage ??
              "Etkinlik fotoğraf galerisi uç noktası henüz aktif değil veya galeri bulunamadı.")
            : response.status >= 500
              ? "Fotoğraf galerisi sunucu hatası nedeniyle yüklenemedi."
              : (serverMessage ?? "Fotoğraf galerisi yüklenirken bir hata oluştu."),
        statusCode: response.status,
      };
    }

    let rawList: unknown[] = [];
    if (Array.isArray(parsed)) {
      rawList = parsed;
    } else if (parsed && typeof parsed === "object" && "data" in parsed) {
      const payload = parsed.data;
      if (Array.isArray(payload)) {
        rawList = payload;
      } else if (payload && typeof payload === "object") {
        rawList =
          (Array.isArray(payload.items) && payload.items) ||
          (Array.isArray(payload.photos) && payload.photos) ||
          (Array.isArray(payload.gallery) && payload.gallery) ||
          [];
      }
    }

    const items = rawList
      .map((item, index) => normalizeGalleryPhoto(item, index, eventTitleFallback))
      .filter((photo): photo is EventGalleryPhoto => photo !== null)
      .sort((a, b) => a.sortOrder - b.sortOrder);

    return {
      items,
      error: null,
      statusCode: response.status,
    };
  } catch {
    return {
      items: [],
      error:
        "Etkinlik fotoğraf galerisine şu anda ulaşılamıyor. Lütfen tekrar deneyin.",
      statusCode: 503,
    };
  }
}

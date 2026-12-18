import { cache } from "react";
import { webEnv } from "@/lib/env";
import type { EventDetail, EventStatus, EventSummary } from "@/types/event";

export interface GetEventsOptions {
  search?: string;
  status?: EventStatus;
  page?: number;
  limit?: number;
}

function getBaseApiUrl(): string {
  return (process.env.API_INTERNAL_URL ?? webEnv.apiUrl).replace(/\/$/, "");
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

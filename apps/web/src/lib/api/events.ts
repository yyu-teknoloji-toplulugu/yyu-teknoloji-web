import { cache } from "react";
import { mockEvents } from "@/mocks/events";
import type { EventDetail, EventStatus, EventSummary } from "@/types/event";

export interface GetEventsOptions {
  search?: string;
  status?: EventStatus;
}

function toSummary(event: EventDetail): EventSummary {
  return {
    id: event.id,
    slug: event.slug,
    title: event.title,
    summary: event.summary,
    location: event.location,
    coverImageUrl: event.coverImageUrl,
    startsAt: event.startsAt,
    endsAt: event.endsAt,
    capacity: event.capacity,
    status: event.status,
    committee: event.committee,
    _count: event._count,
  };
}

export async function getEvents(options: GetEventsOptions = {}): Promise<EventSummary[]> {
  const query = options.search?.trim().toLocaleLowerCase("tr") ?? "";

  const filtered = mockEvents.filter((event) => {
    if (options.status && event.status !== options.status) {
      return false;
    }
    if (!query) {
      return true;
    }
    return [event.title, event.location, event.summary].some((field) =>
      field.toLocaleLowerCase("tr").includes(query),
    );
  });

  return filtered.map(toSummary);
}

export const getEventBySlug = cache(
  async (slug: string): Promise<EventDetail | null> => {
    return mockEvents.find((event) => event.slug === slug) ?? null;
  },
);

export async function getNextUpcomingEvent(): Promise<EventSummary | null> {
  const now = Date.now();
  const upcoming = mockEvents.find((event) => Date.parse(event.startsAt) > now);
  return upcoming ? toSummary(upcoming) : null;
}

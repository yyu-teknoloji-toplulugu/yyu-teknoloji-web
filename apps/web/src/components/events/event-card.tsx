import Link from "next/link";
import { formatEventDate } from "@/lib/utils/date";
import type { EventSummary } from "@/types/event";

interface EventCardProps {
  event: EventSummary;
}

export function EventCard({ event }: EventCardProps) {
  return (
    <Link className="event-card" href={`/etkinlikler/${event.slug}`}>
      <time dateTime={event.startsAt}>{formatEventDate(event.startsAt)}</time>
      <h3>{event.title}</h3>
      <p>{event.summary}</p>
      <span>
        {event.location} <b aria-hidden="true">↗</b>
      </span>
    </Link>
  );
}

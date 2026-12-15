import Link from "next/link";
import { Icon } from "@/components/ui/icons";
import { formatEventDate } from "@/lib/utils/date";
import type { EventSummary } from "@/types/event";

interface EventCardProps {
  event: EventSummary;
}

export function EventCard({ event }: EventCardProps) {
  return (
    <Link
      className="event-card"
      href={`/etkinlikler/${event.slug}`}
      aria-label={`${event.title} etkinliğinin detaylarını incele`}
    >
      <div className="card-head">
        <span className="event-card__date">
          <Icon name="calendar" size={15} />
          <time dateTime={event.startsAt}>{formatEventDate(event.startsAt)}</time>
        </span>
        {event.committee && (
          <span className="badge badge--neutral">{event.committee.name}</span>
        )}
      </div>
      <h3>{event.title}</h3>
      <p>{event.summary}</p>
      <div className="event-card__footer">
        <span className="meta-inline">
          <Icon name="map-pin" size={15} />
          <span>{event.location}</span>
        </span>
        <span className="event-card__arrow" aria-hidden="true">
          <Icon name="arrow-up-right" size={15} className="icon-arrow" />
        </span>
      </div>
    </Link>
  );
}

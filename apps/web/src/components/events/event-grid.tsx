import type { EventSummary } from "@/types/event";
import { EventCard } from "./event-card";

interface EventGridProps {
  items: EventSummary[];
}

export function EventGrid({ items }: EventGridProps) {
  return (
    <div className="cards">
      {items.map((event) => (
        <EventCard key={event.id} event={event} />
      ))}
    </div>
  );
}

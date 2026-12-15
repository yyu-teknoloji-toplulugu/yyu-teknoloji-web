import { Reveal } from "@/components/ui/reveal";
import type { EventSummary } from "@/types/event";
import { EventCard } from "./event-card";

interface EventGridProps {
  items: EventSummary[];
}

export function EventGrid({ items }: EventGridProps) {
  return (
    <div className="cards">
      {items.map((event, index) => (
        <Reveal
          key={event.id}
          delay={Math.min(index * 80, 320)}
          variant="up"
        >
          <EventCard event={event} />
        </Reveal>
      ))}
    </div>
  );
}

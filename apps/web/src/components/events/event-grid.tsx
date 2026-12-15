import { ScrollReveal } from "@/components/motion/scroll-reveal";
import type { EventSummary } from "@/types/event";
import { EventCard } from "./event-card";

interface EventGridProps {
  items: EventSummary[];
}

export function EventGrid({ items }: EventGridProps) {
  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {items.map((event, index) => (
        <ScrollReveal
          key={event.id}
          variant="fade-up"
          distance={28}
          duration={600}
          stagger={Math.min(index * 90, 270)}
        >
          <EventCard event={event} />
        </ScrollReveal>
      ))}
    </div>
  );
}

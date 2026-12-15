import Link from "next/link";
import { EventGrid } from "@/components/events/event-grid";
import { Container } from "@/components/ui/container";
import { SectionHeading } from "@/components/ui/section-heading";
import type { EventSummary } from "@/types/event";
import { FeaturedEvent } from "./featured-event";

interface EventsSectionProps {
  events: EventSummary[];
  featuredEvent: EventSummary | null;
}

export function EventsSection({ events, featuredEvent }: EventsSectionProps) {
  return (
    <section
      id="etkinlikler"
      data-motion-section="events"
      className="border-t border-[var(--border-subtle)] bg-[var(--bg-primary)] py-20 sm:py-24"
    >
      <Container className="space-y-10">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <SectionHeading
            eyebrow="03 · Etkinliklerimiz"
            title="Etkinliklerimiz"
            subtitle="Öğrenmek, üretmek ve tanışmak için bir araya gel."
          />
          <Link
            href="/etkinlikler"
            className="text-sm font-semibold text-[var(--accent-cyan)] hover:text-[var(--accent-mint)]"
          >
            Tüm etkinlikler ↗
          </Link>
        </div>

        {featuredEvent && <FeaturedEvent event={featuredEvent} />}

        <EventGrid items={events} />
      </Container>
    </section>
  );
}

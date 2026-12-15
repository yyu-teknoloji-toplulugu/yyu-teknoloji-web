import Link from "next/link";
import { EventCountdown } from "@/components/events/event-countdown";
import { ScrollReveal } from "@/components/motion/scroll-reveal";
import { formatEventDate } from "@/lib/utils/date";
import type { EventSummary } from "@/types/event";

interface FeaturedEventProps {
  event: EventSummary;
}

export function FeaturedEvent({ event }: FeaturedEventProps) {
  return (
    <ScrollReveal variant="scale-in" delay={120} duration={650}>
      <div className="grid gap-8 rounded-3xl border border-[var(--accent-primary)]/35 bg-gradient-to-br from-[var(--bg-navy)] via-[var(--surface)] to-[var(--bg-primary)] p-6 sm:p-10 transition duration-300 hover:border-[var(--accent-cyan)]/60 lg:grid-cols-12 lg:items-center">
        <div className="space-y-3 lg:col-span-7">
          <span className="inline-block font-mono text-xs font-semibold uppercase tracking-wider text-[var(--accent-mint)]">
            Yaklaşan Etkinlik
          </span>
          <h3 className="text-2xl sm:text-3xl font-bold text-[var(--text-primary)]">
            {event.title}
          </h3>
          <p className="text-sm sm:text-base leading-relaxed text-[var(--text-secondary)]">
            {event.summary}
          </p>
          <div className="flex flex-wrap gap-4 pt-1 font-mono text-xs text-[var(--accent-cyan)]">
            <time dateTime={event.startsAt}>{formatEventDate(event.startsAt)}</time>
            <span>•</span>
            <span>{event.location}</span>
          </div>
        </div>

        <div className="space-y-4 lg:col-span-5">
          <EventCountdown start={event.startsAt} />
          <div className="flex justify-end">
            <Link
              href={`/etkinlikler/${event.slug}`}
              className="group inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[var(--accent-mint)] px-6 py-2.5 text-sm font-bold text-[var(--bg-primary)] transition hover:bg-[#7bf2d2]"
            >
              <span>Detayları İncele</span>
              <span
                aria-hidden="true"
                className="inline-block transition-transform duration-200 group-hover:translate-x-[2px] group-hover:-translate-y-[2px]"
              >
                ↗
              </span>
            </Link>
          </div>
        </div>
      </div>
    </ScrollReveal>
  );
}

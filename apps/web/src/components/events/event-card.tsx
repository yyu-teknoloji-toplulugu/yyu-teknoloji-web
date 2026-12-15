import Link from "next/link";
import { formatEventDate } from "@/lib/utils/date";
import type { EventSummary } from "@/types/event";

interface EventCardProps {
  event: EventSummary;
}

export function EventCard({ event }: EventCardProps) {
  return (
    <Link
      href={`/etkinlikler/${event.slug}`}
      data-motion-card="interactive-light"
      className="group flex h-full flex-col overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface)] transition duration-300 hover:-translate-y-1 hover:border-[var(--accent-cyan)]/60"
    >
      <div className="relative aspect-[16/10] w-full overflow-hidden p-5 flex flex-col justify-between">
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-br from-[var(--bg-navy)] via-[var(--surface-elevated)] to-[var(--bg-primary)] transition-transform duration-300 ease-out md:group-hover:scale-[1.04]"
        />
        <div className="relative z-10 flex items-center justify-between gap-2">
          <span className="rounded-full border border-[var(--accent-mint)]/35 bg-[var(--bg-primary)]/70 px-3 py-1 font-mono text-[11px] font-semibold text-[var(--accent-mint)]">
            {event.committee?.name ?? "Topluluk Etkinliği"}
          </span>
          <span
            aria-hidden="true"
            className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[var(--border-subtle)] bg-[var(--bg-primary)]/70 text-xs text-[var(--text-primary)] transition duration-200 group-hover:translate-x-[2px] group-hover:-translate-y-[2px] group-hover:border-[var(--accent-mint)] group-hover:text-[var(--accent-mint)]"
          >
            ↗
          </span>
        </div>

        <time
          dateTime={event.startsAt}
          className="relative z-10 font-mono text-xs text-[var(--accent-cyan)]"
        >
          {formatEventDate(event.startsAt)}
        </time>
      </div>

      <div className="flex flex-1 flex-col justify-between p-5">
        <div>
          <h3 className="text-lg font-bold text-[var(--text-primary)] group-hover:text-[var(--accent-mint)] transition">
            {event.title}
          </h3>
          <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">
            {event.summary}
          </p>
        </div>

        <div className="mt-5 flex items-center justify-between border-t border-[var(--border-subtle)] pt-3 text-xs text-[var(--text-muted)]">
          <span>{event.location}</span>
          <span className="font-semibold text-[var(--accent-cyan)]">
            Detaylar →
          </span>
        </div>
      </div>
    </Link>
  );
}

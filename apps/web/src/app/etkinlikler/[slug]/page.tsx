import Link from "next/link";
import { notFound } from "next/navigation";
import { EventGallerySection } from "@/components/events/event-gallery-section";
import { EventParticipationCard } from "@/components/events/event-participation-card";
import { getEventBySlug, getEventGallery } from "@/lib/api/events";
import { formatEventDate } from "@/lib/utils/date";
import type { EventStatus } from "@/types/event";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ slug: string }> };

function getStatusMeta(status: EventStatus): {
  label: string;
  classes: string;
} {
  switch (status) {
    case "ONGOING":
      return {
        label: "Devam Ediyor",
        classes:
          "border-emerald-500/40 bg-emerald-500/15 text-emerald-300",
      };
    case "COMPLETED":
      return {
        label: "Tamamlandı",
        classes:
          "border-[var(--border-subtle)] bg-[var(--bg-secondary)] text-[var(--text-secondary)]",
      };
    case "CANCELLED":
      return {
        label: "İptal Edildi",
        classes: "border-red-500/40 bg-red-500/15 text-red-200",
      };
    case "UPCOMING":
    default:
      return {
        label: "Yaklaşan Etkinlik",
        classes:
          "border-[var(--accent-cyan)]/40 bg-[var(--accent-cyan)]/10 text-[var(--accent-cyan)]",
      };
  }
}

async function resolveEvent(params: Props["params"]) {
  const { slug } = await params;
  const event = await getEventBySlug(slug);
  if (!event) {
    notFound();
  }
  return event;
}

export async function generateMetadata({ params }: Props) {
  const event = await resolveEvent(params);
  return { title: event.title, description: event.summary };
}

export default async function EventPage({ params }: Props) {
  const event = await resolveEvent(params);
  const gallery = await getEventGallery(event.slug, event.title);
  const statusMeta = getStatusMeta(event.status);

  return (
    <main className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:py-16">
      <div className="mb-6">
        <Link
          href="/etkinlikler"
          className="inline-flex min-h-[40px] items-center gap-2 text-sm font-medium text-[var(--accent-cyan)] transition hover:underline"
        >
          ← Tüm Etkinliklere Dön
        </Link>
      </div>

      <div className="grid gap-8 lg:grid-cols-12 lg:items-start">
        {/* Sol: Etkinlik İçeriği */}
        <article className="yyu-stagger yyu-stagger-2 min-w-0 space-y-6 lg:col-span-8">
          {event.coverImageUrl ? (
            <div className="overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface)]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={event.coverImageUrl}
                alt={event.title}
                className="h-auto max-h-[420px] w-full object-cover"
              />
            </div>
          ) : null}

          <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface)]/90 p-6 sm:p-8 space-y-5">
            <div className="flex flex-wrap items-center gap-2.5">
              <span
                className={`inline-flex items-center rounded-full border px-3 py-1 text-xs font-semibold ${statusMeta.classes}`}
              >
                {statusMeta.label}
              </span>
              {event.committee ? (
                <span className="inline-flex items-center rounded-full border border-[var(--border-subtle)] bg-[var(--bg-secondary)] px-3 py-1 text-xs font-medium text-[var(--text-secondary)]">
                  {event.committee.name}
                </span>
              ) : null}
            </div>

            <h1 className="break-words font-[var(--font-heading)] text-2xl font-bold tracking-tight text-[var(--text-primary)] sm:text-3xl lg:text-4xl">
              {event.title}
            </h1>

            <p className="break-words text-base leading-relaxed text-[var(--text-secondary)]">
              {event.summary}
            </p>

            <div className="grid gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)] p-4 text-xs sm:grid-cols-2">
              <div>
                <span className="block text-[var(--text-muted)]">
                  Tarih ve Saat
                </span>
                <time
                  dateTime={event.startsAt}
                  className="mt-0.5 block font-medium text-[var(--text-primary)]"
                >
                  {formatEventDate(event.startsAt)}
                </time>
              </div>
              <div>
                <span className="block text-[var(--text-muted)]">Konum</span>
                <span className="mt-0.5 block font-medium text-[var(--text-primary)]">
                  {event.location}
                </span>
              </div>
            </div>

            <div className="border-t border-[var(--border-subtle)] pt-5">
              <h2 className="mb-3 font-[var(--font-heading)] text-lg font-semibold text-[var(--text-primary)]">
                Etkinlik Hakkında
              </h2>
              <div className="whitespace-pre-line text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base">
                {event.description}
              </div>
            </div>
          </div>

          <EventGallerySection
            eventSlug={event.slug}
            eventTitle={event.title}
            initialGallery={gallery}
          />
        </article>

        {/* Sağ: Sticky Katılım Kartı */}
        <div className="min-w-0 lg:col-span-4 lg:sticky lg:top-28">
          <EventParticipationCard event={event} />
        </div>
      </div>
    </main>
  );
}

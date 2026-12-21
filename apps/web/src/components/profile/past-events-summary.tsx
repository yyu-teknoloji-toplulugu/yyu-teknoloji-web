"use client";

import Link from "next/link";
import {
  resolveEffectiveTicketState,
  TicketStatusBadge,
} from "@/components/tickets/ticket-status-badge";
import { formatIstanbulDateRange } from "@/lib/api/admin-events";
import type { MemberRegistrationItem } from "@/lib/api/member-registrations";

interface PastEventsSummaryProps {
  registrations: MemberRegistrationItem[];
  loading: boolean;
  error: string | null;
  onRetry: () => void;
}

export function PastEventsSummary({
  registrations,
  loading,
  error,
  onRetry,
}: PastEventsSummaryProps) {
  const stats = registrations.reduce(
    (acc, reg) => {
      const state = resolveEffectiveTicketState(reg.status, reg.event?.status);
      acc.total += 1;
      if (state === "ATTENDED") acc.attended += 1;
      else if (state === "ACTIVE") acc.upcoming += 1;
      else acc.pastOrCancelled += 1;
      return acc;
    },
    { total: 0, attended: 0, upcoming: 0, pastOrCancelled: 0 },
  );

  const pastItems = registrations
    .filter((reg) => {
      const state = resolveEffectiveTicketState(reg.status, reg.event?.status);
      return state !== "ACTIVE";
    })
    .sort((a, b) => {
      const ta = a.event?.startsAt ? Date.parse(a.event.startsAt) : 0;
      const tb = b.event?.startsAt ? Date.parse(b.event.startsAt) : 0;
      return tb - ta;
    });

  return (
    <section
      aria-labelledby="past-events-summary-heading"
      className="rounded-[22px] border border-[var(--border-subtle)] bg-[var(--surface)]/90 p-6 sm:p-8"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--accent-cyan)]">
            Etkinlik Geçmişi
          </span>
          <h2
            id="past-events-summary-heading"
            className="mt-1 font-[var(--font-heading)] text-xl font-bold text-[var(--text-primary)]"
          >
            Geçmiş Etkinlik Özeti
          </h2>
        </div>

        <Link
          href="/biletlerim"
          className="inline-flex min-h-[40px] items-center rounded-full border border-[var(--border-subtle)] bg-[var(--bg-secondary)] px-4 text-xs font-semibold text-[var(--accent-cyan)] transition hover:border-[var(--accent-cyan)]"
        >
          Tüm Biletlerim →
        </Link>
      </div>

      {/* Özet İstatistik Kartları */}
      <dl className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)]/85 p-3.5">
          <dt className="text-[11px] text-[var(--text-muted)]">Toplam Kayıt</dt>
          <dd className="mt-1 font-mono text-xl font-bold text-[var(--text-primary)]">
            {loading ? "—" : stats.total}
          </dd>
        </div>
        <div className="rounded-xl border border-emerald-500/25 bg-emerald-500/[0.06] p-3.5">
          <dt className="text-[11px] text-emerald-200/80">Katılım Sağlanan</dt>
          <dd className="mt-1 font-mono text-xl font-bold text-emerald-300">
            {loading ? "—" : stats.attended}
          </dd>
        </div>
        <div className="rounded-xl border border-[var(--accent-cyan)]/25 bg-[var(--accent-cyan)]/[0.06] p-3.5">
          <dt className="text-[11px] text-[var(--accent-cyan)]/85">
            Aktif Bilet
          </dt>
          <dd className="mt-1 font-mono text-xl font-bold text-[var(--accent-cyan)]">
            {loading ? "—" : stats.upcoming}
          </dd>
        </div>
        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)]/85 p-3.5">
          <dt className="text-[11px] text-[var(--text-muted)]">
            Tamamlanan / İptal
          </dt>
          <dd className="mt-1 font-mono text-xl font-bold text-[var(--text-secondary)]">
            {loading ? "—" : stats.pastOrCancelled}
          </dd>
        </div>
      </dl>

      <div className="mt-6">
        {loading ? (
          <div
            aria-busy="true"
            aria-label="Etkinlik geçmişi yükleniyor"
            className="space-y-3"
          >
            {Array.from({ length: 3 }).map((_, idx) => (
              <div
                key={idx}
                className="h-20 w-full animate-pulse rounded-xl bg-[var(--bg-secondary)]"
              />
            ))}
          </div>
        ) : error ? (
          <div
            role="alert"
            className="flex flex-col items-center justify-center rounded-xl border border-red-500/35 bg-red-500/[0.07] px-5 py-7 text-center"
          >
            <p className="text-sm font-semibold text-red-200">
              Etkinlik geçmişi yüklenemedi
            </p>
            <p className="mt-1 max-w-md text-xs text-[var(--text-secondary)]">
              {error}
            </p>
            <button
              type="button"
              onClick={onRetry}
              className="mt-4 inline-flex min-h-[40px] items-center rounded-full border border-red-400/40 bg-red-500/15 px-4 text-xs font-semibold text-red-100 transition hover:bg-red-500/25 cursor-pointer"
            >
              Tekrar Dene
            </button>
          </div>
        ) : pastItems.length === 0 ? (
          <div
            role="status"
            className="flex flex-col items-center justify-center rounded-xl border border-dashed border-[var(--border-subtle)] bg-[var(--bg-secondary)]/55 px-5 py-8 text-center"
          >
            <p className="text-sm font-medium text-[var(--text-primary)]">
              Henüz geçmiş bir etkinlik kaydınız bulunmuyor.
            </p>
            <p className="mt-1 max-w-md text-xs leading-relaxed text-[var(--text-muted)]">
              Katıldığınız veya tamamlanan topluluk etkinliklerinin özeti burada
              listelenecektir.
            </p>
            <Link
              href="/etkinlikler"
              className="mt-4 inline-flex min-h-[40px] items-center rounded-full bg-[var(--accent-primary)] px-5 text-xs font-semibold text-white transition hover:brightness-110"
            >
              Etkinlikleri Keşfet
            </Link>
          </div>
        ) : (
          <ul className="space-y-3" aria-label="Geçmiş etkinlik listesi">
            {pastItems.slice(0, 8).map((reg) => {
              const ticketState = resolveEffectiveTicketState(
                reg.status,
                reg.event?.status,
              );
              const dateRange = reg.event?.startsAt
                ? formatIstanbulDateRange(
                    reg.event.startsAt,
                    reg.event.endsAt ?? null,
                  )
                : null;

              return (
                <li
                  key={reg.id}
                  className="flex flex-col justify-between gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)]/85 p-4 transition hover:border-[var(--accent-cyan)]/45 sm:flex-row sm:items-center"
                >
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="truncate text-sm font-semibold text-[var(--text-primary)]">
                        {reg.event?.title ?? "Topluluk Etkinliği"}
                      </h3>
                      <TicketStatusBadge state={ticketState} />
                    </div>
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[var(--text-muted)]">
                      {dateRange ? (
                        <span className="font-mono text-[var(--accent-cyan)]">
                          {dateRange.dateText}
                        </span>
                      ) : null}
                      {reg.event?.location ? (
                        <span>{reg.event.location}</span>
                      ) : null}
                    </div>
                  </div>

                  {reg.event?.slug ? (
                    <Link
                      href={`/etkinlikler/${reg.event.slug}`}
                      className="inline-flex min-h-[38px] shrink-0 items-center self-start rounded-lg border border-[var(--border-subtle)] px-3 text-xs font-medium text-[var(--text-secondary)] transition hover:border-[var(--accent-cyan)] hover:text-[var(--text-primary)] sm:self-center"
                    >
                      Etkinliği Gör →
                    </Link>
                  ) : null}
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </section>
  );
}

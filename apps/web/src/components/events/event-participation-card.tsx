"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { useMemberAuth } from "@/components/auth/member-auth-provider";
import { EventRegistrationConfirmModal } from "@/components/events/event-registration-confirm-modal";
import { EventRegistrationSuccessCard } from "@/components/events/event-registration-success-card";
import {
  APPROVED_MEMBERSHIP_BACKEND_VERIFIED,
  fetchMyRegistrations,
  mapRegistrationError,
  registerMemberForEvent,
  type MemberRegistrationItem,
} from "@/lib/api/member-registrations";
import { formatEventDate } from "@/lib/utils/date";
import type { EventDetail } from "@/types/event";

export function EventParticipationCard({ event }: { event: EventDetail }) {
  const { session, isLoading: authLoading } = useMemberAuth();
  const [registrations, setRegistrations] = useState<MemberRegistrationItem[]>(
    [],
  );
  const [loadingRegs, setLoadingRegs] = useState(false);
  const [fetchError, setFetchError] = useState<string | null>(null);
  const [retryToken, setRetryToken] = useState(0);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [justRegistered, setJustRegistered] = useState(false);
  const inFlightRef = useRef(false);

  const loadRegistrations = useCallback(
    (accessToken: string, signal: AbortSignal) => {
      setLoadingRegs(true);
      setFetchError(null);
      fetchMyRegistrations(accessToken, signal)
        .then((items) => {
          if (!signal.aborted) setRegistrations(items);
        })
        .catch((err) => {
          if (!signal.aborted) {
            setFetchError(
              err instanceof Error
                ? err.message
                : "Kayıt durumunuz şu anda kontrol edilemedi.",
            );
          }
        })
        .finally(() => {
          if (!signal.aborted) setLoadingRegs(false);
        });
    },
    [],
  );

  useEffect(() => {
    if (!session?.accessToken) {
      setRegistrations([]);
      setFetchError(null);
      setLoadingRegs(false);
      setConfirmOpen(false);
      setSubmitError(null);
      setJustRegistered(false);
      return;
    }

    const controller = new AbortController();
    loadRegistrations(session.accessToken, controller.signal);
    return () => controller.abort();
  }, [session?.accessToken, retryToken, loadRegistrations]);

  const handleConfirmRegister = async () => {
    if (
      !session?.accessToken ||
      inFlightRef.current ||
      !APPROVED_MEMBERSHIP_BACKEND_VERIFIED
    ) {
      return;
    }

    inFlightRef.current = true;
    setSubmitting(true);
    setSubmitError(null);
    try {
      const created = await registerMemberForEvent(
        event.id,
        session.accessToken,
      );
      setRegistrations((prev) => [created, ...prev]);
      setConfirmOpen(false);
      setJustRegistered(true);
    } catch (err) {
      const mapped = mapRegistrationError(err);
      setSubmitError(mapped.message);
      setConfirmOpen(false);
    } finally {
      inFlightRef.current = false;
      setSubmitting(false);
    }
  };

  const existingReg = registrations.find(
    (r) => (r.eventId ?? r.event?.id) === event.id && r.status !== "CANCELLED",
  );
  const isFull =
    event.capacity !== null && event._count.registrations >= event.capacity;
  const loginHref = `/giris?returnTo=${encodeURIComponent(
    `/etkinlikler/${event.slug}`,
  )}`;

  return (
    <aside className="min-w-0 rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface)]/95 p-5 shadow-xl space-y-5 sm:p-6">
      <div className="space-y-1">
        <h2 className="font-[var(--font-heading)] text-lg font-bold text-[var(--text-primary)]">
          Katılım Durumu
        </h2>
        <p className="text-xs text-[var(--text-secondary)]">
          Topluluk üyeleri için etkinlik katılım ve bilet alanı
        </p>
      </div>

      <dl className="space-y-2.5 border-y border-[var(--border-subtle)] py-4 text-xs text-[var(--text-secondary)]">
        <div className="flex items-start justify-between gap-3">
          <dt className="shrink-0">Tarih</dt>
          <dd className="text-right font-medium text-[var(--text-primary)]">
            {formatEventDate(event.startsAt)}
          </dd>
        </div>
        <div className="flex items-start justify-between gap-3">
          <dt className="shrink-0">Konum</dt>
          <dd className="text-right font-medium text-[var(--text-primary)]">
            {event.location}
          </dd>
        </div>
        {event.capacity !== null ? (
          <div className="flex items-start justify-between gap-3">
            <dt className="shrink-0">Kontenjan</dt>
            <dd className="text-right font-mono font-semibold text-[var(--accent-mint)]">
              {event.capacity} kişi
            </dd>
          </div>
        ) : null}
      </dl>

      {authLoading || (session && loadingRegs) ? (
        <div
          aria-label="Katılım durumu yükleniyor"
          className="space-y-3 animate-pulse"
        >
          <div className="h-11 w-full rounded-xl bg-[var(--bg-secondary)]" />
          <div className="h-4 w-2/3 rounded bg-[var(--bg-secondary)]" />
        </div>
      ) : event.status === "CANCELLED" ? (
        <div
          role="status"
          className="rounded-xl border border-red-500/35 bg-red-500/10 p-4 text-center space-y-1"
        >
          <p className="text-sm font-semibold text-red-200">
            Etkinlik İptal Edildi
          </p>
          <p className="text-xs text-red-200/80">
            Bu etkinlik iptal edildiği için katılım alınmamaktadır.
          </p>
        </div>
      ) : event.status === "COMPLETED" ? (
        <div
          role="status"
          className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)] p-4 text-center space-y-1"
        >
          <p className="text-sm font-semibold text-[var(--text-primary)]">
            Etkinlik Sona Erdi
          </p>
          <p className="text-xs text-[var(--text-secondary)]">
            Bu etkinliğin süresi tamamlanmıştır.
          </p>
        </div>
      ) : !session ? (
        <div className="space-y-4">
          <Link
            href={loginHref}
            className="flex w-full min-h-[44px] items-center justify-center rounded-xl bg-[var(--accent-blue)] px-4 text-sm font-semibold text-white transition hover:brightness-110"
          >
            Üye Girişi Yap
          </Link>
          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)] p-3.5 text-center text-xs text-[var(--text-secondary)]">
            <p>Henüz üye değil misiniz?</p>
            <Link
              href="/basvuru"
              className="mt-1 inline-flex font-semibold text-[var(--accent-mint)] hover:underline"
            >
              Topluluğa Katıl →
            </Link>
          </div>
        </div>
      ) : fetchError ? (
        <div
          role="alert"
          className="rounded-xl border border-red-500/35 bg-red-500/10 p-4 space-y-3"
        >
          <p className="text-xs leading-relaxed text-red-200">{fetchError}</p>
          <button
            type="button"
            onClick={() => setRetryToken((t) => t + 1)}
            className="w-full min-h-[42px] rounded-xl border border-red-400/40 bg-[var(--bg-secondary)] px-4 text-xs font-semibold text-[var(--text-primary)] hover:border-red-300"
          >
            Tekrar Dene
          </button>
        </div>
      ) : justRegistered ? (
        <EventRegistrationSuccessCard />
      ) : existingReg ? (
        <div className="space-y-4">
          <div
            role="status"
            className="flex items-start gap-3 rounded-xl border border-emerald-500/40 bg-emerald-500/10 p-4"
          >
            <svg
              className="mt-0.5 h-5 w-5 shrink-0 text-emerald-400"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <circle cx="12" cy="12" r="10" />
              <path d="m9 12 2 2 4-4" />
            </svg>
            <div className="space-y-1">
              <p className="text-sm font-semibold text-emerald-200">
                Bu etkinliğe kayıtlısınız
              </p>
              <p className="text-xs text-emerald-200/80">
                Etkinlik biletinizi ve detaylarını Biletlerim sayfasından
                görüntüleyebilirsiniz.
              </p>
            </div>
          </div>

          <Link
            href="/biletlerim"
            className="flex w-full min-h-[44px] items-center justify-center rounded-xl bg-[var(--accent-blue)] px-4 text-sm font-semibold text-white transition hover:brightness-110"
          >
            Biletlerime Git
          </Link>
        </div>
      ) : isFull ? (
        <div className="space-y-3">
          <div
            role="status"
            className="rounded-xl border border-amber-500/35 bg-amber-500/10 p-4 text-center"
          >
            <p className="text-sm font-semibold text-amber-200">
              Kontenjan Doldu
            </p>
          </div>
          <button
            type="button"
            disabled
            className="w-full min-h-[44px] cursor-not-allowed rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)] px-4 text-sm font-semibold text-[var(--text-muted)]"
          >
            Kontenjan Doldu
          </button>
        </div>
      ) : !APPROVED_MEMBERSHIP_BACKEND_VERIFIED ? (
        <div
          role="status"
          className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)] p-4 text-center space-y-1.5"
        >
          <p className="text-sm font-semibold text-[var(--text-primary)]">
            Etkinlik kayıtları şu anda kullanılamıyor
          </p>
          <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
            Kayıt işlemleri kısa süre içinde aktif hale getirilecektir.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {submitError ? (
            <div
              role="alert"
              className="rounded-xl border border-red-500/35 bg-red-500/10 px-3.5 py-2.5 text-xs text-red-200"
            >
              {submitError}
            </div>
          ) : null}
          <button
            type="button"
            disabled={submitting}
            onClick={() => {
              setSubmitError(null);
              setConfirmOpen(true);
            }}
            className="w-full min-h-[44px] rounded-xl bg-[var(--accent-blue)] px-4 text-sm font-semibold text-white transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {submitting ? "Kaydediliyor..." : "Etkinliğe Katıl"}
          </button>
        </div>
      )}

      <EventRegistrationConfirmModal
        event={event}
        open={confirmOpen}
        submitting={submitting}
        onCancel={() => setConfirmOpen(false)}
        onConfirm={() => void handleConfirmRegister()}
      />
    </aside>
  );
}

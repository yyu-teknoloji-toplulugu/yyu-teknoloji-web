"use client";

import { useEffect, useRef } from "react";
import { formatIstanbulDateRange } from "@/lib/api/admin-events";
import type { EventDetail } from "@/types/event";

interface EventRegistrationConfirmModalProps {
  event: EventDetail;
  open: boolean;
  submitting: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}

export function EventRegistrationConfirmModal({
  event,
  open,
  submitting,
  onCancel,
  onConfirm,
}: EventRegistrationConfirmModalProps) {
  const dialogRef = useRef<HTMLDivElement>(null);
  const cancelBtnRef = useRef<HTMLButtonElement>(null);
  const { dateText, timeText } = formatIstanbulDateRange(
    event.startsAt,
    event.endsAt,
  );

  useEffect(() => {
    if (!open) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    cancelBtnRef.current?.focus();

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !submitting) {
        onCancel();
        return;
      }

      if (e.key === "Tab" && dialogRef.current) {
        const focusables = dialogRef.current.querySelectorAll<HTMLElement>(
          'button:not([disabled]), [href], [tabindex]:not([tabindex="-1"])',
        );
        if (focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open, submitting, onCancel]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="event-reg-confirm-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
      onClick={() => {
        if (!submitting) onCancel();
      }}
    >
      <div
        ref={dialogRef}
        className="w-full max-w-md rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface)] p-6 shadow-2xl transition-all duration-300 motion-reduce:transition-none"
        onClick={(e) => e.stopPropagation()}
      >
        <h2
          id="event-reg-confirm-title"
          className="font-[var(--font-heading)] text-xl font-bold text-[var(--text-primary)]"
        >
          Etkinliğe Katıl
        </h2>

        <dl className="mt-4 space-y-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)] p-4 text-xs text-[var(--text-secondary)]">
          <div className="flex items-start justify-between gap-3">
            <dt className="shrink-0">Etkinlik</dt>
            <dd className="text-right font-semibold text-[var(--text-primary)]">
              {event.title}
            </dd>
          </div>
          <div className="flex items-start justify-between gap-3">
            <dt className="shrink-0">Tarih</dt>
            <dd className="text-right text-[var(--text-primary)]">{dateText}</dd>
          </div>
          <div className="flex items-start justify-between gap-3">
            <dt className="shrink-0">Saat</dt>
            <dd className="text-right font-mono text-[var(--text-primary)]">
              {timeText}
            </dd>
          </div>
          <div className="flex items-start justify-between gap-3">
            <dt className="shrink-0">Konum</dt>
            <dd className="text-right text-[var(--text-primary)]">
              {event.location}
            </dd>
          </div>
          {event.capacity !== null ? (
            <div className="flex items-start justify-between gap-3">
              <dt className="shrink-0">Kontenjan</dt>
              <dd className="text-right font-mono text-[var(--accent-mint)]">
                {event.capacity} kişi
              </dd>
            </div>
          ) : null}
        </dl>

        <p className="mt-4 text-xs leading-relaxed text-[var(--text-secondary)]">
          Kaydınızı tamamladığınızda etkinliğe özel QR biletiniz
          oluşturulacaktır.
        </p>

        <div className="mt-5 flex flex-col-reverse gap-2.5 sm:flex-row sm:justify-end">
          <button
            ref={cancelBtnRef}
            type="button"
            disabled={submitting}
            onClick={onCancel}
            className="min-h-[44px] rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)] px-4 text-xs font-semibold text-[var(--text-primary)] transition hover:border-[var(--accent-cyan)] disabled:cursor-not-allowed disabled:opacity-50"
          >
            Vazgeç
          </button>
          <button
            type="button"
            disabled={submitting}
            onClick={onConfirm}
            className="min-h-[44px] rounded-xl bg-[var(--accent-blue)] px-4 text-xs font-semibold text-white transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {submitting ? "Kaydediliyor..." : "Kaydımı Tamamla"}
          </button>
        </div>
      </div>
    </div>
  );
}

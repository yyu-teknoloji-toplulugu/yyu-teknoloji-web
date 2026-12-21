"use client";

import { useEffect, useRef } from "react";
import type { MemberRegistrationItem } from "@/lib/api/member-registrations";

interface TicketCancelDialogProps {
  registration: MemberRegistrationItem | null;
  submitting: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}

export function TicketCancelDialog({
  registration,
  submitting,
  onCancel,
  onConfirm,
}: TicketCancelDialogProps) {
  const dialogRef = useRef<HTMLDivElement>(null);
  const cancelBtnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!registration) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    cancelBtnRef.current?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !submitting) {
        onCancel();
        return;
      }

      if (event.key === "Tab" && dialogRef.current) {
        const focusables = dialogRef.current.querySelectorAll<HTMLElement>(
          'button:not([disabled]), [href], [tabindex]:not([tabindex="-1"])',
        );
        if (focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [registration, submitting, onCancel]);

  if (!registration) return null;

  const eventTitle = registration.event?.title ?? "Topluluk Etkinliği";

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="ticket-cancel-dialog-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#060E1C]/85 p-4 backdrop-blur-sm"
      onClick={() => {
        if (!submitting) onCancel();
      }}
    >
      <div
        ref={dialogRef}
        className="w-full max-w-md rounded-2xl border border-[#28364C] bg-[#0C182B] p-6 shadow-2xl"
        onClick={(event) => event.stopPropagation()}
      >
        <span className="inline-block font-mono text-[11px] font-semibold uppercase tracking-wider text-red-300">
          Kayıt İptali
        </span>
        <h2
          id="ticket-cancel-dialog-title"
          className="mt-1 font-[var(--font-heading)] text-lg font-bold text-[#F5F8FF]"
        >
          Etkinlik kaydınızı iptal etmek istiyor musunuz?
        </h2>
        <p className="mt-2 text-xs leading-relaxed text-[#B2C2D6]">
          <strong className="font-semibold text-[#F5F8FF]">{eventTitle}</strong>{" "}
          için oluşturulan dijital QR biletiniz geçersiz kılınacak ve
          kontenjanınız diğer üyelere açılacaktır.
        </p>

        <div className="mt-6 flex flex-col-reverse gap-2.5 sm:flex-row sm:justify-end">
          <button
            ref={cancelBtnRef}
            type="button"
            disabled={submitting}
            onClick={onCancel}
            className="min-h-[44px] rounded-xl border border-[#28364C] bg-[#060E1C] px-4 text-xs font-semibold text-[#F5F8FF] transition hover:border-[#38BDF8] disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer"
          >
            Vazgeç
          </button>
          <button
            type="button"
            disabled={submitting}
            onClick={onConfirm}
            className="min-h-[44px] rounded-xl border border-red-500/45 bg-red-500/20 px-4 text-xs font-semibold text-red-100 transition hover:bg-red-500/30 disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer"
          >
            {submitting ? "İptal Ediliyor..." : "Evet, Kaydımı İptal Et"}
          </button>
        </div>
      </div>
    </div>
  );
}

"use client";

import { useEffect, useRef } from "react";
import { TicketQRCode } from "@/components/tickets/ticket-qr-code";
import {
  TicketStatusBadge,
  type EffectiveTicketDisplayState,
} from "@/components/tickets/ticket-status-badge";

interface TicketFullscreenDialogProps {
  open: boolean;
  onClose: () => void;
  eventId: string;
  eventTitle: string;
  attendeeName?: string | null;
  qrPayload?: string | null;
  ticketState: EffectiveTicketDisplayState;
}

interface WakeLockSentinelLike {
  release: () => Promise<void>;
}

export function TicketFullscreenDialog({
  open,
  onClose,
  eventId,
  eventTitle,
  attendeeName,
  qrPayload,
  ticketState,
}: TicketFullscreenDialogProps) {
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);

  // Screen Wake Lock API: yalnızca tam ekran bilet açıkken etkinleştir
  useEffect(() => {
    if (!open) return;

    let released = false;
    let sentinel: WakeLockSentinelLike | null = null;

    const navWithWakeLock = navigator as Navigator & {
      wakeLock?: { request: (type: "screen") => Promise<WakeLockSentinelLike> };
    };

    if (navWithWakeLock.wakeLock?.request) {
      navWithWakeLock.wakeLock
        .request("screen")
        .then((s) => {
          if (released) {
            void s.release().catch(() => {});
          } else {
            sentinel = s;
          }
        })
        .catch(() => {
          // Wake Lock desteklenmiyorsa veya izin verilmezse sessizce devam et
        });
    }

    return () => {
      released = true;
      if (sentinel) {
        void sentinel.release().catch(() => {});
      }
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeBtnRef.current?.focus();

    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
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

    document.addEventListener("keydown", handleKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      document.removeEventListener("keydown", handleKey);
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="fullscreen-ticket-title"
      className="fixed inset-0 z-[60] flex items-center justify-center overflow-y-auto bg-[#060E1C]/95 p-4 pt-[max(1rem,env(safe-area-inset-top))] pb-[max(1rem,env(safe-area-inset-bottom))] transition-opacity duration-250 motion-reduce:transition-none"
      onClick={onClose}
    >
      <div
        ref={dialogRef}
        className="w-full max-w-md rounded-[24px] border border-[#28364C] bg-[#0C182B] p-6 text-center shadow-2xl space-y-5"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-3">
          <TicketStatusBadge state={ticketState} />
          <button
            ref={closeBtnRef}
            type="button"
            onClick={onClose}
            aria-label="Tam ekran bileti kapat"
            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full border border-[#28364C] bg-[#060E1C] text-sm font-semibold text-[#F5F8FF] transition hover:border-[#38BDF8]"
          >
            ✕
          </button>
        </div>

        <div className="space-y-1">
          <h2
            id="fullscreen-ticket-title"
            className="font-[var(--font-heading)] text-lg font-bold text-[#F5F8FF]"
          >
            {eventTitle}
          </h2>
          {attendeeName ? (
            <p className="text-xs font-medium text-[#B2C2D6]">{attendeeName}</p>
          ) : null}
        </div>

        <div className="flex justify-center py-2">
          <TicketQRCode
            qrPayload={qrPayload}
            eventId={eventId}
            sizePx={272}
          />
        </div>

        <p className="text-xs text-[#B2C2D6]">
          Girişte bu QR kodu görevliye gösteriniz.
        </p>

        <button
          type="button"
          onClick={onClose}
          className="w-full min-h-[44px] rounded-xl border border-[#28364C] bg-[#060E1C] px-4 text-xs font-semibold text-[#F5F8FF] transition hover:border-[#68F4CE]"
        >
          Kapat
        </button>
      </div>
    </div>
  );
}

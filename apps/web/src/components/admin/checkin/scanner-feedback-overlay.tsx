"use client";

import Link from "next/link";
import {
  getFeedbackConfig,
  type FeedbackConfig,
} from "@/lib/checkin/feedback-config";
import type { CheckInResult, ScannerState } from "@/types/checkin-admin";
import { ScannerFeedbackIcon } from "./scanner-feedback-icons";

interface ScannerFeedbackOverlayProps {
  state: ScannerState;
  result?: CheckInResult | null;
  selectedEventTitle?: string;
  backHref?: string;
  cameraErrorMessage?: string | null;
  isParticipantMasked?: boolean;
  isPreview?: boolean;
  reducedMotion?: boolean;
  onReset?: () => void;
  onRetryCamera?: () => void;
}

function formatIstanbulTime(iso?: string | null): string | null {
  if (!iso) return null;
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return null;
  return new Intl.DateTimeFormat("tr-TR", {
    timeZone: "Europe/Istanbul",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  }).format(date);
}

function getInitials(fullName: string): string {
  const parts = fullName.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "KT";
  if (parts.length === 1) return parts[0].slice(0, 2).toLocaleUpperCase("tr-TR");
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toLocaleUpperCase("tr-TR");
}

function ScanButtonIcon() {
  return (
    <svg
      className="h-4 w-4 shrink-0"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.1"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M3 7V5a2 2 0 0 1 2-2h2" />
      <path d="M17 3h2a2 2 0 0 1 2 2v2" />
      <path d="M21 17v2a2 2 0 0 1-2 2h-2" />
      <path d="M7 21H5a2 2 0 0 1-2-2v-2" />
      <path d="M7 12h10" />
    </svg>
  );
}

export function ScannerFeedbackOverlay({
  state,
  result,
  selectedEventTitle,
  backHref = "/admin/checkin",
  cameraErrorMessage,
  isParticipantMasked = false,
  isPreview = false,
  reducedMotion = false,
  onReset,
  onRetryCamera,
}: ScannerFeedbackOverlayProps) {
  const cfg: FeedbackConfig | null = getFeedbackConfig(state, result);
  if (!cfg) return null;

  const isHardwareState =
    state === "CAMERA_ERROR" || state === "PERMISSION_DENIED";
  const description = isHardwareState && cameraErrorMessage
    ? cameraErrorMessage
    : cfg.description;

  const attendee = result?.data?.attendee;
  const formattedTime = formatIstanbulTime(result?.data?.checkedInAt);
  const showParticipantCard =
    Boolean(attendee) &&
    (state === "SUCCESS" || state === "ALREADY_CHECKED_IN");

  const timeLabel =
    state === "ALREADY_CHECKED_IN" ? "İlk Giriş Saati" : "Yoklama Saati";

  return (
    <div
      role="status"
      aria-live={cfg.ariaLive}
      className={`relative z-20 flex w-full max-w-md flex-col items-center rounded-2xl border p-4 text-center shadow-2xl sm:p-6 ${cfg.surfaceClass} ${reducedMotion ? "yyu-pulse-reduced" : ""}`}
    >
      {(isPreview || result?.isMockData) ? (
        <span className="mb-2 inline-flex items-center rounded-full border border-[#304968] bg-[#050A13]/85 px-2.5 py-0.5 font-mono text-[10px] tracking-wider text-[#A8B8CD]">
          TASARIM ÖNİZLEMESİ
        </span>
      ) : null}

      <ScannerFeedbackIcon kind={cfg.iconKind} reducedMotion={reducedMotion} />

      <div className="yyu-pulse-heading-in mt-3 space-y-1.5">
        <h2 className={`text-lg font-bold tracking-tight sm:text-xl ${cfg.titleClass}`}>
          {cfg.title}
        </h2>
        <p className="text-sm leading-relaxed text-[#E2E8F0]/90">
          {description}
        </p>
      </div>

      {state === "WRONG_EVENT" && selectedEventTitle ? (
        <div className="yyu-pulse-fast-in mt-3 w-full rounded-xl border border-[#F97316]/35 bg-[#050A13]/75 px-3.5 py-2.5 text-left">
          <p className="text-[11px] font-medium uppercase tracking-wider text-[#FDBA74]">
            Seçili Etkinlik
          </p>
          <p className="mt-0.5 line-clamp-2 text-sm font-semibold text-[#F5F9FF]">
            {selectedEventTitle}
          </p>
        </div>
      ) : null}

      {showParticipantCard && attendee ? (
        <div className="yyu-pulse-card-in mt-3.5 w-full rounded-xl border border-[#1B2B43] bg-[#050A13]/80 p-3.5 text-left">
          <div className="flex items-center gap-3">
            <div
              aria-hidden="true"
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[#304968] bg-[#0D192B] text-sm font-bold text-[#F5F9FF]"
            >
              {isParticipantMasked ? "**" : getInitials(attendee.fullName)}
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center justify-between gap-1.5">
                <p className="truncate text-[20px] font-bold leading-snug text-[#F5F9FF] sm:text-[22px]">
                  {isParticipantMasked
                    ? "Katılımcı bilgisi gizlendi"
                    : attendee.fullName}
                </p>
                {cfg.badgeLabel ? (
                  <span
                    className={`inline-flex shrink-0 items-center rounded-full border px-2 py-0.5 text-[11px] font-semibold ${cfg.badgeClass}`}
                  >
                    {cfg.badgeLabel}
                  </span>
                ) : null}
              </div>
              {!isParticipantMasked && attendee.department ? (
                <p className="mt-0.5 truncate text-sm text-[#A8B8CD]">
                  {attendee.department}
                </p>
              ) : null}
            </div>
          </div>

          {formattedTime ? (
            <div className="mt-2.5 flex items-center justify-between border-t border-[#1B2B43]/80 pt-2 text-sm">
              <span className="text-[#A8B8CD]">{timeLabel}</span>
              <span className="font-mono font-semibold text-[#2DD4BF]">
                {formattedTime}
              </span>
            </div>
          ) : null}
        </div>
      ) : null}

      {/* Eylem Butonları */}
      {state !== "PROCESSING" ? (
        <div className="yyu-pulse-fast-in mt-4 flex w-full flex-col gap-2 sm:flex-row sm:justify-center">
          {cfg.isAuthExpired ? (
            <Link
              href="/admin/login"
              className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-[10px] bg-[#2878FF] px-4 py-2.5 text-sm font-semibold text-white transition-colors duration-120 hover:bg-[#438AFF] focus-visible:outline-2 focus-visible:outline-[#22D3EE] sm:w-auto"
            >
              {cfg.actionLabel}
            </Link>
          ) : isHardwareState ? (
            state === "CAMERA_ERROR" && onRetryCamera ? (
              <button
                type="button"
                onClick={onRetryCamera}
                className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-[10px] bg-[#2878FF] px-4 py-2.5 text-sm font-semibold text-white transition-colors duration-120 hover:bg-[#438AFF] focus-visible:outline-2 focus-visible:outline-[#22D3EE] sm:w-auto"
              >
                {cfg.actionLabel}
              </button>
            ) : null
          ) : cfg.actionLabel && onReset ? (
            <button
              type="button"
              onClick={onReset}
              className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-[10px] bg-[#2878FF] px-4 py-2.5 text-sm font-semibold text-white transition-colors duration-120 hover:bg-[#438AFF] focus-visible:outline-2 focus-visible:outline-[#22D3EE] sm:w-auto"
            >
              <ScanButtonIcon />
              <span>{cfg.actionLabel}</span>
            </button>
          ) : null}

          {state === "WRONG_EVENT" && cfg.secondaryActionLabel ? (
            <Link
              href={backHref}
              className="inline-flex min-h-[44px] w-full items-center justify-center rounded-[10px] border border-[#304968] bg-[#112039] px-4 py-2.5 text-sm font-semibold text-[#F5F9FF] transition-colors duration-120 hover:border-[#F97316] focus-visible:outline-2 focus-visible:outline-[#22D3EE] sm:w-auto"
            >
              {cfg.secondaryActionLabel}
            </Link>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}

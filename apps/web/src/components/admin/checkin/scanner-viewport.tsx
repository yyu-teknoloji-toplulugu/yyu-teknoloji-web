"use client";

import type { ReactNode } from "react";
import { QrCodeIcon } from "@/components/admin/admin-icons";
import { getFeedbackConfig } from "@/lib/checkin/feedback-config";
import type { CheckInResult, ScannerState } from "@/types/checkin-admin";
import { ScannerFeedbackOverlay } from "./scanner-feedback-overlay";
import { ScannerStatusBadge } from "./scanner-status-badge";
import { ScannerTargetFrame } from "./scanner-target-frame";

export function ScannerIdleState({
  onStartCamera,
  disabledReason,
}: {
  onStartCamera?: () => void;
  disabledReason?: string;
}) {
  return (
    <div className="flex flex-col items-center justify-center px-4 text-center">
      <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-[#1B2B43] bg-[#0D192B] text-[#2DD4BF]">
        <QrCodeIcon className="h-7 w-7" />
      </div>
      <h3 className="mt-4 text-base font-semibold text-[#F5F9FF]">
        Kamera Henüz Başlatılmadı
      </h3>
      <p className="mt-1.5 max-w-sm text-xs leading-relaxed text-[#A8B8CD]">
        Katılımcıların QR biletlerini doğrulamak için kamerayı kullanabilirsiniz.
      </p>
      <button
        type="button"
        onClick={onStartCamera}
        disabled={!onStartCamera}
        title={disabledReason}
        className="mt-4 inline-flex min-h-[44px] items-center gap-2 rounded-[10px] bg-[#2878FF] px-4 py-2.5 text-xs font-semibold text-white transition-colors duration-120 hover:bg-[#438AFF] disabled:cursor-not-allowed disabled:border disabled:border-[#1B2B43] disabled:bg-[#0D192B] disabled:text-[#A8B8CD]"
      >
        Kamerayı Başlat
      </button>
    </div>
  );
}

interface ScannerViewportProps {
  state: ScannerState;
  showSimulatedScanLine?: boolean;
  controls?: ReactNode;
  feedbackBanner?: ReactNode;
  videoSlot?: ReactNode;
  errorMessage?: string | null;
  result?: CheckInResult | null;
  selectedEventTitle?: string;
  backHref?: string;
  isParticipantMasked?: boolean;
  isPreview?: boolean;
  reducedMotion?: boolean;
  targetFrameRef?: React.RefObject<HTMLDivElement | null>;
  onStartCamera?: () => void;
  onResetResult?: () => void;
}

export function ScannerViewport({
  state,
  showSimulatedScanLine = false,
  controls,
  feedbackBanner,
  videoSlot,
  errorMessage,
  result,
  selectedEventTitle,
  backHref = "/admin/checkin",
  isParticipantMasked = false,
  isPreview = false,
  reducedMotion = false,
  targetFrameRef,
  onStartCamera,
  onResetResult,
}: ScannerViewportProps) {
  const isInactive = state === "IDLE" || state === "STOPPED";
  const feedbackCfg = getFeedbackConfig(state, result);
  const hasOverlay = Boolean(feedbackCfg);

  return (
    <div
      className={`relative overflow-hidden rounded-[22px] border border-[#1B2B43] bg-[#02060D] shadow-inner w-full ${
        hasOverlay
          ? "min-h-[440px] sm:min-h-[500px]"
          : "aspect-square sm:aspect-[4/3] min-h-[340px] max-h-[68dvh] supports-[height:100svh]:max-h-[68svh]"
      }`}
    >
      {/* 1. Kamera video katmanı */}
      <div className="absolute inset-0 flex items-center justify-center">
        {videoSlot}
      </div>

      {/* 2. Koyu rehber katmanı (sonuç/işlem sırasında hafif karartma) */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 transition-colors duration-200 ${
          hasOverlay
            ? "bg-[#02060D]/80"
            : "bg-[radial-gradient(circle_at_center,transparent_36%,rgba(2,6,13,0.72)_100%)]"
        }`}
      />

      {/* 3 & 4. QR hedefleme çerçevesi ve tarama çizgisi */}
      <div className="absolute inset-0 flex items-center justify-center p-4">
        {isInactive ? (
          <div className="relative z-10">
            <ScannerIdleState onStartCamera={onStartCamera} />
          </div>
        ) : (
          <ScannerTargetFrame
            state={state}
            showScanLine={showSimulatedScanLine && !hasOverlay}
            frameRef={targetFrameRef}
          />
        )}
      </div>

      {/* 4b. Tekil sonuç ve işlem geri bildirim katmanı (kontrolleri kapatmaz) */}
      {hasOverlay ? (
        <div className="absolute inset-x-3 top-14 bottom-20 z-20 flex items-center justify-center overflow-y-auto py-2">
          <ScannerFeedbackOverlay
            state={state}
            result={result}
            selectedEventTitle={selectedEventTitle}
            backHref={backHref}
            cameraErrorMessage={errorMessage}
            isParticipantMasked={isParticipantMasked}
            isPreview={isPreview}
            reducedMotion={reducedMotion}
            onReset={onResetResult}
            onRetryCamera={onStartCamera}
          />
        </div>
      ) : null}

      {/* 5. Durum geri bildirim katmanı */}
      <div className="pointer-events-none absolute inset-x-4 top-4 z-30 flex items-center justify-between gap-2">
        <ScannerStatusBadge state={state} />
        {feedbackBanner}
      </div>

      {/* 6. Kamera kontrolleri katmanı (acil durdurma her zaman erişilebilir) */}
      {controls ? (
        <div className="absolute inset-x-3 bottom-3 z-30 flex justify-center">
          {controls}
        </div>
      ) : null}
    </div>
  );
}

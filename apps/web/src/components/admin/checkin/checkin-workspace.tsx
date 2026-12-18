"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { EventStatusBadge } from "@/components/admin/events/event-status-badge";
import { useCheckInController } from "@/hooks/use-check-in-controller";
import { useCheckInFeedback } from "@/hooks/use-check-in-feedback";
import {
  INITIAL_SESSION_STATS,
  type CheckInSessionStats,
} from "@/hooks/use-check-in-session-stats";
import {
  useScannerPreferences,
  type ScannerPreferences,
} from "@/hooks/use-scanner-preferences";
import { formatIstanbulDateRange } from "@/lib/api/admin-events";
import type { SoundVolumeLevel } from "@/lib/checkin/checkin-sound-effects";
import type { CheckInResult, ScannerState } from "@/types/checkin-admin";
import type { AdminEventListItem } from "@/types/event-admin";
import { CheckInSessionStatistics } from "./check-in-session-statistics";
import { CheckInStatisticsDrawer } from "./check-in-statistics-drawer";
import { ManualTicketPanel } from "./manual-ticket-panel";
import { ScannerControlBar } from "./scanner-control-bar";
import { ScannerEventInfo } from "./scanner-event-info";
import { ScannerFeedbackSettings } from "./scanner-feedback-settings";
import { ScannerStatusBadge } from "./scanner-status-badge";
import { ScannerVideo } from "./scanner-video";
import { ScannerViewport } from "./scanner-viewport";

interface CheckInWorkspaceProps {
  event: AdminEventListItem;
  scannerState?: ScannerState;
  showSimulatedScanLine?: boolean;
  result?: CheckInResult | null;
  backHref?: string;
  enableLiveCamera?: boolean;
  reducedMotion?: boolean;
  previewStats?: CheckInSessionStats;
  onResetPreview?: () => void;
  onPreviewManualSubmit?: (code: string) => void;
  onResetPreviewStats?: () => void;
  onRefreshEvent?: () => void;
  isRefreshingEvent?: boolean;
  lastRefreshedAt?: string | null;
  eventRefreshError?: string | null;
}

export function CheckInWorkspace(props: CheckInWorkspaceProps) {
  const {
    preferences,
    setSoundEnabled,
    setVibrationEnabled,
    setSoundVolume,
  } = useScannerPreferences();

  if (props.enableLiveCamera) {
    return (
      <LiveCheckInWorkspace
        {...props}
        preferences={preferences}
        onSoundEnabledChange={setSoundEnabled}
        onVibrationEnabledChange={setVibrationEnabled}
        onVolumeChange={setSoundVolume}
      />
    );
  }

  return (
    <CheckInWorkspaceShell
      {...props}
      preferences={preferences}
      onSoundEnabledChange={setSoundEnabled}
      onVibrationEnabledChange={setVibrationEnabled}
      onVolumeChange={setSoundVolume}
    />
  );
}

function LiveCheckInWorkspace(
  props: CheckInWorkspaceProps & {
    preferences: ScannerPreferences;
    onSoundEnabledChange: (enabled: boolean) => void;
    onVibrationEnabledChange: (enabled: boolean) => void;
    onVolumeChange: (volume: SoundVolumeLevel) => void;
  },
) {
  const controller = useCheckInController({
    eventId: props.event.id,
    eventStatus: props.event.status,
    enableLiveCamera: true,
  });

  useCheckInFeedback({
    checkInResult: controller.checkInResult,
    isProcessing: controller.isProcessing,
    preferences: props.preferences,
  });

  return <CheckInWorkspaceShell {...props} controller={controller} />;
}

function CheckInWorkspaceShell({
  event,
  scannerState = "IDLE",
  showSimulatedScanLine = false,
  result = null,
  backHref = "/admin/checkin",
  enableLiveCamera = false,
  reducedMotion = false,
  previewStats,
  onResetPreview,
  onPreviewManualSubmit,
  onResetPreviewStats,
  onRefreshEvent,
  isRefreshingEvent = false,
  lastRefreshedAt = null,
  eventRefreshError = null,
  preferences,
  onSoundEnabledChange,
  onVibrationEnabledChange,
  onVolumeChange,
  controller,
}: CheckInWorkspaceProps & {
  preferences: ScannerPreferences;
  onSoundEnabledChange: (enabled: boolean) => void;
  onVibrationEnabledChange: (enabled: boolean) => void;
  onVolumeChange: (volume: SoundVolumeLevel) => void;
  controller?: ReturnType<typeof useCheckInController>;
}) {
  const [focusMode, setFocusMode] = useState(false);
  const [previewManualExpanded, setPreviewManualExpanded] = useState(false);
  const [previewMobileStatsOpen, setPreviewMobileStatsOpen] = useState(false);

  const mobileStatsOpen =
    enableLiveCamera && controller
      ? controller.isStatsDrawerOpen
      : previewMobileStatsOpen;

  const handleMobileStatsOpenChange = (next: boolean) => {
    if (enableLiveCamera && controller) {
      controller.setIsStatsDrawerOpen(next);
    } else {
      setPreviewMobileStatsOpen(next);
    }
  };

  const activeStats =
    enableLiveCamera && controller
      ? controller.sessionStats
      : (previewStats ?? INITIAL_SESSION_STATS);

  const handleResetStats =
    enableLiveCamera && controller
      ? controller.resetSessionStats
      : onResetPreviewStats;

  const isManualExpanded =
    enableLiveCamera && controller
      ? controller.isManualOpen
      : previewManualExpanded;

  const handleManualExpandedChange = (next: boolean) => {
    if (enableLiveCamera && controller) {
      controller.setIsManualOpen(next);
    } else {
      setPreviewManualExpanded(next);
    }
  };

  const handleManualSubmit = async (code: string) => {
    if (enableLiveCamera && controller) {
      const res = await controller.submitCheckInCandidate(code, "MANUAL");
      return Boolean(res);
    }
    onPreviewManualSubmit?.(code);
    return true;
  };

  const manualDisabled =
    enableLiveCamera && controller
      ? !controller.isAuthorizedForCheckIn
      : !onPreviewManualSubmit;

  useEffect(() => {
    if (!focusMode) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setFocusMode(false);
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [focusMode]);

  const effectiveState: ScannerState =
    enableLiveCamera && controller ? controller.effectiveState : scannerState;
  const activeResult =
    enableLiveCamera && controller ? controller.checkInResult : result;

  const { dateText, timeText } = formatIstanbulDateRange(
    event.startsAt,
    event.endsAt,
  );

  const headerSection = (
    <div className="flex flex-col gap-3 rounded-[16px] border border-[#1B2B43] bg-[#0D192B] p-4 sm:flex-row sm:items-center sm:justify-between">
      <div className="min-w-0 space-y-1">
        <div className="flex flex-wrap items-center gap-2">
          <Link
            href={backHref}
            className="text-xs font-medium text-[#22D3EE] hover:underline"
          >
            ← Etkinlik Seçimine Dön
          </Link>
          <span className="text-xs text-[#304968]">/</span>
          <span className="text-xs text-[#A8B8CD]">Katılım Doğrulama</span>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <h1 className="truncate text-lg font-bold text-[#F5F9FF] sm:text-xl">
            {event.title}
          </h1>
          <EventStatusBadge status={event.status} />
        </div>
        <p className="text-xs text-[#A8B8CD]">
          {dateText} · {timeText} · {event.location}
        </p>
      </div>

      <div className="flex shrink-0 items-center gap-2">
        <ScannerStatusBadge state={effectiveState} />
        {focusMode ? (
          <button
            type="button"
            onClick={() => setFocusMode(false)}
            className="min-h-[44px] rounded-[10px] border border-[#304968] bg-[#112039] px-3.5 py-2 text-xs font-semibold text-[#F5F9FF] transition-colors duration-120 hover:border-[#2DD4BF]"
          >
            Odaktan Çık (ESC)
          </button>
        ) : null}
      </div>
    </div>
  );

  const workspaceBody = (
    <div className="grid gap-6 lg:grid-cols-12">
      {/* Sol / Ana Tarayıcı Alanı (~%67) */}
      <div className="min-w-0 space-y-4 lg:col-span-8">
        <ScannerViewport
          state={effectiveState}
          showSimulatedScanLine={
            enableLiveCamera && controller
              ? controller.isCameraActive &&
                !controller.isPaused &&
                !controller.isProcessing &&
                !controller.checkInResult
              : showSimulatedScanLine
          }
          errorMessage={
            enableLiveCamera && controller ? controller.cameraErrorMessage : undefined
          }
          result={activeResult}
          selectedEventTitle={event.title}
          backHref={backHref}
          isParticipantMasked={
            enableLiveCamera && controller ? controller.isParticipantMasked : false
          }
          isPreview={!enableLiveCamera}
          reducedMotion={reducedMotion}
          targetFrameRef={controller?.targetFrameRef}
          onStartCamera={
            enableLiveCamera && controller?.isAuthorizedForCamera
              ? controller.handleStartCamera
              : undefined
          }
          onResetResult={
            enableLiveCamera && controller
              ? controller.handleResetForNextScan
              : onResetPreview
          }
          feedbackBanner={
            enableLiveCamera && controller?.isProcessing ? (
              <span className="rounded-full border border-[#2878FF]/50 bg-[#050A13]/90 px-3 py-1 text-xs font-medium text-[#93C5FD]">
                Bilet doğrulanıyor...
              </span>
            ) : controller?.guidanceMessage ? (
              <span className="rounded-full border border-[#F59E0B]/50 bg-[#050A13]/90 px-3 py-1 text-xs font-medium text-[#FCD34D]">
                {controller.guidanceMessage}
              </span>
            ) : controller?.decoderEngine && controller.isCameraActive ? (
              <span className="hidden rounded-full border border-[#1B2B43] bg-[#050A13]/85 px-2.5 py-1 font-mono text-[10px] text-[#A8B8CD] sm:inline-flex">
                {controller.decoderEngine === "native-barcode-detector"
                  ? "Yerel Tarayıcı"
                  : "ZXing Motoru"}
              </span>
            ) : null
          }
          videoSlot={
            enableLiveCamera && controller ? (
              <ScannerVideo
                videoRef={controller.videoRef}
                active={controller.isCameraActive}
                isMirrored={controller.isMirrored}
              />
            ) : null
          }
          controls={
            <ScannerControlBar
              state={effectiveState}
              focusMode={focusMode}
              canSwitchCamera={
                Boolean(enableLiveCamera && controller && controller.devices.length > 1)
              }
              torchSupported={Boolean(enableLiveCamera && controller?.torchSupported)}
              torchEnabled={Boolean(controller?.torchEnabled)}
              isSwitching={Boolean(controller?.isSwitching)}
              onToggleFocusMode={() => setFocusMode((prev) => !prev)}
              onStartCamera={
                enableLiveCamera && controller?.isAuthorizedForCamera
                  ? controller.handleStartCamera
                  : undefined
              }
              onPauseOrResume={
                enableLiveCamera && controller?.isCameraActive
                  ? controller.handlePauseOrResume
                  : undefined
              }
              onStopCamera={
                enableLiveCamera && controller?.isCameraActive
                  ? controller.handleStopCamera
                  : undefined
              }
              onSwitchCamera={
                enableLiveCamera && controller && controller.devices.length > 1
                  ? controller.handleSwitchCamera
                  : undefined
              }
              onToggleTorch={
                enableLiveCamera && controller?.torchSupported
                  ? controller.handleToggleTorch
                  : undefined
              }
            />
          }
        />

        {/* Mobilde kompakt özet + çekmece, manuel giriş ve ayarlar tarayıcı altında */}
        <div className="space-y-4 lg:hidden">
          <CheckInStatisticsDrawer
            stats={activeStats}
            open={mobileStatsOpen}
            onOpenChange={handleMobileStatsOpenChange}
            isProcessing={Boolean(controller?.isProcessing)}
            isDemo={Boolean(controller?.isDemoMode)}
            isPreview={!enableLiveCamera}
            onResetStats={handleResetStats}
          />
          <ManualTicketPanel
            eventId={event.id}
            disabled={manualDisabled}
            isProcessing={Boolean(controller?.isProcessing)}
            isCameraActive={Boolean(controller?.isCameraActive)}
            expanded={isManualExpanded}
            onExpandedChange={handleManualExpandedChange}
            onSubmitTicket={handleManualSubmit}
          />
          <ScannerFeedbackSettings
            preferences={preferences}
            onSoundEnabledChange={onSoundEnabledChange}
            onVibrationEnabledChange={onVibrationEnabledChange}
            onVolumeChange={onVolumeChange}
          />
        </div>
      </div>

      {/* Sağ Bilgi Paneli (~%33) */}
      <aside className="min-w-0 space-y-4 lg:col-span-4">
        <ScannerEventInfo
          event={event}
          onRefresh={onRefreshEvent}
          isRefreshing={isRefreshingEvent}
          lastRefreshedAt={lastRefreshedAt}
          refreshError={eventRefreshError}
        />
        <div className="hidden space-y-4 lg:block">
          <CheckInSessionStatistics
            stats={activeStats}
            isProcessing={Boolean(controller?.isProcessing)}
            isDemo={Boolean(controller?.isDemoMode)}
            isPreview={!enableLiveCamera}
            onResetStats={handleResetStats}
          />
          <ManualTicketPanel
            eventId={event.id}
            disabled={manualDisabled}
            isProcessing={Boolean(controller?.isProcessing)}
            isCameraActive={Boolean(controller?.isCameraActive)}
            expanded={isManualExpanded}
            onExpandedChange={handleManualExpandedChange}
            onSubmitTicket={handleManualSubmit}
          />
          <ScannerFeedbackSettings
            preferences={preferences}
            onSoundEnabledChange={onSoundEnabledChange}
            onVibrationEnabledChange={onVibrationEnabledChange}
            onVolumeChange={onVolumeChange}
          />
        </div>
      </aside>
    </div>
  );

  if (focusMode) {
    return (
      <div
        role="region"
        aria-label="Odak Modu QR Tarayıcı"
        className="fixed inset-0 z-50 min-h-[100dvh] overflow-y-auto bg-[#050A13] p-4 pt-[max(0.75rem,env(safe-area-inset-top))] pb-[max(1rem,env(safe-area-inset-bottom))] transition-all duration-250 sm:p-6"
      >
        <div className="mx-auto max-w-7xl space-y-4">
          {headerSection}
          {workspaceBody}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {headerSection}
      {workspaceBody}
    </div>
  );
}

"use client";

import type { ScannerState } from "@/types/checkin-admin";

interface ScannerControlBarProps {
  state: ScannerState;
  focusMode: boolean;
  canSwitchCamera?: boolean;
  torchSupported?: boolean;
  torchEnabled?: boolean;
  isSwitching?: boolean;
  onToggleFocusMode: () => void;
  onStartCamera?: () => void;
  onPauseOrResume?: () => void;
  onStopCamera?: () => void;
  onSwitchCamera?: () => void;
  onToggleTorch?: () => void;
}

export function ScannerControlBar({
  state,
  focusMode,
  canSwitchCamera = false,
  torchSupported = false,
  torchEnabled = false,
  isSwitching = false,
  onToggleFocusMode,
  onStartCamera,
  onPauseOrResume,
  onStopCamera,
  onSwitchCamera,
  onToggleTorch,
}: ScannerControlBarProps) {
  const isPaused = state === "PAUSED";
  const isRunning =
    state === "SCANNING" ||
    state === "CAMERA_READY" ||
    state === "QR_DETECTED" ||
    state === "PROCESSING" ||
    state === "PAUSED";

  const btnBase =
    "inline-flex min-h-[44px] min-w-[44px] items-center justify-center gap-1.5 rounded-[10px] border border-[#1B2B43] bg-[#0D192B]/90 px-3 text-xs font-medium text-[#F5F9FF] transition-colors duration-120 hover:border-[#304968] hover:bg-[#112039] focus-visible:outline-2 focus-visible:outline-[#2878FF] disabled:cursor-not-allowed disabled:opacity-45";

  return (
    <div
      role="toolbar"
      aria-label="Kamera tarayıcı kontrolleri"
      className="flex flex-wrap items-center justify-center gap-2 rounded-[14px] border border-[#1B2B43] bg-[#050A13]/90 p-2 backdrop-blur-sm"
    >
      {!isRunning ? (
        <button
          type="button"
          onClick={onStartCamera}
          disabled={!onStartCamera || state === "REQUESTING_PERMISSION"}
          aria-label="Kamerayı Başlat"
          className={btnBase}
        >
          <svg className="h-4 w-4 text-[#2DD4BF]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z" />
            <circle cx="12" cy="13" r="3" />
          </svg>
          <span className="hidden sm:inline">Kamerayı Başlat</span>
        </button>
      ) : (
        <>
          <button
            type="button"
            onClick={onPauseOrResume}
            disabled={!onPauseOrResume}
            aria-label={isPaused ? "Taramaya Devam Et" : "Taramayı Duraklat"}
            className={btnBase}
          >
            {isPaused ? (
              <svg className="h-4 w-4 text-[#2DD4BF]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <polygon points="6 3 20 12 6 21 6 3" />
              </svg>
            ) : (
              <svg className="h-4 w-4 text-[#F59E0B]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <rect x="14" y="4" width="4" height="16" rx="1" />
                <rect x="6" y="4" width="4" height="16" rx="1" />
              </svg>
            )}
            <span className="hidden sm:inline">
              {isPaused ? "Taramaya Devam Et" : "Taramayı Duraklat"}
            </span>
          </button>

          <button
            type="button"
            onClick={onStopCamera}
            disabled={!onStopCamera}
            aria-label="Kamerayı Kapat"
            className={btnBase}
          >
            <svg className="h-4 w-4 text-[#EF4444]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M10.66 6H14l2 3h4a2 2 0 0 1 2 2v7.34" />
              <path d="M16 16a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2h2" />
              <line x1="2" x2="22" y1="2" y2="22" />
            </svg>
            <span className="hidden sm:inline">Kamerayı Kapat</span>
          </button>
        </>
      )}

      {canSwitchCamera ? (
        <button
          type="button"
          onClick={onSwitchCamera}
          disabled={!onSwitchCamera || isSwitching}
          aria-label="Kamerayı Değiştir"
          className={btnBase}
        >
          <svg className="h-4 w-4 text-[#A8B8CD]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M11 19H4a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2h5" />
            <path d="M13 5h7a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2h-5" />
            <circle cx="12" cy="12" r="3" />
            <path d="m18 22-3-3 3-3" />
            <path d="m6 2 3 3-3 3" />
          </svg>
          <span className="hidden md:inline">Kamerayı Değiştir</span>
        </button>
      ) : null}

      {torchSupported ? (
        <button
          type="button"
          onClick={onToggleTorch}
          disabled={!onToggleTorch}
          aria-pressed={torchEnabled}
          aria-label={torchEnabled ? "Flaşı Kapat" : "Flaşı Aç"}
          className={`${btnBase} ${
            torchEnabled ? "border-[#F59E0B]/60 bg-[#F59E0B]/15 text-[#FCD34D]" : ""
          }`}
        >
          <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M18 6c0 2-2 2-2 4v10a2 2 0 0 1-2 2h-4a2 2 0 0 1-2-2V10c0-2-2-2-2-4V2h12z" />
            <line x1="6" x2="18" y1="6" y2="6" />
          </svg>
          <span className="hidden md:inline">
            {torchEnabled ? "Flaşı Kapat" : "Flaşı Aç"}
          </span>
        </button>
      ) : null}

      <button
        type="button"
        onClick={onToggleFocusMode}
        aria-pressed={focusMode}
        aria-label={focusMode ? "Odak Modundan Çık" : "Odak Modu"}
        className={`${btnBase} ${
          focusMode
            ? "border-[#2DD4BF]/60 bg-[#2DD4BF]/15 text-[#2DD4BF]"
            : ""
        }`}
      >
        {focusMode ? (
          <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <polyline points="4 14 10 14 10 20" />
            <polyline points="20 10 14 10 14 4" />
            <line x1="14" x2="21" y1="10" y2="3" />
            <line x1="3" x2="10" y1="21" y2="14" />
          </svg>
        ) : (
          <svg className="h-4 w-4 text-[#2DD4BF]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <polyline points="15 3 21 3 21 9" />
            <polyline points="9 21 3 21 3 15" />
            <line x1="21" x2="14" y1="3" y2="10" />
            <line x1="3" x2="10" y1="21" y2="14" />
          </svg>
        )}
        <span>{focusMode ? "Odaktan Çık" : "Odak Modu"}</span>
      </button>
    </div>
  );
}

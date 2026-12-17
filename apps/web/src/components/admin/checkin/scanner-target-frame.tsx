"use client";

import type { ScannerState } from "@/types/checkin-admin";

function getFrameAccentColor(state: ScannerState): string {
  switch (state) {
    case "SCANNING":
    case "CAMERA_READY":
    case "QR_DETECTED":
      return "#2DD4BF";
    case "PROCESSING":
    case "REQUESTING_PERMISSION":
      return "#2878FF";
    case "SUCCESS":
      return "#22C55E";
    case "ALREADY_CHECKED_IN":
    case "PAUSED":
      return "#F59E0B";
    case "WRONG_EVENT":
      return "#F97316";
    case "NETWORK_ERROR":
      return "#94A3B8";
    case "INVALID_TICKET":
    case "CANCELLED_REGISTRATION":
    case "VALIDATION_ERROR":
    case "UNAUTHORIZED":
      return "#EF4444";
    case "CAMERA_ERROR":
    case "PERMISSION_DENIED":
      return "#DC2626";
    case "IDLE":
    case "STOPPED":
    default:
      return "#64748B";
  }
}

export function ScannerScanLine({ active }: { active: boolean }) {
  if (!active) return null;
  return (
    <div
      aria-hidden="true"
      className="yyu-qr-scan-line pointer-events-none absolute inset-x-3 top-3 h-0.5 rounded-full bg-gradient-to-r from-transparent via-[#22D3EE] to-transparent shadow-[0_0_12px_rgba(34,211,238,0.65)]"
    />
  );
}

export function ScannerTargetFrame({
  state,
  showScanLine = false,
  frameRef,
}: {
  state: ScannerState;
  showScanLine?: boolean;
  frameRef?: React.RefObject<HTMLDivElement | null>;
}) {
  const color = getFrameAccentColor(state);

  return (
    <div
      ref={frameRef}
      aria-hidden="true"
      className="pointer-events-none relative aspect-square w-[66%] max-w-[320px] min-w-[180px]"
    >
      {/* Dört bağımsız köşe işaretçisi */}
      <span
        className="absolute left-0 top-0 h-8 w-8 rounded-tl-xl border-l-[3.5px] border-t-[3.5px] transition-colors duration-180"
        style={{ borderColor: color }}
      />
      <span
        className="absolute right-0 top-0 h-8 w-8 rounded-tr-xl border-r-[3.5px] border-t-[3.5px] transition-colors duration-180"
        style={{ borderColor: color }}
      />
      <span
        className="absolute bottom-0 left-0 h-8 w-8 rounded-bl-xl border-b-[3.5px] border-l-[3.5px] transition-colors duration-180"
        style={{ borderColor: color }}
      />
      <span
        className="absolute bottom-0 right-0 h-8 w-8 rounded-br-xl border-b-[3.5px] border-r-[3.5px] transition-colors duration-180"
        style={{ borderColor: color }}
      />

      <ScannerScanLine active={showScanLine && state === "SCANNING"} />
    </div>
  );
}

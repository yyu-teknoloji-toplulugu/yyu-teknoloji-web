"use client";

import type { FeedbackIconKind } from "@/lib/checkin/feedback-config";

export function ScannerFeedbackIcon({
  kind,
  reducedMotion = false,
}: {
  kind: FeedbackIconKind;
  reducedMotion?: boolean;
}) {
  const wrapperClass = reducedMotion ? "yyu-pulse-reduced" : "";

  switch (kind) {
    case "processing":
      return (
        <div
          className={`relative flex h-20 w-20 items-center justify-center ${wrapperClass}`}
          aria-hidden="true"
        >
          {/* Hafif cyan iç parlama */}
          <div className="absolute inset-2 rounded-full bg-[#22D3EE]/12 shadow-[0_0_24px_rgba(34,211,238,0.28)]" />
          {/* Dönen elektrik mavi halka */}
          <svg className="yyu-pulse-spin h-20 w-20" viewBox="0 0 64 64" fill="none">
            <circle
              cx="32"
              cy="32"
              r="28"
              stroke="#1B2B43"
              strokeWidth="3.5"
            />
            <path
              d="M32 4 A28 28 0 0 1 60 32"
              stroke="#2878FF"
              strokeWidth="3.5"
              strokeLinecap="round"
            />
            <path
              d="M52 12 A28 28 0 0 1 60 32"
              stroke="#22D3EE"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
          </svg>
          {/* Ortalanmış QR ikonu */}
          <svg
            className="absolute h-7 w-7 text-[#22D3EE]"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.9"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <rect width="5" height="5" x="3" y="3" rx="1" />
            <rect width="5" height="5" x="16" y="3" rx="1" />
            <rect width="5" height="5" x="3" y="16" rx="1" />
            <path d="M21 16h-3a2 2 0 0 0-2 2v3" />
            <path d="M21 21v.01" />
            <path d="M12 7v3a2 2 0 0 1-2 2H7" />
            <path d="M3 12h.01" />
            <path d="M12 3h.01" />
            <path d="M12 16v.01" />
            <path d="M16 12h1" />
            <path d="M21 12v.01" />
            <path d="M12 21v-1" />
          </svg>
        </div>
      );

    case "success":
      return (
        <div
          className={`relative flex h-20 w-20 items-center justify-center ${wrapperClass}`}
          aria-hidden="true"
        >
          <div className="yyu-pulse-bg-in absolute inset-1 rounded-full bg-[#22C55E]/15 shadow-[0_0_24px_rgba(45,212,191,0.22)]" />
          <svg className="h-20 w-20" viewBox="0 0 64 64" fill="none">
            <circle
              cx="32"
              cy="32"
              r="28"
              stroke="#2DD4BF"
              strokeOpacity="0.22"
              strokeWidth="3"
            />
            <circle
              cx="32"
              cy="32"
              r="28"
              stroke="#22C55E"
              strokeWidth="3.2"
              strokeLinecap="round"
              transform="rotate(-90 32 32)"
              className="yyu-pulse-circle-draw"
            />
            <path
              d="M21 33.5 L28.5 41 L43.5 24.5"
              stroke="#22C55E"
              strokeWidth="3.6"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="yyu-pulse-check-draw"
            />
          </svg>
        </div>
      );

    case "duplicate":
      return (
        <div
          className={`yyu-pulse-bg-in relative flex h-20 w-20 items-center justify-center rounded-full border-2 border-[#F59E0B]/60 bg-[#F59E0B]/15 text-[#F59E0B] ${wrapperClass}`}
          aria-hidden="true"
        >
          <svg
            className="h-9 w-9"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.1"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
            <path d="M3 3v5h5" />
            <path d="M12 7v5l3.5 2" />
          </svg>
        </div>
      );

    case "invalid":
      return (
        <div
          className={`relative flex h-20 w-20 items-center justify-center ${wrapperClass}`}
          aria-hidden="true"
        >
          <div className="yyu-pulse-bg-in absolute inset-1 rounded-full bg-[#EF4444]/15" />
          <svg className="h-20 w-20" viewBox="0 0 64 64" fill="none">
            <circle
              cx="32"
              cy="32"
              r="28"
              stroke="#EF4444"
              strokeWidth="3.2"
              strokeLinecap="round"
              transform="rotate(-90 32 32)"
              className="yyu-pulse-circle-draw"
            />
            <line
              x1="23"
              y1="23"
              x2="41"
              y2="41"
              stroke="#EF4444"
              strokeWidth="3.4"
              strokeLinecap="round"
              className="yyu-pulse-cross-draw"
            />
            <line
              x1="41"
              y1="23"
              x2="23"
              y2="41"
              stroke="#EF4444"
              strokeWidth="3.4"
              strokeLinecap="round"
              className="yyu-pulse-cross-draw"
            />
          </svg>
        </div>
      );

    case "wrong-event":
      return (
        <div
          className={`yyu-pulse-bg-in relative flex h-20 w-20 items-center justify-center rounded-full border-2 border-[#F97316]/60 bg-[#F97316]/15 text-[#F97316] ${wrapperClass}`}
          aria-hidden="true"
        >
          <svg
            className="h-9 w-9"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.1"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M8 2v4" />
            <path d="M16 2v4" />
            <rect width="18" height="18" x="3" y="4" rx="2" />
            <path d="M3 10h18" />
            <path d="m14.5 14-5 5" />
            <path d="m9.5 14 5 5" />
          </svg>
        </div>
      );

    case "cancelled":
      return (
        <div
          className={`yyu-pulse-bg-in relative flex h-20 w-20 items-center justify-center rounded-full border-2 border-[#EF4444]/50 bg-[#EF4444]/12 text-[#FCA5A5] ${wrapperClass}`}
          aria-hidden="true"
        >
          <svg
            className="h-9 w-9"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.1"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <circle cx="12" cy="12" r="10" />
            <path d="m4.9 4.9 14.2 14.2" />
          </svg>
        </div>
      );

    case "network":
      return (
        <div
          className={`yyu-pulse-bg-in relative flex h-20 w-20 items-center justify-center rounded-full border-2 border-[#94A3B8]/55 bg-[#94A3B8]/15 text-[#CBD5E1] ${wrapperClass}`}
          aria-hidden="true"
        >
          <svg
            className="h-9 w-9"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.1"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M12 20h.01" />
            <path d="M8.5 16.429a5 5 0 0 1 7 0" />
            <path d="M5 12.859a10 10 0 0 1 5.17-2.69" />
            <path d="M19 12.859a10 10 0 0 0-2.007-1.523" />
            <path d="M2 8.82a15 15 0 0 1 4.177-2.643" />
            <path d="M22 8.82a15 15 0 0 0-11.288-3.764" />
            <path d="m2 2 20 20" />
          </svg>
        </div>
      );

    case "auth-expired":
    case "unauthorized":
      return (
        <div
          className={`yyu-pulse-bg-in relative flex h-20 w-20 items-center justify-center rounded-full border-2 border-[#EF4444]/55 bg-[#EF4444]/15 text-[#FCA5A5] ${wrapperClass}`}
          aria-hidden="true"
        >
          <svg
            className="h-9 w-9"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.1"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <rect width="18" height="11" x="3" y="11" rx="2" ry="2" />
            <path d="M7 11V7a5 5 0 0 1 10 0v4" />
          </svg>
        </div>
      );

    case "permission-denied":
    case "camera-error":
    default:
      return (
        <div
          className={`yyu-pulse-bg-in relative flex h-20 w-20 items-center justify-center rounded-full border-2 border-[#EF4444]/55 bg-[#EF4444]/15 text-[#FCA5A5] ${wrapperClass}`}
          aria-hidden="true"
        >
          <svg
            className="h-9 w-9"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.1"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z" />
            <line x1="2" y1="2" x2="22" y2="22" />
          </svg>
        </div>
      );
  }
}

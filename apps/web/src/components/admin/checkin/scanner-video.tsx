"use client";

import type { RefObject } from "react";

interface ScannerVideoProps {
  videoRef: RefObject<HTMLVideoElement | null>;
  active: boolean;
  isMirrored?: boolean;
}

export function ScannerVideo({
  videoRef,
  active,
  isMirrored = false,
}: ScannerVideoProps) {
  return (
    <video
      ref={videoRef}
      autoPlay
      muted
      playsInline
      aria-label="Canlı kamera QR tarama görüntüsü"
      className={`h-full w-full object-cover transition-opacity duration-200 ${
        active ? "opacity-100" : "pointer-events-none opacity-0"
      } ${isMirrored ? "-scale-x-100" : ""}`}
    />
  );
}

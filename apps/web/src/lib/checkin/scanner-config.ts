export const SCAN_INTERVAL_MS = 125; // ~8 tarama/saniye (6-10 tarama/sn aralığı)
export const DUPLICATE_SCAN_COOLDOWN_MS = 2500;

export const PREFERRED_VIDEO_CONSTRAINTS: MediaTrackConstraints = {
  facingMode: { ideal: "environment" },
  width: { ideal: 1280 },
  height: { ideal: 720 },
  frameRate: { ideal: 24, max: 30 },
};

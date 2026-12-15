export interface DigitalLakeIntroConfig {
  enabled: boolean;
  storageKey: string;
  desktopDuration: number;
  mobileDuration: number;
  safetyTimeout: number;
  playOncePerSession: boolean;
  allowSkip: boolean;
  enableParticles: boolean;
  enableWaves: boolean;
  enableGlow: boolean;
  respectReducedMotion: boolean;
  desktopParticleCount: number;
  mobileParticleCount: number;
}

export const digitalLakeIntroConfig: DigitalLakeIntroConfig = {
  enabled: true,
  storageKey: "yyu-digital-lake-intro-seen-v1",
  desktopDuration: 2200,
  mobileDuration: 1500,
  safetyTimeout: 3000,
  playOncePerSession: true,
  allowSkip: true,
  enableParticles: true,
  enableWaves: true,
  enableGlow: true,
  respectReducedMotion: true,
  desktopParticleCount: 16,
  mobileParticleCount: 6,
};

export type IntroState = "idle" | "playing" | "skipped" | "completed";

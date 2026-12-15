export type BackgroundQuality = "auto" | "high" | "medium" | "low" | "reduced";

export interface TechnologyBackgroundConfig {
  enabled: boolean;
  quality: BackgroundQuality;
  storageKey: string;
  circuits: {
    enabled: boolean;
    maximumSignals: number;
    minimumDuration: number;
    maximumDuration: number;
  };
  radar: {
    enabled: boolean;
    maximumRings: number;
    duration: number;
  };
  waves: {
    enabled: boolean;
    layerCount: number;
    primaryDuration: number;
    secondaryDuration: number;
  };
  spotlight: {
    enabled: boolean;
    diameter: number;
    opacity: number;
  };
  particles: {
    enabled: boolean;
    desktopCount: number;
    tabletCount: number;
    mobileCount: number;
  };
  depth: {
    enabled: boolean;
    maximumMovement: number;
  };
  respectReducedMotion: boolean;
  pauseWhenHidden: boolean;
  pauseWhenOffscreen: boolean;
}

export const technologyBackgroundConfig: TechnologyBackgroundConfig = {
  enabled: true,
  quality: "auto",
  storageKey: "yyu-bg-motion-paused-v1",
  circuits: {
    enabled: true,
    maximumSignals: 3,
    minimumDuration: 1800,
    maximumDuration: 3200,
  },
  radar: {
    enabled: true,
    maximumRings: 3,
    duration: 10500,
  },
  waves: {
    enabled: true,
    layerCount: 3,
    primaryDuration: 18000,
    secondaryDuration: 24000,
  },
  spotlight: {
    enabled: true,
    diameter: 600,
    opacity: 0.065,
  },
  particles: {
    enabled: true,
    desktopCount: 20,
    tabletCount: 10,
    mobileCount: 4,
  },
  depth: {
    enabled: true,
    maximumMovement: 10,
  },
  respectReducedMotion: true,
  pauseWhenHidden: true,
  pauseWhenOffscreen: true,
};

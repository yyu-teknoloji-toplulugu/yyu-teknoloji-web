export interface HeroMotionConfig {
  enabled: boolean;
  entrance: {
    desktopDuration: number;
    mobileDuration: number;
    returnDuration: number;
  };
  textReveal: {
    enabled: boolean;
    wordDuration: number;
    wordStagger: number;
    maximumBlur: number;
  };
  gradient: {
    enabled: boolean;
    duration: number;
  };
  lightSweep: {
    enabled: boolean;
    delay: number;
    duration: number;
    playOnce: boolean;
  };
  description: {
    delay: number;
    duration: number;
  };
  buttons: {
    delay: number;
    stagger: number;
    duration: number;
  };
  scrollIndicator: {
    enabled: boolean;
    delay: number;
    duration: number;
    floatDistance: number;
    floatDuration: number;
  };
}

export const heroMotionConfig: HeroMotionConfig = {
  enabled: true,
  entrance: {
    desktopDuration: 1600,
    mobileDuration: 1000,
    returnDuration: 650,
  },
  textReveal: {
    enabled: true,
    wordDuration: 500,
    wordStagger: 80,
    maximumBlur: 3,
  },
  gradient: {
    enabled: true,
    duration: 12000,
  },
  lightSweep: {
    enabled: true,
    delay: 900,
    duration: 700,
    playOnce: true,
  },
  description: {
    delay: 600,
    duration: 500,
  },
  buttons: {
    delay: 750,
    stagger: 80,
    duration: 400,
  },
  scrollIndicator: {
    enabled: true,
    delay: 1200,
    duration: 400,
    floatDistance: 4,
    floatDuration: 2400,
  },
};

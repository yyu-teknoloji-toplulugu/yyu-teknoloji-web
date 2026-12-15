export interface ScrollMotionConfig {
  enabled: boolean;
  reveal: {
    desktopDuration: number;
    mobileDuration: number;
    desktopDistance: number;
    mobileDistance: number;
    threshold: number;
    rootMargin: string;
    once: boolean;
  };
  stagger: {
    desktopDelay: number;
    mobileDelay: number;
    maximumDelay: number;
  };
  counters: {
    enabled: boolean;
    duration: number;
    smallValueDuration: number;
  };
  parallax: {
    enabled: boolean;
    maximumMovement: number;
    mobileEnabled: boolean;
  };
  scrollProgress: {
    enabled: boolean;
    thickness: number;
  };
  cards: {
    hoverLift: number;
    maximumRotation: number;
  };
  countdown: {
    transitionDuration: number;
  };
  respectReducedMotion: boolean;
  preserveNativeScroll: boolean;
}

export const scrollMotionConfig: ScrollMotionConfig = {
  enabled: true,
  reveal: {
    desktopDuration: 650,
    mobileDuration: 400,
    desktopDistance: 24,
    mobileDistance: 12,
    threshold: 0.14,
    rootMargin: "0px 0px -8% 0px",
    once: true,
  },
  stagger: {
    desktopDelay: 90,
    mobileDelay: 50,
    maximumDelay: 270,
  },
  counters: {
    enabled: true,
    duration: 1200,
    smallValueDuration: 650,
  },
  parallax: {
    enabled: true,
    maximumMovement: 20,
    mobileEnabled: false,
  },
  scrollProgress: {
    enabled: true,
    thickness: 2,
  },
  cards: {
    hoverLift: 4,
    maximumRotation: 1.5,
  },
  countdown: {
    transitionDuration: 220,
  },
  respectReducedMotion: true,
  preserveNativeScroll: true,
};

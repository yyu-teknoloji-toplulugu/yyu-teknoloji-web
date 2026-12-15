export interface MicroInteractionConfig {
  enabled: boolean;
  navbar: {
    dynamicScroll: boolean;
    scrollThreshold: number;
    hysteresis: number;
    transitionDuration: number;
    glassEffect: boolean;
  };
  magneticButtons: {
    enabled: boolean;
    strengthX: number;
    strengthY: number;
    textStrength: number;
    returnDuration: number;
  };
  spotlight: {
    enabled: boolean;
    intensity: number;
  };
  ripple: {
    enabled: boolean;
    duration: number;
    maxRipples: number;
  };
  dropdown: {
    entranceDuration: number;
    exitDuration: number;
    staggerDelay: number;
    maxStaggerDelay: number;
  };
  mobileNav: {
    openDuration: number;
    closeDuration: number;
    staggerDelay: number;
    maxStaggerDelay: number;
  };
  notifications: {
    pulseEnabled: boolean;
    maximumPulseCycles: number;
  };
}

export const microInteractionConfig: MicroInteractionConfig = {
  enabled: true,
  navbar: {
    dynamicScroll: true,
    scrollThreshold: 80,
    hysteresis: 18,
    transitionDuration: 350,
    glassEffect: true,
  },
  magneticButtons: {
    enabled: true,
    strengthX: 5,
    strengthY: 4,
    textStrength: 2,
    returnDuration: 420,
  },
  spotlight: {
    enabled: true,
    intensity: 0.18,
  },
  ripple: {
    enabled: true,
    duration: 450,
    maxRipples: 3,
  },
  dropdown: {
    entranceDuration: 250,
    exitDuration: 160,
    staggerDelay: 35,
    maxStaggerDelay: 150,
  },
  mobileNav: {
    openDuration: 340,
    closeDuration: 200,
    staggerDelay: 40,
    maxStaggerDelay: 200,
  },
  notifications: {
    pulseEnabled: true,
    maximumPulseCycles: 2,
  },
};

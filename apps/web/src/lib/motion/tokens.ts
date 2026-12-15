/**
 * Gelecek Motion / GSAP fazları için merkezi hareket sabitleri.
 */
export const MOTION_DURATION = {
  buttonHover: 0.22,
  dropdown: 0.25,
  cardHover: 0.35,
  navIndicator: 0.35,
  pageEntranceDesktop: 0.45,
  pageEntranceMobile: 0.28,
  pageExit: 0.2,
  sectionReveal: 0.65,
  heroIntro: 1.1,
} as const;

export const MOTION_EASE = {
  elegant: "cubic-bezier(0.22, 1, 0.36, 1)",
  exit: "cubic-bezier(0.4, 0, 1, 1)",
  smooth: "cubic-bezier(0.4, 0, 0.2, 1)",
} as const;

export const MOTION_TARGETS = {
  pageRoot: "page",
  floatingNav: "floating",
  heroSection: "hero",
  heroReveal: "hero-reveal",
  heroGradient: "hero-accent",
  heroLighting: "hero-lighting",
  lakeVanWaves: "lake-van-waves",
  circuitPaths: "circuit-paths",
  radarCircles: "radar-circles",
  magneticButton: "magnetic-ready",
  interactiveCard: "interactive-light",
  announcementBadge: "pulse-ready",
} as const;

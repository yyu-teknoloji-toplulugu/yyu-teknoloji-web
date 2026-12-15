export interface PageTransitionConfig {
  enabled: boolean;
  entranceDuration: number;
  exitDuration: number;
  entranceDistance: number;
  exitDistance: number;
  staggerDelay: number;
  maxStaggerDelay: number;
  mobileDuration: number;
  mobileDistance: number;
  progressDelay: number;
  progressLineEnabled: boolean;
  staggerEnabled: boolean;
  disabledRoutes: readonly string[];
}

export const pageTransitionConfig: PageTransitionConfig = {
  enabled: true,
  entranceDuration: 450,
  exitDuration: 200,
  entranceDistance: 18,
  exitDistance: 10,
  staggerDelay: 50,
  maxStaggerDelay: 250,
  mobileDuration: 280,
  mobileDistance: 10,
  progressDelay: 100,
  progressLineEnabled: true,
  staggerEnabled: true,
  disabledRoutes: [],
};

export function isTransitionEnabledForPath(pathname: string): boolean {
  if (!pageTransitionConfig.enabled) {
    return false;
  }
  return !pageTransitionConfig.disabledRoutes.some((route) =>
    pathname.startsWith(route),
  );
}

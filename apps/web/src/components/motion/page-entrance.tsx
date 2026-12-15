"use client";

import { usePathname } from "next/navigation";
import type { CSSProperties } from "react";
import {
  isTransitionEnabledForPath,
  pageTransitionConfig,
} from "@/lib/motion/transition-config";
import { usePageTransition } from "./page-transition-provider";

interface PageEntranceProps {
  children: React.ReactNode;
}

export function PageEntrance({ children }: PageEntranceProps) {
  const pathname = usePathname();
  const { introState } = usePageTransition();
  const shouldAnimate =
    isTransitionEnabledForPath(pathname) &&
    !(pathname === "/" && introState !== "idle");

  if (!shouldAnimate) {
    return <>{children}</>;
  }

  const style = {
    "--yyu-enter-duration": `${pageTransitionConfig.entranceDuration}ms`,
    "--yyu-enter-mobile-duration": `${pageTransitionConfig.mobileDuration}ms`,
    "--yyu-enter-y": `${pageTransitionConfig.entranceDistance}px`,
  } as CSSProperties;

  return (
    <div
      data-motion-transition="yyu-digital-wave"
      className="yyu-page-enter"
      style={style}
    >
      {children}
    </div>
  );
}

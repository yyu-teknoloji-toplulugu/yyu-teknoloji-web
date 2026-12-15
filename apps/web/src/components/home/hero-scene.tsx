"use client";

import type { BackgroundOverrides } from "./background/technology-background";
import { TechnologyBackground } from "./background/technology-background";
import type { ResolvedQuality } from "@/lib/motion/use-background-motion";

interface HeroSceneProps {
  hostRef: React.RefObject<HTMLElement | null>;
  quality: ResolvedQuality;
  viewportBucket: "desktop" | "tablet" | "mobile";
  finePointer: boolean;
  isPaused: boolean;
  overrides?: BackgroundOverrides;
}

export function HeroScene(props: HeroSceneProps) {
  return <TechnologyBackground {...props} />;
}

"use client";

import { useEffect, useRef } from "react";
import { technologyBackgroundConfig } from "@/lib/motion/background-config";
import type { ResolvedQuality } from "@/lib/motion/use-background-motion";
import { CircuitNetwork } from "./circuit-network";
import { CursorSpotlight } from "./cursor-spotlight";
import { FloatingParticles } from "./floating-particles";
import { LakeWaves } from "./lake-waves";
import { RadarRings } from "./radar-rings";

export interface BackgroundOverrides {
  circuits?: boolean;
  radar?: boolean;
  waves?: boolean;
  spotlight?: boolean;
  particles?: boolean;
  depth?: boolean;
}

interface TechnologyBackgroundProps {
  hostRef: React.RefObject<HTMLElement | null>;
  quality: ResolvedQuality;
  viewportBucket: "desktop" | "tablet" | "mobile";
  finePointer: boolean;
  isPaused: boolean;
  overrides?: BackgroundOverrides;
}

export function TechnologyBackground({
  hostRef,
  quality,
  viewportBucket,
  finePointer,
  isPaused,
  overrides,
}: TechnologyBackgroundProps) {
  const layerRef = useRef<HTMLDivElement>(null);

  const isReduced = quality === "reduced";
  const isLow = quality === "low" || viewportBucket === "mobile";
  const isMedium = quality === "medium";

  const animateAny =
    technologyBackgroundConfig.enabled && !isReduced && !isPaused;

  const enableCircuits =
    (overrides?.circuits ?? technologyBackgroundConfig.circuits.enabled) &&
    !isReduced &&
    !isLow;
  const maxSignals =
    isReduced || isLow
      ? 0
      : isMedium
        ? 2
        : technologyBackgroundConfig.circuits.maximumSignals;

  const enableRadar =
    (overrides?.radar ?? technologyBackgroundConfig.radar.enabled) &&
    !isReduced &&
    !isLow;
  const ringCount =
    isReduced || isLow
      ? 0
      : isMedium
        ? 2
        : technologyBackgroundConfig.radar.maximumRings;

  const enableWaves =
    (overrides?.waves ?? technologyBackgroundConfig.waves.enabled) &&
    !isReduced;
  const waveLayers = isLow
    ? 1
    : isMedium
      ? 2
      : technologyBackgroundConfig.waves.layerCount;

  const enableParticles =
    (overrides?.particles ?? technologyBackgroundConfig.particles.enabled) &&
    !isReduced &&
    !isLow;
  const particleCount =
    isReduced || isLow
      ? 0
      : viewportBucket === "tablet" || isMedium
        ? technologyBackgroundConfig.particles.tabletCount
        : technologyBackgroundConfig.particles.desktopCount;

  const enableSpotlight =
    (overrides?.spotlight ?? technologyBackgroundConfig.spotlight.enabled) &&
    finePointer &&
    !isReduced &&
    !isLow &&
    !isPaused;

  const enableDepth =
    (overrides?.depth ?? technologyBackgroundConfig.depth.enabled) &&
    finePointer &&
    !isReduced &&
    !isLow &&
    !isPaused;

  // Paylaşımlı tek rAF döngüsü ile Cursor Spotlight ve katman derinliği interpolasyonu
  useEffect(() => {
    const host = hostRef.current;
    const layer = layerRef.current;
    if (!host || !layer || (!enableSpotlight && !enableDepth)) {
      if (layer) {
        layer.style.setProperty("--bg-spot-opacity", "0");
        layer.style.setProperty("--depth-glow-x", "0px");
        layer.style.setProperty("--depth-glow-y", "0px");
        layer.style.setProperty("--depth-radar-x", "0px");
        layer.style.setProperty("--depth-radar-y", "0px");
        layer.style.setProperty("--depth-circuit-x", "0px");
        layer.style.setProperty("--depth-circuit-y", "0px");
        layer.style.setProperty("--depth-wave-x", "0px");
        layer.style.setProperty("--depth-wave-y", "0px");
        layer.style.setProperty("--depth-particle-x", "0px");
        layer.style.setProperty("--depth-particle-y", "0px");
      }
      return;
    }

    let rect = host.getBoundingClientRect();
    let targetNormX = 0;
    let targetNormY = 0;
    let curNormX = 0;
    let curNormY = 0;
    let targetSpotX = rect.width / 2;
    let targetSpotY = rect.height / 2;
    let curSpotX = targetSpotX;
    let curSpotY = targetSpotY;
    let active = false;
    let rafId: number | null = null;

    const refreshRect = () => {
      rect = host.getBoundingClientRect();
    };

    const tick = () => {
      rafId = null;
      const lerp = 0.12;
      curNormX += (targetNormX - curNormX) * lerp;
      curNormY += (targetNormY - curNormY) * lerp;
      curSpotX += (targetSpotX - curSpotX) * lerp;
      curSpotY += (targetSpotY - curSpotY) * lerp;

      if (enableSpotlight) {
        layer.style.setProperty("--bg-spot-x", `${curSpotX.toFixed(1)}px`);
        layer.style.setProperty("--bg-spot-y", `${curSpotY.toFixed(1)}px`);
      }

      if (enableDepth) {
        layer.style.setProperty(
          "--depth-glow-x",
          `${(curNormX * 4).toFixed(2)}px`,
        );
        layer.style.setProperty(
          "--depth-glow-y",
          `${(curNormY * 4).toFixed(2)}px`,
        );
        layer.style.setProperty(
          "--depth-radar-x",
          `${(curNormX * 6).toFixed(2)}px`,
        );
        layer.style.setProperty(
          "--depth-radar-y",
          `${(curNormY * 6).toFixed(2)}px`,
        );
        layer.style.setProperty(
          "--depth-circuit-x",
          `${(curNormX * 8).toFixed(2)}px`,
        );
        layer.style.setProperty(
          "--depth-circuit-y",
          `${(curNormY * 8).toFixed(2)}px`,
        );
        layer.style.setProperty(
          "--depth-wave-x",
          `${(curNormX * 5).toFixed(2)}px`,
        );
        layer.style.setProperty(
          "--depth-wave-y",
          `${(curNormY * 5).toFixed(2)}px`,
        );
        layer.style.setProperty(
          "--depth-particle-x",
          `${(curNormX * 10).toFixed(2)}px`,
        );
        layer.style.setProperty(
          "--depth-particle-y",
          `${(curNormY * 10).toFixed(2)}px`,
        );
      }

      const settled =
        Math.abs(targetNormX - curNormX) < 0.002 &&
        Math.abs(targetNormY - curNormY) < 0.002 &&
        Math.abs(targetSpotX - curSpotX) < 0.5 &&
        Math.abs(targetSpotY - curSpotY) < 0.5;

      if (active || !settled) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const ensureLoop = () => {
      if (rafId === null) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const onPointerEnter = () => {
      refreshRect();
      active = true;
      if (enableSpotlight) {
        layer.style.setProperty("--bg-spot-opacity", "1");
      }
      ensureLoop();
    };

    const onPointerMove = (event: PointerEvent) => {
      if (rect.width === 0 || rect.height === 0) return;
      const relX = event.clientX - rect.left;
      const relY = event.clientY - rect.top;
      targetSpotX = relX;
      targetSpotY = relY;
      targetNormX = Math.max(-1, Math.min(1, (relX / rect.width - 0.5) * 2));
      targetNormY = Math.max(-1, Math.min(1, (relY / rect.height - 0.5) * 2));
      active = true;
      ensureLoop();
    };

    const onLeaveOrBlur = () => {
      active = false;
      targetNormX = 0;
      targetNormY = 0;
      layer.style.setProperty("--bg-spot-opacity", "0");
      ensureLoop();
    };

    host.addEventListener("pointerenter", onPointerEnter);
    host.addEventListener("pointermove", onPointerMove);
    host.addEventListener("pointerleave", onLeaveOrBlur);
    window.addEventListener("blur", onLeaveOrBlur);
    window.addEventListener("resize", refreshRect, { passive: true });

    return () => {
      host.removeEventListener("pointerenter", onPointerEnter);
      host.removeEventListener("pointermove", onPointerMove);
      host.removeEventListener("pointerleave", onLeaveOrBlur);
      window.removeEventListener("blur", onLeaveOrBlur);
      window.removeEventListener("resize", refreshRect);
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
      }
    };
  }, [hostRef, enableSpotlight, enableDepth]);

  const spotlightDiameter =
    viewportBucket === "tablet"
      ? 400
      : technologyBackgroundConfig.spotlight.diameter;

  return (
    <div
      ref={layerRef}
      aria-hidden="true"
      data-motion-layer="hero-scene"
      className={`pointer-events-none absolute inset-0 z-0 overflow-hidden ${
        !animateAny ? "yyu-bg-paused" : ""
      }`}
    >
      {/* 1. Ambient Illumination */}
      <div
        style={{
          transform:
            "translate3d(var(--depth-glow-x, 0px), var(--depth-glow-y, 0px), 0)",
          transition: "transform 320ms cubic-bezier(0.22, 1, 0.36, 1)",
        }}
        className="pointer-events-none absolute inset-0"
      >
        <div
          className={`absolute left-1/2 top-[28%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(40,123,255,0.22)_0%,rgba(34,211,238,0.08)_45%,transparent_72%)] ${
            isLow || isReduced
              ? "h-[320px] w-[420px]"
              : "h-[520px] w-[780px] md:blur-2xl"
          }`}
        />
        {!isLow && !isReduced && (
          <div className="hidden md:block absolute bottom-[-120px] right-[-100px] h-[420px] w-[420px] rounded-full bg-[radial-gradient(circle,rgba(84,230,192,0.14)_0%,transparent_70%)] blur-2xl" />
        )}
      </div>

      {/* 2. Cursor Spotlight */}
      {enableSpotlight && (
        <CursorSpotlight
          diameter={spotlightDiameter}
          opacity={technologyBackgroundConfig.spotlight.opacity}
        />
      )}

      {/* 3. Radar Rings */}
      {enableRadar && (
        <div className="hidden md:block">
          <RadarRings
            animate={animateAny}
            ringCount={ringCount}
            durationMs={technologyBackgroundConfig.radar.duration}
            showOrbit={quality === "high" || quality === "medium"}
          />
        </div>
      )}

      {/* 4. Circuit Network & Energy Signals */}
      {enableCircuits && (
        <div className="hidden md:block">
          <CircuitNetwork animateSignals={animateAny} maxSignals={maxSignals} />
        </div>
      )}

      {/* 5. Floating Digital Particles */}
      {enableParticles && (
        <FloatingParticles animate={animateAny} count={particleCount} />
      )}

      {/* 6. Digital Lake Waves */}
      <LakeWaves
        animate={animateAny && enableWaves && !isLow}
        layerCount={waveLayers}
        primaryDurationMs={technologyBackgroundConfig.waves.primaryDuration}
        secondaryDurationMs={technologyBackgroundConfig.waves.secondaryDuration}
      />

      {/* Alt bölüme yumuşak geçiş */}
      <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-[var(--bg-secondary)] to-transparent" />
    </div>
  );
}

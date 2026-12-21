"use client";

import type { CSSProperties } from "react";
import { useEffect, useRef, useState } from "react";
import { CinematicTextReveal } from "@/components/motion/cinematic-text-reveal";
import { usePageTransition } from "@/components/motion/page-transition-provider";
import { Button } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { heroMotionConfig } from "@/lib/motion/hero-config";
import {
  useBackgroundQuality,
  useBackgroundUserPause,
} from "@/lib/motion/use-background-motion";
import { useInteractionPreferences } from "@/lib/motion/use-interactions";
import { HeroScene } from "./hero-scene";

interface CinematicHeroProps {
  previewMode?: boolean;
  previewVariant?: "full" | "return" | "mobile";
  previewGradient?: boolean;
  previewSweep?: boolean;
  previewWordReveal?: boolean;
  previewReducedMotion?: boolean;
}

export function CinematicHero({
  previewMode = false,
  previewVariant,
  previewGradient = true,
  previewSweep = true,
  previewWordReveal = true,
  previewReducedMotion = false,
}: CinematicHeroProps) {
  const { introState, isHomeReturn } = usePageTransition();
  const { reducedMotion: systemReducedMotion } = useInteractionPreferences();
  const reducedMotion = previewReducedMotion || systemReducedMotion;
  const { quality, viewportBucket, finePointer } = useBackgroundQuality(
    "auto",
    reducedMotion,
  );
  const { pausedByUser, togglePause } = useBackgroundUserPause();

  const sectionRef = useRef<HTMLElement>(null);
  const [isMobileViewport, setIsMobileViewport] = useState(false);
  const [isInView, setIsInView] = useState(true);
  const [isDocHidden, setIsDocHidden] = useState(false);
  const [scrolledPastTop, setScrolledPastTop] = useState(false);
  const [earlyInteract, setEarlyInteract] = useState(false);
  const [entranceKey, setEntranceKey] = useState(0);
  const wasIntroPlayingRef = useRef(false);

  useEffect(() => {
    const syncMobile = () => setIsMobileViewport(window.innerWidth < 768);
    syncMobile();
    window.addEventListener("resize", syncMobile, { passive: true });
    return () => window.removeEventListener("resize", syncMobile);
  }, []);

  // Digital Lake intro senkronizasyonu: intro oynarken bekle, bitince veya geçilince tek seferlik başlat
  useEffect(() => {
    if (previewMode) return;
    if (introState === "playing") {
      wasIntroPlayingRef.current = true;
      return;
    }
    if (wasIntroPlayingRef.current) {
      wasIntroPlayingRef.current = false;
      setEntranceKey((k) => k + 1);
    }
  }, [introState, previewMode]);

  // Ekran dışı (offscreen) ve sekme gizliliği (visibilitychange) için sürekli efektleri duraklat
  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry) {
          setIsInView(entry.isIntersecting);
        }
      },
      { threshold: 0.05 },
    );
    observer.observe(el);

    function handleVisibility() {
      setIsDocHidden(document.hidden);
    }
    document.addEventListener("visibilitychange", handleVisibility);

    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", handleVisibility);
    };
  }, []);

  // Scroll göstergesini kaydırma başladığında yumuşakça gizle
  useEffect(() => {
    if (previewMode) return;
    function onScroll() {
      setScrolledPastTop(window.scrollY > 40);
    }
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [previewMode]);

  const waitingForIntro = !previewMode && introState === "playing";
  const activeVariant: "full" | "return" | "mobile" = previewVariant
    ? previewVariant
    : isHomeReturn
      ? "return"
      : isMobileViewport
        ? "mobile"
        : "full";

  // Mobilde LCP öğesinin (H1 ve açıklama) gecikmesiz boyanması için giriş opaklık/gecikme animasyonlarını devre dışı bırak
  const shouldAnimate =
    heroMotionConfig.enabled &&
    !reducedMotion &&
    !waitingForIntro &&
    (previewMode || activeVariant !== "mobile");

  const wordDuration =
    activeVariant === "return"
      ? 320
      : activeVariant === "mobile"
        ? 380
        : heroMotionConfig.textReveal.wordDuration;

  const maxBlurPx =
    activeVariant === "full" ? heroMotionConfig.textReveal.maximumBlur : 0;

  const line1Words =
    activeVariant === "return"
      ? [
          { text: "Birlikte", delayMs: 40 },
          { text: "Öğren.", delayMs: 85 },
        ]
      : activeVariant === "mobile"
        ? [
            { text: "Birlikte", delayMs: 60 },
            { text: "Öğren.", delayMs: 110 },
          ]
        : [
            { text: "Birlikte", delayMs: 100 },
            { text: "Öğren.", delayMs: 180 },
          ];

  const line2Words =
    activeVariant === "return"
      ? [
          { text: "Geleceği", delayMs: 140 },
          { text: "Üret.", delayMs: 185 },
        ]
      : activeVariant === "mobile"
        ? [
            { text: "Geleceği", delayMs: 200 },
            { text: "Üret.", delayMs: 250 },
          ]
        : [
            { text: "Geleceği", delayMs: 350 },
            { text: "Üret.", delayMs: 430 },
          ];

  const descDelay =
    activeVariant === "return"
      ? 220
      : activeVariant === "mobile"
        ? 340
        : heroMotionConfig.description.delay;
  const descDuration =
    activeVariant === "return" ? 320 : heroMotionConfig.description.duration;

  const btn1Delay =
    activeVariant === "return"
      ? 280
      : activeVariant === "mobile"
        ? 440
        : heroMotionConfig.buttons.delay;
  const btn2Delay =
    activeVariant === "return"
      ? 330
      : activeVariant === "mobile"
        ? 500
        : heroMotionConfig.buttons.delay + heroMotionConfig.buttons.stagger;

  const scrollDelay =
    activeVariant === "return"
      ? 420
      : activeVariant === "mobile"
        ? 680
        : heroMotionConfig.scrollIndicator.delay;

  const gradientEnabled =
    heroMotionConfig.gradient.enabled &&
    previewGradient &&
    !reducedMotion &&
    (previewMode || activeVariant !== "mobile");
  const sweepEnabled =
    heroMotionConfig.lightSweep.enabled &&
    previewSweep &&
    !reducedMotion &&
    activeVariant !== "mobile";
  const pauseContinuous = !isInView || isDocHidden;
  const pauseBackground =
    pauseContinuous || waitingForIntro || pausedByUser || reducedMotion;

  return (
    <section
      ref={sectionRef}
      data-motion-section="hero"
      className={`relative isolate flex min-h-[100svh] items-center justify-center overflow-hidden bg-[var(--bg-primary)] pt-32 sm:pt-36 lg:pt-40 pb-16 transition-opacity duration-300 ${
        waitingForIntro ? "opacity-0" : "opacity-100"
      }`}
    >
      <HeroScene
        hostRef={sectionRef}
        quality={quality}
        viewportBucket={viewportBucket}
        finePointer={finePointer}
        isPaused={pauseBackground}
      />

      <Container key={entranceKey} className="relative z-10 text-center">
        <div className="mx-auto max-w-4xl space-y-7">
          <span
            data-motion-text="hero-badge"
            style={
              shouldAnimate
                ? ({
                    "--yyu-fade-duration": "350ms",
                    "--yyu-fade-delay": "0ms",
                    "--yyu-fade-y": "8px",
                    "--yyu-fade-scale": "0.98",
                  } as CSSProperties)
                : undefined
            }
            className={`inline-flex items-center gap-2 rounded-full border border-[var(--accent-mint)]/35 bg-[var(--surface)]/80 px-4 py-1.5 font-mono text-xs font-medium tracking-wider text-[var(--accent-mint)] backdrop-blur-md ${
              shouldAnimate ? "yyu-hero-fade-up" : ""
            }`}
          >
            VAN YÜZÜNCÜ YIL ÜNİVERSİTESİ · TEKNOLOJİ TOPLULUĞU
          </span>

          <h1
            data-motion-text="hero-reveal"
            className="text-[clamp(2.5rem,6.5vw,6.25rem)] font-bold leading-[1.16] sm:leading-[1.12] tracking-[-0.03em] text-[var(--text-primary)]"
          >
            <span className="block">
              {heroMotionConfig.textReveal.enabled && previewWordReveal ? (
                <CinematicTextReveal
                  words={line1Words}
                  animate={shouldAnimate}
                  durationMs={wordDuration}
                  maxBlurPx={maxBlurPx}
                />
              ) : (
                "Birlikte Öğren."
              )}
            </span>

            <span
              data-motion-gradient="hero-accent"
              className="mt-1 block pb-1"
            >
              {heroMotionConfig.textReveal.enabled && previewWordReveal ? (
                <CinematicTextReveal
                  words={line2Words}
                  animate={shouldAnimate}
                  durationMs={wordDuration}
                  maxBlurPx={maxBlurPx}
                  isGradient
                  animateGradient={gradientEnabled}
                  pauseGradient={pauseContinuous}
                  enableSweep={sweepEnabled}
                  gradientDurationMs={heroMotionConfig.gradient.duration}
                  sweepDelayMs={heroMotionConfig.lightSweep.delay}
                  sweepDurationMs={heroMotionConfig.lightSweep.duration}
                />
              ) : (
                <span
                  style={
                    {
                      "--yyu-grad-duration": `${heroMotionConfig.gradient.duration}ms`,
                    } as CSSProperties
                  }
                  className={`yyu-hero-gradient-text ${
                    gradientEnabled ? "yyu-hero-gradient-animate" : ""
                  } ${pauseContinuous ? "yyu-hero-gradient-paused" : ""}`}
                >
                  Geleceği Üret.
                </span>
              )}
            </span>
          </h1>

          <p
            style={
              shouldAnimate
                ? ({
                    "--yyu-fade-duration": `${descDuration}ms`,
                    "--yyu-fade-delay": `${descDelay}ms`,
                    "--yyu-fade-y": "14px",
                    "--yyu-fade-scale": "1",
                  } as CSSProperties)
                : undefined
            }
            className={`mx-auto max-w-2xl text-base sm:text-lg md:text-xl leading-relaxed text-[var(--text-secondary)] ${
              shouldAnimate ? "yyu-hero-fade-up" : ""
            }`}
          >
            Van Yüzüncü Yıl Üniversitesi Teknoloji Topluluğu, teknolojiye ilgi
            duyan öğrencileri ortak projeler, atölyeler ve etkinliklerde bir
            araya getirir.
          </p>

          <div
            onFocus={() => setEarlyInteract(true)}
            onPointerEnter={() => setEarlyInteract(true)}
            className="flex flex-wrap items-center justify-center gap-4 pt-2"
          >
            <div
              style={
                shouldAnimate && !earlyInteract
                  ? ({
                      "--yyu-fade-duration": `${heroMotionConfig.buttons.duration}ms`,
                      "--yyu-fade-delay": `${btn1Delay}ms`,
                      "--yyu-fade-y": "16px",
                      "--yyu-fade-scale": "0.98",
                    } as CSSProperties)
                  : undefined
              }
              className={
                shouldAnimate && !earlyInteract ? "yyu-hero-fade-up" : ""
              }
            >
              <Button href="#vizyon" variant="primary">
                Topluluğu Keşfet
              </Button>
            </div>

            <div
              style={
                shouldAnimate && !earlyInteract
                  ? ({
                      "--yyu-fade-duration": `${heroMotionConfig.buttons.duration}ms`,
                      "--yyu-fade-delay": `${btn2Delay}ms`,
                      "--yyu-fade-y": "16px",
                      "--yyu-fade-scale": "0.98",
                    } as CSSProperties)
                  : undefined
              }
              className={
                shouldAnimate && !earlyInteract ? "yyu-hero-fade-up" : ""
              }
            >
              <Button href="/etkinlikler" variant="secondary">
                Etkinlikleri İncele ↗
              </Button>
            </div>
          </div>

          {heroMotionConfig.scrollIndicator.enabled && (
            <div
              style={
                shouldAnimate
                  ? ({
                      "--yyu-fade-duration": `${heroMotionConfig.scrollIndicator.duration}ms`,
                      "--yyu-fade-delay": `${scrollDelay}ms`,
                      "--yyu-fade-y": "8px",
                      "--yyu-fade-scale": "1",
                    } as CSSProperties)
                  : undefined
              }
              className={`pt-8 transition-opacity duration-300 ${
                shouldAnimate ? "yyu-hero-fade-up" : ""
              } ${
                scrolledPastTop
                  ? "opacity-0 pointer-events-none"
                  : "opacity-100"
              }`}
            >
              <a
                href="#vizyon"
                className="inline-flex flex-col items-center gap-1.5 font-mono text-xs tracking-widest text-[var(--text-muted)] transition hover:text-[var(--accent-mint)]"
              >
                <span>AŞAĞI KAYDIR</span>
                <span
                  aria-hidden="true"
                  style={
                    {
                      "--yyu-float-duration": `${heroMotionConfig.scrollIndicator.floatDuration}ms`,
                    } as CSSProperties
                  }
                  className={
                    shouldAnimate && !scrolledPastTop
                      ? "inline-block yyu-scroll-arrow-float"
                      : "inline-block"
                  }
                >
                  ↓
                </span>
              </a>
            </div>
          )}
        </div>
      </Container>

      {!previewMode && !reducedMotion && (
        <button
          type="button"
          onClick={togglePause}
          aria-pressed={pausedByUser}
          aria-label={
            pausedByUser
              ? "Arka plan animasyonlarını başlat"
              : "Arka plan animasyonlarını durdur"
          }
          className="glass-surface absolute bottom-4 right-4 z-20 inline-flex min-h-[40px] items-center gap-2 rounded-full border-[var(--accent-cyan)]/35 px-4 py-1.5 font-mono text-xs font-medium text-[var(--text-secondary)] shadow-lg transition hover:border-[var(--accent-cyan)] hover:text-[var(--text-primary)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-cyan)] cursor-pointer"
        >
          <span aria-hidden="true" className="text-[10px] text-[var(--accent-cyan)]">
            {pausedByUser ? "▶" : "⏸"}
          </span>
          <span>
            {pausedByUser ? "Animasyonları Başlat" : "Animasyonları Durdur"}
          </span>
        </button>
      )}
    </section>
  );
}

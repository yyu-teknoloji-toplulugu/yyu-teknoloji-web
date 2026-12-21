"use client";

import type { CSSProperties } from "react";
import { useCallback, useEffect, useRef, useState } from "react";
import { CommunityLogo } from "@/components/ui/community-logo";
import { digitalLakeIntroConfig } from "@/lib/motion/intro-config";
import { DigitalLakeWaves } from "./digital-lake-waves";
import { usePageTransition } from "./page-transition-provider";

interface DigitalLakeIntroProps {
  previewMode?: boolean;
  forcedMobile?: boolean;
  forcedReducedMotion?: boolean;
  onPreviewEnd?: () => void;
}

const PARTICLE_VECTORS = [
  { x: "-38vw", y: "-28vh", color: "#00D4FF" },
  { x: "36vw", y: "-26vh", color: "#2DD4BF" },
  { x: "-42vw", y: "18vh", color: "#2878FF" },
  { x: "40vw", y: "22vh", color: "#00D4FF" },
  { x: "-22vw", y: "-36vh", color: "#2DD4BF" },
  { x: "24vw", y: "34vh", color: "#2878FF" },
  { x: "-30vw", y: "32vh", color: "#00D4FF" },
  { x: "28vw", y: "-34vh", color: "#2DD4BF" },
  { x: "-14vw", y: "-22vh", color: "#2878FF" },
  { x: "16vw", y: "-20vh", color: "#00D4FF" },
  { x: "-18vw", y: "20vh", color: "#2DD4BF" },
  { x: "14vw", y: "24vh", color: "#2878FF" },
  { x: "-46vw", y: "-4vh", color: "#00D4FF" },
  { x: "45vw", y: "4vh", color: "#2DD4BF" },
  { x: "0vw", y: "-40vh", color: "#2878FF" },
  { x: "0vw", y: "38vh", color: "#00D4FF" },
];

export function DigitalLakeIntro({
  previewMode = false,
  forcedMobile = false,
  forcedReducedMotion = false,
  onPreviewEnd,
}: DigitalLakeIntroProps) {
  const { setIntroState } = usePageTransition();
  const [visible, setVisible] = useState(false);
  const [stage, setStage] = useState(0);
  const [isMobile, setIsMobile] = useState(false);
  const [exiting, setExiting] = useState(false);
  const timersRef = useRef<ReturnType<typeof setTimeout>[]>([]);

  const clearAllTimers = useCallback(() => {
    timersRef.current.forEach((timer) => clearTimeout(timer));
    timersRef.current = [];
  }, []);

  const markSeen = useCallback(() => {
    if (previewMode) return;
    try {
      window.sessionStorage.setItem(digitalLakeIntroConfig.storageKey, "1");
    } catch {
      // sessionStorage erişilemezse sessizce geç
    }
  }, [previewMode]);

  const finishIntro = useCallback(
    (reason: "completed" | "skipped") => {
      clearAllTimers();
      markSeen();
      setExiting(true);
      setVisible(false);
      setIntroState(reason);
      if (onPreviewEnd) {
        onPreviewEnd();
      }
    },
    [clearAllTimers, markSeen, onPreviewEnd, setIntroState],
  );

  // Arka plan kaydırma kilidi ve odak koruması
  useEffect(() => {
    if (!visible) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const shell = document.querySelector(".campus-shell") as HTMLElement | null;
    if (shell) {
      shell.setAttribute("inert", "");
    }

    return () => {
      document.body.style.overflow = prevOverflow;
      if (shell) {
        shell.removeAttribute("inert");
      }
    };
  }, [visible]);

  // Escape ile geçme desteği
  useEffect(() => {
    if (!visible || !digitalLakeIntroConfig.allowSkip) return;

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        finishIntro("skipped");
      }
    }

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [visible, finishIntro]);

  // Başlangıç kontrolü ve 6 aşamalı zaman çizelgesi
  useEffect(() => {
    if (!digitalLakeIntroConfig.enabled && !previewMode) {
      return;
    }

    try {
      const reducedMotion =
        forcedReducedMotion ||
        (digitalLakeIntroConfig.respectReducedMotion &&
          window.matchMedia("(prefers-reduced-motion: reduce)").matches);

      if (reducedMotion) {
        markSeen();
        setIntroState("skipped");
        if (onPreviewEnd) onPreviewEnd();
        return;
      }

      if (!previewMode) {
        if (window.location.hash) {
          return;
        }
        if (digitalLakeIntroConfig.playOncePerSession) {
          const seen = window.sessionStorage.getItem(
            digitalLakeIntroConfig.storageKey,
          );
          if (seen === "1") {
            return;
          }
        }
      }

      const mobile = forcedMobile || window.innerWidth < 768;
      const connection = (
        navigator as Navigator & {
          connection?: { saveData?: boolean; effectiveType?: string };
        }
      ).connection;
      const constrainedNetwork =
        Boolean(connection?.saveData) ||
        connection?.effectiveType === "slow-2g" ||
        connection?.effectiveType === "2g";

      // Mobil cihazlarda ve veri tasarrufu modunda LCP'yi geciktirmemek için tam ekran açılış katmanını atla
      if (!previewMode && (mobile || constrainedNetwork)) {
        markSeen();
        setIntroState("skipped");
        if (onPreviewEnd) onPreviewEnd();
        return;
      }

      setIsMobile(mobile);
      setExiting(false);
      setStage(1);
      setVisible(true);
      setIntroState("playing");

      const factor = mobile
        ? digitalLakeIntroConfig.mobileDuration /
          digitalLakeIntroConfig.desktopDuration
        : 1;

      const schedule = (ms: number, fn: () => void) => {
        const id = setTimeout(fn, Math.round(ms * factor));
        timersRef.current.push(id);
      };

      schedule(300, () => setStage(2));
      schedule(650, () => setStage(3));
      schedule(1000, () => setStage(4));
      schedule(1400, () => setStage(5));
      schedule(1800, () => {
        setStage(6);
        setExiting(true);
      });
      schedule(digitalLakeIntroConfig.desktopDuration, () => {
        finishIntro("completed");
      });

      const safety = setTimeout(() => {
        finishIntro("completed");
      }, digitalLakeIntroConfig.safetyTimeout);
      timersRef.current.push(safety);
    } catch {
      finishIntro("skipped");
    }

    return () => {
      clearAllTimers();
    };
  }, [
    previewMode,
    forcedMobile,
    forcedReducedMotion,
    markSeen,
    finishIntro,
    clearAllTimers,
    setIntroState,
    onPreviewEnd,
  ]);

  if (!visible) {
    return null;
  }

  const particleLimit = isMobile
    ? digitalLakeIntroConfig.mobileParticleCount
    : digitalLakeIntroConfig.desktopParticleCount;
  const particles = digitalLakeIntroConfig.enableParticles
    ? PARTICLE_VECTORS.slice(0, particleLimit)
    : [];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Van YYÜ Teknoloji Topluluğu açılış deneyimi"
      className={`fixed inset-0 z-[60] flex items-center justify-center overflow-hidden bg-[#030812] transition-opacity duration-400 ease-out ${
        exiting ? "opacity-0 pointer-events-none" : "opacity-100"
      }`}
    >
      {/* Aşama 1: Derin Lacivert & Merkez Radyal Işık & İnce Eşmerkezli Çemberler */}
      {digitalLakeIntroConfig.enableGlow && (
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full transition-all duration-500 ${
            isMobile
              ? "h-[280px] w-[280px] blur-xl"
              : "h-[460px] w-[460px] blur-2xl"
          } ${stage >= 1 ? "opacity-100 scale-100" : "opacity-0 scale-75"}`}
          style={{
            background:
              "radial-gradient(circle, rgba(40,120,255,0.28) 0%, rgba(0,212,255,0.12) 45%, transparent 72%)",
          }}
        />
      )}

      <div
        aria-hidden="true"
        className={`pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full border border-[#00D4FF]/15 transition-all duration-700 ${
          stage >= 1 ? "h-[240px] w-[240px] opacity-100" : "h-24 w-24 opacity-0"
        }`}
      />
      {!isMobile && (
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full border border-[#2878FF]/12 transition-all duration-700 ${
            stage >= 1 ? "h-[380px] w-[380px] opacity-100" : "h-32 w-32 opacity-0"
          }`}
        />
      )}

      {/* Aşama 2: Merkeze Yakınsayan Enerji Parçacıkları */}
      {stage >= 2 &&
        stage < 5 &&
        particles.map((p, index) => (
          <span
            key={index}
            aria-hidden="true"
            className="yyu-intro-particle pointer-events-none absolute left-1/2 top-1/2 h-1.5 w-1.5 rounded-full"
            style={
              {
                "--px": p.x,
                "--py": p.y,
                backgroundColor: p.color,
                boxShadow: isMobile ? "none" : `0 0 10px ${p.color}`,
                animationDelay: `${index * 20}ms`,
              } as CSSProperties
            }
          />
        ))}

      {/* Aşama 3: Dijital Van Gölü SVG Dalga Motoru */}
      {digitalLakeIntroConfig.enableWaves && stage >= 3 && (
        <DigitalLakeWaves compact={isMobile} expanding={stage >= 6} />
      )}

      {/* Aşama 4 & 5: Mevcut YYÜ Logosu ve Marka Tipografisi */}
      <div
        className={`relative z-10 flex flex-col items-center px-6 text-center transition-opacity duration-400 ${
          stage >= 6 ? "opacity-0" : "opacity-100"
        }`}
      >
        <div
          className={`relative flex items-center justify-center transition-all duration-400 ease-[cubic-bezier(0.22,1,0.36,1)] ${
            stage >= 4 ? "scale-100 opacity-100" : "scale-90 opacity-0"
          }`}
        >
          {stage >= 4 && (
            <span
              aria-hidden="true"
              className="yyu-intro-ripple pointer-events-none absolute inset-0 rounded-full border border-[#00D4FF]/55"
            />
          )}
          <div className="relative overflow-hidden rounded-full">
            <CommunityLogo size="lg" />
            {stage >= 4 && (
              <span
                aria-hidden="true"
                className="yyu-logo-sweep pointer-events-none absolute inset-y-0 w-8 bg-white/40 blur-[2px]"
              />
            )}
          </div>
        </div>

        <div className="mt-6 space-y-2">
          <p
            className={`font-mono text-[11px] sm:text-xs font-medium tracking-[0.22em] text-[#2DD4BF] transition-all duration-400 ${
              stage >= 5
                ? "translate-y-0 opacity-100"
                : "translate-y-2 opacity-0"
            }`}
          >
            VAN YÜZÜNCÜ YIL ÜNİVERSİTESİ
          </p>
          <h2
            className={`text-xl sm:text-2xl md:text-3xl font-bold tracking-[0.12em] text-[#F5F9FF] transition-all duration-400 delay-75 ${
              stage >= 5
                ? "translate-y-0 opacity-100"
                : "translate-y-3 opacity-0"
            }`}
          >
            TEKNOLOJİ TOPLULUĞU
          </h2>
        </div>
      </div>

      {/* Animasyonu Geç Butonu */}
      {digitalLakeIntroConfig.allowSkip && (
        <button
          type="button"
          onClick={() => finishIntro("skipped")}
          className="fixed bottom-5 right-5 z-20 inline-flex min-h-[44px] items-center rounded-full border border-white/15 bg-[#050D19]/75 px-4 py-2 text-xs font-medium text-[#B7C5D8] backdrop-blur-md transition hover:border-[#00D4FF]/60 hover:text-[#F5F9FF] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00D4FF] cursor-pointer"
        >
          Animasyonu Geç
        </button>
      )}
    </div>
  );
}

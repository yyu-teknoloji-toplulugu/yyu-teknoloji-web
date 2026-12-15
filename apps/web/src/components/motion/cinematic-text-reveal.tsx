"use client";

import type { CSSProperties } from "react";

interface WordItem {
  text: string;
  delayMs: number;
}

interface CinematicTextRevealProps {
  words: WordItem[];
  animate: boolean;
  durationMs: number;
  maxBlurPx: number;
  isGradient?: boolean;
  animateGradient?: boolean;
  pauseGradient?: boolean;
  enableSweep?: boolean;
  gradientDurationMs?: number;
  sweepDelayMs?: number;
  sweepDurationMs?: number;
}

/**
 * Türkçe karakterlerin (Ö, Ü, Ğ, İ, Ş, Ç) üst/alt uzantılarının maske
 * kenarlarında kesilmemesi için iç dikey dolgu (py-[0.16em] -my-[0.16em]) uygular.
 * Gradyan kırpmasını (background-clip: text) içteki metin düğümüne doğrudan uygular.
 */
export function CinematicTextReveal({
  words,
  animate,
  durationMs,
  maxBlurPx,
  isGradient = false,
  animateGradient = false,
  pauseGradient = false,
  enableSweep = false,
  gradientDurationMs = 12000,
  sweepDelayMs = 900,
  sweepDurationMs = 700,
}: CinematicTextRevealProps) {
  return (
    <span className="inline-block">
      {words.map((word, index) => {
        const wordStyle = {
          "--yyu-word-duration": `${durationMs}ms`,
          "--yyu-word-delay": `${word.delayMs}ms`,
          "--yyu-word-y": "104%",
          "--yyu-word-rot": maxBlurPx > 0 ? "1.2deg" : "0deg",
          "--yyu-word-blur": `${maxBlurPx}px`,
          "--yyu-grad-duration": `${gradientDurationMs}ms`,
          "--yyu-sweep-delay": `${sweepDelayMs}ms`,
          "--yyu-sweep-duration": `${sweepDurationMs}ms`,
        } as CSSProperties;

        return (
          <span key={word.text}>
            <span className="inline-block overflow-hidden align-bottom py-[0.16em] -my-[0.16em] px-[0.04em] -mx-[0.04em]">
              <span
                style={animate ? wordStyle : undefined}
                className={`inline-block ${animate ? "yyu-hero-word" : ""}`}
              >
                <span
                  style={isGradient ? wordStyle : undefined}
                  className={`relative inline-block ${
                    isGradient ? "yyu-hero-gradient-text" : ""
                  } ${
                    isGradient && animateGradient
                      ? "yyu-hero-gradient-animate"
                      : ""
                  } ${
                    isGradient && pauseGradient ? "yyu-hero-gradient-paused" : ""
                  }`}
                >
                  {word.text}
                  {isGradient && enableSweep && animate && (
                    <span
                      aria-hidden="true"
                      className="yyu-hero-sweep-text yyu-hero-sweep-animate pointer-events-none absolute inset-0 select-none"
                    >
                      {word.text}
                    </span>
                  )}
                </span>
              </span>
            </span>
            {index < words.length - 1 ? " " : ""}
          </span>
        );
      })}
    </span>
  );
}

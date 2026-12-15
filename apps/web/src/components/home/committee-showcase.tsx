"use client";

import Link from "next/link";
import type { PointerEvent } from "react";
import { useEffect, useRef, useState } from "react";
import { ScrollReveal } from "@/components/motion/scroll-reveal";
import { Container } from "@/components/ui/container";
import { SectionHeading } from "@/components/ui/section-heading";
import { scrollMotionConfig } from "@/lib/motion/scroll-config";
import { useInteractionPreferences } from "@/lib/motion/use-interactions";
import type { CommitteeItem } from "@/types/community";

interface CommitteeShowcaseProps {
  committees: CommitteeItem[];
}

const accentPalette = [
  "#287BFF",
  "#8B5CF6",
  "#22D3EE",
  "#F59E0B",
  "#10B981",
];

export function CommitteeShowcase({ committees }: CommitteeShowcaseProps) {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [displayedIndex, setDisplayedIndex] = useState(0);
  const [contentPhase, setContentPhase] = useState<"idle" | "exiting" | "entering">("idle");
  const { reducedMotion, finePointer } = useInteractionPreferences();
  const cardRef = useRef<HTMLDivElement>(null);
  const exitTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const enterTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (exitTimerRef.current) clearTimeout(exitTimerRef.current);
      if (enterTimerRef.current) clearTimeout(enterTimerRef.current);
    };
  }, []);

  if (committees.length === 0) {
    return null;
  }

  const active = committees[displayedIndex] ?? committees[0];
  const accent = accentPalette[displayedIndex % accentPalette.length];
  const canTilt =
    scrollMotionConfig.enabled && !reducedMotion && finePointer;

  function handleSelectTab(index: number) {
    if (index === selectedIndex) return;

    // Seçili sekme durumu anında güncellenir
    setSelectedIndex(index);

    if (exitTimerRef.current) {
      clearTimeout(exitTimerRef.current);
      exitTimerRef.current = null;
    }
    if (enterTimerRef.current) {
      clearTimeout(enterTimerRef.current);
      enterTimerRef.current = null;
    }

    if (reducedMotion) {
      setDisplayedIndex(index);
      setContentPhase("idle");
      return;
    }

    setContentPhase("exiting");
    exitTimerRef.current = setTimeout(() => {
      setDisplayedIndex(index);
      setContentPhase("entering");
      enterTimerRef.current = setTimeout(() => {
        setContentPhase("idle");
      }, 300);
    }, 150);
  }

  function handlePointerMove(event: PointerEvent<HTMLDivElement>) {
    if (!canTilt || !cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;
    const normX = (event.clientX - rect.left) / rect.width - 0.5;
    const normY = (event.clientY - rect.top) / rect.height - 0.5;
    const maxRot = scrollMotionConfig.cards.maximumRotation;
    cardRef.current.style.setProperty(
      "--tilt-x",
      `${(-normY * maxRot * 2).toFixed(2)}deg`,
    );
    cardRef.current.style.setProperty(
      "--tilt-y",
      `${(normX * maxRot * 2).toFixed(2)}deg`,
    );
  }

  function resetTilt() {
    if (!cardRef.current) return;
    cardRef.current.style.setProperty("--tilt-x", "0deg");
    cardRef.current.style.setProperty("--tilt-y", "0deg");
  }

  const contentTransitionClass =
    contentPhase === "exiting"
      ? "opacity-0 transition-opacity duration-150 ease-out"
      : contentPhase === "entering"
        ? "yyu-tab-enter"
        : "opacity-100";

  return (
    <section
      id="komiteler"
      data-motion-section="committees"
      className="blueprint-grid border-t border-[var(--border-subtle)] bg-[var(--bg-secondary)] py-20 sm:py-24"
    >
      <Container className="space-y-10">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <SectionHeading
            eyebrow="02 · Komitelerimiz"
            title="Komitelerimiz"
            subtitle="İlgi alanına göre bir komite seç, ekip arkadaşlarınla projeler üret."
            showDivider
          />

          <ScrollReveal variant="fade-up" delay={180} distance={14}>
            <div
              className="flex flex-wrap gap-2"
              role="tablist"
              aria-label="Komiteler"
            >
              {committees.map((committee, index) => {
                const isSelected = index === selectedIndex;
                const chipColor = accentPalette[index % accentPalette.length];
                return (
                  <button
                    key={committee.id}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    onClick={() => handleSelectTab(index)}
                    style={
                      isSelected
                        ? { backgroundColor: chipColor, borderColor: chipColor }
                        : undefined
                    }
                    className={`min-h-[40px] rounded-full border px-4 py-1.5 text-xs font-semibold transition-colors duration-200 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-cyan)] ${
                      isSelected
                        ? "text-[#040811]"
                        : "border-[var(--border-subtle)] bg-[var(--surface)] text-[var(--text-secondary)] hover:border-[var(--accent-cyan)] hover:text-[var(--text-primary)]"
                    }`}
                  >
                    {committee.name.replace(" Komitesi", "")}
                  </button>
                );
              })}
            </div>
          </ScrollReveal>
        </div>

        <ScrollReveal variant="scale-in" delay={140} duration={600}>
          <div style={{ perspective: "1000px" }}>
            <div
              ref={cardRef}
              onPointerMove={handlePointerMove}
              onPointerLeave={resetTilt}
              style={{
                transform:
                  "rotateX(var(--tilt-x, 0deg)) rotateY(var(--tilt-y, 0deg))",
                transition:
                  "transform 260ms cubic-bezier(0.22, 1, 0.36, 1), border-color 260ms ease",
              }}
              className="grid gap-8 rounded-3xl border border-[var(--border-subtle)] bg-[var(--surface)] p-6 sm:p-10 hover:-translate-y-1 hover:border-[var(--accent-cyan)]/45 lg:grid-cols-12 lg:items-center"
            >
              <div
                key={`info-${displayedIndex}`}
                className={`space-y-4 lg:col-span-6 ${contentTransitionClass}`}
              >
                <div className="flex items-center gap-3 font-mono text-xs font-semibold">
                  <span
                    className="transition-colors duration-300"
                    style={{ color: accent }}
                  >
                    0{displayedIndex + 1} / 0{committees.length}
                  </span>
                  <span className="h-px flex-1 bg-[var(--border-subtle)]" />
                </div>

                <h3 className="text-2xl sm:text-3xl font-bold text-[var(--text-primary)]">
                  {active.name}
                </h3>

                <p className="text-base leading-relaxed text-[var(--text-secondary)]">
                  {active.description}
                </p>

                {active.lead && (
                  <p className="font-mono text-xs text-[var(--text-muted)]">
                    Komite Sorumlusu: {active.lead.fullName}
                  </p>
                )}

                <div className="pt-2">
                  <Link
                    href="/hakkimizda#komiteler"
                    className="group/link inline-flex items-center gap-2 rounded-full border border-[var(--border-subtle)] px-5 py-2.5 text-sm font-semibold text-[var(--text-primary)] transition hover:border-[var(--accent-mint)] hover:text-[var(--accent-mint)]"
                  >
                    <span>Detayları İncele</span>
                    <span
                      aria-hidden="true"
                      className="inline-block transition-transform duration-200 group-hover/link:translate-x-[3px]"
                    >
                      →
                    </span>
                  </Link>
                </div>
              </div>

              <div
                key={`visual-${displayedIndex}`}
                className={`relative flex min-h-[240px] flex-col items-center justify-center overflow-hidden rounded-2xl border p-8 text-center transition-all duration-300 lg:col-span-6 ${contentTransitionClass}`}
                style={{
                  borderColor: `${accent}66`,
                  background: `radial-gradient(circle at center, ${accent}2e 0%, #091d35 72%)`,
                }}
              >
                <span
                  className="font-mono text-xs font-semibold uppercase tracking-[0.2em] transition-colors duration-300"
                  style={{ color: accent }}
                >
                  {active.slug}
                </span>
                <div className="mt-3 text-xl font-bold text-[var(--text-primary)]">
                  {active.name}
                </div>
                <p className="mt-2 max-w-sm text-xs text-[var(--text-secondary)]">
                  Van YYÜ Teknoloji Topluluğu bünyesinde aktif proje ve eğitim
                  çalışmaları yürütür.
                </p>
              </div>
            </div>
          </div>
        </ScrollReveal>
      </Container>
    </section>
  );
}

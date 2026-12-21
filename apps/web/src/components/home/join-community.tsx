"use client";

import { useRef } from "react";
import { ScrollReveal } from "@/components/motion/scroll-reveal";
import { Button } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { useScrollParallax } from "@/lib/motion/use-scroll-parallax";

export function JoinCommunity() {
  const sectionRef = useRef<HTMLElement>(null);
  const glowRef = useRef<HTMLDivElement>(null);

  useScrollParallax(sectionRef, glowRef, 18, true);

  return (
    <section
      id="katil"
      ref={sectionRef}
      data-motion-section="join-cta"
      className="blueprint-grid relative overflow-hidden border-t border-[var(--border-subtle)] bg-[var(--bg-secondary)] pt-28 pb-24 sm:pt-32 sm:pb-28"
    >
      <div
        ref={glowRef}
        aria-hidden="true"
        style={{
          transform: "translate3d(-50%, calc(-50% + var(--parallax-y, 0px)), 0)",
        }}
        className="pointer-events-none absolute left-1/2 top-1/2 h-[360px] w-[620px] rounded-full bg-[radial-gradient(circle,rgba(40,123,255,0.22)_0%,transparent_70%)] md:blur-2xl"
      />
      <Container className="relative z-10 text-center">
        <div className="mx-auto max-w-2xl space-y-6">
          <ScrollReveal variant="fade-up" delay={100} distance={14} duration={450}>
            <span className="inline-block font-mono text-xs font-semibold uppercase tracking-[0.16em] text-[var(--accent-mint)]">
              06 · Aramıza Katıl
            </span>
          </ScrollReveal>

          <h2 className="text-[clamp(2.1rem,5vw,4rem)] font-bold leading-[1.14] tracking-[-0.03em] text-[var(--text-primary)]">
            <ScrollReveal variant="mask-reveal" delay={180} distance={22} duration={550}>
              <span className="block">Geleceği Birlikte</span>
            </ScrollReveal>
            <ScrollReveal variant="mask-reveal" delay={260} distance={22} duration={550}>
              <span className="block">Şekillendirelim.</span>
            </ScrollReveal>
          </h2>

          <ScrollReveal variant="fade-up" delay={300} distance={14} duration={480}>
            <p className="text-base sm:text-lg leading-relaxed text-[var(--text-secondary)]">
              Fikirlerini paylaş, proje arkadaşlarını bul ve teknoloji
              topluluğumuzun bir parçası ol.
            </p>
          </ScrollReveal>

          <ScrollReveal variant="scale-in" delay={300} duration={450}>
            <div className="pt-2">
              <Button href="/basvuru" variant="primary">
                Topluluğa Katıl ↗
              </Button>
            </div>
          </ScrollReveal>
        </div>
      </Container>
    </section>
  );
}

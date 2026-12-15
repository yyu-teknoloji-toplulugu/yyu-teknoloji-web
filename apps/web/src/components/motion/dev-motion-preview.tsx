"use client";

import { useRef, useState } from "react";
import { EventCountdown } from "@/components/events/event-countdown";
import { TechnologyBackground } from "@/components/home/background/technology-background";
import { CinematicHero } from "@/components/home/cinematic-hero";
import { AnimatedCounter } from "@/components/motion/animated-counter";
import { DigitalLakeIntro } from "@/components/motion/digital-lake-intro";
import { usePageTransition } from "@/components/motion/page-transition-provider";
import {
  ScrollReveal,
  type ScrollRevealVariant,
} from "@/components/motion/scroll-reveal";
import { Button } from "@/components/ui/button";
import type { BackgroundQuality } from "@/lib/motion/background-config";
import { digitalLakeIntroConfig } from "@/lib/motion/intro-config";
import { useBackgroundQuality } from "@/lib/motion/use-background-motion";

const TIMELINE_STAGES = [
  { stage: "01", title: "Digital Awakening", time: "0ms – 300ms", desc: "Derin lacivert arka plan, merkez radyal ışık ve ince eşmerkezli çemberler." },
  { stage: "02", title: "Energy Convergence", time: "300ms – 650ms", desc: "16 masaüstü / 6 mobil parçacığın merkeze yakınsaması." },
  { stage: "03", title: "Digital Lake Formation", time: "650ms – 1000ms", desc: "Van Gölü'nden ilham alan çok katmanlı SVG dalga çizimleri." },
  { stage: "04", title: "Logo Reveal", time: "1000ms – 1400ms", desc: "Mevcut YYÜ logosu, dairesel dalga halkası ve ışık süpürmesi." },
  { stage: "05", title: "Brand Typography", time: "1400ms – 1800ms", desc: "VAN YÜZÜNCÜ YIL ÜNİVERSİTESİ / TEKNOLOJİ TOPLULUĞU metin girişi." },
  { stage: "06", title: "Cinematic Reveal", time: "1800ms – 2200ms", desc: "Dalgaların genişlemesi ve ana sayfaya pürüzsüz geçiş." },
];

export function DevMotionPreview() {
  const { introState, setIntroState } = usePageTransition();
  const [runKey, setRunKey] = useState(0);
  const [isPlayingPreview, setIsPlayingPreview] = useState(false);
  const [simMobile, setSimMobile] = useState(false);
  const [simReduced, setSimReduced] = useState(false);
  const [effectsEnabled, setEffectsEnabled] = useState(true);
  const [pulseKey, setPulseKey] = useState(0);
  const [heroKey, setHeroKey] = useState(0);
  const [heroVariant, setHeroVariant] = useState<"full" | "return" | "mobile">(
    "full",
  );
  const [heroGradient, setHeroGradient] = useState(true);
  const [heroSweep, setHeroSweep] = useState(true);
  const [heroWords, setHeroWords] = useState(true);
  const [heroReduced, setHeroReduced] = useState(false);
  const bgPreviewRef = useRef<HTMLDivElement>(null);
  const [bgQuality, setBgQuality] = useState<BackgroundQuality>("auto");
  const [bgPaused, setBgPaused] = useState(false);
  const [bgCircuits, setBgCircuits] = useState(true);
  const [bgRadar, setBgRadar] = useState(true);
  const [bgWaves, setBgWaves] = useState(true);
  const [bgSpotlight, setBgSpotlight] = useState(true);
  const [bgParticles, setBgParticles] = useState(true);
  const [bgDepth, setBgDepth] = useState(true);
  const resolvedBg = useBackgroundQuality(bgQuality, heroReduced);
  const [scrollVariant, setScrollVariant] =
    useState<ScrollRevealVariant>("fade-up");
  const [scrollKey, setScrollKey] = useState(0);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  function triggerPreview(mobile: boolean, reduced: boolean) {
    setSimMobile(mobile);
    setSimReduced(reduced);
    setRunKey((prev) => prev + 1);
    setIsPlayingPreview(true);
    setStatusMessage(null);
  }

  function resetStorageFlag() {
    try {
      window.sessionStorage.removeItem(digitalLakeIntroConfig.storageKey);
      setStatusMessage("sessionStorage bayrağı temizlendi; ana sayfada intro tekrar oynatılacak.");
    } catch {
      setStatusMessage("sessionStorage erişilemedi.");
    }
  }

  return (
    <main className="listing space-y-8">
      <div>
        <small>Geliştirici Önizleme Ortamı (Yalnızca Development)</small>
        <h1>Digital Lake — Motion Phase 03 Önizleme</h1>
        <p>
          Açılış animasyonunu farklı cihaz ve erişilebilirlik modlarında test
          edebilir, sessionStorage bayrağını sıfırlayabilirsiniz.
        </p>
      </div>

      <div className="info-card">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <span className="badge">Aktif Durum: {introState}</span>
          <span className="font-mono text-xs text-[var(--text-muted)]">
            Masaüstü: {digitalLakeIntroConfig.desktopDuration}ms · Mobil:{" "}
            {digitalLakeIntroConfig.mobileDuration}ms · Fail-safe:{" "}
            {digitalLakeIntroConfig.safetyTimeout}ms
          </span>
        </div>

        <div className="mt-4 flex flex-wrap gap-3">
          <button
            type="button"
            className="action"
            onClick={() => triggerPreview(false, false)}
          >
            Masaüstü Oynat (2200ms)
          </button>
          <button
            type="button"
            className="action"
            onClick={() => triggerPreview(true, false)}
          >
            Mobil Simülasyon (1500ms)
          </button>
          <button
            type="button"
            className="rounded-full border border-[var(--border-subtle)] px-5 py-2.5 text-sm font-semibold text-[var(--text-primary)] hover:border-[var(--accent-cyan)] cursor-pointer"
            onClick={() => triggerPreview(false, true)}
          >
            Reduced Motion Testi
          </button>
          <button
            type="button"
            className="rounded-full border border-[var(--accent-mint)]/50 px-5 py-2.5 text-sm font-semibold text-[var(--accent-mint)] hover:bg-[var(--accent-mint)]/10 cursor-pointer"
            onClick={resetStorageFlag}
          >
            sessionStorage Sıfırla
          </button>
        </div>

        {statusMessage && (
          <p className="mt-3 font-mono text-xs text-[var(--accent-mint)]">
            {statusMessage}
          </p>
        )}
      </div>

      <section className="section-block">
        <h2>Motion Phase 04 — Mikro Etkileşimler</h2>
        <div className="info-card space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="badge">
              Etkileşimler: {effectsEnabled ? "Açık" : "Kapalı (Karşılaştırma)"}
            </span>
            <button
              type="button"
              onClick={() => setEffectsEnabled((prev) => !prev)}
              className="rounded-full border border-[var(--border-subtle)] px-4 py-1.5 text-xs font-semibold text-[var(--text-primary)] hover:border-[var(--accent-cyan)] cursor-pointer"
            >
              {effectsEnabled ? "Etkileşimleri Kapat" : "Etkileşimleri Aç"}
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <Button
              variant="primary"
              magnetic={effectsEnabled}
              spotlight={effectsEnabled}
              ripple={effectsEnabled}
            >
              Manyetik Primary CTA
            </Button>
            <Button
              variant="secondary"
              magnetic={effectsEnabled}
              spotlight={effectsEnabled}
              ripple={effectsEnabled}
            >
              Manyetik Secondary CTA
            </Button>
            <button
              type="button"
              onClick={() => setPulseKey((prev) => prev + 1)}
              className="inline-flex items-center gap-2 rounded-full border border-[var(--border-subtle)] px-4 py-2 text-xs font-semibold text-[var(--text-secondary)] hover:border-[var(--accent-mint)] cursor-pointer"
            >
              <span
                key={pulseKey}
                className="yyu-badge-pulse inline-flex h-5 w-5 items-center justify-center rounded-full bg-[var(--accent-primary)] font-mono text-[11px] font-bold text-white"
              >
                2
              </span>
              Bildirim Nabzını Test Et (2 Döngü)
            </button>
          </div>

          <div className="flex flex-wrap gap-6 pt-2 text-xs text-[var(--text-secondary)]">
            <span className="group inline-flex items-center gap-1.5">
              Yatay Ok{" "}
              <span className="inline-block transition-transform duration-200 group-hover:translate-x-[3px]">
                →
              </span>
            </span>
            <span className="group inline-flex items-center gap-1.5">
              Çapraz Ok{" "}
              <span className="inline-block transition-transform duration-200 group-hover:translate-x-[2px] group-hover:-translate-y-[2px]">
                ↗
              </span>
            </span>
            <span className="group inline-flex items-center gap-1.5">
              Kapat İkonu{" "}
              <span className="inline-block transition-transform duration-200 group-hover:rotate-90">
                ✕
              </span>
            </span>
          </div>
        </div>
      </section>

      <section className="section-block space-y-4">
        <h2>Motion Phase 05 — Sinematik Hero Önizleme</h2>
        <div className="info-card space-y-4">
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              className="action"
              onClick={() => {
                setHeroVariant("full");
                setHeroKey((k) => k + 1);
              }}
            >
              Tam Giriş Oynat (1600ms)
            </button>
            <button
              type="button"
              className="action"
              onClick={() => {
                setHeroVariant("return");
                setHeroKey((k) => k + 1);
              }}
            >
              Kısa Dönüş Oynat (650ms)
            </button>
            <button
              type="button"
              className="action"
              onClick={() => {
                setHeroVariant("mobile");
                setHeroKey((k) => k + 1);
              }}
            >
              Mobil Giriş Oynat (1000ms)
            </button>
            <button
              type="button"
              onClick={() => setIntroState("completed")}
              className="rounded-full border border-[var(--border-subtle)] px-4 py-2 text-xs font-semibold text-[var(--text-secondary)] hover:border-[var(--accent-mint)] cursor-pointer"
            >
              Intro Tamamlandı Simüle Et
            </button>
            <button
              type="button"
              onClick={() => setIntroState("skipped")}
              className="rounded-full border border-[var(--border-subtle)] px-4 py-2 text-xs font-semibold text-[var(--text-secondary)] hover:border-[var(--accent-cyan)] cursor-pointer"
            >
              Intro Geçildi Simüle Et
            </button>
          </div>

          <div className="flex flex-wrap gap-3 text-xs">
            <label className="inline-flex items-center gap-1.5 cursor-pointer">
              <input
                type="checkbox"
                checked={heroGradient}
                onChange={(e) => setHeroGradient(e.target.checked)}
              />
              Akan Gradyan
            </label>
            <label className="inline-flex items-center gap-1.5 cursor-pointer">
              <input
                type="checkbox"
                checked={heroSweep}
                onChange={(e) => setHeroSweep(e.target.checked)}
              />
              Işık Süpürmesi
            </label>
            <label className="inline-flex items-center gap-1.5 cursor-pointer">
              <input
                type="checkbox"
                checked={heroWords}
                onChange={(e) => setHeroWords(e.target.checked)}
              />
              Kelime Maskesi
            </label>
            <label className="inline-flex items-center gap-1.5 cursor-pointer">
              <input
                type="checkbox"
                checked={heroReduced}
                onChange={(e) => setHeroReduced(e.target.checked)}
              />
              Reduced Motion
            </label>
          </div>
        </div>

        <div className="overflow-hidden rounded-3xl border border-[var(--border-subtle)]">
          <CinematicHero
            key={heroKey}
            previewMode
            previewVariant={heroVariant}
            previewGradient={heroGradient}
            previewSweep={heroSweep}
            previewWordReveal={heroWords}
            previewReducedMotion={heroReduced}
          />
        </div>
      </section>

      <section className="section-block space-y-4">
        <h2>Motion Phase 06 — Living Technology Background</h2>
        <div className="info-card space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="badge">
              Çözünürlük Kalitesi: {resolvedBg.quality} ({resolvedBg.viewportBucket})
            </span>
            <div className="flex flex-wrap items-center gap-2">
              <select
                aria-label="Arka plan kalitesi"
                value={bgQuality}
                onChange={(e) => setBgQuality(e.target.value as BackgroundQuality)}
                className="rounded-full border border-[var(--border-subtle)] bg-[var(--bg-primary)] px-3 py-1.5 text-xs text-[var(--text-primary)]"
              >
                <option value="auto">Otomatik (auto)</option>
                <option value="high">Yüksek (high)</option>
                <option value="medium">Orta (medium)</option>
                <option value="low">Düşük (low)</option>
                <option value="reduced">Statik (reduced)</option>
              </select>
              <button
                type="button"
                onClick={() => setBgPaused((p) => !p)}
                className="rounded-full border border-[var(--border-subtle)] px-4 py-1.5 text-xs font-semibold text-[var(--text-primary)] hover:border-[var(--accent-cyan)] cursor-pointer"
              >
                {bgPaused ? "Tümünü Başlat" : "Tümünü Duraklat"}
              </button>
              <button
                type="button"
                onClick={() => {
                  setBgQuality("auto");
                  setBgPaused(false);
                  setBgCircuits(true);
                  setBgRadar(true);
                  setBgWaves(true);
                  setBgSpotlight(true);
                  setBgParticles(true);
                  setBgDepth(true);
                }}
                className="rounded-full border border-[var(--border-subtle)] px-4 py-1.5 text-xs font-semibold text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
              >
                Sıfırla
              </button>
            </div>
          </div>

          <div className="flex flex-wrap gap-4 text-xs">
            <label className="inline-flex items-center gap-1.5 cursor-pointer">
              <input type="checkbox" checked={bgCircuits} onChange={(e) => setBgCircuits(e.target.checked)} />
              Devre Sinyalleri
            </label>
            <label className="inline-flex items-center gap-1.5 cursor-pointer">
              <input type="checkbox" checked={bgRadar} onChange={(e) => setBgRadar(e.target.checked)} />
              Radar Nabzı
            </label>
            <label className="inline-flex items-center gap-1.5 cursor-pointer">
              <input type="checkbox" checked={bgWaves} onChange={(e) => setBgWaves(e.target.checked)} />
              Van Gölü Dalgaları
            </label>
            <label className="inline-flex items-center gap-1.5 cursor-pointer">
              <input type="checkbox" checked={bgSpotlight} onChange={(e) => setBgSpotlight(e.target.checked)} />
              İmleç Spotu
            </label>
            <label className="inline-flex items-center gap-1.5 cursor-pointer">
              <input type="checkbox" checked={bgParticles} onChange={(e) => setBgParticles(e.target.checked)} />
              Parçacıklar
            </label>
            <label className="inline-flex items-center gap-1.5 cursor-pointer">
              <input type="checkbox" checked={bgDepth} onChange={(e) => setBgDepth(e.target.checked)} />
              Katman Derinliği
            </label>
          </div>
        </div>

        <div
          ref={bgPreviewRef}
          className="relative flex h-80 items-center justify-center overflow-hidden rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-primary)]"
        >
          <TechnologyBackground
            hostRef={bgPreviewRef}
            quality={resolvedBg.quality}
            viewportBucket={resolvedBg.viewportBucket}
            finePointer={resolvedBg.finePointer}
            isPaused={bgPaused}
            overrides={{
              circuits: bgCircuits,
              radar: bgRadar,
              waves: bgWaves,
              spotlight: bgSpotlight,
              particles: bgParticles,
              depth: bgDepth,
            }}
          />
          <div className="relative z-10 text-center px-6">
            <span className="font-mono text-xs text-[var(--accent-mint)]">
              İmleci bu kutu üzerinde gezdirerek spot ve derinliği test et
            </span>
          </div>
        </div>
      </section>

      <section className="section-block space-y-4">
        <h2>Motion Phase 07 — Scroll Experience</h2>
        <div className="info-card space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <select
                aria-label="ScrollReveal varyantı"
                value={scrollVariant}
                onChange={(e) => {
                  setScrollVariant(e.target.value as ScrollRevealVariant);
                  setScrollKey((k) => k + 1);
                }}
                className="rounded-full border border-[var(--border-subtle)] bg-[var(--bg-primary)] px-3 py-1.5 text-xs text-[var(--text-primary)]"
              >
                <option value="fade-up">fade-up</option>
                <option value="fade-down">fade-down</option>
                <option value="slide-left">slide-left</option>
                <option value="slide-right">slide-right</option>
                <option value="scale-in">scale-in</option>
                <option value="mask-reveal">mask-reveal</option>
                <option value="line-reveal">line-reveal</option>
              </select>
              <button
                type="button"
                className="action"
                onClick={() => setScrollKey((k) => k + 1)}
              >
                Tekrar Oynat
              </button>
            </div>
            <span className="font-mono text-xs text-[var(--text-muted)]">
              Üst navbar altında ince scroll ilerleme çizgisi aktif
            </span>
          </div>

          <div key={scrollKey} className="grid gap-4 sm:grid-cols-3">
            <ScrollReveal variant={scrollVariant} delay={0}>
              <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-primary)] p-4">
                <div className="font-mono text-2xl font-bold text-[var(--accent-mint)]">
                  <AnimatedCounter value={4} />
                </div>
                <div className="text-xs text-[var(--text-secondary)]">
                  Örnek Sayaç (Küçük Değer)
                </div>
              </div>
            </ScrollReveal>
            <ScrollReveal variant={scrollVariant} delay={90}>
              <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-primary)] p-4">
                <div className="font-mono text-2xl font-bold text-[var(--accent-cyan)]">
                  <AnimatedCounter value={128} suffix="+" />
                </div>
                <div className="text-xs text-[var(--text-secondary)]">
                  Örnek Sayaç (Büyük Değer)
                </div>
              </div>
            </ScrollReveal>
            <ScrollReveal variant={scrollVariant} delay={180}>
              <EventCountdown start="2027-03-06T14:00:00+03:00" />
            </ScrollReveal>
          </div>
        </div>
      </section>

      <section className="section-block">
        <h2>Animasyon Zaman Çizelgesi</h2>
        <div className="info-grid">
          {TIMELINE_STAGES.map((item) => (
            <article className="info-card" key={item.stage}>
              <span className="badge">
                AŞAMA {item.stage} · {item.time}
              </span>
              <h3>{item.title}</h3>
              <p>{item.desc}</p>
            </article>
          ))}
        </div>
      </section>

      {isPlayingPreview && (
        <DigitalLakeIntro
          key={runKey}
          previewMode
          forcedMobile={simMobile}
          forcedReducedMotion={simReduced}
          onPreviewEnd={() => setIsPlayingPreview(false)}
        />
      )}
    </main>
  );
}

import { AnimatedCounter } from "@/components/motion/animated-counter";
import { ScrollReveal } from "@/components/motion/scroll-reveal";
import { Container } from "@/components/ui/container";
import { SectionHeading } from "@/components/ui/section-heading";

interface CommunityIntroductionProps {
  committeeCount: number;
  upcomingEventCount: number;
}

export function CommunityIntroduction({
  committeeCount,
  upcomingEventCount,
}: CommunityIntroductionProps) {
  return (
    <section
      id="vizyon"
      data-motion-section="introduction"
      className="blueprint-grid relative border-t border-[var(--border-subtle)] bg-[var(--bg-secondary)] py-20 sm:py-28"
    >
      <Container>
        <div className="grid gap-12 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-8">
            <SectionHeading
              eyebrow="01 · Vizyonumuz"
              title="Teknolojiyle Başlayan Bir Yolculuk"
              subtitle="Yazılımdan yapay zekâya, robotikten girişimciliğe uzanan çalışmalarımızla öğrencilerin fikirlerini birlikte geliştirebileceği bir ortam oluşturuyoruz."
              showDivider
            />
          </div>

          <div className="grid grid-cols-2 gap-4 lg:col-span-4">
            <ScrollReveal variant="fade-up" delay={200} duration={550}>
              <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface)]/80 p-5 transition duration-250 hover:-translate-y-1 hover:border-[var(--accent-mint)]/45">
                <div className="font-mono text-3xl font-bold text-[var(--accent-mint)]">
                  <AnimatedCounter value={committeeCount} />
                </div>
                <div className="mt-1 text-xs font-medium text-[var(--text-secondary)]">
                  Aktif Komite
                </div>
              </div>
            </ScrollReveal>

            <ScrollReveal variant="fade-up" delay={300} duration={550}>
              <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface)]/80 p-5 transition duration-250 hover:-translate-y-1 hover:border-[var(--accent-cyan)]/45">
                <div className="font-mono text-3xl font-bold text-[var(--accent-cyan)]">
                  <AnimatedCounter value={upcomingEventCount} />
                </div>
                <div className="mt-1 text-xs font-medium text-[var(--text-secondary)]">
                  Planlı Etkinlik
                </div>
              </div>
            </ScrollReveal>
          </div>
        </div>
      </Container>
    </section>
  );
}

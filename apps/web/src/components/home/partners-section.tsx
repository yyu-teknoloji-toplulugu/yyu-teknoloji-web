import { ScrollReveal } from "@/components/motion/scroll-reveal";
import { Container } from "@/components/ui/container";
import { SectionHeading } from "@/components/ui/section-heading";
import type { SponsorItem } from "@/types/community";

interface PartnersSectionProps {
  sponsors: SponsorItem[];
}

export function PartnersSection({ sponsors }: PartnersSectionProps) {
  const gridClass =
    sponsors.length === 1
      ? "max-w-xl"
      : sponsors.length === 2
        ? "grid gap-4 sm:grid-cols-2 max-w-3xl"
        : "grid gap-4 sm:grid-cols-2 md:grid-cols-3";

  return (
    <section
      id="paydaslar"
      data-motion-section="partners"
      className="border-t border-[var(--border-subtle)] bg-[var(--bg-primary)] py-16 sm:py-20"
    >
      <Container className="space-y-8">
        <SectionHeading
          eyebrow="05 · Ekosistem"
          title="Paydaşlarımız"
          subtitle="Topluluk etkinliklerimize ve öğrenci projelerine destek veren kurumlar."
          showDivider
        />

        {sponsors.length > 0 ? (
          <div className={gridClass}>
            {sponsors.map((sponsor, index) => (
              <ScrollReveal
                key={sponsor.id}
                variant="fade-up"
                distance={24}
                duration={550}
                stagger={Math.min(index * 90, 270)}
              >
                <div className="group flex items-center justify-between gap-4 rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface)]/75 px-6 py-5 opacity-90 transition duration-300 hover:-translate-y-0.5 hover:border-[var(--accent-mint)]/55 hover:opacity-100">
                  <div>
                    <div className="origin-left text-base font-bold text-[var(--text-primary)] transition-transform duration-300 group-hover:scale-[1.04]">
                      {sponsor.name}
                    </div>
                    <div className="mt-1 font-mono text-xs text-[var(--text-muted)]">
                      {sponsor.tier}
                    </div>
                  </div>
                  <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-[var(--accent-mint)] transition-transform duration-300 group-hover:scale-125" />
                </div>
              </ScrollReveal>
            ))}
          </div>
        ) : (
          <p className="text-sm text-[var(--text-muted)]">
            Henüz listelenen paydaş bulunmuyor.
          </p>
        )}
      </Container>
    </section>
  );
}

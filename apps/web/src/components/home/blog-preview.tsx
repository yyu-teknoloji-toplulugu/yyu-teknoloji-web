import { ScrollReveal } from "@/components/motion/scroll-reveal";
import { Container } from "@/components/ui/container";
import { SectionHeading } from "@/components/ui/section-heading";

export function BlogPreview() {
  return (
    <section
      id="blog"
      data-motion-section="blog"
      className="blueprint-grid border-t border-[var(--border-subtle)] bg-[var(--bg-secondary)] py-20 sm:py-24"
    >
      <Container className="space-y-8">
        <SectionHeading
          eyebrow="04 · Teknik Yayınlar"
          title="Teknik Blog"
          subtitle="Topluluk üyelerimizin teknik yazıları, proje deneyimleri ve mühendislik içerikleri çok yakında burada yayınlanacak."
          showDivider
        />

        <ScrollReveal variant="fade-up" delay={160} duration={550}>
          <div className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--surface)]/90 p-8 sm:p-10 flex flex-col gap-4 transition duration-300 hover:-translate-y-0.5 hover:border-[var(--accent-cyan)]/55 sm:flex-row sm:items-center sm:justify-between">
            <div className="space-y-2 max-w-2xl">
              <span className="inline-block rounded-full border border-[var(--accent-cyan)]/40 bg-[var(--accent-cyan)]/10 px-3 py-1 font-mono text-xs text-[var(--accent-cyan)]">
                Teknik Blog Yakında
              </span>
              <h3 className="text-xl font-bold text-[var(--text-primary)]">
                Mühendislik notları, teknik rehberler ve topluluk yazıları
              </h3>
              <p className="text-sm text-[var(--text-secondary)]">
                Topluluk üyelerimizin teknik yazıları, proje deneyimleri ve
                mühendislik içerikleri çok yakında burada yayınlanacak.
              </p>
            </div>
          </div>
        </ScrollReveal>
      </Container>
    </section>
  );
}

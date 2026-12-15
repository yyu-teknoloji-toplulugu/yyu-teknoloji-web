import { ScrollReveal } from "@/components/motion/scroll-reveal";

interface SectionHeadingProps {
  eyebrow: string;
  title: string;
  subtitle?: string;
  align?: "left" | "center";
  showDivider?: boolean;
}

export function SectionHeading({
  eyebrow,
  title,
  subtitle,
  align = "left",
  showDivider = false,
}: SectionHeadingProps) {
  const alignment = align === "center" ? "text-center mx-auto" : "text-left";

  return (
    <div className={`max-w-3xl space-y-3 ${alignment}`}>
      <ScrollReveal variant="fade-up" delay={0} distance={14} duration={500}>
        <span className="inline-block font-mono text-xs font-semibold uppercase tracking-[0.14em] text-[var(--accent-mint)]">
          {eyebrow}
        </span>
      </ScrollReveal>

      <ScrollReveal variant="mask-reveal" delay={80} distance={24} duration={650}>
        <h2 className="py-[0.08em] text-[clamp(2rem,4.5vw,3.75rem)] font-bold leading-[1.14] tracking-[-0.03em] text-[var(--text-primary)]">
          {title}
        </h2>
      </ScrollReveal>

      {subtitle && (
        <ScrollReveal variant="fade-up" delay={140} distance={16} duration={500}>
          <p className="text-base sm:text-lg leading-relaxed text-[var(--text-secondary)]">
            {subtitle}
          </p>
        </ScrollReveal>
      )}

      {showDivider && (
        <ScrollReveal variant="line-reveal" delay={240} duration={550}>
          <div
            aria-hidden="true"
            className={`h-px w-24 bg-gradient-to-r from-[var(--accent-cyan)] to-transparent ${
              align === "center" ? "mx-auto" : ""
            }`}
          />
        </ScrollReveal>
      )}
    </div>
  );
}

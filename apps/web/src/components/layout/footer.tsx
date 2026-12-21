import Link from "next/link";
import { ScrollReveal } from "@/components/motion/scroll-reveal";
import { BackToTop } from "@/components/ui/back-to-top";
import { CommunityLogo } from "@/components/ui/community-logo";
import { Container } from "@/components/ui/container";

export function Footer() {
  return (
    <footer className="border-t border-[var(--border-subtle)] bg-[var(--bg-primary)] pt-14 pb-20 xl:pb-10 text-sm text-[var(--text-secondary)]">
      <Container>
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
          <ScrollReveal variant="fade-up" delay={0} duration={450}>
            <div className="space-y-3">
              <div className="flex items-center gap-2.5 font-bold text-[var(--text-primary)]">
                <CommunityLogo size="sm" className="h-8 w-8" />
                <span>Van YYÜ Teknoloji Topluluğu</span>
              </div>
              <p className="text-xs leading-relaxed text-[var(--text-muted)]">
                Van Yüzüncü Yıl Üniversitesi bünyesinde yazılım, tasarım ve
                inovasyon kültürünü geliştiren öğrenci teknoloji topluluğu.
              </p>
            </div>
          </ScrollReveal>

          <ScrollReveal variant="fade-up" delay={60} duration={450}>
            <div className="space-y-3">
              <h3 className="font-semibold text-[var(--text-primary)]">
                Topluluk
              </h3>
              <ul className="space-y-2 text-xs">
                <li>
                  <Link href="/hakkimizda" className="hover:text-[var(--accent-mint)]">
                    Hakkımızda
                  </Link>
                </li>
                <li>
                  <Link
                    href="/hakkimizda#komiteler"
                    className="hover:text-[var(--accent-mint)]"
                  >
                    Komiteler
                  </Link>
                </li>
                <li>
                  <Link href="/etkinlikler" className="hover:text-[var(--accent-mint)]">
                    Etkinlikler
                  </Link>
                </li>
                <li>
                  <Link href="/projeler" className="hover:text-[var(--accent-mint)]">
                    Projeler
                  </Link>
                </li>
              </ul>
            </div>
          </ScrollReveal>

          <ScrollReveal variant="fade-up" delay={120} duration={450}>
            <div className="space-y-3">
              <h3 className="font-semibold text-[var(--text-primary)]">
                Keşfet
              </h3>
              <ul className="space-y-2 text-xs">
                <li>
                  <Link href="/duyurular" className="hover:text-[var(--accent-mint)]">
                    Duyurular
                  </Link>
                </li>
                <li>
                  <Link href="/#blog" className="hover:text-[var(--accent-mint)]">
                    Teknik Blog
                  </Link>
                </li>
                <li>
                  <Link href="/basvuru" className="hover:text-[var(--accent-mint)]">
                    Üyelik &amp; Başvuru
                  </Link>
                </li>
              </ul>
            </div>
          </ScrollReveal>

          <ScrollReveal variant="fade-up" delay={180} duration={450}>
            <div className="space-y-3">
              <h3 className="font-semibold text-[var(--text-primary)]">
                Kampüs
              </h3>
              <p className="text-xs leading-relaxed text-[var(--text-muted)]">
                Van Yüzüncü Yıl Üniversitesi Zeve Kampüsü, Tuşba / Van
              </p>
            </div>
          </ScrollReveal>
        </div>

        <ScrollReveal variant="line-reveal" delay={200} duration={500}>
          <div className="mt-12 border-t border-[var(--border-subtle)]" />
        </ScrollReveal>

        <ScrollReveal variant="fade" delay={240} duration={450}>
          <div className="flex flex-wrap items-center justify-between gap-4 pt-6 text-xs text-[var(--text-muted)]">
            <p>© {new Date().getFullYear()} Van YYÜ Teknoloji Topluluğu</p>
            <BackToTop />
          </div>
        </ScrollReveal>
      </Container>
    </footer>
  );
}

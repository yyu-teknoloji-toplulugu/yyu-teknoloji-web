import type { Metadata } from "next";
import { Inter, JetBrains_Mono, Space_Grotesk } from "next/font/google";
import { AnnouncementDrawer } from "@/components/ui/announcement-drawer";
import { MemberAuthProvider } from "@/components/auth/member-auth-provider";
import { Footer } from "@/components/layout/footer";
import { FloatingNavbar } from "@/components/layout/floating-navbar";
import { PublicChrome } from "@/components/layout/public-chrome";
import { PageTransitionProvider } from "@/components/motion/page-transition-provider";
import { TransitionProgressBar } from "@/components/motion/transition-progress-bar";
import { getAnnouncements } from "@/lib/api/community";
import { webEnv } from "@/lib/env";
import "./globals.css";

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin", "latin-ext"],
  variable: "--font-heading",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin", "latin-ext"],
  variable: "--font-body",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin", "latin-ext"],
  variable: "--font-mono",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(webEnv.siteUrl),
  title: {
    default: "Van YYÜ Teknoloji Topluluğu",
    template: "%s | Van YYÜ Teknoloji Topluluğu",
  },
  description:
    "Van Yüzüncü Yıl Üniversitesi Teknoloji Topluluğu kurumsal web sitesi, etkinlik, duyuru ve teknik blog platformu.",
  openGraph: {
    type: "website",
    locale: "tr_TR",
    siteName: "Van YYÜ Teknoloji Topluluğu",
    title: "Van YYÜ Teknoloji Topluluğu",
    description:
      "Van Yüzüncü Yıl Üniversitesi Teknoloji Topluluğu kurumsal web sitesi, etkinlik, duyuru ve teknik blog platformu.",
  },
};

interface RootLayoutProps {
  children: React.ReactNode;
}

export default async function RootLayout({ children }: RootLayoutProps) {
  const announcements = await getAnnouncements();

  return (
    <html
      lang="tr"
      className={`${spaceGrotesk.variable} ${inter.variable} ${jetbrainsMono.variable}`}
    >
      <body className="min-h-screen bg-[var(--bg-primary)] text-[var(--text-primary)] font-sans antialiased selection:bg-[var(--accent-mint)] selection:text-[var(--bg-primary)]">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[70] focus:rounded-full focus:bg-[var(--accent-primary)] focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white focus:outline-2 focus:outline-[var(--accent-cyan)]"
        >
          İçeriğe atla
        </a>
        <MemberAuthProvider>
          <PageTransitionProvider>
            <TransitionProgressBar />
            <PublicChrome>
              <FloatingNavbar />
              <AnnouncementDrawer announcements={announcements} />
            </PublicChrome>
            <div
              id="main-content"
              tabIndex={-1}
              data-motion-root="page"
              className="campus-shell outline-none"
            >
              {children}
            </div>
            <PublicChrome>
              <Footer />
            </PublicChrome>
          </PageTransitionProvider>
        </MemberAuthProvider>
      </body>
    </html>
  );
}

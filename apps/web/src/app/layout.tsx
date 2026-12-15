import type { Metadata } from "next";
import { Footer } from "@/components/layout/footer";
import { Header } from "@/components/layout/header";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "Van YYÜ Teknoloji Topluluğu",
    template: "%s | Van YYÜ Teknoloji Topluluğu",
  },
  description:
    "Van Yüzüncü Yıl Üniversitesi Teknoloji Topluluğu kurumsal web sitesi, etkinlik, duyuru ve teknik blog platformu.",
};

interface RootLayoutProps {
  children: React.ReactNode;
}

export default function RootLayout({ children }: RootLayoutProps) {
  return (
    <html lang="tr">
      <body className="min-h-screen bg-slate-950 text-slate-100 antialiased">
        <a className="skip-link" href="#main-content">
          Ana içeriğe atla
        </a>
        <div className="campus">
          <Header />
          {children}
          <Footer />
        </div>
      </body>
    </html>
  );
}

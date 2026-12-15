import Link from "next/link";

export function Footer() {
  return (
    <footer className="site-foot">
      <div className="site-foot-inner">
        <div className="site-foot-brand">
          <p>Van Yüzüncü Yıl Üniversitesi Teknoloji Topluluğu</p>
          <span className="site-foot-meta">
            Zeve Kampüsü, Tuşba / Van · Birlikte öğren, birlikte üret.
          </span>
        </div>
        <nav className="footer-nav" aria-label="Alt menü">
          <Link href="/">Ana Sayfa</Link>
          <Link href="/hakkimizda">Hakkımızda</Link>
          <Link href="/duyurular">Duyurular</Link>
          <Link href="/etkinlikler">Etkinlikler</Link>
          <Link href="/basvuru">Başvuru</Link>
        </nav>
      </div>
    </footer>
  );
}

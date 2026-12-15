import Link from "next/link";

export function Footer() {
  return (
    <footer className="site-foot">
      <p>Van Yüzüncü Yıl Üniversitesi Teknoloji Topluluğu</p>
      <nav aria-label="Alt menü">
        <Link href="/hakkimizda">Hakkımızda</Link>
        <Link href="/blog">Blog</Link>
        <Link href="/duyurular">Duyurular</Link>
        <Link href="/etkinlikler">Etkinlikler</Link>
        <Link href="/basvuru">Başvuru</Link>
      </nav>
    </footer>
  );
}

import Link from "next/link";

export function Header() {
  return (
    <header className="site-head">
      <Link className="brand" href="/">
        <b>YYÜ</b> Teknoloji Topluluğu
      </Link>
      <nav aria-label="Ana menü">
        <Link href="/hakkimizda">Hakkımızda</Link>
        <Link href="/blog">Blog</Link>
        <Link href="/duyurular">Duyurular</Link>
        <Link href="/etkinlikler">Etkinlikler</Link>
        <Link href="/basvuru">Başvuru ↗</Link>
      </nav>
    </header>
  );
}

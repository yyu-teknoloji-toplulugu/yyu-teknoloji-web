import Link from "next/link";

export default function NotFound() {
  return (
    <main className="state-box">
      <small>404 · Bulunamadı</small>
      <h2>Aradığınız sayfa bulunamadı.</h2>
      <p>Sayfa kaldırılmış veya adresi değişmiş olabilir.</p>
      <Link className="action" href="/">
        Ana sayfaya dön
      </Link>
    </main>
  );
}

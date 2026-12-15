import Link from "next/link";
import { Icon } from "@/components/ui/icons";

export default function NotFound() {
  return (
    <main id="main-content" className="state-box">
      <div className="state-card">
        <span className="badge">404 · Bulunamadı</span>
        <h2>Aradığınız sayfa bulunamadı.</h2>
        <p>Sayfa kaldırılmış veya adresi değişmiş olabilir.</p>
        <Link className="action" href="/">
          <Icon name="arrow-left" size={16} />
          <span>Ana sayfaya dön</span>
        </Link>
      </div>
    </main>
  );
}

"use client";

import Link from "next/link";
import { Icon } from "@/components/ui/icons";

interface ErrorPageProps {
  reset: () => void;
}

export default function ErrorPage({ reset }: ErrorPageProps) {
  return (
    <main id="main-content" className="state-box">
      <div className="state-card" role="alert">
        <span className="badge">
          <Icon name="alert-circle" size={14} />
          <span>Bir hata oluştu</span>
        </span>
        <h2>Sayfa yüklenirken beklenmeyen bir sorun yaşandı.</h2>
        <p>Lütfen tekrar deneyin veya ana sayfaya dönün.</p>
        <div className="hero-actions" style={{ marginTop: "0.5rem" }}>
          <button className="action" type="button" onClick={() => reset()}>
            Tekrar dene
          </button>
          <Link className="action-secondary" href="/">
            <Icon name="arrow-left" size={16} />
            <span>Ana sayfaya dön</span>
          </Link>
        </div>
      </div>
    </main>
  );
}

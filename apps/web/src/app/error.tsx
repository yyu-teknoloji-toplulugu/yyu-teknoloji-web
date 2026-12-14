"use client";

import Link from "next/link";

interface ErrorPageProps {
  reset: () => void;
}

export default function ErrorPage({ reset }: ErrorPageProps) {
  return (
    <main className="state-box">
      <small>Bir hata oluştu</small>
      <h2>Sayfa yüklenirken beklenmeyen bir sorun yaşandı.</h2>
      <p>Lütfen tekrar deneyin veya ana sayfaya dönün.</p>
      <div className="flex flex-wrap gap-4">
        <button className="action" type="button" onClick={() => reset()}>
          Tekrar dene
        </button>
        <Link className="reset" href="/">
          Ana sayfaya dön
        </Link>
      </div>
    </main>
  );
}

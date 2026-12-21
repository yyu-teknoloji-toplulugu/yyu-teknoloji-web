import Link from "next/link";

export default function ProjectNotFound() {
  return (
    <main className="mx-auto flex min-h-[65vh] max-w-2xl flex-col items-center justify-center px-4 pt-28 pb-20 text-center sm:px-6">
      <span className="font-mono text-xs font-semibold uppercase tracking-[0.14em] text-[var(--accent-mint)]">
        404 · Proje Bulunamadı
      </span>
      <h1 className="mt-3 font-[var(--font-heading)] text-2xl font-bold text-[var(--text-primary)] sm:text-3xl">
        Aradığınız topluluk projesi bulunamadı.
      </h1>
      <p className="mt-3 text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base">
        Proje kaldırılmış, arşive alınmış veya bağlantısı değişmiş olabilir.
        Tüm aktif projeleri vitrin sayfasından inceleyebilirsiniz.
      </p>
      <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
        <Link
          href="/projeler"
          className="inline-flex min-h-[44px] items-center justify-center rounded-full bg-[var(--accent-primary)] px-6 text-sm font-semibold text-white transition hover:brightness-110"
        >
          Tüm Projelere Dön
        </Link>
        <Link
          href="/"
          className="inline-flex min-h-[44px] items-center justify-center rounded-full border border-[var(--border-subtle)] bg-[var(--surface)] px-6 text-sm font-medium text-[var(--text-primary)] transition hover:border-[var(--accent-cyan)]"
        >
          Ana Sayfa
        </Link>
      </div>
    </main>
  );
}

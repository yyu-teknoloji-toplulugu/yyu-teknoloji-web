export default function Loading() {
  return (
    <main
      className="listing space-y-8"
      role="status"
      aria-live="polite"
      aria-label="Sayfa yükleniyor"
    >
      <span className="sr-only">İçerik yükleniyor, lütfen bekleyin.</span>

      <div className="space-y-4">
        <div className="h-3.5 w-36 animate-pulse rounded-full bg-[var(--surface-elevated)]" />
        <div className="h-11 w-full max-w-md animate-pulse rounded-2xl bg-[var(--surface-elevated)]" />
        <div className="h-4 w-full max-w-xl animate-pulse rounded-full bg-[var(--surface)]" />
      </div>

      <div className="info-grid">
        {[0, 1, 2, 3].map((item) => (
          <div
            key={item}
            className="h-44 animate-pulse rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface)] p-6"
          >
            <div className="h-4 w-24 rounded-full bg-[var(--surface-elevated)]" />
            <div className="mt-4 h-6 w-2/3 rounded-lg bg-[var(--surface-elevated)]" />
            <div className="mt-3 h-3.5 w-full rounded-full bg-[var(--bg-navy)]" />
            <div className="mt-2 h-3.5 w-4/5 rounded-full bg-[var(--bg-navy)]" />
          </div>
        ))}
      </div>
    </main>
  );
}

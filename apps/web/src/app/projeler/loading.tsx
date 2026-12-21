export default function ProjectsLoading() {
  return (
    <main
      aria-busy="true"
      aria-label="Projeler yükleniyor"
      className="mx-auto max-w-6xl px-4 pt-28 pb-20 sm:px-6 sm:pt-32 lg:pt-36"
    >
      <div className="max-w-3xl space-y-3">
        <div className="h-3.5 w-44 animate-pulse rounded-full bg-[var(--surface-elevated)]" />
        <div className="h-10 w-56 animate-pulse rounded-xl bg-[var(--surface-elevated)]" />
        <div className="h-5 w-full max-w-xl animate-pulse rounded-lg bg-[var(--surface)]" />
      </div>

      <div className="mt-8 space-y-4 rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface)]/75 p-5">
        <div className="h-11 w-full max-w-xl animate-pulse rounded-full bg-[var(--bg-secondary)]" />
        <div className="flex flex-wrap gap-2">
          {Array.from({ length: 5 }).map((_, index) => (
            <div
              key={index}
              className="h-10 w-28 animate-pulse rounded-full bg-[var(--bg-secondary)]"
            />
          ))}
        </div>
      </div>

      <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, index) => (
          <div
            key={index}
            className="overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface)]"
          >
            <div className="aspect-[16/10] w-full animate-pulse bg-[var(--bg-secondary)]" />
            <div className="space-y-3 p-5">
              <div className="h-5 w-3/4 animate-pulse rounded bg-[var(--surface-elevated)]" />
              <div className="h-4 w-full animate-pulse rounded bg-[var(--bg-secondary)]" />
              <div className="h-4 w-5/6 animate-pulse rounded bg-[var(--bg-secondary)]" />
              <div className="flex gap-2 pt-3">
                <div className="h-8 w-20 animate-pulse rounded-full bg-[var(--bg-secondary)]" />
                <div className="h-8 w-24 animate-pulse rounded-full bg-[var(--bg-secondary)]" />
              </div>
            </div>
          </div>
        ))}
      </div>
    </main>
  );
}

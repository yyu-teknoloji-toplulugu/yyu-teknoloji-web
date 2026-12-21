import Link from "next/link";
import { buildProjectsHref } from "@/components/projects/project-url";
import type { CommitteeItem } from "@/types/community";

interface ProjectFiltersProps {
  committees: CommitteeItem[];
  activeCommittee: string;
  activeQuery: string;
  totalCount: number;
  hasError: boolean;
}

export function ProjectFilters({
  committees,
  activeCommittee,
  activeQuery,
  totalCount,
  hasError,
}: ProjectFiltersProps) {
  const hasActiveFilters = Boolean(activeCommittee || activeQuery);

  return (
    <section
      aria-label="Proje arama ve komite filtresi"
      className="mt-8 space-y-5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface)]/75 p-4 sm:p-6"
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <form
          action="/projeler"
          role="search"
          aria-label="Proje ara"
          className="flex w-full flex-col gap-2.5 sm:max-w-xl sm:flex-row"
        >
          {activeCommittee ? (
            <input type="hidden" name="committee" value={activeCommittee} />
          ) : null}
          <div className="relative flex-1">
            <input
              key={activeQuery}
              type="search"
              name="q"
              defaultValue={activeQuery}
              aria-label="Proje adı, özet veya teknoloji ara"
              placeholder="Proje adı, özet veya teknoloji ara..."
              className="min-h-[44px] w-full rounded-full border border-[var(--border-subtle)] bg-[var(--bg-secondary)] px-4 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] transition focus:border-[var(--accent-cyan)] focus:outline-2 focus:outline-[var(--accent-primary)]"
            />
          </div>
          <button
            type="submit"
            className="inline-flex min-h-[44px] shrink-0 items-center justify-center rounded-full bg-[var(--accent-primary)] px-6 text-sm font-semibold text-white transition hover:brightness-110 cursor-pointer"
          >
            Ara
          </button>
        </form>

        <div
          aria-live="polite"
          className="flex flex-wrap items-center justify-between gap-3 text-xs sm:justify-end"
        >
          {!hasError ? (
            <span className="font-mono uppercase tracking-wider text-[var(--text-muted)]">
              {totalCount} proje listeleniyor
            </span>
          ) : null}
          {hasActiveFilters ? (
            <Link
              href="/projeler"
              className="inline-flex min-h-[36px] items-center gap-1 rounded-full border border-[var(--accent-mint)]/35 bg-[var(--accent-mint)]/10 px-3 font-medium text-[var(--accent-mint)] transition hover:bg-[var(--accent-mint)]/20"
            >
              Filtreleri temizle ×
            </Link>
          ) : null}
        </div>
      </div>

      <div className="space-y-2.5">
        <span className="block font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--text-muted)]">
          Komite Filtresi
        </span>
        <nav
          aria-label="Komiteye göre filtrele"
          className="-mx-1 flex items-center gap-2 overflow-x-auto px-1 pb-1 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0 sm:pb-0"
        >
          <Link
            href={buildProjectsHref({ q: activeQuery })}
            aria-current={!activeCommittee ? "true" : undefined}
            className={`inline-flex min-h-[40px] shrink-0 items-center rounded-full border px-4 text-xs font-semibold transition ${
              !activeCommittee
                ? "border-[var(--accent-cyan)] bg-[var(--accent-cyan)]/15 text-[var(--accent-cyan)] shadow-[0_0_16px_rgba(34,211,238,0.2)]"
                : "border-[var(--border-subtle)] bg-[var(--bg-secondary)]/80 text-[var(--text-secondary)] hover:border-[var(--accent-cyan)]/50 hover:text-[var(--text-primary)]"
            }`}
          >
            Tümü
          </Link>

          {committees.map((committee) => {
            const isSelected = activeCommittee === committee.slug;
            return (
              <Link
                key={committee.id}
                href={buildProjectsHref({
                  committee: isSelected ? undefined : committee.slug,
                  q: activeQuery,
                })}
                aria-current={isSelected ? "true" : undefined}
                className={`inline-flex min-h-[40px] shrink-0 items-center rounded-full border px-4 text-xs font-semibold transition ${
                  isSelected
                    ? "border-[var(--accent-mint)] bg-[var(--accent-mint)]/15 text-[var(--accent-mint)] shadow-[0_0_16px_rgba(84,230,192,0.2)]"
                    : "border-[var(--border-subtle)] bg-[var(--bg-secondary)]/80 text-[var(--text-secondary)] hover:border-[var(--accent-mint)]/50 hover:text-[var(--text-primary)]"
                }`}
              >
                {committee.name}
              </Link>
            );
          })}
        </nav>
      </div>
    </section>
  );
}

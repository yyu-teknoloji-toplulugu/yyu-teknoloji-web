import type { Metadata } from "next";
import Link from "next/link";
import { ScrollReveal } from "@/components/motion/scroll-reveal";
import { ProjectCard } from "@/components/projects/project-card";
import { ProjectFilters } from "@/components/projects/project-filters";
import { ProjectStatePanel } from "@/components/projects/project-state-panel";
import { buildProjectsHref } from "@/components/projects/project-url";
import { getCommittees } from "@/lib/api/community";
import { getProjects } from "@/lib/api/projects";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Projeler",
  description:
    "Van YYÜ Teknoloji Topluluğu komitelerinin geliştirdiği açık kaynak projeler, canlı demolar ve teknik çalışmalar.",
  openGraph: {
    title: "Projeler | Van YYÜ Teknoloji Topluluğu",
    description:
      "Komite bazlı topluluk projeleri, GitHub depoları ve canlı demo vitrini.",
    type: "website",
    locale: "tr_TR",
  },
};

type SearchParamValue = string | string[] | undefined;

interface ProjectsPageProps {
  searchParams: Promise<{
    committee?: SearchParamValue;
    q?: SearchParamValue;
    search?: SearchParamValue;
    page?: SearchParamValue;
  }>;
}

function readParam(value: SearchParamValue): string {
  return typeof value === "string" ? value.trim() : "";
}

export default async function ProjectsPage({
  searchParams,
}: ProjectsPageProps) {
  const params = await searchParams;
  const committeeSlug = readParam(params.committee);
  const query = readParam(params.q) || readParam(params.search);
  const parsedPage = Number.parseInt(readParam(params.page) || "1", 10);
  const page = Number.isNaN(parsedPage) || parsedPage < 1 ? 1 : parsedPage;

  const [projectsResult, committees] = await Promise.all([
    getProjects({
      committee: committeeSlug || undefined,
      search: query || undefined,
      page,
      limit: 12,
    }),
    getCommittees(),
  ]);

  const selectedCommittee = committees.find(
    (item) => item.slug === committeeSlug,
  );
  const hasFilters = Boolean(committeeSlug || query);

  return (
    <main className="mx-auto max-w-6xl px-4 pt-28 pb-20 sm:px-6 sm:pt-32 lg:pt-36">
      <header className="max-w-3xl space-y-3">
        <span className="yyu-stagger yyu-stagger-1 inline-block font-mono text-xs font-semibold uppercase tracking-[0.14em] text-[var(--accent-mint)]">
          Topluluk Vitrini · Açık Kaynak
        </span>
        <h1 className="yyu-stagger yyu-stagger-2 font-[var(--font-heading)] text-[clamp(2.1rem,4.5vw,3.5rem)] font-bold leading-[1.08] tracking-[-0.04em] text-[var(--text-primary)]">
          Projeler
        </h1>
        <p className="yyu-stagger yyu-stagger-3 text-base leading-relaxed text-[var(--text-secondary)] sm:text-lg">
          Van YYÜ Teknoloji Topluluğu komiteleri tarafından geliştirilen
          yazılım, yapay zekâ, siber güvenlik, donanım ve tasarım projelerini
          keşfedin.
        </p>
      </header>

      <ProjectFilters
        committees={committees}
        activeCommittee={committeeSlug}
        activeQuery={query}
        totalCount={projectsResult.meta.total}
        hasError={Boolean(projectsResult.error)}
      />

      {selectedCommittee ? (
        <div className="mt-5 flex flex-col gap-1.5 rounded-2xl border border-[var(--accent-mint)]/30 bg-[var(--accent-mint)]/[0.06] px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <span className="inline-block font-mono text-[11px] font-semibold uppercase tracking-wider text-[var(--accent-mint)]">
              Seçili Komite
            </span>
            <h2 className="text-base font-bold text-[var(--text-primary)]">
              {selectedCommittee.name}
            </h2>
            {selectedCommittee.description ? (
              <p className="mt-0.5 text-xs leading-relaxed text-[var(--text-secondary)]">
                {selectedCommittee.description}
              </p>
            ) : null}
          </div>
          <Link
            href={buildProjectsHref({ q: query })}
            className="mt-2 inline-flex min-h-[36px] shrink-0 items-center self-start rounded-full border border-[var(--border-subtle)] bg-[var(--bg-secondary)] px-3.5 text-xs font-medium text-[var(--text-secondary)] transition hover:border-[var(--accent-cyan)] hover:text-[var(--text-primary)] sm:mt-0 sm:self-center"
          >
            Komite filtresini kaldır
          </Link>
        </div>
      ) : null}

      <section aria-label="Proje listesi" className="mt-8">
        {projectsResult.error ? (
          <ProjectStatePanel
            variant="error"
            title="Projeler şu anda yüklenemedi"
            description={projectsResult.error}
            resetHref={hasFilters ? "/projeler" : undefined}
            resetLabel="Tüm Projelere Dön"
            showRetry
          />
        ) : projectsResult.data.length === 0 ? (
          <ProjectStatePanel
            variant="empty"
            title={
              hasFilters
                ? "Eşleşen proje bulunamadı"
                : "Henüz yayınlanmış proje bulunmuyor"
            }
            description={
              hasFilters
                ? "Seçtiğiniz komite filtresi veya arama terimiyle eşleşen bir topluluk projesi bulunamadı. Filtreleri temizleyerek tüm projeleri inceleyebilirsiniz."
                : "Topluluk komitelerimizin yeni projeleri hazırlandığında bu vitrinde yer alacaktır."
            }
            resetHref={hasFilters ? "/projeler" : undefined}
            resetLabel="Tüm Projeleri Göster"
            backHref={!hasFilters ? "/hakkimizda#komiteler" : undefined}
            backLabel="Komiteleri Keşfet"
            showRetry={false}
          />
        ) : (
          <>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {projectsResult.data.map((project, index) => (
                <ScrollReveal
                  key={project.id}
                  variant="fade-up"
                  distance={24}
                  duration={550}
                  stagger={Math.min(index * 80, 240)}
                >
                  <ProjectCard project={project} />
                </ScrollReveal>
              ))}
            </div>

            {projectsResult.meta.totalPages > 1 ? (
              <nav
                aria-label="Proje sayfalama"
                className="mt-10 flex flex-wrap items-center justify-center gap-3"
              >
                {projectsResult.meta.page > 1 ? (
                  <Link
                    href={buildProjectsHref({
                      committee: committeeSlug,
                      q: query,
                      page: projectsResult.meta.page - 1,
                    })}
                    className="inline-flex min-h-[42px] items-center rounded-full border border-[var(--border-subtle)] bg-[var(--surface)] px-4 text-xs font-semibold text-[var(--text-primary)] transition hover:border-[var(--accent-cyan)] hover:text-[var(--accent-cyan)]"
                  >
                    ← Önceki Sayfa
                  </Link>
                ) : null}

                <span className="rounded-full border border-[var(--border-subtle)] bg-[var(--bg-secondary)] px-4 py-2 font-mono text-xs text-[var(--text-muted)]">
                  Sayfa {projectsResult.meta.page} /{" "}
                  {projectsResult.meta.totalPages}
                </span>

                {projectsResult.meta.page < projectsResult.meta.totalPages ? (
                  <Link
                    href={buildProjectsHref({
                      committee: committeeSlug,
                      q: query,
                      page: projectsResult.meta.page + 1,
                    })}
                    className="inline-flex min-h-[42px] items-center rounded-full border border-[var(--border-subtle)] bg-[var(--surface)] px-4 text-xs font-semibold text-[var(--text-primary)] transition hover:border-[var(--accent-cyan)] hover:text-[var(--accent-cyan)]"
                  >
                    Sonraki Sayfa →
                  </Link>
                ) : null}
              </nav>
            ) : null}
          </>
        )}
      </section>
    </main>
  );
}

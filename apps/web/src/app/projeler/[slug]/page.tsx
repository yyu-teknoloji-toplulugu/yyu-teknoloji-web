import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { MarkdownContent } from "@/components/blog/markdown-content";
import {
  ExternalLinkIcon,
  GitHubIcon,
} from "@/components/projects/project-card";
import { ProjectGallery } from "@/components/projects/project-gallery";
import { ProjectStatePanel } from "@/components/projects/project-state-panel";
import { ProjectStatusBadge } from "@/components/projects/project-status-badge";
import { buildProjectsHref } from "@/components/projects/project-url";
import { getProjectBySlug } from "@/lib/api/projects";
import { formatEventDate } from "@/lib/utils/date";
import { parseSafeMarkdown } from "@/lib/utils/markdown";

export const dynamic = "force-dynamic";

interface ProjectDetailPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({
  params,
}: ProjectDetailPageProps): Promise<Metadata> {
  const { slug } = await params;
  const result = await getProjectBySlug(slug);

  if (result.notFound) {
    return {
      title: "Proje Bulunamadı",
      description: "Aradığınız topluluk projesi bulunamadı.",
    };
  }

  if (!result.data) {
    return {
      title: "Proje Detayı",
      description: "Van YYÜ Teknoloji Topluluğu proje detay sayfası.",
    };
  }

  const project = result.data;
  return {
    title: project.title,
    description: project.summary || project.description,
    openGraph: {
      title: `${project.title} | Van YYÜ Teknoloji Topluluğu`,
      description: project.summary || project.description,
      type: "article",
      locale: "tr_TR",
      ...(project.coverImageUrl
        ? { images: [{ url: project.coverImageUrl, alt: project.title }] }
        : {}),
    },
  };
}

function getInitials(fullName: string): string {
  return (
    fullName
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part[0] ?? "")
      .join("")
      .toLocaleUpperCase("tr-TR") || "ÜY"
  );
}

export default async function ProjectDetailPage({
  params,
}: ProjectDetailPageProps) {
  const { slug } = await params;
  const result = await getProjectBySlug(slug);

  if (result.notFound) {
    notFound();
  }

  if (result.error || !result.data) {
    return (
      <main className="mx-auto max-w-4xl px-4 pt-28 pb-20 sm:px-6 sm:pt-32 lg:pt-36">
        <div className="mb-6">
          <Link
            href="/projeler"
            className="inline-flex min-h-[40px] items-center gap-2 text-sm font-medium text-[var(--accent-cyan)] transition hover:underline"
          >
            ← Tüm Projelere Dön
          </Link>
        </div>

        <ProjectStatePanel
          variant="error"
          title="Proje detayları yüklenemedi"
          description={
            result.error ??
            "Proje bilgisi alınırken beklenmeyen bir sorun oluştu."
          }
          backHref="/projeler"
          backLabel="Tüm Projelere Dön"
          showRetry
        />
      </main>
    );
  }

  const project = result.data;
  const markdownBlocks = project.contentMd
    ? parseSafeMarkdown(project.contentMd).blocks
    : null;
  const displayDate = project.publishedAt ?? project.updatedAt;

  return (
    <main className="mx-auto max-w-6xl px-4 pt-28 pb-20 sm:px-6 sm:pt-32 lg:pt-36">
      <div className="mb-6">
        <Link
          href="/projeler"
          className="inline-flex min-h-[40px] items-center gap-2 text-sm font-medium text-[var(--accent-cyan)] transition hover:underline"
        >
          ← Tüm Projelere Dön
        </Link>
      </div>

      <div className="grid gap-8 lg:grid-cols-12 lg:items-start">
        {/* Sol: Proje İçeriği */}
        <article className="yyu-stagger yyu-stagger-2 min-w-0 space-y-6 lg:col-span-8">
          {project.coverImageUrl ? (
            <div className="overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface)]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={project.coverImageUrl}
                alt={project.title}
                className="h-auto max-h-[440px] w-full object-cover"
              />
            </div>
          ) : null}

          <div className="space-y-5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface)]/90 p-6 sm:p-8">
            <div className="flex flex-wrap items-center gap-2.5">
              <ProjectStatusBadge status={project.status} />

              {project.committee ? (
                <Link
                  href={buildProjectsHref({ committee: project.committee.slug })}
                  className="inline-flex items-center rounded-full border border-[var(--accent-mint)]/35 bg-[var(--accent-mint)]/10 px-3 py-1 text-xs font-medium text-[var(--accent-mint)] transition hover:bg-[var(--accent-mint)]/20"
                >
                  {project.committee.name}
                </Link>
              ) : null}

              {project.featured ? (
                <span className="inline-flex items-center rounded-full border border-[var(--accent-cyan)]/40 bg-[var(--accent-cyan)]/10 px-3 py-1 font-mono text-[11px] font-semibold uppercase tracking-wider text-[var(--accent-cyan)]">
                  Öne Çıkan
                </span>
              ) : null}
            </div>

            <h1 className="break-words font-[var(--font-heading)] text-2xl font-bold tracking-tight text-[var(--text-primary)] sm:text-3xl lg:text-4xl">
              {project.title}
            </h1>

            {project.summary ? (
              <p className="break-words text-base leading-relaxed text-[var(--text-secondary)]">
                {project.summary}
              </p>
            ) : null}

            <div className="border-t border-[var(--border-subtle)] pt-5">
              <h2 className="mb-3 font-[var(--font-heading)] text-lg font-semibold text-[var(--text-primary)]">
                Proje Hakkında
              </h2>
              {markdownBlocks && markdownBlocks.length > 0 ? (
                <MarkdownContent blocks={markdownBlocks} />
              ) : (
                <div className="whitespace-pre-line text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base">
                  {project.description ||
                    "Bu proje için detaylı açıklama henüz eklenmemiştir."}
                </div>
              )}
            </div>
          </div>

          {project.galleryImages.length > 0 ? (
            <ProjectGallery
              projectTitle={project.title}
              images={project.galleryImages}
            />
          ) : null}
        </article>

        {/* Sağ: Sticky Bağlantılar ve Meta Bilgiler */}
        <aside
          aria-label="Proje bağlantıları ve teknik bilgiler"
          className="min-w-0 space-y-5 lg:col-span-4 lg:sticky lg:top-28"
        >
          <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface)]/90 p-5 sm:p-6">
            <h2 className="font-[var(--font-heading)] text-base font-semibold text-[var(--text-primary)]">
              Bağlantılar
            </h2>

            {project.demoUrl || project.githubUrl ? (
              <div className="mt-4 flex flex-col gap-2.5">
                {project.demoUrl ? (
                  <a
                    href={project.demoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-[var(--accent-primary)] px-4 text-sm font-semibold text-white transition hover:brightness-110"
                  >
                    <ExternalLinkIcon className="h-4 w-4" />
                    <span>Canlı Demoyu Aç</span>
                  </a>
                ) : null}

                {project.githubUrl ? (
                  <a
                    href={project.githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)] px-4 text-sm font-semibold text-[var(--text-primary)] transition hover:border-[var(--accent-cyan)] hover:text-[var(--accent-cyan)]"
                  >
                    <GitHubIcon className="h-4 w-4" />
                    <span>GitHub Deposunu İncele</span>
                  </a>
                ) : null}
              </div>
            ) : (
              <p className="mt-3 text-xs leading-relaxed text-[var(--text-muted)]">
                Bu proje için henüz herkese açık GitHub veya canlı demo
                bağlantısı paylaşılmamıştır.
              </p>
            )}

            <dl className="mt-5 space-y-2.5 border-t border-[var(--border-subtle)] pt-4 text-xs">
              {project.committee ? (
                <div className="flex items-center justify-between gap-3">
                  <dt className="text-[var(--text-muted)]">Komite</dt>
                  <dd className="text-right font-medium text-[var(--text-primary)]">
                    <Link
                      href={buildProjectsHref({
                        committee: project.committee.slug,
                      })}
                      className="text-[var(--accent-mint)] hover:underline"
                    >
                      {project.committee.name}
                    </Link>
                  </dd>
                </div>
              ) : null}

              <div className="flex items-center justify-between gap-3">
                <dt className="text-[var(--text-muted)]">Güncelleme</dt>
                <dd className="text-right font-mono text-[var(--text-primary)]">
                  <time dateTime={displayDate}>
                    {formatEventDate(displayDate)}
                  </time>
                </dd>
              </div>
            </dl>
          </section>

          {project.techStack.length > 0 ? (
            <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface)]/90 p-5 sm:p-6">
              <h2 className="font-[var(--font-heading)] text-base font-semibold text-[var(--text-primary)]">
                Kullanılan Teknolojiler
              </h2>
              <ul className="mt-3.5 flex flex-wrap gap-2">
                {project.techStack.map((tech) => (
                  <li
                    key={tech}
                    className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-secondary)] px-3 py-1 font-mono text-xs text-[var(--accent-cyan)]"
                  >
                    {tech}
                  </li>
                ))}
              </ul>
            </section>
          ) : null}

          {project.contributors.length > 0 ? (
            <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface)]/90 p-5 sm:p-6">
              <h2 className="font-[var(--font-heading)] text-base font-semibold text-[var(--text-primary)]">
                Katkı Sağlayanlar ({project.contributors.length})
              </h2>
              <ul className="mt-4 space-y-3">
                {project.contributors.map((member) => (
                  <li
                    key={member.id}
                    className="flex items-center justify-between gap-3"
                  >
                    <div className="flex min-w-0 items-center gap-2.5">
                      {member.avatarUrl ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={member.avatarUrl}
                          alt={member.fullName}
                          className="h-9 w-9 shrink-0 rounded-full border border-[var(--border-subtle)] object-cover"
                        />
                      ) : (
                        <span
                          aria-hidden="true"
                          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[var(--accent-cyan)]/35 bg-[var(--bg-secondary)] font-mono text-xs font-bold text-[var(--accent-cyan)]"
                        >
                          {getInitials(member.fullName)}
                        </span>
                      )}
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-[var(--text-primary)]">
                          {member.fullName}
                        </p>
                        {member.roleTitle ? (
                          <p className="truncate text-xs text-[var(--text-muted)]">
                            {member.roleTitle}
                          </p>
                        ) : null}
                      </div>
                    </div>

                    {member.githubUrl ? (
                      <a
                        href={member.githubUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`${member.fullName} GitHub profili`}
                        className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[var(--border-subtle)] bg-[var(--bg-secondary)] text-[var(--text-secondary)] transition hover:border-[var(--accent-cyan)] hover:text-[var(--accent-cyan)]"
                      >
                        <GitHubIcon className="h-3.5 w-3.5" />
                      </a>
                    ) : null}
                  </li>
                ))}
              </ul>
            </section>
          ) : null}
        </aside>
      </div>
    </main>
  );
}

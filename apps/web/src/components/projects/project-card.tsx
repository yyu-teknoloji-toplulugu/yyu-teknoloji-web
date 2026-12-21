import Link from "next/link";
import { ProjectStatusBadge } from "@/components/projects/project-status-badge";
import type { ProjectSummary } from "@/types/project";

interface ProjectCardProps {
  project: ProjectSummary;
}

export function GitHubIcon({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      className={className}
    >
      <path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0 1 12 6.844a9.59 9.59 0 0 1 2.504.337c1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.02 10.02 0 0 0 22 12.017C22 6.484 17.522 2 12 2Z" />
    </svg>
  );
}

export function ExternalLinkIcon({
  className = "h-4 w-4",
}: {
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      aria-hidden="true"
      className={className}
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6M15 3h6v6M10 14 21 3"
      />
    </svg>
  );
}

export function ProjectCard({ project }: ProjectCardProps) {
  const visibleStack = project.techStack.slice(0, 4);
  const remainingStackCount = Math.max(0, project.techStack.length - 4);

  return (
    <article
      data-motion-card="interactive-light"
      className="group flex h-full flex-col overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface)] transition duration-300 hover:-translate-y-1 hover:border-[var(--accent-cyan)]/60"
    >
      <Link
        href={`/projeler/${project.slug}`}
        className="relative block aspect-[16/10] w-full overflow-hidden border-b border-[var(--border-subtle)] bg-[var(--bg-secondary)] focus-visible:outline-2 focus-visible:outline-[var(--accent-cyan)]"
      >
        {project.coverImageUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={project.coverImageUrl}
            alt={project.title}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-500 ease-out md:group-hover:scale-[1.04]"
          />
        ) : (
          <div
            aria-hidden="true"
            className="blueprint-grid flex h-full w-full items-center justify-center bg-gradient-to-br from-[var(--bg-navy)] via-[var(--surface-elevated)] to-[var(--bg-primary)] transition-transform duration-500 ease-out md:group-hover:scale-[1.04]"
          >
            <span className="font-mono text-3xl font-bold tracking-tight text-[var(--accent-cyan)]/35">
              {"</>"}
            </span>
          </div>
        )}

        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[var(--bg-primary)]/85 via-transparent to-[var(--bg-primary)]/45"
        />

        <div className="absolute inset-x-4 top-4 flex flex-wrap items-center justify-between gap-2">
          <span className="max-w-[65%] truncate rounded-full border border-[var(--accent-mint)]/35 bg-[var(--bg-primary)]/80 px-3 py-1 font-mono text-[11px] font-semibold text-[var(--accent-mint)] backdrop-blur-md">
            {project.committee?.name ?? "Topluluk Projesi"}
          </span>
          <ProjectStatusBadge status={project.status} />
        </div>

        {project.featured ? (
          <span className="absolute bottom-3 left-4 rounded-full border border-[var(--accent-cyan)]/40 bg-[var(--bg-primary)]/85 px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-[var(--accent-cyan)] backdrop-blur-md">
            Öne Çıkan
          </span>
        ) : null}
      </Link>

      <div className="flex flex-1 flex-col justify-between p-5">
        <div>
          <h2 className="text-lg font-bold leading-snug text-[var(--text-primary)]">
            <Link
              href={`/projeler/${project.slug}`}
              className="transition hover:text-[var(--accent-mint)] focus-visible:outline-2 focus-visible:outline-[var(--accent-cyan)]"
            >
              {project.title}
            </Link>
          </h2>

          <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-[var(--text-secondary)]">
            {project.summary || "Bu topluluk projesinin detaylarını inceleyin."}
          </p>

          {visibleStack.length > 0 ? (
            <ul
              aria-label="Kullanılan teknolojiler"
              className="mt-4 flex flex-wrap gap-1.5"
            >
              {visibleStack.map((tech) => (
                <li
                  key={tech}
                  className="rounded-md border border-[var(--border-subtle)] bg-[var(--bg-secondary)] px-2 py-0.5 font-mono text-[11px] text-[var(--text-secondary)]"
                >
                  {tech}
                </li>
              ))}
              {remainingStackCount > 0 ? (
                <li className="rounded-md border border-[var(--border-subtle)] bg-[var(--bg-secondary)] px-2 py-0.5 font-mono text-[11px] text-[var(--text-muted)]">
                  +{remainingStackCount}
                </li>
              ) : null}
            </ul>
          ) : null}
        </div>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-2.5 border-t border-[var(--border-subtle)] pt-4">
          <div className="flex flex-wrap items-center gap-2">
            {project.githubUrl ? (
              <a
                href={project.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`${project.title} GitHub deposu (yeni sekmede açılır)`}
                className="inline-flex min-h-[36px] items-center gap-1.5 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-secondary)] px-3 text-xs font-medium text-[var(--text-primary)] transition hover:border-[var(--accent-cyan)] hover:text-[var(--accent-cyan)]"
              >
                <GitHubIcon className="h-3.5 w-3.5" />
                <span>GitHub</span>
              </a>
            ) : null}

            {project.demoUrl ? (
              <a
                href={project.demoUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`${project.title} canlı demosu (yeni sekmede açılır)`}
                className="inline-flex min-h-[36px] items-center gap-1.5 rounded-full border border-[var(--accent-mint)]/35 bg-[var(--accent-mint)]/10 px-3 text-xs font-medium text-[var(--accent-mint)] transition hover:bg-[var(--accent-mint)]/20"
              >
                <ExternalLinkIcon className="h-3.5 w-3.5" />
                <span>Canlı Demo</span>
              </a>
            ) : null}
          </div>

          <Link
            href={`/projeler/${project.slug}`}
            className="inline-flex min-h-[36px] items-center gap-1 text-xs font-semibold text-[var(--accent-cyan)] transition hover:text-[var(--accent-mint)]"
          >
            Detaylar
            <span
              aria-hidden="true"
              className="transition-transform duration-200 group-hover:translate-x-0.5"
            >
              →
            </span>
          </Link>
        </div>
      </div>
    </article>
  );
}

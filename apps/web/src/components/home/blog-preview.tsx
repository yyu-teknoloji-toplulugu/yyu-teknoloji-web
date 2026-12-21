import Link from "next/link";
import {
  buildBlogHref,
  getBlogContentTypeLabel,
} from "@/components/blog/blog-url";
import { ScrollReveal } from "@/components/motion/scroll-reveal";
import { Container } from "@/components/ui/container";
import { SectionHeading } from "@/components/ui/section-heading";
import { formatShortDate } from "@/lib/utils/date";
import type { BlogContentType, BlogPostSummary } from "@/types/blog";

interface BlogPreviewProps {
  posts?: BlogPostSummary[];
  error?: string | null;
}

function getInitials(fullName: string): string {
  return fullName
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toLocaleUpperCase("tr") ?? "")
    .join("");
}

function getContentTypeBadgeClasses(contentType: BlogContentType): string {
  switch (contentType) {
    case "TECHNICAL_ARTICLE":
      return "border-[var(--accent-mint)]/40 bg-[var(--accent-mint)]/12 text-[var(--accent-mint)]";
    case "NEWS":
      return "border-amber-400/40 bg-amber-400/12 text-amber-300";
    case "BLOG":
    default:
      return "border-[var(--accent-cyan)]/40 bg-[var(--accent-cyan)]/10 text-[var(--accent-cyan)]";
  }
}

export function BlogPreview({ posts = [], error = null }: BlogPreviewProps) {
  return (
    <section
      id="blog"
      data-motion-section="blog"
      className="blueprint-grid border-t border-[var(--border-subtle)] bg-[var(--bg-secondary)] py-20 sm:py-24"
    >
      <Container className="space-y-10">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <SectionHeading
            eyebrow="04 · Teknik Yayınlar"
            title="Blog & Teknik Makaleler"
            subtitle="Topluluk üyelerimizin yazılım, mühendislik notları, teknik makaleleri ve güncel topluluk haberleri."
            showDivider
          />
          <Link
            href="/blog"
            className="text-sm font-semibold text-[var(--accent-cyan)] transition hover:text-[var(--accent-mint)]"
          >
            Tüm yazılar ↗
          </Link>
        </div>

        {error ? (
          <ScrollReveal variant="fade-up" delay={120} duration={500}>
            <div
              role="alert"
              className="flex flex-col gap-4 rounded-3xl border border-red-400/35 bg-red-950/25 p-8 sm:flex-row sm:items-center sm:justify-between sm:p-10"
            >
              <div className="max-w-2xl space-y-2">
                <span className="inline-block rounded-full border border-red-400/40 bg-red-500/15 px-3 py-1 font-mono text-xs text-red-200">
                  Bağlantı Hatası
                </span>
                <h3 className="text-xl font-bold text-[var(--text-primary)]">
                  Son yayınlanan yazılar şu anda yüklenemedi
                </h3>
                <p className="text-sm text-[var(--text-secondary)]">{error}</p>
              </div>
              <Link
                href="/blog"
                className="inline-flex shrink-0 items-center justify-center rounded-full border border-[var(--accent-cyan)]/50 bg-[var(--accent-cyan)]/10 px-5 py-2.5 text-sm font-semibold text-[var(--accent-cyan)] transition hover:border-[var(--accent-mint)] hover:text-[var(--accent-mint)]"
              >
                Blog sayfasına git ↗
              </Link>
            </div>
          </ScrollReveal>
        ) : posts.length === 0 ? (
          <ScrollReveal variant="fade-up" delay={120} duration={500}>
            <div
              role="status"
              className="flex flex-col gap-4 rounded-3xl border border-[var(--border-subtle)] bg-[var(--surface)]/90 p-8 sm:flex-row sm:items-center sm:justify-between sm:p-10"
            >
              <div className="max-w-2xl space-y-2">
                <span className="inline-block rounded-full border border-[var(--accent-cyan)]/40 bg-[var(--accent-cyan)]/10 px-3 py-1 font-mono text-xs text-[var(--accent-cyan)]">
                  Henüz İçerik Yok
                </span>
                <h3 className="text-xl font-bold text-[var(--text-primary)]">
                  Mühendislik notları, teknik rehberler ve topluluk yazıları
                </h3>
                <p className="text-sm text-[var(--text-secondary)]">
                  Henüz yayınlanmış bir yazı bulunmuyor. Yeni blog yazıları,
                  teknik makaleler ve haberler eklendiğinde burada listelenecek.
                </p>
              </div>
              <Link
                href="/blog"
                className="inline-flex shrink-0 items-center justify-center rounded-full border border-[var(--border-subtle)] bg-[var(--bg-primary)] px-5 py-2.5 text-sm font-semibold text-[var(--text-primary)] transition hover:border-[var(--accent-cyan)] hover:text-[var(--accent-cyan)]"
              >
                Yayınları incele ↗
              </Link>
            </div>
          </ScrollReveal>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {posts.map((post, index) => (
              <ScrollReveal
                key={post.id}
                variant="fade-up"
                delay={100 + index * 80}
                duration={500}
              >
                <article className="flex h-full flex-col gap-3.5 rounded-3xl border border-[var(--border-subtle)] bg-[var(--surface)]/90 p-6 transition duration-300 hover:-translate-y-0.5 hover:border-[var(--accent-cyan)]/55">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <Link
                        href={buildBlogHref({ contentType: post.contentType })}
                        className={`inline-flex items-center rounded-full border px-2.5 py-0.5 font-mono text-[11px] font-semibold transition hover:opacity-90 ${getContentTypeBadgeClasses(post.contentType)}`}
                      >
                        {getBlogContentTypeLabel(post.contentType)}
                      </Link>
                      {post.category && (
                        <Link
                          href={buildBlogHref({ category: post.category.slug })}
                          className="inline-flex items-center rounded-full border border-[var(--border-subtle)] bg-[var(--bg-primary)]/70 px-2.5 py-0.5 text-[11px] font-medium text-[var(--text-secondary)] transition hover:border-[var(--accent-cyan)]/50 hover:text-[var(--text-primary)]"
                        >
                          {post.category.name}
                        </Link>
                      )}
                    </div>
                    <span className="text-xs text-[var(--text-muted)]">
                      {post.readingTimeMinutes} dk okuma
                    </span>
                  </div>

                  {post.publishedAt && (
                    <time
                      dateTime={post.publishedAt}
                      className="text-xs text-[var(--text-muted)]"
                    >
                      {formatShortDate(post.publishedAt)}
                    </time>
                  )}

                  <h3 className="text-lg font-bold leading-snug text-[var(--text-primary)]">
                    <Link
                      href={`/blog/${post.slug}`}
                      className="transition hover:text-[var(--accent-mint)]"
                    >
                      {post.title}
                    </Link>
                  </h3>

                  <p className="line-clamp-3 text-sm leading-relaxed text-[var(--text-secondary)]">
                    {post.excerpt}
                  </p>

                  <div className="mt-auto flex items-center justify-between gap-3 border-t border-[var(--border-subtle)] pt-4 text-xs">
                    <div className="flex min-w-0 items-center gap-2 text-[var(--text-secondary)]">
                      <span
                        aria-hidden="true"
                        className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-[var(--accent-mint)]/50 bg-[var(--accent-mint)]/10 text-[11px] font-bold text-[var(--accent-mint)]"
                      >
                        {getInitials(post.author.fullName)}
                      </span>
                      <span className="truncate">{post.author.fullName}</span>
                    </div>

                    <Link
                      href={`/blog/${post.slug}`}
                      aria-label={`${post.title} yazısını oku`}
                      className="shrink-0 font-semibold text-[var(--accent-cyan)] transition hover:text-[var(--accent-mint)]"
                    >
                      Oku ↗
                    </Link>
                  </div>
                </article>
              </ScrollReveal>
            ))}
          </div>
        )}
      </Container>
    </section>
  );
}

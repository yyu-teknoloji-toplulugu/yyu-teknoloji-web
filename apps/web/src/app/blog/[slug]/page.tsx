import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AuthorCard } from "@/components/blog/author-card";
import { BlogCard } from "@/components/blog/blog-card";
import {
  buildBlogHref,
  getBlogContentTypeLabel,
} from "@/components/blog/blog-url";
import { MarkdownContent } from "@/components/blog/markdown-content";
import {
  getBlogPostBySlugResult,
  getRelatedBlogPosts,
} from "@/lib/api/blog";
import { isSafeHref, parseSafeMarkdown } from "@/lib/utils/markdown";

export const dynamic = "force-dynamic";

interface BlogPostPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({
  params,
}: BlogPostPageProps): Promise<Metadata> {
  const { slug } = await params;
  const result = await getBlogPostBySlugResult(slug);

  if (result.status === "not_found") {
    notFound();
  }

  if (result.status === "error") {
    return {
      title: "İçerik Yüklenemedi",
      description: result.message,
    };
  }

  const { post } = result;
  const tagNames = post.tags.map((tag) => tag.name);
  const keywords = post.category
    ? [post.category.name, ...tagNames]
    : tagNames;
  const safeCover =
    post.coverImageUrl && isSafeHref(post.coverImageUrl)
      ? post.coverImageUrl
      : null;

  return {
    title: post.title,
    description: post.excerpt,
    authors: [{ name: post.author.fullName }],
    keywords,
    alternates: {
      canonical: `/blog/${post.slug}`,
    },
    openGraph: {
      type: "article",
      title: post.title,
      description: post.excerpt,
      url: `/blog/${post.slug}`,
      siteName: "Van YYÜ Teknoloji Topluluğu",
      locale: "tr_TR",
      ...(post.publishedAt ? { publishedTime: post.publishedAt } : {}),
      modifiedTime: post.updatedAt,
      authors: [post.author.fullName],
      tags: tagNames,
      ...(safeCover ? { images: [{ url: safeCover, alt: post.title }] } : {}),
    },
    twitter: {
      card: "summary_large_image",
      title: post.title,
      description: post.excerpt,
    },
  };
}

export default async function BlogPostPage({ params }: BlogPostPageProps) {
  const { slug } = await params;
  const result = await getBlogPostBySlugResult(slug);

  if (result.status === "not_found") {
    notFound();
  }

  if (result.status === "error") {
    return (
      <main className="listing">
        <Link className="reset" href="/blog">
          ← Tüm blog yazıları
        </Link>
        <div className="info-card blog-error" role="alert">
          <h3>Makale şu anda yüklenemedi</h3>
          <p>{result.message}</p>
          <div className="blog-error__actions">
            <Link
              className="action"
              href={`/blog/${encodeURIComponent(slug)}`}
            >
              Tekrar dene
            </Link>
            <Link className="blog-pill" href="/blog">
              Blog listesine dön
            </Link>
          </div>
        </div>
      </main>
    );
  }

  const { post } = result;
  const [{ blocks, headings }, relatedPosts] = await Promise.all([
    Promise.resolve(parseSafeMarkdown(post.contentMd)),
    getRelatedBlogPosts(post, 3),
  ]);

  const typeLabel = getBlogContentTypeLabel(post.contentType);
  const typeClass = `blog-type-badge blog-type-badge--${post.contentType.toLowerCase()}`;
  const safeCover =
    post.coverImageUrl && isSafeHref(post.coverImageUrl)
      ? post.coverImageUrl
      : null;

  return (
    <main className="listing">
      <Link className="reset" href="/blog">
        ← Tüm blog yazıları
      </Link>

      <article className="blog-detail">
        <header className="blog-detail__header">
          <div className="blog-card__meta">
            <div className="blog-card__badges">
              <Link
                href={buildBlogHref({ contentType: post.contentType })}
                className={typeClass}
              >
                {typeLabel}
              </Link>
              {post.category && (
                <Link
                  href={buildBlogHref({ category: post.category.slug })}
                  className="badge"
                >
                  {post.category.name}
                </Link>
              )}
            </div>
            <span className="blog-card__reading">
              {post.readingTimeMinutes} dk okuma
            </span>
          </div>

          <h1 className="blog-detail__title">{post.title}</h1>
          <p className="blog-detail__excerpt">{post.excerpt}</p>

          <AuthorCard
            author={post.author}
            publishedAt={post.publishedAt}
            updatedAt={post.updatedAt}
            readingTimeMinutes={post.readingTimeMinutes}
          />
        </header>

        {safeCover && (
          <div className="blog-detail__cover">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={safeCover} alt={post.title} />
          </div>
        )}

        <div className="blog-detail__layout">
          <div className="blog-detail__body">
            {blocks.length > 0 ? (
              <MarkdownContent blocks={blocks} />
            ) : (
              <p className="blog-detail__excerpt">
                Bu içerik için henüz metin bulunmuyor.
              </p>
            )}

            {post.tags.length > 0 && (
              <div className="blog-detail__tags">
                <small>ETİKETLER</small>
                <div className="blog-tags">
                  {post.tags.map((tag) => (
                    <Link
                      key={tag.id}
                      href={buildBlogHref({ tag: tag.slug })}
                      className="blog-tag-pill"
                    >
                      #{tag.name}
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>

          {headings.length > 0 && (
            <aside className="blog-toc" aria-label="İçindekiler">
              <small>İÇİNDEKİLER</small>
              <nav aria-label="Makale bölümleri">
                <ul className="blog-toc__list">
                  {headings.map((heading) => (
                    <li
                      key={heading.id}
                      className={
                        heading.level === 3 ? "blog-toc__subitem" : undefined
                      }
                    >
                      <a href={`#${heading.id}`}>{heading.text}</a>
                    </li>
                  ))}
                </ul>
              </nav>
            </aside>
          )}
        </div>
      </article>

      {relatedPosts.length > 0 && (
        <section
          className="section-block"
          aria-labelledby="related-posts-heading"
        >
          <div className="section-title">
            <h2 id="related-posts-heading">İlgili Makaleler</h2>
            <Link className="reset blog-reset" href="/blog">
              Tümünü gör ↗
            </Link>
          </div>
          <div className="blog-grid">
            {relatedPosts.map((related) => (
              <BlogCard key={related.id} post={related} />
            ))}
          </div>
        </section>
      )}
    </main>
  );
}

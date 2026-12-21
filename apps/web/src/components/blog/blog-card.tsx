import Link from "next/link";
import {
  buildBlogHref,
  getBlogContentTypeLabel,
} from "@/components/blog/blog-url";
import { formatShortDate } from "@/lib/utils/date";
import type { BlogPostSummary } from "@/types/blog";

interface BlogCardProps {
  post: BlogPostSummary;
}

function getInitials(fullName: string): string {
  return fullName
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toLocaleUpperCase("tr") ?? "")
    .join("");
}

export function BlogCard({ post }: BlogCardProps) {
  const typeLabel = getBlogContentTypeLabel(post.contentType);
  const typeClass = `blog-type-badge blog-type-badge--${post.contentType.toLowerCase()}`;

  return (
    <article className="blog-card">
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

      {post.publishedAt && (
        <time dateTime={post.publishedAt}>
          {formatShortDate(post.publishedAt)}
        </time>
      )}

      <h3 className="blog-card__title">
        <Link href={`/blog/${post.slug}`}>{post.title}</Link>
      </h3>

      <p className="blog-card__excerpt">{post.excerpt}</p>

      {post.tags.length > 0 && (
        <div className="blog-tags" aria-label="Makale etiketleri">
          {post.tags.map((tag) => (
            <Link
              key={tag.id}
              href={buildBlogHref({ tag: tag.slug })}
              className="blog-tag"
            >
              #{tag.name}
            </Link>
          ))}
        </div>
      )}

      <div className="blog-card__footer">
        <div className="blog-author-mini">
          <span className="blog-avatar" aria-hidden="true">
            {getInitials(post.author.fullName)}
          </span>
          <span>{post.author.fullName}</span>
        </div>
        <Link
          href={`/blog/${post.slug}`}
          className="blog-card__cta"
          aria-label={`${post.title} yazısını oku`}
        >
          Oku <b aria-hidden="true">↗</b>
        </Link>
      </div>
    </article>
  );
}

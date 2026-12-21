import { formatShortDate } from "@/lib/utils/date";
import type { BlogAuthor } from "@/types/blog";

interface AuthorCardProps {
  author: BlogAuthor;
  publishedAt: string | null;
  updatedAt: string;
  readingTimeMinutes: number;
}

function getInitials(fullName: string): string {
  return fullName
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toLocaleUpperCase("tr") ?? "")
    .join("");
}

export function AuthorCard({
  author,
  publishedAt,
  updatedAt,
  readingTimeMinutes,
}: AuthorCardProps) {
  const publishedMs = publishedAt ? Date.parse(publishedAt) : Number.NaN;
  const updatedMs = Date.parse(updatedAt);
  const showUpdated =
    Number.isFinite(publishedMs) &&
    Number.isFinite(updatedMs) &&
    updatedMs > publishedMs + 60_000;

  return (
    <div className="blog-author-card">
      <div className="blog-author-card__identity">
        <span className="blog-avatar blog-avatar--lg" aria-hidden="true">
          {getInitials(author.fullName)}
        </span>
        <div>
          <strong className="blog-author-card__name">{author.fullName}</strong>
          {author.department && (
            <span className="blog-author-card__role">{author.department}</span>
          )}
        </div>
      </div>

      <div className="blog-author-card__stats">
        {publishedAt && (
          <span>
            Yayınlanma:{" "}
            <time dateTime={publishedAt}>{formatShortDate(publishedAt)}</time>
          </span>
        )}
        {showUpdated && (
          <span>
            Güncelleme:{" "}
            <time dateTime={updatedAt}>{formatShortDate(updatedAt)}</time>
          </span>
        )}
        <span>Okuma süresi: {readingTimeMinutes} dk</span>
      </div>
    </div>
  );
}

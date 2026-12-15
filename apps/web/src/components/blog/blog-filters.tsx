"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { buildBlogHref } from "@/components/blog/blog-url";
import type { BlogCategory, BlogSortOption, BlogTag } from "@/types/blog";

interface BlogFiltersProps {
  categories: BlogCategory[];
  tags: BlogTag[];
  activeCategory: string;
  activeTag: string;
  activeQuery: string;
  activeSort: BlogSortOption;
  totalCount: number;
}

const SORT_LABELS: Record<BlogSortOption, string> = {
  newest: "En yeni önce",
  oldest: "En eski önce",
  shortest: "En kısa okuma süresi",
  longest: "En uzun okuma süresi",
};

export function BlogFilters({
  categories,
  tags,
  activeCategory,
  activeTag,
  activeQuery,
  activeSort,
  totalCount,
}: BlogFiltersProps) {
  const router = useRouter();
  const hasActiveFilters = Boolean(
    activeCategory || activeTag || activeQuery || activeSort !== "newest",
  );

  function handleSortChange(nextSort: BlogSortOption) {
    router.push(
      buildBlogHref({
        q: activeQuery,
        category: activeCategory,
        tag: activeTag,
        sort: nextSort,
      }),
    );
  }

  return (
    <section className="blog-controls" aria-label="Makale arama ve filtreleme">
      <div className="blog-search-row">
        <form
          action="/blog"
          role="search"
          aria-label="Blog makalesi ara"
          className="blog-search-form"
        >
          {activeCategory && (
            <input type="hidden" name="category" value={activeCategory} />
          )}
          {activeTag && <input type="hidden" name="tag" value={activeTag} />}
          {activeSort !== "newest" && (
            <input type="hidden" name="sort" value={activeSort} />
          )}
          <input
            key={activeQuery}
            type="search"
            name="q"
            defaultValue={activeQuery}
            aria-label="Makale başlığı, yazar veya etiket ara"
            placeholder="Başlık, konu, yazar veya etiket ara..."
          />
          <button className="action" type="submit">
            Ara
          </button>
        </form>

        <div className="blog-sort-field">
          <label htmlFor="blog-sort-select">Sırala</label>
          <select
            id="blog-sort-select"
            value={activeSort}
            onChange={(event) =>
              handleSortChange(event.target.value as BlogSortOption)
            }
          >
            {(Object.keys(SORT_LABELS) as BlogSortOption[]).map((option) => (
              <option key={option} value={option}>
                {SORT_LABELS[option]}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="blog-filter-group">
        <span className="blog-filter-label">Kategoriler</span>
        <div
          className="blog-pill-row"
          role="navigation"
          aria-label="Kategori filtresi"
        >
          <Link
            href={buildBlogHref({
              q: activeQuery,
              tag: activeTag,
              sort: activeSort,
            })}
            className={`blog-pill${!activeCategory ? " is-active" : ""}`}
            aria-current={!activeCategory ? "true" : undefined}
          >
            Tümü
          </Link>
          {categories.map((category) => {
            const isSelected = activeCategory === category.slug;
            return (
              <Link
                key={category.id}
                href={buildBlogHref({
                  q: activeQuery,
                  category: isSelected ? undefined : category.slug,
                  tag: activeTag,
                  sort: activeSort,
                })}
                className={`blog-pill${isSelected ? " is-active" : ""}`}
                aria-current={isSelected ? "true" : undefined}
              >
                {category.name}
              </Link>
            );
          })}
        </div>
      </div>

      <div className="blog-filter-group">
        <span className="blog-filter-label">Etiketler</span>
        <div
          className="blog-pill-row"
          role="navigation"
          aria-label="Etiket filtresi"
        >
          {tags.map((tag) => {
            const isSelected = activeTag === tag.slug;
            return (
              <Link
                key={tag.id}
                href={buildBlogHref({
                  q: activeQuery,
                  category: activeCategory,
                  tag: isSelected ? undefined : tag.slug,
                  sort: activeSort,
                })}
                className={`blog-tag-pill${isSelected ? " is-active" : ""}`}
                aria-current={isSelected ? "true" : undefined}
              >
                #{tag.name}
              </Link>
            );
          })}
        </div>
      </div>

      <div className="blog-results-bar" aria-live="polite">
        <small>{totalCount} makale listeleniyor</small>
        {hasActiveFilters && (
          <Link className="reset blog-reset" href="/blog">
            Tüm filtreleri temizle ×
          </Link>
        )}
      </div>
    </section>
  );
}

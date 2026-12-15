import type { Metadata } from "next";
import Link from "next/link";
import { BlogCard } from "@/components/blog/blog-card";
import { BlogFilters } from "@/components/blog/blog-filters";
import { buildBlogHref, parseBlogSort } from "@/components/blog/blog-url";
import {
  getBlogCategories,
  getBlogPosts,
  getBlogTags,
} from "@/lib/api/blog";

export const metadata: Metadata = {
  title: "Blog & Teknik Makaleler",
  description:
    "Van YYÜ Teknoloji Topluluğu üyelerinin yazılım, yapay zekâ, siber güvenlik ve tasarım üzerine teknik makaleleri ve rehberleri.",
  openGraph: {
    title: "Blog & Teknik Makaleler | Van YYÜ Teknoloji Topluluğu",
    description:
      "Yazılım geliştirme, yapay zekâ, siber güvenlik ve UI/UX tasarım rehberleri.",
    type: "website",
    locale: "tr_TR",
  },
};

type SearchParamValue = string | string[] | undefined;

interface BlogPageProps {
  searchParams: Promise<{
    q?: SearchParamValue;
    search?: SearchParamValue;
    category?: SearchParamValue;
    tag?: SearchParamValue;
    sort?: SearchParamValue;
    page?: SearchParamValue;
  }>;
}

function readParam(value: SearchParamValue): string {
  return typeof value === "string" ? value.trim() : "";
}

export default async function BlogPage({ searchParams }: BlogPageProps) {
  const params = await searchParams;
  const query = readParam(params.q) || readParam(params.search);
  const categorySlug = readParam(params.category);
  const tagSlug = readParam(params.tag);
  const sort = parseBlogSort(readParam(params.sort));
  const parsedPage = Number.parseInt(readParam(params.page) || "1", 10);
  const page = Number.isNaN(parsedPage) || parsedPage < 1 ? 1 : parsedPage;

  const [postsResult, categories, tags] = await Promise.all([
    getBlogPosts({
      search: query,
      category: categorySlug,
      tag: tagSlug,
      sort,
      page,
      limit: 6,
    }),
    getBlogCategories(),
    getBlogTags(),
  ]);

  const selectedCategory = categories.find(
    (item) => item.slug === categorySlug,
  );

  return (
    <main className="listing">
      <small>Teknik Yayınlar · Blog &amp; Rehberler</small>
      <h1>Blog &amp; Teknik Makaleler</h1>
      <p>
        Van YYÜ Teknoloji Topluluğu üyelerinin yazılım mimarisi, siber güvenlik,
        yapay zekâ ve tasarım deneyimleri üzerine hazırladığı teknik yazılar.
      </p>

      <BlogFilters
        categories={categories}
        tags={tags}
        activeCategory={categorySlug}
        activeTag={tagSlug}
        activeQuery={query}
        activeSort={sort}
        totalCount={postsResult.meta.total}
      />

      {selectedCategory && (
        <div className="blog-category-banner">
          <span className="badge">{selectedCategory.name}</span>
          {selectedCategory.description && <p>{selectedCategory.description}</p>}
        </div>
      )}

      {postsResult.data.length > 0 ? (
        <>
          <div className="blog-grid">
            {postsResult.data.map((post) => (
              <BlogCard key={post.id} post={post} />
            ))}
          </div>

          {postsResult.meta.totalPages > 1 && (
            <nav className="blog-pagination" aria-label="Blog sayfalama">
              {postsResult.meta.page > 1 && (
                <Link
                  className="blog-pill"
                  href={buildBlogHref({
                    q: query,
                    category: categorySlug,
                    tag: tagSlug,
                    sort,
                    page: postsResult.meta.page - 1,
                  })}
                >
                  ← Önceki
                </Link>
              )}

              <small>
                Sayfa {postsResult.meta.page} / {postsResult.meta.totalPages}
              </small>

              {postsResult.meta.page < postsResult.meta.totalPages && (
                <Link
                  className="blog-pill"
                  href={buildBlogHref({
                    q: query,
                    category: categorySlug,
                    tag: tagSlug,
                    sort,
                    page: postsResult.meta.page + 1,
                  })}
                >
                  Sonraki →
                </Link>
              )}
            </nav>
          )}
        </>
      ) : (
        <div className="info-card blog-empty" role="status">
          <h3>Eşleşen makale bulunamadı</h3>
          <p>
            Seçtiğin kategori, etiket veya arama ifadesiyle eşleşen yayınlanmış
            bir yazı yok. Filtreleri sıfırlayarak tüm yazıları görebilirsin.
          </p>
          <Link className="action" href="/blog">
            Tüm makaleleri göster
          </Link>
        </div>
      )}
    </main>
  );
}

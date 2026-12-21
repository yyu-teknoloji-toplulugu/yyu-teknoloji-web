import type { Metadata } from "next";
import Link from "next/link";
import { BlogCard } from "@/components/blog/blog-card";
import { BlogFilters } from "@/components/blog/blog-filters";
import {
  buildBlogHref,
  getBlogContentTypeLabel,
  parseBlogContentType,
  parseBlogSort,
} from "@/components/blog/blog-url";
import {
  getBlogCategories,
  getBlogPosts,
  getBlogTags,
} from "@/lib/api/blog";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Blog & Teknik Makaleler",
  description:
    "Van YYÜ Teknoloji Topluluğu üyelerinin yazılım, yapay zekâ, siber güvenlik, tasarım üzerine blog yazıları, teknik makaleleri ve topluluk haberleri.",
  openGraph: {
    title: "Blog & Teknik Makaleler | Van YYÜ Teknoloji Topluluğu",
    description:
      "Yazılım geliştirme, yapay zekâ, siber güvenlik, teknik makaleler ve topluluk haberleri.",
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
    contentType?: SearchParamValue;
    content_type?: SearchParamValue;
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
  const contentType = parseBlogContentType(
    readParam(params.contentType) || readParam(params.content_type),
  );
  const sort = parseBlogSort(readParam(params.sort));
  const parsedPage = Number.parseInt(readParam(params.page) || "1", 10);
  const page = Number.isNaN(parsedPage) || parsedPage < 1 ? 1 : parsedPage;

  const [postsResult, categories, tags] = await Promise.all([
    getBlogPosts({
      search: query,
      category: categorySlug,
      tag: tagSlug,
      contentType,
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
  const hasActiveFilters = Boolean(
    query || categorySlug || tagSlug || contentType,
  );
  const currentHref = buildBlogHref({
    q: query,
    contentType,
    category: categorySlug,
    tag: tagSlug,
    sort,
    page,
  });

  return (
    <main className="listing">
      <small>Teknik Yayınlar · Blog, Makale &amp; Haberler</small>
      <h1>Blog &amp; Teknik Makaleler</h1>
      <p>
        Van YYÜ Teknoloji Topluluğu üyelerinin yazılım mimarisi, siber güvenlik,
        yapay zekâ ve tasarım deneyimleri üzerine hazırladığı blog yazıları,
        teknik makaleler ve topluluk haberleri.
      </p>

      <BlogFilters
        categories={categories}
        tags={tags}
        activeCategory={categorySlug}
        activeTag={tagSlug}
        activeContentType={contentType}
        activeQuery={query}
        activeSort={sort}
        totalCount={postsResult.meta.total}
        hasError={Boolean(postsResult.error)}
      />

      {selectedCategory && (
        <div className="blog-category-banner">
          <span className="badge">{selectedCategory.name}</span>
          {selectedCategory.description && <p>{selectedCategory.description}</p>}
        </div>
      )}

      {postsResult.error ? (
        <div className="info-card blog-error" role="alert">
          <h3>İçerikler şu anda yüklenemedi</h3>
          <p>{postsResult.error}</p>
          <div className="blog-error__actions">
            <Link className="action" href={currentHref}>
              Tekrar dene
            </Link>
            {hasActiveFilters && (
              <Link className="blog-pill" href="/blog">
                Filtreleri sıfırla
              </Link>
            )}
          </div>
        </div>
      ) : postsResult.data.length > 0 ? (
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
                    contentType,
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
                    contentType,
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
          <h3>
            {hasActiveFilters
              ? "Eşleşen içerik bulunamadı"
              : "Henüz yayınlanmış içerik yok"}
          </h3>
          <p>
            {hasActiveFilters
              ? contentType
                ? `Seçtiğin "${getBlogContentTypeLabel(contentType)}" türü veya diğer filtrelerle eşleşen yayınlanmış bir yazı bulunamadı.`
                : "Seçtiğin kategori, etiket veya arama ifadesiyle eşleşen yayınlanmış bir yazı yok. Filtreleri sıfırlayarak tüm içerikleri görebilirsin."
              : "Topluluk üyelerimizin yeni blog yazıları, teknik makaleleri ve haberleri yayınlandığında burada listelenecek."}
          </p>
          {hasActiveFilters && (
            <Link className="action" href="/blog">
              Tüm içerikleri göster
            </Link>
          )}
        </div>
      )}
    </main>
  );
}

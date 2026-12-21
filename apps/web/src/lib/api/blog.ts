import { cache } from "react";
import { webEnv } from "@/lib/env";
import type {
  BlogCategory,
  BlogContentType,
  BlogPostDetail,
  BlogPostDetailResult,
  BlogPostListResult,
  BlogPostSummary,
  BlogSortOption,
  BlogTag,
} from "@/types/blog";
import type { PaginationMeta } from "@/types/event";

export interface GetBlogPostsOptions {
  category?: string;
  tag?: string;
  contentType?: BlogContentType;
  search?: string;
  sort?: BlogSortOption;
  page?: number;
  limit?: number;
}

const DEFAULT_PAGE_LIMIT = 6;
const MAX_API_LIMIT = 50;
const REQUEST_TIMEOUT_MS = 10_000;

const VALID_CONTENT_TYPES = new Set<BlogContentType>([
  "BLOG",
  "TECHNICAL_ARTICLE",
  "NEWS",
]);

export class BlogApiError extends Error {
  readonly statusCode: number;

  constructor(message: string, statusCode: number) {
    super(message);
    this.name = "BlogApiError";
    this.statusCode = statusCode;
  }
}

function getBaseApiUrl(): string {
  return (process.env.API_INTERNAL_URL ?? webEnv.apiUrl).replace(/\/$/, "");
}

function buildApiUrl(
  path: string,
  query?: Record<string, string | number | undefined | null>,
): string {
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  const base = `${getBaseApiUrl()}${normalizedPath}`;
  if (!query) {
    return base;
  }

  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(query)) {
    if (value !== undefined && value !== null && value !== "") {
      params.set(key, String(value));
    }
  }

  const qs = params.toString();
  return qs ? `${base}?${qs}` : base;
}

function normalizeErrorMessage(
  status: number,
  backendMessage?: unknown,
): string {
  const safeBackend =
    typeof backendMessage === "string" && backendMessage.trim().length > 0
      ? backendMessage.trim()
      : Array.isArray(backendMessage) && backendMessage.length > 0
        ? backendMessage
            .filter((item): item is string => typeof item === "string")
            .join(" ")
        : null;

  switch (status) {
    case 400:
      return (
        safeBackend ??
        "Geçersiz filtre parametresi gönderildi. Lütfen filtreleri kontrol edin."
      );
    case 404:
      return safeBackend ?? "İstenen blog içeriği bulunamadı.";
    case 429:
      return "Çok fazla istek gönderildi. Lütfen kısa bir süre sonra tekrar deneyin.";
    case 504:
      return "Blog servisi yanıt vermekte gecikti. Lütfen biraz sonra tekrar deneyin.";
    default:
      if (status >= 500) {
        return "Blog içerikleri şu anda sunucudan alınamıyor. Lütfen daha sonra tekrar deneyin.";
      }
      return (
        safeBackend ??
        "Blog içerikleri yüklenirken beklenmeyen bir hata oluştu."
      );
  }
}

async function fetchBlogEndpoint<T, M = unknown>(
  path: string,
  query?: Record<string, string | number | undefined | null>,
): Promise<{ data: T; meta?: M }> {
  const controller = new AbortController();
  let timedOut = false;

  const timeoutId = setTimeout(() => {
    timedOut = true;
    controller.abort();
  }, REQUEST_TIMEOUT_MS);

  try {
    const response = await fetch(buildApiUrl(path, query), {
      method: "GET",
      cache: "no-store",
      headers: {
        Accept: "application/json",
      },
      signal: controller.signal,
    });

    const parsed = (await response.json().catch(() => null)) as {
      success?: boolean;
      data?: T;
      meta?: M;
      message?: unknown;
    } | null;

    if (!response.ok) {
      throw new BlogApiError(
        normalizeErrorMessage(response.status, parsed?.message),
        response.status,
      );
    }

    if (parsed && typeof parsed === "object" && "data" in parsed) {
      return {
        data: parsed.data as T,
        meta: parsed.meta,
      };
    }

    return { data: parsed as T };
  } catch (error) {
    if (error instanceof BlogApiError) {
      throw error;
    }
    if (error instanceof DOMException && error.name === "AbortError") {
      throw new BlogApiError(
        timedOut
          ? "Blog servisi yanıt süresi aşıldı. Lütfen biraz sonra tekrar deneyin."
          : "İstek iptal edildi.",
        504,
      );
    }
    throw new BlogApiError(
      "Blog servisine şu anda ulaşılamıyor. API bağlantısını kontrol edip tekrar deneyin.",
      503,
    );
  } finally {
    clearTimeout(timeoutId);
  }
}

function normalizeContentType(value: unknown): BlogContentType {
  if (
    typeof value === "string" &&
    VALID_CONTENT_TYPES.has(value as BlogContentType)
  ) {
    return value as BlogContentType;
  }
  return "BLOG";
}

function normalizeTags(rawTags: unknown): BlogTag[] {
  if (!Array.isArray(rawTags)) {
    return [];
  }
  return rawTags
    .map((item) => {
      if (item && typeof item === "object" && "tag" in item) {
        const nested = (item as { tag?: unknown }).tag;
        if (nested && typeof nested === "object") {
          return nested as BlogTag;
        }
      }
      return item as BlogTag;
    })
    .filter(
      (tag): tag is BlogTag =>
        Boolean(tag) &&
        typeof tag.id === "string" &&
        typeof tag.name === "string" &&
        typeof tag.slug === "string",
    );
}

function normalizeSummary(raw: BlogPostSummary): BlogPostSummary {
  return {
    id: raw.id,
    title: raw.title,
    slug: raw.slug,
    excerpt: raw.excerpt ?? "",
    coverImageUrl: raw.coverImageUrl ?? null,
    contentType: normalizeContentType(raw.contentType),
    readingTimeMinutes:
      typeof raw.readingTimeMinutes === "number" && raw.readingTimeMinutes > 0
        ? raw.readingTimeMinutes
        : 1,
    publishedAt: raw.publishedAt ?? null,
    author: {
      id: raw.author?.id ?? "",
      fullName: raw.author?.fullName ?? "Topluluk Yazarı",
      avatarUrl: raw.author?.avatarUrl ?? null,
      department: raw.author?.department ?? null,
    },
    category: raw.category
      ? {
          id: raw.category.id,
          name: raw.category.name,
          slug: raw.category.slug,
        }
      : null,
    tags: normalizeTags(raw.tags),
  };
}

function normalizeDetail(raw: BlogPostDetail): BlogPostDetail {
  const summary = normalizeSummary(raw);
  return {
    ...summary,
    contentMd: typeof raw.contentMd === "string" ? raw.contentMd : "",
    status: raw.status ?? "PUBLISHED",
    updatedAt: raw.updatedAt ?? summary.publishedAt ?? new Date().toISOString(),
  };
}

function toPublishedTimestamp(value: string | null): number {
  if (!value) return 0;
  const parsed = Date.parse(value);
  return Number.isFinite(parsed) ? parsed : 0;
}

function sortPosts(
  posts: BlogPostSummary[],
  sort: BlogSortOption = "newest",
): BlogPostSummary[] {
  const copy = [...posts];
  switch (sort) {
    case "oldest":
      return copy.sort(
        (a, b) =>
          toPublishedTimestamp(a.publishedAt) -
          toPublishedTimestamp(b.publishedAt),
      );
    case "shortest":
      return copy.sort(
        (a, b) =>
          a.readingTimeMinutes - b.readingTimeMinutes ||
          toPublishedTimestamp(b.publishedAt) -
            toPublishedTimestamp(a.publishedAt),
      );
    case "longest":
      return copy.sort(
        (a, b) =>
          b.readingTimeMinutes - a.readingTimeMinutes ||
          toPublishedTimestamp(b.publishedAt) -
            toPublishedTimestamp(a.publishedAt),
      );
    case "newest":
    default:
      return copy.sort(
        (a, b) =>
          toPublishedTimestamp(b.publishedAt) -
          toPublishedTimestamp(a.publishedAt),
      );
  }
}

function buildEmptyMeta(page: number, limit: number): PaginationMeta {
  return {
    page,
    limit,
    total: 0,
    totalPages: 0,
  };
}

export async function getBlogPosts(
  options: GetBlogPostsOptions = {},
): Promise<BlogPostListResult> {
  const category = options.category?.trim() || undefined;
  const tag = options.tag?.trim() || undefined;
  const contentType = options.contentType
    ? normalizeContentType(options.contentType)
    : undefined;
  const search = options.search?.trim() || undefined;
  const sort: BlogSortOption = options.sort ?? "newest";
  const limit = Math.min(
    MAX_API_LIMIT,
    Math.max(1, options.limit ?? DEFAULT_PAGE_LIMIT),
  );
  const requestedPage = Math.max(1, options.page ?? 1);

  try {
    // Backend #36 sunucu taraflı `sort` parametresini henüz BlogQueryDto'ya eklemedi
    // (ValidationPipe forbidNonWhitelisted: true nedeniyle ?sort=... 400 döner).
    // Varsayılan "newest" doğrudan sunucu sıralamasını (publishedAt desc) kullanır;
    // diğer sıralamalarda filtrelenmiş kayıtlar canlı API'den alınıp istemci/SSR tarafında sıralanır.
    if (sort === "newest") {
      const { data, meta } = await fetchBlogEndpoint<
        BlogPostSummary[],
        PaginationMeta
      >("/blog/posts", {
        category,
        tag,
        contentType,
        search,
        page: requestedPage,
        limit,
      });

      const items = Array.isArray(data) ? data.map(normalizeSummary) : [];
      const total = typeof meta?.total === "number" ? meta.total : items.length;
      const resolvedLimit =
        typeof meta?.limit === "number" && meta.limit > 0 ? meta.limit : limit;
      const totalPages =
        typeof meta?.totalPages === "number"
          ? meta.totalPages
          : total > 0
            ? Math.ceil(total / resolvedLimit)
            : 0;
      const page =
        typeof meta?.page === "number" && meta.page > 0
          ? meta.page
          : requestedPage;

      return {
        data: items,
        meta: {
          page,
          limit: resolvedLimit,
          total,
          totalPages,
        },
        error: null,
      };
    }

    const { data, meta } = await fetchBlogEndpoint<
      BlogPostSummary[],
      PaginationMeta
    >("/blog/posts", {
      category,
      tag,
      contentType,
      search,
      page: 1,
      limit: MAX_API_LIMIT,
    });

    const fetched = Array.isArray(data) ? data.map(normalizeSummary) : [];
    const total = typeof meta?.total === "number" ? meta.total : fetched.length;
    const totalPages = total > 0 ? Math.ceil(total / limit) : 0;
    const safePage =
      totalPages > 0 ? Math.min(requestedPage, totalPages) : 1;
    const start = (safePage - 1) * limit;

    if (total > MAX_API_LIMIT && start >= fetched.length) {
      const fallback = await fetchBlogEndpoint<
        BlogPostSummary[],
        PaginationMeta
      >("/blog/posts", {
        category,
        tag,
        contentType,
        search,
        page: safePage,
        limit,
      });
      const pageItems = Array.isArray(fallback.data)
        ? fallback.data.map(normalizeSummary)
        : [];
      return {
        data: sortPosts(pageItems, sort),
        meta: {
          page: safePage,
          limit,
          total,
          totalPages,
        },
        error: null,
      };
    }

    const sorted = sortPosts(fetched, sort);
    return {
      data: sorted.slice(start, start + limit),
      meta: {
        page: safePage,
        limit,
        total,
        totalPages,
      },
      error: null,
    };
  } catch (error) {
    const message =
      error instanceof BlogApiError
        ? error.message
        : "Blog içerikleri şu anda yüklenemedi. Lütfen biraz sonra tekrar deneyin.";

    return {
      data: [],
      meta: buildEmptyMeta(requestedPage, limit),
      error: message,
    };
  }
}

export const getBlogPostBySlugResult = cache(
  async (slug: string): Promise<BlogPostDetailResult> => {
    const trimmed = slug.trim();
    if (!trimmed) {
      return { status: "not_found" };
    }

    try {
      const { data } = await fetchBlogEndpoint<BlogPostDetail>(
        `/blog/posts/${encodeURIComponent(trimmed)}`,
      );

      if (!data || typeof data !== "object" || !data.id) {
        return { status: "not_found" };
      }

      return {
        status: "ok",
        post: normalizeDetail(data),
      };
    } catch (error) {
      if (error instanceof BlogApiError && error.statusCode === 404) {
        return { status: "not_found" };
      }

      const statusCode =
        error instanceof BlogApiError ? error.statusCode : 503;
      const message =
        error instanceof BlogApiError
          ? error.message
          : "Makale içeriği şu anda sunucudan alınamıyor. Lütfen daha sonra tekrar deneyin.";

      return {
        status: "error",
        message,
        statusCode,
      };
    }
  },
);

export const getBlogPostBySlug = cache(
  async (slug: string): Promise<BlogPostDetail | null> => {
    const result = await getBlogPostBySlugResult(slug);
    return result.status === "ok" ? result.post : null;
  },
);

export async function getBlogCategories(): Promise<BlogCategory[]> {
  try {
    const { data } = await fetchBlogEndpoint<BlogCategory[]>("/blog/categories");
    if (!Array.isArray(data)) {
      return [];
    }
    return [...data]
      .filter(
        (category): category is BlogCategory =>
          Boolean(category) &&
          typeof category.id === "string" &&
          typeof category.name === "string" &&
          typeof category.slug === "string",
      )
      .sort((a, b) => a.name.localeCompare(b.name, "tr"));
  } catch {
    return [];
  }
}

export async function getBlogTags(): Promise<BlogTag[]> {
  try {
    const { data } = await fetchBlogEndpoint<BlogTag[]>("/blog/tags");
    if (!Array.isArray(data)) {
      return [];
    }
    return [...data]
      .filter(
        (tag): tag is BlogTag =>
          Boolean(tag) &&
          typeof tag.id === "string" &&
          typeof tag.name === "string" &&
          typeof tag.slug === "string",
      )
      .sort((a, b) => a.name.localeCompare(b.name, "tr"));
  } catch {
    return [];
  }
}

export async function getRelatedBlogPosts(
  current: Pick<BlogPostDetail, "slug" | "category" | "tags" | "contentType">,
  limit = 3,
): Promise<BlogPostSummary[]> {
  try {
    const { data } = await fetchBlogEndpoint<BlogPostSummary[]>("/blog/posts", {
      page: 1,
      limit: 15,
    });

    if (!Array.isArray(data) || data.length === 0) {
      return [];
    }

    const currentTagSlugs = new Set(current.tags.map((tag) => tag.slug));

    return data
      .map(normalizeSummary)
      .filter((post) => post.slug !== current.slug)
      .map((post) => {
        let score = 0;
        if (current.category && post.category?.slug === current.category.slug) {
          score += 3;
        }
        for (const tag of post.tags) {
          if (currentTagSlugs.has(tag.slug)) {
            score += 2;
          }
        }
        if (post.contentType === current.contentType) {
          score += 1;
        }
        return { post, score };
      })
      .sort(
        (a, b) =>
          b.score - a.score ||
          toPublishedTimestamp(b.post.publishedAt) -
            toPublishedTimestamp(a.post.publishedAt),
      )
      .slice(0, limit)
      .map(({ post }) => post);
  } catch {
    return [];
  }
}

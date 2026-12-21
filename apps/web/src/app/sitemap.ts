import type { MetadataRoute } from "next";
import { getBlogPosts } from "@/lib/api/blog";
import { webEnv } from "@/lib/env";

export const dynamic = "force-dynamic";

interface SitemapEventRecord {
  slug?: string;
  startsAt?: string;
  endsAt?: string | null;
  updatedAt?: string;
}

interface SitemapBlogRecord {
  slug?: string;
  publishedAt?: string | null;
  updatedAt?: string;
}

interface PaginatedApiResponse<T> {
  success?: boolean;
  data?: T[];
  meta?: {
    page?: number;
    limit?: number;
    total?: number;
    totalPages?: number;
  };
}

const REQUEST_TIMEOUT_MS = 4000;
const MAX_SITEMAP_PAGES = 10;

function getInternalApiBaseUrl(): string {
  return (process.env.API_INTERNAL_URL ?? webEnv.apiUrl).replace(/\/+$/, "");
}

function toValidDate(value?: string | null): Date | undefined {
  if (!value) return undefined;
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? undefined : parsed;
}

async function fetchPaginatedApi<T>(endpoint: string): Promise<T[]> {
  const baseUrl = getInternalApiBaseUrl();
  const collected: T[] = [];

  for (let page = 1; page <= MAX_SITEMAP_PAGES; page += 1) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

    try {
      const response = await fetch(
        `${baseUrl}${endpoint}?page=${page}&limit=50`,
        {
          method: "GET",
          cache: "no-store",
          signal: controller.signal,
        },
      );

      if (!response.ok) {
        break;
      }

      const parsed = (await response.json().catch(() => null)) as
        | PaginatedApiResponse<T>
        | T[]
        | null;

      if (Array.isArray(parsed)) {
        collected.push(...parsed);
        break;
      }

      if (parsed && typeof parsed === "object" && Array.isArray(parsed.data)) {
        collected.push(...parsed.data);
        const totalPages = parsed.meta?.totalPages ?? 1;
        if (page >= totalPages || parsed.data.length === 0) {
          break;
        }
      } else {
        break;
      }
    } catch {
      break;
    } finally {
      clearTimeout(timer);
    }
  }

  return collected;
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const siteUrl = webEnv.siteUrl;
  const now = new Date();

  const staticRoutes: MetadataRoute.Sitemap = [
    {
      url: `${siteUrl}/`,
      lastModified: now,
      changeFrequency: "daily",
      priority: 1.0,
    },
    {
      url: `${siteUrl}/hakkimizda`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: `${siteUrl}/etkinlikler`,
      lastModified: now,
      changeFrequency: "daily",
      priority: 0.9,
    },
    {
      url: `${siteUrl}/blog`,
      lastModified: now,
      changeFrequency: "daily",
      priority: 0.9,
    },
    {
      url: `${siteUrl}/duyurular`,
      lastModified: now,
      changeFrequency: "daily",
      priority: 0.8,
    },
    {
      url: `${siteUrl}/basvuru`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.7,
    },
  ];

  const [events, apiBlogPosts, localBlogResult] = await Promise.all([
    fetchPaginatedApi<SitemapEventRecord>("/events"),
    fetchPaginatedApi<SitemapBlogRecord>("/blog/posts"),
    getBlogPosts({ limit: 100 }).catch(() => ({
      data: [],
      meta: { page: 1, limit: 100, total: 0, totalPages: 1 },
    })),
  ]);

  const seenEventSlugs = new Set<string>();
  const eventRoutes: MetadataRoute.Sitemap = [];
  for (const event of events) {
    const slug = event.slug?.trim();
    if (!slug || seenEventSlugs.has(slug)) continue;
    seenEventSlugs.add(slug);

    eventRoutes.push({
      url: `${siteUrl}/etkinlikler/${encodeURIComponent(slug)}`,
      lastModified:
        toValidDate(event.updatedAt) ??
        toValidDate(event.endsAt) ??
        toValidDate(event.startsAt) ??
        now,
      changeFrequency: "weekly",
      priority: 0.8,
    });
  }

  const blogEntriesBySlug = new Map<string, Date | undefined>();

  for (const post of apiBlogPosts) {
    const slug = post.slug?.trim();
    if (!slug) continue;
    blogEntriesBySlug.set(
      slug,
      toValidDate(post.updatedAt) ?? toValidDate(post.publishedAt),
    );
  }

  for (const post of localBlogResult.data) {
    const slug = post.slug?.trim();
    if (!slug || blogEntriesBySlug.has(slug)) continue;
    blogEntriesBySlug.set(slug, toValidDate(post.publishedAt));
  }

  const blogRoutes: MetadataRoute.Sitemap = Array.from(
    blogEntriesBySlug.entries(),
  ).map(([slug, lastModified]) => ({
    url: `${siteUrl}/blog/${encodeURIComponent(slug)}`,
    lastModified: lastModified ?? now,
    changeFrequency: "weekly",
    priority: 0.7,
  }));

  return [...staticRoutes, ...eventRoutes, ...blogRoutes];
}

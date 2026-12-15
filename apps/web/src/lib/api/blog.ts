import { cache } from "react";
import {
  mockBlogCategories,
  mockBlogPosts,
  mockBlogTags,
} from "@/mocks/blog";
import type {
  BlogCategory,
  BlogPostDetail,
  BlogPostListResult,
  BlogPostSummary,
  BlogSortOption,
  BlogTag,
} from "@/types/blog";

export interface GetBlogPostsOptions {
  category?: string;
  tag?: string;
  search?: string;
  sort?: BlogSortOption;
  page?: number;
  limit?: number;
}

const DEFAULT_PAGE_LIMIT = 6;

function toSummary(post: BlogPostDetail): BlogPostSummary {
  return {
    id: post.id,
    title: post.title,
    slug: post.slug,
    excerpt: post.excerpt,
    coverImageUrl: post.coverImageUrl,
    readingTimeMinutes: post.readingTimeMinutes,
    publishedAt: post.publishedAt,
    author: post.author,
    category: post.category,
    tags: post.tags,
  };
}

function sortPosts(
  posts: BlogPostDetail[],
  sort: BlogSortOption = "newest",
): BlogPostDetail[] {
  const copy = [...posts];
  switch (sort) {
    case "oldest":
      return copy.sort(
        (a, b) => Date.parse(a.publishedAt) - Date.parse(b.publishedAt),
      );
    case "shortest":
      return copy.sort(
        (a, b) =>
          a.readingTimeMinutes - b.readingTimeMinutes ||
          Date.parse(b.publishedAt) - Date.parse(a.publishedAt),
      );
    case "longest":
      return copy.sort(
        (a, b) =>
          b.readingTimeMinutes - a.readingTimeMinutes ||
          Date.parse(b.publishedAt) - Date.parse(a.publishedAt),
      );
    case "newest":
    default:
      return copy.sort(
        (a, b) => Date.parse(b.publishedAt) - Date.parse(a.publishedAt),
      );
  }
}

export async function getBlogPosts(
  options: GetBlogPostsOptions = {},
): Promise<BlogPostListResult> {
  const category = options.category?.trim() ?? "";
  const tag = options.tag?.trim() ?? "";
  const query = options.search?.trim().toLocaleLowerCase("tr") ?? "";
  const limit = Math.max(1, options.limit ?? DEFAULT_PAGE_LIMIT);

  const filtered = mockBlogPosts.filter((post) => {
    if (post.status !== "PUBLISHED") {
      return false;
    }
    if (category && post.category?.slug !== category) {
      return false;
    }
    if (tag && !post.tags.some((item) => item.slug === tag)) {
      return false;
    }
    if (!query) {
      return true;
    }

    const searchable = [
      post.title,
      post.excerpt,
      post.author.fullName,
      post.category?.name ?? "",
      ...post.tags.map((item) => item.name),
    ];

    return searchable.some((field) =>
      field.toLocaleLowerCase("tr").includes(query),
    );
  });

  const sorted = sortPosts(filtered, options.sort);
  const total = sorted.length;
  const totalPages = Math.max(1, Math.ceil(total / limit));
  const requestedPage = options.page ?? 1;
  const page = Math.min(Math.max(1, requestedPage), totalPages);
  const start = (page - 1) * limit;
  const paginated = sorted.slice(start, start + limit);

  return {
    data: paginated.map(toSummary),
    meta: {
      page,
      limit,
      total,
      totalPages,
    },
  };
}

export const getBlogPostBySlug = cache(
  async (slug: string): Promise<BlogPostDetail | null> => {
    return (
      mockBlogPosts.find(
        (post) => post.slug === slug && post.status === "PUBLISHED",
      ) ?? null
    );
  },
);

export async function getBlogCategories(): Promise<BlogCategory[]> {
  return [...mockBlogCategories].sort((a, b) =>
    a.name.localeCompare(b.name, "tr"),
  );
}

export async function getBlogTags(): Promise<BlogTag[]> {
  return mockBlogTags;
}

export async function getRelatedBlogPosts(
  slug: string,
  limit = 3,
): Promise<BlogPostSummary[]> {
  const current = await getBlogPostBySlug(slug);
  if (!current) {
    return [];
  }

  const currentTagSlugs = new Set(current.tags.map((tag) => tag.slug));

  const scored = mockBlogPosts
    .filter((post) => post.slug !== slug && post.status === "PUBLISHED")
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
      return { post, score };
    })
    .sort(
      (a, b) =>
        b.score - a.score ||
        Date.parse(b.post.publishedAt) - Date.parse(a.post.publishedAt),
    )
    .slice(0, limit)
    .map(({ post }) => toSummary(post));

  return scored;
}

export function getAllPublishedBlogSlugs(): string[] {
  return mockBlogPosts
    .filter((post) => post.status === "PUBLISHED")
    .map((post) => post.slug);
}

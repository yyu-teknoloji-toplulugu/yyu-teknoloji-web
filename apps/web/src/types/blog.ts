import type { PaginationMeta } from "./event";

export type BlogPostStatus = "DRAFT" | "IN_REVIEW" | "PUBLISHED";

export type BlogContentType = "BLOG" | "TECHNICAL_ARTICLE" | "NEWS";

export type BlogSortOption = "newest" | "oldest" | "shortest" | "longest";

export interface BlogAuthor {
  id: string;
  fullName: string;
  avatarUrl: string | null;
  department?: string | null;
}

export interface BlogCategory {
  id: string;
  name: string;
  slug: string;
  description: string | null;
}

export interface BlogTag {
  id: string;
  name: string;
  slug: string;
}

export interface BlogPostSummary {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  coverImageUrl: string | null;
  contentType: BlogContentType;
  readingTimeMinutes: number;
  publishedAt: string | null;
  author: BlogAuthor;
  category: Pick<BlogCategory, "id" | "name" | "slug"> | null;
  tags: BlogTag[];
}

export interface BlogPostDetail extends BlogPostSummary {
  contentMd: string;
  status: BlogPostStatus;
  updatedAt: string;
}

export interface BlogPostListResult {
  data: BlogPostSummary[];
  meta: PaginationMeta;
  error?: string | null;
}

export type BlogPostDetailResult =
  | { status: "ok"; post: BlogPostDetail }
  | { status: "not_found" }
  | { status: "error"; message: string; statusCode: number };

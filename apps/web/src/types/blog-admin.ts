import type { AdminBlogPostSummary, BlogPostStatus } from "./admin";
import type { PaginationMeta } from "./event";

export interface BlogCategoryOption {
  id: string;
  name: string;
  slug: string;
}

export interface AdminBlogPostDetail extends AdminBlogPostSummary {
  excerpt: string;
  contentMd: string;
  coverImageUrl: string | null;
}

export interface CreateAdminBlogPostInput {
  title: string;
  excerpt: string;
  contentMd: string;
  coverImageUrl?: string | null;
  categoryId?: string | null;
  status?: BlogPostStatus;
}

export interface UpdateAdminBlogPostInput {
  title?: string;
  excerpt?: string;
  contentMd?: string;
  coverImageUrl?: string | null;
  categoryId?: string | null;
  status?: BlogPostStatus;
}

export type BlogSortOption =
  | "updated_desc"
  | "newest"
  | "oldest"
  | "title_asc";

export interface AdminBlogListParams {
  page?: number;
  limit?: number;
  search?: string;
  status?: BlogPostStatus | "ALL";
  categoryId?: string | "ALL";
  sort?: BlogSortOption;
}

export interface AdminBlogListResult {
  items: AdminBlogPostDetail[];
  meta: PaginationMeta;
  stats: {
    total: number;
    draft: number;
    inReview: number;
    published: number;
  } | null;
  isMockData: boolean;
  clientFilteredNotice: boolean;
}

import type { BlogContentType, BlogSortOption } from "@/types/blog";

export interface BlogFilterState {
  q?: string;
  category?: string;
  tag?: string;
  contentType?: BlogContentType;
  sort?: BlogSortOption;
  page?: number;
}

export const BLOG_CONTENT_TYPE_LABELS: Record<BlogContentType, string> = {
  BLOG: "Blog",
  TECHNICAL_ARTICLE: "Teknik Makale",
  NEWS: "Haber",
};

export const BLOG_CONTENT_TYPE_OPTIONS: Array<{
  value: BlogContentType | "";
  label: string;
}> = [
  { value: "", label: "Tümü" },
  { value: "BLOG", label: "Blog" },
  { value: "TECHNICAL_ARTICLE", label: "Teknik Makale" },
  { value: "NEWS", label: "Haber" },
];

const VALID_SORTS = new Set<BlogSortOption>([
  "newest",
  "oldest",
  "shortest",
  "longest",
]);

const VALID_CONTENT_TYPES = new Set<BlogContentType>([
  "BLOG",
  "TECHNICAL_ARTICLE",
  "NEWS",
]);

export function parseBlogSort(value?: string): BlogSortOption {
  if (value && VALID_SORTS.has(value as BlogSortOption)) {
    return value as BlogSortOption;
  }
  return "newest";
}

export function parseBlogContentType(
  value?: string,
): BlogContentType | undefined {
  if (!value) {
    return undefined;
  }
  const normalized = value.trim().toUpperCase();
  if (VALID_CONTENT_TYPES.has(normalized as BlogContentType)) {
    return normalized as BlogContentType;
  }
  return undefined;
}

export function getBlogContentTypeLabel(type: BlogContentType): string {
  return BLOG_CONTENT_TYPE_LABELS[type] ?? "Blog";
}

export function buildBlogHref(state: BlogFilterState): string {
  const params = new URLSearchParams();

  if (state.q?.trim()) {
    params.set("q", state.q.trim());
  }
  if (state.contentType) {
    params.set("contentType", state.contentType);
  }
  if (state.category?.trim()) {
    params.set("category", state.category.trim());
  }
  if (state.tag?.trim()) {
    params.set("tag", state.tag.trim());
  }
  if (state.sort && state.sort !== "newest") {
    params.set("sort", state.sort);
  }
  if (state.page && state.page > 1) {
    params.set("page", String(state.page));
  }

  const queryString = params.toString();
  return queryString ? `/blog?${queryString}` : "/blog";
}

import type { BlogSortOption } from "@/types/blog";

export interface BlogFilterState {
  q?: string;
  category?: string;
  tag?: string;
  sort?: BlogSortOption;
  page?: number;
}

const VALID_SORTS = new Set<BlogSortOption>([
  "newest",
  "oldest",
  "shortest",
  "longest",
]);

export function parseBlogSort(value?: string): BlogSortOption {
  if (value && VALID_SORTS.has(value as BlogSortOption)) {
    return value as BlogSortOption;
  }
  return "newest";
}

export function buildBlogHref(state: BlogFilterState): string {
  const params = new URLSearchParams();

  if (state.q?.trim()) {
    params.set("q", state.q.trim());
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

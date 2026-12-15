import { hasPermission } from "@/lib/admin/permissions";
import { IS_DEMO_AUTH_ENABLED } from "@/lib/api/auth";
import { apiRequest } from "@/lib/api/client";
import {
  mockAdminBlogDetails,
  mockBlogCategories,
} from "@/mocks/blog-admin";
import type { BlogPostStatus, UserRole } from "@/types/admin";
import type {
  AdminBlogListParams,
  AdminBlogListResult,
  AdminBlogPostDetail,
  BlogCategoryOption,
  CreateAdminBlogPostInput,
  UpdateAdminBlogPostInput,
} from "@/types/blog-admin";

const DEMO_BLOG_SESSION_KEY = "yyu-admin-demo-blog-posts-v1";

function readDemoBlogStore(): AdminBlogPostDetail[] {
  if (!IS_DEMO_AUTH_ENABLED) return [];
  try {
    const raw = window.sessionStorage.getItem(DEMO_BLOG_SESSION_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as AdminBlogPostDetail[];
      if (Array.isArray(parsed)) {
        return parsed;
      }
    }
  } catch {
    // sessionStorage kullanılamazsa başlangıç verisi döndürülür
  }
  return mockAdminBlogDetails.map((item) => ({ ...item }));
}

function writeDemoBlogStore(items: AdminBlogPostDetail[]): void {
  if (!IS_DEMO_AUTH_ENABLED) return;
  try {
    window.sessionStorage.setItem(DEMO_BLOG_SESSION_KEY, JSON.stringify(items));
  } catch {
    // sessionStorage yazılamazsa sessizce devam et
  }
}

export function clearDemoBlogStore(): void {
  if (typeof window === "undefined") return;
  try {
    window.sessionStorage.removeItem(DEMO_BLOG_SESSION_KEY);
  } catch {
    // yoksay
  }
}

export function slugifyTrPreview(input: string): string {
  const map: Record<string, string> = {
    ç: "c",
    Ç: "c",
    ğ: "g",
    Ğ: "g",
    ı: "i",
    I: "i",
    İ: "i",
    ö: "o",
    Ö: "o",
    ş: "s",
    Ş: "s",
    ü: "u",
    Ü: "u",
    â: "a",
    Â: "a",
  };

  return input
    .split("")
    .map((ch) => map[ch] ?? ch)
    .join("")
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

export function calculateBlogReadingStats(markdown: string): {
  wordCount: number;
  charCount: number;
  readingTimeMinutes: number;
} {
  const charCount = markdown.length;
  const plainText = markdown
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/`([^`]+)`/g, "$1")
    .replace(/!\[([^\]]*)\]\([^)]+\)/g, "$1")
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/^#{1,6}\s+/gm, "")
    .replace(/^>\s+/gm, "")
    .replace(/[*_~>-]/g, " ")
    .trim();

  const words = plainText ? plainText.split(/\s+/).filter(Boolean) : [];
  const wordCount = words.length;
  const readingTimeMinutes =
    wordCount === 0 ? 0 : Math.max(1, Math.ceil(wordCount / 210));

  return { wordCount, charCount, readingTimeMinutes };
}

export function validateBlogInput(
  input: CreateAdminBlogPostInput | UpdateAdminBlogPostInput,
  isCreate: boolean,
): string | null {
  if (isCreate || input.title !== undefined) {
    const title = (input.title ?? "").trim();
    if (title.length < 5 || title.length > 160) {
      return "Yazı başlığı 5 ile 160 karakter arasında olmalıdır.";
    }
  }

  if (isCreate || input.excerpt !== undefined) {
    const excerpt = (input.excerpt ?? "").trim();
    if (excerpt.length < 10 || excerpt.length > 400) {
      return "Kısa özet 10 ile 400 karakter arasında olmalıdır.";
    }
  }

  if (isCreate || input.contentMd !== undefined) {
    const content = (input.contentMd ?? "").trim();
    if (content.length < 20) {
      return "Markdown içerik en az 20 karakter olmalıdır.";
    }
  }

  if (input.coverImageUrl) {
    try {
      const url = new URL(input.coverImageUrl);
      if (url.protocol !== "http:" && url.protocol !== "https:") {
        return "Kapak görseli URL'si yalnızca http veya https protokolünü kullanabilir.";
      }
    } catch {
      return "Geçerli bir kapak görseli URL'si girin.";
    }
  }

  return null;
}

export function getDemoBlogSnapshotForDashboard(
  role: UserRole,
  userId: string,
): AdminBlogPostDetail[] {
  if (!IS_DEMO_AUTH_ENABLED || !hasPermission(role, "blog:view")) {
    return [];
  }
  const all = readDemoBlogStore();
  return role === "EDITOR"
    ? all.filter((post) => post.author.id === userId)
    : all;
}

export async function listAdminBlogCategories(
  isDemo: boolean,
): Promise<BlogCategoryOption[]> {
  if (isDemo && IS_DEMO_AUTH_ENABLED) {
    return mockBlogCategories;
  }

  try {
    const { data } = await apiRequest<BlogCategoryOption[]>("/blog/categories");
    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
}

export async function listAdminBlogPosts(options: {
  role: UserRole;
  userId: string;
  isDemo: boolean;
  accessToken?: string | null;
  params?: AdminBlogListParams;
  signal?: AbortSignal;
}): Promise<AdminBlogListResult> {
  const { role, userId, isDemo, accessToken, params = {}, signal } = options;

  if (!hasPermission(role, "blog:view")) {
    throw new Error("Bu alanı görüntüleme yetkiniz bulunmuyor.");
  }

  const page = params.page ?? 1;
  const limit = params.limit ?? 10;
  const search = params.search?.trim().toLocaleLowerCase("tr") ?? "";
  const statusFilter = params.status ?? "ALL";
  const categoryFilter = params.categoryId ?? "ALL";
  const sort = params.sort ?? "updated_desc";

  if (isDemo && IS_DEMO_AUTH_ENABLED) {
    if (signal?.aborted) {
      throw new DOMException("Aborted", "AbortError");
    }

    const all = readDemoBlogStore();
    const scoped =
      role === "EDITOR"
        ? all.filter((post) => post.author.id === userId)
        : all;

    const stats = {
      total: scoped.length,
      draft: scoped.filter((p) => p.status === "DRAFT").length,
      inReview: scoped.filter((p) => p.status === "IN_REVIEW").length,
      published: scoped.filter((p) => p.status === "PUBLISHED").length,
    };

    let filtered = scoped.filter((post) => {
      if (statusFilter !== "ALL" && post.status !== statusFilter) {
        return false;
      }
      if (categoryFilter !== "ALL" && post.category?.id !== categoryFilter) {
        return false;
      }
      if (search) {
        const matches =
          post.title.toLocaleLowerCase("tr").includes(search) ||
          post.excerpt.toLocaleLowerCase("tr").includes(search) ||
          post.contentMd.toLocaleLowerCase("tr").includes(search);
        if (!matches) return false;
      }
      return true;
    });

    filtered = filtered.slice().sort((a, b) => {
      if (sort === "title_asc") {
        return a.title.localeCompare(b.title, "tr");
      }
      if (sort === "oldest") {
        return (
          new Date(a.updatedAt).getTime() - new Date(b.updatedAt).getTime()
        );
      }
      if (sort === "newest") {
        const aTime = new Date(a.publishedAt ?? a.updatedAt).getTime();
        const bTime = new Date(b.publishedAt ?? b.updatedAt).getTime();
        return bTime - aTime;
      }
      return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime();
    });

    const total = filtered.length;
    const totalPages = Math.max(1, Math.ceil(total / limit));
    const safePage = Math.min(page, totalPages);
    const start = (safePage - 1) * limit;

    return {
      items: filtered.slice(start, start + limit),
      meta: {
        page: safePage,
        limit,
        total,
        totalPages,
      },
      stats,
      isMockData: true,
      clientFilteredNotice: false,
    };
  }

  if (!isDemo && !IS_DEMO_AUTH_ENABLED) {
    const { data: rawData, meta } = await apiRequest<
      AdminBlogPostDetail[],
      { page: number; limit: number; total: number; totalPages: number }
    >("/admin/blog/posts", {
      accessToken,
      query: {
        page,
        limit,
        search: params.search?.trim() || undefined,
      },
      signal,
    });

    const rawItems: AdminBlogPostDetail[] = (rawData ?? []).map((item) => ({
      ...item,
      excerpt: item.excerpt ?? "",
      contentMd: item.contentMd ?? "",
      coverImageUrl: item.coverImageUrl ?? null,
    }));

    const clientFilteredNotice =
      statusFilter !== "ALL" ||
      categoryFilter !== "ALL" ||
      sort !== "updated_desc";

    const filteredItems = rawItems.filter((post) => {
      if (statusFilter !== "ALL" && post.status !== statusFilter) return false;
      if (categoryFilter !== "ALL" && post.category?.id !== categoryFilter) {
        return false;
      }
      return true;
    });

    return {
      items: filteredItems,
      meta: meta ?? {
        page,
        limit,
        total: filteredItems.length,
        totalPages: 1,
      },
      stats: null,
      isMockData: false,
      clientFilteredNotice,
    };
  }

  throw new Error("Canlı API yapılandırması bulunamadı.");
}

export async function getAdminBlogPostById(options: {
  id: string;
  role: UserRole;
  userId: string;
  isDemo: boolean;
}): Promise<AdminBlogPostDetail> {
  const { id, role, userId, isDemo } = options;

  if (!hasPermission(role, "blog:view")) {
    throw new Error("Bu yazıyı görüntüleme yetkiniz bulunmuyor.");
  }

  if (isDemo && IS_DEMO_AUTH_ENABLED) {
    const found = readDemoBlogStore().find((post) => post.id === id);
    if (!found) {
      throw new Error("İstenen blog yazısı bulunamadı.");
    }
    if (role === "EDITOR" && found.author.id !== userId) {
      throw new Error("Yalnızca kendi blog yazılarınıza erişebilirsiniz.");
    }
    return found;
  }

  throw new Error(
    "Backend sözleşmesinde tekil admin yazı getirme uç noktası (GET /admin/blog/posts/:id) henüz bulunmadığı için bu içerik canlı ortamda açılamıyor.",
  );
}

export async function createAdminBlogPost(options: {
  role: UserRole;
  userId: string;
  fullName: string;
  isDemo: boolean;
  accessToken?: string | null;
  input: CreateAdminBlogPostInput;
}): Promise<AdminBlogPostDetail> {
  const { role, userId, fullName, isDemo, accessToken, input } = options;

  if (!hasPermission(role, "blog:create")) {
    throw new Error("Yeni blog yazısı oluşturma yetkiniz bulunmuyor.");
  }

  const requestedStatus: BlogPostStatus = input.status ?? "DRAFT";
  if (
    requestedStatus === "PUBLISHED" &&
    !hasPermission(role, "blog:publish")
  ) {
    throw new Error(
      "Editör rolü yazıyı doğrudan yayınlayamaz; incelemeye gönderebilir.",
    );
  }

  const validationError = validateBlogInput(input, true);
  if (validationError) {
    throw new Error(validationError);
  }

  if (isDemo && IS_DEMO_AUTH_ENABLED) {
    const nowIso = new Date().toISOString();
    const stats = calculateBlogReadingStats(input.contentMd);
    const category =
      mockBlogCategories.find((cat) => cat.id === input.categoryId) ?? null;

    const created: AdminBlogPostDetail = {
      id: `post-demo-${Date.now()}`,
      title: input.title.trim(),
      slug: `${slugifyTrPreview(input.title)}-${Date.now().toString(36)}`,
      excerpt: input.excerpt.trim(),
      contentMd: input.contentMd,
      coverImageUrl: input.coverImageUrl?.trim() || null,
      status: requestedStatus,
      readingTimeMinutes: Math.max(1, stats.readingTimeMinutes),
      publishedAt: requestedStatus === "PUBLISHED" ? nowIso : null,
      updatedAt: nowIso,
      author: { id: userId, fullName },
      category: category ? { id: category.id, name: category.name } : null,
    };

    const store = readDemoBlogStore();
    writeDemoBlogStore([created, ...store]);
    return created;
  }

  const { data } = await apiRequest<AdminBlogPostDetail>("/admin/blog/posts", {
    method: "POST",
    accessToken,
    body: {
      title: input.title.trim(),
      excerpt: input.excerpt.trim(),
      contentMd: input.contentMd,
      ...(input.coverImageUrl?.trim()
        ? { coverImageUrl: input.coverImageUrl.trim() }
        : {}),
      ...(input.categoryId ? { categoryId: input.categoryId } : {}),
      status: requestedStatus,
    },
  });

  return data;
}

export async function updateAdminBlogPost(options: {
  id: string;
  role: UserRole;
  userId: string;
  isDemo: boolean;
  accessToken?: string | null;
  input: UpdateAdminBlogPostInput;
}): Promise<AdminBlogPostDetail> {
  const { id, role, userId, isDemo, accessToken, input } = options;

  if (!hasPermission(role, "blog:edit")) {
    throw new Error("Blog yazısı düzenleme yetkiniz bulunmuyor.");
  }

  if (
    input.status === "PUBLISHED" &&
    !hasPermission(role, "blog:publish")
  ) {
    throw new Error("Editör rolü yazıyı yayınlayamaz.");
  }

  const validationError = validateBlogInput(input, false);
  if (validationError) {
    throw new Error(validationError);
  }

  if (isDemo && IS_DEMO_AUTH_ENABLED) {
    const store = readDemoBlogStore();
    const index = store.findIndex((item) => item.id === id);
    if (index === -1) {
      throw new Error("Güncellenecek blog yazısı bulunamadı.");
    }

    const existing = store[index];
    if (role === "EDITOR" && existing.author.id !== userId) {
      throw new Error("Yalnızca kendi blog yazılarınızı düzenleyebilirsiniz.");
    }

    const nextContent = input.contentMd ?? existing.contentMd;
    const stats = calculateBlogReadingStats(nextContent);
    const nextStatus = input.status ?? existing.status;
    const nextCategory =
      input.categoryId === undefined
        ? existing.category
        : input.categoryId === null
          ? null
          : mockBlogCategories.find((c) => c.id === input.categoryId) ?? null;

    const updated: AdminBlogPostDetail = {
      ...existing,
      title: input.title !== undefined ? input.title.trim() : existing.title,
      excerpt:
        input.excerpt !== undefined ? input.excerpt.trim() : existing.excerpt,
      contentMd: nextContent,
      coverImageUrl:
        input.coverImageUrl !== undefined
          ? input.coverImageUrl?.trim() || null
          : existing.coverImageUrl,
      category: nextCategory
        ? { id: nextCategory.id, name: nextCategory.name }
        : null,
      status: nextStatus,
      readingTimeMinutes: Math.max(1, stats.readingTimeMinutes),
      publishedAt:
        nextStatus === "PUBLISHED"
          ? existing.publishedAt ?? new Date().toISOString()
          : existing.publishedAt,
      updatedAt: new Date().toISOString(),
    };

    const nextStore = store.slice();
    nextStore[index] = updated;
    writeDemoBlogStore(nextStore);
    return updated;
  }

  const { data } = await apiRequest<AdminBlogPostDetail>(
    `/admin/blog/posts/${id}`,
    {
      method: "PATCH",
      accessToken,
      body: {
        ...(input.title !== undefined ? { title: input.title.trim() } : {}),
        ...(input.excerpt !== undefined
          ? { excerpt: input.excerpt.trim() }
          : {}),
        ...(input.contentMd !== undefined
          ? { contentMd: input.contentMd }
          : {}),
        ...(input.coverImageUrl !== undefined && input.coverImageUrl
          ? { coverImageUrl: input.coverImageUrl.trim() }
          : {}),
        ...(input.categoryId ? { categoryId: input.categoryId } : {}),
        ...(input.status !== undefined ? { status: input.status } : {}),
      },
    },
  );

  return data;
}

export async function deleteAdminBlogPost(options: {
  id: string;
  role: UserRole;
  isDemo: boolean;
  accessToken?: string | null;
}): Promise<void> {
  const { id, role, isDemo, accessToken } = options;

  if (!hasPermission(role, "blog:delete")) {
    throw new Error("Blog yazısı silme yetkiniz bulunmuyor.");
  }

  if (isDemo && IS_DEMO_AUTH_ENABLED) {
    const store = readDemoBlogStore();
    const exists = store.some((item) => item.id === id);
    if (!exists) {
      throw new Error("Silinecek blog yazısı bulunamadı.");
    }
    writeDemoBlogStore(store.filter((item) => item.id !== id));
    return;
  }

  await apiRequest<{ deleted: boolean }>(`/admin/blog/posts/${id}`, {
    method: "DELETE",
    accessToken,
  });
}

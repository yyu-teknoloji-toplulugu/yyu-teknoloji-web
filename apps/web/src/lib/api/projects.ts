import { cache } from "react";
import { webEnv } from "@/lib/env";
import type { PaginationMeta } from "@/types/event";
import type {
  ProjectCommittee,
  ProjectContributor,
  ProjectDetail,
  ProjectDetailResult,
  ProjectListResult,
  ProjectStatus,
  ProjectSummary,
} from "@/types/project";

export interface GetProjectsOptions {
  committee?: string;
  search?: string;
  page?: number;
  limit?: number;
}

const DEFAULT_PAGE_LIMIT = 12;

function getBaseApiUrl(): string {
  if (typeof window === "undefined") {
    return (process.env.API_INTERNAL_URL ?? webEnv.apiUrl).replace(/\/$/, "");
  }
  return webEnv.apiUrl.replace(/\/$/, "");
}

export function sanitizeExternalUrl(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  if (!trimmed) return null;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === "https:" || parsed.protocol === "http:") {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
}

export function sanitizeMediaUrl(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  if (!trimmed) return null;
  if (trimmed.startsWith("/") && !trimmed.startsWith("//")) {
    return trimmed;
  }
  return sanitizeExternalUrl(trimmed);
}

function asString(value: unknown): string | null {
  return typeof value === "string" && value.trim().length > 0
    ? value.trim()
    : null;
}

function normalizeStatus(value: unknown): ProjectStatus {
  const raw = typeof value === "string" ? value.trim().toUpperCase() : "";
  switch (raw) {
    case "ACTIVE":
    case "PUBLISHED":
    case "LIVE":
      return "ACTIVE";
    case "IN_PROGRESS":
    case "ONGOING":
    case "DEVELOPMENT":
      return "IN_PROGRESS";
    case "COMPLETED":
    case "DONE":
      return "COMPLETED";
    case "ARCHIVED":
      return "ARCHIVED";
    case "DRAFT":
      return "DRAFT";
    default:
      return "ACTIVE";
  }
}

function normalizeCommittee(value: unknown): ProjectCommittee | null {
  if (!value || typeof value !== "object") return null;
  const record = value as Record<string, unknown>;
  const id = asString(record.id);
  const name = asString(record.name);
  const slug = asString(record.slug);
  if (!id || !name || !slug) return null;
  return { id, name, slug };
}

function normalizeTechStack(record: Record<string, unknown>): string[] {
  const source =
    record.techStack ?? record.technologies ?? record.tags ?? record.stack;

  if (Array.isArray(source)) {
    return source
      .map((item) => {
        if (typeof item === "string") return item.trim();
        if (item && typeof item === "object" && "name" in item) {
          return asString((item as Record<string, unknown>).name) ?? "";
        }
        return "";
      })
      .filter(Boolean);
  }

  if (typeof source === "string") {
    return source
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean);
  }

  return [];
}

function normalizeContributors(
  record: Record<string, unknown>,
): ProjectContributor[] {
  const source =
    record.contributors ?? record.members ?? record.teamMembers ?? record.team;
  if (!Array.isArray(source)) return [];

  const result: ProjectContributor[] = [];
  for (let index = 0; index < source.length; index += 1) {
    const raw = source[index];
    if (!raw || typeof raw !== "object") continue;
    const item = raw as Record<string, unknown>;
    const nestedUser =
      item.user && typeof item.user === "object"
        ? (item.user as Record<string, unknown>)
        : null;

    const fullName =
      asString(item.fullName) ??
      asString(item.name) ??
      asString(nestedUser?.fullName) ??
      asString(nestedUser?.name);
    if (!fullName) continue;

    result.push({
      id:
        asString(item.id) ??
        asString(nestedUser?.id) ??
        `contributor-${index}`,
      fullName,
      roleTitle:
        asString(item.roleTitle) ??
        asString(item.role) ??
        asString(item.title),
      avatarUrl: sanitizeMediaUrl(item.avatarUrl ?? nestedUser?.avatarUrl),
      githubUrl: sanitizeExternalUrl(item.githubUrl ?? nestedUser?.githubUrl),
    });
  }

  return result;
}

function normalizeProjectSummary(raw: unknown): ProjectSummary | null {
  if (!raw || typeof raw !== "object") return null;
  const record = raw as Record<string, unknown>;
  const id = asString(record.id);
  const slug = asString(record.slug);
  const title = asString(record.title) ?? asString(record.name);
  if (!id || !slug || !title) return null;

  const summary =
    asString(record.summary) ??
    asString(record.shortDescription) ??
    asString(record.excerpt) ??
    asString(record.description) ??
    "";

  const nowIso = new Date().toISOString();

  return {
    id,
    slug,
    title,
    summary,
    coverImageUrl: sanitizeMediaUrl(
      record.coverImageUrl ?? record.thumbnailUrl ?? record.imageUrl,
    ),
    status: normalizeStatus(record.status),
    committee: normalizeCommittee(record.committee),
    githubUrl: sanitizeExternalUrl(
      record.githubUrl ?? record.repositoryUrl ?? record.repoUrl,
    ),
    demoUrl: sanitizeExternalUrl(
      record.demoUrl ?? record.liveUrl ?? record.liveDemoUrl ?? record.websiteUrl,
    ),
    techStack: normalizeTechStack(record),
    featured: Boolean(record.featured ?? record.isFeatured),
    publishedAt: asString(record.publishedAt),
    createdAt: asString(record.createdAt) ?? nowIso,
    updatedAt: asString(record.updatedAt) ?? asString(record.createdAt) ?? nowIso,
  };
}

function normalizeProjectDetail(raw: unknown): ProjectDetail | null {
  const summary = normalizeProjectSummary(raw);
  if (!summary || !raw || typeof raw !== "object") return null;
  const record = raw as Record<string, unknown>;

  const description =
    asString(record.description) ??
    asString(record.summary) ??
    summary.summary;
  const contentMd =
    asString(record.contentMd) ??
    asString(record.markdown) ??
    asString(record.readmeMd) ??
    null;

  const rawGallery =
    record.galleryImages ?? record.gallery ?? record.images ?? record.screenshots;
  const galleryImages = Array.isArray(rawGallery)
    ? rawGallery
        .map((entry) => {
          if (typeof entry === "string") return sanitizeMediaUrl(entry);
          if (entry && typeof entry === "object") {
            const obj = entry as Record<string, unknown>;
            return sanitizeMediaUrl(obj.url ?? obj.imageUrl ?? obj.mediaUrl);
          }
          return null;
        })
        .filter((url): url is string => Boolean(url))
    : [];

  return {
    ...summary,
    description,
    contentMd,
    galleryImages,
    contributors: normalizeContributors(record),
  };
}

function resolveProjectApiError(statusCode: number, message?: unknown): string {
  const serverMessage =
    typeof message === "string" && message.trim().length > 0
      ? message.trim()
      : null;

  if (statusCode === 404) {
    return (
      serverMessage ??
      "Projeler servisi henüz sunucuda aktif değil veya istenen kaynak bulunamadı."
    );
  }
  if (statusCode >= 500) {
    return "Sunucu tarafında bir hata oluştu. Lütfen daha sonra tekrar deneyin.";
  }
  return serverMessage ?? "Projeler yüklenirken bir hata oluştu.";
}

export async function getProjects(
  options: GetProjectsOptions = {},
): Promise<ProjectListResult> {
  const limit = Math.min(Math.max(1, options.limit ?? DEFAULT_PAGE_LIMIT), 50);
  const page = Math.max(1, options.page ?? 1);

  const fallbackMeta: PaginationMeta = {
    page,
    limit,
    total: 0,
    totalPages: 1,
  };

  const params = new URLSearchParams();
  if (options.committee?.trim()) {
    params.set("committee", options.committee.trim());
  }
  if (options.search?.trim()) {
    params.set("search", options.search.trim());
  }
  params.set("page", String(page));
  params.set("limit", String(limit));

  const qs = params.toString();

  try {
    const response = await fetch(`${getBaseApiUrl()}/projects?${qs}`, {
      method: "GET",
      cache: "no-store",
    });

    const parsed = (await response.json().catch(() => null)) as
      | {
          success?: boolean;
          data?: unknown;
          meta?: Partial<PaginationMeta>;
          message?: unknown;
        }
      | unknown[]
      | null;

    if (!response.ok) {
      const message =
        parsed && !Array.isArray(parsed) && typeof parsed === "object"
          ? parsed.message
          : undefined;
      return {
        data: [],
        meta: fallbackMeta,
        error: resolveProjectApiError(response.status, message),
        statusCode: response.status,
      };
    }

    const rawItems = Array.isArray(parsed)
      ? parsed
      : parsed && typeof parsed === "object" && Array.isArray(parsed.data)
        ? parsed.data
        : [];

    const items = rawItems
      .map(normalizeProjectSummary)
      .filter((item): item is ProjectSummary => item !== null);

    const rawMeta =
      parsed && !Array.isArray(parsed) && typeof parsed === "object"
        ? parsed.meta
        : undefined;

    const total =
      typeof rawMeta?.total === "number" ? rawMeta.total : items.length;
    const resolvedLimit =
      typeof rawMeta?.limit === "number" && rawMeta.limit > 0
        ? rawMeta.limit
        : limit;
    const resolvedPage =
      typeof rawMeta?.page === "number" && rawMeta.page > 0
        ? rawMeta.page
        : page;
    const totalPages =
      typeof rawMeta?.totalPages === "number" && rawMeta.totalPages > 0
        ? rawMeta.totalPages
        : Math.max(1, Math.ceil(total / resolvedLimit));

    return {
      data: items,
      meta: {
        page: resolvedPage,
        limit: resolvedLimit,
        total,
        totalPages,
      },
      error: null,
      statusCode: response.status,
    };
  } catch {
    return {
      data: [],
      meta: fallbackMeta,
      error:
        "Projeler servisine şu anda ulaşılamıyor. API bağlantınızı kontrol edip tekrar deneyin.",
      statusCode: 503,
    };
  }
}

export const getProjectBySlug = cache(
  async (slug: string): Promise<ProjectDetailResult> => {
    const trimmed = slug.trim();
    if (!trimmed) {
      return {
        data: null,
        notFound: true,
        error: null,
        statusCode: 404,
      };
    }

    try {
      const response = await fetch(
        `${getBaseApiUrl()}/projects/${encodeURIComponent(trimmed)}`,
        {
          method: "GET",
          cache: "no-store",
        },
      );

      const parsed = (await response.json().catch(() => null)) as
        | { success?: boolean; data?: unknown; message?: unknown }
        | null;

      if (response.status === 404) {
        return {
          data: null,
          notFound: true,
          error: null,
          statusCode: 404,
        };
      }

      if (!response.ok) {
        return {
          data: null,
          notFound: false,
          error: resolveProjectApiError(response.status, parsed?.message),
          statusCode: response.status,
        };
      }

      const rawProject =
        parsed && typeof parsed === "object" && "data" in parsed
          ? parsed.data
          : parsed;

      const project = normalizeProjectDetail(rawProject);
      if (!project) {
        return {
          data: null,
          notFound: false,
          error: "Proje verisi beklenmeyen biçimde döndü.",
          statusCode: 502,
        };
      }

      return {
        data: project,
        notFound: false,
        error: null,
        statusCode: response.status,
      };
    } catch {
      return {
        data: null,
        notFound: false,
        error:
          "Proje detayları şu anda yüklenemiyor. Lütfen bağlantınızı kontrol edip tekrar deneyin.",
        statusCode: 503,
      };
    }
  },
);

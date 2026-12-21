import type { PaginationMeta } from "@/types/event";

export type ProjectStatus =
  | "ACTIVE"
  | "IN_PROGRESS"
  | "COMPLETED"
  | "ARCHIVED"
  | "DRAFT";

export interface ProjectCommittee {
  id: string;
  name: string;
  slug: string;
}

export interface ProjectContributor {
  id: string;
  fullName: string;
  roleTitle: string | null;
  avatarUrl: string | null;
  githubUrl: string | null;
}

export interface ProjectSummary {
  id: string;
  slug: string;
  title: string;
  summary: string;
  coverImageUrl: string | null;
  status: ProjectStatus;
  committee: ProjectCommittee | null;
  githubUrl: string | null;
  demoUrl: string | null;
  techStack: string[];
  featured: boolean;
  publishedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface ProjectDetail extends ProjectSummary {
  description: string;
  contentMd: string | null;
  galleryImages: string[];
  contributors: ProjectContributor[];
}

export interface ProjectListResult {
  data: ProjectSummary[];
  meta: PaginationMeta;
  error: string | null;
  statusCode: number | null;
}

export interface ProjectDetailResult {
  data: ProjectDetail | null;
  notFound: boolean;
  error: string | null;
  statusCode: number | null;
}

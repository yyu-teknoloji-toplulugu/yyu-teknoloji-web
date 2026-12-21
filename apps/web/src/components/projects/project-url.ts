export interface ProjectsHrefOptions {
  committee?: string;
  q?: string;
  page?: number;
}

export function buildProjectsHref(options: ProjectsHrefOptions = {}): string {
  const params = new URLSearchParams();
  const committee = options.committee?.trim();
  const q = options.q?.trim();

  if (committee) {
    params.set("committee", committee);
  }
  if (q) {
    params.set("q", q);
  }
  if (options.page && options.page > 1) {
    params.set("page", String(options.page));
  }

  const qs = params.toString();
  return qs ? `/projeler?${qs}` : "/projeler";
}

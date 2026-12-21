import type { ProjectStatus } from "@/types/project";

interface ProjectStatusBadgeProps {
  status: ProjectStatus;
}

const STATUS_META: Record<
  ProjectStatus,
  { label: string; classes: string; dotClass: string }
> = {
  ACTIVE: {
    label: "Aktif",
    classes:
      "border-emerald-500/40 bg-emerald-500/15 text-emerald-300",
    dotClass: "bg-emerald-400",
  },
  IN_PROGRESS: {
    label: "Geliştiriliyor",
    classes:
      "border-[var(--accent-cyan)]/40 bg-[var(--accent-cyan)]/15 text-[var(--accent-cyan)]",
    dotClass: "bg-[var(--accent-cyan)]",
  },
  COMPLETED: {
    label: "Tamamlandı",
    classes:
      "border-[var(--accent-primary)]/40 bg-[var(--accent-primary)]/15 text-sky-200",
    dotClass: "bg-[var(--accent-primary)]",
  },
  ARCHIVED: {
    label: "Arşivlendi",
    classes:
      "border-[var(--border-subtle)] bg-[var(--bg-secondary)]/85 text-[var(--text-muted)]",
    dotClass: "bg-[var(--text-muted)]",
  },
  DRAFT: {
    label: "Taslak",
    classes: "border-amber-500/40 bg-amber-500/15 text-amber-200",
    dotClass: "bg-amber-400",
  },
};

export function ProjectStatusBadge({ status }: ProjectStatusBadgeProps) {
  const meta = STATUS_META[status] ?? STATUS_META.ACTIVE;

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-semibold tracking-wide ${meta.classes}`}
    >
      <span
        aria-hidden="true"
        className={`h-1.5 w-1.5 rounded-full ${meta.dotClass}`}
      />
      {meta.label}
    </span>
  );
}

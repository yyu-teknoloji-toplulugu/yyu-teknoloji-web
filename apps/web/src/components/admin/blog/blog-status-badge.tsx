import {
  AdminStatusBadge,
  type AdminBadgeTone,
} from "@/components/admin/admin-status-badge";
import type { BlogPostStatus } from "@/types/admin";

const STATUS_CONFIG: Record<
  BlogPostStatus,
  { label: string; tone: AdminBadgeTone }
> = {
  DRAFT: { label: "Taslak", tone: "neutral" },
  IN_REVIEW: { label: "İncelemede", tone: "warning" },
  PUBLISHED: { label: "Yayında", tone: "success" },
};

export function BlogStatusBadge({
  status,
  className,
}: {
  status: BlogPostStatus;
  className?: string;
}) {
  const cfg = STATUS_CONFIG[status] ?? {
    label: status,
    tone: "neutral" as const,
  };
  return (
    <AdminStatusBadge
      label={cfg.label}
      tone={cfg.tone}
      className={className}
    />
  );
}

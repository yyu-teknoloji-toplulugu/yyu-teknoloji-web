import {
  AdminStatusBadge,
  type AdminBadgeTone,
} from "@/components/admin/admin-status-badge";
import { cn } from "@/lib/cn";
import type { ApplicationStatus, ApplicationType } from "@/types/community";

const STATUS_CONFIG: Record<
  ApplicationStatus,
  { label: string; tone: AdminBadgeTone }
> = {
  PENDING: { label: "Beklemede", tone: "warning" },
  APPROVED: { label: "Onaylandı", tone: "success" },
  REJECTED: { label: "Reddedildi", tone: "danger" },
};

export function ApplicationStatusBadge({
  status,
  className,
}: {
  status: ApplicationStatus;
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

export function ApplicationTypeBadge({
  type,
  className,
}: {
  type: ApplicationType;
  className?: string;
}) {
  if (type === "COMMITTEE") {
    return (
      <span
        className={cn(
          "inline-flex items-center rounded-md border border-[#A78BFA]/40 bg-[#A78BFA]/15 px-2.5 py-0.5 text-xs font-medium tracking-wide text-[#DDD6FE]",
          className,
        )}
      >
        Komite
      </span>
    );
  }

  return (
    <AdminStatusBadge label="Üyelik" tone="primary" className={className} />
  );
}

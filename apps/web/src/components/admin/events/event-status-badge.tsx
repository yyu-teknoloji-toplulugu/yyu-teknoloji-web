import {
  AdminStatusBadge,
  type AdminBadgeTone,
} from "@/components/admin/admin-status-badge";
import type { EventStatus } from "@/types/event";

const EVENT_STATUS_CONFIG: Record<
  EventStatus,
  { label: string; tone: AdminBadgeTone }
> = {
  UPCOMING: { label: "Yaklaşan", tone: "primary" },
  ONGOING: { label: "Devam Ediyor", tone: "accent" },
  COMPLETED: { label: "Tamamlandı", tone: "success" },
  CANCELLED: { label: "İptal Edildi", tone: "danger" },
};

export function EventStatusBadge({
  status,
  className,
}: {
  status: EventStatus;
  className?: string;
}) {
  const cfg = EVENT_STATUS_CONFIG[status] ?? {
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

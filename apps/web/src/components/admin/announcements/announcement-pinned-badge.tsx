import { PinIcon } from "@/components/admin/admin-icons";
import { AdminStatusBadge } from "@/components/admin/admin-status-badge";
import { cn } from "@/lib/cn";

export function AnnouncementPinnedBadge({
  isPinned,
  className,
}: {
  isPinned: boolean;
  className?: string;
}) {
  if (!isPinned) {
    return (
      <AdminStatusBadge label="Normal" tone="neutral" className={className} />
    );
  }

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-md border border-[#F59E0B]/40 bg-[#F59E0B]/15 px-2.5 py-0.5 text-xs font-medium tracking-wide text-[#FCD34D]",
        className,
      )}
    >
      <PinIcon className="h-3 w-3" />
      <span>Sabitlenmiş</span>
    </span>
  );
}

import { cn } from "@/lib/cn";

interface EventCapacityIndicatorProps {
  registrations: number;
  capacity: number | null;
}

export function EventCapacityIndicator({
  registrations,
  capacity,
}: EventCapacityIndicatorProps) {
  if (capacity === null || capacity <= 0) {
    return (
      <div className="space-y-1">
        <p className="font-mono text-xs font-medium text-[#F5F9FF]">
          {registrations} kayıt
        </p>
        <p className="text-[11px] text-[#A8B8CD]">Kontenjan belirtilmemiş</p>
      </div>
    );
  }

  const ratio = Math.min(100, Math.round((registrations / capacity) * 100));
  const isOverOrFull = registrations >= capacity;

  return (
    <div className="min-w-[120px] space-y-1.5">
      <div className="flex items-center justify-between gap-2 font-mono text-xs">
        <span className="font-semibold text-[#F5F9FF]">
          {registrations} / {capacity}
        </span>
        <span className="text-[11px] text-[#A8B8CD]">%{ratio}</span>
      </div>
      <div
        role="progressbar"
        aria-valuenow={Math.min(registrations, capacity)}
        aria-valuemin={0}
        aria-valuemax={capacity}
        aria-label={`Etkinlik doluluk oranı: ${registrations} / ${capacity}`}
        className="h-1.5 w-full overflow-hidden rounded-full bg-[#1B2B43]"
      >
        <div
          className={cn(
            "h-full rounded-full transition-[width] duration-200",
            isOverOrFull ? "bg-[#F59E0B]" : "bg-[#2DD4BF]",
          )}
          style={{ width: `${ratio}%` }}
        />
      </div>
    </div>
  );
}

import { cn } from "@/lib/cn";

interface AdminSkeletonProps {
  className?: string;
}

export function AdminSkeleton({ className }: AdminSkeletonProps) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        "animate-pulse rounded-lg bg-[#13233B]",
        className,
      )}
    />
  );
}

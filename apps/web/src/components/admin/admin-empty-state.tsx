import type { ReactNode } from "react";

interface AdminEmptyStateProps {
  title: string;
  description: string;
  action?: ReactNode;
}

export function AdminEmptyState({
  title,
  description,
  action,
}: AdminEmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-[#1E3048] bg-[#081221]/60 px-6 py-10 text-center">
      <p className="text-sm font-semibold text-[#F5F9FF]">{title}</p>
      <p className="mt-1.5 max-w-md text-xs leading-relaxed text-[#94A3B8]">
        {description}
      </p>
      {action ? <div className="mt-4">{action}</div> : null}
    </div>
  );
}

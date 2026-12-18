import type { ReactNode } from "react";

interface AdminPageHeaderProps {
  title: string;
  greeting?: string;
  description?: string;
  meta?: ReactNode;
  actions?: ReactNode;
}

export function AdminPageHeader({
  title,
  greeting,
  description,
  meta,
  actions,
}: AdminPageHeaderProps) {
  return (
    <div className="flex flex-col gap-4 border-b border-[#1B2B43] pb-5 sm:flex-row sm:items-end sm:justify-between">
      <div className="space-y-1">
        {greeting ? (
          <p className="text-[13px] font-medium text-[#2DD4BF]">{greeting}</p>
        ) : null}
        <h1 className="font-display text-[28px] font-bold leading-tight tracking-tight text-[#F5F9FF] sm:text-[32px]">
          {title}
        </h1>
        {description ? (
          <p className="text-sm text-[#A8B8CD]">{description}</p>
        ) : null}
      </div>

      {(meta || actions) ? (
        <div className="flex flex-wrap items-center gap-2.5">
          {meta}
          {actions}
        </div>
      ) : null}
    </div>
  );
}

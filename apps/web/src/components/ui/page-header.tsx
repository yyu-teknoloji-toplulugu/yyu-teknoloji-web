import type { ReactNode } from "react";
import { Icon, type IconName } from "@/components/ui/icons";

interface PageHeaderProps {
  eyebrow: string;
  title: string;
  description?: string;
  icon?: IconName;
  meta?: ReactNode;
}

export function PageHeader({
  eyebrow,
  title,
  description,
  icon,
  meta,
}: PageHeaderProps) {
  return (
    <div className="page-hero">
      <div className="page-hero__top">
        <span className="eyebrow-pill">
          {icon ? (
            <Icon name={icon} size={14} />
          ) : (
            <span className="eyebrow-pill__dot" aria-hidden="true" />
          )}
          <span>{eyebrow}</span>
        </span>
        {meta}
      </div>
      <h1>{title}</h1>
      {description && <p className="page-hero__lead">{description}</p>}
    </div>
  );
}

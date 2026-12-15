import Link from "next/link";

export interface AdminBreadcrumbItem {
  label: string;
  href?: string;
}

interface AdminBreadcrumbProps {
  items: AdminBreadcrumbItem[];
}

export function AdminBreadcrumb({ items }: AdminBreadcrumbProps) {
  return (
    <nav aria-label="Sayfa konumu" className="flex items-center gap-2 text-xs">
      {items.map((item, index) => {
        const isLast = index === items.length - 1;
        return (
          <span key={`${item.label}-${index}`} className="flex items-center gap-2">
            {index > 0 ? (
              <span aria-hidden="true" className="text-[#475569]">
                /
              </span>
            ) : null}
            {item.href && !isLast ? (
              <Link
                href={item.href}
                className="text-[#94A3B8] transition-colors duration-150 hover:text-[#F5F9FF]"
              >
                {item.label}
              </Link>
            ) : (
              <span
                className={isLast ? "font-medium text-[#F5F9FF]" : "text-[#94A3B8]"}
              >
                {item.label}
              </span>
            )}
          </span>
        );
      })}
    </nav>
  );
}

"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, type ComponentType, type SVGProps } from "react";
import { hasPermission, type AdminPermission } from "@/lib/admin/permissions";
import { cn } from "@/lib/cn";
import type { UserRole } from "@/types/admin";
import {
  CalendarDaysIcon,
  ClipboardListIcon,
  CloseIcon,
  ExternalLinkIcon,
  FileTextIcon,
  HistoryIcon,
  LayoutDashboardIcon,
  MegaphoneIcon,
  PanelLeftCloseIcon,
  PanelLeftOpenIcon,
  QrCodeIcon,
} from "./admin-icons";

type IconComponent = ComponentType<SVGProps<SVGSVGElement>>;

interface NavItem {
  id: string;
  label: string;
  href?: string;
  permission: AdminPermission;
  icon: IconComponent;
  badge?: string;
}

interface NavGroup {
  id: string;
  label: string;
  items: NavItem[];
}

const NAV_GROUPS: NavGroup[] = [
  {
    id: "general",
    label: "GENEL",
    items: [
      {
        id: "dashboard",
        label: "Genel Bakış",
        href: "/admin",
        permission: "admin:access",
        icon: LayoutDashboardIcon,
      },
    ],
  },
  {
    id: "content",
    label: "İÇERİK YÖNETİMİ",
    items: [
      {
        id: "blog",
        label: "Blog Yönetimi",
        href: "/admin/blog",
        permission: "blog:view",
        icon: FileTextIcon,
      },
      {
        id: "events",
        label: "Etkinlik Yönetimi",
        href: "/admin/events",
        permission: "events:manage",
        icon: CalendarDaysIcon,
      },
      {
        id: "checkin",
        label: "QR Check-in",
        href: "/admin/checkin",
        permission: "events:checkin",
        icon: QrCodeIcon,
      },
      {
        id: "announcements",
        label: "Duyuru Yönetimi",
        href: "/admin/announcements",
        permission: "announcements:create",
        icon: MegaphoneIcon,
      },
    ],
  },
  {
    id: "community",
    label: "TOPLULUK",
    items: [
      {
        id: "applications",
        label: "Başvurular",
        href: "/admin/applications",
        permission: "applications:view",
        icon: ClipboardListIcon,
      },
      {
        id: "members",
        label: "Üyeler",
        href: "/admin/members",
        permission: "members:manage",
        icon: ClipboardListIcon,
      },
    ],
  },
  {
    id: "system",
    label: "SİSTEM",
    items: [
      {
        id: "audit-logs",
        label: "Denetim Kayıtları",
        href: "/admin/audit-logs",
        permission: "audit_logs:view",
        icon: HistoryIcon,
      },
    ],
  },
];

interface AdminSidebarProps {
  role: UserRole;
  isCollapsed: boolean;
  onToggleCollapse: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

export function AdminSidebar({
  role,
  isCollapsed,
  onToggleCollapse,
  mobileOpen,
  onCloseMobile,
}: AdminSidebarProps) {
  const pathname = usePathname();

  const visibleGroups = NAV_GROUPS.map((group) => ({
    ...group,
    items: group.items.filter((item) => hasPermission(role, item.permission)),
  })).filter((group) => group.items.length > 0);

  useEffect(() => {
    if (!mobileOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onCloseMobile();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [mobileOpen, onCloseMobile]);

  const renderContent = (compact: boolean) => (
    <div className="flex h-full flex-col bg-[#080F1D] text-[#F5F9FF]">
      {/* Üst Logo Alanı */}
      <div
        className={cn(
          "flex h-[72px] shrink-0 items-center border-b border-[#1B2B43] px-3.5",
          compact ? "justify-center" : "justify-between",
        )}
      >
        <Link
          href="/admin"
          onClick={onCloseMobile}
          title={compact ? "YYÜ Teknoloji Topluluğu — Yönetim Paneli" : undefined}
          className="flex min-w-0 items-center gap-2.5"
        >
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] border border-[#2878FF]/40 bg-[#0D192B] font-mono text-xs font-bold text-[#2DD4BF]">
            YYÜ
          </span>
          {!compact ? (
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold tracking-tight text-[#F5F9FF]">
                YYÜ Teknoloji
              </p>
              <p className="truncate text-[11px] text-[#A8B8CD]">
                Yönetim Paneli
              </p>
            </div>
          ) : null}
        </Link>

        {!compact ? (
          <button
            type="button"
            onClick={onToggleCollapse}
            aria-label="Kenar çubuğunu daralt"
            className="hidden h-8 w-8 items-center justify-center rounded-lg border border-[#1B2B43] text-[#A8B8CD] transition-colors duration-150 hover:border-[#304968] hover:bg-[#0D192B] hover:text-[#F5F9FF] lg:inline-flex"
          >
            <PanelLeftCloseIcon className="h-4 w-4" />
          </button>
        ) : null}

        <button
          type="button"
          onClick={onCloseMobile}
          aria-label="Menüyü kapat"
          className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#1B2B43] text-[#A8B8CD] hover:border-[#304968] hover:text-[#F5F9FF] lg:hidden"
        >
          <CloseIcon className="h-4 w-4" />
        </button>
      </div>

      {/* Daraltılmış Modda Genişlet Düğmesi */}
      {compact ? (
        <div className="hidden justify-center border-b border-[#1B2B43]/60 py-2 lg:flex">
          <button
            type="button"
            onClick={onToggleCollapse}
            aria-label="Kenar çubuğunu genişlet"
            title="Kenar çubuğunu genişlet"
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#1B2B43] text-[#A8B8CD] transition-colors duration-150 hover:border-[#304968] hover:bg-[#0D192B] hover:text-[#F5F9FF]"
          >
            <PanelLeftOpenIcon className="h-4 w-4" />
          </button>
        </div>
      ) : null}

      {/* Gruplu Navigasyon (Bağımsız Kaydırılabilir) */}
      <nav
        aria-label="Yönetim menüsü"
        className="flex-1 space-y-5 overflow-y-auto px-3 py-4"
      >
        {visibleGroups.map((group) => (
          <div key={group.id} className="space-y-1">
            {!compact ? (
              <p className="px-2.5 pb-1 text-[11px] font-semibold uppercase tracking-wider text-[#64748B]">
                {group.label}
              </p>
            ) : null}

            {group.items.map((item) => {
              const Icon = item.icon;
              const isActive = item.href
                ? item.href === "/admin/blog"
                  ? pathname?.startsWith("/admin/blog")
                  : item.href === "/admin/events"
                    ? pathname?.startsWith("/admin/events")
                    : item.href === "/admin/announcements"
                      ? pathname?.startsWith("/admin/announcements")
                      : item.href === "/admin/applications"
                        ? pathname?.startsWith("/admin/applications")
                        : item.href === "/admin/members"
                          ? pathname?.startsWith("/admin/members")
                          : item.href === "/admin/audit-logs"
                            ? pathname?.startsWith("/admin/audit-logs")
                            : pathname === item.href
                : false;

              if (item.href) {
                return (
                  <Link
                    key={item.id}
                    href={item.href}
                    onClick={onCloseMobile}
                    title={compact ? item.label : undefined}
                    aria-current={isActive ? "page" : undefined}
                    className={cn(
                      "group relative flex items-center rounded-[10px] py-2.5 text-sm font-medium transition-colors duration-[180ms]",
                      compact ? "justify-center px-2" : "justify-between px-3",
                      isActive
                        ? "bg-[#2878FF]/15 text-[#F5F9FF]"
                        : "text-[#A8B8CD] hover:bg-[#0D192B] hover:text-[#F5F9FF]",
                    )}
                  >
                    {isActive ? (
                      <span
                        aria-hidden="true"
                        className="absolute bottom-2 left-0 top-2 w-[3px] rounded-r-full bg-[#22D3EE]"
                      />
                    ) : null}
                    <span
                      className={cn(
                        "flex min-w-0 items-center gap-2.5",
                        compact && "justify-center",
                      )}
                    >
                      <Icon
                        className={cn(
                          "h-[18px] w-[18px] shrink-0 transition-colors duration-[180ms]",
                          isActive
                            ? "text-[#22D3EE]"
                            : "text-[#A8B8CD] group-hover:text-[#F5F9FF]",
                        )}
                      />
                      {!compact ? (
                        <span className="truncate">{item.label}</span>
                      ) : null}
                    </span>
                  </Link>
                );
              }

              return (
                <div
                  key={item.id}
                  aria-disabled="true"
                  title={
                    compact
                      ? `${item.label}${item.badge ? ` (${item.badge})` : ""}`
                      : undefined
                  }
                  className={cn(
                    "flex cursor-not-allowed items-center rounded-[10px] py-2.5 text-sm text-[#64748B]",
                    compact ? "justify-center px-2" : "justify-between px-3",
                  )}
                >
                  <span
                    className={cn(
                      "flex min-w-0 items-center gap-2.5",
                      compact && "justify-center",
                    )}
                  >
                    <Icon className="h-[18px] w-[18px] shrink-0 text-[#64748B]" />
                    {!compact ? (
                      <span className="truncate">{item.label}</span>
                    ) : null}
                  </span>
                  {!compact && item.badge ? (
                    <span className="shrink-0 rounded-md border border-[#1B2B43] bg-[#0D192B] px-1.5 py-0.5 text-[10px] font-medium text-[#A8B8CD]">
                      {item.badge}
                    </span>
                  ) : null}
                </div>
              );
            })}
          </div>
        ))}
      </nav>

      {/* Alt Alan */}
      <div className="shrink-0 border-t border-[#1B2B43] p-3">
        <Link
          href="/"
          title={compact ? "Ana Siteye Dön" : undefined}
          className={cn(
            "flex items-center gap-2 rounded-[10px] border border-[#1B2B43] bg-[#0D192B] py-2 text-[13px] font-medium text-[#A8B8CD] transition-colors duration-150 hover:border-[#304968] hover:bg-[#112039] hover:text-[#F5F9FF]",
            compact ? "justify-center px-2" : "justify-center px-3",
          )}
        >
          <ExternalLinkIcon className="h-4 w-4 shrink-0" />
          {!compact ? <span>Ana Siteye Dön</span> : null}
        </Link>
      </div>
    </div>
  );

  return (
    <>
      <aside
        className={cn(
          "sticky top-0 hidden h-screen shrink-0 border-r border-[#1B2B43] bg-[#080F1D] transition-[width] duration-[250ms] ease-out lg:block",
          isCollapsed ? "w-[72px]" : "w-[256px]",
        )}
      >
        {renderContent(isCollapsed)}
      </aside>

      {mobileOpen ? (
        <div
          className="fixed inset-0 z-50 flex lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Yönetim menüsü"
        >
          <div
            className="fixed inset-0 bg-[#02050B]/80 backdrop-blur-xs"
            onClick={onCloseMobile}
          />
          <div className="relative z-10 h-full w-[264px] border-r border-[#1B2B43] bg-[#080F1D]">
            {renderContent(false)}
          </div>
        </div>
      ) : null}
    </>
  );
}

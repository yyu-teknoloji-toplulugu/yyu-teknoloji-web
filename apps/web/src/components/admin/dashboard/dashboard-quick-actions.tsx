import Link from "next/link";
import type { ComponentType, SVGProps } from "react";
import {
  CalendarDaysIcon,
  ClipboardListIcon,
  FilePenLineIcon,
  HistoryIcon,
  MegaphoneIcon,
  PlusIcon,
} from "@/components/admin/admin-icons";
import { hasPermission, type AdminPermission } from "@/lib/admin/permissions";
import type { UserRole } from "@/types/admin";
import { DashboardWidgetContainer } from "./dashboard-widget-container";

interface QuickActionDef {
  id: string;
  label: string;
  description: string;
  href?: string;
  permission: AdminPermission;
  icon: ComponentType<SVGProps<SVGSVGElement>>;
}

const QUICK_ACTIONS: QuickActionDef[] = [
  {
    id: "new-post",
    label: "Yeni Yazı Oluştur",
    description: "Markdown Content Studio ile yeni teknik yazı başlat",
    href: "/admin/blog/new",
    permission: "blog:create",
    icon: FilePenLineIcon,
  },
  {
    id: "new-event",
    label: "Etkinlik Oluştur",
    description: "Event Studio ile yeni topluluk etkinliği planla",
    href: "/admin/events/new",
    permission: "events:manage",
    icon: CalendarDaysIcon,
  },
  {
    id: "new-announcement",
    label: "Duyuru Yayınla",
    description: "Notice Center ile yeni topluluk duyurusu oluştur",
    href: "/admin/announcements/new",
    permission: "announcements:create",
    icon: MegaphoneIcon,
  },
  {
    id: "review-applications",
    label: "Başvuruları İncele",
    description: "Üyelik ve komite başvurularını incele ve değerlendir",
    href: "/admin/applications",
    permission: "applications:view",
    icon: ClipboardListIcon,
  },
  {
    id: "view-audit-logs",
    label: "Denetim Kayıtlarını Görüntüle",
    description: "Salt okunur yönetici işlem geçmişini incele",
    href: "/admin/audit-logs",
    permission: "audit_logs:view",
    icon: HistoryIcon,
  },
];

export function DashboardQuickActions({ role }: { role: UserRole }) {
  const permittedActions = QUICK_ACTIONS.filter((action) =>
    hasPermission(role, action.permission),
  );

  if (permittedActions.length === 0) return null;

  return (
    <DashboardWidgetContainer
      title="Hızlı İşlemler"
      subtitle="Yetkili olduğunuz yönetim kısayolları"
      icon={<PlusIcon className="h-4 w-4" />}
      iconToneClass="border-[#2878FF]/30 bg-[#2878FF]/10 text-[#438AFF]"
    >
      <div className="grid gap-2.5">
        {permittedActions.map((action) => {
          const Icon = action.icon;
          if (action.href) {
            return (
              <Link
                key={action.id}
                href={action.href}
                className="flex w-full items-center justify-between gap-3 rounded-[12px] border border-[#1B2B43] bg-[#081321] px-3.5 py-2.5 text-left transition-colors duration-150 hover:border-[#2878FF]/60 hover:bg-[#112039] focus-visible:outline-2 focus-visible:outline-[#2878FF]"
              >
                <span className="flex min-w-0 items-center gap-3">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#2878FF]/30 bg-[#2878FF]/15 text-[#438AFF]">
                    <Icon className="h-4 w-4" />
                  </span>
                  <span className="min-w-0">
                    <span className="block truncate text-[13px] font-medium text-[#F5F9FF]">
                      {action.label}
                    </span>
                    <span className="block truncate text-[11px] text-[#A8B8CD]">
                      {action.description}
                    </span>
                  </span>
                </span>
                <span className="shrink-0 font-mono text-xs text-[#2DD4BF]">
                  Aç →
                </span>
              </Link>
            );
          }

          return (
            <button
              key={action.id}
              type="button"
              disabled
              aria-disabled="true"
              title={action.description}
              className="flex w-full cursor-not-allowed items-center justify-between gap-3 rounded-[12px] border border-[#1B2B43] bg-[#081321]/80 px-3.5 py-2.5 text-left opacity-80 transition-colors duration-150"
            >
              <span className="flex min-w-0 items-center gap-3">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#1B2B43] bg-[#0D192B] text-[#A8B8CD]">
                  <Icon className="h-4 w-4" />
                </span>
                <span className="min-w-0">
                  <span className="block truncate text-[13px] font-medium text-[#F5F9FF]">
                    {action.label}
                  </span>
                  <span className="block truncate text-[11px] text-[#A8B8CD]">
                    {action.description}
                  </span>
                </span>
              </span>
              <span className="shrink-0 rounded-md border border-[#1B2B43] bg-[#0D192B] px-2 py-0.5 text-[10px] font-medium text-[#A8B8CD]">
                Yakında
              </span>
            </button>
          );
        })}
      </div>
    </DashboardWidgetContainer>
  );
}

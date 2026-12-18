import Link from "next/link";
import { ClipboardListIcon } from "@/components/admin/admin-icons";
import {
  AdminStatusBadge,
  type AdminBadgeTone,
} from "@/components/admin/admin-status-badge";
import type { ApplicationStatus } from "@/types/community";
import type {
  DashboardSectionState,
  RecentApplicationSummary,
} from "@/types/dashboard";
import { DashboardWidgetContainer } from "./dashboard-widget-container";

const APPLICATION_STATUS_MAP: Record<
  ApplicationStatus,
  { label: string; tone: AdminBadgeTone }
> = {
  PENDING: { label: "Beklemede", tone: "warning" },
  APPROVED: { label: "Onaylandı", tone: "success" },
  REJECTED: { label: "Reddedildi", tone: "danger" },
};

function getInitials(fullName: string): string {
  const parts = fullName.split(" ").filter(Boolean);
  if (parts.length === 0) return "ÜY";
  return parts
    .slice(0, 2)
    .map((p) => p.charAt(0).toUpperCase())
    .join("");
}

function formatDate(iso: string): string {
  return new Intl.DateTimeFormat("tr-TR", {
    timeZone: "Europe/Istanbul",
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(new Date(iso));
}

interface RecentApplicationsWidgetProps {
  section: DashboardSectionState<RecentApplicationSummary[]>;
  loading: boolean;
  onRetry: () => void;
}

export function RecentApplicationsWidget({
  section,
  loading,
  onRetry,
}: RecentApplicationsWidgetProps) {
  const applications = section.data ?? [];
  const isEmpty = !loading && !section.error && applications.length === 0;

  return (
    <DashboardWidgetContainer
      title="Son Başvurular"
      subtitle="En güncel 5 üyelik ve komite başvurusu"
      icon={<ClipboardListIcon className="h-4 w-4" />}
      iconToneClass="border-[#F59E0B]/30 bg-[#F59E0B]/10 text-[#F59E0B]"
      source={section.source}
      loading={loading}
      error={section.error}
      unavailableReason={section.unavailableReason}
      isEmpty={isEmpty}
      emptyTitle="Henüz başvuru bulunmuyor"
      emptyDescription="Görüntülenecek yeni üyelik veya komite başvurusu yok."
      onRetry={onRetry}
      headerAction={
        <Link
          href="/admin/applications"
          className="text-xs font-medium text-[#2DD4BF] transition-colors duration-150 hover:text-[#22D3EE]"
        >
          Tümünü Gör →
        </Link>
      }
    >
      <ul className="divide-y divide-[#1B2B43]/80">
        {applications.map((application) => {
          const statusInfo = APPLICATION_STATUS_MAP[application.status];
          return (
            <li
              key={application.id}
              className="-mx-2 flex items-center justify-between gap-3 rounded-[10px] px-2 py-3 transition-colors duration-150 hover:bg-[#112039]/70"
            >
              <div className="flex min-w-0 items-center gap-3">
                <span
                  aria-hidden="true"
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#1B2B43] bg-[#081321] font-mono text-xs font-semibold text-[#2DD4BF]"
                >
                  {getInitials(application.fullName)}
                </span>
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-[#F5F9FF]">
                    {application.fullName}
                  </p>
                  <p className="mt-0.5 truncate text-xs text-[#A8B8CD]">
                    {application.department}
                    {application.committeeName
                      ? ` · ${application.committeeName}`
                      : ""}
                  </p>
                  <p className="mt-0.5 font-mono text-[11px] text-[#A8B8CD]/80">
                    {formatDate(application.createdAt)}
                  </p>
                </div>
              </div>

              <AdminStatusBadge
                label={statusInfo.label}
                tone={statusInfo.tone}
                className="shrink-0"
              />
            </li>
          );
        })}
      </ul>
    </DashboardWidgetContainer>
  );
}

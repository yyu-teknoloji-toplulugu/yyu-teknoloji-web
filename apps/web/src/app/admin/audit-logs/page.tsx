"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useAdminAuth } from "@/components/admin/admin-auth-provider";
import { RefreshCwIcon } from "@/components/admin/admin-icons";
import { AdminLayout } from "@/components/admin/admin-layout";
import { AdminPageHeader } from "@/components/admin/admin-page-header";
import { AdminStatusBadge } from "@/components/admin/admin-status-badge";
import {
  AdminForbiddenCard,
  PermissionGuard,
} from "@/components/admin/permission-guard";
import { AuditLogDetailDrawer } from "@/components/admin/audit/audit-log-detail-drawer";
import { AuditLogSummary } from "@/components/admin/audit/audit-log-summary";
import { AuditLogTable } from "@/components/admin/audit/audit-log-table";
import { AuditLogTimeline } from "@/components/admin/audit/audit-log-timeline";
import { getAuditActionPresentation } from "@/lib/admin/audit-presenter";
import { hasPermission } from "@/lib/admin/permissions";
import { listAdminAuditLogs } from "@/lib/api/admin-audit-logs";
import { cn } from "@/lib/cn";
import type {
  AdminAuditLogItem,
  AdminAuditLogResponse,
  AuditActionCategory,
} from "@/types/audit-admin";

export default function AdminAuditLogsPage() {
  const { session } = useAdminAuth();

  const [viewMode, setViewMode] = useState<"table" | "timeline">("table");
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState<10 | 20 | 50>(10);

  // Mevcut sayfa içi filtreler (URL'de saklanmaz)
  const [searchQuery, setSearchQuery] = useState("");
  const [moduleFilter, setModuleFilter] = useState<AuditActionCategory | "ALL">(
    "ALL",
  );

  const [result, setResult] = useState<AdminAuditLogResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [lastRefreshedAt, setLastRefreshedAt] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [selectedLog, setSelectedLog] = useState<AdminAuditLogItem | null>(
    null,
  );

  const abortRef = useRef<AbortController | null>(null);
  const reqSeqRef = useRef(0);
  const hasLoadedRef = useRef(false);

  useEffect(() => {
    setSelectedLog(null);
  }, [session?.user.id]);

  const fetchLogs = useCallback(async () => {
    if (!session || !hasPermission(session.user.role, "audit_logs:view")) {
      return;
    }

    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;
    const seq = ++reqSeqRef.current;

    if (!hasLoadedRef.current) {
      setLoading(true);
    } else {
      setIsRefreshing(true);
    }
    setError(null);

    try {
      const data = await listAdminAuditLogs({
        role: session.user.role,
        isDemo: session.isDemo,
        accessToken: session.accessToken,
        filters: { page, limit },
        signal: controller.signal,
      });

      if (seq !== reqSeqRef.current || controller.signal.aborted) return;
      hasLoadedRef.current = true;
      setResult(data);
      setLastRefreshedAt(Date.now());
    } catch (err) {
      if (err instanceof DOMException && err.name === "AbortError") return;
      if (seq !== reqSeqRef.current) return;
      setError(
        err instanceof Error
          ? err.message
          : "Denetim kayıtları yüklenirken bir sorun oluştu.",
      );
    } finally {
      if (seq === reqSeqRef.current) {
        setLoading(false);
        setIsRefreshing(false);
      }
    }
  }, [session, page, limit]);

  useEffect(() => {
    fetchLogs();
    return () => abortRef.current?.abort();
  }, [fetchLogs]);

  const filteredItems = useMemo(() => {
    const items = result?.items ?? [];
    const q = searchQuery.trim().toLocaleLowerCase("tr");

    return items.filter((item) => {
      const presentation = getAuditActionPresentation(
        item.action,
        item.metadata,
      );
      if (moduleFilter !== "ALL" && presentation.category !== moduleFilter) {
        return false;
      }
      if (q) {
        const actorName = (item.actor?.fullName ?? "").toLocaleLowerCase("tr");
        const actionLabel = presentation.label.toLocaleLowerCase("tr");
        if (!actorName.includes(q) && !actionLabel.includes(q)) {
          return false;
        }
      }
      return true;
    });
  }, [result?.items, searchQuery, moduleFilter]);

  const hasActiveFilters =
    Boolean(searchQuery.trim()) || moduleFilter !== "ALL";

  const clearFilters = () => {
    setSearchQuery("");
    setModuleFilter("ALL");
  };

  const lastRefreshedText = lastRefreshedAt
    ? new Intl.DateTimeFormat("tr-TR", {
        timeZone: "Europe/Istanbul",
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
      }).format(new Date(lastRefreshedAt))
    : null;

  return (
    <AdminLayout
      breadcrumbs={[
        { label: "Yönetim Paneli", href: "/admin" },
        { label: "Denetim Kayıtları" },
      ]}
    >
      <PermissionGuard
        permission="audit_logs:view"
        fallback={<AdminForbiddenCard />}
      >
        <AdminPageHeader
          title="Denetim Kayıtları"
          description="Yönetim panelinde gerçekleştirilen işlemleri ve sistem hareketlerini takip edin."
          meta={
            <>
              <AdminStatusBadge label="Salt Okunur" tone="accent" />
              {result?.isMockData ? (
                <AdminStatusBadge label="Demo Veri" tone="warning" />
              ) : null}
            </>
          }
          actions={
            <div className="flex flex-col items-end gap-1">
              <button
                type="button"
                onClick={fetchLogs}
                disabled={loading || isRefreshing}
                aria-busy={isRefreshing}
                className="inline-flex items-center gap-2 rounded-[10px] border border-[#1B2B43] bg-[#0D192B] px-3.5 py-2 text-[13px] font-medium text-[#F5F9FF] transition-colors duration-150 hover:border-[#304968] hover:bg-[#112039] disabled:opacity-60"
              >
                <RefreshCwIcon
                  className={cn(
                    "h-3.5 w-3.5 text-[#2DD4BF]",
                    (loading || isRefreshing) && "animate-spin",
                  )}
                />
                <span>
                  {isRefreshing ? "Yenileniyor..." : "Kayıtları Yenile"}
                </span>
              </button>
              {lastRefreshedText ? (
                <span className="font-mono text-[11px] text-[#A8B8CD]">
                  Son yenileme: {lastRefreshedText}
                </span>
              ) : null}
            </div>
          }
        />

        <AuditLogSummary
          items={result?.items ?? []}
          totalRecords={result?.meta.total ?? 0}
          loading={loading}
        />

        {/* Araç Çubuğu ve Mevcut Sayfa Filtreleri */}
        <section
          aria-label="Denetim kaydı filtreleme ve görünüm"
          className="rounded-[16px] border border-[#1B2B43] bg-[#0D192B] p-4"
        >
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <div className="grid flex-1 grid-cols-1 gap-3 sm:grid-cols-2 lg:max-w-2xl">
              <div>
                <label htmlFor="audit-search-input" className="sr-only">
                  İşlem açıklaması veya yönetici ara
                </label>
                <input
                  id="audit-search-input"
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="İşlem açıklaması veya yönetici ara..."
                  className="w-full rounded-[10px] border border-[#1B2B43] bg-[#081321] px-3.5 py-2 text-sm text-[#F5F9FF] placeholder:text-[#64748B] focus:border-[#2878FF] focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="audit-module-filter" className="sr-only">
                  Modül filtresi
                </label>
                <select
                  id="audit-module-filter"
                  value={moduleFilter}
                  onChange={(e) =>
                    setModuleFilter(
                      e.target.value as AuditActionCategory | "ALL",
                    )
                  }
                  className="w-full rounded-[10px] border border-[#1B2B43] bg-[#081321] px-3.5 py-2 text-sm text-[#F5F9FF] focus:border-[#2878FF] focus:outline-none"
                >
                  <option value="ALL">Tüm Modüller</option>
                  <option value="BLOG">Blog Yönetimi</option>
                  <option value="EVENTS">Etkinlikler</option>
                  <option value="ANNOUNCEMENTS">Duyurular</option>
                  <option value="APPLICATIONS">Başvurular</option>
                  <option value="OTHER">Diğer</option>
                </select>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {hasActiveFilters ? (
                <button
                  type="button"
                  onClick={clearFilters}
                  className="rounded-[10px] border border-[#1B2B43] bg-[#081321] px-3 py-2 text-xs font-medium text-[#A8B8CD] hover:border-[#304968] hover:text-[#F5F9FF]"
                >
                  Filtreleri Temizle
                </button>
              ) : null}

              <div
                role="group"
                aria-label="Görünüm seçimi"
                className="inline-flex rounded-[10px] border border-[#1B2B43] bg-[#081321] p-1"
              >
                <button
                  type="button"
                  aria-pressed={viewMode === "table"}
                  onClick={() => setViewMode("table")}
                  className={cn(
                    "rounded-md px-3 py-1 text-xs font-medium transition-colors duration-150",
                    viewMode === "table"
                      ? "bg-[#2878FF] text-white"
                      : "text-[#A8B8CD] hover:text-[#F5F9FF]",
                  )}
                >
                  Tablo Görünümü
                </button>
                <button
                  type="button"
                  aria-pressed={viewMode === "timeline"}
                  onClick={() => setViewMode("timeline")}
                  className={cn(
                    "rounded-md px-3 py-1 text-xs font-medium transition-colors duration-150",
                    viewMode === "timeline"
                      ? "bg-[#2878FF] text-white"
                      : "text-[#A8B8CD] hover:text-[#F5F9FF]",
                  )}
                >
                  Zaman Çizelgesi
                </button>
              </div>
            </div>
          </div>

          <p className="mt-2.5 text-[11px] text-[#A8B8CD]">
            Filtreler yalnızca mevcut sayfadaki kayıtlara uygulanır.
          </p>
        </section>

        {viewMode === "table" ? (
          <AuditLogTable
            items={filteredItems}
            meta={
              result?.meta ?? { page: 1, limit: 10, total: 0, totalPages: 1 }
            }
            hasActiveFilters={hasActiveFilters}
            loading={loading}
            error={error}
            onRetry={fetchLogs}
            onClearFilters={clearFilters}
            onPageChange={(nextPage) => setPage(nextPage)}
            onLimitChange={(nextLimit) => {
              setLimit(nextLimit);
              setPage(1);
            }}
            onSelectLog={(log) => setSelectedLog(log)}
          />
        ) : (
          <AuditLogTimeline
            items={filteredItems}
            meta={
              result?.meta ?? { page: 1, limit: 10, total: 0, totalPages: 1 }
            }
            hasActiveFilters={hasActiveFilters}
            loading={loading}
            error={error}
            onRetry={fetchLogs}
            onClearFilters={clearFilters}
            onPageChange={(nextPage) => setPage(nextPage)}
            onLimitChange={(nextLimit) => {
              setLimit(nextLimit);
              setPage(1);
            }}
            onSelectLog={(log) => setSelectedLog(log)}
          />
        )}

        <AuditLogDetailDrawer
          log={selectedLog}
          onClose={() => setSelectedLog(null)}
        />
      </PermissionGuard>
    </AdminLayout>
  );
}

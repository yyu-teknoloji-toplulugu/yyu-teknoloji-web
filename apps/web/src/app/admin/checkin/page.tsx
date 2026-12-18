"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useAdminAuth } from "@/components/admin/admin-auth-provider";
import { AdminEmptyState } from "@/components/admin/admin-empty-state";
import { AdminErrorState } from "@/components/admin/admin-error-state";
import { AdminLayout } from "@/components/admin/admin-layout";
import { AdminPageHeader } from "@/components/admin/admin-page-header";
import { AdminSkeleton } from "@/components/admin/admin-skeleton";
import { CheckInEventCard } from "@/components/admin/checkin/checkin-event-card";
import { PermissionGuard } from "@/components/admin/permission-guard";
import { listAdminEvents } from "@/lib/api/admin-events";
import type { EventStatus, PaginationMeta } from "@/types/event";
import type { AdminEventListItem } from "@/types/event-admin";

type PageStatusFilter = "ALL" | EventStatus;

function CheckInEventSelectionContent() {
  const { session } = useAdminAuth();
  const [items, setItems] = useState<AdminEventListItem[]>([]);
  const [meta, setMeta] = useState<PaginationMeta>({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 1,
  });
  const [searchInput, setSearchInput] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<PageStatusFilter>("ALL");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedSearch(searchInput.trim());
      setPage(1);
    }, 300);
    return () => window.clearTimeout(timer);
  }, [searchInput]);

  const loadEvents = useCallback(
    async (signal?: AbortSignal) => {
      if (!session) return;
      setLoading(true);
      setError(null);
      try {
        const res = await listAdminEvents({
          role: session.user.role,
          isDemo: session.isDemo,
          accessToken: session.accessToken,
          filters: { page, limit: 10, search: debouncedSearch || undefined },
          signal,
        });
        if (!signal?.aborted) {
          setItems(res.items);
          setMeta(res.meta);
        }
      } catch (err) {
        if (!signal?.aborted) {
          setError(
            err instanceof Error
              ? err.message
              : "Etkinlik listesi şu anda yüklenemiyor.",
          );
        }
      } finally {
        if (!signal?.aborted) {
          setLoading(false);
        }
      }
    },
    [session, page, debouncedSearch],
  );

  useEffect(() => {
    const controller = new AbortController();
    void loadEvents(controller.signal);
    return () => controller.abort();
  }, [loadEvents]);

  const visibleItems = useMemo(() => {
    if (statusFilter === "ALL") return items;
    return items.filter((item) => item.status === statusFilter);
  }, [items, statusFilter]);

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="QR Check-in"
        description="Katılımcıların QR biletlerini doğrulamak için bir etkinlik seçin."
        actions={
          <button
            type="button"
            onClick={() => void loadEvents()}
            disabled={loading}
            className="min-h-[44px] rounded-[10px] border border-[#1B2B43] bg-[#0D192B] px-4 py-2 text-xs font-medium text-[#F5F9FF] transition-colors duration-120 hover:border-[#304968] disabled:opacity-50"
          >
            Yenile
          </button>
        }
      />

      {/* Üst Araç Çubuğu */}
      <div className="flex flex-col gap-3 rounded-[16px] border border-[#1B2B43] bg-[#0D192B] p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-1 flex-col gap-3 sm:flex-row sm:items-center">
          <input
            type="search"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            aria-label="Etkinlik adı veya konum ara"
            placeholder="Etkinlik adı veya konum ara..."
            className="w-full rounded-[10px] border border-[#1B2B43] bg-[#081321] px-3.5 py-2.5 text-sm text-[#F5F9FF] placeholder:text-[#64748B] focus:border-[#2878FF] focus:outline-none sm:max-w-sm"
          />
          <select
            value={statusFilter}
            onChange={(e) =>
              setStatusFilter(e.target.value as PageStatusFilter)
            }
            aria-label="Bu sayfadaki etkinlik durumu filtresi"
            className="rounded-[10px] border border-[#1B2B43] bg-[#081321] px-3 py-2.5 text-xs text-[#F5F9FF] focus:border-[#2878FF] focus:outline-none"
          >
            <option value="ALL">Bu Sayfadaki Tüm Durumlar</option>
            <option value="UPCOMING">Yaklaşan</option>
            <option value="ONGOING">Devam Ediyor</option>
            <option value="COMPLETED">Tamamlandı</option>
            <option value="CANCELLED">İptal Edildi</option>
          </select>
        </div>

        <p className="font-mono text-xs text-[#A8B8CD]">
          Toplam {meta.total} etkinlik
        </p>
      </div>

      {loading ? (
        <div className="grid gap-4 md:grid-cols-2">
          <AdminSkeleton className="h-48 w-full" />
          <AdminSkeleton className="h-48 w-full" />
        </div>
      ) : error ? (
        <AdminErrorState message={error} onRetry={() => void loadEvents()} />
      ) : visibleItems.length === 0 ? (
        <AdminEmptyState
          title="Check-in için etkinlik bulunamadı"
          description={
            debouncedSearch || statusFilter !== "ALL"
              ? "Arama veya durum filtresine uygun etkinlik bulunamadı."
              : "Henüz tanımlı bir etkinlik bulunmuyor."
          }
        />
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {visibleItems.map((ev) => (
            <CheckInEventCard key={ev.id} event={ev} />
          ))}
        </div>
      )}

      {meta.totalPages > 1 ? (
        <div className="flex items-center justify-between border-t border-[#1B2B43] pt-4 text-xs text-[#A8B8CD]">
          <span>
            Sayfa {meta.page} / {meta.totalPages} (Toplam {meta.total} etkinlik)
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page <= 1 || loading}
              className="min-h-[40px] rounded-lg border border-[#1B2B43] bg-[#0D192B] px-3 py-1.5 text-[#F5F9FF] disabled:opacity-40"
            >
              Önceki
            </button>
            <button
              type="button"
              onClick={() => setPage((p) => Math.min(meta.totalPages, p + 1))}
              disabled={page >= meta.totalPages || loading}
              className="min-h-[40px] rounded-lg border border-[#1B2B43] bg-[#0D192B] px-3 py-1.5 text-[#F5F9FF] disabled:opacity-40"
            >
              Sonraki
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}

export default function AdminCheckInPage() {
  return (
    <AdminLayout
      breadcrumbs={[
        { label: "Yönetim", href: "/admin" },
        { label: "QR Check-in" },
      ]}
    >
      <PermissionGuard permission="events:checkin">
        <CheckInEventSelectionContent />
      </PermissionGuard>
    </AdminLayout>
  );
}

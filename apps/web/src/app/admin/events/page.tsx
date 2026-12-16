"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { useAdminAuth } from "@/components/admin/admin-auth-provider";
import { PlusIcon, RefreshCwIcon } from "@/components/admin/admin-icons";
import { AdminLayout } from "@/components/admin/admin-layout";
import { AdminPageHeader } from "@/components/admin/admin-page-header";
import { AdminStatusBadge } from "@/components/admin/admin-status-badge";
import {
  AdminForbiddenCard,
  PermissionGuard,
} from "@/components/admin/permission-guard";
import { EventCardGrid } from "@/components/admin/events/event-card-grid";
import { EventDataTable } from "@/components/admin/events/event-data-table";
import {
  CancelEventDialog,
  DeleteEventDialog,
  EventEditDialog,
} from "@/components/admin/events/event-dialogs";
import { EventStatistics } from "@/components/admin/events/event-statistics";
import { hasPermission } from "@/lib/admin/permissions";
import {
  deleteAdminEvent,
  listAdminEvents,
  updateAdminEvent,
} from "@/lib/api/admin-events";
import { cn } from "@/lib/cn";
import type { EventStatus } from "@/types/event";
import type {
  AdminEventListItem,
  AdminEventListResult,
  AdminEventUpdateInput,
} from "@/types/event-admin";

export default function AdminEventsPage() {
  const { session } = useAdminAuth();

  const [viewMode, setViewMode] = useState<"table" | "cards">("table");
  const [searchInput, setSearchInput] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<EventStatus | "ALL">("ALL");
  const [page, setPage] = useState(1);

  const [result, setResult] = useState<AdminEventListResult | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  const [editTarget, setEditTarget] = useState<AdminEventListItem | null>(null);
  const [cancelTarget, setCancelTarget] = useState<AdminEventListItem | null>(
    null,
  );
  const [deleteTarget, setDeleteTarget] = useState<AdminEventListItem | null>(
    null,
  );
  const [modalLoading, setModalLoading] = useState(false);
  const [modalError, setModalError] = useState<string | null>(null);

  const abortRef = useRef<AbortController | null>(null);
  const reqSeqRef = useRef(0);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedSearch(searchInput);
      setPage(1);
    }, 300);
    return () => window.clearTimeout(timer);
  }, [searchInput]);

  const fetchEvents = useCallback(async () => {
    if (!session || !hasPermission(session.user.role, "events:manage")) return;

    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;
    const seq = ++reqSeqRef.current;

    setLoading(true);
    setError(null);

    try {
      const data = await listAdminEvents({
        role: session.user.role,
        isDemo: session.isDemo,
        accessToken: session.accessToken,
        filters: {
          page,
          limit: 10,
          search: debouncedSearch,
          status: statusFilter,
        },
        signal: controller.signal,
      });

      if (seq !== reqSeqRef.current || controller.signal.aborted) return;
      setResult(data);
    } catch (err) {
      if (err instanceof DOMException && err.name === "AbortError") return;
      if (seq !== reqSeqRef.current) return;
      setError(
        err instanceof Error
          ? err.message
          : "Etkinlikler yüklenirken bir hata oluştu.",
      );
    } finally {
      if (seq === reqSeqRef.current) {
        setLoading(false);
      }
    }
  }, [session, page, debouncedSearch, statusFilter]);

  useEffect(() => {
    fetchEvents();
    return () => abortRef.current?.abort();
  }, [fetchEvents]);

  const handleSaveEdit = async (input: AdminEventUpdateInput) => {
    if (!session || !editTarget) return;
    setModalLoading(true);
    setModalError(null);
    try {
      await updateAdminEvent({
        id: editTarget.id,
        role: session.user.role,
        isDemo: session.isDemo,
        accessToken: session.accessToken,
        input,
      });
      setFeedback({
        type: "success",
        message: "Etkinlik güncellendi.",
      });
      setEditTarget(null);
      await fetchEvents();
    } catch (err) {
      setModalError(
        err instanceof Error ? err.message : "Etkinlik güncellenemedi.",
      );
    } finally {
      setModalLoading(false);
    }
  };

  const handleConfirmCancel = async () => {
    if (!session || !cancelTarget) return;
    setModalLoading(true);
    setModalError(null);
    try {
      await updateAdminEvent({
        id: cancelTarget.id,
        role: session.user.role,
        isDemo: session.isDemo,
        accessToken: session.accessToken,
        input: { status: "CANCELLED" },
      });
      setFeedback({
        type: "success",
        message: "Etkinlik iptal edildi.",
      });
      setCancelTarget(null);
      await fetchEvents();
    } catch (err) {
      setModalError(
        err instanceof Error ? err.message : "Etkinlik iptal edilemedi.",
      );
    } finally {
      setModalLoading(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!session || !deleteTarget) return;
    setModalLoading(true);
    setModalError(null);
    try {
      await deleteAdminEvent({
        id: deleteTarget.id,
        role: session.user.role,
        isDemo: session.isDemo,
        accessToken: session.accessToken,
      });
      setFeedback({
        type: "success",
        message: "Etkinlik silindi.",
      });
      setDeleteTarget(null);
      await fetchEvents();
    } catch (err) {
      setModalError(
        err instanceof Error ? err.message : "Etkinlik silinemedi.",
      );
    } finally {
      setModalLoading(false);
    }
  };

  const hasActiveFilters =
    Boolean(searchInput.trim()) || statusFilter !== "ALL";

  const clearFilters = () => {
    setSearchInput("");
    setDebouncedSearch("");
    setStatusFilter("ALL");
    setPage(1);
  };

  return (
    <AdminLayout
      breadcrumbs={[
        { label: "Yönetim Paneli", href: "/admin" },
        { label: "Etkinlik Yönetimi" },
      ]}
    >
      <PermissionGuard
        permission="events:manage"
        fallback={<AdminForbiddenCard />}
      >
        <AdminPageHeader
          title="Etkinlik Yönetimi"
          description="Topluluk etkinliklerini oluşturun, düzenleyin ve etkinlik süreçlerini yönetin."
          meta={
            result?.isMockData ? (
              <AdminStatusBadge label="Demo Veri" tone="warning" />
            ) : null
          }
          actions={
            <Link
              href="/admin/events/new"
              className="inline-flex items-center gap-2 rounded-[10px] bg-[#2878FF] px-4 py-2.5 text-sm font-semibold text-white transition-colors duration-150 hover:bg-[#438AFF]"
            >
              <PlusIcon className="h-4 w-4" />
              <span>Yeni Etkinlik</span>
            </Link>
          }
        />

        {feedback ? (
          <div
            role="status"
            aria-live="polite"
            className={cn(
              "rounded-[12px] border px-4 py-3 text-xs",
              feedback.type === "error"
                ? "border-[#EF4444]/40 bg-[#EF4444]/10 text-[#FCA5A5]"
                : "border-[#22C55E]/40 bg-[#22C55E]/10 text-[#86EFAC]",
            )}
          >
            {feedback.message}
          </div>
        ) : null}

        <EventStatistics stats={result?.stats ?? null} loading={loading} />

        {/* Araç Çubuğu */}
        <section
          aria-label="Etkinlik arama ve görünüm ayarları"
          className="rounded-[16px] border border-[#1B2B43] bg-[#0D192B] p-4"
        >
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <div className="grid flex-1 grid-cols-1 gap-3 sm:grid-cols-2 lg:max-w-2xl">
              <div>
                <label htmlFor="event-search-input" className="sr-only">
                  Etkinlik adı veya konum ara
                </label>
                <input
                  id="event-search-input"
                  type="search"
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
                  placeholder="Etkinlik adı veya konum ara..."
                  className="w-full rounded-[10px] border border-[#1B2B43] bg-[#081321] px-3.5 py-2 text-sm text-[#F5F9FF] placeholder:text-[#64748B] focus:border-[#2878FF] focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="event-status-filter" className="sr-only">
                  Durum filtresi
                </label>
                <select
                  id="event-status-filter"
                  value={statusFilter}
                  onChange={(e) => {
                    setStatusFilter(e.target.value as EventStatus | "ALL");
                    setPage(1);
                  }}
                  className="w-full rounded-[10px] border border-[#1B2B43] bg-[#081321] px-3.5 py-2 text-sm text-[#F5F9FF] focus:border-[#2878FF] focus:outline-none"
                >
                  <option value="ALL">Tüm Durumlar</option>
                  <option value="UPCOMING">Yaklaşan</option>
                  <option value="ONGOING">Devam Ediyor</option>
                  <option value="COMPLETED">Tamamlandı</option>
                  <option value="CANCELLED">İptal Edildi</option>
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
                  Liste Görünümü
                </button>
                <button
                  type="button"
                  aria-pressed={viewMode === "cards"}
                  onClick={() => setViewMode("cards")}
                  className={cn(
                    "rounded-md px-3 py-1 text-xs font-medium transition-colors duration-150",
                    viewMode === "cards"
                      ? "bg-[#2878FF] text-white"
                      : "text-[#A8B8CD] hover:text-[#F5F9FF]",
                  )}
                >
                  Kart Görünümü
                </button>
              </div>

              <button
                type="button"
                onClick={fetchEvents}
                disabled={loading}
                aria-label="Etkinlik listesini yenile"
                className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] border border-[#1B2B43] bg-[#081321] text-[#2DD4BF] hover:border-[#304968] disabled:opacity-50"
              >
                <RefreshCwIcon
                  className={cn("h-4 w-4", loading && "animate-spin")}
                />
              </button>
            </div>
          </div>

          {result?.clientFilteredNotice ? (
            <p className="mt-2.5 text-[11px] text-[#A8B8CD]">
              Not: Durum filtresi mevcut yüklenen sayfa üzerinde uygulanmaktadır.
            </p>
          ) : null}
        </section>

        {session ? (
          viewMode === "table" ? (
            <EventDataTable
              items={result?.items ?? []}
              meta={
                result?.meta ?? { page: 1, limit: 10, total: 0, totalPages: 1 }
              }
              role={session.user.role}
              hasActiveFilters={hasActiveFilters}
              loading={loading}
              error={error}
              onRetry={fetchEvents}
              onClearFilters={clearFilters}
              onPageChange={(nextPage) => setPage(nextPage)}
              onEdit={(ev) => {
                setModalError(null);
                setEditTarget(ev);
              }}
              onRequestCancel={(ev) => {
                setModalError(null);
                setCancelTarget(ev);
              }}
              onRequestDelete={(ev) => {
                setModalError(null);
                setDeleteTarget(ev);
              }}
            />
          ) : (
            <EventCardGrid
              items={result?.items ?? []}
              meta={
                result?.meta ?? { page: 1, limit: 10, total: 0, totalPages: 1 }
              }
              role={session.user.role}
              hasActiveFilters={hasActiveFilters}
              loading={loading}
              error={error}
              onRetry={fetchEvents}
              onClearFilters={clearFilters}
              onPageChange={(nextPage) => setPage(nextPage)}
              onEdit={(ev) => {
                setModalError(null);
                setEditTarget(ev);
              }}
              onRequestCancel={(ev) => {
                setModalError(null);
                setCancelTarget(ev);
              }}
              onRequestDelete={(ev) => {
                setModalError(null);
                setDeleteTarget(ev);
              }}
            />
          )
        ) : null}

        <EventEditDialog
          open={Boolean(editTarget)}
          event={editTarget}
          loading={modalLoading}
          error={modalError}
          onSave={handleSaveEdit}
          onCancel={() => {
            if (!modalLoading) setEditTarget(null);
          }}
        />

        <CancelEventDialog
          open={Boolean(cancelTarget)}
          eventTitle={cancelTarget?.title ?? ""}
          loading={modalLoading}
          error={modalError}
          onConfirm={handleConfirmCancel}
          onCancel={() => {
            if (!modalLoading) setCancelTarget(null);
          }}
        />

        <DeleteEventDialog
          open={Boolean(deleteTarget)}
          event={deleteTarget}
          loading={modalLoading}
          error={modalError}
          onConfirm={handleConfirmDelete}
          onRequestCancelInstead={(ev) => {
            setDeleteTarget(null);
            setModalError(null);
            setCancelTarget(ev);
          }}
          onCancel={() => {
            if (!modalLoading) setDeleteTarget(null);
          }}
        />
      </PermissionGuard>
    </AdminLayout>
  );
}

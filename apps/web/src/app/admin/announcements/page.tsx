"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { useAdminAuth } from "@/components/admin/admin-auth-provider";
import {
  MegaphoneIcon,
  PinIcon,
  RefreshCwIcon,
} from "@/components/admin/admin-icons";
import { AdminLayout } from "@/components/admin/admin-layout";
import { AdminPageHeader } from "@/components/admin/admin-page-header";
import { AdminSkeleton } from "@/components/admin/admin-skeleton";
import { AdminStatCard } from "@/components/admin/admin-stat-card";
import { AdminStatusBadge } from "@/components/admin/admin-status-badge";
import {
  AdminForbiddenCard,
  PermissionGuard,
} from "@/components/admin/permission-guard";
import { AnnouncementCardGrid } from "@/components/admin/announcements/announcement-card-grid";
import { AnnouncementDataTable } from "@/components/admin/announcements/announcement-data-table";
import { DeleteAnnouncementDialog } from "@/components/admin/announcements/announcement-dialogs";
import { hasPermission } from "@/lib/admin/permissions";
import {
  deleteAdminAnnouncement,
  listAdminAnnouncements,
} from "@/lib/api/admin-announcements";
import { cn } from "@/lib/cn";
import type {
  AdminAnnouncementListItem,
  AdminAnnouncementListResult,
} from "@/types/announcement-admin";

export default function AdminAnnouncementsPage() {
  const { session } = useAdminAuth();

  const [viewMode, setViewMode] = useState<"table" | "cards">("table");
  const [searchInput, setSearchInput] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [page, setPage] = useState(1);

  const [result, setResult] = useState<AdminAnnouncementListResult | null>(
    null,
  );
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  const [deleteTarget, setDeleteTarget] =
    useState<AdminAnnouncementListItem | null>(null);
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

  const fetchAnnouncements = useCallback(async () => {
    if (!session || !hasPermission(session.user.role, "announcements:create")) {
      return;
    }

    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;
    const seq = ++reqSeqRef.current;

    setLoading(true);
    setError(null);

    try {
      const data = await listAdminAnnouncements({
        role: session.user.role,
        isDemo: session.isDemo,
        accessToken: session.accessToken,
        filters: {
          page,
          limit: 10,
          search: debouncedSearch,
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
          : "Duyurular yüklenirken bir hata oluştu.",
      );
    } finally {
      if (seq === reqSeqRef.current) {
        setLoading(false);
      }
    }
  }, [session, page, debouncedSearch]);

  useEffect(() => {
    fetchAnnouncements();
    return () => abortRef.current?.abort();
  }, [fetchAnnouncements]);

  const handleConfirmDelete = async () => {
    if (!session || !deleteTarget) return;
    setModalLoading(true);
    setModalError(null);
    try {
      await deleteAdminAnnouncement({
        id: deleteTarget.id,
        role: session.user.role,
        isDemo: session.isDemo,
        accessToken: session.accessToken,
      });
      setFeedback({
        type: "success",
        message: "Duyuru silindi.",
      });
      setDeleteTarget(null);
      await fetchAnnouncements();
    } catch (err) {
      setModalError(
        err instanceof Error ? err.message : "Duyuru silinemedi.",
      );
    } finally {
      setModalLoading(false);
    }
  };

  const clearSearch = () => {
    setSearchInput("");
    setDebouncedSearch("");
    setPage(1);
  };

  return (
    <AdminLayout
      breadcrumbs={[
        { label: "Yönetim Paneli", href: "/admin" },
        { label: "Duyuru Yönetimi" },
      ]}
    >
      <PermissionGuard
        permission="announcements:create"
        fallback={<AdminForbiddenCard />}
      >
        <AdminPageHeader
          title="Duyuru Yönetimi"
          description="Topluluk duyurularını oluşturun, yayınlayın ve yönetin."
          meta={
            result?.isMockData ? (
              <AdminStatusBadge label="Demo Veri" tone="warning" />
            ) : null
          }
          actions={
            <Link
              href="/admin/announcements/new"
              className="inline-flex items-center gap-2 rounded-[10px] bg-[#2878FF] px-4 py-2.5 text-sm font-semibold text-white transition-colors duration-150 hover:bg-[#438AFF]"
            >
              <MegaphoneIcon className="h-4 w-4" />
              <span>Yeni Duyuru</span>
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

        {/* İstatistik Kartları */}
        {loading ? (
          <div className="grid gap-4 sm:grid-cols-2">
            <AdminSkeleton className="h-[118px] w-full rounded-[16px]" />
            <AdminSkeleton className="h-[118px] w-full rounded-[16px]" />
          </div>
        ) : result ? (
          <section
            aria-label="Duyuru özet istatistikleri"
            className="grid gap-4 sm:grid-cols-2"
          >
            <AdminStatCard
              label="Toplam Duyuru"
              value={result.stats.total}
              accent="primary"
              icon={<MegaphoneIcon className="h-4 w-4" />}
            />
            {result.stats.pinned !== null ? (
              <AdminStatCard
                label="Sabitlenmiş Duyurular"
                value={result.stats.pinned}
                accent="warning"
                icon={<PinIcon className="h-4 w-4" />}
              />
            ) : null}
          </section>
        ) : null}

        {/* Araç Çubuğu */}
        <section
          aria-label="Duyuru arama ve görünüm ayarları"
          className="rounded-[16px] border border-[#1B2B43] bg-[#0D192B] p-4"
        >
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex-1 sm:max-w-md">
              <label htmlFor="announcement-search-input" className="sr-only">
                Duyuru başlığı veya içerik ara
              </label>
              <input
                id="announcement-search-input"
                type="search"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Duyuru başlığı veya içerik ara..."
                className="w-full rounded-[10px] border border-[#1B2B43] bg-[#081321] px-3.5 py-2 text-sm text-[#F5F9FF] placeholder:text-[#64748B] focus:border-[#2878FF] focus:outline-none"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {searchInput.trim() ? (
                <button
                  type="button"
                  onClick={clearSearch}
                  className="rounded-[10px] border border-[#1B2B43] bg-[#081321] px-3 py-2 text-xs font-medium text-[#A8B8CD] hover:border-[#304968] hover:text-[#F5F9FF]"
                >
                  Aramayı Temizle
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
                onClick={fetchAnnouncements}
                disabled={loading}
                aria-label="Duyuru listesini yenile"
                className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] border border-[#1B2B43] bg-[#081321] text-[#2DD4BF] hover:border-[#304968] disabled:opacity-50"
              >
                <RefreshCwIcon
                  className={cn("h-4 w-4", loading && "animate-spin")}
                />
              </button>
            </div>
          </div>
        </section>

        {session ? (
          viewMode === "table" ? (
            <AnnouncementDataTable
              items={result?.items ?? []}
              meta={
                result?.meta ?? { page: 1, limit: 10, total: 0, totalPages: 1 }
              }
              role={session.user.role}
              hasActiveSearch={Boolean(searchInput.trim())}
              loading={loading}
              error={error}
              onRetry={fetchAnnouncements}
              onClearSearch={clearSearch}
              onPageChange={(nextPage) => setPage(nextPage)}
              onRequestDelete={(item) => {
                setModalError(null);
                setDeleteTarget(item);
              }}
            />
          ) : (
            <AnnouncementCardGrid
              items={result?.items ?? []}
              meta={
                result?.meta ?? { page: 1, limit: 10, total: 0, totalPages: 1 }
              }
              role={session.user.role}
              hasActiveSearch={Boolean(searchInput.trim())}
              loading={loading}
              error={error}
              onRetry={fetchAnnouncements}
              onClearSearch={clearSearch}
              onPageChange={(nextPage) => setPage(nextPage)}
              onRequestDelete={(item) => {
                setModalError(null);
                setDeleteTarget(item);
              }}
            />
          )
        ) : null}

        <DeleteAnnouncementDialog
          open={Boolean(deleteTarget)}
          announcement={deleteTarget}
          loading={modalLoading}
          error={modalError}
          onConfirm={handleConfirmDelete}
          onCancel={() => {
            if (!modalLoading) setDeleteTarget(null);
          }}
        />
      </PermissionGuard>
    </AdminLayout>
  );
}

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
import { ApplicationDataTable } from "@/components/admin/applications/application-data-table";
import { ApplicationDetailDrawer } from "@/components/admin/applications/application-detail-drawer";
import { ApplicationStatistics } from "@/components/admin/applications/application-statistics";
import { hasPermission } from "@/lib/admin/permissions";
import {
  listAdminApplications,
  reviewAdminApplication,
} from "@/lib/api/admin-applications";
import { cn } from "@/lib/cn";
import type {
  AdminApplicationListItem,
  AdminApplicationListResult,
  ApplicationDecision,
} from "@/types/application-admin";
import type { ApplicationStatus, ApplicationType } from "@/types/community";

export default function AdminApplicationsPage() {
  const { session } = useAdminAuth();

  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState<10 | 20 | 50>(10);

  // Mevcut sayfa içi filtreler (gizlilik için URL'de saklanmaz)
  const [searchQuery, setSearchQuery] = useState("");
  const [typeFilter, setTypeFilter] = useState<ApplicationType | "ALL">("ALL");
  const [statusFilter, setStatusFilter] = useState<ApplicationStatus | "ALL">(
    "ALL",
  );

  const [result, setResult] = useState<AdminApplicationListResult | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  const [selectedApplication, setSelectedApplication] =
    useState<AdminApplicationListItem | null>(null);
  const [reviewSubmitting, setReviewSubmitting] = useState(false);
  const [reviewError, setReviewError] = useState<string | null>(null);

  const abortRef = useRef<AbortController | null>(null);
  const reqSeqRef = useRef(0);

  // Kullanıcı değiştiğinde veya çıkışta seçili başvuru durumunu temizle
  useEffect(() => {
    setSelectedApplication(null);
    setReviewError(null);
    setFeedback(null);
  }, [session?.user.id]);

  const fetchApplications = useCallback(async () => {
    if (!session || !hasPermission(session.user.role, "applications:view")) {
      return;
    }

    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;
    const seq = ++reqSeqRef.current;

    setLoading(true);
    setError(null);

    try {
      const data = await listAdminApplications({
        role: session.user.role,
        isDemo: session.isDemo,
        accessToken: session.accessToken,
        filters: { page, limit },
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
          : "Başvurular yüklenirken bir sorun oluştu.",
      );
    } finally {
      if (seq === reqSeqRef.current) {
        setLoading(false);
      }
    }
  }, [session, page, limit]);

  useEffect(() => {
    fetchApplications();
    return () => abortRef.current?.abort();
  }, [fetchApplications]);

  const filteredItems = useMemo(() => {
    const items = result?.items ?? [];
    const q = searchQuery.trim().toLocaleLowerCase("tr");

    return items.filter((item) => {
      if (typeFilter !== "ALL" && item.type !== typeFilter) return false;
      if (statusFilter !== "ALL" && item.status !== statusFilter) return false;
      if (q) {
        const match =
          item.fullName.toLocaleLowerCase("tr").includes(q) ||
          item.department.toLocaleLowerCase("tr").includes(q) ||
          (item.committee?.name.toLocaleLowerCase("tr").includes(q) ?? false);
        if (!match) return false;
      }
      return true;
    });
  }, [result?.items, searchQuery, typeFilter, statusFilter]);

  const hasActiveFilters =
    Boolean(searchQuery.trim()) ||
    typeFilter !== "ALL" ||
    statusFilter !== "ALL";

  const clearFilters = () => {
    setSearchQuery("");
    setTypeFilter("ALL");
    setStatusFilter("ALL");
  };

  const handleReviewSubmit = async (
    applicationId: string,
    decision: ApplicationDecision,
    reviewNote: string,
  ) => {
    if (!session || reviewSubmitting) return;
    setReviewSubmitting(true);
    setReviewError(null);
    setFeedback(null);

    try {
      const updated = await reviewAdminApplication({
        id: applicationId,
        role: session.user.role,
        isDemo: session.isDemo,
        accessToken: session.accessToken,
        input: {
          status: decision,
          ...(reviewNote ? { reviewNote } : {}),
        },
      });

      setFeedback({
        type: "success",
        message:
          decision === "APPROVED"
            ? "Başvuru başarıyla onaylandı."
            : "Başvuru reddedildi.",
      });

      setSelectedApplication((prev) =>
        prev && prev.id === applicationId
          ? {
              ...prev,
              status: updated.status,
              reviewNote: updated.reviewNote,
            }
          : prev,
      );

      await fetchApplications();
    } catch (err) {
      setReviewError(
        err instanceof Error
          ? err.message
          : "İşlem gerçekleştirilemedi. Lütfen tekrar deneyin.",
      );
    } finally {
      setReviewSubmitting(false);
    }
  };

  const isCommitteeLead = session?.user.role === "COMMITTEE_LEAD";

  return (
    <AdminLayout
      breadcrumbs={[
        { label: "Yönetim Paneli", href: "/admin" },
        { label: "Başvuru Yönetimi" },
      ]}
    >
      <PermissionGuard
        permission="applications:view"
        fallback={<AdminForbiddenCard />}
      >
        <AdminPageHeader
          title="Başvuru Yönetimi"
          description="Topluluk üyelik ve komite başvurularını inceleyin, değerlendirin ve yönetin."
          meta={
            result?.isMockData ? (
              <AdminStatusBadge label="Demo Veri" tone="warning" />
            ) : null
          }
        />

        {isCommitteeLead ? (
          <div className="rounded-[12px] border border-[#F59E0B]/35 bg-[#F59E0B]/10 px-4 py-3 text-xs leading-relaxed text-[#FCD34D]">
            Komite lideri rolü için salt okunur görüntüleme aktiftir. Kişisel
            e-posta adresleri gizlenir ve onay/ret işlemleri yalnızca yönetim
            kurulu veya süper yönetici tarafından yapılabilir.
          </div>
        ) : null}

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

        <ApplicationStatistics
          stats={result?.stats ?? null}
          loading={loading}
        />

        {/* Mevcut Sayfa Filtreleme Araç Çubuğu */}
        <section
          aria-label="Başvuru filtreleme"
          className="rounded-[16px] border border-[#1B2B43] bg-[#0D192B] p-4"
        >
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <label htmlFor="application-search-input" className="sr-only">
                Başvuru sahibi, bölüm veya komite ara
              </label>
              <input
                id="application-search-input"
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Başvuru sahibi, bölüm veya komite ara..."
                className="w-full rounded-[10px] border border-[#1B2B43] bg-[#081321] px-3.5 py-2 text-sm text-[#F5F9FF] placeholder:text-[#64748B] focus:border-[#2878FF] focus:outline-none"
              />
            </div>

            <div className="lg:col-span-3">
              <label htmlFor="application-type-filter" className="sr-only">
                Başvuru türü filtresi
              </label>
              <select
                id="application-type-filter"
                value={typeFilter}
                onChange={(e) =>
                  setTypeFilter(e.target.value as ApplicationType | "ALL")
                }
                className="w-full rounded-[10px] border border-[#1B2B43] bg-[#081321] px-3.5 py-2 text-sm text-[#F5F9FF] focus:border-[#2878FF] focus:outline-none"
              >
                <option value="ALL">Tüm Başvurular</option>
                <option value="MEMBERSHIP">Üyelik Başvuruları</option>
                <option value="COMMITTEE">Komite Başvuruları</option>
              </select>
            </div>

            <div className="lg:col-span-2">
              <label htmlFor="application-status-filter" className="sr-only">
                Başvuru durumu filtresi
              </label>
              <select
                id="application-status-filter"
                value={statusFilter}
                onChange={(e) =>
                  setStatusFilter(e.target.value as ApplicationStatus | "ALL")
                }
                className="w-full rounded-[10px] border border-[#1B2B43] bg-[#081321] px-3.5 py-2 text-sm text-[#F5F9FF] focus:border-[#2878FF] focus:outline-none"
              >
                <option value="ALL">Tüm Durumlar</option>
                <option value="PENDING">Beklemede</option>
                <option value="APPROVED">Onaylandı</option>
                <option value="REJECTED">Reddedildi</option>
              </select>
            </div>

            <div className="flex items-center justify-end gap-2 lg:col-span-2">
              {hasActiveFilters ? (
                <button
                  type="button"
                  onClick={clearFilters}
                  className="rounded-[10px] border border-[#1B2B43] bg-[#081321] px-3 py-2 text-xs font-medium text-[#A8B8CD] hover:border-[#304968] hover:text-[#F5F9FF]"
                >
                  Filtreleri Temizle
                </button>
              ) : null}
              <button
                type="button"
                onClick={fetchApplications}
                disabled={loading}
                aria-label="Başvuru listesini yenile"
                className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] border border-[#1B2B43] bg-[#081321] text-[#2DD4BF] hover:border-[#304968] disabled:opacity-50"
              >
                <RefreshCwIcon
                  className={cn("h-4 w-4", loading && "animate-spin")}
                />
              </button>
            </div>
          </div>

          <p className="mt-2.5 text-[11px] text-[#A8B8CD]">
            Yalnızca mevcut sayfada filtreleniyor.
          </p>
        </section>

        {session ? (
          <ApplicationDataTable
            items={filteredItems}
            meta={
              result?.meta ?? {
                page: 1,
                limit: 10,
                total: 0,
                totalPages: 1,
              }
            }
            role={session.user.role}
            hasActiveFilters={hasActiveFilters}
            loading={loading}
            error={error}
            onRetry={fetchApplications}
            onClearFilters={clearFilters}
            onPageChange={(nextPage) => setPage(nextPage)}
            onLimitChange={(nextLimit) => {
              setLimit(nextLimit);
              setPage(1);
            }}
            onSelectApplication={(app) => {
              setReviewError(null);
              setSelectedApplication(app);
            }}
          />
        ) : null}

        {session ? (
          <ApplicationDetailDrawer
            application={selectedApplication}
            role={session.user.role}
            submitting={reviewSubmitting}
            submitError={reviewError}
            onClose={() => setSelectedApplication(null)}
            onReviewSubmit={handleReviewSubmit}
          />
        ) : null}
      </PermissionGuard>
    </AdminLayout>
  );
}

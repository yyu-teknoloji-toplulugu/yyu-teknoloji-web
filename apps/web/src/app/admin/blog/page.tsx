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
import { BlogDataTable } from "@/components/admin/blog/blog-data-table";
import {
  DeleteArticleDialog,
  PublishConfirmationDialog,
} from "@/components/admin/blog/blog-dialogs";
import { BlogStatistics } from "@/components/admin/blog/blog-statistics";
import { hasPermission } from "@/lib/admin/permissions";
import {
  deleteAdminBlogPost,
  listAdminBlogCategories,
  listAdminBlogPosts,
  updateAdminBlogPost,
} from "@/lib/api/blog-admin";
import { cn } from "@/lib/cn";
import type { BlogPostStatus } from "@/types/admin";
import type {
  AdminBlogListResult,
  AdminBlogPostDetail,
  BlogCategoryOption,
  BlogSortOption,
} from "@/types/blog-admin";

export default function AdminBlogPage() {
  const { session } = useAdminAuth();

  const [searchInput, setSearchInput] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<BlogPostStatus | "ALL">(
    "ALL",
  );
  const [categoryFilter, setCategoryFilter] = useState<string>("ALL");
  const [sortOption, setSortOption] = useState<BlogSortOption>("updated_desc");
  const [page, setPage] = useState(1);

  const [categories, setCategories] = useState<BlogCategoryOption[]>([]);
  const [result, setResult] = useState<AdminBlogListResult | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  const [actionLoadingId, setActionLoadingId] = useState<string | null>(null);
  const [publishTarget, setPublishTarget] =
    useState<AdminBlogPostDetail | null>(null);
  const [deleteTarget, setDeleteTarget] =
    useState<AdminBlogPostDetail | null>(null);
  const [modalLoading, setModalLoading] = useState(false);
  const [modalError, setModalError] = useState<string | null>(null);

  const abortRef = useRef<AbortController | null>(null);
  const reqSeqRef = useRef(0);

  // 300ms arama debounce
  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedSearch(searchInput);
      setPage(1);
    }, 300);
    return () => window.clearTimeout(timer);
  }, [searchInput]);

  useEffect(() => {
    if (!session || !hasPermission(session.user.role, "blog:view")) return;
    let active = true;
    listAdminBlogCategories(session.isDemo).then((items) => {
      if (active) setCategories(items);
    });
    return () => {
      active = false;
    };
  }, [session]);

  const fetchPosts = useCallback(async () => {
    if (!session || !hasPermission(session.user.role, "blog:view")) return;

    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;
    const seq = ++reqSeqRef.current;

    setLoading(true);
    setError(null);

    try {
      const data = await listAdminBlogPosts({
        role: session.user.role,
        userId: session.user.id,
        isDemo: session.isDemo,
        accessToken: session.accessToken,
        params: {
          page,
          limit: 10,
          search: debouncedSearch,
          status: statusFilter,
          categoryId: categoryFilter,
          sort: sortOption,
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
          : "Blog yazıları yüklenirken bir hata oluştu.",
      );
    } finally {
      if (seq === reqSeqRef.current) {
        setLoading(false);
      }
    }
  }, [
    session,
    page,
    debouncedSearch,
    statusFilter,
    categoryFilter,
    sortOption,
  ]);

  useEffect(() => {
    fetchPosts();
    return () => abortRef.current?.abort();
  }, [fetchPosts]);

  const handleSubmitForReview = async (post: AdminBlogPostDetail) => {
    if (!session) return;
    setActionLoadingId(post.id);
    setFeedback(null);
    try {
      await updateAdminBlogPost({
        id: post.id,
        role: session.user.role,
        userId: session.user.id,
        isDemo: session.isDemo,
        accessToken: session.accessToken,
        input: { status: "IN_REVIEW" },
      });
      setFeedback({
        type: "success",
        message: `"${post.title}" incelemeye gönderildi.`,
      });
      await fetchPosts();
    } catch (err) {
      setFeedback({
        type: "error",
        message:
          err instanceof Error ? err.message : "İşlem tamamlanamadı.",
      });
    } finally {
      setActionLoadingId(null);
    }
  };

  const handleConfirmPublish = async () => {
    if (!session || !publishTarget) return;
    setModalLoading(true);
    setModalError(null);
    try {
      await updateAdminBlogPost({
        id: publishTarget.id,
        role: session.user.role,
        userId: session.user.id,
        isDemo: session.isDemo,
        accessToken: session.accessToken,
        input: { status: "PUBLISHED" },
      });
      setFeedback({
        type: "success",
        message: `"${publishTarget.title}" başarıyla yayınlandı.`,
      });
      setPublishTarget(null);
      await fetchPosts();
    } catch (err) {
      setModalError(
        err instanceof Error ? err.message : "Yayınlama işlemi başarısız.",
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
      await deleteAdminBlogPost({
        id: deleteTarget.id,
        role: session.user.role,
        isDemo: session.isDemo,
        accessToken: session.accessToken,
      });
      setFeedback({
        type: "success",
        message: `"${deleteTarget.title}" silindi.`,
      });
      setDeleteTarget(null);
      await fetchPosts();
    } catch (err) {
      setModalError(
        err instanceof Error ? err.message : "Silme işlemi başarısız.",
      );
    } finally {
      setModalLoading(false);
    }
  };

  const hasActiveFilters =
    Boolean(searchInput.trim()) ||
    statusFilter !== "ALL" ||
    categoryFilter !== "ALL" ||
    sortOption !== "updated_desc";

  const clearFilters = () => {
    setSearchInput("");
    setDebouncedSearch("");
    setStatusFilter("ALL");
    setCategoryFilter("ALL");
    setSortOption("updated_desc");
    setPage(1);
  };

  return (
    <AdminLayout
      breadcrumbs={[
        { label: "Yönetim Paneli", href: "/admin" },
        { label: "Blog Yönetimi" },
      ]}
    >
      <PermissionGuard
        permission="blog:view"
        fallback={<AdminForbiddenCard />}
      >
        <AdminPageHeader
          title="Blog Yönetimi"
          description="Topluluğun teknik yazılarını oluşturun, düzenleyin ve yayın süreçlerini yönetin."
          meta={
            result?.isMockData ? (
              <AdminStatusBadge label="Demo Veri" tone="warning" />
            ) : null
          }
          actions={
            session && hasPermission(session.user.role, "blog:create") ? (
              <Link
                href="/admin/blog/new"
                className="inline-flex items-center gap-2 rounded-[10px] bg-[#2878FF] px-4 py-2.5 text-sm font-semibold text-white transition-colors duration-150 hover:bg-[#438AFF]"
              >
                <PlusIcon className="h-4 w-4" />
                <span>Yeni Yazı</span>
              </Link>
            ) : null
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

        <BlogStatistics stats={result?.stats ?? null} loading={loading} />

        {/* Araç Çubuğu ve Filtreler */}
        <section
          aria-label="Arama ve filtreleme"
          className="rounded-[16px] border border-[#1B2B43] bg-[#0D192B] p-4"
        >
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-12">
            <div className="lg:col-span-4">
              <label htmlFor="blog-search-input" className="sr-only">
                Yazı başlığı veya içerik ara
              </label>
              <input
                id="blog-search-input"
                type="search"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Yazı başlığı veya içerik ara..."
                className="w-full rounded-[10px] border border-[#1B2B43] bg-[#081321] px-3.5 py-2 text-sm text-[#F5F9FF] placeholder:text-[#64748B] focus:border-[#2878FF] focus:outline-none"
              />
            </div>

            <div className="lg:col-span-2">
              <label htmlFor="blog-status-filter" className="sr-only">
                Durum filtresi
              </label>
              <select
                id="blog-status-filter"
                value={statusFilter}
                onChange={(e) => {
                  setStatusFilter(e.target.value as BlogPostStatus | "ALL");
                  setPage(1);
                }}
                className="w-full rounded-[10px] border border-[#1B2B43] bg-[#081321] px-3 py-2 text-sm text-[#F5F9FF] focus:border-[#2878FF] focus:outline-none"
              >
                <option value="ALL">Tüm Durumlar</option>
                <option value="DRAFT">Taslak</option>
                <option value="IN_REVIEW">İncelemede</option>
                <option value="PUBLISHED">Yayında</option>
              </select>
            </div>

            <div className="lg:col-span-2">
              <label htmlFor="blog-category-filter" className="sr-only">
                Kategori filtresi
              </label>
              <select
                id="blog-category-filter"
                value={categoryFilter}
                onChange={(e) => {
                  setCategoryFilter(e.target.value);
                  setPage(1);
                }}
                className="w-full rounded-[10px] border border-[#1B2B43] bg-[#081321] px-3 py-2 text-sm text-[#F5F9FF] focus:border-[#2878FF] focus:outline-none"
              >
                <option value="ALL">Tüm Kategoriler</option>
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="lg:col-span-2">
              <label htmlFor="blog-sort-select" className="sr-only">
                Sıralama
              </label>
              <select
                id="blog-sort-select"
                value={sortOption}
                onChange={(e) => {
                  setSortOption(e.target.value as BlogSortOption);
                  setPage(1);
                }}
                className="w-full rounded-[10px] border border-[#1B2B43] bg-[#081321] px-3 py-2 text-sm text-[#F5F9FF] focus:border-[#2878FF] focus:outline-none"
              >
                <option value="updated_desc">Son güncellenen</option>
                <option value="newest">En yeni</option>
                <option value="oldest">En eski</option>
                <option value="title_asc">Başlığa göre</option>
              </select>
            </div>

            <div className="flex items-center justify-end gap-2 lg:col-span-2">
              {hasActiveFilters ? (
                <button
                  type="button"
                  onClick={clearFilters}
                  className="rounded-[10px] border border-[#1B2B43] bg-[#081321] px-3 py-2 text-xs font-medium text-[#A8B8CD] transition-colors duration-150 hover:border-[#304968] hover:text-[#F5F9FF]"
                >
                  Filtreleri Temizle
                </button>
              ) : null}
              <button
                type="button"
                onClick={fetchPosts}
                disabled={loading}
                aria-label="Listeyi yenile"
                className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] border border-[#1B2B43] bg-[#081321] text-[#2DD4BF] transition-colors duration-150 hover:border-[#304968] disabled:opacity-50"
              >
                <RefreshCwIcon
                  className={cn("h-4 w-4", loading && "animate-spin")}
                />
              </button>
            </div>
          </div>

          {result?.clientFilteredNotice ? (
            <p className="mt-2.5 text-[11px] text-[#A8B8CD]">
              Not: Durum ve kategori filtreleri mevcut yüklenen sayfa üzerinde
              uygulanmaktadır.
            </p>
          ) : null}
        </section>

        {session ? (
          <BlogDataTable
            items={result?.items ?? []}
            meta={
              result?.meta ?? {
                page: 1,
                limit: 10,
                total: 0,
                totalPages: 1,
              }
            }
            role={session.user.role}
            userId={session.user.id}
            hasActiveFilters={hasActiveFilters}
            loading={loading}
            error={error}
            actionLoadingId={actionLoadingId}
            onRetry={fetchPosts}
            onClearFilters={clearFilters}
            onPageChange={(nextPage) => setPage(nextPage)}
            onSubmitForReview={handleSubmitForReview}
            onRequestPublish={(post) => {
              setModalError(null);
              setPublishTarget(post);
            }}
            onRequestDelete={(post) => {
              setModalError(null);
              setDeleteTarget(post);
            }}
          />
        ) : null}

        <PublishConfirmationDialog
          open={Boolean(publishTarget)}
          articleTitle={publishTarget?.title ?? ""}
          loading={modalLoading}
          error={modalError}
          onConfirm={handleConfirmPublish}
          onCancel={() => {
            if (!modalLoading) setPublishTarget(null);
          }}
        />

        <DeleteArticleDialog
          open={Boolean(deleteTarget)}
          articleTitle={deleteTarget?.title ?? ""}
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

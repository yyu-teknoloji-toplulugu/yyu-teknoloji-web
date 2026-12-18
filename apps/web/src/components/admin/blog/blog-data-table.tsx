"use client";

import Link from "next/link";
import { AdminEmptyState } from "@/components/admin/admin-empty-state";
import { AdminErrorState } from "@/components/admin/admin-error-state";
import { AdminSkeleton } from "@/components/admin/admin-skeleton";
import { hasPermission } from "@/lib/admin/permissions";
import type { UserRole } from "@/types/admin";
import type { AdminBlogPostDetail } from "@/types/blog-admin";
import type { PaginationMeta } from "@/types/event";
import { BlogStatusBadge } from "./blog-status-badge";

function getInitials(fullName: string): string {
  const parts = fullName.split(" ").filter(Boolean);
  if (parts.length === 0) return "YZ";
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

interface BlogDataTableProps {
  items: AdminBlogPostDetail[];
  meta: PaginationMeta;
  role: UserRole;
  userId: string;
  hasActiveFilters: boolean;
  loading: boolean;
  error: string | null;
  actionLoadingId: string | null;
  onRetry: () => void;
  onClearFilters: () => void;
  onPageChange: (nextPage: number) => void;
  onSubmitForReview: (post: AdminBlogPostDetail) => void;
  onRequestPublish: (post: AdminBlogPostDetail) => void;
  onRequestDelete: (post: AdminBlogPostDetail) => void;
}

export function BlogDataTable({
  items,
  meta,
  role,
  userId,
  hasActiveFilters,
  loading,
  error,
  actionLoadingId,
  onRetry,
  onClearFilters,
  onPageChange,
  onSubmitForReview,
  onRequestPublish,
  onRequestDelete,
}: BlogDataTableProps) {
  const canEdit = hasPermission(role, "blog:edit");
  const canPublish = hasPermission(role, "blog:publish");
  const canDelete = hasPermission(role, "blog:delete");

  const canModifyPost = (post: AdminBlogPostDetail) =>
    canEdit && (role !== "EDITOR" || post.author.id === userId);

  if (loading) {
    return (
      <div className="space-y-3 rounded-[16px] border border-[#1B2B43] bg-[#0D192B] p-5">
        <AdminSkeleton className="h-12 w-full rounded-[10px]" />
        <AdminSkeleton className="h-14 w-full rounded-[10px]" />
        <AdminSkeleton className="h-14 w-full rounded-[10px]" />
        <AdminSkeleton className="h-14 w-full rounded-[10px]" />
      </div>
    );
  }

  if (error) {
    return <AdminErrorState message={error} onRetry={onRetry} />;
  }

  if (items.length === 0) {
    return (
      <AdminEmptyState
        title={
          hasActiveFilters
            ? "Arama kriterlerine uygun yazı bulunamadı"
            : "Henüz blog yazısı bulunmuyor"
        }
        description={
          hasActiveFilters
            ? "Farklı anahtar kelimeler deneyin veya aktif filtreleri temizleyin."
            : "Yeni bir teknik yazı taslağı oluşturarak içerik üretmeye başlayabilirsiniz."
        }
        action={
          hasActiveFilters ? (
            <button
              type="button"
              onClick={onClearFilters}
              className="rounded-[10px] border border-[#1B2B43] bg-[#0D192B] px-4 py-2 text-xs font-medium text-[#F5F9FF] transition-colors duration-150 hover:border-[#304968]"
            >
              Filtreleri Temizle
            </button>
          ) : null
        }
      />
    );
  }

  return (
    <div className="space-y-4">
      {/* Masaüstü Tablo Görünümü */}
      <div className="hidden overflow-hidden rounded-[16px] border border-[#1B2B43] bg-[#0D192B] md:block">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-[#1B2B43] bg-[#081321] text-xs font-semibold uppercase tracking-wider text-[#A8B8CD]">
                <th className="px-5 py-3.5">Yazı Başlığı</th>
                <th className="px-4 py-3.5">Kategori</th>
                <th className="px-4 py-3.5">Yazar</th>
                <th className="px-4 py-3.5">Durum</th>
                <th className="px-4 py-3.5">Son Güncelleme</th>
                <th className="px-5 py-3.5 text-right">İşlemler</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1B2B43]/80">
              {items.map((post) => {
                const editable = canModifyPost(post);
                const isBusy = actionLoadingId === post.id;
                return (
                  <tr
                    key={post.id}
                    className="transition-colors duration-150 hover:bg-[#112039]/60"
                  >
                    <td className="max-w-xs px-5 py-4">
                      <p className="truncate font-medium text-[#F5F9FF]">
                        {post.title}
                      </p>
                      <p className="mt-0.5 truncate font-mono text-[11px] text-[#2DD4BF]">
                        /{post.slug}
                      </p>
                    </td>
                    <td className="px-4 py-4 text-xs text-[#A8B8CD]">
                      {post.category?.name ?? "Kategorisiz"}
                    </td>
                    <td className="px-4 py-4">
                      <div className="flex items-center gap-2">
                        <span
                          aria-hidden="true"
                          className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-[#1B2B43] bg-[#081321] font-mono text-[11px] font-semibold text-[#2DD4BF]"
                        >
                          {getInitials(post.author?.fullName ?? "Yazar")}
                        </span>
                        <span className="max-w-[140px] truncate text-xs text-[#F5F9FF]">
                          {post.author?.fullName ?? "Yazar"}
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-4">
                      <BlogStatusBadge status={post.status} />
                    </td>
                    <td className="px-4 py-4 font-mono text-xs text-[#A8B8CD]">
                      {formatDate(post.updatedAt)}
                    </td>
                    <td className="px-5 py-4 text-right">
                      <div className="inline-flex flex-wrap items-center justify-end gap-1.5">
                        <Link
                          href={`/admin/blog/${post.id}/preview`}
                          className="rounded-lg border border-[#1B2B43] bg-[#081321] px-2.5 py-1.5 text-xs font-medium text-[#A8B8CD] transition-colors duration-150 hover:border-[#304968] hover:text-[#F5F9FF]"
                        >
                          Önizle
                        </Link>
                        {editable ? (
                          <Link
                            href={`/admin/blog/${post.id}/edit`}
                            className="rounded-lg border border-[#1B2B43] bg-[#081321] px-2.5 py-1.5 text-xs font-medium text-[#F5F9FF] transition-colors duration-150 hover:border-[#2878FF]/60"
                          >
                            Düzenle
                          </Link>
                        ) : null}
                        {editable && post.status === "DRAFT" ? (
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => onSubmitForReview(post)}
                            className="rounded-lg border border-[#F59E0B]/40 bg-[#F59E0B]/10 px-2.5 py-1.5 text-xs font-medium text-[#FCD34D] transition-colors duration-150 hover:bg-[#F59E0B]/20 disabled:opacity-50"
                          >
                            İncelemeye Gönder
                          </button>
                        ) : null}
                        {canPublish && post.status !== "PUBLISHED" ? (
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => onRequestPublish(post)}
                            className="rounded-lg bg-[#2878FF] px-2.5 py-1.5 text-xs font-semibold text-white transition-colors duration-150 hover:bg-[#438AFF] disabled:opacity-50"
                          >
                            Yayınla
                          </button>
                        ) : null}
                        {canDelete ? (
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => onRequestDelete(post)}
                            className="rounded-lg border border-[#EF4444]/40 bg-[#EF4444]/10 px-2.5 py-1.5 text-xs font-medium text-[#FCA5A5] transition-colors duration-150 hover:bg-[#EF4444]/20 disabled:opacity-50"
                          >
                            Sil
                          </button>
                        ) : null}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Mobil Kart Görünümü */}
      <div className="space-y-3 md:hidden">
        {items.map((post) => {
          const editable = canModifyPost(post);
          const isBusy = actionLoadingId === post.id;
          return (
            <article
              key={post.id}
              className="rounded-[14px] border border-[#1B2B43] bg-[#0D192B] p-4 space-y-3"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <h3 className="text-sm font-semibold text-[#F5F9FF]">
                    {post.title}
                  </h3>
                  <p className="mt-0.5 truncate font-mono text-[11px] text-[#2DD4BF]">
                    /{post.slug}
                  </p>
                </div>
                <BlogStatusBadge status={post.status} className="shrink-0" />
              </div>

              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#A8B8CD]">
                <span>{post.author?.fullName ?? "Yazar"}</span>
                <span>·</span>
                <span>{post.category?.name ?? "Kategorisiz"}</span>
                <span>·</span>
                <span className="font-mono">{formatDate(post.updatedAt)}</span>
              </div>

              <div className="flex flex-wrap items-center gap-2 border-t border-[#1B2B43] pt-3">
                <Link
                  href={`/admin/blog/${post.id}/preview`}
                  className="rounded-lg border border-[#1B2B43] bg-[#081321] px-3 py-1.5 text-xs font-medium text-[#A8B8CD]"
                >
                  Önizle
                </Link>
                {editable ? (
                  <Link
                    href={`/admin/blog/${post.id}/edit`}
                    className="rounded-lg border border-[#1B2B43] bg-[#081321] px-3 py-1.5 text-xs font-medium text-[#F5F9FF]"
                  >
                    Düzenle
                  </Link>
                ) : null}
                {editable && post.status === "DRAFT" ? (
                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => onSubmitForReview(post)}
                    className="rounded-lg border border-[#F59E0B]/40 bg-[#F59E0B]/10 px-3 py-1.5 text-xs font-medium text-[#FCD34D]"
                  >
                    İncelemeye Gönder
                  </button>
                ) : null}
                {canPublish && post.status !== "PUBLISHED" ? (
                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => onRequestPublish(post)}
                    className="rounded-lg bg-[#2878FF] px-3 py-1.5 text-xs font-semibold text-white"
                  >
                    Yayınla
                  </button>
                ) : null}
                {canDelete ? (
                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => onRequestDelete(post)}
                    className="rounded-lg border border-[#EF4444]/40 bg-[#EF4444]/10 px-3 py-1.5 text-xs font-medium text-[#FCA5A5]"
                  >
                    Sil
                  </button>
                ) : null}
              </div>
            </article>
          );
        })}
      </div>

      {/* Sayfalama */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-[14px] border border-[#1B2B43] bg-[#0D192B] px-4 py-3 text-xs text-[#A8B8CD]">
        <p>
          Toplam <span className="font-mono font-semibold text-[#F5F9FF]">{meta.total}</span> yazı · Sayfa{" "}
          <span className="font-mono font-semibold text-[#F5F9FF]">{meta.page}</span> /{" "}
          <span className="font-mono font-semibold text-[#F5F9FF]">{meta.totalPages}</span>
        </p>
        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={meta.page <= 1}
            onClick={() => onPageChange(meta.page - 1)}
            className="rounded-lg border border-[#1B2B43] bg-[#081321] px-3 py-1.5 font-medium text-[#F5F9FF] transition-colors duration-150 hover:border-[#304968] disabled:cursor-not-allowed disabled:opacity-40"
          >
            Önceki
          </button>
          <button
            type="button"
            disabled={meta.page >= meta.totalPages}
            onClick={() => onPageChange(meta.page + 1)}
            className="rounded-lg border border-[#1B2B43] bg-[#081321] px-3 py-1.5 font-medium text-[#F5F9FF] transition-colors duration-150 hover:border-[#304968] disabled:cursor-not-allowed disabled:opacity-40"
          >
            Sonraki
          </button>
        </div>
      </div>
    </div>
  );
}

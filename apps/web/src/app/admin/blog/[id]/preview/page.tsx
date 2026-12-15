"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { useAdminAuth } from "@/components/admin/admin-auth-provider";
import { AdminErrorState } from "@/components/admin/admin-error-state";
import { AdminLayout } from "@/components/admin/admin-layout";
import { AdminSkeleton } from "@/components/admin/admin-skeleton";
import {
  AdminForbiddenCard,
  PermissionGuard,
} from "@/components/admin/permission-guard";
import { BlogStatusBadge } from "@/components/admin/blog/blog-status-badge";
import { MarkdownPreview } from "@/components/admin/blog/markdown-preview";
import { hasPermission } from "@/lib/admin/permissions";
import { getAdminBlogPostById } from "@/lib/api/blog-admin";
import type { AdminBlogPostDetail } from "@/types/blog-admin";

export default function PreviewAdminBlogPage() {
  const params = useParams<{ id: string }>();
  const { session } = useAdminAuth();
  const [post, setPost] = useState<AdminBlogPostDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadPost = useCallback(async () => {
    if (!session || !params?.id) return;
    setLoading(true);
    setError(null);
    try {
      const data = await getAdminBlogPostById({
        id: params.id,
        role: session.user.role,
        userId: session.user.id,
        isDemo: session.isDemo,
      });
      setPost(data);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Önizleme yüklenemedi.",
      );
    } finally {
      setLoading(false);
    }
  }, [session, params?.id]);

  useEffect(() => {
    loadPost();
  }, [loadPost]);

  const canEdit =
    session &&
    post &&
    hasPermission(session.user.role, "blog:edit") &&
    (session.user.role !== "EDITOR" || post.author.id === session.user.id);

  return (
    <AdminLayout
      breadcrumbs={[
        { label: "Yönetim Paneli", href: "/admin" },
        { label: "Blog Yönetimi", href: "/admin/blog" },
        { label: "Yazı Önizleme" },
      ]}
    >
      <PermissionGuard
        permission="blog:view"
        fallback={<AdminForbiddenCard />}
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link
            href="/admin/blog"
            className="inline-flex items-center gap-1.5 rounded-[10px] border border-[#1B2B43] bg-[#0D192B] px-3.5 py-2 text-xs font-medium text-[#A8B8CD] transition-colors duration-150 hover:border-[#304968] hover:text-[#F5F9FF]"
          >
            ← Blog Yönetimine Dön
          </Link>

          {canEdit && post ? (
            <Link
              href={`/admin/blog/${post.id}/edit`}
              className="rounded-[10px] bg-[#2878FF] px-4 py-2 text-xs font-semibold text-white transition-colors duration-150 hover:bg-[#438AFF]"
            >
              Yazıyı Düzenle
            </Link>
          ) : null}
        </div>

        {loading ? (
          <div className="space-y-4">
            <AdminSkeleton className="h-28 w-full rounded-[16px]" />
            <AdminSkeleton className="h-96 w-full rounded-[16px]" />
          </div>
        ) : error || !post ? (
          <AdminErrorState
            title="Önizleme Açılamadı"
            message={error ?? "İstenen yazı bulunamadı."}
            onRetry={loadPost}
          />
        ) : (
          <article className="mx-auto max-w-4xl space-y-6 rounded-[18px] border border-[#1B2B43] bg-[#0D192B] p-6 sm:p-8">
            <header className="space-y-4 border-b border-[#1B2B43] pb-6">
              <div className="flex flex-wrap items-center gap-2.5">
                <BlogStatusBadge status={post.status} />
                {post.category ? (
                  <span className="rounded-md border border-[#1B2B43] bg-[#081321] px-2.5 py-0.5 text-xs text-[#2DD4BF]">
                    {post.category.name}
                  </span>
                ) : null}
                <span className="font-mono text-xs text-[#A8B8CD]">
                  ~{post.readingTimeMinutes} dk okuma
                </span>
              </div>

              <h1 className="font-display text-2xl font-bold leading-tight tracking-tight text-[#F5F9FF] sm:text-3xl">
                {post.title}
              </h1>

              <p className="text-sm leading-relaxed text-[#A8B8CD]">
                {post.excerpt}
              </p>

              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#A8B8CD]">
                <span>
                  Yazar:{" "}
                  <strong className="font-medium text-[#F5F9FF]">
                    {post.author.fullName}
                  </strong>
                </span>
                <span className="font-mono">
                  Güncelleme:{" "}
                  {new Date(post.updatedAt).toLocaleString("tr-TR", {
                    timeZone: "Europe/Istanbul",
                  })}
                </span>
              </div>
            </header>

            <MarkdownPreview content={post.contentMd} />
          </article>
        )}
      </PermissionGuard>
    </AdminLayout>
  );
}

"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { useAdminAuth } from "@/components/admin/admin-auth-provider";
import { AdminErrorState } from "@/components/admin/admin-error-state";
import { AdminLayout } from "@/components/admin/admin-layout";
import { AdminPageHeader } from "@/components/admin/admin-page-header";
import { AdminSkeleton } from "@/components/admin/admin-skeleton";
import {
  AdminForbiddenCard,
  PermissionGuard,
} from "@/components/admin/permission-guard";
import { BlogEditor } from "@/components/admin/blog/blog-editor";
import { getAdminBlogPostById } from "@/lib/api/blog-admin";
import type { AdminBlogPostDetail } from "@/types/blog-admin";

export default function EditAdminBlogPage() {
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
        err instanceof Error ? err.message : "Blog yazısı yüklenemedi.",
      );
    } finally {
      setLoading(false);
    }
  }, [session, params?.id]);

  useEffect(() => {
    loadPost();
  }, [loadPost]);

  return (
    <AdminLayout
      breadcrumbs={[
        { label: "Yönetim Paneli", href: "/admin" },
        { label: "Blog Yönetimi", href: "/admin/blog" },
        { label: "Yazıyı Düzenle" },
      ]}
    >
      <PermissionGuard
        permission="blog:edit"
        fallback={<AdminForbiddenCard />}
      >
        <AdminPageHeader
          title="Yazıyı Düzenle"
          description="Mevcut blog yazısını güncelleyin veya yayın sürecini yönetin."
        />

        {loading ? (
          <div className="space-y-4">
            <AdminSkeleton className="h-32 w-full rounded-[16px]" />
            <AdminSkeleton className="h-96 w-full rounded-[16px]" />
          </div>
        ) : error || !post ? (
          <div className="space-y-4">
            <AdminErrorState
              title="Yazı Açılamadı"
              message={error ?? "İstenen yazı bulunamadı."}
              onRetry={loadPost}
            />
            <Link
              href="/admin/blog"
              className="inline-flex rounded-[10px] border border-[#1B2B43] bg-[#0D192B] px-4 py-2 text-xs font-medium text-[#F5F9FF] hover:border-[#304968]"
            >
              ← Blog Yönetimine Dön
            </Link>
          </div>
        ) : (
          <BlogEditor mode="edit" initialPost={post} />
        )}
      </PermissionGuard>
    </AdminLayout>
  );
}

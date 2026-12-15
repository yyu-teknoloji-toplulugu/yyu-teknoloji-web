"use client";

import { AdminLayout } from "@/components/admin/admin-layout";
import { AdminPageHeader } from "@/components/admin/admin-page-header";
import {
  AdminForbiddenCard,
  PermissionGuard,
} from "@/components/admin/permission-guard";
import { BlogEditor } from "@/components/admin/blog/blog-editor";

export default function NewAdminBlogPage() {
  return (
    <AdminLayout
      breadcrumbs={[
        { label: "Yönetim Paneli", href: "/admin" },
        { label: "Blog Yönetimi", href: "/admin/blog" },
        { label: "Yeni Yazı" },
      ]}
    >
      <PermissionGuard
        permission="blog:create"
        fallback={<AdminForbiddenCard />}
      >
        <AdminPageHeader
          title="Yeni Blog Yazısı"
          description="Markdown formatında yeni bir teknik yazı taslağı oluşturun."
        />
        <BlogEditor mode="create" />
      </PermissionGuard>
    </AdminLayout>
  );
}

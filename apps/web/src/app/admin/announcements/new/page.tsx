"use client";

import { AdminLayout } from "@/components/admin/admin-layout";
import { AdminPageHeader } from "@/components/admin/admin-page-header";
import {
  AdminForbiddenCard,
  PermissionGuard,
} from "@/components/admin/permission-guard";
import { AnnouncementForm } from "@/components/admin/announcements/announcement-form";

export default function NewAdminAnnouncementPage() {
  return (
    <AdminLayout
      breadcrumbs={[
        { label: "Yönetim Paneli", href: "/admin" },
        { label: "Duyuru Yönetimi", href: "/admin/announcements" },
        { label: "Yeni Duyuru Oluştur" },
      ]}
    >
      <PermissionGuard
        permission="announcements:create"
        fallback={<AdminForbiddenCard />}
      >
        <AdminPageHeader
          title="Yeni Duyuru Oluştur"
          description="Topluluk üyeleri için yeni bir duyuru hazırlayın ve canlı önizlemeyle kontrol edin."
        />
        <AnnouncementForm />
      </PermissionGuard>
    </AdminLayout>
  );
}

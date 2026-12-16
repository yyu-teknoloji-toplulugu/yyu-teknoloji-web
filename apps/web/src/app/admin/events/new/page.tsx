"use client";

import { AdminLayout } from "@/components/admin/admin-layout";
import { AdminPageHeader } from "@/components/admin/admin-page-header";
import {
  AdminForbiddenCard,
  PermissionGuard,
} from "@/components/admin/permission-guard";
import { EventForm } from "@/components/admin/events/event-form";

export default function NewAdminEventPage() {
  return (
    <AdminLayout
      breadcrumbs={[
        { label: "Yönetim Paneli", href: "/admin" },
        { label: "Etkinlik Yönetimi", href: "/admin/events" },
        { label: "Yeni Etkinlik Oluştur" },
      ]}
    >
      <PermissionGuard
        permission="events:manage"
        fallback={<AdminForbiddenCard />}
      >
        <AdminPageHeader
          title="Yeni Etkinlik Oluştur"
          description="Europe/Istanbul saat dilimine göre yeni bir topluluk etkinliği planlayın."
        />
        <EventForm />
      </PermissionGuard>
    </AdminLayout>
  );
}

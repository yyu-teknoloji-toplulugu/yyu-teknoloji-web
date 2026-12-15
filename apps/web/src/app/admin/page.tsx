"use client";

import { AdminLayout } from "@/components/admin/admin-layout";
import { AdminDashboard } from "@/components/admin/dashboard/admin-dashboard";

export default function AdminDashboardPage() {
  return (
    <AdminLayout
      breadcrumbs={[
        { label: "Yönetim Paneli", href: "/admin" },
        { label: "Genel Bakış" },
      ]}
    >
      <AdminDashboard />
    </AdminLayout>
  );
}

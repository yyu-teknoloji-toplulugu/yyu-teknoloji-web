"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { canAccessAdminPanel } from "@/lib/admin/permissions";
import { useAdminAuth } from "./admin-auth-provider";
import type { AdminBreadcrumbItem } from "./admin-breadcrumb";
import { AdminHeader } from "./admin-header";
import { AdminSidebar } from "./admin-sidebar";
import { AdminSkeleton } from "./admin-skeleton";
import { AdminForbiddenCard } from "./permission-guard";

interface AdminLayoutProps {
  breadcrumbs: AdminBreadcrumbItem[];
  children: ReactNode;
}

export function AdminLayout({ breadcrumbs, children }: AdminLayoutProps) {
  const router = useRouter();
  const { session, isReady, logout } = useAdminAuth();
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    if (isReady && !session) {
      router.replace("/admin/login");
    }
  }, [isReady, session, router]);

  useEffect(() => {
    if (!mobileOpen) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMobileOpen(false);
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [mobileOpen]);

  if (!isReady || !session) {
    return (
      <div className="flex min-h-screen bg-[#050A13] p-6">
        <div className="mx-auto w-full max-w-7xl space-y-6">
          <AdminSkeleton className="h-16 w-full" />
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <AdminSkeleton className="h-32 w-full" />
            <AdminSkeleton className="h-32 w-full" />
            <AdminSkeleton className="h-32 w-full" />
            <AdminSkeleton className="h-32 w-full" />
          </div>
          <AdminSkeleton className="h-64 w-full" />
        </div>
      </div>
    );
  }

  const handleLogout = async () => {
    await logout();
    router.replace("/admin/login");
  };

  if (!canAccessAdminPanel(session.user.role)) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#050A13] px-4 py-12">
        <AdminForbiddenCard onLogout={handleLogout} />
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-[#050A13] text-[#F5F9FF]">
      <AdminSidebar
        role={session.user.role}
        isCollapsed={isCollapsed}
        onToggleCollapse={() => setIsCollapsed((prev) => !prev)}
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
      />

      <div className="flex min-w-0 flex-1 flex-col overflow-x-hidden">
        <AdminHeader
          session={session}
          breadcrumbs={breadcrumbs}
          onOpenMobileMenu={() => setMobileOpen(true)}
          onLogout={handleLogout}
        />

        <main id="main-content" className="flex-1 px-4 py-6 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-7xl space-y-6">{children}</div>
        </main>
      </div>
    </div>
  );
}

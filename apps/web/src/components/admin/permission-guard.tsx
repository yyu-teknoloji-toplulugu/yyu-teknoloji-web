"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { hasPermission, type AdminPermission } from "@/lib/admin/permissions";
import { useAdminAuth } from "./admin-auth-provider";

interface AdminForbiddenCardProps {
  title?: string;
  description?: string;
  onLogout?: () => void;
}

export function AdminForbiddenCard({
  title = "403 — Bu Alan İçin Yetkiniz Bulunmuyor",
  description = "Hesabınızın rolü bu yönetim sayfasına veya işleme erişim iznine sahip değil. Yetki talebi için yönetim kurulu veya süper yönetici ile iletişime geçebilirsiniz.",
  onLogout,
}: AdminForbiddenCardProps) {
  return (
    <div className="mx-auto max-w-xl rounded-2xl border border-[#EF4444]/35 bg-[#0D192B] p-8 text-center">
      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl border border-[#EF4444]/40 bg-[#EF4444]/15 font-mono text-base font-bold text-[#FCA5A5]">
        403
      </div>
      <h1 className="mt-5 font-display text-xl font-bold text-[#F5F9FF] sm:text-2xl">
        {title}
      </h1>
      <p className="mt-2.5 text-sm leading-relaxed text-[#94A3B8]">
        {description}
      </p>
      <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
        <Link
          href="/"
          className="rounded-lg border border-[#1E3048] bg-[#081221] px-4 py-2 text-sm font-medium text-[#F5F9FF] transition-colors duration-200 hover:border-[#2C476B] hover:bg-[#13233B]"
        >
          Ana Siteye Dön
        </Link>
        {onLogout ? (
          <button
            type="button"
            onClick={onLogout}
            className="rounded-lg bg-[#2878FF] px-4 py-2 text-sm font-medium text-white transition-colors duration-200 hover:bg-[#1E63D8]"
          >
            Farklı Hesapla Giriş Yap
          </button>
        ) : null}
      </div>
    </div>
  );
}

interface PermissionGuardProps {
  permission: AdminPermission;
  children: ReactNode;
  fallback?: ReactNode;
}

export function PermissionGuard({
  permission,
  children,
  fallback = null,
}: PermissionGuardProps) {
  const { session } = useAdminAuth();
  const role = session?.user.role;

  if (!hasPermission(role, permission)) {
    return <>{fallback}</>;
  }

  return <>{children}</>;
}

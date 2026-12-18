"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ROLE_LABELS } from "@/lib/admin/permissions";
import type { AuthSession } from "@/types/admin";
import { AdminBreadcrumb, type AdminBreadcrumbItem } from "./admin-breadcrumb";
import {
  ChevronDownIcon,
  ExternalLinkIcon,
  LogOutIcon,
  MenuIcon,
} from "./admin-icons";
import { AdminStatusBadge } from "./admin-status-badge";

interface AdminHeaderProps {
  session: AuthSession;
  breadcrumbs: AdminBreadcrumbItem[];
  onOpenMobileMenu: () => void;
  onLogout: () => Promise<void>;
}

export function AdminHeader({
  session,
  breadcrumbs,
  onOpenMobileMenu,
  onLogout,
}: AdminHeaderProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!menuOpen) return;

    const handlePointerDown = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setMenuOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMenuOpen(false);
      }
    };

    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [menuOpen]);

  const roleLabel = ROLE_LABELS[session.user.role] ?? session.user.role;
  const initials = session.user.fullName
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join("");

  const currentPageTitle =
    breadcrumbs[breadcrumbs.length - 1]?.label ?? "Yönetim Paneli";

  return (
    <header className="sticky top-0 z-30 flex h-[72px] items-center justify-between gap-3 border-b border-[#1B2B43] bg-[#091321]/90 px-4 backdrop-blur-md sm:px-6">
      <div className="flex min-w-0 items-center gap-3">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          aria-label="Yönetim menüsünü aç"
          className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] border border-[#1B2B43] bg-[#0D192B] text-[#F5F9FF] transition-colors duration-150 hover:border-[#304968] lg:hidden"
        >
          <MenuIcon className="h-4 w-4" />
        </button>

        {/* Dar mobil ekranlarda yalnızca mevcut sayfa başlığını göster */}
        <span className="truncate text-sm font-semibold text-[#F5F9FF] sm:hidden">
          {currentPageTitle}
        </span>
        <div className="hidden min-w-0 truncate sm:block">
          <AdminBreadcrumb items={breadcrumbs} />
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-2 sm:gap-2.5">
        {session.isDemo ? (
          <>
            <span className="sm:hidden">
              <AdminStatusBadge label="DEMO" tone="warning" />
            </span>
            <span className="hidden sm:inline-flex">
              <AdminStatusBadge label="DEMO ORTAMI" tone="warning" />
            </span>
          </>
        ) : null}

        <span className="hidden md:inline-flex">
          <AdminStatusBadge label={roleLabel} tone="accent" />
        </span>

        <div className="relative" ref={menuRef}>
          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-expanded={menuOpen}
            aria-haspopup="menu"
            aria-label="Kullanıcı profil menüsü"
            className="flex items-center gap-2 rounded-[10px] border border-[#1B2B43] bg-[#0D192B] px-2 py-1.5 text-left transition-colors duration-150 hover:border-[#304968] sm:px-2.5"
          >
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#2878FF]/20 font-mono text-xs font-bold text-[#7FB0FF]">
              {initials || "YY"}
            </span>
            <span className="hidden max-w-[150px] truncate text-[13px] font-medium text-[#F5F9FF] sm:inline">
              {session.user.fullName}
            </span>
            <ChevronDownIcon className="h-3.5 w-3.5 text-[#A8B8CD]" />
          </button>

          {menuOpen ? (
            <div
              role="menu"
              className="yyu-admin-dropdown absolute right-0 mt-2 w-64 rounded-[14px] border border-[#1B2B43] bg-[#0D192B] p-2 shadow-2xl"
            >
              <div className="border-b border-[#1B2B43] px-3 py-2.5">
                <p className="truncate text-[13px] font-semibold text-[#F5F9FF]">
                  {session.user.fullName}
                </p>
                <p className="truncate text-xs text-[#A8B8CD]">
                  {session.user.email}
                </p>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  <AdminStatusBadge label={roleLabel} tone="accent" />
                </div>
              </div>

              <div className="mt-1.5 space-y-1">
                <Link
                  href="/"
                  role="menuitem"
                  onClick={() => setMenuOpen(false)}
                  className="flex items-center gap-2 rounded-lg px-3 py-2 text-[13px] font-medium text-[#A8B8CD] transition-colors duration-150 hover:bg-[#112039] hover:text-[#F5F9FF]"
                >
                  <ExternalLinkIcon className="h-4 w-4" />
                  <span>Ana Siteyi Görüntüle</span>
                </Link>
                <button
                  type="button"
                  role="menuitem"
                  onClick={async () => {
                    setMenuOpen(false);
                    await onLogout();
                  }}
                  className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-[13px] font-medium text-[#FCA5A5] transition-colors duration-150 hover:bg-[#EF4444]/15"
                >
                  <LogOutIcon className="h-4 w-4" />
                  <span>Oturumu Kapat</span>
                </button>
              </div>
            </div>
          ) : null}
        </div>
      </div>
    </header>
  );
}

"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { microInteractionConfig } from "@/lib/motion/interaction-config";

interface MobileNavigationProps {
  isOpen: boolean;
  onClose: () => void;
  returnFocusRef?: React.RefObject<HTMLButtonElement | null>;
}

const mobileLinks = [
  { href: "/", label: "Ana Sayfa" },
  { href: "/hakkimizda", label: "Hakkımızda & Komiteler" },
  { href: "/etkinlikler", label: "Etkinlikler" },
  { href: "/duyurular", label: "Duyurular" },
  { href: "/#blog", label: "Teknik Blog" },
  { href: "/basvuru", label: "Topluluğa Katıl" },
];

export function MobileNavigation({
  isOpen,
  onClose,
  returnFocusRef,
}: MobileNavigationProps) {
  const pathname = usePathname();
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const wasOpenRef = useRef(false);

  useEffect(() => {
    if (isOpen) {
      wasOpenRef.current = true;
      const prevOverflow = document.body.style.overflow;
      document.body.style.overflow = "hidden";

      const shell = document.querySelector(".campus-shell") as HTMLElement | null;
      if (shell) {
        shell.setAttribute("inert", "");
      }

      closeButtonRef.current?.focus();

      function handleKeyDown(event: KeyboardEvent) {
        if (event.key === "Escape") {
          onClose();
        }
      }

      document.addEventListener("keydown", handleKeyDown);
      return () => {
        document.removeEventListener("keydown", handleKeyDown);
        document.body.style.overflow = prevOverflow;
        if (shell) {
          shell.removeAttribute("inert");
        }
      };
    }

    if (wasOpenRef.current) {
      wasOpenRef.current = false;
      returnFocusRef?.current?.focus();
    }
  }, [isOpen, onClose, returnFocusRef]);

  if (!isOpen) {
    return null;
  }

  return (
    <div
      className="fixed inset-0 z-50 lg:hidden bg-black/70 backdrop-blur-sm transition-opacity duration-300"
      role="dialog"
      aria-modal="true"
      aria-label="Mobil navigasyon menüsü"
      onClick={onClose}
    >
      <div
        className="ml-auto flex h-full w-full max-w-xs flex-col justify-between border-l border-[var(--border-subtle)] bg-[var(--bg-secondary)] p-6 shadow-2xl"
        style={{
          paddingBottom: "max(1.5rem, env(safe-area-inset-bottom))",
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div>
          <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-4">
            <span className="font-bold text-[var(--text-primary)]">
              Van YYÜ Teknoloji
            </span>
            <button
              ref={closeButtonRef}
              type="button"
              onClick={onClose}
              aria-label="Menüyü kapat"
              className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full border border-[var(--border-subtle)] text-sm text-[var(--text-primary)] transition duration-200 hover:rotate-90 hover:border-[var(--accent-cyan)] cursor-pointer"
            >
              ✕
            </button>
          </div>
          <nav aria-label="Mobil menü" className="mt-6 flex flex-col gap-2">
            {mobileLinks.map((item, index) => {
              const isActive =
                item.href === "/"
                  ? pathname === "/"
                  : !item.href.startsWith("/#") &&
                    pathname.startsWith(item.href);
              const delay = Math.min(
                index * microInteractionConfig.mobileNav.staggerDelay,
                microInteractionConfig.mobileNav.maxStaggerDelay,
              );

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={isActive ? "page" : undefined}
                  onClick={onClose}
                  style={{ animationDelay: `${delay}ms` }}
                  className={`yyu-stagger flex min-h-[44px] items-center justify-between rounded-xl px-4 text-base font-medium transition active:scale-[0.98] ${
                    isActive
                      ? "bg-[var(--surface-elevated)] text-[var(--accent-mint)]"
                      : "text-[var(--text-secondary)] hover:bg-[var(--surface)] hover:text-[var(--accent-mint)]"
                  }`}
                >
                  <span>{item.label}</span>
                  {isActive && (
                    <span className="h-1.5 w-1.5 rounded-full bg-[var(--accent-mint)]" />
                  )}
                </Link>
              );
            })}
          </nav>
        </div>

        <p className="text-xs text-[var(--text-muted)]">
          Van Yüzüncü Yıl Üniversitesi Teknoloji Topluluğu
        </p>
      </div>
    </div>
  );
}

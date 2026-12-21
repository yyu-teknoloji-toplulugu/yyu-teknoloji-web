"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { useMemberAuth } from "@/components/auth/member-auth-provider";
import { Button } from "@/components/ui/button";
import { CommunityLogo } from "@/components/ui/community-logo";
import { microInteractionConfig } from "@/lib/motion/interaction-config";
import { scrollMotionConfig } from "@/lib/motion/scroll-config";
import {
  useInteractionPreferences,
  useNavbarScrollState,
} from "@/lib/motion/use-interactions";
import { MobileNavigation } from "./mobile-navigation";

type NavKey = "home" | "community" | "events" | "projects" | "explore" | "apply";
type DropdownKey = "community" | "explore" | null;

export function FloatingNavbar() {
  const pathname = usePathname();
  const scrolled = useNavbarScrollState();
  const { session, isLoading: authLoading, logout } = useMemberAuth();
  const [openDropdown, setOpenDropdown] = useState<DropdownKey>(null);
  const [closingDropdown, setClosingDropdown] = useState<DropdownKey>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [hoveredKey, setHoveredKey] = useState<NavKey | null>(null);
  const [indicator, setIndicator] = useState<{
    left: number;
    width: number;
    visible: boolean;
  }>({ left: 0, width: 0, visible: false });

  const headerRef = useRef<HTMLElement>(null);
  const navListRef = useRef<HTMLElement>(null);
  const scrollBarRef = useRef<HTMLSpanElement>(null);
  const { reducedMotion } = useInteractionPreferences();
  const mobileTriggerRef = useRef<HTMLButtonElement>(null);
  const communityTriggerRef = useRef<HTMLButtonElement>(null);
  const exploreTriggerRef = useRef<HTMLButtonElement>(null);
  const closeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const itemRefs = useRef<Record<NavKey, HTMLElement | null>>({
    home: null,
    community: null,
    events: null,
    projects: null,
    explore: null,
    apply: null,
  });

  const activeKey: NavKey =
    pathname === "/"
      ? "home"
      : pathname.startsWith("/hakkimizda")
        ? "community"
        : pathname.startsWith("/etkinlikler")
          ? "events"
          : pathname.startsWith("/projeler")
            ? "projects"
            : pathname.startsWith("/duyurular") || pathname.startsWith("/blog")
              ? "explore"
              : pathname.startsWith("/basvuru")
                ? "apply"
                : "home";

  const targetKey = hoveredKey ?? activeKey;

  const updateIndicator = useCallback(() => {
    const navEl = navListRef.current;
    const targetEl = itemRefs.current[targetKey];
    if (!navEl || !targetEl) {
      setIndicator((prev) => ({ ...prev, visible: false }));
      return;
    }

    const navRect = navEl.getBoundingClientRect();
    const targetRect = targetEl.getBoundingClientRect();
    setIndicator({
      left: targetRect.left - navRect.left,
      width: targetRect.width,
      visible: true,
    });
  }, [targetKey]);

  useEffect(() => {
    updateIndicator();
    window.addEventListener("resize", updateIndicator);
    document.fonts?.ready?.then(updateIndicator).catch(() => {});
    return () => window.removeEventListener("resize", updateIndicator);
  }, [updateIndicator]);

  const closeDropdownSmoothly = useCallback(
    (restoreFocusTo?: DropdownKey) => {
      if (!openDropdown) return;
      const closing = openDropdown;
      setClosingDropdown(closing);
      if (closeTimerRef.current) clearTimeout(closeTimerRef.current);
      closeTimerRef.current = setTimeout(() => {
        setOpenDropdown(null);
        setClosingDropdown(null);
        if (restoreFocusTo === "community") {
          communityTriggerRef.current?.focus();
        } else if (restoreFocusTo === "explore") {
          exploreTriggerRef.current?.focus();
        }
      }, microInteractionConfig.dropdown.exitDuration);
    },
    [openDropdown],
  );

  const toggleDropdown = (key: Exclude<DropdownKey, null>) => {
    if (closeTimerRef.current) clearTimeout(closeTimerRef.current);
    setClosingDropdown(null);
    if (openDropdown === key) {
      closeDropdownSmoothly();
    } else {
      setOpenDropdown(key);
    }
  };

  useEffect(() => {
    function handleOutsideClick(event: MouseEvent) {
      if (
        headerRef.current &&
        !headerRef.current.contains(event.target as Node)
      ) {
        closeDropdownSmoothly();
      }
    }
    function handleEscape(event: KeyboardEvent) {
      if (event.key === "Escape" && openDropdown) {
        closeDropdownSmoothly(openDropdown);
      }
    }
    document.addEventListener("mousedown", handleOutsideClick);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [openDropdown, closeDropdownSmoothly]);

  useEffect(() => {
    if (
      !scrollMotionConfig.enabled ||
      !scrollMotionConfig.scrollProgress.enabled ||
      reducedMotion
    ) {
      if (scrollBarRef.current) {
        scrollBarRef.current.style.transform = "scaleX(0)";
      }
      return;
    }

    let rafId: number | null = null;

    const updateScrollProgress = () => {
      rafId = null;
      const bar = scrollBarRef.current;
      if (!bar) return;
      const doc = document.documentElement;
      const maxScroll = doc.scrollHeight - window.innerHeight;
      if (maxScroll <= 0) {
        bar.style.transform = "scaleX(0)";
        bar.style.opacity = "0";
        return;
      }
      const ratio = Math.max(0, Math.min(1, window.scrollY / maxScroll));
      bar.style.opacity = ratio > 0.01 ? "1" : "0";
      bar.style.transform = `scaleX(${ratio.toFixed(4)})`;
    };

    const schedule = () => {
      if (rafId === null) {
        rafId = window.requestAnimationFrame(updateScrollProgress);
      }
    };

    updateScrollProgress();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule, { passive: true });

    return () => {
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      if (rafId !== null) window.cancelAnimationFrame(rafId);
    };
  }, [pathname, reducedMotion]);

  useEffect(() => {
    return () => {
      if (closeTimerRef.current) clearTimeout(closeTimerRef.current);
    };
  }, []);

  const showCommunityMenu = openDropdown === "community";
  const showExploreMenu = openDropdown === "explore";

  return (
    <>
      <header
        ref={headerRef}
        data-motion-nav="floating"
        data-motion-scrolled={scrolled ? "true" : "false"}
        className="fixed left-1/2 top-5 z-40 w-[min(92%,1440px)] -translate-x-1/2"
      >
        <div
          style={{
            transitionDuration: `${microInteractionConfig.navbar.transitionDuration}ms`,
          }}
          className={`glass-surface relative mx-auto flex items-center justify-between gap-4 rounded-[36px] px-4 sm:px-6 transition-all ease-[cubic-bezier(0.22,1,0.36,1)] ${
            scrolled
              ? "h-14 max-w-[1180px] bg-[rgba(7,20,38,0.84)] border-[rgba(34,211,238,0.28)] shadow-[0_14px_44px_rgba(4,8,17,0.72)]"
              : "h-[68px] max-w-[1440px] shadow-[0_12px_40px_rgba(4,8,17,0.5)]"
          }`}
        >
          {/* Sayfa Kaydırma İlerleme Çizgisi */}
          <span
            ref={scrollBarRef}
            aria-hidden="true"
            style={{ transform: "scaleX(0)", opacity: 0 }}
            className="pointer-events-none absolute bottom-0 inset-x-7 h-[1.5px] origin-left rounded-full bg-gradient-to-r from-[var(--accent-cyan)] to-[var(--accent-mint)] transition-opacity duration-200"
          />
          <Link
            href="/"
            className="group flex items-center gap-2.5 text-sm font-bold tracking-tight text-[var(--text-primary)]"
          >
            <CommunityLogo
              size="sm"
              className="transition duration-200 group-hover:scale-[1.04] group-hover:shadow-[0_0_18px_rgba(34,211,238,0.45)]"
            />
            <span className="hidden sm:inline">Teknoloji Topluluğu</span>
          </Link>

          <nav
            ref={navListRef}
            aria-label="Ana menü"
            onMouseLeave={() => setHoveredKey(null)}
            className="relative hidden lg:flex items-center gap-4 xl:gap-6 text-sm font-medium whitespace-nowrap"
          >
            {/* Tekil Sıvı Aktif Gösterge */}
            <span
              aria-hidden="true"
              style={{
                width: `${indicator.width}px`,
                transform: `translate3d(${indicator.left}px, 0, 0)`,
                opacity: indicator.visible ? 1 : 0,
              }}
              className="pointer-events-none absolute -bottom-1 left-0 h-[2.5px] rounded-full bg-gradient-to-r from-[var(--accent-cyan)] to-[var(--accent-mint)] shadow-[0_0_10px_rgba(34,211,238,0.6)] transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
            />

            <Link
              ref={(el) => {
                itemRefs.current.home = el;
              }}
              href="/"
              aria-current={activeKey === "home" ? "page" : undefined}
              onMouseEnter={() => setHoveredKey("home")}
              onFocus={() => setHoveredKey("home")}
              onBlur={() => setHoveredKey(null)}
              className={`py-1.5 transition-colors duration-200 ${
                activeKey === "home"
                  ? "text-[var(--text-primary)]"
                  : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              }`}
            >
              Ana Sayfa
            </Link>

            <div className="relative">
              <button
                ref={(el) => {
                  itemRefs.current.community = el;
                  communityTriggerRef.current = el;
                }}
                type="button"
                aria-expanded={showCommunityMenu}
                onMouseEnter={() => setHoveredKey("community")}
                onFocus={() => setHoveredKey("community")}
                onBlur={() => setHoveredKey(null)}
                onClick={() => toggleDropdown("community")}
                className={`inline-flex items-center gap-1 py-1.5 transition-colors duration-200 cursor-pointer ${
                  activeKey === "community"
                    ? "text-[var(--text-primary)]"
                    : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                }`}
              >
                Topluluk
                <span
                  aria-hidden="true"
                  className={`inline-block text-xs transition-transform duration-200 ${
                    showCommunityMenu ? "rotate-180" : "rotate-0"
                  }`}
                >
                  ▾
                </span>
              </button>
              {showCommunityMenu && (
                <div
                  className={`glass-surface absolute left-0 top-10 w-52 rounded-2xl p-2 shadow-xl ${
                    closingDropdown === "community"
                      ? "yyu-dropdown-out"
                      : "yyu-dropdown-in"
                  }`}
                >
                  {[
                    { href: "/hakkimizda", label: "Hakkımızda" },
                    { href: "/hakkimizda#komiteler", label: "Komiteler" },
                  ].map((item, idx) => (
                    <Link
                      key={item.href}
                      href={item.href}
                      aria-current={pathname === item.href ? "page" : undefined}
                      onClick={() => setOpenDropdown(null)}
                      style={{
                        animationDelay: `${idx * microInteractionConfig.dropdown.staggerDelay}ms`,
                      }}
                      className="group/dd yyu-stagger flex items-center justify-between rounded-xl px-3 py-2 text-sm text-[var(--text-secondary)] transition hover:bg-[var(--surface-elevated)] hover:text-[var(--accent-mint)]"
                    >
                      <span>{item.label}</span>
                      <span
                        aria-hidden="true"
                        className="text-xs opacity-0 transition-all duration-200 group-hover/dd:translate-x-0.5 group-hover/dd:opacity-100"
                      >
                        →
                      </span>
                    </Link>
                  ))}
                </div>
              )}
            </div>

            <Link
              ref={(el) => {
                itemRefs.current.events = el;
              }}
              href="/etkinlikler"
              aria-current={activeKey === "events" ? "page" : undefined}
              onMouseEnter={() => setHoveredKey("events")}
              onFocus={() => setHoveredKey("events")}
              onBlur={() => setHoveredKey(null)}
              className={`py-1.5 transition-colors duration-200 ${
                activeKey === "events"
                  ? "text-[var(--text-primary)]"
                  : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              }`}
            >
              Etkinlikler
            </Link>

            <Link
              ref={(el) => {
                itemRefs.current.projects = el;
              }}
              href="/projeler"
              aria-current={activeKey === "projects" ? "page" : undefined}
              onMouseEnter={() => setHoveredKey("projects")}
              onFocus={() => setHoveredKey("projects")}
              onBlur={() => setHoveredKey(null)}
              className={`py-1.5 transition-colors duration-200 ${
                activeKey === "projects"
                  ? "text-[var(--text-primary)]"
                  : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              }`}
            >
              Projeler
            </Link>

            <div className="relative">
              <button
                ref={(el) => {
                  itemRefs.current.explore = el;
                  exploreTriggerRef.current = el;
                }}
                type="button"
                aria-expanded={showExploreMenu}
                onMouseEnter={() => setHoveredKey("explore")}
                onFocus={() => setHoveredKey("explore")}
                onBlur={() => setHoveredKey(null)}
                onClick={() => toggleDropdown("explore")}
                className={`inline-flex items-center gap-1 py-1.5 transition-colors duration-200 cursor-pointer ${
                  activeKey === "explore"
                    ? "text-[var(--text-primary)]"
                    : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                }`}
              >
                Keşfet
                <span
                  aria-hidden="true"
                  className={`inline-block text-xs transition-transform duration-200 ${
                    showExploreMenu ? "rotate-180" : "rotate-0"
                  }`}
                >
                  ▾
                </span>
              </button>
              {showExploreMenu && (
                <div
                  className={`glass-surface absolute left-0 top-10 w-52 rounded-2xl p-2 shadow-xl ${
                    closingDropdown === "explore"
                      ? "yyu-dropdown-out"
                      : "yyu-dropdown-in"
                  }`}
                >
                  {[
                    { href: "/duyurular", label: "Duyurular" },
                    { href: "/#blog", label: "Teknik Blog" },
                    { href: "/#paydaslar", label: "Paydaşlarımız" },
                  ].map((item, idx) => (
                    <Link
                      key={item.href}
                      href={item.href}
                      aria-current={pathname === item.href ? "page" : undefined}
                      onClick={() => setOpenDropdown(null)}
                      style={{
                        animationDelay: `${idx * microInteractionConfig.dropdown.staggerDelay}ms`,
                      }}
                      className="group/dd yyu-stagger flex items-center justify-between rounded-xl px-3 py-2 text-sm text-[var(--text-secondary)] transition hover:bg-[var(--surface-elevated)] hover:text-[var(--accent-mint)]"
                    >
                      <span>{item.label}</span>
                      <span
                        aria-hidden="true"
                        className="text-xs opacity-0 transition-all duration-200 group-hover/dd:translate-x-0.5 group-hover/dd:opacity-100"
                      >
                        →
                      </span>
                    </Link>
                  ))}
                </div>
              )}
            </div>

            <Link
              ref={(el) => {
                itemRefs.current.apply = el;
              }}
              href="/basvuru"
              aria-current={activeKey === "apply" ? "page" : undefined}
              onMouseEnter={() => setHoveredKey("apply")}
              onFocus={() => setHoveredKey("apply")}
              onBlur={() => setHoveredKey(null)}
              className={`py-1.5 transition-colors duration-200 ${
                activeKey === "apply"
                  ? "text-[var(--text-primary)]"
                  : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              }`}
            >
              İletişim &amp; Başvuru
            </Link>
          </nav>

          <div className="flex items-center gap-2">
            {!authLoading && session ? (
              <div className="hidden sm:flex items-center gap-2">
                <div
                  className="inline-flex items-center gap-2 rounded-full border border-[var(--border-subtle)] bg-[var(--surface)]/80 px-2.5 py-1 text-xs text-[var(--text-primary)]"
                  title={session.user.fullName}
                >
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[var(--accent-blue)]/25 font-mono text-[10px] font-bold text-[var(--accent-cyan)]">
                    {session.user.fullName
                      .trim()
                      .split(/\s+/)
                      .slice(0, 2)
                      .map((p) => p[0])
                      .join("")
                      .toLocaleUpperCase("tr-TR") || "ÜY"}
                  </span>
                  <span className="max-w-[110px] truncate font-medium">
                    {session.user.fullName}
                  </span>
                </div>
                <Link
                  href="/biletlerim"
                  className="inline-flex min-h-[38px] items-center rounded-full border border-[var(--border-subtle)] px-3 text-xs font-medium text-[var(--text-secondary)] transition hover:border-[var(--accent-cyan)] hover:text-[var(--text-primary)]"
                >
                  Biletlerim
                </Link>
                <button
                  type="button"
                  onClick={() => void logout()}
                  className="inline-flex min-h-[38px] items-center rounded-full border border-[var(--border-subtle)] px-3 text-xs font-medium text-[var(--text-secondary)] transition hover:border-red-400/60 hover:text-red-200 cursor-pointer"
                >
                  Çıkış Yap
                </button>
              </div>
            ) : (
              <div className="hidden sm:flex items-center gap-2">
                <Link
                  href="/giris"
                  className="inline-flex min-h-[38px] items-center rounded-full border border-[var(--border-subtle)] px-3.5 text-xs font-medium text-[var(--text-secondary)] transition hover:border-[var(--accent-cyan)] hover:text-[var(--text-primary)]"
                >
                  Üye Girişi
                </Link>
                <Button href="/basvuru" variant="primary">
                  Topluluğa Katıl
                </Button>
              </div>
            )}
            <button
              ref={mobileTriggerRef}
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label={mobileOpen ? "Menüyü kapat" : "Menüyü aç"}
              aria-expanded={mobileOpen}
              className="inline-flex min-h-[44px] min-w-[44px] flex-col items-center justify-center gap-1.5 rounded-full border border-[var(--border-subtle)] text-[var(--text-primary)] transition hover:border-[var(--accent-cyan)] lg:hidden cursor-pointer"
            >
              <span
                className={`block h-0.5 w-4 rounded-full bg-current transition-transform duration-250 ${
                  mobileOpen ? "translate-y-2 rotate-45" : ""
                }`}
              />
              <span
                className={`block h-0.5 w-4 rounded-full bg-current transition-opacity duration-200 ${
                  mobileOpen ? "opacity-0" : "opacity-100"
                }`}
              />
              <span
                className={`block h-0.5 w-4 rounded-full bg-current transition-transform duration-250 ${
                  mobileOpen ? "-translate-y-2 -rotate-45" : ""
                }`}
              />
            </button>
          </div>
        </div>
      </header>

      <MobileNavigation
        isOpen={mobileOpen}
        onClose={() => setMobileOpen(false)}
        returnFocusRef={mobileTriggerRef}
      />
    </>
  );
}

"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Icon } from "@/components/ui/icons";

const NAV_LINKS = [
  { href: "/hakkimizda", label: "Hakkımızda" },
  { href: "/duyurular", label: "Duyurular" },
  { href: "/etkinlikler", label: "Etkinlikler" },
] as const;

export function Header() {
  const pathname = usePathname();
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  useEffect(() => {
    if (!isMenuOpen) {
      return;
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setIsMenuOpen(false);
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isMenuOpen]);

  function closeMenu() {
    setIsMenuOpen(false);
  }

  function isActivePath(href: string) {
    if (href === "/") {
      return pathname === "/";
    }
    return pathname === href || pathname.startsWith(`${href}/`);
  }

  return (
    <header className="site-head">
      <div className="site-head-inner">
        <Link
          className="brand"
          href="/"
          aria-label="Van YYÜ Teknoloji Topluluğu ana sayfa"
        >
          <b>YYÜ</b>
          <span>Teknoloji Topluluğu</span>
        </Link>

        <nav className="nav-desktop" aria-label="Ana menü">
          {NAV_LINKS.map((item) => {
            const active = isActivePath(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`nav-link${active ? " is-active" : ""}`}
                aria-current={active ? "page" : undefined}
              >
                {item.label}
              </Link>
            );
          })}
          <Link
            href="/basvuru"
            className={`nav-cta${isActivePath("/basvuru") ? " is-active" : ""}`}
            aria-current={isActivePath("/basvuru") ? "page" : undefined}
          >
            <span>Başvuru</span>
            <Icon name="arrow-up-right" size={15} />
          </Link>
        </nav>

        <button
          type="button"
          className="mobile-menu-trigger"
          aria-expanded={isMenuOpen}
          aria-controls="mobile-nav-menu"
          aria-label={isMenuOpen ? "Menüyü kapat" : "Menüyü aç"}
          onClick={() => setIsMenuOpen((prev) => !prev)}
        >
          <Icon name={isMenuOpen ? "x" : "menu"} size={20} />
        </button>
      </div>

      <nav
        id="mobile-nav-menu"
        className={`mobile-nav${isMenuOpen ? " is-open" : ""}`}
        aria-label="Mobil menü"
        aria-hidden={!isMenuOpen}
      >
        <div className="mobile-nav-list">
          <Link
            href="/"
            className={`mobile-nav-link${isActivePath("/") ? " is-active" : ""}`}
            aria-current={isActivePath("/") ? "page" : undefined}
            tabIndex={isMenuOpen ? 0 : -1}
            onClick={closeMenu}
          >
            <span>Ana Sayfa</span>
            <Icon name="arrow-right" size={16} />
          </Link>
          {NAV_LINKS.map((item) => {
            const active = isActivePath(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`mobile-nav-link${active ? " is-active" : ""}`}
                aria-current={active ? "page" : undefined}
                tabIndex={isMenuOpen ? 0 : -1}
                onClick={closeMenu}
              >
                <span>{item.label}</span>
                <Icon name="arrow-right" size={16} />
              </Link>
            );
          })}
          <Link
            href="/basvuru"
            className={`mobile-nav-link${isActivePath("/basvuru") ? " is-active" : ""}`}
            aria-current={isActivePath("/basvuru") ? "page" : undefined}
            tabIndex={isMenuOpen ? 0 : -1}
            onClick={closeMenu}
          >
            <span>Üyelik &amp; Komite Başvurusu</span>
            <Icon name="arrow-up-right" size={16} />
          </Link>
        </div>
      </nav>
    </header>
  );
}

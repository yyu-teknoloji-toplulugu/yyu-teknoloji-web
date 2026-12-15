"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { microInteractionConfig } from "@/lib/motion/interaction-config";
import { formatEventDate } from "@/lib/utils/date";
import type { AnnouncementItem } from "@/types/community";

interface AnnouncementDrawerProps {
  announcements: AnnouncementItem[];
}

export function AnnouncementDrawer({ announcements }: AnnouncementDrawerProps) {
  const [isOpen, setIsOpen] = useState(false);
  const desktopTriggerRef = useRef<HTMLButtonElement>(null);
  const mobileTriggerRef = useRef<HTMLButtonElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const lastTriggerRef = useRef<"desktop" | "mobile">("desktop");
  const wasOpenRef = useRef(false);

  const openDrawer = (source: "desktop" | "mobile") => {
    lastTriggerRef.current = source;
    setIsOpen(true);
  };

  const closeDrawer = useCallback(() => {
    setIsOpen(false);
  }, []);

  useEffect(() => {
    if (isOpen) {
      wasOpenRef.current = true;
      const shell = document.querySelector(".campus-shell") as HTMLElement | null;
      if (shell) {
        shell.setAttribute("inert", "");
      }
      closeButtonRef.current?.focus();

      function handleKeyDown(event: KeyboardEvent) {
        if (event.key === "Escape") {
          closeDrawer();
        }
      }

      document.addEventListener("keydown", handleKeyDown);
      return () => {
        document.removeEventListener("keydown", handleKeyDown);
        if (shell) {
          shell.removeAttribute("inert");
        }
      };
    }

    if (wasOpenRef.current) {
      wasOpenRef.current = false;
      if (lastTriggerRef.current === "mobile") {
        mobileTriggerRef.current?.focus();
      } else {
        desktopTriggerRef.current?.focus();
      }
    }
  }, [isOpen, closeDrawer]);

  return (
    <>
      {/* Masaüstü: Sol kenar dikey tetikleyici */}
      <button
        ref={desktopTriggerRef}
        type="button"
        onClick={() => openDrawer("desktop")}
        data-motion-badge="pulse-ready"
        aria-label={`Duyuruları aç (${announcements.length} duyuru)`}
        className="glass-surface group fixed left-0 top-1/2 z-30 hidden -translate-y-1/2 flex-col items-center gap-3 rounded-r-2xl border-l-0 px-2.5 py-4 transition-all duration-200 hover:translate-x-1 hover:border-[var(--accent-cyan)]/70 hover:bg-[rgba(10,34,64,0.78)] xl:flex cursor-pointer"
      >
        <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-[var(--accent-primary)] font-mono text-xs font-bold text-[var(--text-primary)] transition group-hover:bg-[var(--accent-cyan)] group-hover:text-[var(--bg-primary)]">
          {announcements.length}
        </span>
        <span className="vertical-label font-mono text-xs font-semibold tracking-[0.2em] text-[var(--accent-mint)] transition group-hover:text-[var(--text-primary)]">
          DUYURULAR
        </span>
      </button>

      {/* Mobil & Tablet (<1280px): Kompakt alt-sol buton */}
      <button
        ref={mobileTriggerRef}
        type="button"
        onClick={() => openDrawer("mobile")}
        data-motion-badge="pulse-ready"
        aria-label={`Duyuruları aç (${announcements.length} duyuru)`}
        className="glass-surface fixed bottom-4 left-4 z-30 inline-flex min-h-[44px] items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold text-[var(--accent-mint)] shadow-lg transition active:scale-[0.97] xl:hidden cursor-pointer"
      >
        <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-[var(--accent-primary)] font-mono text-[11px] font-bold text-[var(--text-primary)]">
          {announcements.length}
        </span>
        Duyurular
      </button>

      {/* Açılır Yan Panel */}
      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex bg-black/70 backdrop-blur-sm transition-opacity duration-200"
          role="dialog"
          aria-modal="true"
          aria-label="Topluluk duyuruları"
          onClick={closeDrawer}
        >
          <aside
            className="flex h-full w-full max-w-md flex-col justify-between border-r border-[var(--border-subtle)] bg-[var(--bg-secondary)] p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="space-y-5 overflow-y-auto pr-1">
              <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-4">
                <div>
                  <span className="font-mono text-xs uppercase tracking-wider text-[var(--accent-mint)]">
                    Güncel Akış
                  </span>
                  <h2 className="text-xl font-bold text-[var(--text-primary)]">
                    Duyurular ({announcements.length})
                  </h2>
                </div>
                <button
                  ref={closeButtonRef}
                  type="button"
                  onClick={closeDrawer}
                  aria-label="Duyuru panelini kapat"
                  className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full border border-[var(--border-subtle)] text-sm text-[var(--text-primary)] transition duration-200 hover:rotate-90 hover:border-[var(--accent-cyan)] cursor-pointer"
                >
                  ✕
                </button>
              </div>

              <div className="space-y-3">
                {announcements.map((item, idx) => {
                  const delay = Math.min(
                    idx * microInteractionConfig.dropdown.staggerDelay,
                    microInteractionConfig.dropdown.maxStaggerDelay,
                  );

                  return (
                    <article
                      key={item.id}
                      style={{ animationDelay: `${delay}ms` }}
                      className={`yyu-stagger rounded-2xl border p-4 ${
                        item.isPinned
                          ? "border-[var(--accent-mint)]/50 bg-[var(--surface-elevated)]"
                          : "border-[var(--border-subtle)] bg-[var(--surface)]"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 text-xs">
                        {item.isPinned ? (
                          <span className="font-mono font-semibold text-[var(--accent-mint)]">
                            SABİTLENEN
                          </span>
                        ) : (
                          <span className="font-mono text-[var(--text-muted)]">
                            DUYURU
                          </span>
                        )}
                        <time
                          dateTime={item.publishedAt}
                          className="font-mono text-[var(--accent-cyan)]"
                        >
                          {formatEventDate(item.publishedAt)}
                        </time>
                      </div>
                      <h3 className="mt-2 text-base font-semibold text-[var(--text-primary)]">
                        {item.title}
                      </h3>
                      <p className="mt-1 text-sm leading-relaxed text-[var(--text-secondary)]">
                        {item.content}
                      </p>
                    </article>
                  );
                })}
              </div>
            </div>

            <div className="border-t border-[var(--border-subtle)] pt-4 flex items-center justify-between">
              <Link
                href="/duyurular"
                onClick={closeDrawer}
                className="text-sm font-semibold text-[var(--accent-cyan)] hover:underline"
              >
                Tüm duyuruları gör ↗
              </Link>
              <span className="font-mono text-xs text-[var(--text-muted)]">
                ESC ile kapat
              </span>
            </div>
          </aside>
        </div>
      )}
    </>
  );
}

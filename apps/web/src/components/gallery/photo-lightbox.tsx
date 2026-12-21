"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type RefObject,
  type TouchEvent,
} from "react";
import { createPortal } from "react-dom";
import { formatEventDate } from "@/lib/utils/date";
import type { EventGalleryPhoto } from "@/types/event";

export interface PhotoLightboxProps {
  photos: EventGalleryPhoto[];
  activeIndex: number | null;
  title?: string;
  onClose: () => void;
  onSelectIndex: (index: number) => void;
  returnFocusRef?: RefObject<HTMLElement | null>;
}

export function PhotoLightbox({
  photos,
  activeIndex,
  title = "Fotoğraf Galerisi",
  onClose,
  onSelectIndex,
  returnFocusRef,
}: PhotoLightboxProps) {
  const isOpen =
    activeIndex !== null &&
    activeIndex >= 0 &&
    activeIndex < photos.length &&
    photos.length > 0;

  const dialogRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);
  const wasOpenRef = useRef(false);
  const [failedPhotoIds, setFailedPhotoIds] = useState<Record<string, boolean>>(
    {},
  );

  const total = photos.length;
  const currentIndex = isOpen ? activeIndex : 0;
  const currentPhoto = isOpen ? photos[currentIndex] : null;
  const hasMultiple = total > 1;

  const goPrevious = useCallback(() => {
    if (!hasMultiple || activeIndex === null) return;
    onSelectIndex((activeIndex - 1 + total) % total);
  }, [activeIndex, hasMultiple, onSelectIndex, total]);

  const goNext = useCallback(() => {
    if (!hasMultiple || activeIndex === null) return;
    onSelectIndex((activeIndex + 1) % total);
  }, [activeIndex, hasMultiple, onSelectIndex, total]);

  useEffect(() => {
    if (!isOpen) {
      if (wasOpenRef.current) {
        wasOpenRef.current = false;
        returnFocusRef?.current?.focus();
      }
      return;
    }

    wasOpenRef.current = true;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const shell = document.querySelector(".campus-shell") as HTMLElement | null;
    if (shell) {
      shell.setAttribute("inert", "");
    }

    closeButtonRef.current?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
        return;
      }

      if (event.key === "ArrowRight") {
        event.preventDefault();
        goNext();
        return;
      }

      if (event.key === "ArrowLeft") {
        event.preventDefault();
        goPrevious();
        return;
      }

      if (event.key === "Home" && hasMultiple) {
        event.preventDefault();
        onSelectIndex(0);
        return;
      }

      if (event.key === "End" && hasMultiple) {
        event.preventDefault();
        onSelectIndex(total - 1);
        return;
      }

      if (event.key === "Tab" && dialogRef.current) {
        const focusables = dialogRef.current.querySelectorAll<HTMLElement>(
          'button:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])',
        );
        if (focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];

        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = prevOverflow;
      if (shell) {
        shell.removeAttribute("inert");
      }
    };
  }, [
    goNext,
    goPrevious,
    hasMultiple,
    isOpen,
    onClose,
    onSelectIndex,
    returnFocusRef,
    total,
  ]);

  if (!isOpen || !currentPhoto || typeof document === "undefined") {
    return null;
  }

  const handleTouchStart = (event: TouchEvent<HTMLDivElement>) => {
    if (event.touches.length !== 1) return;
    const touch = event.touches[0];
    touchStartRef.current = { x: touch.clientX, y: touch.clientY };
  };

  const handleTouchEnd = (event: TouchEvent<HTMLDivElement>) => {
    if (!touchStartRef.current || event.changedTouches.length !== 1) return;
    const touch = event.changedTouches[0];
    const deltaX = touch.clientX - touchStartRef.current.x;
    const deltaY = touch.clientY - touchStartRef.current.y;
    touchStartRef.current = null;

    if (Math.abs(deltaX) > 45 && Math.abs(deltaX) > Math.abs(deltaY) * 1.2) {
      if (deltaX < 0) {
        goNext();
      } else {
        goPrevious();
      }
    }
  };

  const isBroken = Boolean(failedPhotoIds[currentPhoto.id]);
  const captionText = currentPhoto.caption ?? currentPhoto.altText;

  return createPortal(
    <div
      ref={dialogRef}
      role="dialog"
      aria-modal="true"
      aria-labelledby="yyu-lightbox-title"
      className="fixed inset-0 z-[60] flex flex-col bg-[#02060f]/95 backdrop-blur-md"
      style={{
        paddingTop: "max(0.75rem, env(safe-area-inset-top))",
        paddingBottom: "max(0.75rem, env(safe-area-inset-bottom))",
      }}
      onClick={onClose}
    >
      {/* Ekran okuyucu için canlı durum bildirimi */}
      <div className="sr-only" aria-live="polite" aria-atomic="true">
        {`Fotoğraf ${currentIndex + 1} / ${total}. ${captionText}`}
      </div>

      {/* Üst araç çubuğu */}
      <div
        className="mx-auto flex w-full max-w-6xl items-center justify-between gap-3 px-4 py-2 sm:px-6"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex min-w-0 items-center gap-3">
          <span className="shrink-0 rounded-full border border-[var(--accent-cyan)]/40 bg-[var(--accent-cyan)]/10 px-3 py-1 font-mono text-xs font-semibold text-[var(--accent-cyan)]">
            {currentIndex + 1} / {total}
          </span>
          <h2
            id="yyu-lightbox-title"
            className="truncate text-sm font-semibold text-[var(--text-primary)]"
          >
            {title}
          </h2>
        </div>

        <div className="flex items-center gap-2">
          {hasMultiple ? (
            <span className="hidden rounded-full border border-[var(--border-subtle)] bg-[var(--surface)]/80 px-3 py-1 font-mono text-[11px] text-[var(--text-muted)] md:inline-flex">
              ← / → Gezin · ESC Kapat
            </span>
          ) : (
            <span className="hidden rounded-full border border-[var(--border-subtle)] bg-[var(--surface)]/80 px-3 py-1 font-mono text-[11px] text-[var(--text-muted)] md:inline-flex">
              ESC Kapat
            </span>
          )}

          <button
            ref={closeButtonRef}
            type="button"
            onClick={onClose}
            aria-label="Fotoğraf görüntüleyiciyi kapat"
            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full border border-[var(--border-subtle)] bg-[var(--surface)]/90 text-sm font-semibold text-[var(--text-primary)] transition hover:border-[var(--accent-cyan)] hover:text-[var(--accent-cyan)] focus-visible:outline-2 focus-visible:outline-[var(--accent-cyan)] cursor-pointer"
          >
            ✕
          </button>
        </div>
      </div>

      {/* Ana görsel sahnesi */}
      <div
        className="relative mx-auto flex min-h-0 w-full max-w-6xl flex-1 items-center justify-center px-3 py-2 sm:px-16"
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
      >
        {hasMultiple ? (
          <button
            type="button"
            onClick={(event) => {
              event.stopPropagation();
              goPrevious();
            }}
            aria-label="Önceki fotoğraf"
            className="absolute left-3 top-1/2 z-10 inline-flex min-h-[44px] min-w-[44px] -translate-y-1/2 items-center justify-center rounded-full border border-[var(--border-subtle)] bg-[var(--bg-primary)]/85 text-lg text-[var(--text-primary)] shadow-lg backdrop-blur-md transition hover:border-[var(--accent-cyan)] hover:text-[var(--accent-cyan)] focus-visible:outline-2 focus-visible:outline-[var(--accent-cyan)] sm:left-4 sm:min-h-[48px] sm:min-w-[48px] cursor-pointer"
          >
            <span aria-hidden="true">←</span>
          </button>
        ) : null}

        <figure
          className="flex max-h-full max-w-full flex-col items-center justify-center"
          onClick={(event) => event.stopPropagation()}
        >
          {isBroken ? (
            <div
              role="alert"
              className="flex h-64 w-full max-w-md flex-col items-center justify-center rounded-2xl border border-red-500/35 bg-[var(--surface)] p-6 text-center"
            >
              <p className="text-sm font-semibold text-red-200">
                Fotoğraf yüklenemedi
              </p>
              <p className="mt-1 text-xs text-[var(--text-muted)]">
                Görsel kaynağı geçici olarak erişilemez olabilir.
              </p>
            </div>
          ) : (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              key={currentPhoto.id}
              src={currentPhoto.url}
              alt={currentPhoto.altText}
              onError={() =>
                setFailedPhotoIds((prev) => ({
                  ...prev,
                  [currentPhoto.id]: true,
                }))
              }
              className="max-h-[65vh] w-auto max-w-full rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)] object-contain shadow-2xl sm:max-h-[72vh]"
            />
          )}

          <figcaption className="mt-3 max-w-2xl text-center">
            <p className="text-sm leading-relaxed text-[var(--text-primary)]">
              {captionText}
            </p>
            {currentPhoto.takenAt ? (
              <time
                dateTime={currentPhoto.takenAt}
                className="mt-1 block font-mono text-[11px] text-[var(--text-muted)]"
              >
                {formatEventDate(currentPhoto.takenAt)}
              </time>
            ) : null}
          </figcaption>
        </figure>

        {hasMultiple ? (
          <button
            type="button"
            onClick={(event) => {
              event.stopPropagation();
              goNext();
            }}
            aria-label="Sonraki fotoğraf"
            className="absolute right-3 top-1/2 z-10 inline-flex min-h-[44px] min-w-[44px] -translate-y-1/2 items-center justify-center rounded-full border border-[var(--border-subtle)] bg-[var(--bg-primary)]/85 text-lg text-[var(--text-primary)] shadow-lg backdrop-blur-md transition hover:border-[var(--accent-cyan)] hover:text-[var(--accent-cyan)] focus-visible:outline-2 focus-visible:outline-[var(--accent-cyan)] sm:right-4 sm:min-h-[48px] sm:min-w-[48px] cursor-pointer"
          >
            <span aria-hidden="true">→</span>
          </button>
        ) : null}
      </div>

      {/* Alt küçük resim şeridi */}
      {hasMultiple ? (
        <div
          className="mx-auto w-full max-w-4xl px-4 pt-1 sm:px-6"
          onClick={(event) => event.stopPropagation()}
        >
          <div
            role="list"
            aria-label="Galeri küçük resimleri"
            className="flex items-center justify-start gap-2 overflow-x-auto py-1 sm:justify-center"
          >
            {photos.map((photo, index) => {
              const selected = index === currentIndex;
              return (
                <button
                  key={photo.id}
                  type="button"
                  role="listitem"
                  aria-label={`Fotoğraf ${index + 1}: ${photo.altText}`}
                  aria-current={selected ? "true" : undefined}
                  onClick={() => onSelectIndex(index)}
                  className={`relative h-14 w-20 shrink-0 overflow-hidden rounded-lg border-2 transition focus-visible:outline-2 focus-visible:outline-[var(--accent-cyan)] cursor-pointer ${
                    selected
                      ? "border-[var(--accent-cyan)] opacity-100 ring-2 ring-[var(--accent-cyan)]/35"
                      : "border-transparent opacity-55 hover:opacity-90"
                  }`}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={photo.thumbnailUrl ?? photo.url}
                    alt=""
                    loading="lazy"
                    className="h-full w-full object-cover"
                  />
                </button>
              );
            })}
          </div>
        </div>
      ) : null}
    </div>,
    document.body,
  );
}

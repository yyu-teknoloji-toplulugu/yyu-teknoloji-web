"use client";

import { useCallback, useRef, useState } from "react";
import { PhotoLightbox } from "@/components/gallery/photo-lightbox";
import { getEventGallery } from "@/lib/api/events";
import type { EventGalleryResult } from "@/types/event";

interface EventGallerySectionProps {
  eventSlug: string;
  eventTitle: string;
  initialGallery: EventGalleryResult;
}

export function EventGallerySection({
  eventSlug,
  eventTitle,
  initialGallery,
}: EventGallerySectionProps) {
  const [gallery, setGallery] = useState<EventGalleryResult>(initialGallery);
  const [isRetrying, setIsRetrying] = useState(false);
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const [brokenTileIds, setBrokenTileIds] = useState<Record<string, boolean>>(
    {},
  );
  const triggerRef = useRef<HTMLButtonElement | null>(null);

  const handleRetry = useCallback(async () => {
    setIsRetrying(true);
    try {
      const next = await getEventGallery(eventSlug, eventTitle);
      setGallery(next);
      setBrokenTileIds({});
    } finally {
      setIsRetrying(false);
    }
  }, [eventSlug, eventTitle]);

  const photos = gallery.items;
  const gridClass =
    photos.length === 1
      ? "grid grid-cols-1 gap-3"
      : photos.length === 2
        ? "grid grid-cols-1 gap-3 sm:grid-cols-2"
        : "grid grid-cols-2 gap-3 sm:grid-cols-3";

  return (
    <section
      aria-labelledby="event-gallery-heading"
      className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface)]/90 p-6 sm:p-8"
    >
      <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
        <div>
          <span className="block font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--accent-mint)]">
            Etkinlik Anıları
          </span>
          <h2
            id="event-gallery-heading"
            className="mt-1 font-[var(--font-heading)] text-lg font-semibold text-[var(--text-primary)] sm:text-xl"
          >
            Fotoğraf Galerisi
          </h2>
        </div>

        {!gallery.error && photos.length > 0 ? (
          <span className="rounded-full border border-[var(--border-subtle)] bg-[var(--bg-secondary)] px-3 py-1 font-mono text-xs text-[var(--text-secondary)]">
            {photos.length} fotoğraf
          </span>
        ) : null}
      </div>

      {isRetrying ? (
        <div
          aria-busy="true"
          aria-label="Fotoğraf galerisi yükleniyor"
          className="grid grid-cols-2 gap-3 sm:grid-cols-3"
        >
          {Array.from({ length: 3 }).map((_, index) => (
            <div
              key={index}
              className="aspect-[4/3] w-full animate-pulse rounded-xl bg-[var(--bg-secondary)]"
            />
          ))}
        </div>
      ) : gallery.error ? (
        <div
          role="alert"
          className="flex flex-col items-center justify-center rounded-xl border border-red-500/30 bg-red-500/[0.06] px-5 py-8 text-center"
        >
          <p className="text-sm font-semibold text-red-200">
            Fotoğraf galerisi yüklenemedi
          </p>
          <p className="mt-1.5 max-w-md text-xs leading-relaxed text-[var(--text-secondary)]">
            {gallery.error}
          </p>
          <button
            type="button"
            onClick={() => void handleRetry()}
            className="mt-4 inline-flex min-h-[40px] items-center justify-center rounded-full border border-red-400/40 bg-red-500/15 px-4 text-xs font-semibold text-red-100 transition hover:bg-red-500/25 cursor-pointer"
          >
            Tekrar Dene
          </button>
        </div>
      ) : photos.length === 0 ? (
        <div
          role="status"
          className="flex flex-col items-center justify-center rounded-xl border border-dashed border-[var(--border-subtle)] bg-[var(--bg-secondary)]/60 px-5 py-9 text-center"
        >
          <div
            aria-hidden="true"
            className="mb-3 flex h-11 w-11 items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--surface)] text-[var(--text-muted)]"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.7"
              className="h-5 w-5"
            >
              <rect x="3" y="5" width="18" height="14" rx="2" />
              <circle cx="8.5" cy="10" r="1.5" />
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="m21 15-4.5-4.5a1.5 1.5 0 0 0-2.12 0L6 19"
              />
            </svg>
          </div>
          <p className="text-sm font-medium text-[var(--text-primary)]">
            Henüz etkinlik fotoğrafı eklenmemiş
          </p>
          <p className="mt-1 max-w-md text-xs leading-relaxed text-[var(--text-muted)]">
            Etkinlikten kareler paylaşıldığında burada galeri olarak
            görüntülenecektir.
          </p>
        </div>
      ) : (
        <>
          <div className={gridClass}>
            {photos.map((photo, index) => {
              const isBroken = Boolean(brokenTileIds[photo.id]);
              return (
                <button
                  key={photo.id}
                  type="button"
                  onClick={(event) => {
                    triggerRef.current = event.currentTarget;
                    setActiveIndex(index);
                  }}
                  aria-label={`${photo.altText} fotoğrafını büyüt (${index + 1}/${photos.length})`}
                  className="group relative aspect-[4/3] w-full overflow-hidden rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)] text-left transition hover:border-[var(--accent-cyan)]/60 focus-visible:outline-2 focus-visible:outline-[var(--accent-cyan)] cursor-pointer"
                >
                  {isBroken ? (
                    <div className="flex h-full w-full flex-col items-center justify-center p-3 text-center">
                      <span className="text-xs font-medium text-[var(--text-muted)]">
                        Görsel önizlenemedi
                      </span>
                    </div>
                  ) : (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={photo.thumbnailUrl ?? photo.url}
                      alt={photo.altText}
                      loading="lazy"
                      onError={() =>
                        setBrokenTileIds((prev) => ({
                          ...prev,
                          [photo.id]: true,
                        }))
                      }
                      className="h-full w-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.04]"
                    />
                  )}

                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[var(--bg-primary)]/80 via-transparent to-transparent opacity-0 transition-opacity duration-200 group-hover:opacity-100 group-focus-visible:opacity-100"
                  />

                  <span
                    aria-hidden="true"
                    className="absolute right-2.5 top-2.5 inline-flex h-8 w-8 items-center justify-center rounded-full border border-[var(--border-subtle)] bg-[var(--bg-primary)]/80 text-xs text-[var(--text-primary)] opacity-0 backdrop-blur-md transition group-hover:opacity-100 group-focus-visible:opacity-100"
                  >
                    ⤢
                  </span>

                  {photo.caption ? (
                    <span className="pointer-events-none absolute inset-x-2.5 bottom-2.5 line-clamp-1 text-xs font-medium text-[var(--text-primary)] opacity-0 transition-opacity duration-200 group-hover:opacity-100 group-focus-visible:opacity-100">
                      {photo.caption}
                    </span>
                  ) : null}
                </button>
              );
            })}
          </div>

          <PhotoLightbox
            photos={photos}
            activeIndex={activeIndex}
            title={eventTitle}
            onClose={() => setActiveIndex(null)}
            onSelectIndex={setActiveIndex}
            returnFocusRef={triggerRef}
          />
        </>
      )}
    </section>
  );
}

"use client";

import { useMemo, useRef, useState } from "react";
import { PhotoLightbox } from "@/components/gallery/photo-lightbox";
import type { EventGalleryPhoto } from "@/types/event";

interface ProjectGalleryProps {
  projectTitle: string;
  images: string[];
}

export function ProjectGallery({ projectTitle, images }: ProjectGalleryProps) {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);

  const photos: EventGalleryPhoto[] = useMemo(
    () =>
      images.map((url, index) => ({
        id: `project-image-${index}`,
        url,
        thumbnailUrl: null,
        altText: `${projectTitle} ekran görüntüsü ${index + 1}`,
        caption: `${projectTitle} — Görsel ${index + 1}`,
        width: null,
        height: null,
        sortOrder: index,
        takenAt: null,
        createdAt: null,
      })),
    [images, projectTitle],
  );

  if (photos.length === 0) {
    return null;
  }

  return (
    <section
      aria-labelledby="project-gallery-heading"
      className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface)]/90 p-6 sm:p-8"
    >
      <div className="mb-4 flex items-center justify-between gap-2">
        <h2
          id="project-gallery-heading"
          className="font-[var(--font-heading)] text-lg font-semibold text-[var(--text-primary)]"
        >
          Proje Görselleri
        </h2>
        <span className="rounded-full border border-[var(--border-subtle)] bg-[var(--bg-secondary)] px-3 py-1 font-mono text-xs text-[var(--text-muted)]">
          {photos.length} görsel
        </span>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {photos.map((photo, index) => (
          <button
            key={photo.id}
            type="button"
            onClick={(event) => {
              triggerRef.current = event.currentTarget;
              setActiveIndex(index);
            }}
            aria-label={`${photo.altText} görselini büyüt`}
            className="group relative aspect-[16/10] overflow-hidden rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)] text-left focus-visible:outline-2 focus-visible:outline-[var(--accent-cyan)] cursor-pointer"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={photo.url}
              alt={photo.altText}
              loading="lazy"
              className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
            />
            <span
              aria-hidden="true"
              className="absolute bottom-2.5 right-2.5 inline-flex h-8 w-8 items-center justify-center rounded-full border border-[var(--border-subtle)] bg-[var(--bg-primary)]/80 text-xs text-[var(--text-primary)] opacity-0 backdrop-blur-md transition group-hover:opacity-100"
            >
              ⤢
            </span>
          </button>
        ))}
      </div>

      <PhotoLightbox
        photos={photos}
        activeIndex={activeIndex}
        title={projectTitle}
        onClose={() => setActiveIndex(null)}
        onSelectIndex={setActiveIndex}
        returnFocusRef={triggerRef}
      />
    </section>
  );
}

"use client";

import { useEffect, useRef } from "react";
import { CloseIcon } from "@/components/admin/admin-icons";
import { AdminStatusBadge } from "@/components/admin/admin-status-badge";
import {
  formatAuditTimestamp,
  getAuditActionPresentation,
  getEntityTypeLabel,
  getSafeAuditMetadata,
} from "@/lib/admin/audit-presenter";
import { ROLE_LABELS } from "@/lib/admin/permissions";
import type { AdminAuditLogItem } from "@/types/audit-admin";

interface AuditLogDetailDrawerProps {
  log: AdminAuditLogItem | null;
  onClose: () => void;
}

export function AuditLogDetailDrawer({
  log,
  onClose,
}: AuditLogDetailDrawerProps) {
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!log) return;
    closeButtonRef.current?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [log?.id, log, onClose]);

  if (!log) return null;

  const presentation = getAuditActionPresentation(log.action, log.metadata);
  const { dateText, timeText } = formatAuditTimestamp(log.createdAt);
  const safeMetadata = getSafeAuditMetadata(log.action, log.metadata);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="audit-drawer-title"
      className="fixed inset-0 z-40 flex justify-end"
    >
      <div
        className="fixed inset-0 bg-[#02050B]/80 backdrop-blur-xs transition-opacity duration-200"
        onClick={onClose}
      />

      <aside className="relative z-10 flex h-full w-full flex-col border-l border-[#1B2B43] bg-[#080F1D] text-[#F5F9FF] shadow-2xl sm:w-[500px]">
        <div className="flex items-center justify-between gap-3 border-b border-[#1B2B43] bg-[#091321] px-5 py-4">
          <div className="flex items-center gap-2.5">
            <h2
              id="audit-drawer-title"
              className="font-display text-base font-bold text-[#F5F9FF]"
            >
              Denetim Kaydı Detayı
            </h2>
            <AdminStatusBadge label="Salt Okunur" tone="accent" />
          </div>
          <button
            ref={closeButtonRef}
            type="button"
            onClick={onClose}
            aria-label="Detay çekmecesini kapat"
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#1B2B43] text-[#A8B8CD] hover:border-[#304968] hover:text-[#F5F9FF]"
          >
            <CloseIcon className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 space-y-5 overflow-y-auto p-5 sm:p-6">
          {/* 1. İşlem Bilgileri */}
          <section className="space-y-3 rounded-[14px] border border-[#1B2B43] bg-[#0D192B] p-4">
            <h3 className="border-b border-[#1B2B43] pb-2 text-xs font-semibold uppercase tracking-wider text-[#A8B8CD]">
              İşlem Bilgileri
            </h3>
            <dl className="space-y-2.5 text-xs">
              <div>
                <dt className="text-[#A8B8CD]">İşlem Açıklaması</dt>
                <dd className="mt-0.5 text-sm font-semibold text-[#F5F9FF]">
                  {presentation.label}
                </dd>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <dt className="text-[#A8B8CD]">Teknik İşlem Kodu</dt>
                  <dd className="mt-0.5 break-all font-mono text-[#2DD4BF]">
                    {log.action}
                  </dd>
                </div>
                <div>
                  <dt className="text-[#A8B8CD]">Modül</dt>
                  <dd className="mt-0.5 font-medium text-[#F5F9FF]">
                    {presentation.moduleLabel}
                  </dd>
                </div>
              </div>
              <div>
                <dt className="text-[#A8B8CD]">Tarih ve Saat (İstanbul)</dt>
                <dd className="mt-0.5 font-mono text-[#F5F9FF]">
                  {dateText} · {timeText}
                </dd>
              </div>
            </dl>
          </section>

          {/* 2. Yönetici Bilgileri */}
          <section className="space-y-3 rounded-[14px] border border-[#1B2B43] bg-[#0D192B] p-4">
            <h3 className="border-b border-[#1B2B43] pb-2 text-xs font-semibold uppercase tracking-wider text-[#A8B8CD]">
              Yönetici Bilgileri
            </h3>
            {log.actor ? (
              <div className="space-y-2 text-xs">
                <p className="text-sm font-medium text-[#F5F9FF]">
                  {log.actor.fullName}
                </p>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-[#A8B8CD]">Kayıtlı Güncel Rol:</span>
                  <AdminStatusBadge
                    label={ROLE_LABELS[log.actor.role] ?? log.actor.role}
                    tone="neutral"
                  />
                </div>
              </div>
            ) : (
              <p className="text-xs italic text-[#A8B8CD]">
                Kullanıcı bilgisi mevcut değil
              </p>
            )}
          </section>

          {/* 3. Kaynak Bilgileri */}
          <section className="space-y-3 rounded-[14px] border border-[#1B2B43] bg-[#0D192B] p-4">
            <h3 className="border-b border-[#1B2B43] pb-2 text-xs font-semibold uppercase tracking-wider text-[#A8B8CD]">
              Kaynak Bilgileri
            </h3>
            <dl className="grid gap-3 text-xs sm:grid-cols-2">
              <div>
                <dt className="text-[#A8B8CD]">Kaynak Türü</dt>
                <dd className="mt-0.5 font-medium text-[#F5F9FF]">
                  {getEntityTypeLabel(log.entityType)}
                </dd>
              </div>
              <div>
                <dt className="text-[#A8B8CD]">Kaynak Kimliği</dt>
                <dd className="mt-0.5 break-all font-mono text-[#F5F9FF]">
                  {log.entityId}
                </dd>
              </div>
            </dl>
          </section>

          {/* 4. İşlem Detayları (Güvenli Allowlist) */}
          <section className="space-y-3 rounded-[14px] border border-[#1B2B43] bg-[#0D192B] p-4">
            <h3 className="border-b border-[#1B2B43] pb-2 text-xs font-semibold uppercase tracking-wider text-[#A8B8CD]">
              İşlem Detayları
            </h3>
            {safeMetadata.length === 0 ? (
              <p className="text-xs text-[#A8B8CD]">
                Bu işlem için güvenli ek detay kaydı bulunmuyor.
              </p>
            ) : (
              <dl className="space-y-2.5 text-xs">
                {safeMetadata.map((entry) => (
                  <div key={entry.key}>
                    <dt className="text-[#A8B8CD]">{entry.label}</dt>
                    <dd className="mt-0.5 break-words font-medium text-[#F5F9FF]">
                      {entry.value}
                    </dd>
                  </div>
                ))}
              </dl>
            )}
          </section>
        </div>
      </aside>
    </div>
  );
}

"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { useAdminAuth } from "@/components/admin/admin-auth-provider";
import { AdminErrorState } from "@/components/admin/admin-error-state";
import { AdminLayout } from "@/components/admin/admin-layout";
import { AdminSkeleton } from "@/components/admin/admin-skeleton";
import { CheckInWorkspace } from "@/components/admin/checkin/checkin-workspace";
import { PermissionGuard } from "@/components/admin/permission-guard";
import { findAdminEventById } from "@/lib/api/admin-events";
import type { AdminEventListItem } from "@/types/event-admin";

function EventCheckInScannerContent() {
  const params = useParams<{ id: string }>();
  const eventId = typeof params?.id === "string" ? params.id : "";
  const { session } = useAdminAuth();

  const [eventItem, setEventItem] = useState<AdminEventListItem | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isRefreshingEvent, setIsRefreshingEvent] = useState(false);
  const [refreshError, setRefreshError] = useState<string | null>(null);
  const [lastRefreshedAt, setLastRefreshedAt] = useState<string | null>(null);
  const isRefreshingRef = useRef(false);

  useEffect(() => {
    if (!session || !eventId) return;
    const controller = new AbortController();
    setLoading(true);
    setError(null);

    findAdminEventById({
      role: session.user.role,
      isDemo: session.isDemo,
      accessToken: session.accessToken,
      eventId,
      signal: controller.signal,
    })
      .then((found) => {
        if (controller.signal.aborted) return;
        if (!found) {
          setError("Seçilen etkinlik bulunamadı veya erişilemiyor.");
        } else {
          setEventItem(found);
          setLastRefreshedAt(new Date().toISOString());
        }
      })
      .catch((err) => {
        if (!controller.signal.aborted) {
          setError(
            err instanceof Error
              ? err.message
              : "Etkinlik bilgisi yüklenemedi.",
          );
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      });

    return () => controller.abort();
  }, [session, eventId]);

  const handleRefreshEvent = useCallback(async () => {
    if (!session || !eventId || isRefreshingRef.current) return;
    isRefreshingRef.current = true;
    setIsRefreshingEvent(true);
    setRefreshError(null);

    try {
      const found = await findAdminEventById({
        role: session.user.role,
        isDemo: session.isDemo,
        accessToken: session.accessToken,
        eventId,
      });
      if (!found) {
        setRefreshError("Etkinlik bilgisi yenilenemedi.");
      } else {
        setEventItem(found);
        setLastRefreshedAt(new Date().toISOString());
      }
    } catch (err) {
      setRefreshError(
        err instanceof Error
          ? err.message
          : "Etkinlik bilgileri yenilenirken hata oluştu.",
      );
    } finally {
      isRefreshingRef.current = false;
      setIsRefreshingEvent(false);
    }
  }, [session, eventId]);

  if (loading) {
    return (
      <div className="space-y-4">
        <AdminSkeleton className="h-24 w-full" />
        <AdminSkeleton className="h-96 w-full" />
      </div>
    );
  }

  if (error || !eventItem) {
    return (
      <div className="space-y-4">
        <AdminErrorState message={error ?? "Etkinlik bulunamadı."} />
        <Link
          href="/admin/checkin"
          className="inline-flex min-h-[44px] items-center rounded-[10px] border border-[#1B2B43] bg-[#0D192B] px-4 py-2 text-xs font-medium text-[#F5F9FF] hover:border-[#304968]"
        >
          ← Etkinlik Seçimine Dön
        </Link>
      </div>
    );
  }

  return (
    <CheckInWorkspace
      event={eventItem}
      enableLiveCamera
      onRefreshEvent={handleRefreshEvent}
      isRefreshingEvent={isRefreshingEvent}
      lastRefreshedAt={lastRefreshedAt}
      eventRefreshError={refreshError}
    />
  );
}

export default function EventCheckInPage() {
  return (
    <AdminLayout
      breadcrumbs={[
        { label: "Yönetim", href: "/admin" },
        { label: "QR Check-in", href: "/admin/checkin" },
        { label: "Katılım Doğrulama" },
      ]}
    >
      <PermissionGuard permission="events:checkin">
        <EventCheckInScannerContent />
      </PermissionGuard>
    </AdminLayout>
  );
}

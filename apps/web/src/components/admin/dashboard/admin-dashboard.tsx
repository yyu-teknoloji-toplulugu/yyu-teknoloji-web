"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useAdminAuth } from "@/components/admin/admin-auth-provider";
import { AdminErrorState } from "@/components/admin/admin-error-state";
import { hasPermission } from "@/lib/admin/permissions";
import { getDashboardData } from "@/lib/api/dashboard";
import { cn } from "@/lib/cn";
import type {
  AnalyticsTimeRange,
  DashboardDataPayload,
} from "@/types/dashboard";
import { ApplicationAnalyticsChart } from "./application-analytics-chart";
import { ContentDistributionChart } from "./content-distribution-chart";
import { DashboardQuickActions } from "./dashboard-quick-actions";
import { DashboardStatistics } from "./dashboard-statistics";
import { DashboardWelcome } from "./dashboard-welcome";
import { RecentActivityTimeline } from "./recent-activity-timeline";
import { RecentApplicationsWidget } from "./recent-applications-widget";
import { RecentBlogPostsWidget } from "./recent-blog-posts-widget";
import { UpcomingEventsWidget } from "./upcoming-events-widget";

export function AdminDashboard() {
  const { session } = useAdminAuth();
  const [analyticsRange, setAnalyticsRange] =
    useState<AnalyticsTimeRange>("30d");
  const [payload, setPayload] = useState<DashboardDataPayload | null>(null);
  const [isInitialLoading, setIsInitialLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [fatalError, setFatalError] = useState<string | null>(null);
  const [refreshFeedback, setRefreshFeedback] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  const abortControllerRef = useRef<AbortController | null>(null);
  const requestSeqRef = useRef(0);
  const hasLoadedOnceRef = useRef(false);

  const fetchDashboard = useCallback(
    async (options: { isManualRefresh?: boolean; range?: AnalyticsTimeRange } = {}) => {
      if (!session) return;

      const targetRange = options.range ?? analyticsRange;
      const isManual = Boolean(options.isManualRefresh);

      abortControllerRef.current?.abort();
      const controller = new AbortController();
      abortControllerRef.current = controller;

      const seq = ++requestSeqRef.current;

      if (!hasLoadedOnceRef.current) {
        setIsInitialLoading(true);
      } else {
        setIsRefreshing(true);
      }
      setFatalError(null);
      if (isManual) {
        setRefreshFeedback(null);
      }

      try {
        const result = await getDashboardData({
          role: session.user.role,
          userId: session.user.id,
          isDemo: session.isDemo,
          accessToken: session.accessToken,
          analyticsRange: targetRange,
          signal: controller.signal,
        });

        if (seq !== requestSeqRef.current || controller.signal.aborted) {
          return;
        }

        hasLoadedOnceRef.current = true;
        setPayload(result);

        if (isManual) {
          setRefreshFeedback({
            type: "success",
            message: "Panel verileri başarıyla güncellendi.",
          });
        }
      } catch (err) {
        if (err instanceof DOMException && err.name === "AbortError") {
          return;
        }
        if (seq !== requestSeqRef.current) {
          return;
        }

        const msg =
          err instanceof Error
            ? err.message
            : "Veriler yenilenirken beklenmeyen bir hata oluştu.";

        if (!hasLoadedOnceRef.current) {
          setFatalError(msg);
        } else {
          setRefreshFeedback({
            type: "error",
            message: msg,
          });
        }
      } finally {
        if (seq === requestSeqRef.current) {
          setIsInitialLoading(false);
          setIsRefreshing(false);
        }
      }
    },
    [session, analyticsRange],
  );

  useEffect(() => {
    fetchDashboard();
    return () => {
      abortControllerRef.current?.abort();
    };
  }, [fetchDashboard]);

  if (!session) return null;

  const role = session.user.role;
  const canEvents = hasPermission(role, "events:manage");
  const canApplications = hasPermission(role, "applications:view");
  const canBlog = hasPermission(role, "blog:view");
  const canAudit = hasPermission(role, "audit_logs:view");

  const handleRangeChange = (nextRange: AnalyticsTimeRange) => {
    setAnalyticsRange(nextRange);
  };

  if (fatalError && !payload) {
    return (
      <AdminErrorState
        message={fatalError}
        onRetry={() => fetchDashboard({ isManualRefresh: true })}
      />
    );
  }

  const emptySection = {
    data: null,
    source: "UNAVAILABLE" as const,
    error: null,
  };

  const isEditorOnly = canBlog && !canApplications && !canEvents;

  return (
    <div className="space-y-6">
      {/* ROW 01: Kişiselleştirilmiş Karşılama & Yenileme */}
      <DashboardWelcome
        fullName={session.user.fullName}
        role={role}
        isRefreshing={isRefreshing}
        lastUpdatedAt={payload?.fetchedAt ?? null}
        refreshFeedback={refreshFeedback}
        onRefresh={() => fetchDashboard({ isManualRefresh: true })}
      />

      {/* ROW 02: Rol Duyarlı İstatistik Kartları */}
      <DashboardStatistics
        role={role}
        section={payload?.statistics ?? emptySection}
        loading={isInitialLoading}
      />

      {/* ROW 03: Analiz ve İçerik Dağılım Grafikleri */}
      {canApplications || canBlog ? (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {canApplications ? (
            <div
              className={cn(
                canBlog ? "lg:col-span-7" : "lg:col-span-12",
              )}
            >
              <ApplicationAnalyticsChart
                section={payload?.applicationAnalytics ?? emptySection}
                range={analyticsRange}
                onRangeChange={handleRangeChange}
                loading={isInitialLoading}
                onRetry={() => fetchDashboard({ isManualRefresh: true })}
              />
            </div>
          ) : null}

          {canBlog ? (
            <div
              className={cn(
                canApplications ? "lg:col-span-5" : "lg:col-span-7",
              )}
            >
              <ContentDistributionChart
                section={payload?.contentDistribution ?? emptySection}
                loading={isInitialLoading}
                onRetry={() => fetchDashboard({ isManualRefresh: true })}
              />
            </div>
          ) : null}

          {isEditorOnly ? (
            <div className="lg:col-span-5">
              <DashboardQuickActions role={role} />
            </div>
          ) : null}
        </div>
      ) : null}

      {/* ROW 04: Yaklaşan Etkinlikler ve Hızlı İşlemler */}
      {canEvents || !isEditorOnly ? (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {canEvents ? (
            <div className="lg:col-span-7">
              <UpcomingEventsWidget
                section={payload?.upcomingEvents ?? emptySection}
                loading={isInitialLoading}
                onRetry={() => fetchDashboard({ isManualRefresh: true })}
              />
            </div>
          ) : null}

          {!isEditorOnly ? (
            <div className={cn(canEvents ? "lg:col-span-5" : "lg:col-span-12")}>
              <DashboardQuickActions role={role} />
            </div>
          ) : null}
        </div>
      ) : null}

      {/* ROW 05: Son Başvurular ve Son Blog Yazıları */}
      {canApplications || canBlog ? (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {canApplications ? (
            <div className={cn(canBlog ? "lg:col-span-6" : "lg:col-span-12")}>
              <RecentApplicationsWidget
                section={payload?.recentApplications ?? emptySection}
                loading={isInitialLoading}
                onRetry={() => fetchDashboard({ isManualRefresh: true })}
              />
            </div>
          ) : null}

          {canBlog ? (
            <div
              className={cn(
                canApplications ? "lg:col-span-6" : "lg:col-span-12",
              )}
            >
              <RecentBlogPostsWidget
                section={payload?.recentBlogPosts ?? emptySection}
                isEditorView={role === "EDITOR"}
                loading={isInitialLoading}
                onRetry={() => fetchDashboard({ isManualRefresh: true })}
              />
            </div>
          ) : null}
        </div>
      ) : null}

      {/* ROW 06: Son Yönetici Hareketleri (Tam Genişlik) */}
      {canAudit ? (
        <RecentActivityTimeline
          section={payload?.recentActivity ?? emptySection}
          loading={isInitialLoading}
          onRetry={() => fetchDashboard({ isManualRefresh: true })}
        />
      ) : null}
    </div>
  );
}

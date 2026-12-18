import type {
  AnalyticsTimeRange,
  ApplicationAnalyticsPoint,
} from "@/types/dashboard";

/**
 * Yalnızca geliştirme (development) ortamında kullanılan deterministik
 * başvuru oluşturma (createdAt) zaman serisi verileri.
 */
export const mockApplicationAnalyticsSeries: Record<
  AnalyticsTimeRange,
  {
    points: ApplicationAnalyticsPoint[];
    totalsByCurrentStatus: {
      total: number;
      approved: number;
      rejected: number;
      pending: number;
    };
  }
> = {
  "7d": {
    points: [
      { key: "2026-12-09", label: "09 Ara", createdCount: 2 },
      { key: "2026-12-10", label: "10 Ara", createdCount: 4 },
      { key: "2026-12-11", label: "11 Ara", createdCount: 3 },
      { key: "2026-12-12", label: "12 Ara", createdCount: 5 },
      { key: "2026-12-13", label: "13 Ara", createdCount: 2 },
      { key: "2026-12-14", label: "14 Ara", createdCount: 6 },
      { key: "2026-12-15", label: "15 Ara", createdCount: 4 },
    ],
    totalsByCurrentStatus: {
      total: 26,
      approved: 14,
      rejected: 4,
      pending: 8,
    },
  },
  "30d": {
    points: [
      { key: "w1", label: "16–22 Kas", createdCount: 11 },
      { key: "w2", label: "23–29 Kas", createdCount: 16 },
      { key: "w3", label: "30 Kas–06 Ara", createdCount: 14 },
      { key: "w4", label: "07–13 Ara", createdCount: 22 },
      { key: "w5", label: "14–15 Ara", createdCount: 10 },
    ],
    totalsByCurrentStatus: {
      total: 73,
      approved: 45,
      rejected: 11,
      pending: 17,
    },
  },
  "90d": {
    points: [
      { key: "2026-09", label: "Eyl (Son)", createdCount: 18 },
      { key: "2026-10", label: "Ekim", createdCount: 42 },
      { key: "2026-11", label: "Kasım", createdCount: 54 },
      { key: "2026-12", label: "Aralık", createdCount: 38 },
    ],
    totalsByCurrentStatus: {
      total: 152,
      approved: 98,
      rejected: 22,
      pending: 32,
    },
  },
  "12m": {
    points: [
      { key: "2026-02", label: "Şub", createdCount: 12 },
      { key: "2026-04", label: "Nis", createdCount: 24 },
      { key: "2026-06", label: "Haz", createdCount: 14 },
      { key: "2026-08", label: "Ağu", createdCount: 19 },
      { key: "2026-10", label: "Ekim", createdCount: 42 },
      { key: "2026-12", label: "Ara", createdCount: 38 },
    ],
    totalsByCurrentStatus: {
      total: 214,
      approved: 142,
      rejected: 34,
      pending: 38,
    },
  },
};

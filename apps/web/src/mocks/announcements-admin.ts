import type { AdminAnnouncementListItem } from "@/types/announcement-admin";

export interface DemoAnnouncementRecord extends AdminAnnouncementListItem {
  content: string;
}

export const mockAdminAnnouncements: DemoAnnouncementRecord[] = [
  {
    id: "ann-demo-1",
    title: "2026–2027 Dönemi Komite Başvuruları Başladı",
    slug: "donem-komite-basvurulari-basladi",
    content:
      "Yazılım Geliştirme, Eğitim ve Ar-Ge, Organizasyon ve Tasarım komitelerimize yeni dönem başvuruları açılmıştır. Başvuru formunu web sitemiz üzerinden iletebilirsiniz.",
    isPinned: true,
    publishedAt: "2026-12-10T09:00:00+03:00",
    author: {
      id: "demo-board",
      fullName: "Yönetim Kurulu Üyesi (Demo)",
    },
  },
  {
    id: "ann-demo-2",
    title: "Haftalık Açık Kaynak Çalışma Saati Duyurusu",
    slug: "haftalik-acik-kaynak-calisma-saati",
    content:
      "Her Çarşamba 15:00'te Mühendislik Fakültesi ortak çalışma alanında açık kaynak projelerimiz üzerine eşli programlama oturumları düzenliyoruz.",
    isPinned: false,
    publishedAt: "2026-12-13T14:30:00+03:00",
    author: {
      id: "demo-lead",
      fullName: "Komite Lideri (Demo)",
    },
  },
  {
    id: "ann-demo-3",
    title: "Yeni Web Platformu Geliştirme Süreci Hakkında",
    slug: "yeni-web-platformu-gelistirme-sureci",
    content:
      "Topluluk web platformumuzun yönetim paneli ve etkinlik altyapısı ekip üyelerimizin katkılarıyla aşamalı olarak yayına hazırlanmaktadır.",
    isPinned: false,
    publishedAt: "2026-12-14T11:15:00+03:00",
    author: {
      id: "demo-super-admin",
      fullName: "Barış Someroğlu (Demo)",
    },
  },
];

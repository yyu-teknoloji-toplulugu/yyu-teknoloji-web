import type {
  AnnouncementItem,
  CommitteeItem,
  SponsorItem,
} from "@/types/community";

export const mockCommittees: CommitteeItem[] = [
  {
    id: "11111111-1111-4111-8111-111111111111",
    name: "Yazılım Geliştirme Komitesi",
    slug: "yazilim-gelistirme",
    description:
      "Web, mobil ve açık kaynak projeler geliştirir; teknik atölyeler ve hackathon hazırlıkları düzenler.",
    iconName: "code",
    lead: {
      id: "lead-1",
      fullName: "Barış Someroğlu",
      avatarUrl: null,
    },
  },
  {
    id: "22222222-2222-4222-8222-222222222222",
    name: "Eğitim ve Ar-Ge Komitesi",
    slug: "egitim-arge",
    description:
      "Algoritma, veri bilimi ve temel programlama eğitimleriyle 1. sınıf öğrencilerinin adaptasyonunu destekler.",
    iconName: "book",
    lead: {
      id: "lead-2",
      fullName: "Eğitim Koordinatörü",
      avatarUrl: null,
    },
  },
  {
    id: "33333333-3333-4333-8333-333333333333",
    name: "Organizasyon ve Etkinlik Komitesi",
    slug: "organizasyon",
    description:
      "Zirve, seminer, ideathon ve kampüs içi topluluk buluşmalarının planlama süreçlerini yürütür.",
    iconName: "calendar",
    lead: null,
  },
  {
    id: "44444444-4444-4444-8444-444444444444",
    name: "Tasarım ve Sosyal Medya Komitesi",
    slug: "tasarim-medya",
    description:
      "Topluluğun görsel kimliğini, UI/UX çalışmalarını ve dijital iletişim kanallarını yönetir.",
    iconName: "palette",
    lead: null,
  },
];

export const mockAnnouncements: AnnouncementItem[] = [
  {
    id: "ann-1",
    title: "2026-2027 Dönemi Komite Başvuruları Açıldı",
    slug: "donem-komite-basvurulari-acildi",
    content:
      "Yazılım Geliştirme, Eğitim ve Ar-Ge, Organizasyon ve Tasarım komitelerimize yeni dönem başvuruları başlamıştır. Başvuru sayfasından formunuzu iletebilirsiniz.",
    isPinned: true,
    publishedAt: "2026-12-10T09:00:00+03:00",
    author: {
      id: "auth-1",
      fullName: "Yönetim Kurulu",
    },
  },
  {
    id: "ann-2",
    title: "Yeni Web Platformu Geliştirme Süreci Başladı",
    slug: "yeni-web-platformu-gelistirme-sureci",
    content:
      "Topluluğumuzun kurumsal web sitesi, teknik blogu ve QR biletli etkinlik sistemi açık kaynak standartlarıyla geliştiriliyor.",
    isPinned: false,
    publishedAt: "2026-12-05T14:30:00+03:00",
    author: {
      id: "auth-2",
      fullName: "Yazılım Geliştirme Komitesi",
    },
  },
];

export const mockSponsors: SponsorItem[] = [
  {
    id: "sp-1",
    name: "Van YYÜ Teknokent",
    logoUrl: null,
    websiteUrl: null,
    tier: "Ekosistem Paydaşı",
  },
];

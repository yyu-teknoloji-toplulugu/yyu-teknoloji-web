import type { AdminEventListItem } from "@/types/event-admin";

export const mockAdminEvents: AdminEventListItem[] = [
  {
    id: "evt-demo-1",
    slug: "ilk-web-uygulaman",
    title: "İlk Web Uygulaman: React Atölyesi",
    location: "Mühendislik Fakültesi Bilgisayar Laboratuvarı",
    startsAt: "2027-03-06T14:00:00+03:00",
    endsAt: "2027-03-06T17:00:00+03:00",
    capacity: 40,
    status: "UPCOMING",
    committee: {
      id: "comm-software",
      name: "Yazılım Geliştirme Komitesi",
    },
    _count: { registrations: 18 },
  },
  {
    id: "evt-demo-2",
    slug: "acik-kaynaga-ilk-katki",
    title: "Açık Kaynağa İlk Katkı ve Git İş Akışları",
    location: "Çevrim içi (Google Meet)",
    startsAt: "2027-03-13T11:00:00+03:00",
    endsAt: "2027-03-13T13:00:00+03:00",
    capacity: null,
    status: "UPCOMING",
    committee: {
      id: "comm-software",
      name: "Yazılım Geliştirme Komitesi",
    },
    _count: { registrations: 25 },
  },
  {
    id: "evt-demo-3",
    slug: "veriden-hikayeye-python",
    title: "Veriden Hikâyeye: Python ile Veri Analizi",
    location: "YYÜ Teknokent Seminer Salonu",
    startsAt: "2026-12-16T10:00:00+03:00",
    endsAt: "2026-12-16T16:00:00+03:00",
    capacity: 30,
    status: "ONGOING",
    committee: {
      id: "comm-education",
      name: "Eğitim ve Ar-Ge Komitesi",
    },
    _count: { registrations: 28 },
  },
  {
    id: "evt-demo-4",
    slug: "sonbahar-tanisma-bulusmasi",
    title: "Sonbahar Dönemi Tanışma Buluşması",
    location: "Cengiz Andiç Kültür Merkezi",
    startsAt: "2026-10-18T13:30:00+03:00",
    endsAt: "2026-10-18T15:30:00+03:00",
    capacity: 120,
    status: "COMPLETED",
    committee: {
      id: "comm-org",
      name: "Organizasyon ve Etkinlik Komitesi",
    },
    _count: { registrations: 112 },
  },
];

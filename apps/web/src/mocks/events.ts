import type { EventDetail } from "@/types/event";

export const mockEvents: EventDetail[] = [
  {
    id: "demo-1",
    slug: "web-atolyesi",
    title: "İlk web uygulaman",
    startsAt: "2027-03-06T14:00:00+03:00",
    endsAt: "2027-03-06T17:00:00+03:00",
    location: "Bilgisayar Laboratuvarı",
    coverImageUrl: null,
    capacity: 40,
    status: "UPCOMING",
    committee: {
      id: "comm-software",
      name: "Yazılım Geliştirme Komitesi",
      slug: "yazilim-gelistirme",
    },
    _count: { registrations: 18 },
    summary: "React ile bir etkinlik kartı tasarla ve ilk sayfanı oluştur.",
    description:
      "Bir taslağı bileşenlere ayırıp etkinlik bilgilerini ekrana taşıyacağız. Son bölümde küçük ekranlarda yerleşimi test edeceğiz. Bilgisayarını yanında getirmen yeterli.",
  },
  {
    id: "demo-2",
    slug: "acik-kaynak",
    title: "Açık kaynağa ilk katkı",
    startsAt: "2027-03-13T11:00:00+03:00",
    endsAt: "2027-03-13T13:00:00+03:00",
    location: "Çevrim içi",
    coverImageUrl: null,
    capacity: null,
    status: "UPCOMING",
    committee: {
      id: "comm-software",
      name: "Yazılım Geliştirme Komitesi",
      slug: "yazilim-gelistirme",
    },
    _count: { registrations: 25 },
    summary: "Bir GitHub görevini seçmekten kod incelemesine kadar tüm adımları dene.",
    description:
      "Örnek bir depoda kendi dalımızı açacak, küçük bir dokümantasyon değişikliği yapacak ve inceleme isteği göndereceğiz.",
  },
  {
    id: "demo-3",
    slug: "veri-atolyesi",
    title: "Veriden hikâyeye",
    startsAt: "2027-03-20T13:30:00+03:00",
    endsAt: "2027-03-20T16:30:00+03:00",
    location: "Bilgisayar Laboratuvarı",
    coverImageUrl: null,
    capacity: 35,
    status: "UPCOMING",
    committee: {
      id: "comm-education",
      name: "Eğitim Komitesi",
      slug: "egitim",
    },
    _count: { registrations: 12 },
    summary: "Python ile bir veri kümesini incele ve bulgularını grafikle anlat.",
    description:
      "Eksik verileri belirleyip basit bir araştırma sorusu seçeceğiz. Küçük gruplarla hazırladığımız grafikleri karşılaştıracağız.",
  },
];

import type { AdminApplicationListItem } from "@/types/application-admin";

/**
 * Yalnızca geliştirme (development) demo modunda kullanılan sentetik başvuru verileri.
 * Gerçek öğrenci bilgisi içermez; e-posta adresleri teslim edilemeyen örnek alan adındadır.
 */
export const mockAdminApplicationsList: AdminApplicationListItem[] = [
  {
    id: "app-demo-1",
    type: "COMMITTEE",
    status: "PENDING",
    fullName: "Zeynep Demir",
    email: "zeynep.ornek@example.edu.tr",
    department: "Bilgisayar Mühendisliği",
    grade: "2. Sınıf",
    motivation:
      "Web geliştirme ve açık kaynak projelerde aktif görev almak, topluluk etkinliklerinde teknik atölyelere katkı sunmak istiyorum.\n\nÖzellikle React ve TypeScript tarafında ekip arkadaşlarıyla ortak projeler geliştirmeyi hedefliyorum.",
    reviewNote: null,
    createdAt: "2026-12-15T10:15:00+03:00",
    committee: {
      id: "comm-software",
      name: "Yazılım Geliştirme Komitesi",
    },
  },
  {
    id: "app-demo-2",
    type: "MEMBERSHIP",
    status: "APPROVED",
    fullName: "Emre Kaya",
    email: "emre.ornek@example.edu.tr",
    department: "Bilgisayar Programcılığı",
    grade: "1. Sınıf",
    motivation:
      "Algoritma ve temel programlama eğitimlerine katılarak yazılım geliştirme pratiğimi artırmak istiyorum.",
    reviewNote: "Oryantasyon toplantısına davet edildi.",
    createdAt: "2026-12-14T14:40:00+03:00",
    committee: null,
  },
  {
    id: "app-demo-3",
    type: "COMMITTEE",
    status: "PENDING",
    fullName: "Merve Aydın",
    email: "merve.ornek@example.edu.tr",
    department: "Endüstri Mühendisliği",
    grade: "3. Sınıf",
    motivation:
      "Topluluk zirvelerinin planlanması, sponsorluk iletişimi ve kampüs içi koordinasyon süreçlerinde yer almak istiyorum.",
    reviewNote: null,
    createdAt: "2026-12-13T16:20:00+03:00",
    committee: {
      id: "comm-org",
      name: "Organizasyon ve Etkinlik Komitesi",
    },
  },
  {
    id: "app-demo-4",
    type: "COMMITTEE",
    status: "REJECTED",
    fullName: "Kerem Şahin",
    email: "kerem.ornek@example.edu.tr",
    department: "Elektrik-Elektronik Mühendisliği",
    grade: "4. Sınıf",
    motivation: "Atölye düzenleme ekibine katılmak istiyorum.",
    reviewNote: "Bu dönem için komite kontenjanı dolmuştur.",
    createdAt: "2026-12-12T09:10:00+03:00",
    committee: {
      id: "comm-education",
      name: "Eğitim ve Ar-Ge Komitesi",
    },
  },
  {
    id: "app-demo-5",
    type: "MEMBERSHIP",
    status: "PENDING",
    fullName: "Elif Yıldız",
    email: "elif.ornek@example.edu.tr",
    department: "Yazılım Mühendisliği",
    grade: "1. Sınıf",
    motivation:
      "Yeni başlayan öğrenciler için düzenlenen çalışma gruplarında yer almak ve proje kültürünü öğrenmek istiyorum.",
    reviewNote: null,
    createdAt: "2026-12-11T11:05:00+03:00",
    committee: null,
  },
  {
    id: "app-demo-6",
    type: "COMMITTEE",
    status: "APPROVED",
    fullName: "Ahmet Çelik",
    email: "ahmet.ornek@example.edu.tr",
    department: "Görsel İletişim Tasarımı",
    grade: "2. Sınıf",
    motivation:
      "Etkinlik afişleri, sosyal medya görselleri ve arayüz prototipleri hazırlayarak tasarım ekibine destek vermek istiyorum.",
    reviewNote: "Portfolyo incelemesi olumlu sonuçlandı.",
    createdAt: "2026-12-10T15:30:00+03:00",
    committee: {
      id: "comm-design",
      name: "Tasarım ve Sosyal Medya Komitesi",
    },
  },
  {
    id: "app-demo-7",
    type: "MEMBERSHIP",
    status: "PENDING",
    fullName: "Deniz Arslan",
    email: "deniz.ornek@example.edu.tr",
    department: "Matematik",
    grade: "2. Sınıf",
    motivation:
      "Veri bilimi ve Python atölyelerine katılmak ve topluluk projelerinde veri analizi tarafında çalışmak istiyorum.",
    reviewNote: null,
    createdAt: "2026-12-09T13:45:00+03:00",
    committee: null,
  },
  {
    id: "app-demo-8",
    type: "COMMITTEE",
    status: "PENDING",
    fullName: "Selin Koç",
    email: "selin.ornek@example.edu.tr",
    department: "Bilgisayar Mühendisliği",
    grade: "3. Sınıf",
    motivation:
      "1. sınıf öğrencilerine yönelik algoritma ve Git eğitimlerinde mentorluk yapmak istiyorum.",
    reviewNote: null,
    createdAt: "2026-12-08T10:00:00+03:00",
    committee: {
      id: "comm-education",
      name: "Eğitim ve Ar-Ge Komitesi",
    },
  },
  {
    id: "app-demo-9",
    type: "MEMBERSHIP",
    status: "APPROVED",
    fullName: "Burak Yılmaz",
    email: "burak.ornek@example.edu.tr",
    department: "Bilgisayar Programcılığı",
    grade: "2. Sınıf",
    motivation:
      "Topluluğun haftalık açık kaynak çalışma saatlerine düzenli olarak katılmak istiyorum.",
    reviewNote: null,
    createdAt: "2026-12-07T17:15:00+03:00",
    committee: null,
  },
  {
    id: "app-demo-10",
    type: "COMMITTEE",
    status: "PENDING",
    fullName: "Nisa Öztürk",
    email: "nisa.ornek@example.edu.tr",
    department: "Yönetim Bilişim Sistemleri",
    grade: "2. Sınıf",
    motivation:
      "Topluluk içi iletişim ve etkinlik duyuru süreçlerini koordine etmek istiyorum.",
    reviewNote: null,
    createdAt: "2026-12-06T12:20:00+03:00",
    committee: {
      id: "comm-org",
      name: "Organizasyon ve Etkinlik Komitesi",
    },
  },
  {
    id: "app-demo-11",
    type: "MEMBERSHIP",
    status: "PENDING",
    fullName: "Oğuzhan Aktaş",
    email: "oguzhan.ornek@example.edu.tr",
    department: "Bilgisayar Mühendisliği",
    grade: "1. Sınıf",
    motivation:
      "Yazılım geliştirme ekosistemini tanımak ve hackathon takımlarında yer almak istiyorum.",
    reviewNote: null,
    createdAt: "2026-12-05T09:50:00+03:00",
    committee: null,
  },
];

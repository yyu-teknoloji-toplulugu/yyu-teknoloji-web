# Van YYÜ Teknoloji Topluluğu Kurumsal Web Sitesi (`yyu-teknoloji-web`)

Van Yüzüncü Yıl Üniversitesi (YYÜ) Teknoloji Topluluğu'nun dijital vitrini, kurumsal iletişim merkezi ve etkinlik/üye yönetim platformu olarak geliştirilen resmi web uygulaması deposudur.

## Projenin Amacı ve Kapsamı

- **Ana Sayfa:** Topluluk vizyonu, öne çıkan duyurular, yaklaşan etkinlik sayacı ve ekosistem paydaşları.
- **Hakkımızda & Yönetim Yapısı:** Topluluk misyonu, yönetim kurulu ve aktif komitelerin tanıtımı.
- **Etkinlikler & Duyurular:** Hackathon, ideathon, teknik eğitim ve zirvelerin listelenmesi, detay sayfaları ve başvuru/kayıt yönlendirmeleri.
- **Üyelik & Komite Başvuru Alanı:** Öğrencilerin topluluğa ve komitelere başvurabileceği dinamik form yapısı.
- **Yönetim Paneli (Admin):** Yetkili yönetim kurulu üyelerinin etkinlik, duyuru ve içerikleri yönetebileceği korumalı panel.
- **Mobil Uygulama ile Ortak Altyapı:** Backend API ve veritabanı katmanı, topluluğun mobil uygulamasıyla (`yyu-teknoloji-mobil`) ortak çalışacak şekilde sözleşme öncelikli (Contract-First) tasarlanır.

## Proje Ekibi ve Görev Dağılımı

| Rol | Sorumlu | GitHub |
| --- | --- | --- |
| Proje Lideri & Siber Güvenlik / QA Tek Yetkilisi | Barış Someroğlu | `@barissomeroglu10` |
| UI / UX Tasarımı | Zeynep Gülsoy | — |
| Frontend Geliştirme (Web) | Baran Öztunç | `@baran-oztunc` |
| Backend & API (Web & Mobil Ortak) | Medine Akıncı | `@medineakinci1212-tech` |
| Veritabanı Mimarisi | Pulat Alemdar | — |
| DevOps, Sunucu & Deployment | Bulut Sarıtaş | `@bulutsrttt` |

## Çalışma Akışı ve Geliştirme Kuralları

- **Merkezi Pano:** Tüm görevler `yyu-teknoloji-toplulugu` organizasyonunun 1 numaralı GitHub Project panosu (*YYÜ Teknoloji Topluluğu Yazılım Komitesi - Master Board*) üzerinden takip edilir:
  `Backlog -> Todo -> In Progress -> In Review (PR) -> Done`
- **Sözleşme Öncelikli Geliştirme (Contract-First):** Backend ve Veritabanı ekibi ilk aşamada şemayı ve API sözleşmelerini (örnek JSON yanıtlarıyla) yayınlar; Frontend ekibi paralel olarak mock verilerle geliştirme yapar.
- **Branch & PR Standardı:**
  1. `main` branch'ine doğrudan commit/push yapılmaz.
  2. Her görev için `feat/<gorev-adi>` veya `fix/<hata-adi>` formatında branch açılır.
  3. Açılan her Pull Request (PR) açıklamasında ilgili issue referansı (`Closes #<issue_no>`) bulunur.
  4. Tüm PR'lar `.github/CODEOWNERS` kuralı gereği `@barissomeroglu10` güvenlik/kalite onayından geçtikten sonra merge edilir.
- **Güvenlik ve Mimari Standartları:** Ayrıntılı kurallar [`.antigravityrules`](.antigravityrules) dosyasında tanımlıdır.

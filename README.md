# Van YYÜ Teknoloji Topluluğu Kurumsal Web Sitesi (`yyu-teknoloji-web`)

Van Yüzüncü Yıl Üniversitesi (YYÜ) Teknoloji Topluluğu'nun dijital vitrini, kurumsal iletişim merkezi, teknik **Blog & Makale** yayın platformu ve etkinlik/üye yönetim sistemi olarak geliştirilen resmi web uygulaması deposudur.

## Teknoloji Yığını

- **Frontend (Web):** Next.js (App Router, TypeScript) + Tailwind CSS (`apps/web`)
- **Backend & API (Web & Mobil Ortak):** NestJS (TypeScript, Swagger/OpenAPI, `class-validator`) (`apps/api`)
- **Veritabanı & ORM:** PostgreSQL + Prisma ORM (`apps/api/prisma`)
- **DevOps & Kalite:** Docker Compose + GitHub Actions CI (`lint`, `typecheck`, `build`)

## Projenin Amacı ve Kapsamı

- **Ana Sayfa:** Topluluk vizyonu, öne çıkan duyurular, yaklaşan etkinlik sayacı, son blog yazıları ve ekosistem paydaşları.
- **Hakkımızda & Yönetim Yapısı:** Topluluk misyonu, yönetim kurulu ve aktif komitelerin tanıtımı.
- **Etkinlikler, Kayıt & QR Bilet:** Hackathon, ideathon, teknik eğitim ve zirvelerin listelenmesi; web üzerinden etkinlik kaydı, **mobil uygulamadan QR bilet görüntüleme** ve etkinlik kapısında **Admin Paneli üzerinden kamera/kod ile QR doğrulama (check-in)**.
- **Duyurular:** Topluluk duyurularının yayınlanması ve arşivlenmesi.
- **Blog & Teknik Makaleler (`/blog`):** Üyelerin teknik rehberler ve topluluk yazıları paylaşabileceği; kategori, etiket, yazar kartı, okuma süresi ve SEO destekli yayın modülü.
- **Üyelik & Komite Başvuru Alanı:** Öğrencilerin topluluğa ve komitelere başvuru yapabileceği dinamik form yapısı.
- **Yönetim Paneli (`/admin`):** Rol bazlı yetkilendirme (`SUPER_ADMIN`, `BOARD_MEMBER`, `EDITOR`, `COMMITTEE_LEAD`) ile blog yazıları (`Taslak -> İnceleme -> Yayında`), etkinlikler, **QR check-in yoklama ekranı**, duyurular ve başvuruların yönetildiği korumalı CMS paneli.
- **Mobil Uygulama ile Ortak Altyapı:** NestJS API ve PostgreSQL katmanı, `yyu-teknoloji-mobil` ile ortak çalışacak şekilde sözleşme öncelikli (Contract-First) tasarlanır.

Detaylı sistem mimarisi ve veri modeli özeti için [`docs/architecture.md`](docs/architecture.md), ilk kez başlayacak ekip üyeleri için [`EKIP_BASLANGIC_REHBERI.txt`](EKIP_BASLANGIC_REHBERI.txt) dosyasına bakın.

## Proje Ekibi ve Görev Dağılımı

| Rol | Sorumlu | GitHub |
| --- | --- | --- |
| Proje Lideri & Siber Güvenlik / QA Tek Yetkilisi | Barış Someroğlu | `@barissomeroglu10` |
| Frontend & UI Geliştirme (Blog, Görsel Bütünlük & Animasyon) | Zeynep Gülsoy | `@gulsoyzeynep13-wq` |
| Frontend Geliştirme (Admin Paneli, QR Check-in & API Entegrasyonu) | Baran Öztunç | `@baran-oztunc` |
| Backend & API (Web & Mobil Ortak - NestJS) | Medine Akıncı | `@medineakinci1212-tech` |
| Veritabanı Mimarisi (PostgreSQL & Prisma) | Serhat Pulat | `@srhatplt0` |
| DevOps, Sunucu & Deployment | Bulut Sarıtaş | `@bulutsrttt` |

## Çalışma Akışı ve Geliştirme Kuralları

- **Merkezi Pano:** Tüm görevler `yyu-teknoloji-toplulugu` organizasyonunun 1 numaralı GitHub Project panosu (*YYÜ Teknoloji Topluluğu Yazılım Komitesi - Master Board*) üzerinden takip edilir:
  `Backlog -> Todo -> Üzerinde çalışılanlar -> In Review (PR) -> Done`
- **Design-in-Code (Referans Bazlı Frontend Geliştirme):** Sıfırdan Figma çizimleriyle vakit kaybetmek yerine Frontend ekibi (`@baran-oztunc` ve `@gulsoyzeynep13-wq`) `kapsul.org.tr` görsel ve geçiş çizgisini referans alarak doğrudan Next.js + Tailwind CSS üzerinde senkron şekilde geliştirme yapar.
- **Sözleşme Öncelikli Geliştirme (Contract-First):** Veritabanı (Prisma şeması) ve Backend (Swagger `/api/docs` + [`docs/api-contract.md`](docs/api-contract.md)) sözleşmesi doğrultusunda Frontend ekibi paralel olarak geliştirme yapar.
- **Branch & PR Standardı:**
  1. `main` branch'i korumalıdır; doğrudan commit/push yapılamaz.
  2. Her görev için `feat/<gorev-adi>` veya `fix/<hata-adi>` formatında branch açılır.
  3. Açılan her Pull Request (PR) açıklamasında ilgili issue referansı (`Closes #<issue_no>`) bulunur.
  4. Tüm PR'lar `.github/CODEOWNERS` kuralı gereği `@barissomeroglu10` güvenlik/kalite onayından geçtikten sonra merge edilir.
- **Güvenlik ve Mimari Standartları:** Ayrıntılı kurallar [`.antigravityrules`](.antigravityrules) dosyasında tanımlıdır.

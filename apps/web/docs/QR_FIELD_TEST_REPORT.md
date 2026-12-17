# YYÜ Teknoloji Topluluğu — QR Saha ve Uçtan Uca Doğrulama Raporu (Faz 09: FIELD TEST)

**Tarih:** 17 Aralık 2026  
**Branch:** `feat/web-qr-checkin`  
**Checkpoint Commit:** `09c291f` (`feat(web): implement camera QR check-in, attendance verification, feedback and mobile optimization`)  
**Veritabanı:** `yyu_admin_local_dev` (PostgreSQL 19, izole yerel geliştirme veritabanı)

---

## 1. Hazırlanan İzole Test Kayıtları ve QR Görselleri (Saklı)

Fiziksel kamera testleri kullanıcı onayı beklenene kadar korunmak üzere aşağıdaki izole test kayıtları ve 800×800 PNG QR görselleri oluşturulmuştur (ham bilet tokenları raporda gizlenmiştir):

- **Etkinlik A:** `YYU_PHASE_09_TEST_EVENT_A` (`03b445be-1042-49e3-a6c7-3e0af270ec66`)
- **Etkinlik B:** `YYU_PHASE_09_TEST_EVENT_B` (`2335395b-a6c9-448a-b4fe-e4562ad3d58b`)
- **Yerel QR Görsel Klasörü:** `C:\Users\baran\.gemini\antigravity\brain\3cdfb5e0-818e-43a6-8995-59a50cd1e722\scratch\qr-field-test\`
  - `test-event-a-valid.png` (TEST A — Etkinlik A için geçerli yeni yoklama)
  - `test-event-b-wrong-event.png` (TEST B — Etkinlik B'ye ait bilet, yanlış etkinlik testi)
  - `test-event-a-manual.png` (TEST C — Manuel doğrulama testi için ayrı kayıt)
  - `test-event-a-mobile.png` (TEST D — Ek fiziksel telefon kamerası testi)
  - `test-invalid-local.png` (`YYU-LOCAL-INVALID-TEST` — geçersiz yerel format testi)

---

## 2. Test Doğrulama Matrisi

| Test ID | Senaryo | Cihaz / Ortam | Beklenen Sonuç | Gerçekleşen Sonuç | Doğrulama Yöntemi | Veritabanı Doğrulaması | Durum |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **FT-01** | İlk başarılı yoklama (`YYU_PHASE_09_AUTO_TEST`) | API + DB | HTTP 201, `ATTENDED`, `alreadyCheckedIn: false`, `checkedInAt` dolu | HTTP `201`, `ATTENDED`, `alreadyCheckedIn: false`, zaman damgası dolu | Gerçek API Testi | `ATTENDED` ve `checkedInAt` doğrulandı | **PASS** |
| **FT-02** | Mükerrer bilet okutma | API + DB | HTTP 201, `alreadyCheckedIn: true`, ilk `checkedInAt` korunur | HTTP `201`, `alreadyCheckedIn: true`, `timestampPreserved: true` | Gerçek API Testi | Mükerrer kayıt açılmadı, zaman korundu | **PASS** |
| **FT-03** | `EVENT_CHECK_IN` denetim kaydı | API + DB | `GET /admin/audit-logs` içinde `EVENT_CHECK_IN` kaydı | `EVENT_CHECK_IN` kaydı bulundu (`50` kayıt tarandı) | Gerçek API Testi | Audit log kalıcılığı doğrulandı | **PASS** |
| **FT-04** | Farklı etkinlik bileti | API | HTTP 400 hata yanıtı | HTTP `400` döndü | Gerçek API Testi | İlgisiz kayıt değiştirilmedi | **PASS** |
| **FT-05** | Üretim `/dev/qr-scanner` koruması | Üretim Next.js (`next start`) | HTTP 404 | `middleware.ts` düzeltmesi sonrası HTTP `404` | Gerçek Sunucu İsteği | — | **PASS** |
| **FT-06** | Fiziksel dizüstü kamera ile ilk yoklama (`TEST A`) | Laptop Web Kamerası | **"Giriş Onaylandı"** | Kullanıcı fiziksel testi bekleniyor | Manuel Fiziksel Kamera | Bekleniyor | **WAITING FOR USER** |
| **FT-07** | Fiziksel kamera ile mükerrer okutma (`TEST A`) | Laptop Web Kamerası | **"Bu Bilet Daha Önce Kullanılmış"** | Kullanıcı fiziksel testi bekleniyor | Manuel Fiziksel Kamera | Bekleniyor | **WAITING FOR USER** |
| **FT-08** | Fiziksel kamera ile yanlış etkinlik (`TEST B`) | Laptop Web Kamerası | **"Yanlış Etkinlik Bileti"** | Kullanıcı fiziksel testi bekleniyor | Manuel Fiziksel Kamera | Bekleniyor | **WAITING FOR USER** |
| **FT-09** | Kamera kapalıyken manuel doğrulama (`TEST C`) | Masaüstü / Mobil Tarayıcı | **"Giriş Onaylandı"** + manuel sayaç artışı | Kullanıcı testi bekleniyor | Manuel Arayüz | Bekleniyor | **WAITING FOR USER** |
| **FT-10** | Fiziksel akıllı telefon kamerası (`TEST D`) | Akıllı Telefon (HTTPS) | Arka kamera, odak, ses/titreşim (destekleniyorsa) | Yerel HTTPS tüneli/sertifikası ile kullanıcı testi bekleniyor | Manuel Fiziksel Cihaz | — | **WAITING FOR USER** |

---

## 3. Bilinen Backend Eşzamanlılık Sınırlaması

`apps/api/src/registrations/registrations.service.ts` içindeki `checkInByQr` metodu `prisma.$transaction` içinde `findUnique` → JS `status === ATTENDED` kontrolü → `update` uygular. PostgreSQL varsayılan `Read Committed` izolasyon seviyesinde iki farklı görevli cihazının aynı bileti aynı milisaniyede okutması atomik koşullu güncelleme (`updateMany({ where: { id, status: "REGISTERED" } })`) olmadan veritabanı düzeyinde engellenemez. Frontend tarafında aynı cihazda `isSubmittingRef` senkron kilidi aktif olarak çift gönderimi önler.

---

## 4. Fiziksel Akıllı Telefon HTTPS Test Rehberi

- Akıllı telefonda `localhost` telefonun kendisini ifade ettiği için telefon tarayıcısından bilgisayarın yerel ağ IP adresine (ör. `https://192.168.x.x:3000`) erişilmelidir.
- Tarayıcılar `getUserMedia` kamera API'si ve `Secure` BFF oturum çerezleri için **HTTPS** gerektirir.
- Güvenli yerel test için yalnızca yerel ağda çalışan güvenilir sertifikalı (ör. `mkcert` + yerel ters vekil) bir HTTPS katmanı üzerinden Next.js ve API (`CORS_ORIGIN` eşleşecek şekilde) sunulmalı; PostgreSQL (`5432`) ve yönetim uç noktaları asla herkese açık internete açılmamalıdır.

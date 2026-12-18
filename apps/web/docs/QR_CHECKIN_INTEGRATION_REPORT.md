# YYÜ Teknoloji Topluluğu — QR Check-in Entegrasyon Raporu (Faz 04: VERIFY)

Bu rapor, GitHub Issue #16 kapsamında geliştirilen **YYÜ Scan Center** kamera tabanlı QR tarayıcısının gerçek NestJS check-in API'si (`POST /api/v1/admin/events/:id/check-in`) ve PostgreSQL (`yyu_admin_local_dev`) yoklama sistemi ile entegrasyonunu belgelemektedir.

---

## 1. Kameradan Backend'e Uçtan Uca İş Akışı

1. **Yetkili Oturum & Kamera Başlatma:** `useCheckInController` (`apps/web/src/hooks/use-check-in-controller.ts`), yalnızca `events:checkin` yetkisine sahip (`SUPER_ADMIN`, `BOARD_MEMBER`, `COMMITTEE_LEAD`) ve iptal edilmemiş bir etkinlik seçiliyse kamera başlatılmasına izin verir.
2. **Yerel QR Çözümleme:** `useQrScanner` (`apps/web/src/hooks/use-qr-scanner.ts`), `BarcodeDetector` (Native) veya `@zxing/browser` (fallback) ile kareleri tarar ve `validateDecodedQrStructure()` üzerinden yalnızca `YYU-EVT:<eventId>:<qrToken>` veya ham bilet tokenı formatındaki içerikleri kabul eder. Dış URL veya rastgele QR kodlarına yönlendirme yapılmaz.
3. **Geçici Callback & Senkron Kilit:** Ham QR içeriği React bileşen state'ine yazılmaz; `onCandidateDetected(rawToken, summary)` geçici callback'i aracılığıyla `useCheckInController`'a iletilir. Controller senkron `isSubmittingRef` kilidini alır, QR taramayı duraklatır ve `PROCESSING` durumuna geçer (`"Bilet doğrulanıyor..."`).
4. **API İsteği & Yanıt Doğrulama:** `checkInParticipant(eventId, { qrToken })` tek bir `POST /api/v1/admin/events/:id/check-in` isteği gönderir. Yanıt `isValidCheckInResponse()` ile çalışma zamanında doğrulanır (`status === "ATTENDED"`, `typeof alreadyCheckedIn === "boolean"`, `attendee.fullName` mevcut).
5. **Sonuç Gösterimi & Sıfırlama:** `ScannerResultCard` (`apps/web/src/components/admin/checkin/scanner-result-card.tsx`), sonucu gösterir ve `"Sonraki Bileti Tara"` / `"Tekrar Tara"` (`onReset`) ile sonraki katılımcı için taramayı yeniden başlatır.

---

## 2. API İstek Mimarisi ve Yanıt Eşlemesi

- **Endpoint:** `POST /api/v1/admin/events/:id/check-in`
- **Yetkili Roller:** `SUPER_ADMIN`, `BOARD_MEMBER`, `COMMITTEE_LEAD` (`EDITOR` ve `MEMBER` için HTTP `403`).
- **İstek Gövdesi:** `{ "qrToken": "<decoded-ticket-value>" }` (`CheckInDto`: min 16, max 200 karakter). Seçili etkinliğin `eventId` parametresi URL'de sabit tutulur; QR içindeki etkinlik kimliği ile seçili etkinlik kimliğini otomatik değiştirme yapılmaz.
- **Yanıt ve Hata Eşlemesi (`mapCheckInError`):**
  - `alreadyCheckedIn === false` ve `status === "ATTENDED"` → `SUCCESS` (`"Giriş Onaylandı"`)
  - `alreadyCheckedIn === true` → `ALREADY_CHECKED_IN` (`"Bu Bilet Daha Önce Kullanılmış"`)
  - HTTP `400` (farklı etkinlik) → `WRONG_EVENT` (`"Farklı Etkinlik Bileti"`)
  - HTTP `400` (iptal edilmiş kayıt) → `CANCELLED_REGISTRATION` (`"İptal Edilmiş Bilet"`)
  - HTTP `404` (geçersiz bilet mesajı doğrulandığında) → `INVALID_TICKET` (`"Geçersiz Bilet"`)
  - HTTP `401` / `403` / `409` / `429` / `500` / `503` / `504` ve ağ kesintileri → Belirsiz veya hata durumuna göre doğru Türkçe geri bildirim; ağ/zaman aşımı hatalarında `NETWORK_ERROR` (`"İşlem sonucu doğrulanamadı."` — `"Bağlantı kesilmiş olabilir. Katılım durumunu kontrol etmek için bileti yeniden okutun."`). Zaman aşımına uğrayan `POST` istekleri otomatik olarak tekrarlanmaz.

---

## 3. Tekrarlı Okuma Koruması ve Eşzamanlılık Sınırlamaları

- **Frontend Koruması:**
  - `isSubmittingRef` senkron kilidi aynı anda birden fazla check-in isteği gönderilmesini engeller.
  - `controllerEpochRef` etkinlik değişimi, oturum kapanması veya bileşen unmount sonrası dönen eski yanıtları yok sayar.
  - `useQrScanner` içindeki `leftFrameSinceLast` ve `DUPLICATE_SCAN_COOLDOWN_MS = 2500` mekanizması, sabit tutulan aynı QR kodunun art arda karelerde tekrar tetiklenmesini engeller.
- **Backend Eşzamanlılık Notu (Önemli):**
  - `apps/api/src/registrations/registrations.service.ts` içindeki `checkInByQr` metodu `prisma.$transaction` içinde önce `findUnique`, ardından JS katmanında `status === ATTENDED` kontrolü ve `update` işlemi yapar. PostgreSQL varsayılan `Read Committed` izolasyon seviyesinde iki farklı görevli cihazı aynı anda aynı bileti okutursa her iki işlem de `REGISTERED` okuyup `ATTENDED` yazabilir.
  - Bu faz kapsamında backend değiştirilmemiştir; backend ekibine ileride atomik koşullu güncelleme (`updateMany({ where: { id, status: "REGISTERED" } })` ile etkilenen satır sayısını kontrol etme) önerilmektedir.

---

## 4. Kamera Yaşam Döngüsü ve Gizlilik Koruması

- **Yaşam Döngüsü:** Etkinlik değiştiğinde, oturum kapandığında veya sayfa kapandığında kamera akışı (`MediaStream` track'leri) durdurulur, çözücü kaynakları serbest bırakılır ve geçici sonuçlar temizlenir.
- **Gizlilik:** Ham QR tokenları, katılımcı e-postası, öğrenci numarası, JWT tokenları veya kamera kareleri kalıcı depolamaya (`localStorage`/`sessionStorage`), URL'lere, hata mesajlarına veya UI ekranına yazılmaz. `ScannerResultCard` yalnızca katılımcı adı-soyadı, varsa bölümü ve `Europe/Istanbul` saat diliminde yoklama zamanını gösterir. Sonuçlar `RESULT_AUTO_CLEAR_MS` (45 saniye) hareketsizlik sonrasında otomatik temizlenir.
- **Real / Demo Ayrımı:** `checkInParticipant` içinde üretim ortamında demo modu devre dışıdır; gerçek API hatasında sessizce demo sonucuna düşülmez.

---

## 5. Doğrulama Ortamı ve Test Sonuçları

- **İzole Veritabanı:** `yyu_admin_local_dev` (PostgreSQL 19, `localhost:5432`)
- **API & DB Doğrulaması (İzole `YYU_QR_PHASE_04_TEST` etkinliği, test sonrası temizlendi):**
  - İlk check-in: HTTP `201`, `alreadyCheckedIn: false`, `status: "ATTENDED"`, `checkedInAt` dolu.
  - İkinci check-in: HTTP `201`, `alreadyCheckedIn: true`, `status: "ATTENDED"`.
  - Denetim kaydı (`GET /api/v1/admin/audit-logs`): `EVENT_CHECK_IN` aksiyonu doğrulandı.
  - Farklı etkinlik (`400`), geçersiz token (`404`), yetkisiz `EDITOR` rolü (`403`) doğrulandı.
- **Tarayıcı Doğrulaması (Simüle edilmiş Chromium kamera akışı):**
  - `/admin/login` gerçek giriş, `/admin/checkin` etkinlik seçimi, `/admin/events/[id]/checkin` simüle kamera başlatma/duraklatma ve `/dev/qr-scanner` önizleme rotası `PAGE_ERRORS=0` ile doğrulandı.

---

## 6. Fiziksel Kamera ile Manuel Doğrulama Rehberi

1. Yerel PostgreSQL (`yyu_admin_local_dev`), NestJS API (`http://localhost:4000`) ve Next.js (`http://localhost:3000`) sunucularını başlatın.
2. `/admin/login` üzerinden `SUPER_ADMIN` veya `BOARD_MEMBER` hesabıyla giriş yapın.
3. Üye hesabıyla (`POST /api/v1/events/:id/register`) yalnızca yerel test etkinliğine kayıt oluşturun ve dönen `qrPayload` değerini yerel bir QR oluşturucu ile ekranınızda görüntüleyin (asla loglara veya Git'e eklemeyin).
4. `/admin/checkin` sayfasından test etkinliğini seçip **"Kamerayı Başlat"** butonuna tıklayın ve QR kodu kameraya gösterin.
5. İlk okutmada **"Giriş Onaylandı"**, **"Sonraki Bileti Tara"** sonrası ikinci okutmada **"Bu Bilet Daha Önce Kullanılmış"** sonucunu gözlemleyin.

---

## 7. Önerilen Backend Etkinlik Geneli Yoklama Özeti Sözleşmesi (Faz 07 Notu)

Mevcut backend'de `_count.registrations` alanı iptal edilen kayıtları da içerdiğinden gerçek yoklama yüzdesini veya etkinlik geneli katılan sayısını doğrudan vermemektedir. Frontend şu anda bu endpoint'e istek atmaz; backend ekibi için önerilen sözleşme:

- **Önerilen Endpoint (Henüz Uygulanmadı):** `GET /api/v1/admin/events/:id/attendance-summary`
- **Gerekli Yetki:** `SUPER_ADMIN`, `BOARD_MEMBER`, `COMMITTEE_LEAD`
- **Kayıt Durumu Semantiği:**
  - `activeRegistrations`: `REGISTERED` + `ATTENDED` (iptal edilmemiş aktif kayıtlar)
  - `attendedCount`: `ATTENDED`
  - `remainingCount`: `REGISTERED` (`activeRegistrations - attendedCount`)
  - `cancelledCount`: `CANCELLED`
  - `attendanceRate`: `activeRegistrations > 0 ? Math.round((attendedCount / activeRegistrations) * 100) : 0`
  - `updatedAt`: ISO zaman damgası


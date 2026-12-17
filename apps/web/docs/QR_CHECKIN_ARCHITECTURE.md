# Issue #16 — Kamera ile QR Check-in Mimari ve Entegrasyon Dokümanı (Faz 01)

**Tarih:** 17 Aralık 2026
**Branch:** `feat/web-qr-checkin` (PR #28 açıkken `feat/web-admin-panel` `6ee3916` üzerine stacked branch)
**Hedef:** Etkinlik kapısında yetkili rollerin kamera ile QR bilet doğrulaması ve yoklama (`EVENT_CHECK_IN`) yapması

---

## 1. Doğrulanan Backend Sözleşmesi

- **Check-in Uç Noktası:** `POST /api/v1/admin/events/:id/check-in`
- **Yetkili Roller (`RolesGuard`):** `SUPER_ADMIN`, `BOARD_MEMBER`, `COMMITTEE_LEAD` (`EDITOR` ve `MEMBER` için `403 Forbidden`)
- **İstek Gövdesi (`CheckInDto`):** `{ qrToken: string }` (16–200 karakter; ham 48 karakterlik hex token veya `YYU-EVT:<eventId>:<qrToken>`)
- **Yanıt (`RegistrationsService.checkInByQr`):**
  - `alreadyCheckedIn`: `boolean` (`true` ise katılımcı zaten `ATTENDED`)
  - `status`: `"ATTENDED"`
  - `checkedInAt`: ISO zaman damgası
  - `attendee`: `{ id, fullName, email, department, studentNumber }`
- **Hata Durumları:** `404` ("Geçersiz QR bilet kodu."), `400` ("Bu QR bilet seçili etkinliğe ait değildir." / "Bu etkinlik kaydı iptal edilmiştir."), `401/403` yetkilendirme hataları.

---

## 2. Frontend Mimarisi ve Yetkilendirme

- **RBAC Yetki Anahtarı:** `events:checkin` ([permissions.ts](../src/lib/admin/permissions.ts))
- **Tip & API Servisi:** [checkin-admin.ts](../src/types/checkin-admin.ts) ve [admin-checkin.ts](../src/lib/api/admin-checkin.ts) (`checkInParticipant`, `validateQrTokenInput`)
- **Rotalar:**
  - `/admin/checkin`: Etkinlik seçim ekranı (arama, sayfalama, aktif/tamamlanmış/iptal ayrımı)
  - `/admin/events/[id]/checkin`: Etkinlik bazlı tarayıcı kabuğu (`IDLE` durumunda; Faz 01'de kamera donanımı başlatılmaz)
- **Tarayıcı Durum Modeli (`ScannerState`):** `IDLE`, `REQUESTING_PERMISSION`, `CAMERA_READY`, `SCANNING`, `PROCESSING`, `SUCCESS`, `ALREADY_CHECKED_IN`, `INVALID_TICKET`, `WRONG_EVENT`, `CANCELLED_REGISTRATION`, `CAMERA_ERROR`, `NETWORK_ERROR`, `PERMISSION_DENIED`, `PAUSED`, `STOPPED`.

---

## 3. Önerilen Kamera & QR Okuma Teknolojisi (Faz 02 İçin)

- **Önerilen Yaklaşım:** Öncelikli olarak tarayıcının yerleşik **`BarcodeDetector`** API'sini (varsa sıfır ekstra paket) kullanıp, desteklemeyen tarayıcılar (Safari/Firefox) için **`@zxing/browser`** (hafif, TypeScript destekli, MIT lisanslı, arka kamera `facingMode: "environment"` ve `stop()` yaşam döngüsü yönetimi güçlü) ile tek bir birleşik tarama katmanı kurulması önerilir.
- Faz 01 aşamasında çakışan kütüphaneler kurulmamıştır ve kamera izni istenmemektedir.

---

## 4. Kamera Ortamı, Güvenlik ve Gizlilik Kuralları

- **Güvenlik Başlığı:** `next.config.ts` içindeki `Permissions-Policy: camera=(self), microphone=(), geolocation=()` politikası aynı origin'de kamera kullanımına uyumludur; mikrofon izni verilmez.
- **Güvenli Bağlam (Secure Context):** `getUserMedia` yalnızca `http://localhost` veya **HTTPS** üzerinde çalışır; gerçek telefon testleri için HTTPS tüneli/ortamı gereklidir.
- **Gizlilik:** Ham `qrToken` konsola yazılmaz, URL'lere veya `localStorage`/`sessionStorage`'a kaydedilmez; kamera kareleri sunucuya gönderilmez, tarama tamamen tarayıcı içinde yapılır.
- **PR Notu:** `feat/web-qr-checkin` şu anda `feat/web-admin-panel` (`6ee3916`) üzerine stacked durumdadır; PR #28 `main`'e merge edilmeden QR PR'ı açılırsa base branch veya merge sırası dikkate alınmalıdır.

---

## 5. Faz 02–04 Gerçek Kamera ve API Entegrasyonu

- **Tarayıcı Arayüzü (Faz 02):** `CheckInWorkspace`, `ScannerViewport`, `ScannerControlBar`, `ScannerResultCard`, `ScannerStatusBadge` ve `/dev/qr-scanner` önizleme rotası oluşturuldu.
- **Kamera & QR Çözümleme Motoru (Faz 03):** `useCameraStream` (`getUserMedia`, arka kamera seçimi, fener/torch desteği, kamera değiştirme) ve `useQrScanner` (`BarcodeDetector` + `@zxing/browser` fallback, `validateDecodedQrStructure()` yapısal doğrulaması) eklendi.
- **Gerçek Zamanlı API & Yoklama Akışı (Faz 04):**
  - `useCheckInController` (`apps/web/src/hooks/use-check-in-controller.ts`) senkron `isSubmittingRef` kilidi, `controllerEpochRef` eski yanıt koruması, `PROCESSING` ("Bilet doğrulanıyor...") durumu, 45 sn otomatik sonuç temizliği ve etkinlik/oturum/unmount temizliği sağlar.
  - `checkInParticipant` ve `isValidCheckInResponse` (`apps/web/src/lib/api/admin-checkin.ts`) yanıt yapısını çalışma zamanında doğrular (`status === "ATTENDED"`, `alreadyCheckedIn` boolean, `attendee.fullName`) ve `400/401/403/404/409/429/500/503/504` ile ağ hatalarını Türkçe sonuçlara eşler.
  - Detaylı test ve eşzamanlılık notları için [QR_CHECKIN_INTEGRATION_REPORT.md](./QR_CHECKIN_INTEGRATION_REPORT.md) dosyasına bakın.

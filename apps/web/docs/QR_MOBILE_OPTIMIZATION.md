# YYÜ Scan Center — Mobil Deneyim ve Kamera Optimizasyonu (Faz 08: MOBILITY)

Bu doküman, GitHub Issue #16 kapsamında **YYÜ Scan Center** QR check-in arayüzünün akıllı telefon, tablet ve masaüstü cihazlarda güvenilir, hızlı ve erişilebilir çalışması için yapılan mobil ve kamera optimizasyonlarını belgeler.

---

## 1. Mobil Tarayıcı Mimarisi ve Dinamik Görünüm (`dvh` / `svh`)

- **Dinamik Yükseklik:** `ScannerViewport` yalnızca `100vh` yerine `min-h-[340px] sm:min-h-[420px] max-h-[68dvh]` ve `supports-[height:100svh]:max-h-[68svh]` kullanarak mobil tarayıcı adres çubuğu açılıp kapandığında kontrol çubuğunun ekran dışına taşmasını önler.
- **Odak Modu (`focusMode`):** `min-h-[100dvh]` ile birlikte `env(safe-area-inset-top)` ve `env(safe-area-inset-bottom)` boşlukları uygulanır; masaüstünde `ESC`, mobilde ise görünür `"Odaktan Çık"` düğmesi ile çıkılır. Odak modu değiştiğinde kamera akışı yeniden başlatılmaz.
- **Mobil Manuel Giriş:** `#manual-ticket-input` üzerinde `text-base sm:text-xs` (`16px`) kullanılarak iOS Safari ve mobil tarayıcılarda sanal klavye açıldığında istenmeyen sayfa yakınlaştırması (auto-zoom) önlenir.
- **Mobil İstatistik Çekmecesi:** `CheckInStatisticsDrawer` açıldığında (`isStatsDrawerOpen`), `useCheckInController` QR çözümlemeyi duraklatır; kapandığında kasıtlı duraklatmayı bozmaz ve durdurulmuş kamerayı otomatik başlatmaz.

---

## 2. QR Hedefleme Geometrisi (`object-cover` + Ayna Eşlemesi)

- **Sorun:** `ScannerVideo` `object-cover` ile kırpılırken, önceki sabit `%68` merkez kırpımı farklı en-boy oranlarında görünür hedef çerçevesiyle (`ScannerTargetFrame`) tam örtüşmeyebiliyordu.
- **Çözüm (`calculateQrSourceCrop` — `apps/web/src/lib/checkin/qr-geometry.ts`):**
  - `video.videoWidth` / `video.videoHeight` ile DOM üzerindeki `video.getBoundingClientRect()` ve `targetFrameRef.current.getBoundingClientRect()` ölçülür.
  - `coverScale = Math.max(videoRect.width / videoWidth, videoRect.height / videoHeight)` ve `offsetX` / `offsetY` taşma payları hesaplanır.
  - Ön kamera ayna önizlemesi (`isMirrored`) aktifse yatay eksen terslenir (`videoRect.width - (rawRelLeft + targetRect.width)`).
  - Kaynak koordinatlar `[0..videoWidth]`, `[0..videoHeight]` sınırlarına sıkıca sabitlenir (clamp).
- **Önbellekli Ölçüm:** Geometri her karede değil, yalnızca `ResizeObserver`, `loadedmetadata`, `resize` ve `orientationchange` olaylarında yeniden hesaplanır.

---

## 3. Uyarlanabilir Çözümleme, Pil ve Yaşam Döngüsü

- **Uyarlanabilir Tarama Sıklığı:** `useQrScanner` her karedeki çözümleme süresini (`performance.now()`) ölçerek aralığı dinamik ayarlar: hızlı masaüstü (`~95ms`, ~10.5 fps), standart mobil (`125ms`, ~8 fps), düşük performanslı mobil (`200ms`, ~5 fps). Desteklenen tarayıcılarda `requestVideoFrameCallback` kullanılır.
- **Kamera Kısıtları:** `1280×720` (`facingMode: { ideal: "environment" }`) tercih edilir; 4K zorlanmaz. `track.getCapabilities()` üzerinde destekleniyorsa `focusMode: "continuous"` ve `exposureMode: "continuous"` uygulanır; desteklenmiyorsa mevcut kamera akışı korunur.
- **Sekme Görünürlüğü ve Temizlik:** `document.hidden` olduğunda aktif tarama duraklatılır; arka planda tarama yapılmaz ve sekmeye dönüldüğünde kullanıcının açık devam etmesi beklenir. `ended` track olayı kameranın fiziksel olarak kesilmesini yakalar. Bileşen unmount olduğunda tüm track'ler durdurulur, torch kapatılır, observer'lar ve zamanlayıcılar temizlenir, `decoderRef.current?.dispose()` çağrılır.

---

## 4. Mobil İzin ve Güvenli HTTPS Test Gereksinimleri

- **Yerel Ağ vs. `localhost`:** Akıllı telefonda `http://localhost:3000` telefonun kendisini ifade eder. Gerçek cihaz testi için bilgisayarın yerel ağ IP'si kullanılmalı, ancak tarayıcılar **`getUserMedia` kamera API'si için `https://` (veya `localhost`)** zorunlu kılar.
- **BFF & Çerezler:** `http://192.168.x.x` (HTTPS olmadan) üzerinde hem kamera erişimi engellenir hem de `Secure` çerezler tarayıcı tarafından reddedilebilir. Fiziksel telefon testi için yerel güvenilir HTTPS sertifikası (ör. `mkcert` tabanlı ters vekil) ile frontend, API `CORS_ORIGIN` ve BFF adreslerinin aynı güvenli kök üzerinden yapılandırılması gerekir.
- **İzin Hata Mesajları:** Güvenli bağlam eksikliği (`"Kamera için güvenli bağlantı gerekiyor."`), izin reddi (`"Kamera erişimine izin verilmedi..."`), kamera meşgul (`"Kamera başka bir uygulama tarafından kullanılıyor olabilir."`) ve kamera yok (`"Kullanılabilir kamera bulunamadı."`) açık Türkçe rehberle sunulur; kamera açılamasa bile `ManualTicketPanel` çalışır.

---

## 5. Test Edilen Ortamlar ve Bilinen Sınırlamalar

- **Doğrulananlar (Emülasyon & Simülasyon):** 18 temsilci mobil/tablet/masaüstü ekran boyutu (`320×568` – `1920×1080`), 10 sentetik geometri vakası, 100 döngülük uzun oturum kararlılık testi ve simüle kamera akışı.
- **Bilinen Sınırlamalar / Faz 09:** Fiziksel akıllı telefon kamerası, gerçek iOS Safari `getUserMedia` / sanal klavye davranışı ve fiziksel donanım titreşim/flaş testleri Faz 09 kapsamında gerçek cihazda doğrulanmalıdır.

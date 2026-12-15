# Motion Sistemi Dokümantasyonu (`apps/web`)

Bu doküman, Van YYÜ Teknoloji Topluluğu web platformu (`apps/web`) için geliştirilen modüler hareket ve etkileşim mimarisini özetler.

## 1. Mimari ve Klasör Yapısı

- `src/lib/motion/tokens.ts` — Temel süre (`MOTION_DURATION`), eğri (`MOTION_EASE`) ve `data-motion-*` hedefleri (`MOTION_TARGETS`).
- `src/lib/motion/transition-config.ts` — Sayfa geçişleri (`pageTransitionConfig`: giriş/çıkış süreleri, ilerleme çizgisi gecikmesi, devre dışı rotalar).
- `src/lib/motion/intro-config.ts` — Digital Lake açılış deneyimi ayarları (`digitalLakeIntroConfig`: masaüstü `2200ms`, mobil `1500ms`, güvenlik zaman aşımı `3000ms`, `sessionStorage` anahtarı `yyu-digital-lake-intro-seen-v1`).
- `src/lib/motion/interaction-config.ts` — Mikro etkileşim ayarları (`microInteractionConfig`: navbar kaydırma eşiği `80px` + histerezis `18px`, manyetik buton güçleri, spot ışık yoğunluğu `0.18`, ripple süresi `450ms`).
- `src/lib/motion/hero-config.ts` — Sinematik Hero zaman çizelgesi (`heroMotionConfig`).
- `src/lib/motion/background-config.ts` — Canlı arka plan ayarları (`technologyBackgroundConfig`: devre sinyalleri, radar, dalgalar, spot ışık, parçacıklar, derinlik).
- `src/lib/motion/scroll-config.ts` — Kaydırma ve parallax ayarları (`scrollMotionConfig`).

## 2. Temel Bileşenler ve Kullanım

- **Sayfa Geçişleri (`PageTransitionProvider`, `TransitionProgressBar`, `PageEntrance`, `app/template.tsx`):** `layout.tsx` Server Component olarak kalıcıdır; yalnızca sayfa içeriği `template.tsx` üzerinden `450ms` (mobilde `280ms`) giriş yapar.
- **Açılış Deneyimi (`DigitalLakeIntro`, `DigitalLakeWaves`):** Yalnızca `/` üzerinde sekme başına bir kez oynatılır; `Animasyonu Geç` butonu veya `Escape` ile anında geçilebilir.
- **Yeni Scroll Reveal Ekleme (`ScrollReveal`):**
  ```tsx
  <ScrollReveal variant="fade-up" delay={90} duration={600}>
    <YourCard />
  </ScrollReveal>
  ```
  Desteklenen varyantlar: `fade`, `fade-up`, `fade-down`, `slide-left`, `slide-right`, `scale-in`, `mask-reveal`, `stagger`, `line-reveal`. SSR çıktısı her zaman görünürdür; yalnızca ilk ekranın altındaki öğeler `IntersectionObserver` ile açılır ve hızlı kaydırmada/odakta anında görünür olur.
- **Sayısal Sayaç (`AnimatedCounter`):** Gerçek sayısal istatistikleri `0`'dan nihai değere sayar; ekran okuyucular için sabit `aria-label` sunar.

## 3. Erişilebilirlik ve Animasyonları Devre Dışı Bırakma

- **Sistem Tercihi:** `@media (prefers-reduced-motion: reduce)` ve `useInteractionPreferences()` tüm hareketli geçişleri, manyetik hareketi, spot ışığı, dalga/radar/parçacık animasyonlarını ve parallax'ı devre dışı bırakır.
- **Kullanıcı Kontrolü:** Hero sağ alt köşesindeki `"Animasyonları Durdur"` / `"Animasyonları Başlat"` düğmesi tercihi `localStorage` (`yyu-bg-motion-paused-v1`) içinde saklar.
- **Global Kapatma:** İlgili `*-config.ts` dosyalarındaki `enabled: false` bayrakları ile bileşen koduna dokunmadan her katman kapatılabilir.

## 4. Arka Plan Kalite Modları (`useBackgroundQuality`)

- `high`: Tüm 6 katman, 20 parçacık, 3 devre sinyali, imleç spotu ve derinlik.
- `medium`: 10 parçacık, 2 devre sinyali, 2 radar halkası, 2 dalga katmanı.
- `low`: Mobilde otomatik; spot ışık, derinlik, radar halkası ve parçacık kapalı, 1 dalga ve 1 devre sinyali.
- `reduced`: Tamamen statik arka plan.

## 5. Geliştirme Önizleme Ortamı (`/dev/motion`)

Yalnızca `NODE_ENV !== "production"` ortamında aktiftir. Production derlemesinde `force-dynamic` + `notFound()` ile gerçek HTTP `404` döner.

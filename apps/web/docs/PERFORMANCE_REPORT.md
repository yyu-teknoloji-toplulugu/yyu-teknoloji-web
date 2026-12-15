# Frontend Performans Raporu (`apps/web`)

**Tarih:** 2026-12-15  
**Kapsam:** Next.js `15.5.29` (App Router), React `19.1.0`, Tailwind CSS `4.1.0` (`apps/web`)

## 1. Test Ortamı ve Yöntem

- **Ortam:** Windows 11, Node.js `v22.23.5`, `npm 10.9.9`, yerel production sunucusu (`next start --port 3000`).
- **Ölçüm Aracı:** `npx --yes lighthouse` (Headless Chrome, `package.json` ve `package-lock.json` değiştirilmeden çalıştırıldı).
- **Önemli Not:** Her rota/profil için tekil laboratuvar ölçümü yapılmıştır (3 tekrarlı medyan yerine tekil koşum); mobil simülasyon 4x CPU yavaşlatma ile çalıştırılmıştır. Bellek/heap zaman serisi ve FPS kare profili ayrı bir Chrome DevTools Performance trace kaydıyla alınmadığı için `Ölçülmedi` olarak işaretlenmiştir.

## 2. Lighthouse Laboratuvar Ölçümleri (Production)

| Rota & Profil | Perf | Acc | BP | SEO | FCP | LCP | CLS | TBT | Speed Index |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `/` (Masaüstü) | **100** | **93** | **100** | **91** | `0.3 s` | `0.3 s` | `0` | `0 ms` | `0.9 s` |
| `/` (Mobil) | **88** | **93** | **100** | **91** | `0.9 s` | `0.9 s` | `0` | `480 ms` | `2.1 s` |
| `/hakkimizda` (Masaüstü) | **97** | **96** | **100** | **100** | `0.2 s` | `0.6 s` | `0.101` | `0 ms` | `0.4 s` |
| `/etkinlikler` (Masaüstü) | **100** | **95** | **100** | **91** | `0.2 s` | `0.2 s` | `0` | `0 ms` | `0.4 s` |
| `/basvuru` (Masaüstü) | **98** | **95** | **100** | **100** | `0.2 s` | `0.2 s` | `0.099` | `0 ms` | `0.4 s` |

## 3. Paket Boyutu ve Rota Durumu (`next build`)

- **Paylaşılan First Load JS:** `103 kB`
- **Ana Sayfa `/`:** `3.59 kB` (`124 kB` First Load JS)
- **`/hakkimizda`:** `169 B` (`106 kB` First Load JS, Statik `○`)
- **`/etkinlikler`:** `2.2 kB` (`108 kB` First Load JS, Dinamik `ƒ`)
- **`/basvuru`:** `1.84 kB` (`105 kB` First Load JS, Statik `○`)
- **`/dev/motion` (Production):** `src/middleware.ts` ile gerçek **`HTTP 404`** doğrulanmıştır (`curl.exe` çıktısı: `DEV_MOTION_STATUS:404`).

## 4. Kalan Darboğazlar ve Ölçülemeyen Metrikler

- **Mobil TBT (`480 ms`):** Yavaşlatılmış mobil CPU altında ana sayfadaki intro + hero + arka plan katmanlarının ilk hydration maliyeti nedeniyle Performance skoru `88`'de kalmıştır.
- **Ölçülmedi:** Chrome DevTools `Performance` trace ile uzun görev (Long Task) dağılımı, JS Heap artış grafiği ve INP saha verileri ölçülmemiştir.

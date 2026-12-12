# Umut Cingisiz Portfolyo (`umutcingisiz.com`) — Proje Devri (HANDOFF)

**Son güncelleme:** 12 Aralık 2026  
**Aktif dal:** `master`  
**Doğrulanan son kod commit’i:** `c4dbbfa` (GitHub Actions [Run #48946380414](https://github.com/UmutCingisiz/UmutCingisiz-portfolio/actions/runs/48946380414) yeşil · Vercel Production Ready)  
**Canlı adres:** https://umutcingisiz.com  
**Depo:** https://github.com/UmutCingisiz/UmutCingisiz-portfolio  
**Barındırma / Servisler:** Vercel · Neon PostgreSQL (Drizzle ORM) · GitHub OAuth (Auth.js v5) · Resend · Cloudflare Turnstile · Sentry · Upstash Redis (opsiyonel) · DNS: Hostinger (`atlas.dns-parking.com` / `hyperion.dns-parking.com`)

---

## 1. Çalışma Tabanı ve Sürümler

- **Runtime:** Node **24** (`.nvmrc` → `24`, GitHub Actions CI `node-version-file: .nvmrc`)
- **Framework:** Next.js `16.5.1` (App Router, Turbopack), React `19.3.1`, TypeScript `5.9.3`, Tailwind CSS `4.3.5`
- **Gözlemlenebilirlik:** `@sentry/nextjs` `11.27.0` (`withSentryConfig` import’u `@sentry/nextjs/config` üzerinden; `tunnelRoute: "/monitoring"`)
- **Test / Kalite:** ESLint `9.39.5` + `eslint-config-next@16.5.1`, Vitest `4.1.12` (`vitest.config.mts`), Playwright `1.66.0` (Chromium)
- **Güvenlik durumu:** `npm audit --omit=dev` → **0 açık** (`@tailwindcss/typography` için `postcss-selector-parser: ^6.1.6` override’ı `package.json` içinde tanımlı; yalnızca dev-only `drizzle-kit` altında `esbuild` orta düzey uyarısı mevcut).

---

## 2. 12 Aralık 2026 Bakım ve Güncelleme Özeti

### Paket ve Güvenlik Güncellemeleri
- `next`, `eslint-config-next`, `react`, `react-dom`, `next-auth` (`5.0.0-beta.32`), `@sentry/nextjs` (`11.27.0`), `zod` (`4.6.7`), `resend` (`6.44.0`), `@marsidev/react-turnstile`, `@neondatabase/serverless`, `@upstash/redis`, `@vercel/speed-insights`, `drizzle-orm`, `drizzle-kit`, `motion`, `tailwindcss`, `vitest`, `@playwright/test` güncellendi.
- Eski ve güvenlik açığı taşıyan `overrides.next.postcss: 8.5.10` kilidi kaldırıldı; üretim bağımlılıkları 19 açıktan (4 kritik, 9 yüksek) **0 açığa** indirildi.
- `next.config.ts` içine `poweredByHeader: false` ve temel HTTP güvenlik başlıkları (`X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy`) eklendi.
- `.github/workflows/ci.yml` Node 24 (`.nvmrc`) + `check:assets` & `check:content` adımlarıyla güncellendi (Node 22 / npm 10.9.9 üzerinde `vite@8.4.2` opsiyonel `esbuild` peer uyuşmazlığından patlayan `npm ci` hatası çözüldü).
- `package.json` içindeki `typecheck` betiği `"next typegen && tsc --noEmit"` olarak güncellendi (temiz CI klonunda `next-env.d.ts` henüz oluşmadığı için `public/profile.jpg` statik import’unda oluşan `TS2307` hatası giderildi).

### Hata Düzeltmeleri ve Sertleştirme
- **Resend sessiz hata kontrolü (`src/actions/contact.ts`):** `resend.emails.send(...)` hata döndürdüğünde exception atmak yerine `{ error }` döndürüyor; artık `sendError` kontrol ediliyor ve gerçek teslimat hataları kullanıcıya dürüstçe bildiriliyor.
- **Cloudflare Turnstile sertleştirmesi (`src/components/contact/contact-form.tsx`, `src/lib/turnstile.ts`, `src/actions/contact.ts`):**
  - Turnstile widget’ı artık sayfa kaydırmasında (`IntersectionObserver`) değil, yalnızca **form alanıyla etkileşime geçildiğinde** (`onFocusCapture` / `onPointerDown`) yükleniyor. Böylece footer’a kaydıran ziyaretçiler için boşa token üretilip Cloudflare panelinde *"Siteverify isn't being called"* uyarısı tetiklenmesi önlendi.
  - Sunucu tarafı `siteverify` çağrısına `AbortSignal.timeout(5000)`, `2048` karakter token üst sınırı, `action: "contact"` doğrulaması ve `hostname` allowlist kontrolü (üretimde `localhost` / `127.0.0.1` hariç) eklendi.
  - Yerel `.env.local` içindeki `TURNSTILE_SECRET_KEY` anahtarının Cloudflare `siteverify` ile geçerli olduğu doğrulandı (`invalid-input-response`, `invalid-input-secret` değil).
- **Redis fail-soft (`src/lib/blog-views.ts`, `src/lib/redis-rate-limit.ts`):** Upstash Redis erişilemezse blog görüntüleme sayacı ve CV indirme limiti 500 üretmek yerine `null` dönerek devam ediyor. (İletişim ve ziyaretçi defteri rate-limit korumaları Neon üzerinden fail-closed kalmaya devam eder.)
- **Öne çıkan projeler sıralaması (`src/lib/content/projects.ts`):** `getFeaturedProjects(limit)` artık `featured` sayısı `limit`’ten küçük olsa bile öne çıkanları `spotlight` sırasıyla başta tutar, kalan slotları diğer projelerle doldurur.
- **SEO, `/about` ve JSON-LD tekilleştirme (`src/lib/json-ld.ts`, `src/app/page.tsx`, `src/app/about/page.tsx`, `src/lib/seo-profile.ts`, `src/components/seo-faq-section.tsx`, `src/app/sitemap.ts`):**
  - `siteGraphJsonLd()` (kök layout) yalnızca site geneli `Person + WebSite` üretir.
  - `homePageGraphJsonLd()` ana sayfada `ProfilePage + FAQPage` üretir; `aboutPageGraphJsonLd()` `/about` sayfasında `Person` tekrarı olmadan `ProfilePage + BreadcrumbList + FAQPage + WebPage` üretir.
  - `src/components/about-section.tsx` ve `src/i18n/dictionaries.ts` TR/EN eşitlendi.
- **Yerel WOFF2 fontlar (`src/app/fonts/`):** `Manrope` ve `JetBrains Mono` (`latin` + `latin-ext`, SIL OFL 1.1) yerelleştirildi; `next/font/google` ağ bağımlılığı kaldırıldı, Turbopack derlemeleri proxy/offline ortamlarda da deterministik çalışır.
- **ESLint 0 hata / 0 uyarı & Vitest temizliği:** `contact-form.tsx`, `projects/page.tsx`, `projects-hero.tsx`, `use-focus-trap.ts`, `github-repos.ts`, `network-status.tsx` (`useSyncExternalStore` + Türkçe metin), `eslint.config.mjs` (`.lighthouse/**` ignore), `vitest.config.mts` (`import.meta.dirname`) güncellendi.

### Dyt. Bilal Ayten (`dyt-web`) Canlı Güncellemesi
- `C:\Users\cingi\dyt_web` kaynak kodu incelenerek `src/content/projects/dyt-web.mdx` baştan güncellendi:
  - `status: live`, `demo: "https://dytbilalayten.com"`, `date: "2026-12-11"`, `featured: true`, `spotlight: 3`.
  - Gizli repo 404 vermemesi için `repo` bağlantısı kaldırıldı.
  - Gerçek mimari (Next.js 16 + OpenNext + Cloudflare Workers, 14 uzmanlık sayfası, 6 bilimsel hesaplama aracı + A4 PDF, 7 Akdeniz tarifi, 12 MDX yazı, çevrimdışı A4 anamnez formu, tıklamalı gizlilik cepheli harita, Resend + Turnstile + Origin/Idempotency iletişim API’si, 150 sürümlü WebP görsel varyantı, Lighthouse 100 A11y/SEO/BP ve 5 tarayıcı Playwright CI) işlendi.
- `public/images/projects/dyt-web/01.png`–`06.png` görselleri `https://dytbilalayten.com` canlı sitesinden 1440×900 olarak yenilendi.
- `src/lib/site-config.ts` (`repoCatalog.dyt_web` + `Cloudflare Workers`) ve `src/components/skills-section.tsx` güncellendi.

---

## 3. Mimari Değişmezler (Bozulmaması Gerekenler)

1. **`AGENTS.md` içindeki Next.js bloklarını silme:** `<!-- BEGIN:nextjs-agent-rules -->` ve `<!-- BEGIN:nextjs-agent-upgrade -->` blokları `next dev` tarafından otomatik yazılır; yerinde kalmalı.
2. **İletişim ve ziyaretçi defteri rate-limit’i fail-closed’dur:** Neon `contact_submission_guard` hata verirse iletişim formu gönderime izin vermez (`tests/contact-fail-closed.test.ts`).
3. **Arşivli projeler (`status: archived`, örn. `diyetetik`):** `getAllProjectsMeta()` tarafından tüm UI listelerinden ve `sitemap.xml`’den filtrelenir.
4. **Turnstile yükleme zamanı:** Yalnızca form etkileşiminde yüklenir; kaydırmada/ilk açılışta otomatik token üretilmemelidir.
5. **Playwright E2E yerel çalıştırma:** Proxy bulunan ortamlarda `NO_PROXY=127.0.0.1,localhost` ile çalıştırılmalıdır (`playwright.config.ts` `http://127.0.0.1:3001` kullanır).
6. **Gizli veriler:** `.env.local` değerleri, API anahtarları ve secret’lar hiçbir zaman commit’e, log’a veya `HANDOFF.md`’ye yazılmaz.

---

## 4. Doğrulama Sonuçları (12 Aralık 2026)

| Kontrol | Komut | Sonuç |
|---|---|---|
| Varlıklar & İçerik | `npm run check:assets && npm run check:content` | Geçti (`profile.jpg`, `resume.pdf`, tüm MDX şemaları OK) |
| Ortam & Neon DB | `npm run check:env && npm run check:db` | Geçti (Zorunlu env’ler OK; Neon tabloları: `contact_submission_guard`, `guestbook_entry`) |
| Lint & Typecheck | `npm run lint && npm run typecheck` | 0 hata, 0 uyarı |
| Birim & Kapsama | `npm run coverage` | 10/10 dosya, 51/51 test geçti (%94,23 satır, %93,33 fonksiyon) |
| Üretim Derlemesi | `npm run build` | Next.js 16.5.1 Turbopack — 25/25 sayfa başarıyla derlendi |
| E2E Testler | `npm run test:e2e` | 11/11 Playwright Chromium testi geçti |
| Güvenlik Denetimi | `npm audit --omit=dev` | 0 açık |

---

## 5. Tamamlanan Operasyonlar ve Açık İşler

1. **[x] Adım 1 — GitHub Actions & Vercel Deploy doğrulaması (12 Aralık 2026):**
   - GitHub Actions `CI / quality` ([Run #48946380414](https://github.com/UmutCingisiz/UmutCingisiz-portfolio/actions/runs/48946380414), `c4dbbfa`) Node 24 üzerinde tamamen yeşil geçti.
   - Vercel Production Ready; `/`, `/about`, `/projects`, `/projects/dyt-web` (`https://dytbilalayten.com` bağlantısı dahil), `/sitemap.xml` (13 kanonik URL) ve `/robots.txt` canlıda **200 OK**, yeni HTTP güvenlik başlıkları aktif.
2. **[x] Adım 2 — Google Search Console DNS TXT doğrulaması (12 Aralık 2026):**
   - Hostinger DNS’te `umutcingisiz.com` kök (`@`) için `google-site-verification` TXT kaydı eklendi; Hostinger (`atlas.dns-parking.com`), `8.8.8.8` ve `1.1.1.1` yayılımı doğrulandı ve Search Console Domain mülkü onaylandı.
3. **[x] Adım 3 — Google Search Console Sitemap & Dizin İsteği (12 Aralık 2026):**
   - Domain mülküne tam URL ile `https://umutcingisiz.com/sitemap.xml` gönderildi.
4. **[x] Adım 4 — Vercel Turnstile Env Kontrolü & Canlı İletişim Testi (12 Aralık 2026):**
   - Canlı bundle’da `NEXT_PUBLIC_TURNSTILE_SITE_KEY` (`0x4AAAAAAD-lcEnXCzFdtRYT`) ve Vercel Production’da `TURNSTILE_SECRET_KEY` doğrulandı.
   - `https://umutcingisiz.com/#contact` üzerinden gerçek test mesajı gönderildi; Turnstile `siteverify` (`action: "contact"` + `hostname`) ve Resend e-posta teslimi canlıda başarıyla çalıştı.
5. **[ ] Adım 5 — Opsiyonel Bakım (İhtiyaç Halinde):**
   - `/admin/projects` üzerinden DB override kullanılacaksa `npm run db:push` ile `project_override` tablosunu Neon’a uygula.
   - Blog görüntüleme sayacı / CV indirme sayacı için yerel `.env.local`’de Upstash Redis değişkenleri eksik (Vercel’de zaten tanımlıysa sorun yok, yerelde test edilmek istenirse eklenebilir).
   - Canlı Lighthouse tekrar ölçümü (`npm run lighthouse:home`) ve `src/lib/lighthouse-metrics.ts` güncellemesi.
   - Aras Mali ve Zeki Dekorasyon yayına çıktığında ilgili MDX dosyalarını `status: live` + `demo` ile güncelle.

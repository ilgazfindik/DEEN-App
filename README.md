# Ilnura (DEEN-App)

Oyunlaştırılmış İslami öğrenme uygulaması. Aynı kod iki yerde çalışır:

- **Web (PWA):** GitHub Pages `main` dalının kökünü olduğu gibi yayınlar.
- **iOS:** Capacitor kabuğu (`ios/`), `www/` klasörüne kopyalanan aynı dosyaları paketler.

Eski sürüm notları (v7–v8, "Dünyam" dönemi) `archive/README-gecmis.md` içinde.

## Uygulama nasıl yüklenir

```
index.html ──► release/v9.9.3-direct/segment-00..66.txt ──► birleştirilmiş sayfa
   │              (67 parça, her biri SHA-256 ile doğrulanır)
   └─► assets/…  (dil dosyaları, tasarım katmanı, görseller; açılış dosyaları da hash ile doğrulanır)
```

1. `index.html` küçük bir yükleyicidir. Segmentleri sırayla indirir, her birini dosyadaki `SEGMENT_HASHES` listesiyle
   karşılaştırır (`validSegment`), uymayan parçayı çalıştırmaz.
2. Parçalar birleştirilip tek sayfa olarak açılır. `validateRelease` son olarak doctype'ı ve yasaklı admin/beta
   işaretlerini kontrol eder.
3. `sw.js` çevrimdışı kopyayı tutar: sayfa önce ağdan, olmazsa aynı sürümün önbelleğinden açılır.

Segmentler elle düzenlenmez; `src/` içinden üretilir.

## Kaynak: `src/`

| Yol | Ne |
|---|---|
| `src/shell.html` | Sayfa iskeleti; her blok için `@@SRC:NNNN@@` yer tutucusu |
| `src/blocks/NNNN-<kimlik>.js` / `.css` | 368 blok, sayfadaki sırasıyla. Sonraki blok öncekini ezebilir. |
| `src/build.json` | Blok listesi, sayfanın SHA'sı ve segment uzunlukları |

Hangi bloğun ne yaptığı: `docs/src-envanteri.md` (`node scripts/inventory-src.mjs` üretir).
Emekliye ayrılan bloklar silinmedi; içerikleri neden kaldırıldıklarını anlatan bir yorumdur.

## Değişiklik yapma

```bash
# 1. src/blocks/ altında bloğu düzenle (her derlemede tek bir yer!)
node scripts/build-release.mjs            # segmentleri üretir
node scripts/build-release-manifest.mjs   # index.html'deki hash'leri ve BUILD'i günceller
# 2. Doğrula
node scripts/build-release.mjs --check
node scripts/build-release-manifest.mjs --check
```

Ayrıntılar ve tuzaklar (tek düzenleme kuralı, iki segmente yayılan bloklar, segment numarasına bakan testler):
**`docs/gelistirme.md`**.

`assets/` altındaki dosyalar doğrudan düzenlenir. `assets/`, `release/` veya `sw.js` içinde **herhangi** bir değişiklikten
sonra `build-release-manifest.mjs` çalıştırılmalı: hash'leri ve `const BUILD='<etiket>-<özet>'` değerini günceller.
Çevrimdışı çalışan service worker `?v=<BUILD>` isteklerini kendi önbelleğinden verdiği için, BUILD değişmeden değişen bir
dosya geri dönen kullanıcıya eski haliyle ulaşır ve uygulama açılmaz; `--check` bunu engeller. Etiket kısmı elle
değiştirilebilir, 12 haneli özet betikten gelir. İki dalda BUILD satırı çakışırsa birini seçip betiği yeniden çalıştırın.

## Testler

| Komut | Ne |
|---|---|
| `npm test` | Tarayıcı açmayan hızlı testler |
| `npm run test:all` | Tüm `scripts/test-*` dosyaları (Playwright dahil) |
| `node scripts/test-<ad>.cjs` | Tek test |
| `npm run test:visual` | Görsel regresyon: 3 dil × 11 ekran, temel görüntülerle karşılaştırma |
| `npm run test:visual:update` | Görsel temel görüntüleri yeniler (yalnızca bilinçli bir görsel değişiklikten sonra) |

Playwright'ı CI kurar; yerelde `NODE_PATH` ile global kurulum da kullanılabilir.

## CI

`.github/workflows/` altındaki iş akışları değişen dosyaya göre çalışır. PR'da her zaman çalışan:
**Visual regression, core flows and src sync** (main'den temel görüntü üretir, dalı onunla karşılaştırır, `src/` ile
segmentlerin eşleştiğini kontrol eder). Diğerleri (Arapça/İngilizce dil denetimleri, hesap, seri, Kur'an metni, PWA,
yasal sayfalar, …) ilgili dosyalar değişince çalışır. Arapça denetimi ~45 dakika sürer.

## Klasörler

| Klasör | Ne |
|---|---|
| `assets/` | Çalışma zamanı dosyaları: `design/` (tasarım katmanı), `i18n/` (diller), `learn/` (ek sorular), `quran/`, `companions/`, `fonts/`, `vendor/` |
| `release/v9.9.3-direct/` | Üretilen segmentler (elle düzenlenmez) |
| `src/` | Segmentlerin kaynağı |
| `scripts/` | Derleme, denetim ve test betikleri |
| `ios/`, `capacitor.config.json` | iOS kabuğu. `npm run cap:sync` → `www/` üretir ve Xcode projesine kopyalar |
| `supabase/functions/` | Sunucu fonksiyonu: `send-reminders` (bildirim hatırlatmaları). Hesap ve bulut eşitleme istemciden Supabase ile yapılır (`assets/design/account.js`) |
| `legal/` | Gizlilik ve kullanım koşulları |
| `docs/` | Geliştirme rehberi, envanter, kurulum notları |
| `qa/`, `QA/` | Eski QA raporları ve görsel temel görüntüler (`qa/baseline/`) |
| `de-review/` | Almanca inceleme için ayrı, eski bir kopya |
| `archive/` | Uygulamanın yüklemediği tarihî dosyalar (bkz. `archive/README.md`) |

## Dokunulmaması gerekenler

Bunlar kullanıcı verisini veya yayını doğrudan etkiler; değiştirmeden önce ayrıca karar verilmeli:

- `localStorage` anahtarları (ör. `deen_v4_1_state`, `deen_app_language_v1`)
- Supabase şeması
- StoreKit ürün kimlikleri (`com.ilgazfindik.ilnura.premium.*`) ve bundle ID
- `sw.js` önbellek adları

## Diğer belgeler

- `docs/gelistirme.md` — geliştirme rehberi ve tuzaklar
- `docs/src-envanteri.md` — blok envanteri
- `docs/faz3-zincirler.md` — katman zincirleri raporu ve yapılan temizlik
- `docs/ios-testflight.md` — TestFlight yayını
- `docs/abonelik-kurulumu.md` — abonelik (StoreKit) kurulumu

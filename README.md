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
| `src/features/<özellik>/NNNN-<kimlik>.js` / `.css` | 368 blok, 16 özellik klasöründe (`src/README.md`). NNNN sayfadaki sıradır; sonraki blok öncekini ezebilir. |
| `src/build.json` | Blok listesi (sıra, etiket, id, dosya) |
| `src/data/questions.json` | Temel soru bankası (1500 soru, soru başına bir satır); derlemede motor bloğuna eklenir |

Hangi bloğun ne yaptığı: `docs/src-envanteri.md` (`node scripts/inventory-src.mjs` üretir).
Emekliye ayrılan bloklar silinmedi; içerikleri neden kaldırıldıklarını anlatan bir yorumdur.

## Değişiklik yapma

```bash
# 1. src/features/ altında blokları düzenle (birden çok blok tek derlemede olur)
node scripts/build-release.mjs            # segmentleri üretir
node scripts/build-release-manifest.mjs   # index.html'deki hash'leri günceller
# 2. Doğrula
node scripts/build-release.mjs --check
node scripts/build-release-manifest.mjs --check
```

Ayrıntılar ve tuzaklar (segment numarası kullanmama, `BUILD`, rebase çakışmaları):
**`docs/gelistirme.md`**.

`assets/` altındaki dosyalar doğrudan düzenlenir; açılışta yüklenenler değişirse `build-release-manifest.mjs`
hash'lerini günceller.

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

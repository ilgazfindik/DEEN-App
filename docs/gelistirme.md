# Geliştirme rehberi

Faz 0–4 temizliği sırasında öğrenilen kurallar ve tuzaklar. Genel yapı için kökteki `README.md`.

## Bir bloğu değiştirmek

```bash
# src/features/<özellik>/NNNN-<kimlik>.js|css dosyasını düzenle
node scripts/build-release.mjs
node scripts/build-release-manifest.mjs
node scripts/build-release.mjs --check && node scripts/build-release-manifest.mjs --check
```

İstediğin kadar bloğu aynı anda değiştirebilirsin; her şey tek derlemede biter. Kesimler yalnızca sayfaya bağlıdır
(`splitRelease`, `scripts/lib/release-format.mjs`): soru bankası satırı (derlenmiş `const QUESTIONS=[...]`) 2–8. segmentlere,
öncesi 0–1'e, sonrası 9–66'ya satır sonlarından bölünür. Kesimlerin kayması kullanıcıya maliyet çıkarmaz: yükleyici
her yeni sürümde (`BUILD`) segmentlerin hepsini zaten yeniden indirir.

`release/` altındaki segmentler `.gitattributes` ile "generated" işaretli; GitHub PR farkında onları katlar.
İncelemeyi `src/` üzerinden yap.

### Kural 1: segment numarası kullanma

Segment numaraları derlemenin bir çıktısıdır ve sayfa değiştikçe kayar. Script ve testler kaynağı
`scripts/lib/release-source.mjs` üzerinden okur:

| Fonksiyon | Ne verir |
|---|---|
| `releaseHtml()` | Yükleyicinin birleştirdiği sayfanın tamamı |
| `blockText(id)` / `writeBlock(id, metin)` | Element id'si verilen `<script>`/`<style>` bloğunun kaynağı |
| `blocks()` | Tüm bloklar, sayfa sırasıyla |
| `engineBlockFile()` / `questionBank()` | Motor bloğu ve temel soru bankası (`src/data/questions.json`) |
| `blockSource(blok)` | Bloğun sayfaya giren hali (veri eklemeleri doldurulmuş) |

Tek istisna, "ilk" ya da "son" segmenti içeriğine bakmadan kullanan tarayıcı testleri
(`segment-00`, `segment-66`): segment sayısı 67'de sabittir.

Kaynağı değiştiren script'ler (`apply-retired-questions.mjs`, `build-leak-audit-i18n.mjs`) de `src/features/`
altındaki blok dosyalarını yazar; ardından `build-release.mjs` ve `build-release-manifest.mjs` çalıştırılır.

### Kural 2: segmentleri değiştiren her sürümde `BUILD`'i değiştir

`index.html` içindeki `const BUILD='…'` önbellek anahtarıdır. Service worker aynı `BUILD` için segmentleri
önbellekten verir; segmentler değişip `BUILD` aynı kalırsa eski segmentler SHA kontrolünden geçemez.

### Kural 3: rebase'de `index.html` çakışması

İki dal da segment değiştirdiyse rebase'de `index.html` (hash listesi) ve segmentler çakışır. Çözüm: `src/`
çakışmalarını çöz, segmentler ve `index.html` için main'in halini al (`git checkout --ours release index.html`),
sonra `build-release.mjs` ve `build-release-manifest.mjs`'i yeniden çalıştır, `--check`'ler geçince devam et.

## Soru bankası ve diğer veriler (`src/data/`)

Temel soru bankası motor bloğunda değil, `src/data/questions.json`'da: her soru bir satır. Motor bloğunda yerinde
`const QUESTIONS=/*@@DATA:questions.json@@*/[];` yazar; derleme bunu `JSON.stringify(JSON.parse(dosya))` ile doldurur,
yani sayfaya giden metin tek satırlık sıkıştırılmış JSON'dur (taşımadan önceki halin byte byte aynısı).

- Soruyu değiştirmek: satırını düzenle (geçerli JSON kalmalı), sonra derle. Farkta yalnızca o satır görünür.
- Script'ten yazmak: `writeDataArray('questions.json', dizi)` (`scripts/lib/release-source.mjs`) aynı biçimde yazar.
- Okumak: `questionBank()`. Motor bloğunun metnini kendin ayrıştırma.
- `build-release.mjs` kullanılmayan bir `src/data` dosyasını, bozuk JSON'u ve doldurulmamış bir eklemeyi reddeder.

Aynı yol başka büyük veriler için de kullanılabilir: bloğa `/*@@DATA:<ad>.json@@*/[]` (ya da `{}`) yaz, veriyi
`src/data/<ad>.json`'a koy.

## Bloğu emekliye ayırmak

Bloğu silme; içeriğini neden kaldırıldığını anlatan bir yorumla değiştir:

```js
/* <kimlik>: retired in Faz N. <ne yapıyordu, neden ölüydü, nasıl ölçüldü> */
```

Önce kanıtla:

1. **Statik:** global adlarını (`window.X`, fonksiyon adları, `id`'ler, olay adları, `data-*`) `src/features`,
   `assets/`, `index.html`, `sw.js`, `scripts/`, `.github/` içinde ara. Sonraki bir bloğun referansı yakalaması
   (`const BASE=window.X`) da kullanım sayılır.
2. **Çalışma zamanı:** fonksiyonlara `console.debug` işareti koyup ilgili testleri çalıştır; hiç çalışmayanlar adaydır.
   Kapalı (closure) içi çağıranları unutma.
3. Çağıranlar `window.X?.f?.()` biçimindeyse emeklilik onları güvenle boşa çıkarır; değilse önce onları ele al.

`validateRelease` artık blok kimliği istemiyor (#285), yani etiket bırakmak zorunlu değil; ama farkı küçük tutmak için
dosyayı yorumla bırakmak tercih edildi.

## Ezilen CSS'i temizlemek

Sonraki bir bloğun her zaman ezdiği bildirimleri özellik klasörü klasörü siler:

```bash
node scripts/prune-overridden-css.mjs <özellik>          # yalnızca rapor
node scripts/prune-overridden-css.mjs <özellik> --write  # siler
node scripts/check-css-cascade.cjs                       # Chromium ile: kaskad HEAD ile aynı mı
node scripts/build-release.mjs && node scripts/build-release-manifest.mjs   # ve BUILD'i değiştir
```

Bir bildirim yalnızca şu durumda silinir: kuralının her seçicisi için sonraki bir blokta aynı bağlam (`@media` vb.),
aynı seçici ve aynı özellik var ve o kazanıyor (`!important` kurallarıyla). JavaScript'in kimliğiyle andığı stil
blokları (taşınan, kapatılan, yeniden yazılan) hiç düzenlenmez ve kazanan sayılmaz. Kazanan değer eski tarayıcının
düşürebileceği bir şeyse (`dvh`, `env()`, `clamp()`, `-webkit-`…) silinen bildirim yedek olabileceği için bırakılır.

`check-css-cascade.cjs`, iki halin her bloğunu Chromium'un kendi ayrıştırıcısıyla okur, kısayolları alt özelliklere
açar ve her (bağlam, seçici, özellik) için kazananı karşılaştırır. Fark varsa commit etme. Bu kontrol statik kaskadı
görür; görsel regresyon ve ilgili tarayıcı testleri yine çalıştırılır.

## Dosya taşımak

Silmek yerine `archive/` altına `git mv` (aynı göreli yolla) ve `archive/README.md`'ye ekle. Önce `git grep` ile
hiçbir referans olmadığını göster. Dikkat: bazı dosya adları çalışırken birleştirilir (`'letter-'+ad+'.mp3'`,
`id+'_body.webp'`); yalnızca tam ada bakmak yetmez, klasör ve kalıp düzeyinde de ara.

## Testler ve oynaklık

- **Görsel regresyon:** fark çıkan ekran bir kez yeniden çekilir (#286); ikisinde de çıkan fark gerçektir. Eşik %0,25.
  Başka boyutlar: `--viewport 375x667 --baseline <klasör>`. Temel görüntüyü main'den üretmek için CI'daki adımı
  taklit et (`git worktree add ../base origin/main` → orada `--update --baseline …`).
- **Uzun testler:** `test-english-runtime` ~20 dk, `test-arabic-runtime` ~8 dk sürer; kısa zaman aşımında "kaldı"
  görünürler. Sınırsız çalıştırıp main ile karşılaştır.
- `npm test` main'de tamamen yeşil olmalı; kırmızı bir test varsa önce main'de de kırmızı mı diye bak.
- Bir test kırılırsa atlama: aynı testi main'de de aynı sayıda çalıştırıp karşılaştır, hata mesajını yakala.
  Zamanlamaya bağlı bulgular için sabit bekleme yerine sayfanın yerleşmesini bekle (örnek: `test-firstrun.cjs`,
  `test-arabic-quran.cjs`).
- Testler `qa/` altına dosya yazar; commit'ten önce `git checkout -- qa/ && git clean -fdq qa/ -e baseline`.

## PR akışı

1. Dal aç, küçük Türkçe commit'ler.
2. `--check`'ler, `npm test`, görsel regresyon ve değişen alanın testleri.
3. PR açıklamasında: ne değişti, gerçek test çıktısı, görsel fark, risk ve geri alma.
4. Gerekirse `english-localization-audit.yml`'ı dal üzerinde elle tetikle; Arapça denetimi ~45 dk sürer.
5. Squash merge.

# Geliştirme rehberi

Faz 0–4 temizliği sırasında öğrenilen kurallar ve tuzaklar. Genel yapı için kökteki `README.md`.

## Bir bloğu değiştirmek

```bash
# src/blocks/NNNN-<kimlik>.js|css dosyasını düzenle
node scripts/build-release.mjs
node scripts/build-release-manifest.mjs
node scripts/build-release.mjs --check && node scripts/build-release-manifest.mjs --check
```

`build-release.mjs` çıktısındaki ifadeye bak:

- `changed, same cuts except the edited segment` — iyi: yalnızca düzenlenen segment değişti.
- `changed, re-cut evenly` — **dur.** 67 segmentin hepsi yeniden bölündü. Uygulama yine çalışır, ama PR farkı
  okunamaz hale gelir ve belirli segment numaralarını okuyan testler kırılır (aşağıya bak). Düzenlemeyi geri al ve
  aşağıdaki kurallara göre tekrar yap.

### Kural 1: her derlemede tek bir yer

Kesimler yalnızca **tek, bitişik** bir düzenleme varsa korunur. Birden çok bloğu değiştireceksen: bir blok →
derle → (gerekirse commit) → sonraki blok → derle.

### Kural 2: iki segmente yayılan bloğu iki adımda düzenle

Bir blok bir segmentin sonunda başlayıp sonrakinin başında bitebilir. Tek seferde silinirse düzenleme kesimi aşar ve
her şey yeniden bölünür. Çözüm (Faz 4, #95'te kullanıldı):

1. Bloğun **ikinci segmentteki kısmını** sil (blok dosyası = birinci segmentteki kısım + ayırıcı `\n`), derle.
2. Birinci segmentteki kısmı yeni içerikle değiştir (dosya sonunda `\n` kalsın), derle.
3. Ara durum geçersiz JS olabilir; yalnızca son hali commit et.

Bir bloğun hangi segmentlere düştüğünü bulmak için bloğun ilk ve son ~120 karakterini `release/v9.9.3-direct/`
segmentlerinde ara.

### Kural 3: segment numarasına bakan testler var

`test-global-locale.mjs`, `test-companion-localization-hotfix.mjs` gibi bazı testler `segment-NN.txt` dosyasını
numarasıyla okur. Yeniden bölme bunları kırar; Kural 1 ve 2'ye uyulursa kırılmazlar.

### Kural 4: rebase'de `index.html` / `src/build.json` çakışması

İki dal da segment değiştirdiyse rebase'de bu iki dosya çakışır. Çözüm: main'in halini al
(`git checkout --ours index.html src/build.json`), sonra `build-release.mjs` ve `build-release-manifest.mjs`'i
yeniden çalıştır, `--check`'ler geçince devam et.

## Bloğu emekliye ayırmak

Bloğu silme; içeriğini neden kaldırıldığını anlatan bir yorumla değiştir:

```js
/* <kimlik>: retired in Faz N. <ne yapıyordu, neden ölüydü, nasıl ölçüldü> */
```

Önce kanıtla:

1. **Statik:** global adlarını (`window.X`, fonksiyon adları, `id`'ler, olay adları, `data-*`) `src/blocks`,
   `assets/`, `index.html`, `sw.js`, `scripts/`, `.github/` içinde ara. Sonraki bir bloğun referansı yakalaması
   (`const BASE=window.X`) da kullanım sayılır.
2. **Çalışma zamanı:** fonksiyonlara `console.debug` işareti koyup ilgili testleri çalıştır; hiç çalışmayanlar adaydır.
   Kapalı (closure) içi çağıranları unutma.
3. Çağıranlar `window.X?.f?.()` biçimindeyse emeklilik onları güvenle boşa çıkarır; değilse önce onları ele al.

`validateRelease` artık blok kimliği istemiyor (#285), yani etiket bırakmak zorunlu değil; ama farkı küçük tutmak için
dosyayı yorumla bırakmak tercih edildi.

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

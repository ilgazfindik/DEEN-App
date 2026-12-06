# src/ — uygulamanın kaynak dosyaları

`release/v9.9.3-direct/segment-*.txt` artık **üretilen çıktıdır**; elle düzenlenmez.

- `shell.html`: belgenin `<script>`/`<style>` blokları dışındaki iskeleti; her blok yerinde `@@SRC:nnnn@@` yer tutucusu var.
- `features/<özellik>/`: her bloğun içeriği (`<sıra>-<kimlik>.js|css`). Sayfadaki sıra `build.json`'daki listedir; dosya adındaki
  numara o sıranın aynısıdır ve `build-release.mjs` bunu denetler. `build.json`'da olmayan bir dosya derlemeyi durdurur.
- `build.json`: blok sırası ve dosyaları.
- `data/`: bloklara derlemede eklenen büyük veriler. `questions.json`: temel soru bankası, soru başına bir satır; motor
  bloğundaki `/*@@DATA:questions.json@@*/[]` yerine sıkıştırılmış olarak girer (`docs/gelistirme.md`).

## Özellik klasörleri

| Klasör | Ne |
|---|---|
| `cekirdek/` | Temel stil, oyun motoru (`const QUESTIONS` bloğu; bankanın kendisi `src/data/questions.json`), runtime hakemi, production guard |
| `tema/` | Tema geri yüklemeleri, ürün kabuğu, ses, tipografi ve okunabilirlik |
| `yol/` | Öğrenme yolu ve ana sayfa: bölüm/aşama yerleşimi, aşama girişi ve geçişleri, neon ana ekran |
| `ders/` | Ders akışı: oturum planlayıcı, pedagoji, U01 ünite runtime'ları, mobil yerleşim, geri bildirim, soru geçişi |
| `soru-tipleri/` | Soru biçimleri: kart, eşleştirme, sıralama, boşluk doldurma, doğru/yanlış, senaryo, dinleme, telaffuz |
| `tekrar/` | Tekrar ve ustalık: aralıklı tekrar, yanlış tekrarı, öğrenme analitiği |
| `seri-odul/` | Seri, günlük yolculuk, görevler, sandık, ekonomi, rozetler |
| `premium/` | Enerji bitti akışı ve sonuç ekranı |
| `kombo/` | Doğru cevap kombo kutlaması |
| `arkadas/` | Hayvan yol arkadaşı: seçim, ders içi sahne, tepkiler, avatar görselleri |
| `onboarding/` | Karşılama, dil ve hayvan seçimi, onboarding görselleri |
| `profil/` | Giriş ekranı (auth) |
| `kuran/` | Kur'an merkezi: sureler, ezber, ses, kelime kelime, Ayet Testi, hedefler |
| `dil/` | Uygulama dili, Arapça arayüz ve soru bankası, Türkçe sızıntı denetimi |
| `admin/` | Admin/test paneli |
| `dunyam/` | Emekliye ayrılan "Dünyam" ekranının kapatılması |

Bir özellik birden çok klasöre dokunabilir: örneğin ders ekranındaki arkadaş sahnesi `arkadas/`'ta, ders yerleşimi
`ders/`'te. Sonraki blok öncekini ezebildiği için bir ekranın son hali, ilgili blokların sayfa sırasıyla birleşimidir
(`docs/src-envanteri.md`).

## Derleme

Bir değişiklikten sonra:

```bash
node scripts/build-release.mjs            # segmentleri src/'den üretir
node scripts/build-release-manifest.mjs   # index.html ve sw.js içindeki hash'leri yeniler
node scripts/build-release.mjs --check    # CI'daki kontrol: segmentler src/ ile güncel mi
```

Segmentlerin yükleyicideki birleştirme kuralı ve kesimler (`splitRelease`) `scripts/lib/release-format.mjs` içinde.
Kesimler yalnızca sayfaya bağlıdır; birden çok blok tek derlemede değiştirilebilir. Script ve testler segment
numarası değil `scripts/lib/release-source.mjs` kullanır (bkz. `docs/gelistirme.md`).

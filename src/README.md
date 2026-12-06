# src/ — uygulamanın kaynak dosyaları

`release/v9.9.3-direct/segment-*.txt` artık **üretilen çıktıdır**; elle düzenlenmez.

- `shell.html`: belgenin `<script>`/`<style>` blokları dışındaki iskeleti; her blok yerinde `@@SRC:nnnn@@` yer tutucusu var.
- `blocks/`: her bloğun içeriği (`<sıra>-<kimlik>.js|css`). Sıra `build.json`'daki listeyle belirlenir, dosya adındaki numarayla değil.
- `build.json`: blok sırası ve dosyaları.

Bir değişiklikten sonra:

```bash
node scripts/build-release.mjs            # segmentleri src/'den üretir
node scripts/build-release-manifest.mjs   # index.html ve sw.js içindeki hash'leri yeniler
node scripts/build-release.mjs --check    # CI'daki kontrol: segmentler src/ ile güncel mi
```

Segmentlerin yükleyicideki birleştirme kuralı ve kesimler (`splitRelease`) `scripts/lib/release-format.mjs` içinde.
Kesimler yalnızca sayfaya bağlıdır; birden çok blok tek derlemede değiştirilebilir. Script ve testler segment
numarası değil `scripts/lib/release-source.mjs` kullanır (bkz. `docs/gelistirme.md`).

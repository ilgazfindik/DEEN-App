# archive/

Uygulamanın çalışırken yüklemediği, tarihî kayıt için saklanan dosyalar (Faz 1, ölü kod temizliği).
Hiçbir dosya `index.html`, `release/v9.9.3-direct/`, `assets/`, `sw.js`, `scripts/build-www.mjs`, iş akışları
veya testler tarafından okunmuyor; `build-www` yalnızca `assets/`, `release/` ve `legal/` kopyaladığı için
bu klasör iOS paketine ve web sitesine de girmiyor.

- `patches/` — v7.7.5 → v9.9.3 eski çalışma zamanı yamaları (214 dosya).
- `root-legacy/` — eski temel HTML (`DEEN_v7_7_4_AVATAR_PERSIST_WORLD_STABILITY.html`) ve `v8.9.*` motor dosyaları.
- `release-v9.9.3-exact/` — kullanılmayan "exact" sürüm segmentleri (uygulama `v9.9.3-direct` okur).

Gerekirse silinebilir; geri getirmek için `git mv` yeterli.

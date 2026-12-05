# archive/

Uygulamanın çalışırken yüklemediği, tarihî kayıt için saklanan dosyalar (Faz 1, ölü kod temizliği).
Hiçbir dosya `index.html`, `release/v9.9.3-direct/`, `assets/`, `sw.js`, `scripts/build-www.mjs`, iş akışları
veya testler tarafından okunmuyor; `build-www` yalnızca `assets/`, `release/` ve `legal/` kopyaladığı için
bu klasör iOS paketine ve web sitesine de girmiyor.

- `patches/` — v7.7.5 → v9.9.3 eski çalışma zamanı yamaları (214 dosya).
- `root-legacy/` — eski temel HTML (`DEEN_v7_7_4_AVATAR_PERSIST_WORLD_STABILITY.html`) ve `v8.9.*` motor dosyaları.
- `release-v9.9.3-exact/` — kullanılmayan "exact" sürüm segmentleri (uygulama `v9.9.3-direct` okur).
- `assets-legacy/` — uygulamanın hiçbir yerden istemediği eski görseller (Faz 4, 78 dosya, 912 KB): eski insan avatarı
  (`avatar-runtime/`, `clothing-runtime/`, `visual-runtime/`), eski kombo videoları (`combo/combo-1.webm`, `combo-2.webm`)
  ve `companions/lion/lion_combo_hires.webp`. Yolları `assets/` altındaki eski yerleriyle aynı.
- `README-gecmis.md` — Faz 5'e kadarki kök README: v7–v8 ("Dünyam") sürüm notları.

Gerekirse silinebilir; geri getirmek için `git mv` yeterli.

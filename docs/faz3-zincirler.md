# Faz 3 raporu: katman zincirleri

Üreten: `node scripts/analyze-chains.mjs` (yalnızca okur, kod değiştirmez). Blok numaraları `src/build.json` sırasıdır (yüklenme sırası).

## Sonuç (Faz 3 ve 4 tamamlandı)

Aşağıdaki "Önerilen sıra"nın tamamı yapıldı; her adım ayrı PR, görsel fark sıfır. Rapordaki sayılar temizlik öncesine
aittir; güncel durum için `node scripts/analyze-chains.mjs` yeniden çalıştırılabilir.

| PR | Adım |
|---|---|
| #280 | Pilot: ders ekranı ortalama CSS zinciri sadeleştirildi |
| #281 | Onboarding zinciri tek tanıma indirildi (#128 emekli) |
| #282 | Ders akışı zincirindeki ölü tanımlar kaldırıldı |
| #283 | Eski lig ekranının ölü `leagueView` katmanları kaldırıldı (`DEEN_QURAN` ek nesne olduğu için dokunulmadı) |
| #284 | Ölü kombo katmanları emekliye ayrıldı (#188, #193, #197, #199, #201, #207, #209, #211; kombo yalnızca #216) |
| #285 | `validateRelease` zorunlu blok listesi kaldırıldı (segmentler zaten SHA ile doğrulanıyor) |
| #286 | Test: görsel regresyonda fark çıkan ekran bir kez yeniden çekilir |
| #287 | Arapça: profil avatarı özniteliklerinde çeviri yarışı |
| #288 | Faz 4: açılışta çalışan iki kalite denetimi kaldırıldı (#87, #95) — açılış ~2,4 sn hızlandı |
| #289 | Faz 4: kullanılmayan 78 görsel (912 KB) `archive/assets-legacy/` altına |

Ölçülüp **yapılmayan:** açılışta yüklenen ~5,4 MB soru verisini sonradan yüklemek. Tarayıcıda ayrıştırma + çalıştırma
toplam ~60 ms; kazanç riskine değmiyor.

Bu çalışmada öğrenilen kurallar: `docs/gelistirme.md`.

## Özet

- **CSS:** 174 stil bloğunda 20822 bildirim; bunların **1613'i (8%) sonraki bir blok tarafından aynı seçici ve özellikle eziliyor**. Bildirimlerinin tamamı ezilen (tamamen ölü) blok: **0**.
- **JS:** 46 global fonksiyon birden fazla blokta tanımlanıyor ya da sarılıyor (en uzun zincir: `DEEN_RELEASE_VERSION`, 13 blok).
- **Guard'lar:** 30 blok sayfayı sürekli izleyip düzeltiyor (28 MutationObserver, 3 setInterval); 25 tanesi tüm alt ağacı izliyor.

Not: CSS analizi aynı seçici metnine bakar; farklı yazılmış ama aynı öğeyi hedefleyen seçicileri yakalamaz (gerçek ezilme bundan fazladır). JS analizi global atamalara bakar; IIFE içindeki yerel adlar sayılmaz.

## Promptta adı geçen zincir: ders ekranı ortalama ve arkadaş

| # | kimlik | tür | KB | ilk yorum |
|---|---|---|---|---|
| 147 | `deen-v9921-fill-dom-hotfix-css` | style | 5.7 | Remove legacy runtime chrome that was still being injected after our premium render. |
| 148 | `deen-v9921-fill-dom-hotfix-js` | script | 2.0 |  |
| 159 | `deen-v9931-safe-center-rollback-css` | style | 3.4 | Undo the risky width constraints from v9.9.30. Center only the hero group. |
| 160 | `deen-v9931-safe-center-rollback-js` | script | 2.7 |  |
| 161 | `deen-v9933-screen-center-css` | style | 1.5 | Center the active lesson group as one visual unit. |
| 162 | `deen-v9934-fixed-vertical-center-css` | style | 1.4 | Previous transform-based centering did not visibly move the whole lesson stack. This version uses normal document flow: add responsive top space to the first vi |
| 163 | `deen-v9934-fixed-vertical-center-js` | script | 1.8 | Neutralize old centering state. |
| 168 | `deen-v9937-companion-lock-js` | script | 3.4 | Watch only structural replacement. No characterData/attribute watching, no polling timer. If a legacy renderer swaps the avatar node, repair once. |

Bu bloklardaki CSS bildirimlerinin ezilme durumu:

| blok | bildirim | sonradan ezilen | ezen bloklar |
|---|---|---|---|
| #147 `deen-v9921-fill-dom-hotfix-css` | 90 | 37 | #149 (21), #151 (10), #157 (2), #162 (2), #232 (2) |
| #159 `deen-v9931-safe-center-rollback-css` | 69 | 19 | #164 (10), #232 (9) |
| #161 `deen-v9933-screen-center-css` | 27 | 0 |  |
| #162 `deen-v9934-fixed-vertical-center-css` | 11 | 7 | #164 (4), #232 (3) |

## CSS: tamamen ölü bloklar (0)

Bu blokların her bildirimi daha sonra yüklenen bir blokta aynı seçici ve özellikle yeniden tanımlanıyor.

| blok | bildirim | ezen bloklar |
|---|---|---|

## CSS: en çok ezilen 40 blok

| blok | bildirim | ezilen | % | başlıca ezen |
|---|---|---|---|---|
| #154 `deen-v9926-mascot-stability-css` | 29 | 27 | 93 | #155 (25), #159 (2) |
| #153 `deen-v9925-mascot-medallion-css` | 58 | 51 | 88 | #155 (46), #157 (2), #154 (2) |
| #239 `deen-v1065-welcome-rebuild-css` | 66 | 56 | 85 | #241 (54), #243 (2) |
| #166 `deen-v9936-companion-runtime-css` | 93 | 72 | 77 | #172 (52), #180 (20) |
| #157 `deen-v9930-center-companion-row-css` | 50 | 38 | 76 | #159 (36), #232 (2) |
| #149 `deen-v9922-premium-fill-polish-css` | 82 | 53 | 65 | #151 (46), #153 (5), #232 (2) |
| #162 `deen-v9934-fixed-vertical-center-css` | 11 | 7 | 64 | #164 (4), #232 (3) |
| #237 `deen-v1064-premium-welcome-css` | 189 | 113 | 60 | #239 (55), #241 (50), #243 (8) |
| #172 `deen-v9942-companion-polish-css` | 100 | 58 | 58 | #174 (44), #180 (14) |
| #155 `deen-v9927-companion-stage-css` | 85 | 49 | 58 | #157 (21), #159 (19), #164 (6) |
| #270 `deen-v1089-multilingual-typography-css` | 162 | 85 | 52 | #274 (82), #272 (3) |
| #245 `deen-v1069-onboarding-animal-hq-css` | 21 | 11 | 52 | #262 (7), #247 (4) |
| #151 `deen-v9923-companion-hero-cleanup-css` | 67 | 35 | 52 | #153 (21), #155 (8), #232 (2) |
| #247 `deen-v1070-animal-cards-individual-css` | 29 | 14 | 48 | #262 (14) |
| #147 `deen-v9921-fill-dom-hotfix-css` | 90 | 37 | 41 | #149 (21), #151 (10), #157 (2) |
| #145 `deen-v9920-premium-fill-reference-css` | 205 | 70 | 34 | #149 (36), #232 (23), #147 (10) |
| #262 `deen-v1073-onboarding-inline-atlas-css` | 27 | 9 | 33 | #264 (9) |
| #219 `deen-v1013-reference-matching-css` | 255 | 79 | 31 | #221 (69), #225 (5), #223 (5) |
| #221 `deen-v1014-matching-geometry-css` | 101 | 31 | 31 | #223 (23), #225 (8) |
| #159 `deen-v9931-safe-center-rollback-css` | 69 | 19 | 28 | #164 (10), #232 (9) |
| #258 `deen-v1060-matching-polish-css` | 33 | 7 | 21 | #259 (7) |
| #1 `(kimliksiz)` | 1820 | 317 | 17 | #2 (264), #272 (26), #270 (14) |
| #5 `deen-main-theme-restored-512` | 176 | 29 | 16 | #272 (12), #276 (10), #268 (4) |
| #223 `deen-v1015-v853-reference-css` | 182 | 29 | 16 | #225 (29) |
| #180 `deen-v9946-unified-companion-layout-css` | 146 | 19 | 13 | #182 (19) |
| #2 `(kimliksiz)` | 1178 | 142 | 12 | #3 (76), #272 (49), #270 (13) |
| #164 `deen-v9935-reference-balance-css` | 53 | 5 | 9 | #232 (5) |
| #196 `deen-v9994-combo-media-css` | 43 | 4 | 9 | #198 (3), #215 (1) |
| #272 `deen-v1090-readability-guard-css` | 264 | 20 | 8 | #274 (16), #276 (4) |
| #61 `deen-v993-stage-intro-css` | 172 | 13 | 8 | #272 (9), #268 (2), #270 (2) |
| #307 `deen-v10926-quran-daily-verse-css` | 100 | 6 | 6 | #316 (5), #314 (1) |
| #3 `deen-learning-path-2` | 586 | 33 | 6 | #272 (25), #270 (6), #137 (2) |
| #131 `deen-v998-premium-onboarding-css` | 425 | 22 | 5 | #134 (11), #133 (8), #270 (3) |
| #305 `deen-v10925-quran-srs-css` | 107 | 5 | 5 | #316 (4), #314 (1) |
| #299 `deen-v10922-ikhlas-memorization-css` | 127 | 5 | 4 | #316 (4), #314 (1) |
| #301 `deen-v10923-quran-interactive-practice-css` | 160 | 6 | 4 | #316 (5), #314 (1) |
| #241 `deen-v1066-welcome-final-polish-css` | 136 | 5 | 4 | #243 (5) |
| #208 `deen-v9101-single-companion-combo-css` | 29 | 1 | 3 | #215 (1) |
| #309 `deen-v10927-quran-word-by-word-css` | 140 | 4 | 3 | #316 (3), #314 (1) |
| #200 `deen-v9996-combo-webm-css` | 36 | 1 | 3 | #215 (1) |

## JS: birden fazla blokta tanımlanan globaller (ilk 50)

"↻" = önceki tanımı saklayıp sarar (zincir); işaretsiz = üzerine yazar.

| global | blok sayısı | zincir (yüklenme sırası) |
|---|---|---|
| `DEEN_RELEASE_VERSION` | 13 | #21 → #42 → #44 → #46 → #48 → #50 → #52 → #53 → #55 → #57 → #63 → #64 → #217 |
| `DEEN_QURAN` | 12 | #288 → #289 → #291 → #293 → #294 → #298 → #300 → #302 → #304 → #306 → #308 → #310 |
| `leagueView` | 9 | #15 → #189↻ → #288 → #291 → #302 → #310 → #312 → #354 → #360 |
| `onboarding` | 7 | #15 → #52 → #118↻ → #124 → #128 → #132 → #341 |
| `finishOnboarding` | 5 | #15 → #52 → #118 → #128 → #132 |
| `chooseQuestions` | 4 | #15 → #110 → #113 → #114 |
| `startStage` | 4 | #15↻ → #25↻ → #110 → #189↻ |
| `showResult` | 4 | #15 → #25↻ → #35↻ → #189↻ |
| `preview` | 4 | #15 → #35↻ → #269 → #278 |
| `startMacroStage` | 4 | #35 → #36 → #38 → #189↻ |
| `DEEN_COMPANION_STREAK` | 4 | #188 → #199 → #201 → #211 |
| `DEEN_COMBO` | 4 | #188 → #199 → #201 → #211 |
| `saveState` | 3 | #15 → #46 → #189↻ |
| `renderPaths` | 3 | #15 → #35 → #189↻ |
| `startSmartReview` | 3 | #15 → #42↻ → #189↻ |
| `shouldUseCardGrid` | 3 | #15 → #67 → #81 |
| `completeQuestion` | 3 | #15↻ → #189↻ → #366↻ |
| `showEnergy` | 3 | #15 → #33 → #189↻ |
| `rollWeek` | 3 | #15 → #46 → #288 |
| `commit` | 3 | #15 → #46 → #189↻ |
| `navigate` | 3 | #15 → #126 → #189↻ |
| `profileView` | 3 | #15 → #189↻ → #288↻ |
| `streakPanel` | 3 | #15 → #46 → #189↻ |
| `settingsPanel` | 3 | #15 → #52 → #189↻ |
| `ceremony` | 3 | #15 → #31↻ → #189↻ |
| `previewMacro` | 3 | #35 → #36 → #38 |
| `updateUI` | 2 | #15 → #189↻ |
| `scrollToCurrent` | 2 | #15 → #35 |
| `showSectionFinalResult` | 2 | #15 → #189↻ |
| `renderQuestion` | 2 | #15↻ → #189↻ |
| `renderSequence` | 2 | #15↻ → #71 |
| `nextQuestion` | 2 | #15↻ → #189↻ |
| `finishLesson` | 2 | #15 → #189↻ |
| `closeLesson` | 2 | #15↻ → #189↻ |
| `rewardAd` | 2 | #15 → #189↻ |
| `migrate` | 2 | #15 → #46 |
| `daily` | 2 | #15 → #46↻ |
| `quests` | 2 | #15 → #46 |
| `returnCard` | 2 | #15 → #189↻ |
| `reviewView` | 2 | #15 → #42↻ |
| `goalPanel` | 2 | #15 → #52 |
| `premiumPanel` | 2 | #15 → #52 |
| `analyticsPanel` | 2 | #15 → #122 |
| `DEEN_RETENTION` | 2 | #18 → #46 |
| `DEEN_PEDAGOGY_VERSION` | 2 | #36 → #38 |
| `DEEN_PEDAGOGY` | 2 | #36 → #38 |

## Guard'lar: sayfayı sürekli düzelten bloklar (30)

| blok | MutationObserver | setInterval | izlediği | alt ağaç |
|---|---|---|---|---|
| #55 `deen-v710-interactive-engine-js` | 0 | 1 |  |  |
| #64 `deen-v733-sound-fx-js` | 1 | 0 | `el` |  |
| #118 `deen-v950-age-profiles-js` | 1 | 0 | `lesson` | evet |
| #126 `deen-v995-world-retirement-js` | 1 | 0 | `nav` | evet |
| #130 `deen-v997-profile-companion-sync-js` | 1 | 0 | `root` | evet |
| #168 `deen-v9937-companion-lock-js` | 1 | 0 | `f` | evet |
| #185 `deen-v9948-no-human-guide-js` | 1 | 0 | `lesson` | evet |
| #220 `deen-v1013-reference-matching-js` | 1 | 0 | `grid` | evet |
| #224 `deen-v1015-v853-reference-js` | 1 | 0 | `wrap` | evet |
| #228 `deen-v1017-card-normalizer-js` | 1 | 0 | `host` |  |
| #261 `deen-v1062-badge-art-js` | 1 | 0 | `document.documentElement` | evet |
| #265 `deen-v1072-onboarding-atlas-loader-js` | 1 | 0 | `document.documentElement` | evet |
| #267 `deen-v1077-profile-avatar-assets-js` | 1 | 0 | `body` | evet |
| #269 `deen-v1088-legacy-neon-persist-js` | 1 | 0 | `d` | evet |
| #280 `deen-v1094-stage-launch-js` | 1 | 0 | `lesson` |  |
| #312 `deen-v10928-quran-goals-progress-js` | 0 | 1 |  |  |
| #317 `deen-v10931-quran-device-audit-js` | 1 | 0 | `root` | evet |
| #319 `deen-v10932-quran-expert-review-js` | 1 | 0 | `document.body` | evet |
| #323 `deen-v10934-quran-mascot-ux-js` | 1 | 0 | `document.body` | evet |
| #333 `deen-v10939-quran-daily-center-js` | 1 | 0 | `document.body` | evet |
| #335 `deen-v10940-quran-analytics-js` | 1 | 0 | `document.body` | evet |
| #337 `deen-v10941-quran-phase2-hub-js` | 1 | 0 | `document.body` | evet |
| #344 `deen-v91210-arabic-js` | 1 | 0 | `document.body` | evet |
| #346 `deen-v10942-quran-journey-v2-js` | 1 | 0 | `document.body` | evet |
| #348 `deen-v10943-quran-audio-clickfix-js` | 1 | 0 | `document.body` | evet |
| #350 `deen-v10944-quran-chapter-audio-js` | 1 | 0 | `document.body` | evet |
| #352 `deen-v10962-quran-universal-audio-js` | 1 | 1 | `document.body` | evet |
| #356 `deen-v10964-quran-challenge-js` | 1 | 0 |  | evet |
| #358 `deen-v10965-quran-rewards-js` | 1 | 0 |  | evet |
| #360 `deen-v10966-quran-hub-ia-js` | 1 | 0 | `document.body` | evet |

## Önerilen sıra (her biri ayrı PR, görsel fark sıfır olmalı)

1. **Ders ekranı ortalama ve arkadaş** (pilot): #147–#168 ve bunları yeniden ezen #232–#233 (`v1038-fill-authoritative`). v9933'ün sınıfını v9934 temizliyor, v1038 yeniden düzenliyor; zincir tek modülde birleştirilir.
2. **Onboarding:** `onboarding` 7 blokta, `finishOnboarding` 5 blokta yeniden tanımlanıyor (#15 → #132, #341).
3. **Ders akışı:** `startStage`, `showResult`, `startMacroStage`, `chooseQuestions`, `renderPaths` zincirleri (#15, #25, #35, #110–#114, #189).
4. **Kur'an:** `DEEN_QURAN` 12 blokta, `leagueView` 9 blokta (#288–#360).
5. **Arkadaş/kombo:** `DEEN_COMPANION_STREAK`, `DEEN_COMBO` (#188 → #211).
6. **validateRelease:** sürüm etiketleri yerine özellik kontrolleri (ayrı PR, açılışı durdurabildiği için ayrıca onay).

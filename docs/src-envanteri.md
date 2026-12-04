# src/ blok envanteri

Üreten: `node scripts/inventory-src.mjs`. Bloklar `src/build.json` sırasında.

Toplam 368 blok (194 script, 174 stil). Önerilen gruplar (kimliğe göre, ilk taslak): core 147, ders 38, magaza 2, seri 22, premium 6, companion 44, tema 20, profil 2, onboarding 14, kuran 66, dil 7.

"Üzerine yazar" sütunu: bu blokta tanımlanan ve daha önceki bir blokta da tanımlanmış global fonksiyonlar (ad←ilk blok). Bunlar Faz 3'ün override zincirleri için başlangıç listesidir. Not: sayım fonksiyon adına göre yapıldığı için IIFE içindeki yerel yardımcılar (ör. `add`, `ensureState`) da sayılır; gerçek global üzerine yazmaların üst sınırıdır.

| # | tür | kimlik | KB | sürüm | grup | ne yaptığı (ilk yorum) | üzerine yazar |
|---|---|---|---|---|---|---|---|
| 1 | style | `(kimliksiz)` | 46.9 |  | core | Header |  |
| 2 | style | `(kimliksiz)` | 22.4 |  | core | Original quiz templates: legibility and touch refinements only. |  |
| 3 | style | `deen-learning-path-2` | 14.8 |  | ders | DEEN Learning Path 2: open world, floating lesson stops, shared motion. |  |
| 4 | style | `deen-game-feel-511` | 7.4 |  | core | V5.1.1 motion-only layer: Learning Path geometry and baseline CSS are unchanged. |  |
| 5 | style | `deen-main-theme-restored-512` | 6.9 |  | magaza | V5.1.2 — Restore the original premium DEEN unit shell while retaining V5.1.x game mechanics. |  |
| 6 | style | `deen-old-theme-restored-513` | 11.1 |  | magaza | DEEN v5.1.3 — visual restoration only. V5 state, question engine, game-feel, sound, celebrations and selectors remain intact. |  |
| 7 | style | `deen-gameplay-feel-520` | 10.1 |  | ders | DEEN v5.2.0 — gameplay feel only. The restored v5.1.3 Learn layout is intentionally untouched. |  |
| 8 | style | `deen-v540-retention-css` | 2.0 | 540 | core | V5.4.0 retention layer. Learning Path geometry/theme remains untouched. |  |
| 9 | style | `deen-v550-return-session-css` | 1.6 | 550 | core | V5.5.0 — Return/session UX only. Learning Path geometry stays locked. |  |
| 10 | style | `deen-v560-verified-media-css` | 2.2 | 560 | core | V5.6.0 — verified official-publisher media layer. Theme/path geometry untouched. |  |
| 11 | style | `deen-v600-section3-css` | 0.5 | 600 | core |  |  |
| 12 | style | `deen-v625-living-path-css` | 4.9 | 625 | ders | V6.2.5 — Living Learning Path. Geometry is intentionally untouched; all motion is paint/overlay only. |  |
| 13 | style | `deen-v630-five-stage-css` | 3.7 | 630 | ders | V6.3.0 — five visible stages per unit. Existing question bank stays untouched. |  |
| 14 | style | `deen-v631-pedagogy-css` | 2.8 | 631 | core | V6.3.1 — pedagogical sequencing. No macro-path geometry changes. |  |
| 15 | script | `(kimliksiz)` | 2849.0 |  | core | kuran.diyanet.gov.tr/tefsir/Sebe%27-suresi/3634/28-ayet-tefsiri","https://kuran.diyanet.gov.tr/mushaf/kuran-tefsir-1/enbiya-suresi-21/ayet-1 |  |
| 16 | script | `deen-gameplay-feel-520-js` | 7.3 |  | ders | DEEN v5.2.0 — additive gameplay-feel layer. No question data or Learn layout mutation. |  |
| 17 | script | `deen-v530-adaptive-lesson-composer` | 14.5 | 530 | ders | DEEN v5.3.0 Adaptive Lesson Composer. Visual theme, question data, sound/game-feel and final selectors are preserved. |  |
| 18 | script | `deen-v540-retention-js` | 17.2 | 540 | core | DEEN v5.4.0 Deterministic retention/reward loop: - varied daily missions - all-missions bonus - weekly 5-day rhythm - streak milestone rewar |  |
| 19 | script | `deen-v550-return-session-js` | 10.6 | 550 | core | DEEN v5.5.0 Smart return experience + post-lesson next action. Theme, question data, adaptive composer and rewards are preserved. |  |
| 20 | script | `deen-v560-verified-media-js` | 6.0 | 560 | core | DEEN v5.6.0 Official-publisher media provenance for U03-S03. No TTS, no generated religious pronunciation, no downloaded/repackaged audio. | add←#15 |
| 21 | script | `deen-v570-release-hardening` | 11.5 | 570 | core | DEEN v5.7.0 RC Release hardening only. No Learning Path redesign and no religious-content edits. |  |
| 22 | script | `deen-v600-section3-runtime` | 16.6 | 600 | core | Section 3 starts only after the Imân mastery final is passed. |  |
| 23 | script | `deen-v610-editorial-metadata` | 0.6 | 610 | core |  |  |
| 24 | style | `deen-v620-multilesson-css` | 2.4 | 620 | ders |  |  |
| 25 | script | `deen-v620-multilesson-script` | 15.9 | 620 | ders | initial paint sync | startStage←#15, showResult←#15 |
| 26 | style | `deen-v621-gamefeel-css` | 3.9 | 621 | core |  |  |
| 27 | script | `deen-v621-gamefeel-script` | 7.6 | 621 | core |  |  |
| 28 | style | `deen-v622-reward-css` | 7.1 | 622 | seri |  |  |
| 29 | script | `deen-v622-reward-script` | 6.4 | 622 | seri | Energy and rewarded-ad cross-cuts are lifecycle consumers; v624 owns the modal implementation. |  |
| 30 | style | `deen-v623-chest-css` | 8.4 | 623 | seri |  |  |
| 31 | script | `deen-v623-chest-script` | 8.9 | 623 | seri |  | ensureState←#29, ceremony←#15 |
| 32 | style | `deen-v624-energy-result-css` | 6.7 | 624 | premium | V6.2.4 — heart-style energy fail flow + premium result layout. Core 30-energy economy preserved. |  |
| 33 | script | `deen-v624-energy-result-script` | 11.1 | 624 | premium |  | showEnergy←#15 |
| 34 | script | `deen-v625-living-path-js` | 5.0 | 625 | ders |  |  |
| 35 | script | `deen-v630-five-stage-js` | 18.7 | 630 | ders |  | ensure←#15, result←#15, renderPaths←#15, scrollToCurrent←#15, preview←#15, showResult←#15 |
| 36 | script | `deen-v631-pedagogy-js` | 18.2 | 631 | core | Accessible opening, harder ending. | clone←#35, pool←#35, add←#15, nextLessonNo←#25, previewMacro←#35, startMacroStage←#35 |
| 37 | style | `deen-v632-pedagogy-css` | 1.1 | 632 | core | DEEN v6.3.3 — Mini Lesson Pedagogical Flow + retention integrity hardening. Keeps the v6.2.5 Living Learning Path geometry. |  |
| 38 | script | `deen-v632-pedagogy-js` | 29.1 | 632 | core | Every mini lesson is filled with questions the player has not seen in this unit; repeats are only a fallback when the | clone←#35, defs←#35, defById←#36, profile←#36, ensureState←#29, weakness←#36 +7 |
| 39 | style | `deen-v633-retention-css` | 1.1 | 633 | core | DEEN v6.3.3 — durable review memory + mini-lesson debrief. |  |
| 40 | script | `deen-v633-retention-js` | 4.6 | 633 | core |  |  |
| 41 | style | `deen-v640-adaptive-css` | 3.6 | 640 | core | DEEN v6.4.1 — Adaptive Review & Mastery Engine. Learning-path geometry remains v6.2.5-compatible; this layer only upgrades review/mastery UX |  |
| 42 | script | `deen-v641-adaptive-js` | 22.9 | 641 | core | A merely assigned-but-abandoned question is not reviewable yet. It becomes learned after an answer | DEEN_RELEASE_VERSION←#21, startSmartReview←#15, reviewView←#15 |
| 43 | style | `deen-v650-daily-journey-css` | 3.9 | 650 | seri | DEEN v6.5.1 — Daily Journey / retention game loop. Learning is gamified; worship is not. |  |
| 44 | script | `deen-v650-daily-journey-js` | 11.5 | 650 | seri |  | dueCount←#19, decorateResult←#33, DEEN_RELEASE_VERSION←#21 |
| 45 | style | `deen-v660-economy-css` | 3.4 | 660 | core | DEEN v6.6.0 — consolidated Daily Journey / Quest / Streak / Chest economy |  |
| 46 | script | `deen-v660-economy-js` | 21.1 | 660 | core | leagueView decoration is lifecycle-driven; no wrapper capture is required. | questLabel←#18, makeQuest←#18, weekDates←#18, nextStreakMilestone←#18, evaluate←#44, DEEN_RELEASE_VERSION←#21 +8 |
| 47 | style | `deen-v670-reward-presentation-css` | 10.2 | 670 | seri | DEEN v6.7.0 — Reward Presentation & Chest UX. Economy values are unchanged from v6.6.0. |  |
| 48 | script | `deen-v670-reward-presentation-js` | 9.6 | 670 | seri |  | meta←#35, DEEN_RELEASE_VERSION←#21 |
| 49 | style | `deen-v680-next-best-action-css` | 5.3 | 680 | core | DEEN v6.8.0 — Session Start / End + Next-Best-Action Loop |  |
| 50 | script | `deen-v680-next-best-action-js` | 13.1 | 680 | core |  | ensure←#15, decorateResult←#33, DEEN_RELEASE_VERSION←#21 |
| 51 | style | `deen-v690-product-shell-css` | 3.1 | 690 | core | v6.9.0 — Product shell final. Learning Path geometry is intentionally untouched. |  |
| 52 | script | `deen-v690-product-shell-js` | 9.3 | 690 | core |  | ensure←#15, DEEN_RELEASE_VERSION←#21, onboarding←#15, finishOnboarding←#15, goalPanel←#15, premiumPanel←#15 +2 |
| 53 | script | `deen-v700-rc-manifest-js` | 2.4 | 700 | core |  | DEEN_RELEASE_VERSION←#21 |
| 54 | style | `deen-v710-interactive-engine-css` | 8.4 | 710 | core | DEEN v7.1 — Interactive Question Engine. Variety without turning worship into a game target. |  |
| 55 | script | `deen-v710-interactive-engine-js` | 16.4 | 710 | core |  | progress←#15, paint←#15, DEEN_RELEASE_VERSION←#21 |
| 56 | style | `deen-v711-home-declutter-css` | 6.3 | 711 | core | DEEN v7.1.1 — Home Screen Declutter. Learning Path is the hero; dashboard detail moves one level deeper. |  |
| 57 | script | `deen-v711-home-declutter-js` | 5.0 | 711 | core |  | DEEN_RELEASE_VERSION←#21 |
| 58 | style | `deen-v767-avatar-filters-css` | 2.0 | 767 | companion |  |  |
| 59 | style | `deen-v768-slots-favorites-css` | 2.9 | 768 | core |  |  |
| 60 | style | `deen-v992-compact-intro-css` | 0.6 | 992 | core |  |  |
| 61 | style | `deen-v993-stage-intro-css` | 4.5 | 993 | ders |  |  |
| 62 | style | `deen-v730-playful-learning-css` | 7.7 | 730 | ders | DEEN v7.3 — Playful Learning U01 pilot. The learning interaction is playful; worship itself is not scored. |  |
| 63 | script | `deen-v730-playful-learning-js` | 22.3 | 730 | ders |  | DEEN_RELEASE_VERSION←#21 |
| 64 | script | `deen-v733-sound-fx-js` | 10.6 | 733 | core | Disable the older standalone demo oscillator callbacks so the app has one audible engine. | enabled←#15, ensure←#15, unlock←#15, play←#15, stop←#15, settingsChanged←#15 +1 |
| 65 | script | `deen-v851-question-engine-core` | 9.8 | 851 | seri |  | shuffle←#15 |
| 66 | style | `deen-v852-card-choice-css` | 5.8 | 852 | core |  |  |
| 67 | script | `deen-v852-card-choice-runtime` | 4.4 | 852 | core |  | haptic←#15, shouldUseCardGrid←#15 |
| 68 | style | `deen-v853-matching-css` | 4.2 | 853 | core |  |  |
| 69 | script | `deen-v853-matching-runtime` | 1.0 | 853 | core | v10.2.1: segment-09 is the only matching renderer owner. |  |
| 70 | style | `deen-v854-sequence-css` | 3.8 | 854 | core |  |  |
| 71 | script | `deen-v854-sequence-runtime` | 6.6 | 854 | core |  | haptic←#15, eligible←#67, make←#15, finish←#15, onBeforeRender←#67, renderSequence←#15 |
| 72 | style | `deen-v855-fill-css` | 4.1 | 855 | tema |  |  |
| 73 | script | `deen-v855-fill-runtime` | 6.7 | 855 | tema | v10.3.2: fill-blank rendering is owned by segment-09. | eligible←#67, haptic←#15, pop←#71, finish←#15, onBeforeRender←#67 |
| 74 | style | `deen-v856-true-false-css` | 5.0 | 856 | core |  |  |
| 75 | script | `deen-v856-true-false-runtime` | 7.2 | 856 | core |  | currentQuestion←#67, haptic←#15, decorate←#67, answer←#15, release←#15, onBeforeRender←#67 +1 |
| 76 | style | `deen-v857-scenario-css` | 4.8 | 857 | core |  |  |
| 77 | script | `deen-v857-scenario-runtime` | 4.6 | 857 | core |  | eligible←#67, currentQuestion←#67, haptic←#15, burst←#67, decorate←#67, onBeforeRender←#67 +1 |
| 78 | style | `deen-v858-odd-css` | 3.0 | 858 | core |  |  |
| 79 | script | `deen-v858-odd-runtime` | 4.5 | 858 | core |  | eligible←#67, haptic←#15, pop←#71, currentQuestion←#67, decorate←#67, onBeforeRender←#67 +1 |
| 80 | style | `deen-v859-mcq-css` | 4.5 | 859 | core |  |  |
| 81 | script | `deen-v859-mcq-runtime` | 5.1 | 859 | core |  | eligible←#67, currentQuestion←#67, haptic←#15, pop←#71, decorate←#67, onBeforeRender←#67 +2 |
| 82 | style | `deen-v860-listen-css` | 5.1 | 860 | core |  |  |
| 83 | script | `deen-v860-listen-runtime` | 6.8 | 860 | core |  | eligible←#67, currentQuestion←#67, haptic←#15, decorate←#67, onBeforeRender←#67, onRendered←#67 |
| 84 | style | `deen-v861-pronunciation-css` | 5.0 | 861 | core |  |  |
| 85 | script | `deen-v861-pronunciation-runtime` | 11.6 | 861 | core |  | kind←#83, eligible←#67, currentQuestion←#67, audioSource←#83, cleanup←#15, haptic←#15 +4 |
| 86 | script | `deen-v862-flow-runtime` | 6.2 | 862 | core |  | plan←#42, onBeforeRender←#67 |
| 87 | script | `deen-v863-coverage-runtime` | 8.7 | 863 | core |  | classify←#86, schedule←#15 |
| 88 | script | `deen-v864-u01-s03-runtime` | 6.2 | 864 | core |  |  |
| 89 | script | `deen-v865-u01-s04-runtime` | 7.8 | 865 | core |  | bank←#88, install←#88 |
| 90 | script | `deen-v866-u01-s06-runtime` | 6.9 | 866 | core |  | bank←#88, install←#88 |
| 91 | script | `deen-v867-u01-s07-runtime` | 8.5 | 867 | core |  | bank←#88, install←#88 |
| 92 | script | `deen-v868-u01-s02-runtime` | 9.0 | 868 | core |  | bank←#88, install←#88 |
| 93 | script | `deen-v869-u01-s01-runtime` | 7.9 | 869 | core |  | bank←#88, install←#88 |
| 94 | script | `deen-v870-u01-s05-runtime` | 7.1 | 870 | core |  | bank←#88, install←#88 |
| 95 | script | `deen-v871-u01-final-qa-runtime` | 8.9 | 871 | core |  | bank←#88, schedule←#15 |
| 96 | script | `deen-v872-u01-mobile-readability-runtime` | 4.3 | 872 | core |  | bank←#88 |
| 97 | script | `deen-v873-u01-flow-balance-runtime` | 5.6 | 873 | core | v8.9.0 is the newer session planner. Keep v8.7.3 as a fallback/public planner only. | difficulty←#86, desiredDifficulty←#86, getSession←#86, prepareSession←#86, install←#88 |
| 98 | script | `deen-v876-u01-s01-format-mix-runtime` | 4.7 | 876 | core |  | bank←#88, classify←#86, clone←#35, audit←#97, install←#88 |
| 99 | script | `deen-v877-u01-s02-format-mix-runtime` | 3.2 | 877 | core |  | runtime←#98, bank←#88, classify←#86, clone←#35, applyOne←#98, audit←#97 +1 |
| 100 | script | `deen-v878-u01-s03-format-mix-runtime` | 2.8 | 878 | core |  | runtime←#98, bank←#88, classify←#86, clone←#35, applyOne←#98, audit←#97 +1 |
| 101 | script | `deen-v879-u01-s06-format-mix-runtime` | 3.1 | 879 | core |  | runtime←#98, bank←#88, classify←#86, audit←#97, install←#88 |
| 102 | script | `deen-v880-u01-s07-format-mix-runtime` | 3.1 | 880 | core |  | runtime←#98, bank←#88, stage←#101, classify←#86, baseQuestion←#101, toCard←#101 +2 |
| 103 | script | `deen-v881-u01-s04-format-mix-runtime` | 3.1 | 881 | core |  | runtime←#98, bank←#88, stage←#101, classify←#86, baseQuestion←#101, toCard←#101 +2 |
| 104 | script | `deen-v882-u01-s05-format-mix-runtime` | 3.1 | 882 | core |  | runtime←#98, bank←#88, stage←#101, classify←#86, baseQuestion←#101, toCard←#101 +2 |
| 105 | script | `deen-v883-wrong-review-mastery` | 5.1 | 883 | ders |  | getSession←#86, emit←#65, currentQuestion←#67, install←#88 |
| 106 | style | `deen-v884-review-ux-css` | 1.9 | 884 | ders |  |  |
| 107 | script | `deen-v884-review-ux-runtime` | 2.8 | 884 | ders |  | getSession←#86, current←#71, toast←#15, decorate←#67, onRender←#105, install←#88 |
| 108 | script | `deen-v890-toddler-runtime` | 12.8 | 890 | core | Yeni interaktif tipler | runtime←#98, classify←#86, difficulty←#86, desiredDifficulty←#86, analyze←#86, plan←#42 +4 |
| 109 | script | `deen-v891-toddler-ui-runtime` | 18.3 | 891 | tema | Confetti efekti - başarı ödülü | runtime←#98, install←#88 |
| 110 | script | `deen-v900-u01-s01-pilot` | 19.7 | 900 | core | kuran.diyanet.gov.tr/tefsir/Bakara-suresi/119/112-ayet-tefsiri"],"source_evidence_note":"İslam ve teslimiyet kavramının temel çerçevesini de | runtime←#98, bank←#88, install←#88, audit←#97, chooseQuestions←#15, startStage←#15 |
| 111 | style | `deen-v910-learning-loop-css` | 3.8 | 910 | ders |  |  |
| 112 | script | `deen-v910-learning-loop` | 10.5 | 910 | ders |  | runtime←#98, getSession←#86, current←#71, ensure←#15, metrics←#15, emit←#65 +5 |
| 113 | script | `deen-v920-u01-full-unit` | 23.8 | 920 | ders |  | runtime←#98, bank←#88, audit←#97, install←#88, chooseQuestions←#15 |
| 114 | script | `deen-v930-u01-sequence-variation` | 3.2 | 930 | core |  | runtime←#98, plan←#42, audit←#97, chooseQuestions←#15 |
| 115 | style | `deen-v940-spaced-review-css` | 2.0 | 940 | ders |  |  |
| 116 | script | `deen-v940-u01-spaced-review` | 11.9 | 940 | ders |  | runtime←#98, getSession←#86, normalize←#15, install←#88 |
| 117 | style | `deen-v950-age-profiles-css` | 1.8 | 950 | profil |  |  |
| 118 | script | `deen-v950-age-profiles-js` | 18.8 | 950 | profil | Arabic translated questions must not be rewritten by Turkish age profile. | getSession←#86, ensure←#15, meta←#35, currentQuestion←#67, policyCard←#52, audit←#97 +2 |
| 119 | style | `deen-v960-narration-css` | 1.5 | 960 | core |  |  |
| 120 | script | `deen-v960-narration-js` | 12.5 | 960 | core | The result sheet has no listen button and its text is never read aloud (asked for: the sheet stays quiet). Any button left over from an earl | getState←#118, getSession←#86, ensure←#15, currentQuestion←#67, profile←#36, stop←#15 +2 |
| 121 | style | `deen-v970-learning-analytics-css` | 3.2 | 970 | ders | DEEN v9.7.0 — Learning Analytics |  |
| 122 | script | `deen-v970-learning-analytics-js` | 15.3 | 970 | ders |  | qById←#38, currentQuestion←#67, profile←#36, ensure←#15, record←#40, activeU01←#120 +2 |
| 123 | style | `deen-v994-animal-companion-css` | 3.3 | 994 | companion |  |  |
| 124 | script | `deen-v994-animal-companion-js` | 6.9 | 994 | companion | Source-aware companion labels, with a safe fallback during early boot. | ensure←#15, current←#71, open←#122, onboarding←#15 |
| 125 | style | `deen-v995-world-retirement-css` | 0.2 | 995 | core |  |  |
| 126 | script | `deen-v995-world-retirement-js` | 3.1 | 995 | core |  | navigate←#15 |
| 127 | style | `deen-v996-onboarding-flow-css` | 1.5 | 996 | onboarding |  |  |
| 128 | script | `deen-v996-onboarding-flow-js` | 7.0 | 996 | onboarding |  | ensure←#15, dots←#35, finish←#15, onboarding←#15, finishOnboarding←#15 |
| 129 | style | `deen-v997-profile-companion-sync-css` | 0.9 | 997 | companion |  |  |
| 130 | script | `deen-v997-profile-companion-sync-js` | 4.0 | 997 | companion | Once the real companion asset runtime owns this avatar, this legacy sync layer must NEVER replace its children. Previously it rewrote innerH | apply←#96, schedule←#15, watch←#126 |
| 131 | style | `deen-v998-premium-onboarding-css` | 12.0 | 998 | onboarding | Onboarding without decorative top artwork: preserve cards, choices and flow. |  |
| 132 | script | `deen-v998-premium-onboarding-js` | 10.5 | 998 | onboarding | Hard prerequisite: even a direct onboarding(5) must ask for language first. | ensure←#15, dots←#35, primary←#15, frame←#15, summary←#122, render←#128 +3 |
| 133 | style | `deen-v999-reference-hero-css` | 7.4 | 999 | core | /YV/k95tzpLlY2iXIxeBCJeCLsGnkdEs9OiL5eDzep9SLILFPJYk6exfxX4z35gi2pD//89R3yGbyK6hYc/ZvuXSIw6wgcCO5sM4sQkd5hyraRk5wT2+9IBOBbSVjON6SjVSgik6Gu98 |  |
| 134 | style | `deen-v999-animal-art-css` | 16.4 | 999 | companion | zY3AR8DPgsRyCuDmV5Ury7oGpdLZDkasb6NnS3AnXTfZxmZ0Uy38tkOlT1sCwZ1PMkt32fwHnkezzXrOWP9Xtn4VW9C7xFXNRkui8JiHqYg2299A5GOm7Yw+gks9S7uI322oj2snra0o |  |
| 135 | style | `deen-v9912-auth-mock-css` | 1.7 | 9912 | core |  |  |
| 136 | script | `deen-v9912-auth-mock-js` | 0.3 | 9912 | core |  |  |
| 137 | style | `deen-v9913-mobile-lesson-fit-css` | 8.4 | 9913 | ders | One compact in-game top bar. |  |
| 138 | script | `deen-v9913-mobile-lesson-fit-js` | 5.7 | 9913 | ders | v10.1.7: matching owns its viewport from render time. Detect it from session data, not from a class that is added later. | notes←#64, schedule←#15 |
| 139 | style | `deen-v9914-ultra-clean-lesson-css` | 7.4 | 9914 | ders | Remove the entire separate top chrome. |  |
| 140 | script | `deen-v9914-ultra-clean-lesson-js` | 3.2 | 9914 | ders |  | clean←#120 |
| 141 | style | `deen-v9916-duo-question-templates-css` | 9.4 | 9916 | seri | Shared in-card chrome |  |
| 142 | script | `deen-v9916-duo-question-templates-js` | 7.9 | 9916 | seri |  | apply←#96 |
| 143 | style | `deen-v9918-character-question-row-css` | 5.0 | 9918 | seri |  |  |
| 144 | script | `deen-v9918-character-question-row-js` | 4.4 | 9918 | seri | Do not rebuild the question row after grading. mount() removes the whole row, which also destroys the runtime companion <img>. The question  | companion←#130, apply←#96 |
| 145 | style | `deen-v9920-premium-fill-reference-css` | 9.7 | 9920 | premium | Hero: actual illustrated companion + glass question bubble |  |
| 146 | script | `deen-v9920-premium-fill-reference-js` | 3.2 | 9920 | premium | v9.9.59: decorate runs again when the answer is graded; it must not rebuild the scene or wipe the character then | audioTrigger←#144, decorate←#67 |
| 147 | style | `deen-v9921-fill-dom-hotfix-css` | 5.7 | 9921 | tema | Remove legacy runtime chrome that was still being injected after our premium render. |  |
| 148 | script | `deen-v9921-fill-dom-hotfix-js` | 2.0 | 9921 | tema |  | clean←#120 |
| 149 | style | `deen-v9922-premium-fill-polish-css` | 4.7 | 9922 | premium | Keep narration available, but move it into the question bubble instead of a separate row. |  |
| 150 | script | `deen-v9922-premium-fill-polish-js` | 3.3 | 9922 | premium |  |  |
| 151 | style | `deen-v9923-companion-hero-cleanup-css` | 4.5 | 9923 | companion | The screenshot showed the companion still reading as a rectangular photo tile. Crop much tighter, remove the visible photo-card silhouette a |  |
| 152 | script | `deen-v9923-companion-hero-cleanup-js` | 3.0 | 9923 | companion | Remove legacy narration UI and any surviving lesson chrome. | apply←#96 |
| 153 | style | `deen-v9925-mascot-medallion-css` | 3.8 | 9925 | companion | Turn the raw emoji into a deliberate premium companion badge. |  |
| 154 | style | `deen-v9926-mascot-stability-css` | 1.7 | 9926 | companion |  |  |
| 155 | style | `deen-v9927-companion-stage-css` | 3.6 | 9927 | companion | Stop treating the companion like a badge. Make it read as a character beside the speech bubble. |  |
| 156 | script | `deen-v9927-companion-stage-js` | 1.3 | 9927 | companion | Let the stability layer own the mascot DOM; this patch only owns presentation. | apply←#96 |
| 157 | style | `deen-v9930-center-companion-row-css` | 2.8 | 9930 | companion | Center the complete companion + question unit as one visual block. |  |
| 158 | script | `deen-v9930-center-companion-row-js` | 1.5 | 9930 | companion |  | apply←#96 |
| 159 | style | `deen-v9931-safe-center-rollback-css` | 3.4 | 9931 | tema | Undo the risky width constraints from v9.9.30. Center only the hero group. |  |
| 160 | script | `deen-v9931-safe-center-rollback-js` | 2.7 | 9931 | tema |  | apply←#96 |
| 161 | style | `deen-v9933-screen-center-css` | 1.5 | 9933 | tema | Center the active lesson group as one visual unit. |  |
| 162 | style | `deen-v9934-fixed-vertical-center-css` | 1.4 | 9934 | tema | Previous transform-based centering did not visibly move the whole lesson stack. This version uses normal document flow: add responsive top s |  |
| 163 | script | `deen-v9934-fixed-vertical-center-js` | 1.8 | 9934 | tema | Neutralize old centering state. | apply←#96 |
| 164 | style | `deen-v9935-reference-balance-css` | 3.3 | 9935 | core | Pull the active lesson content slightly upward: centered, but not floating in dead space. |  |
| 165 | script | `deen-v9935-reference-balance-js` | 1.3 | 9935 | core |  | apply←#96 |
| 166 | style | `deen-v9936-companion-runtime-css` | 6.9 | 9936 | companion | Runtime companion artwork must work on every supported question type, not only fill-blank. |  |
| 167 | script | `deen-v9936-companion-runtime-js` | 8.2 | 9936 | companion | Question lifecycle is now owned by DEEN_RUNTIME_ARBITER. This runtime only reacts to those canonical events; it no longer wraps render/grade |  |
| 168 | script | `deen-v9937-companion-lock-js` | 3.4 | 9937 | companion | Watch only structural replacement. No characterData/attribute watching, no polling timer. If a legacy renderer swaps the avatar node, repair | watch←#126, mount←#144, __DEEN_COMPANION_ASSET_MODE←#167 |
| 169 | script | `deen-v9939-all-companions-js` | 0.9 | 9939 | companion |  | apply←#96 |
| 170 | style | `deen-v9941-boolean-screen-repair-css` | 3.2 | 9941 | core |  |  |
| 171 | script | `deen-v9941-boolean-screen-repair-js` | 2.9 | 9941 | core | Remove legacy age/type/narration chrome after old renderers re-inject it. | apply←#96 |
| 172 | style | `deen-v9942-companion-polish-css` | 7.2 | 9942 | companion | Final visual normalization for the six selectable companions. Positioning uses width/height/top/left instead of transform so the correct/try |  |
| 173 | script | `deen-v9942-companion-polish-js` | 1.2 | 9942 | companion |  | apply←#96 |
| 174 | style | `deen-v9943-companion-weight-css` | 3.2 | 9943 | companion | v9.9.43: all companions stay fully visible, but their perceived visual weight is normalized against the speech bubble. We enlarge artwork mo |  |
| 175 | script | `deen-v9943-companion-weight-js` | 1.0 | 9943 | companion |  | apply←#96 |
| 176 | style | `deen-v9944-companion-reactions-css` | 6.0 | 9944 | companion |  |  |
| 177 | script | `deen-v9944-companion-reactions-js` | 4.5 | 9944 | companion | v9.9.54: This feature no longer wraps renderQuestion / completeQuestion / showResult. Those lifecycle boundaries are owned by DEEN_RUNTIME_A | particles←#15, render←#128 |
| 178 | style | `deen-v9945-feedback-layout-css` | 6.7 | 9945 | ders | v9.9.55 feedback layout: - answers disappear after grading - explanation is NEVER line-clamped - long feedback scrolls inside its own panel  |  |
| 179 | script | `deen-v9945-feedback-layout-js` | 4.2 | 9945 | ders | v9.9.55: feedback no longer wraps renderQuestion / completeQuestion. The authoritative lifecycle is DEEN_RUNTIME_ARBITER. |  |
| 180 | style | `deen-v9946-unified-companion-layout-css` | 8.8 | 9946 | companion | One layout system for lion / wolf / owl / turtle / eagle / cat. The slot width is reserved in the grid, so artwork can never enter the speec |  |
| 181 | script | `deen-v9946-unified-companion-layout-js` | 2.6 | 9946 | companion | Length-only classification is deterministic. The old ResizeObserver used measured line count, then changed font/width, which could retrigger | classify←#86, apply←#96 |
| 182 | style | `deen-v9947-final-companion-stabilization-css` | 6.2 | 9947 | companion | Final companion normalization: - one stable box for every mood/state - state artwork may change, layout never jumps - wolf gets a slightly w |  |
| 183 | script | `deen-v9947-final-companion-stabilization-js` | 2.2 | 9947 | companion |  | dirty←#181, apply←#96, mount←#144 |
| 184 | style | `deen-v9948-no-human-guide-css` | 1.3 | 9948 | core | The animal companion is now the only lesson presenter. Legacy human/Meryem reaction avatars are hidden from the first paint, including the b |  |
| 185 | script | `deen-v9948-no-human-guide-js` | 3.5 | 9948 | core | Canonical lifecycle plus the structural observer is enough to suppress legacy guide nodes. This avoids the old multi-timeout render/grade bu | watch←#126 |
| 186 | style | `deen-v9949-companion-streak-css` | 5.3 | 9949 | companion | Source sheet is 2 columns × 6 rows. Each sprite cell is landscape, not square. Keep that cell aspect ratio so the mascot is never stretched. |  |
| 187 | style | `deen-v9950-companion-streak-css` | 5.8 | 9950 | companion | Preserve the real 2×6 sprite-cell aspect ratio. The previous square box forced the sheet to scale differently on X/Y and visibly squashed ma |  |
| 188 | script | `deen-v9950-companion-streak-js` | 4.4 | 9950 | companion | completeQuestion is authoritative. This only rejects accidental duplicate calls. | close←#132, celebrate←#15, __DEEN_COMPANION_REACTION_LOCK←#177 |
| 189 | script | `deen-v9953-runtime-arbiter-js` | 26.4 | 9953 | core | The legacy game-feel nextQuestion schedules the real advance ~110 ms later. Keep the authoritative boundary locked until the next render or  | startStage←#15, finishLesson←#15, renderPaths←#15, returnCard←#15, profileView←#15, ceremony←#15 +17 |
| 190 | style | `deen-v9993-question-transition-css` | 0.2 | 9993 | seri |  |  |
| 191 | script | `deen-v9993-question-transition-js` | 3.3 | 9993 | seri | Old v8.5x minigames call continueBtn.click() about one second after a correct answer. Feedback is now intentionally user-paced. Reject only  | onRendered←#67, __DEEN_COMPANION_REACTION_LOCK←#177 |
| 192 | script | `deen-v9988-runtime-regression-js` | 2.1 | 9988 | core |  | run←#95 |
| 193 | script | `deen-v9991-streak-reaction-bridge-js` | 1.7 | 9991 | seri |  |  |
| 194 | style | `deen-v9992-feedback-companion-persistence-css` | 0.5 | 9992 | companion |  |  |
| 195 | script | `deen-v9992-feedback-companion-persistence-js` | 2.4 | 9992 | companion |  | ensure←#15 |
| 196 | style | `deen-v9994-combo-media-css` | 2.7 | 9994 | core |  |  |
| 197 | script | `deen-v9994-combo-media-js` | 3.3 | 9994 | core | Drop the user's real animated files at these paths when available. | selected←#188, pick←#15, clear←#144 |
| 198 | style | `deen-v9995-combo-ensure-css` | 2.3 | 9995 | core |  |  |
| 199 | script | `deen-v9995-combo-ensure-js` | 3.9 | 9995 | core | The user's uploaded files currently decode as blank single-frame PNGs. Force the selected companion celebration image immediately so milesto | DEEN_COMPANION_STREAK←#188, DEEN_COMBO←#188 |
| 200 | style | `deen-v9996-combo-webm-css` | 1.8 | 9996 | core |  |  |
| 201 | script | `deen-v9996-combo-webm-js` | 5.5 | 9996 | core |  | keyFor←#188, pick←#15, fallback←#126, clear←#144, show←#197, DEEN_COMPANION_STREAK←#188 +1 |
| 202 | style | `deen-v9101-single-companion-marker` | 0.0 | 9101 | companion |  |  |
| 203 | style | `deen-v9100-combo-visibility-final-marker` | 0.0 | 9100 | core |  |  |
| 204 | style | `deen-v9999-combo-visibility-marker` | 0.0 | 9999 | core |  |  |
| 205 | style | `deen-v9998-combo-motion-marker` | 0.0 | 9998 | tema |  |  |
| 206 | style | `deen-v9997-combo-canvas-css` | 2.0 | 9997 | core |  |  |
| 207 | script | `deen-v9997-combo-canvas-js` | 9.3 | 9997 | core | Pure/near-black matte -> transparent. | questionKey←#189, pick←#15, clear←#144, show←#197, maybe←#201 |
| 208 | style | `deen-v9101-single-companion-combo-css` | 1.6 | 9101 | companion |  |  |
| 209 | script | `deen-v9101-single-companion-combo-js` | 4.2 | 9101 | companion |  | selectedCompanion←#207, keyFor←#188, clear←#144, show←#197, maybe←#201 |
| 210 | style | `deen-v9102-authoritative-combo-css` | 1.7 | 9102 | core |  |  |
| 211 | script | `deen-v9102-authoritative-combo-js` | 5.1 | 9102 | core | The visible lesson companion is guaranteed to match the user's selection. | selected←#188, preload←#167, clear←#144, show←#197, DEEN_COMPANION_STREAK←#188, DEEN_COMBO←#188 |
| 212 | style | `deen-v9106-combo-tier-marker` | 0.0 | 9106 | core |  |  |
| 213 | style | `deen-v9105-lion-asset-fix-marker` | 0.0 | 9105 | core |  |  |
| 214 | style | `deen-v9104-lion-hires-marker` | 0.0 | 9104 | core |  |  |
| 215 | style | `deen-v9103-direct-combo-css` | 1.8 | 9103 | core | All previous celebration overlays are retired. |  |
| 216 | script | `deen-v9103-direct-combo-js` | 5.5 | 9103 | core | Use visually verified image files. The AVIF variants can render corrupt | keyFor←#188, clear←#144, selectedCompanion←#207, show←#197, __DEEN_COMBO_OWNER_V9102←#211, __DEEN_SINGLE_COMPANION_COMBO_ACTIVE←#209 +1 |
| 217 | script | `deen-v993-production-guard` | 1.1 | 993 | core |  | DEEN_RELEASE_VERSION←#21 |
| 218 | script | `deen-v9988-release-freeze-js` | 1.3 | 9988 | core |  |  |
| 219 | style | `deen-v1013-reference-matching-css` | 11.7 | 1013 | core | Narration becomes the compact reference pill. |  |
| 220 | script | `deen-v1013-reference-matching-js` | 3.4 | 1013 | core |  | currentQuestion←#67, frame←#15, watch←#126, clear←#144, apply←#96, schedule←#15 |
| 221 | style | `deen-v1014-matching-geometry-css` | 6.1 | 1014 | core | Use the free vertical space instead of leaving half the screen empty. |  |
| 222 | script | `deen-v1014-matching-geometry-js` | 0.9 | 1014 | core | Explicitly undo legacy fit residue if it ran before the matching decorator. |  |
| 223 | style | `deen-v1015-v853-reference-css` | 9.3 | 1015 | core | Title: keep the full instruction on one strong line like the reference. |  |
| 224 | script | `deen-v1015-v853-reference-js` | 2.1 | 1015 | core |  | frame←#15, watch←#126, apply←#96, schedule←#15 |
| 225 | style | `deen-v1016-reference-finish-css` | 5.0 | 1016 | core | Replace the eclipse-looking moon with a clean crescent. |  |
| 226 | script | `deen-v1016-reference-finish-js` | 2.2 | 1016 | core | www.w3.org/2000/svg'; | apply←#96 |
| 227 | style | `deen-v1017-authoritative-matching-css` | 16.5 | 1017 | core | Matching is now one component: HUD -> hero -> listen -> board -> footer. No legacy scaling, no v853 rail/status, no layered matching decorat |  |
| 228 | script | `deen-v1017-card-normalizer-js` | 4.9 | 1017 | core |  | apply←#96, schedule←#15 |
| 229 | script | `deen-v1017-authoritative-matching-js` | 1.6 | 1017 | core | v10.2.1: visual CSS remains here, but rendering has one owner: segment-09. | render←#128 |
| 230 | style | `deen-v1035-admin-panel-css` | 0.2 | 1035 | core | DEEN v10.9.13 — legacy admin retired. Authoritative admin lives in segment-34. |  |
| 231 | script | `deen-v1035-admin-panel-js` | 0.6 | 1035 | core |  |  |
| 232 | style | `deen-v1038-fill-authoritative-css` | 4.8 | 1038 | tema | Final owner for native fill-blank presentation. Intentionally sits after v9933/v9934/v9935 so legacy centering cannot win. |  |
| 233 | script | `deen-v1038-fill-authoritative-js` | 1.8 | 1038 | tema |  | apply←#96 |
| 234 | style | `deen-v1039-fill-duo-css` | 5.2 | 1039 | tema | Word bank: content-sized chips, never ABCD/full-width answer cards. |  |
| 235 | style | `deen-v1040-fill-interaction-css` | 4.5 | 1040 | tema | Floating chip used by touch/pointer drag. |  |
| 236 | style | `deen-v1041-fill-feedback-guard-css` | 0.9 | 1041 | ders | Feedback owns the viewport after grading. Native fill controls must disappear completely. |  |
| 237 | style | `deen-v1064-premium-welcome-css` | 10.0 | 1064 | onboarding | Step 0 only. The onboarding state machine and handlers remain authoritative. |  |
| 238 | script | `deen-v1064-premium-welcome-js` | 0.1 | 1064 | onboarding |  |  |
| 239 | style | `deen-v1065-welcome-rebuild-css` | 3.5 | 1065 | onboarding |  |  |
| 240 | script | `deen-v1065-welcome-rebuild-js` | 30.9 | 1065 | onboarding | uTMBcMkW9H1EzDZTmgEXWC1ZSE3yzryHwZYi48wKwTz2jVhdQL3RJseq7GDQ5H06WO1FFSze7o2IEJ0xcBDPhiqhSchQKdb/VQ3QH2traBS1/AmgekVNP9l4Y5ttHDNfOZBybcfDFfJY | apply←#96 |
| 241 | style | `deen-v1066-welcome-final-polish-css` | 7.7 | 1066 | onboarding | Keep the welcome message centered despite the legacy !important dot margins. The brand stays at the top, the CTA stays at the bottom, and sh |  |
| 242 | script | `deen-v1066-welcome-final-polish-js` | 0.5 | 1066 | onboarding |  |  |
| 243 | style | `deen-v1067-auth-logo-fix-css` | 1.7 | 1067 | core |  |  |
| 244 | script | `deen-v1067-auth-logo-fix-js` | 2.4 | 1067 | core | Avoid expensive whole-document observers during app startup. | apply←#96 |
| 245 | style | `deen-v1069-onboarding-animal-hq-css` | 40.9 | 1069 | companion | /bJ/+3//90X/Tf+v/6/+X4Hv3G////a95j/7/vl///lm/xH/u/fP3hf+f////Z7gH//9tv+Af/3pr4hPKP9z4J/kX0j+i/vP+f/73+E+Rn8D+sfGJ65/Z/tb6i/zb8afy/8X/pvWX/2f |  |
| 246 | script | `deen-v1069-onboarding-animal-hq-js` | 0.4 | 1069 | companion |  |  |
| 247 | style | `deen-v1070-animal-cards-individual-css` | 1.1 | 1070 | companion |  |  |
| 248 | script | `deen-v1070-animal-cards-individual-js` | 0.3 | 1070 | companion |  |  |
| 249 | style | `deen-v1042-fill-balance-css` | 2.3 | 1042 | tema | Keep the now-stable fill interaction untouched. This layer only improves vertical rhythm on tall phones/desktops so the question, companion, |  |
| 250 | script | `deen-v1042-fill-balance-js` | 0.9 | 1042 | tema |  |  |
| 251 | style | `deen-v1043-fill-feedback-handoff-css` | 1.6 | 1043 | ders | Once a fill answer is graded, the answer controls are no longer part of the active surface. Feedback + Continue become the only interaction. |  |
| 252 | script | `deen-v1043-fill-feedback-handoff-js` | 2.9 | 1043 | ders | completeQuestion has already opened #feedback before the authoritative question-graded event is dispatched. Apply the existing compact feedb | reset←#179 |
| 253 | script | `deen-v1044-fill-freeze-js` | 4.6 | 1044 | tema | typed fills share the interactive frame class since the design-system pass; what matters there is the input |  |
| 254 | script | `deen-v1045-matching-baseline-js` | 4.0 | 1045 | core |  | inspect←#253, schedule←#15 |
| 255 | script | `deen-v1053-isolated-matching-engine-js` | 12.4 | 1053 | core | v10.5.7: DOM is authoritative for the transient selection. The visual .selected state is demonstrably stable even when the previous JS selec | active←#118, descriptor←#15, ensureState←#29, cards←#124, findCard←#15, paintMatched←#15 +5 |
| 256 | script | `deen-v1054-matching-debug-js` | 3.6 | 1054 | core |  | ensure←#15, paint←#15 |
| 257 | script | `deen-v1059-matching-freeze-js` | 4.0 | 1059 | core |  | q←#256, active←#118, inspect←#253, schedule←#15 |
| 258 | style | `deen-v1060-matching-polish-css` | 3.7 | 1060 | tema | Visual-only layer. Do not modify interaction, state, renderer ownership or observer behavior. |  |
| 259 | style | `deen-v1061-matching-final-polish-css` | 3.1 | 1061 | tema | FINAL MATCHING POLISH CSS only. No renderer/state/input/observer changes. |  |
| 260 | style | `deen-v1062-badge-art-css` | 4.4 | 1062 | seri | Premium achievement artwork. Visual-only badge layer: achievement conditions remain authoritative in badges(). |  |
| 261 | script | `deen-v1062-badge-art-js` | 3.4 | 1062 | seri |  | apply←#96 |
| 262 | style | `deen-v1073-onboarding-inline-atlas-css` | 98.0 | 1073 | onboarding | so/VMg/sX+L5lf0X9WemP3/9w/2m8Yfn79T+wL+df3j/zfe98KUDPpL+v+3PsEe9+Dfq0fAP8P2Af6b59f+jw0fx3/l9gP+l/8b1U/+L//eZ79G/ML4B/6N/pv/1/qvb1///vu9E/98F |  |
| 263 | script | `deen-v1073-onboarding-inline-atlas-js` | 0.5 | 1073 | onboarding |  |  |
| 264 | style | `deen-v1072-onboarding-atlas-loader-css` | 1.1 | 1072 | onboarding |  |  |
| 265 | script | `deen-v1072-onboarding-atlas-loader-js` | 2.1 | 1072 | onboarding |  |  |
| 266 | style | `deen-v1077-profile-avatar-assets-css` | 0.7 | 1077 | companion |  |  |
| 267 | script | `deen-v1077-profile-avatar-assets-js` | 3.0 | 1077 | companion |  | selected←#188, apply←#96, schedule←#15 |
| 268 | style | `deen-v1088-legacy-neon-persist-css` | 5.0 | 1088 | core | Keep the original DEEN neon alive after every path re-render. |  |
| 269 | script | `deen-v1088-legacy-neon-persist-js` | 5.4 | 1088 | core |  | preview←#15 |
| 270 | style | `deen-v1089-multilingual-typography-css` | 4.3 | 1089 | core | fonts.googleapis.com/css2?family=Nunito+Sans:wght@400;500;600;700;800;900&family=Noto+Sans:wght@400;500;600;700;800;900&family=Noto+Sans+Ara |  |
| 271 | script | `deen-v1089-multilingual-typography-js` | 1.4 | 1089 | core |  |  |
| 272 | style | `deen-v1090-readability-guard-css` | 7.6 | 1090 | core | Global floor for genuinely textual small-print. Decorative icons and badges are excluded by selector. |  |
| 273 | script | `deen-v1090-readability-guard-js` | 0.6 | 1090 | core |  |  |
| 274 | style | `deen-v1091-typography-freeze-css` | 2.3 | 1091 | core | Frozen DEEN typography contract. Visual neon/theme rules are intentionally untouched. |  |
| 275 | script | `deen-v1091-typography-freeze-js` | 2.3 | 1091 | core | Only reorder when necessary. Never keep observing <head>; |  |
| 276 | style | `deen-v1092-luxury-neon-home-css` | 20.2 | 1092 | core | DEEN v10.9.5 — Luxury Neon Home V1.3: visibly bold phone typography. |  |
| 277 | style | `deen-v1093-stage-transition-css` | 3.8 | 1093 | ders | Path tap feedback |  |
| 278 | script | `deen-v1093-stage-transition-js` | 2.5 | 1093 | ders |  | cleanup←#15, preview←#15 |
| 279 | style | `deen-v1094-stage-launch-css` | 4.1 | 1094 | ders | Exit the purple stage intro with intent instead of disappearing instantly. |  |
| 280 | script | `deen-v1094-stage-launch-js` | 4.8 | 1094 | ders | Authoritative trigger: Runtime Arbiter emits this immediately before |  |
| 281 | style | `deen-v1099-reward-badge-art-css` | 2.0 | 1099 | seri |  |  |
| 282 | script | `deen-v1099-reward-badge-art-js` | 0.5 | 1099 | seri |  |  |
| 283 | style | `deen-v10910-badge-surface-audit-css` | 1.4 | 10910 | seri |  |  |
| 284 | script | `deen-v10910-badge-surface-audit-js` | 4.1 | 10910 | seri |  | snapshot←#218, audit←#97 |
| 285 | style | `deen-v10913-admin-panel-css` | 3.6 | 10913 | core |  |  |
| 286 | script | `deen-v10913-admin-panel-js` | 23.2 | 10913 | core | Admin action is also a visual QA path: always replay the real reward UI, | clone←#35, persist←#15, audit←#97, snapshot←#218, ensureDialog←#269, render←#128 +2 |
| 287 | style | `deen-v10916-quran-hub-css` | 5.6 | 10916 | kuran |  |  |
| 288 | script | `deen-v10916-quran-hub-js` | 10.4 | 10916 | kuran | Retire user-facing league mechanics while preserving legacy state compatibility. | ensure←#15, current←#71, render←#128, rollWeek←#15, leagueView←#15, profileView←#15 |
| 289 | script | `deen-v10917-quran-data-js` | 12.8 | 10917 | kuran |  | ensure←#15, persist←#15, setGoal←#15, snapshot←#218, DEEN_QURAN←#288 |
| 290 | style | `deen-v10918-quran-dashboard-css` | 6.4 | 10918 | kuran |  |  |
| 291 | script | `deen-v10918-quran-dashboard-js` | 9.7 | 10918 | kuran |  | render←#128, DEEN_QURAN←#288, leagueView←#15 |
| 292 | style | `deen-v10919-quran-library-css` | 3.4 | 10919 | kuran |  |  |
| 293 | script | `deen-v10919-quran-library-js` | 6.0 | 10919 | kuran |  | status←#44, render←#128, DEEN_QURAN←#288 |
| 294 | script | `deen-v10920-quran-content-registry-js` | 12.3 | 10920 | kuran | Pre-create no user-facing text. The six-surah pack starts entirely blocked. | blankAyah←#289, normalizeAyah←#289, register←#64, summary←#122, DEEN_QURAN←#288 |
| 295 | style | `deen-v10921-ikhlas-learning-css` | 3.8 | 10921 | ders |  |  |
| 296 | style | `deen-v91206-verse-translation-css` | 0.8 | 91206 | dil |  |  |
| 297 | script | `deen-v91206-verse-translation-js` | 2.5 | 91206 | dil | i.test(url)?' · <a href="'+escapeHtml(url)+'" target="_blank" rel="noopener noreferrer">'+(lang==='en'?'Source':'Kaynak')+' ↗</a>':''; |  |
| 298 | script | `deen-v10921-ikhlas-learning-js` | 12.7 | 10921 | ders | quran.com/tr/ihlas' | sourceLine←#297, open←#122, model←#291, DEEN_QURAN←#288 |
| 299 | style | `deen-v10922-ikhlas-memorization-css` | 3.7 | 10922 | core |  |  |
| 300 | script | `deen-v10922-ikhlas-memorization-js` | 10.3 | 10922 | core |  | blockedHtml←#298, redraw←#298, open←#122, reveal←#298, model←#291, DEEN_QURAN←#288 |
| 301 | style | `deen-v10923-quran-interactive-practice-css` | 4.9 | 10923 | kuran |  |  |
| 302 | script | `deen-v10923-quran-interactive-practice-js` | 16.9 | 10923 | kuran |  | shuffle←#15, eligible←#67, sourceLine←#297, exerciseHtml←#300, sessionHtml←#300, redraw←#298 +7 |
| 303 | style | `deen-v10924-quran-audio-engine-css` | 1.8 | 10924 | kuran |  |  |
| 304 | script | `deen-v10924-quran-audio-engine-js` | 10.4 | 10924 | kuran |  | stop←#15, play←#15, toggle←#286, audit←#97, DEEN_QURAN←#288 |
| 305 | style | `deen-v10925-quran-srs-css` | 2.8 | 10925 | kuran |  |  |
| 306 | script | `deen-v10925-quran-srs-js` | 13.7 | 10925 | kuran |  | ensureMeta←#105, record←#40, openReview←#116, reveal←#298, grade←#65, inspect←#253 +2 |
| 307 | style | `deen-v10926-quran-daily-verse-css` | 3.2 | 10926 | kuran |  |  |
| 308 | script | `deen-v10926-quran-daily-verse-js` | 8.4 | 10926 | kuran | tr.wikisource.org/wiki/Kur%27an/%C4%B0hl%C3%A2s_Suresi"}, | html←#297, redraw←#298, open←#122, answer←#15, model←#291, DEEN_QURAN←#288 |
| 309 | style | `deen-v10927-quran-word-by-word-css` | 3.9 | 10927 | kuran |  |  |
| 310 | script | `deen-v10927-quran-word-by-word-js` | 10.7 | 10927 | kuran | corpus.quran.com/wordbyword.jsp?chapter=112&verse=1' | selected←#188, choose←#35, html←#297, redraw←#298, open←#122, model←#291 +3 |
| 311 | style | `deen-v10928-quran-goals-progress-css` | 2.3 | 10928 | kuran |  |  |
| 312 | script | `deen-v10928-quran-goals-progress-js` | 8.1 | 10928 | kuran |  | activity←#122, active←#118, due←#116, week←#15, model←#291, html←#297 +4 |
| 313 | script | `deen-v10929-quran-six-surah-js` | 36.4 | 10929 | kuran | quran.com/tr/fatiha/1-7',wiki:"https://tr.wikisource.org/wiki/Kur%27an/F%C3%A2tiha_Suresi", | redraw←#298, chip←#177 |
| 314 | style | `deen-v10930-quran-final-qa-css` | 1.7 | 10930 | kuran | Final Quran mobile/sheet guard. |  |
| 315 | script | `deen-v10930-quran-final-qa-js` | 4.1 | 10930 | kuran |  | audit←#97, stopAudio←#83 |
| 316 | style | `deen-v10931-quran-mobile-polish-css` | 3.6 | 10931 | kuran |  |  |
| 317 | script | `deen-v10931-quran-device-audit-js` | 4.0 | 10931 | kuran |  | visible←#254, audit←#97, schedule←#15 |
| 318 | style | `deen-v10932-quran-expert-review-css` | 2.1 | 10932 | kuran |  |  |
| 319 | script | `deen-v10932-quran-expert-review-js` | 12.5 | 10932 | kuran |  | store←#116, row←#122, audioReady←#87, apply←#96, counts←#40, statusText←#304 +8 |
| 320 | style | `deen-v10933-quran-audio-provider-css` | 0.2 | 10933 | kuran |  |  |
| 321 | script | `deen-v10933-quran-audio-provider-js` | 2.9 | 10933 | kuran | .test(String(x.audio_url//''))&&x.verification_status==='production_ready'&&x.rights_status==='cleared'&&x.source?.provider&&x.source?.licen | configure←#130, status←#44 |
| 322 | style | `deen-v10934-quran-mascot-ux-css` | 0.7 | 10934 | companion |  |  |
| 323 | script | `deen-v10934-quran-mascot-ux-js` | 1.9 | 10934 | companion |  | selected←#188, html←#297, decorate←#67 |
| 324 | style | `deen-v10935-juz-amma-css` | 0.5 | 10935 | core |  |  |
| 325 | script | `deen-v10935-juz-amma-js` | 2.5 | 10935 | core | tanzil.net/docs/Text_License'},translationSource:{provider:'Vikikaynak',edition:'Muhammed Hamdi Yazır, 1938',url:"https://tr.wikisource.org/ | status←#44, html←#297, open←#122, audit←#97 |
| 326 | style | `deen-v10936-quran-word-intel-css` | 0.4 | 10936 | kuran |  |  |
| 327 | script | `deen-v10936-quran-word-intel-js` | 2.3 | 10936 | kuran |  | toggle←#286, html←#297, redraw←#298, open←#122, model←#291 |
| 328 | style | `deen-v10937-quran-mem-v2-css` | 0.9 | 10937 | kuran |  |  |
| 329 | script | `deen-v10937-quran-mem-v2-js` | 4.3 | 10937 | kuran |  | learned←#300, redraw←#298, reveal←#298, grade←#65 |
| 330 | style | `deen-v10938-quran-personal-plan-css` | 0.7 | 10938 | kuran |  |  |
| 331 | script | `deen-v10938-quran-personal-plan-js` | 3.2 | 10938 | kuran |  | plan←#42, start←#85, html←#297, redraw←#298, open←#122 |
| 332 | style | `deen-v10939-quran-daily-center-css` | 0.0 | 10939 | kuran |  |  |
| 333 | script | `deen-v10939-quran-daily-center-js` | 0.7 | 10939 | kuran |  | remove←#107, inject←#312, refresh←#120, html←#297 |
| 334 | style | `deen-v10940-quran-analytics-css` | 0.2 | 10940 | kuran |  |  |
| 335 | script | `deen-v10940-quran-analytics-js` | 4.0 | 10940 | kuran | .test(a.endpoint))return{sent:false,reason:'endpoint_not_configured'};const payload={schema:1,period:summary(30),generatedAt:new Date().toIS | summary←#122, configure←#130, wrap←#312, audit←#97 |
| 336 | style | `deen-v10941-quran-phase2-hub-css` | 0.7 | 10941 | kuran |  |  |
| 337 | script | `deen-v10941-quran-phase2-hub-js` | 2.6 | 10941 | kuran | .../quran-audio" value="'+(s.endpoint//'')+'"><button class="deen-admin-btn" style="width:100%;margin-top:7px" data-qaudio-save="1">ENDPOINT | injectDashboard←#302, injectAdmin←#335 |
| 338 | style | `deen-v91202-app-language-css` | 0.7 | 91202 | dil |  |  |
| 339 | script | `deen-v91202-app-language-js` | 3.1 | 91202 | dil | The tab order and overall layout must never mirror when only locale text changes. | get←#297, apply←#96, hydrate←#261 |
| 340 | style | `deen-v91207-language-first-css` | 2.1 | 91207 | dil |  |  |
| 341 | script | `deen-v91207-language-first-js` | 6.1 | 91207 | dil | URL-only preview never clears the user's completed onboarding or progress. | choose←#35, complete←#302, render←#128, onboarding←#15 |
| 342 | script | `deen-v91203-pickthall-english-js` | 7.2 | 91203 | dil | www.gutenberg.org/ebooks/16955',rights_reference:'https://commons.wikimedia.org/wiki/File:The_Meaning_of_the_Glorious_Koran_(1930).pdf', |  |
| 343 | style | `deen-v91210-arabic-css` | 1.3 | 91210 | kuran | Localization must not change grid/flex source order. Arabic text uses bidi isolation instead. |  |
| 344 | script | `deen-v91210-arabic-js` | 133.8 | 91210 | kuran | v9.12.20: text-only Arabic localization of review, streak, mission and analytics counters. | register←#64, schedule←#15, pending←#116 |
| 345 | style | `deen-v10942-quran-journey-v2-css` | 17.1 | 10942 | kuran | v10.9.75 · readable, thumb-friendly per-surah tests |  |
| 346 | script | `deen-v10942-quran-journey-v2-js` | 51.5 | 10942 | kuran | Keep original source text in nodes: the central DOM localizer handles Arabic and can restore Turkish. | ayahs←#312, selectedCompanion←#207, journeyHtml←#44, open←#122, startStage←#15, choose←#35 +3 |
| 347 | style | `deen-v10943-quran-audio-clickfix-css` | 0.3 | 10943 | kuran |  |  |
| 348 | script | `deen-v10943-quran-audio-clickfix-js` | 5.2 | 10943 | kuran |  | schedule←#15 |
| 349 | style | `deen-v10944-quran-chapter-audio-css` | 0.8 | 10944 | kuran |  |  |
| 350 | script | `deen-v10944-quran-chapter-audio-js` | 5.2 | 10944 | kuran | commons.wikimedia.org/wiki/File:Chapter_1,_Al-Fatiha_(Murattal)_-_Recitation_of_the_Holy_Qur%27an.mp3' | play←#15, pause←#304, stop←#15, toggle←#286, cardHtml←#298, inject←#312 +2 |
| 351 | style | `deen-v10962-quran-universal-audio-css` | 1.6 | 10962 | kuran |  |  |
| 352 | script | `deen-v10962-quran-universal-audio-js` | 23.8 | 10962 | kuran | Learning-card auto-stop must not interrupt the question audio. | q←#256, cfg←#321, ensurePlayer←#350, play←#15, pause←#304, toggle←#286 +5 |
| 353 | style | `deen-v10963-quran-question-arena-css` | 4.4 | 10963 | kuran |  |  |
| 354 | script | `deen-v10963-quran-question-arena-js` | 14.7 | 10963 | kuran | never studied: not weak yet | row←#122, pick←#15, words←#300, titleFor←#142, redraw←#298, resetQuestion←#15 +5 |
| 355 | style | `deen-v10964-quran-challenge-css` | 3.2 | 10964 | kuran |  |  |
| 356 | script | `deen-v10964-quran-challenge-js` | 10.6 | 10964 | kuran |  | persist←#15, store←#116, record←#40, decorate←#67, start←#85, resultHtml←#346 +4 |
| 357 | style | `deen-v10965-quran-rewards-css` | 1.7 | 10965 | kuran |  |  |
| 358 | script | `deen-v10965-quran-rewards-js` | 7.5 | 10965 | kuran |  | persist←#15, root←#335, rec←#44, refresh←#120, evaluate←#44, openWeak←#329 +1 |
| 359 | style | `deen-v10966-quran-hub-ia-css` | 3.6 | 10966 | kuran |  |  |
| 360 | script | `deen-v10966-quran-hub-ia-js` | 9.5 | 10966 | kuran | One clear entry to the five-question Ayet Testi. Existing Soru Arenası stays intact. | current←#71, safe←#38, stats←#346, nav←#288, schedule←#15, leagueView←#15 |
| 361 | style | `deen-v10973-quran-mobile-integration-css` | 5.5 | 10973 | kuran | Mobile-only shell integration. Desktop phone preview remains unchanged. |  |
| 362 | script | `deen-v10973-quran-mobile-integration-js` | 0.5 | 10973 | kuran |  |  |
| 363 | style | `deen-v10974-quran-ayet-test-css` | 1.0 | 10974 | kuran | The Oyna shortcut opens the actual selected-surah journey; no duplicate test panel. |  |
| 364 | script | `deen-v10974-quran-ayet-test-js` | 1.1 | 10974 | kuran |  | current←#71, open←#122, start←#85 |
| 365 | style | `deen-v91223-arabic-fullbank-css` | 1.4 | 91223 | kuran | Preserve spatial layout of lesson cards; change only text direction. |  |
| 366 | script | `deen-v91223-arabic-fullbank-js` | 145.4 | 91223 | kuran | Diagnostic only: never substitutes Turkish text for an untranslated question. | preload←#167, completeQuestion←#15 |
| 367 | style | `deen-arabic-generated-content` | 1.4 |  | kuran |  |  |
| 368 | script | `deen-leak-audit-2026-10-ar` | 108.8 |  | core | 2026-10 Turkish-leak audit (generated by scripts/build-leak-audit-i18n.mjs). Reviewed Arabic copy wins. |  |

/* deen-v10931-quran-device-audit-js: retired in Mimari 3. adım (guard ölçümü). A layout audit of the Quran screens:
   on every added or removed node under #v5Sheet/body (plus clicks, navigation and resize) it measured sheets, Arabic
   text and buttons with getBoundingClientRect/getComputedStyle and stored the result in
   window.__deenLastQuranDeviceAudit and html[data-deen-quran-device-qa]. Nothing read either (no block, style, asset,
   test or workflow; DEEN_QURAN_DEVICE_QA had no callers). scripts/measure-guards.cjs: its observer ran ~1500 times in
   the tr/en/ar flows, each time scheduling forced layouts, and never changed what the user sees. */

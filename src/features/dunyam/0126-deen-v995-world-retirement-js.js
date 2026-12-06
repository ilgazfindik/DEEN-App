/* deen-v995-world-retirement-js: retired in Mimari 3. adım (guard ölçümü). It kept the old "Dünyam" world screen out of
   the app: removed its overlays (#v760Overlay, #v812Wardrobe, #v820 and #v821 panels ...) and its bottom-nav tab, redirected
   navigate('worldScreen') to learnScreen, and watched the bottom nav (MutationObserver) to do it again. None of that
   exists any more: no #worldScreen element in the page, no worldScreen tab, no code that creates those overlays or
   calls navigate('worldScreen') (searched src/, assets/, index.html). scripts/measure-guards.cjs: over the tr/en/ar
   flows its observer and its after-navigation pass never changed the DOM. The loader still sets
   __DEEN_WORLD_RETIRED_RUNTIME__ and __DEEN_LEGACY_AVATAR_RETIRED__ before the page runs. */

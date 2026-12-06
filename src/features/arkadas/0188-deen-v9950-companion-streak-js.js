/* deen-v9950-companion-streak-js: retired in Faz 3. The combo is drawn only by deen-v9103-direct-combo-js (#216), whose flags made every
   function here return at once; measured over 115 tests, nothing here showed a combo. What remained ran at load or on
   each question: an unused image preload and clean-up of overlays nothing creates any more. The tag stays because
   validateRelease in index.html expects this id. */
// Kept: the one call with an effect outside the combo (re-applies the legacy-guide clean-up of #185 once at load).
try{window.DEEN_NO_HUMAN_GUIDE?.apply?.()}catch(_){}

/* deen-v871-u01-final-qa-runtime: retired in Faz 4. This U01 quality audit (DEEN_U01_FINAL_QA) ran five times at
   start-up, comparing every question's text with every other. Nothing read its result (no block, style or test); it
   only set a data attribute and fired an event nobody listened to. Measured on main with this and the coverage audit
   (#87) off: the start-up veil lifts ~2.4 s sooner and the first 6 s use ~2.5 s less CPU. Callers use optional
   chaining (window.DEEN_U01_FINAL_QA?.run?.()), so they now do nothing. */

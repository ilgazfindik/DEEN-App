/* deen-v863-coverage-runtime: retired in Faz 4. This question coverage audit (DEEN_QUESTION_COVERAGE) scanned the whole
   bank five times at start-up and again from twelve other blocks. Nothing read its result (no block, style or test); it
   only set a data attribute and fired an event nobody listened to. Callers use optional chaining
   (window.DEEN_QUESTION_COVERAGE?.scan?.()), so they now do nothing. See #95 for the start-up measurement. */

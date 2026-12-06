
(()=>{
 if(window.__deenV9927CompanionStage)return;
 window.__deenV9927CompanionStage=true;
 const VERSION='9.9.27-COMPANION-STAGE';
 const frame=()=>document.querySelector('#lesson .question-frame');
 const qNow=()=>session?.questions?.[session?.index]||null;

 function apply(){
   const f=frame(),q=qNow();
   if(!f||String(q?.activity_type||'')!=='fill_blank')return;
   f.classList.add('deen-premium-fill');

   /* Let the stability layer own the mascot DOM; this patch only owns presentation. */
   if(!window.__DEEN_COMPANION_ASSET_MODE){try{window.DEEN_MASCOT_STABILITY?.apply?.()}catch(_){}}

   f.querySelectorAll('.v960-narration-bar,.v960-narration-note,.audio-panel,.v5-source,details.v5-source,.source,[class*="source-note"]').forEach(el=>el.remove());
   try{window.DEEN_MOBILE_LESSON?.fit?.()}catch(_){}
 }

 document.addEventListener('deen:question-rendered',event=>{
  if(!window.DEEN_RUNTIME_SCHEDULE?.question?.('v9927',event?.detail,apply,{"raf":true,"delays":[80,220,520]}))apply();
 });

 window.DEEN_COMPANION_STAGE={
   version:VERSION,
   apply,
   snapshot:()=>({
     active:!!frame()?.classList.contains('deen-premium-fill'),
     mascot:!!frame()?.querySelector('.v9926-mascot'),
     bubble:!!frame()?.querySelector('.deen-character-question-bubble')
   })
 };
 setTimeout(apply,750);
})();

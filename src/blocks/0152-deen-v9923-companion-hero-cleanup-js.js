
(()=>{
 if(window.__deenV9923CompanionHeroCleanup)return;window.__deenV9923CompanionHeroCleanup=true;
 const VERSION='9.9.23-COMPANION-HERO-CLEANUP';
 const frame=()=>document.querySelector('#lesson .question-frame');
 const qNow=()=>session?.questions?.[session?.index]||null;

 function apply(){
   const f=frame(),q=qNow();
   if(!f||String(q?.activity_type||'')!=='fill_blank')return;
   f.classList.add('deen-premium-fill');

   /* Remove legacy narration UI and any surviving lesson chrome. */
   f.querySelectorAll('.v960-narration-bar,.v950-age-badge,.v710-type-pill,.audio-panel,#v624LessonEnergy,.v624-lesson-energy').forEach(el=>el.remove());

   const avatar=f.querySelector('.deen-character-question-avatar');
   if(avatar && !window.__DEEN_COMPANION_ASSET_MODE && !avatar.classList.contains('deen-companion-runtime-ready')){
     avatar.classList.add('v998-companion-hero');
     const id=String(state?.profile?.companion||avatar.dataset.animal||'owl').toLowerCase();
     avatar.dataset.animal=['lion','wolf','owl','turtle','eagle','cat'].includes(id)?id:'owl';
     avatar.textContent='';
   }

   /* Keep narration only as the small speaker inside the bubble. */
   const bubble=f.querySelector('.deen-character-question-bubble');
   if(bubble){
     let b=bubble.querySelector('.deen-character-question-audio');
     if(typeof window.DEEN_NARRATION?.speakQuestion==='function'){
       if(!b){
         b=document.createElement('button');
         b.type='button';
         b.className='deen-character-question-audio';
         b.textContent='🔊';
         bubble.appendChild(b);
       }
       b.setAttribute('aria-label',window.DEEN_ARABIC_UI?.active?.()?'استمع إلى السؤال':'Soruyu dinle');
       b.title=window.DEEN_ARABIC_UI?.active?.()?'استمع إلى السؤال':'Soruyu dinle';
       b.onclick=e=>{
         e.preventDefault();e.stopPropagation();
         try{window.DEEN_NARRATION.stop?.('bubble-replay')}catch(_){}
         try{window.DEEN_NARRATION.speakQuestion()}catch(_){}
       };
     }else b?.remove();
   }

   f.querySelectorAll('.v5-source').forEach(el=>el.hidden=true);
   try{window.DEEN_MOBILE_LESSON?.fit?.()}catch(_){}
 }

 document.addEventListener('deen:question-rendered',event=>{
  if(!window.DEEN_RUNTIME_SCHEDULE?.question?.('v9923',event?.detail,apply,{"raf":true,"delays":[50,160,320]}))apply();
 });
 document.addEventListener('deen:question-graded',event=>{
  if(!window.DEEN_RUNTIME_SCHEDULE?.question?.('v9923',event?.detail,apply,{"raf":false,"delays":[0]}))apply();
 });

 window.DEEN_COMPANION_HERO_CLEANUP={
   version:VERSION,
   apply,
   snapshot:()=>({
     active:!!frame()?.classList.contains('deen-premium-fill'),
     companion:frame()?.querySelector('.deen-character-question-avatar')?.dataset?.animal||null,
     sourceVisible:!!frame()?.querySelector('.v5-source:not([hidden])'),
     narrationRow:!!frame()?.querySelector('.v960-narration-bar'),
     bubbleAudio:!!frame()?.querySelector('.deen-character-question-audio')
   })
 };
 setTimeout(apply,700);
})();

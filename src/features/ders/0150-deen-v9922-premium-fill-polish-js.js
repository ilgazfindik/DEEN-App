
(()=>{
 if(window.__deenV9922PremiumFillPolish)return;window.__deenV9922PremiumFillPolish=true;
 const VERSION='9.9.22-PREMIUM-FILL-POLISH';
 const qNow=()=>session?.questions?.[session?.index]||null;
 const frame=()=>document.querySelector('#lesson .question-frame');

 function ensureBubbleAudio(f){
   const bubble=f.querySelector('.deen-character-question-bubble');
   if(!bubble)return;
   let b=bubble.querySelector('.deen-character-question-audio');
   const canNarrate=typeof window.DEEN_NARRATION?.speakQuestion==='function';
   if(!canNarrate){
     if(b)b.remove();
     return;
   }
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
     e.preventDefault();
     e.stopPropagation();
     try{window.DEEN_NARRATION.stop?.('bubble-replay')}catch(_){}
     try{window.DEEN_NARRATION.speakQuestion()}catch(_){}
   };
 }

 function polish(){
   const q=qNow(),f=frame();
   if(!f||String(q?.activity_type||'')!=='fill_blank')return;
   f.classList.add('deen-premium-fill');

   f.querySelectorAll('.v950-age-badge,.v710-type-pill,.audio-panel,#v624LessonEnergy,.v624-lesson-energy').forEach(el=>el.remove());

   const narration=f.querySelector('.v960-narration-bar');
   if(narration)narration.hidden=true;

   const avatar=f.querySelector('.deen-character-question-avatar');
   if(avatar && !window.__DEEN_COMPANION_ASSET_MODE && !avatar.classList.contains('deen-companion-runtime-ready')){
     avatar.classList.add('v998-companion-hero');
     const id=String(state?.profile?.companion||avatar.dataset.animal||'owl').toLowerCase();
     avatar.dataset.animal=['lion','wolf','owl','turtle','eagle','cat'].includes(id)?id:'owl';
     avatar.textContent='';
   }

   const text=f.querySelector('.deen-character-question-text');
   if(text && !f.classList.contains('v1039-fill-duo')){
     text.textContent=String(q?.question_tr||q?.prompt_tr||q?.question||'')
       .replace(/^\s*Boşluğu\s+tamamla\s*:\s*/i,'')
       .trim();
   }

   const bank=f.querySelector('.v710-word-bank');
   bank?.querySelectorAll('.v710-word-chip').forEach(btn=>btn.removeAttribute('style'));

   ensureBubbleAudio(f);
   try{window.DEEN_MOBILE_LESSON?.fit?.()}catch(_){}
 }

 document.addEventListener('deen:question-rendered',event=>{
  if(!window.DEEN_RUNTIME_SCHEDULE?.question?.('v9922',event?.detail,polish,{"raf":true,"delays":[50,180,360]}))polish();
 });
 document.addEventListener('deen:question-graded',event=>{
  if(!window.DEEN_RUNTIME_SCHEDULE?.question?.('v9922',event?.detail,polish,{"raf":false,"delays":[0,160]}))polish();
 });

 window.DEEN_PREMIUM_FILL_POLISH={
   version:VERSION,
   apply:polish,
   snapshot:()=>({
     active:!!frame()?.classList.contains('deen-premium-fill'),
     narrationRowVisible:!!frame()?.querySelector('.v960-narration-bar:not([hidden])'),
     bubbleAudio:!!frame()?.querySelector('.deen-character-question-audio'),
     answers:frame()?.querySelectorAll('.v710-word-chip').length||0,
     animal:frame()?.querySelector('.deen-character-question-avatar')?.dataset?.animal||null
   })
 };
 setTimeout(polish,700);
})();


(()=>{
 if(window.__deenV9941BooleanRepair)return;
 window.__deenV9941BooleanRepair=true;

 const VERSION='9.9.41-BOOLEAN-SCREEN-REPAIR';
 const qNow=()=>session?.questions?.[session?.index]||null;
 const frame=()=>document.querySelector('#lesson .question-frame');

 function isBoolean(q){
   return String(q?.activity_type||q?.question_type||q?.type||'').toLowerCase()==='true_false';
 }

 function mountBubbleAudio(f){
   const bubble=f.querySelector('.deen-character-question-bubble');
   if(!bubble||bubble.querySelector('.deen-boolean-narration'))return;
   const button=document.createElement('button');
   button.type='button';
   button.className='deen-character-question-audio deen-boolean-narration';
   button.textContent='🔊';
   button.setAttribute('aria-label',window.DEEN_ARABIC_UI?.active?.()?'استمع إلى السؤال':'Soruyu dinle');
   button.title=window.DEEN_ARABIC_UI?.active?.()?'استمع إلى السؤال':'Soruyu dinle';
   button.onclick=e=>{
     e.preventDefault();
     e.stopPropagation();
     try{window.DEEN_NARRATION?.speakQuestion?.()}catch(_){}
   };
   bubble.appendChild(button);
 }

 function apply(){
   const f=frame(),q=qNow();
   if(!f)return;

   if(!isBoolean(q)){
     f.classList.remove('deen-premium-boolean');
     return;
   }

   f.classList.add('deen-premium-boolean');

   /* Remove legacy age/type/narration chrome after old renderers re-inject it. */
   [
     '.v950-age-badge','.v710-type-pill','.question-type-pill','.lesson-age-pill',
     '.v960-narration-bar','.v960-narration-note','.audio-panel'
   ].forEach(sel=>f.querySelectorAll(sel).forEach(el=>el.style.setProperty('display','none','important')));

   mountBubbleAudio(f);

   const action=f.querySelector('.template-action');
   if(action && /kararını\s+kilitle/i.test(action.textContent||'')) action.textContent='Kontrol Et';

   try{window.DEEN_COMPANION_ASSETS?.renderLesson?.('lesson_idle')}catch(_){}
   try{window.DEEN_COMPANION_LOCK?.apply?.()}catch(_){}
   try{window.DEEN_MOBILE_LESSON?.fit?.()}catch(_){}
 }

 document.addEventListener('deen:question-rendered',event=>{
  if(!window.DEEN_RUNTIME_SCHEDULE?.question?.('v9941',event?.detail,apply,{"raf":true,"delays":[70,180,420,850]}))apply();
 });
 document.addEventListener('deen:question-graded',event=>{
  if(!window.DEEN_RUNTIME_SCHEDULE?.question?.('v9941',event?.detail,apply,{"raf":false,"delays":[90]}))apply();
 });

 window.DEEN_BOOLEAN_SCREEN_REPAIR={
   version:VERSION,
   apply,
   snapshot:()=>({
     active:!!frame()?.classList.contains('deen-premium-boolean'),
     type:qNow()?.activity_type||null,
     animal:frame()?.querySelector('.deen-character-question-avatar')?.dataset?.animal||null,
     image:!!frame()?.querySelector('.deen-companion-runtime-img'),
     legacyNarration:!!frame()?.querySelector('.v960-narration-bar:not([style*="display: none"])')
   })
 };

 [250,650,1200].forEach(ms=>setTimeout(apply,ms));
})();

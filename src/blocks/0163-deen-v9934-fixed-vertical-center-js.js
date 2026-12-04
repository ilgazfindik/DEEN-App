
(()=>{
 if(window.__deenV9934FixedVerticalCenter)return;
 window.__deenV9934FixedVerticalCenter=true;

 const VERSION='9.9.34-FIXED-VERTICAL-CENTER';
 const frame=()=>document.querySelector('#lesson .question-frame');
 const qNow=()=>session?.questions?.[session?.index]||null;

 function apply(){
   const f=frame(),q=qNow();
   if(!f||String(q?.activity_type||'')!=='fill_blank')return;

   /* Neutralize old centering state. */
   f.classList.remove('v9932-screen-centered','v9933-screen-centered');
   f.style.removeProperty('--v9932-center-shift');
   f.style.removeProperty('--v9933-center-shift');
   f.classList.add('deen-premium-fill','v9934-fixed-center');

   const row=f.querySelector('.deen-character-question-row');
   const area=f.querySelector('#answerArea');
   const bank=f.querySelector('.v710-word-bank');
   const cta=f.querySelector('.v710-word-bank + .template-action,.v710-word-bank + .btn');

   [row,area,bank,cta].forEach(el=>{
     if(!el)return;
     el.style.removeProperty('transform');
     el.style.removeProperty('top');
   });

   try{window.DEEN_MOBILE_LESSON?.fit?.()}catch(_){}
 }

 document.addEventListener('deen:question-rendered',event=>{
  if(!window.DEEN_RUNTIME_SCHEDULE?.question?.('v9934',event?.detail,apply,{"raf":true,"delays":[80,220,520,900]}))apply();
 });
 document.addEventListener('deen:question-graded',event=>{
  if(!window.DEEN_RUNTIME_SCHEDULE?.question?.('v9934',event?.detail,apply,{"raf":false,"delays":[80,260]}))apply();
 });

 window.DEEN_FIXED_VERTICAL_CENTER={
   version:VERSION,
   apply,
   snapshot:()=>({
     active:!!frame()?.classList.contains('v9934-fixed-center'),
     marginTop:frame()?.querySelector('.deen-character-question-row')
       ? getComputedStyle(frame().querySelector('.deen-character-question-row')).marginTop
       : null
   })
 };

 setTimeout(apply,800);
})();

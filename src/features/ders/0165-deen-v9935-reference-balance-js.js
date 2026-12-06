
(()=>{
 if(window.__deenV9935ReferenceBalance)return;
 window.__deenV9935ReferenceBalance=true;

 const VERSION='9.9.35-REFERENCE-BALANCE';
 const frame=()=>document.querySelector('#lesson .question-frame');
 const qNow=()=>session?.questions?.[session?.index]||null;

 function apply(){
   const f=frame(),q=qNow();
   if(!f||String(q?.activity_type||'')!=='fill_blank')return;
   f.classList.add('deen-premium-fill','v9935-reference-balanced');

   let ambient=f.querySelector('.v9935-ambient');
   if(!ambient){
     ambient=document.createElement('div');
     ambient.className='v9935-ambient';
     ambient.setAttribute('aria-hidden','true');
     f.prepend(ambient);
   }

   try{window.DEEN_MOBILE_LESSON?.fit?.()}catch(_){}
 }

 document.addEventListener('deen:question-rendered',event=>{
  if(!window.DEEN_RUNTIME_SCHEDULE?.question?.('v9935',event?.detail,apply,{"raf":true,"delays":[80,220,520]}))apply();
 });
 document.addEventListener('deen:question-graded',event=>{
  if(!window.DEEN_RUNTIME_SCHEDULE?.question?.('v9935',event?.detail,apply,{"raf":false,"delays":[80]}))apply();
 });

 window.DEEN_REFERENCE_BALANCE={
   version:VERSION,
   apply,
   snapshot:()=>({
     active:!!frame()?.classList.contains('v9935-reference-balanced'),
     ambient:!!frame()?.querySelector('.v9935-ambient')
   })
 };
 setTimeout(apply,800);
})();

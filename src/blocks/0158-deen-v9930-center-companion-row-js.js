
(()=>{
 if(window.__deenV9930CenterCompanionRow)return;
 window.__deenV9930CenterCompanionRow=true;
 const VERSION='9.9.30-CENTER-COMPANION-ROW';
 const frame=()=>document.querySelector('#lesson .question-frame');
 const qNow=()=>session?.questions?.[session?.index]||null;

 function apply(){
   const f=frame(),q=qNow();
   if(!f||String(q?.activity_type||'')!=='fill_blank')return;
   f.classList.add('deen-premium-fill');

   const row=f.querySelector('.deen-character-question-row');
   if(row){
     row.style.marginLeft='auto';
     row.style.marginRight='auto';
   }

   const bank=f.querySelector('.v710-word-bank');
   if(bank){
     bank.style.marginLeft='auto';
     bank.style.marginRight='auto';
   }

   const cta=bank?.nextElementSibling;
   if(cta?.classList?.contains('template-action')){
     cta.style.marginLeft='auto';
     cta.style.marginRight='auto';
   }

   try{window.DEEN_MOBILE_LESSON?.fit?.()}catch(_){}
 }

 document.addEventListener('deen:question-rendered',event=>{
  if(!window.DEEN_RUNTIME_SCHEDULE?.question?.('v9930',event?.detail,apply,{"raf":true,"delays":[70,180,420,760]}))apply();
 });

 window.DEEN_CENTER_COMPANION_ROW={
   version:VERSION,
   apply,
   snapshot:()=>({
     active:!!frame()?.classList.contains('deen-premium-fill'),
     rowWidth:frame()?.querySelector('.deen-character-question-row')?.getBoundingClientRect?.().width||0,
     bankWidth:frame()?.querySelector('.v710-word-bank')?.getBoundingClientRect?.().width||0
   })
 };
 setTimeout(apply,800);
})();

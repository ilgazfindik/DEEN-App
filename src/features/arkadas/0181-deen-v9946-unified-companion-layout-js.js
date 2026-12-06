
(()=>{
 if(window.__deenV9946UnifiedCompanionLayout)return;
 window.__deenV9946UnifiedCompanionLayout=true;

 const VERSION='9.9.56-UNIFIED-COMPANION-EVENT-LAYOUT';
 let applyCount=0;

 function dirty(source){
   try{document.dispatchEvent(new CustomEvent('deen:layout-dirty',{detail:{source}}))}catch(_){}
 }

 function classify(){
   const row=document.querySelector('#lesson .deen-character-question-row.deen-companion-runtime-row');
   const text=row?.querySelector('.deen-character-question-text');
   const avatar=row?.querySelector('.deen-character-question-avatar.deen-companion-runtime-ready');
   if(!row||!text||!avatar)return false;

   const animal=avatar.dataset.animal||row.dataset.companionAnimal||'';
   if(animal)row.dataset.companionAnimal=animal;

   const raw=(text.textContent||'').replace(/\s+/g,' ').trim();
   const len=raw.length;
   const before=row.className;

   row.classList.remove('deen-question-long','deen-question-very-long','deen-question-ultra-long');

   /*
     Length-only classification is deterministic. The old ResizeObserver used
     measured line count, then changed font/width, which could retrigger itself.
   */
   if(len>=112){
     row.classList.add('deen-question-ultra-long');
   }else if(len>=82){
     row.classList.add('deen-question-very-long');
   }else if(len>=55){
     row.classList.add('deen-question-long');
   }

   row.dataset.deenUnifiedCompanion='9956';
   row.dataset.deenPromptLength=String(len);
   delete row.dataset.deenPromptLines;
   applyCount++;

   if(before!==row.className)dirty('companion-classify');
   return true;
 }

 function apply(){return classify()}

 document.addEventListener('deen:question-rendered',()=>requestAnimationFrame(apply));
 document.addEventListener('deen:companion-rendered',()=>requestAnimationFrame(apply));
 window.addEventListener('resize',()=>requestAnimationFrame(apply),{passive:true});

 window.DEEN_UNIFIED_COMPANION_LAYOUT={
   version:VERSION,
   apply,
   snapshot:()=>({
     animal:document.querySelector('#lesson .deen-character-question-avatar')?.dataset?.animal||null,
     promptLength:document.querySelector('#lesson .deen-character-question-row')?.dataset?.deenPromptLength||null,
     long:document.querySelector('#lesson .deen-character-question-row')?.classList.contains('deen-question-long')||false,
     veryLong:document.querySelector('#lesson .deen-character-question-row')?.classList.contains('deen-question-very-long')||false,
     ultraLong:document.querySelector('#lesson .deen-character-question-row')?.classList.contains('deen-question-ultra-long')||false,
     applyCount,
     resizeObserver:false
   })
 };
})();

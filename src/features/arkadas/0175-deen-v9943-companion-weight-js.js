
(()=>{
 if(window.__deenV9943CompanionWeight)return;
 window.__deenV9943CompanionWeight=true;
 const VERSION='9.9.43-COMPANION-WEIGHT';

 function apply(){
   const row=document.querySelector('#lesson .deen-character-question-row.deen-companion-runtime-row');
   const avatar=row?.querySelector('.deen-character-question-avatar.deen-companion-runtime-ready');
   if(!row||!avatar)return false;
   const animal=avatar.dataset.animal||row.dataset.companionAnimal||'';
   if(animal)row.dataset.companionAnimal=animal;
   row.dataset.deenCompanionWeight='9943';
   try{window.DEEN_MOBILE_LESSON?.fit?.()}catch(_){}
   return true;
 }

 window.DEEN_COMPANION_WEIGHT={
   version:VERSION,
   apply,
   snapshot:()=>({
     animal:document.querySelector('#lesson .deen-character-question-avatar')?.dataset?.animal||null,
     tuned:document.querySelector('#lesson .deen-character-question-row')?.dataset?.deenCompanionWeight||null
   })
 };

 [120,350,700,1200].forEach(ms=>setTimeout(apply,ms));
 window.addEventListener('resize',()=>setTimeout(apply,80),{passive:true});
})();

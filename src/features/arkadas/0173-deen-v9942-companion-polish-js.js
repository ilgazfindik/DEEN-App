
(()=>{
 if(window.__deenV9942CompanionPolish)return;
 window.__deenV9942CompanionPolish=true;

 const VERSION='9.9.42-COMPANION-POLISH';

 function apply(){
   const row=document.querySelector('#lesson .deen-character-question-row.deen-companion-runtime-row');
   const avatar=row?.querySelector('.deen-character-question-avatar.deen-companion-runtime-ready');
   if(!row||!avatar)return false;
   const animal=avatar.dataset.animal||row.dataset.companionAnimal||'';
   if(animal)row.dataset.companionAnimal=animal;
   row.dataset.deenCompanionPolish='9942';
   try{window.DEEN_MOBILE_LESSON?.fit?.()}catch(_){}
   return true;
 }

 window.DEEN_COMPANION_POLISH={
   version:VERSION,
   apply,
   snapshot:()=>({
     animal:document.querySelector('#lesson .deen-character-question-avatar')?.dataset?.animal||null,
     row:document.querySelector('#lesson .deen-character-question-row')?.dataset?.companionAnimal||null,
     polished:document.querySelector('#lesson .deen-character-question-row')?.dataset?.deenCompanionPolish||null
   })
 };

 [120,350,700,1200].forEach(ms=>setTimeout(apply,ms));
 window.addEventListener('resize',()=>setTimeout(apply,80),{passive:true});
})();


(()=>{
 if(window.__deenV9947FinalCompanionStabilization)return;
 window.__deenV9947FinalCompanionStabilization=true;

 const VERSION='9.9.56-FINAL-COMPANION-EVENT-STABILIZATION';
 let applyCount=0;

 function dirty(source){
   try{document.dispatchEvent(new CustomEvent('deen:layout-dirty',{detail:{source}}))}catch(_){}
 }

 function apply(){
   const row=document.querySelector('#lesson .deen-character-question-row.deen-companion-runtime-row');
   const avatar=row?.querySelector('.deen-character-question-avatar.deen-companion-runtime-ready');
   const img=avatar?.querySelector('.deen-companion-runtime-img');
   if(!row||!avatar||!img)return false;

   const animal=String(avatar.dataset.animal||row.dataset.companionAnimal||'').toLowerCase();
   const mood=String(avatar.dataset.deenCompanionMood||'lesson_idle').toLowerCase();
   const stateName=['lesson_idle','correct','try_again','celebrate'].includes(mood)?mood:'lesson_idle';

   let changed=false;
   if(animal&&row.dataset.companionAnimal!==animal){row.dataset.companionAnimal=animal;changed=true}
   if(row.dataset.companionState!==stateName){row.dataset.companionState=stateName;changed=true}
   if(row.dataset.deenCompanionStable!=='9956'){row.dataset.deenCompanionStable='9956';changed=true}

   img.setAttribute('draggable','false');
   img.setAttribute('aria-hidden','true');

   try{window.DEEN_UNIFIED_COMPANION_LAYOUT?.apply?.()}catch(_){}
   applyCount++;
   if(changed)dirty('companion-stable');
   return true;
 }

 function mount(){return apply()}

 document.addEventListener('deen:companion-rendered',()=>requestAnimationFrame(mount));
 document.addEventListener('deen:question-rendered',()=>requestAnimationFrame(mount));

 window.DEEN_FINAL_COMPANION_STABILIZATION={
   version:VERSION,
   apply:mount,
   snapshot:()=>({
     animal:document.querySelector('#lesson .deen-character-question-avatar')?.dataset?.animal||null,
     state:document.querySelector('#lesson .deen-character-question-row')?.dataset?.companionState||null,
     stable:document.querySelector('#lesson .deen-character-question-row')?.dataset?.deenCompanionStable||null,
     src:document.querySelector('#lesson .deen-companion-runtime-img')?.getAttribute('src')||null,
     applyCount,
     observer:false
   })
 };
})();

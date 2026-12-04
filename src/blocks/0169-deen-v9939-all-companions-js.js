
(()=>{
 if(window.__deenV9939AllCompanions)return;
 window.__deenV9939AllCompanions=true;

 const VERSION='9.9.40-LION-ASSET-FIX';
 const ANIMALS=['lion','wolf','owl','turtle','eagle','cat'];

 function apply(){
   try{window.DEEN_COMPANION_ASSETS?.preload?.()}catch(_){}
   try{window.DEEN_COMPANION_LOCK?.apply?.()}catch(_){}
 }

 window.DEEN_ALL_COMPANIONS={
   version:VERSION,
   animals:[...ANIMALS],
   states:['lesson_idle','correct','try_again','celebrate','avatar'],
   apply,
   snapshot:()=>({
     selected:window.DEEN_COMPANION_ASSETS?.selected?.()||null,
     animal:document.querySelector('#lesson .deen-character-question-avatar')?.dataset?.animal||null,
     mood:document.querySelector('#lesson .deen-character-question-avatar')?.dataset?.deenCompanionMood||null,
     image:document.querySelector('#lesson .deen-companion-runtime-img')?.getAttribute('src')||null
   })
 };

 [120,420,900,1600].forEach(ms=>setTimeout(apply,ms));
})();

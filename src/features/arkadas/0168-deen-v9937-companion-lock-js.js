
(()=>{
 if(window.__deenV9938StableCompanionLock)return;
 window.__deenV9938StableCompanionLock=true;
 window.__DEEN_COMPANION_ASSET_MODE=true;

 const VERSION='9.9.56-EVENT-COMPANION-LOCK';
 let observer=null,observedFrame=null;
 let repairing=false;
 let scheduled=false;
 let lastMood='lesson_idle';
 let repairCount=0;

 const frame=()=>document.querySelector('#lesson .question-frame');

 function desiredMood(){
   const avatar=frame()?.querySelector('.deen-character-question-avatar');
   return avatar?.dataset?.deenCompanionMood||lastMood||'lesson_idle';
 }

 async function repair(forceMood){
   if(repairing)return false;
   const api=window.DEEN_COMPANION_ASSETS;
   const f=frame();
   const avatar=f?.querySelector('.deen-character-question-avatar');
   if(!api||!avatar)return false;

   const mood=forceMood||desiredMood();
   lastMood=mood;

   if(avatar.classList.contains('deen-companion-runtime-ready')&&
      avatar.querySelector('.deen-companion-runtime-img'))return true;

   repairing=true;
   try{
     const ok=!!(await api.renderLesson(mood));
     if(ok)repairCount++;
     return ok;
   }finally{
     repairing=false;
   }
 }

 function queueRepair(){
   if(scheduled)return;
   scheduled=true;
   queueMicrotask(async()=>{
     scheduled=false;
     await repair(desiredMood());
   });
 }

 function watch(){
   const f=frame();
   if(!f||!('MutationObserver' in window)){observer?.disconnect?.();observedFrame=null;return;}
   if(observer&&observedFrame===f)return;
   observer?.disconnect?.();
   observedFrame=f;

   /*
     Watch only structural replacement. No characterData/attribute watching,
     no polling timer. If a legacy renderer swaps the avatar node, repair once.
   */
   if(!observer)observer=new MutationObserver(mutations=>{
     if(repairing)return;
     if(!mutations.some(m=>m.type==='childList'&&(m.addedNodes.length||m.removedNodes.length)))return;
     const avatar=observedFrame?.querySelector('.deen-character-question-avatar');
     if(!avatar)return;
     if(!avatar.querySelector('.deen-companion-runtime-img'))queueRepair();
   });
   observer.observe(f,{childList:true,subtree:true});
 }

 function mount(mood){
   if(mood)lastMood=mood;
   watch();
   return repair(lastMood);
 }

 document.addEventListener('deen:question-rendered',event=>{
   lastMood='lesson_idle';
   const run=()=>mount('lesson_idle');
   if(!window.DEEN_RUNTIME_SCHEDULE?.question?.('v9937-companion-lock',event?.detail,run,{raf:true}))requestAnimationFrame(run);
 });
 document.addEventListener('deen:question-graded',e=>{
   lastMood=e?.detail?.correct===true?'correct':'try_again';
   const mood=lastMood,run=()=>repair(mood);
   if(!window.DEEN_RUNTIME_SCHEDULE?.question?.('v9937-companion-lock',e?.detail,run,{raf:true}))requestAnimationFrame(run);
 });
 document.addEventListener('deen:companion-rendered',()=>watch());
 document.addEventListener('visibilitychange',()=>{
   if(document.visibilityState==='visible'&&document.getElementById('lesson')?.classList.contains('active')){
     requestAnimationFrame(()=>mount(desiredMood()));
   }
 });

 window.DEEN_COMPANION_LOCK={
   version:VERSION,
   apply:mount,
   repair,
   snapshot:()=>({
     ready:!!frame()?.querySelector('.deen-character-question-avatar.deen-companion-runtime-ready'),
     image:!!frame()?.querySelector('.deen-companion-runtime-img'),
     animal:frame()?.querySelector('.deen-character-question-avatar')?.dataset?.animal||null,
     mood:desiredMood(),
     repairCount,
     polling:false
   })
 };
})();

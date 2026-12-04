
(()=>{
 if(window.__deenV9944CompanionReactions)return;
 window.__deenV9944CompanionReactions=true;

 const VERSION='9.9.54-COMPANION-REACTIONS-ONCE';
 let reactionToken=0;
 let cleanupTimer=0;
 let lastGradeEpoch=-1;
 let reactionCount=0;

 const frame=()=>document.querySelector('#lesson .question-frame');
 const avatar=()=>frame()?.querySelector('.deen-character-question-avatar.deen-companion-runtime-ready')||null;

 function clearVisuals(){
   clearTimeout(cleanupTimer);
   const f=frame(),a=avatar();
   if(f){
     f.classList.remove('v9944-feedback-correct','v9944-feedback-wrong','v9944-feedback-celebrate');
     f.querySelectorAll('.v9944-reaction-chip,.v9944-particles').forEach(el=>el.remove());
   }
   if(a)a.classList.remove('v9944-reaction-correct','v9944-reaction-wrong','v9944-reaction-celebrate');
 }

 function chip(text,kind){
   const a=avatar();
   if(!a)return;
   a.querySelectorAll('.v9944-reaction-chip').forEach(el=>el.remove());
   const el=document.createElement('div');
   el.className='v9944-reaction-chip';
   el.dataset.kind=kind;
   el.textContent=text;
   a.appendChild(el);
 }

 function particles(count){
   const a=avatar();
   if(!a)return;
   a.querySelectorAll('.v9944-particles').forEach(el=>el.remove());
   const root=document.createElement('div');
   root.className='v9944-particles';
   for(let i=0;i<count;i++){
     const p=document.createElement('i');
     p.className='v9944-particle p'+(i%10);
     root.appendChild(p);
   }
   a.appendChild(root);
 }

 function render(kind,{vibrate=true}={}){
   const token=++reactionToken;
   const f=frame(),a=avatar();
   if(!f||!a)return false;

   clearVisuals();

   if(kind==='correct'){
     f.classList.add('v9944-feedback-correct');
     a.classList.add('v9944-reaction-correct');
     chip('Harika!','correct');
     particles(8);
     window.__DEEN_COMPANION_REACTION_LOCK=Date.now()+1050;
     if(vibrate)try{navigator.vibrate?.([12,24,12])}catch(_){}
     cleanupTimer=setTimeout(()=>{if(token===reactionToken)clearVisuals()},1080);
     reactionCount++;
     return true;
   }

   if(kind==='wrong'){
     f.classList.add('v9944-feedback-wrong');
     a.classList.add('v9944-reaction-wrong');
     chip('Tekrar dene','wrong');
     window.__DEEN_COMPANION_REACTION_LOCK=Date.now()+900;
     if(vibrate)try{navigator.vibrate?.(28)}catch(_){}
     cleanupTimer=setTimeout(()=>{if(token===reactionToken)clearVisuals()},920);
     reactionCount++;
     return true;
   }

   if(kind==='celebrate'){
     f.classList.add('v9944-feedback-celebrate');
     a.classList.add('v9944-reaction-celebrate');
     chip('Bölüm tamamlandı!','celebrate');
     particles(10);
     window.__DEEN_COMPANION_REACTION_LOCK=Date.now()+1700;
     if(vibrate)try{navigator.vibrate?.([18,35,18,35,28])}catch(_){}
     cleanupTimer=setTimeout(()=>{if(token===reactionToken)clearVisuals()},1750);
     reactionCount++;
     return true;
   }

   return false;
 }

 /*
   v9.9.54: This feature no longer wraps renderQuestion / completeQuestion /
   showResult. Those lifecycle boundaries are owned by DEEN_RUNTIME_ARBITER.
   The mascot artwork itself is owned by DEEN_COMPANION_ASSETS (v9936).
   This layer only adds the chip/particles/haptic reaction exactly once.
 */
 document.addEventListener('deen:question-rendered',()=>{
   window.__DEEN_COMPANION_REACTION_LOCK=0;
   reactionToken++;
   clearVisuals();
 });

 document.addEventListener('deen:question-graded',e=>{
   const epoch=Number(e?.detail?.epoch);
   if(Number.isFinite(epoch) && epoch===lastGradeEpoch)return;
   if(Number.isFinite(epoch))lastGradeEpoch=epoch;

   const kind=e?.detail?.correct===true?'correct':'wrong';
   let done=false;
   const run=()=>{
     if(done)return;
     done=!!render(kind);
   };
   // Arbiter validates epoch/key before both the first frame and retry.
   if(!window.DEEN_RUNTIME_SCHEDULE?.question?.('v9944-reaction',e?.detail,run,{raf:true,delays:[80]})){
     requestAnimationFrame(()=>{if(render(kind))return;setTimeout(()=>render(kind),80)});
   }
 });

 window.DEEN_COMPANION_REACTIONS={
   version:VERSION,
   correct:()=>render('correct'),
   wrong:()=>render('wrong'),
   celebrate:()=>render('celebrate'),
   clear:clearVisuals,
   snapshot:()=>({
     mood:avatar()?.dataset?.deenCompanionMood||null,
     correct:!!frame()?.classList.contains('v9944-feedback-correct'),
     wrong:!!frame()?.classList.contains('v9944-feedback-wrong'),
     celebrate:!!frame()?.classList.contains('v9944-feedback-celebrate'),
     lockedUntil:Number(window.__DEEN_COMPANION_REACTION_LOCK||0),
     lastGradeEpoch,
     reactionCount,
     eventDriven:true
   })
 };
})();

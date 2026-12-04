
(()=>{
 if(window.__deenV9991StreakReactionBridge)return;
 window.__deenV9991StreakReactionBridge=true;

 const VERSION='9.9.91-STREAK-REACTION-BRIDGE';
 const BUILD='9991streakbridge1';
 let graded=0,forwarded=0,milestones=0,last=null;

 function isMilestone(combo){
   return combo===3||combo===5||combo===10||(combo>10&&combo%5===0);
 }

 function forward(event){
   const detail=event?.detail||{};
   const correct=detail.correct===true;
   const combo=correct?Math.max(0,Number(detail.combo)||0):0;
   const question=detail.question||null;
   graded++;

   let handled=false,error='';
   try{
     const api=window.DEEN_COMPANION_STREAK||window.DEEN_COMBO;
     if(api&&typeof api.onGrade==='function'){
       handled=api.onGrade(correct,combo,question)!==false;
       if(handled)forwarded++;
       if(handled&&correct&&isMilestone(combo))milestones++;
     }else{
       error='streak-api-missing';
     }
   }catch(err){
     error=String(err?.message||err||'streak-forward-failed');
     try{console.warn('DEEN streak reaction bridge failed',err)}catch(_){}
   }

   last={
     at:Date.now(),
     epoch:Number(detail.epoch)||0,
     key:String(detail.key||''),
     correct,
     combo,
     handled,
     milestone:correct&&isMilestone(combo),
     error
   };
 }

 document.addEventListener('deen:question-graded',forward);

 window.DEEN_STREAK_REACTION_BRIDGE={
   version:VERSION,
   build:BUILD,
   forward,
   snapshot:()=>({
     version:VERSION,
     build:BUILD,
     graded,
     forwarded,
     milestones,
     listener:true,
     streakApi:typeof (window.DEEN_COMPANION_STREAK||window.DEEN_COMBO)?.onGrade==='function',
     last:last?{...last}:null
   })
 };
})();

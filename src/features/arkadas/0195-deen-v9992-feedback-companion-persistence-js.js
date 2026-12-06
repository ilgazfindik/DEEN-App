
(()=>{
 if(window.__deenV9992FeedbackCompanionPersistence)return;
 window.__deenV9992FeedbackCompanionPersistence=true;

 const VERSION='9.9.92-FEEDBACK-COMPANION-PERSISTENCE';
 const BUILD='9992companionpersist1';
 let repairs=0,last=null;

 async function ensure(detail){
   const f=document.querySelector('#lesson .question-frame');
   if(!f)return false;

   let row=f.querySelector('.deen-character-question-row');
   if(!row){
     try{window.DEEN_CHARACTER_QUESTION?.apply?.()}catch(_){}
     row=f.querySelector('.deen-character-question-row');
   }
   if(!row)return false;

   let avatar=row.querySelector('.deen-character-question-avatar');
   if(!avatar)return false;

   avatar.style.setProperty('display','grid','important');
   avatar.style.setProperty('visibility','visible','important');
   avatar.style.setProperty('opacity','1','important');

   let img=avatar.querySelector('.deen-companion-runtime-img');
   if(!img){
     try{await window.DEEN_COMPANION_ASSETS?.renderLesson?.('lesson_idle')}catch(_){}
     avatar=row.querySelector('.deen-character-question-avatar');
     img=avatar?.querySelector('.deen-companion-runtime-img')||null;
     if(img)repairs++;
   }

   if(img){
     img.style.setProperty('display','block','important');
     img.style.setProperty('visibility','visible','important');
     img.style.setProperty('opacity','1','important');
   }

   last={
     at:Date.now(),
     epoch:Number(detail?.epoch)||0,
     key:String(detail?.key||''),
     correct:detail?.correct===true,
     row:!!row,
     avatar:!!avatar,
     image:!!img,
     animal:avatar?.dataset?.animal||null
   };
   return !!img;
 }

 document.addEventListener('deen:question-graded',event=>{
   const detail=event?.detail||{};
   const run=()=>ensure(detail);
   if(!window.DEEN_RUNTIME_SCHEDULE?.question?.(
     'v9992-feedback-companion',
     detail,
     run,
     {raf:true,delays:[24,120,360]}
   )){
     requestAnimationFrame(run);
     setTimeout(run,120);
   }
 });

 window.DEEN_FEEDBACK_COMPANION_PERSISTENCE={
   version:VERSION,
   build:BUILD,
   ensure,
   snapshot:()=>({
     version:VERSION,
     build:BUILD,
     repairs,
     row:!!document.querySelector('#lesson .deen-character-question-row'),
     avatar:!!document.querySelector('#lesson .deen-character-question-avatar'),
     image:!!document.querySelector('#lesson .deen-companion-runtime-img'),
     last:last?{...last}:null
   })
 };
})();

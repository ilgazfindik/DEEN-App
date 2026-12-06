
(()=>{
 if(window.__deenV9993QuestionTransition)return;
 window.__deenV9993QuestionTransition=true;

 const VERSION='9.9.93-QUESTION-TRANSITION';
 const BUILD='9993transition1';
 let advances=0,renderResets=0,blockedSynthetic=0,last=null;

 const frame=()=>document.querySelector('#lesson .question-frame');

 function fadeStreak(){
   const ov=document.getElementById('deenStreakOverlay');
   if(ov&&ov.isConnected)ov.classList.add('closing');
 }

 function clearTransient(source='rendering'){
   const f=frame();
   try{window.DEEN_FEEDBACK_LAYOUT?.reset?.()}catch(_){}
   try{window.DEEN_COMPANION_REACTIONS?.clear?.()}catch(_){}
   try{window.DEEN_RUNTIME_SCHEDULE?.cancel?.('v9992-feedback-companion')}catch(_){}
   window.__DEEN_COMPANION_REACTION_LOCK=0;

   const fb=document.getElementById('feedback');
   fb?.classList.remove('show');
   if(fb)fb.scrollTop=0;
   const box=document.getElementById('feedbackBox');
   if(box)box.scrollTop=0;

   if(f){
     f.classList.remove(
       'v9945-feedback-mode','v9945-feedback-correct','v9945-feedback-wrong',
       'v9944-feedback-correct','v9944-feedback-wrong','v9944-feedback-celebrate'
     );
     f.querySelectorAll('.v9944-reaction-chip,.v9944-particles').forEach(el=>el.remove());
   }

   if(source==='rendering')renderResets++;
   return true;
 }

 function onAdvancing(event){
   advances++;
   const f=frame();
   f?.classList.add('deen9993-transitioning');
   const btn=document.getElementById('continueBtn');
   if(btn)btn.disabled=true;
   fadeStreak();
   last={
     at:Date.now(),
     index:Number(event?.detail?.index)||0,
     key:String(event?.detail?.key||'')
   };
 }

 function onRendering(){
   clearTransient('rendering');
 }

 function onRendered(){
   const f=frame();
   f?.classList.remove('deen9993-transitioning','gf-question-out');
   const sc=document.querySelector('#quizView .qarea');
   if(sc){sc.scrollTop=0;requestAnimationFrame(()=>{if(sc.isConnected)sc.scrollTop=0})}
   try{window.DEEN_COMPANION_ASSETS?.renderLesson?.('lesson_idle')}catch(_){}
 }

 /*
   Old v8.5x minigames call continueBtn.click() about one second after a
   correct answer. Feedback is now intentionally user-paced. Reject only those
   synthetic button clicks; real pointer/keyboard activation remains normal.
 */
 document.addEventListener('click',event=>{
   const btn=event.target?.closest?.('#continueBtn');
   if(!btn||event.isTrusted)return;
   if(window.__DEEN_ALLOW_PROGRAMMATIC_CONTINUE===true)return;
   event.preventDefault();
   event.stopImmediatePropagation();
   blockedSynthetic++;
 },true);

 document.addEventListener('deen:question-advancing',onAdvancing);
 document.addEventListener('deen:question-rendering',onRendering);
 document.addEventListener('deen:question-rendered',onRendered);
 document.addEventListener('deen:lesson-result',()=>{
   frame()?.classList.remove('deen9993-transitioning');
   fadeStreak();
 });

 window.DEEN_QUESTION_TRANSITION={
   version:VERSION,
   build:BUILD,
   clear:clearTransient,
   snapshot:()=>({
     version:VERSION,
     build:BUILD,
     advances,
     renderResets,
     blockedSynthetic,
     transitioning:!!frame()?.classList.contains('deen9993-transitioning'),
     feedbackVisible:!!document.getElementById('feedback')?.classList.contains('show'),
     runtime:window.DEEN_RUNTIME_ARBITER?.snapshot?.()||null,
     last:last?{...last}:null
   })
 };
})();

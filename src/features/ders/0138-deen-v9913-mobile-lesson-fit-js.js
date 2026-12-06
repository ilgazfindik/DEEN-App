
(()=>{
 if(window.__deenV9913MobileLessonFit)return;window.__deenV9913MobileLessonFit=true;
 const VERSION='9.9.56-MOBILE-LAYOUT-EVENTS';
 let raf=0,fitCount=0;
 const mobile=()=>matchMedia('(max-width:499px)').matches;

 function compactHeader(){
   if(!mobile())return;
   const close=document.querySelector('#lesson .close');
   if(close){const label=window.DEEN_ARABIC_UI?.active?.()?'اخرج من الدرس':'Dersten çık';if(close.getAttribute('aria-label')!==label)close.setAttribute('aria-label',label);if(close.title!==label)close.title=label}
   const status=document.getElementById('lessonStatus');
   if(status&&session&&!session.final){
     const e=state?.premium?'∞':Math.max(0,Number(state?.energy)||0);
     const wanted=String(e);
     const energy=document.getElementById('lessonEnergy');
     if(!energy||energy.textContent!==wanted){
       status.innerHTML='<span aria-hidden="true">♥</span><span id="lessonEnergy">'+wanted+'</span>';
     }
   }
   const streak=document.getElementById('lessonStreakMini');
   const wantedStreak=String(Math.max(0,Number(state?.streakMeta?.currentStreak??state?.streak)||0));
   if(streak&&streak.textContent!==wantedStreak)streak.textContent=wantedStreak;
 }

 function notes(){
   if(!mobile())return;
   document.querySelectorAll('#lesson .v710-branch-preview.show').forEach(el=>{
     if(el.dataset.v9913Bound)return;
     el.dataset.v9913Bound='1';
     el.title='Ayrıntıyı aç / kapat';
     el.addEventListener('click',()=>{
       el.classList.toggle('v9913-note-expanded');
       schedule('note');
     });
   });
 }

 function resetFrame(){
   const f=document.querySelector('#lesson .question-frame');
   if(!f)return;
   f.style.transform='';
   f.style.width='';
   f.style.maxWidth='';
   document.getElementById('lesson')?.classList.remove('v9913-fitted');
 }

 function fit(){
   raf=0;
   const lesson=document.getElementById('lesson');
   const area=document.querySelector('#lesson .qarea');
   const frame=document.querySelector('#lesson .question-frame');

   if(!mobile()||!lesson?.classList.contains('active')||!area||!frame){
     resetFrame();
     return false;
   }

   compactHeader();
   notes();

   frame.style.transform='';
   frame.style.width='100%';
   frame.style.maxWidth='none';
   lesson.classList.remove('v9913-fitted');

   /*
     v10.1.7: matching owns its viewport from render time.
     Detect it from session data, not from a class that is added later.
   */
   const activeQuestion=(()=>{try{return session?.questions?.[session?.index]||null}catch(_){return null}})();
   const activeType=String(activeQuestion?.activity_type||activeQuestion?.question_type||activeQuestion?.type||'').toLowerCase();
   if(activeType==='matching'||frame.classList.contains('v1017-match-screen')){
     frame.style.transform='';
     frame.style.width='100%';
     frame.style.maxWidth='none';
     lesson.classList.remove('v9913-fitted');
     fitCount++;
     return true;
   }

   /*
     Feedback has its own scroll container in v9.9.55. Never scale the whole
     lesson after grading; scaling made long explanations tiny and triggered
     another round of geometry changes.
   */
   try{
     /* remember the character row's own margins so a graded screen can keep them exactly (any language, any viewport) */
     if(!frame.classList.contains('v9945-feedback-mode')&&!frame.classList.contains('v730-correct')&&!frame.classList.contains('v730-wrong')){
       const rowEl=frame.querySelector('.deen-character-question-row');
       if(rowEl){const cs=getComputedStyle(rowEl);frame.style.setProperty('--v9957-row-mt',cs.marginTop);frame.style.setProperty('--v9957-row-mb',cs.marginBottom)}
     }
   }catch(_){}
   if(frame.classList.contains('v9945-feedback-mode')||frame.classList.contains('v730-correct')||frame.classList.contains('v730-wrong')||frame.querySelector('#feedback.show')){
     /* v9.9.57: a graded screen stays exactly as it was (no transient scaling while the result sheet opens) */
     fitCount++;
     return true;
   }

   /* v9.9.58: choice screens (design-system layout) never shrink: they scroll inside the full-screen frame instead.
      Scaling from the top-left corner left a gap on the right and at the bottom whenever the browser bars made the screen short (Safari). */
   if(frame.classList.contains('ds-choice-frame')){
     fitCount++;
     return true;
   }

   const available=Math.max(1,area.clientHeight-2);
   const needed=Math.max(1,frame.scrollHeight);
   let scale=Math.min(1,available/needed);

   if(scale<.995){
     scale=Math.max(.64,scale);
     frame.style.width=(100/scale).toFixed(3)+'%';
     frame.style.transform='scale('+scale.toFixed(4)+')';
     lesson.classList.add('v9913-fitted');
   }

   fitCount++;
   return true;
 }

 function schedule(){
   cancelAnimationFrame(raf);
   raf=requestAnimationFrame(fit);
 }

 document.addEventListener('deen:question-rendered',schedule);
 document.addEventListener('deen:question-graded',schedule);
 document.addEventListener('deen:companion-rendered',schedule);
 document.addEventListener('deen:layout-dirty',schedule);
 window.addEventListener('resize',schedule,{passive:true});
 window.visualViewport?.addEventListener?.('resize',schedule,{passive:true});

 window.DEEN_MOBILE_LESSON={
   version:VERSION,
   fit:schedule,
   snapshot:()=>({
     mobile:mobile(),
     lessonActive:!!document.getElementById('lesson')?.classList.contains('active'),
     viewport:{w:window.innerWidth,h:window.innerHeight,vh:window.visualViewport?.height||null},
     questionScale:(()=>{const t=document.querySelector('#lesson .question-frame')?.style.transform||'';const m=t.match(/scale\(([^)]+)\)/);return m?Number(m[1]):1})(),
     fitCount,
     eventDriven:true,
     observer:false
   })
 };

 schedule();
})();

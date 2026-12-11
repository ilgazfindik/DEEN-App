
(()=>{
 if(window.__deenV9945FeedbackLayout)return;
 window.__deenV9945FeedbackLayout=true;

 const VERSION='9.9.55-FEEDBACK-FULL-TEXT';
 let token=0;
 let lastGradeEpoch=-1;

 const frame=()=>document.querySelector('#lesson .question-frame');
 const qNow=()=>session?.questions?.[session?.index]||null;

 function answerText(q){
   const a=q?.correct_answer;
   if(Array.isArray(a))return a.join(' · ');
   if(a==null)return '';
   return String(a).trim();
 }

 function removeAnswerLine(){
   document.querySelectorAll('#lesson .v9945-correct-answer').forEach(el=>el.remove());
 }

 function reset(){
   token++;
   const f=frame();
   f?.classList.remove('v9945-feedback-mode','v9945-feedback-correct','v9945-feedback-wrong');
   removeAnswerLine();
   const fb=document.getElementById('feedback');
   if(fb)fb.scrollTop=0;
   const box=document.getElementById('feedbackBox');
   if(box)box.scrollTop=0;
 }

 function compact(correct,q=qNow()){
   const f=frame(),fb=document.getElementById('feedback'),box=document.getElementById('feedbackBox');
   if(!f||!fb||!box||!fb.classList.contains('show'))return false;

   const my=++token;
   f.classList.add('v9945-feedback-mode');
   f.classList.toggle('v9945-feedback-correct',correct===true);
   f.classList.toggle('v9945-feedback-wrong',correct!==true);

   document.getElementById('feedbackIcon')?.style.setProperty('display','none','important');
   box.querySelectorAll('.v732-reaction-avatar,[class*="v732-reaction"]').forEach(el=>el.style.setProperty('display','none','important'));

   const title=document.getElementById('feedbackTitle');
   if(title)title.textContent=correct===true?'Harika!':'Birlikte düzeltelim';

   removeAnswerLine();
   if(correct!==true){
     const answer=answerText(q);
     if(answer){
       const line=document.createElement('div');
       line.className='v9945-correct-answer';
       const label=document.createElement('span');
       label.textContent='Doğru cevap';
       const strong=document.createElement('strong');
       strong.textContent=answer;
       line.append(label,strong);
       const ft=document.getElementById('feedbackText');
       if(ft)ft.before(line);else document.getElementById('feedbackTitle')?.after(line);
     }
   }

   const continueBtn=document.getElementById('continueBtn');
   if(continueBtn)continueBtn.textContent='Devam et';

   box.scrollTop=0;
   try{document.dispatchEvent(new CustomEvent('deen:layout-dirty',{detail:{source:'feedback'}}))}catch(_){}

   requestAnimationFrame(()=>{
     if(my!==token)return;
     try{window.DEEN_MOBILE_LESSON?.fit?.()}catch(_){}
   });
   setTimeout(()=>{
     if(my!==token)return;
     try{window.DEEN_MOBILE_LESSON?.fit?.()}catch(_){}
   },90);

   return true;
 }

 /*
   v9.9.55: feedback no longer wraps renderQuestion / completeQuestion.
   The authoritative lifecycle is DEEN_RUNTIME_ARBITER.
 */
 document.addEventListener('deen:question-rendered',()=>reset());

 document.addEventListener('deen:question-graded',e=>{
   const epoch=Number(e?.detail?.epoch);
   if(Number.isFinite(epoch)&&epoch===lastGradeEpoch)return;
   if(Number.isFinite(epoch))lastGradeEpoch=epoch;

   const correct=e?.detail?.correct===true;
   const q=qNow();
   const expected=++token;

   // Preserve the short right/wrong flash, then switch to the explanation.
   setTimeout(()=>{
     if(expected!==token)return;
     if(compact(correct,q))return;
     // Defensive retry only if a legacy renderer delayed .feedback.show.
     setTimeout(()=>{
       if(expected!==token)return;
       compact(correct,q);
     },90);
   },330);
 });

 window.DEEN_FEEDBACK_LAYOUT={
   version:VERSION,
   apply:compact,
   reset,
   snapshot:()=>({
     active:!!frame()?.classList.contains('v9945-feedback-mode'),
     wrong:!!frame()?.classList.contains('v9945-feedback-wrong'),
     correct:!!frame()?.classList.contains('v9945-feedback-correct'),
     answer:document.querySelector('#lesson .v9945-correct-answer strong')?.textContent||null,
     explanationLength:(document.getElementById('feedbackText')?.textContent||'').length,
     explanationScrollHeight:document.getElementById('feedbackBox')?.scrollHeight||0,
     explanationClientHeight:document.getElementById('feedbackBox')?.clientHeight||0,
     scrollable:(()=>{const b=document.getElementById('feedbackBox');return !!b&&b.scrollHeight>b.clientHeight+1})(),
     lastGradeEpoch,
     eventDriven:true
   })
 };
})();

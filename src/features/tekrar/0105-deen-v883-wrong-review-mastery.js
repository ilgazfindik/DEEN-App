
(()=>{
 if(window.__deenV883WrongReviewMastery)return;window.__deenV883WrongReviewMastery=true;
 const VERSION='9.9.62-WRONG-REVIEW-EVENTS',BUILD='9962lifecycle1';
 const META='__deenWrongReviewMastery';
 const RETRY='__deenReviewRetry';
 let queued=0,requeued=0,resolved=0,masteredLessons=0,lastEvent=null;

 const clone=v=>{try{return structuredClone(v)}catch(_){try{return JSON.parse(JSON.stringify(v))}catch(__){return v&&typeof v==='object'?{...v}:v}}};
 function getSession(){let s=null;try{s=session}catch(_){try{s=window.session}catch(__){}}return s}
 function questionId(q){return String(q?.id||q?.question_id||q?.questionId||q?.concept_id||q?.question_tr||q?.prompt||'question')}
 function emit(type,detail={}){
   lastEvent={type,at:Date.now(),...detail};
   try{document.dispatchEvent(new CustomEvent('deen:wrong-review:'+type,{detail:{version:VERSION,build:BUILD,...lastEvent}}))}catch(_){}
 }
 function ensureMeta(s){
   if(!s||!Array.isArray(s.questions))return null;
   let m=s[META];
   const baseCount=s.questions.reduce((n,q)=>n+(!q?.[RETRY]?1:0),0);
   const shouldReset=!m||typeof m!=='object'||(Number(s.index)===0&&baseCount>0&&m.completed===true);
   if(shouldReset){
     m={version:VERSION,baseCount,initialLength:s.questions.length,pending:0,hadMistake:false,mastered:false,completed:false,wrongAttempts:0,retryCorrect:0,startedAt:Date.now()};
     try{Object.defineProperty(s,META,{value:m,writable:true,configurable:true,enumerable:true})}catch(_){s[META]=m}
   }else{
     m.baseCount=Math.max(Number(m.baseCount)||0,baseCount||0);
     m.pending=Math.max(0,Number(m.pending)||0);
   }
   return m;
 }
 function makeRetry(q){
   const retry=clone(q)||{};
   retry[RETRY]=true;
   retry.__deenReviewOriginId=questionId(q);
   retry.__deenReviewQueuedAt=Date.now();
   return retry;
 }
 function setIfNumber(obj,key,value){
   if(obj&&Object.prototype.hasOwnProperty.call(obj,key)&&typeof obj[key]==='number'&&Number.isFinite(obj[key]))obj[key]=value;
 }
 function normalizeMastery(s,m){
   if(!s||!m||m.mastered)return false;
   m.mastered=true;m.completed=true;m.pending=0;m.masteredAt=Date.now();
   const base=s.questions.filter(q=>!q?.[RETRY]);
   if(base.length){
     m.baseCount=base.length;
     s.questions.splice(0,s.questions.length,...base);
   }
   const total=Math.max(0,Number(m.baseCount)||base.length||0);
   // Corrected mistakes still complete the lesson (reviewMastery), but the score shows the real
   // first-attempt result: a lesson with mistakes is never "perfect" and earns no flawless bonus.
   const missed=Math.min(total,new Set(m.wrongIds||[]).size),firstTry=Math.max(0,total-missed);
   ['wrong','wrongs','wrongCount','incorrect','incorrectCount','mistakes','mistakeCount','errors','errorCount'].forEach(k=>setIfNumber(s,k,missed));
   ['correct','correctCount','correctAnswers','right','rightCount'].forEach(k=>setIfNumber(s,k,firstTry));
   ['answered','answeredCount','totalAnswered'].forEach(k=>setIfNumber(s,k,total));
   const acc=total?Math.round(firstTry/total*100):100;
   ['accuracy','accuracyPct','accuracyPercent','percentage','percent'].forEach(k=>setIfNumber(s,k,acc));
   ['mastery','masteryScore','masteryPercent'].forEach(k=>setIfNumber(s,k,100));
   s.firstTryCorrect=firstTry;
   s.reviewMastery=100;
   s.masteryPercent=100;
   masteredLessons++;
   emit('mastered',{baseCount:total,wrongAttempts:m.wrongAttempts,retryCorrect:m.retryCorrect,index:Number(s.index)||0});
   return true;
 }
 function queueWrong(s,m,q,isRetry){
   if(!s||!m||!q)return;
   if(isRetry)m.pending=Math.max(0,m.pending-1);
   const retry=makeRetry(q);
   s.questions.push(retry);
   m.pending++;
   m.hadMistake=true;
   m.wrongAttempts++;
   if(!isRetry){m.wrongIds=m.wrongIds||[];m.wrongIds.push(questionId(q))}
   if(isRetry)requeued++;else queued++;
   emit(isRetry?'requeued':'queued',{id:questionId(q),pending:m.pending,index:Number(s.index)||0,total:s.questions.length});
 }
 function resolveRetry(m,q){
   if(!m)return;
   m.pending=Math.max(0,m.pending-1);
   m.retryCorrect++;
   resolved++;
   emit('resolved',{id:questionId(q),pending:m.pending});
 }
 function currentQuestion(){
   const s=getSession();
   return s?.questions?.[Number(s?.index)||0]||null;
 }
 let lastGrade=null;

 function onRender(){
   const s=getSession();
   if(s&&Array.isArray(s.questions))ensureMeta(s);
 }

 function onGrading(e){
   const d=e?.detail||{};
   const s=getSession(),m=ensureMeta(s);
   const actualQ=d.question||currentQuestion();
   if(!m||!actualQ)return;

   const isRetry=!!actualQ?.[RETRY];
   const ok=d.correct===true;

   if(!ok)queueWrong(s,m,actualQ,isRetry);
   else if(isRetry)resolveRetry(m,actualQ);

   lastGrade={epoch:Number(d.epoch),s,m,q:actualQ,ok,isRetry};
 }

 function onGraded(e){
   const epoch=Number(e?.detail?.epoch);
   const g=lastGrade;
   if(!g||g.epoch!==epoch)return;
   if(g.ok&&g.isRetry&&g.m.pending===0&&g.m.hadMistake){
     normalizeMastery(g.s,g.m);
   }
   lastGrade=null;
 }

 function install(){
   document.addEventListener('deen:question-rendered',onRender);
   document.addEventListener('deen:question-grading',onGrading);
   document.addEventListener('deen:question-graded',onGraded);
   document.documentElement.dataset.deenWrongReview='ready';
   emit('ready',{eventDriven:true});
 }
 window.DEEN_WRONG_REVIEW_MASTERY={
   version:VERSION,build:BUILD,
   state:()=>{const s=getSession(),m=s?.[META];return m?{...m,index:Number(s.index)||0,total:s.questions?.length||0}:null},
   forceNormalize:()=>{const s=getSession(),m=ensureMeta(s);return normalizeMastery(s,m)},
   check:()=>({version:VERSION,build:BUILD,ready:true,queued,requeued,resolved,masteredLessons,lastEvent,eventDriven:true,lastGradeEpoch:lastGrade?.epoch??null})
 };
 install();
})();

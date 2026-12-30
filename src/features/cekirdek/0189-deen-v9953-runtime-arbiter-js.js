
(()=>{
 if(window.__deenV9953RuntimeArbiter)return;
 window.__deenV9953RuntimeArbiter=true;

 const VERSION='9.9.93-RUNTIME-ARBITER';
 const LEGACY_RENDER=window.renderQuestion;
 const LEGACY_COMPLETE=window.completeQuestion;
 const LEGACY_RESULT=window.showResult;
 const LEGACY_UPDATE=window.updateUI;
 const LEGACY_START=window.startStage;
 const LEGACY_FINISH=window.finishLesson;
 const LEGACY_PATHS=window.renderPaths;
 const LEGACY_RETURN_CARD=window.returnCard;
 const LEGACY_PROFILE_VIEW=window.profileView;
 const LEGACY_CEREMONY=window.ceremony;
 const LEGACY_SECTION_RESULT=window.showSectionFinalResult;
 const LEGACY_SAVE_STATE=window.saveState;
 const LEGACY_COMMIT=window.commit;
 const LEGACY_NEXT_QUESTION=window.nextQuestion;
 const LEGACY_CLOSE_LESSON=window.closeLesson;
 const LEGACY_NAVIGATE=window.navigate;
 const LEGACY_SETTINGS_PANEL=window.settingsPanel;
 const LEGACY_START_REVIEW=window.startSmartReview;
 const LEGACY_START_MACRO=window.startMacroStage;
 const LEGACY_SECTION_FINALS={
   startSectionFinal:window.startSectionFinal,
   startSection2Final:window.startSection2Final,
   startSection3Final:window.startSection3Final
 };
 const LEGACY_STREAK_PANEL=window.streakPanel;
 const LEGACY_SHOW_ENERGY=window.showEnergy;
 const LEGACY_REWARD_AD=window.rewardAd;

 let renderBusy=false;
 let renderEpoch=0;
 let gradedEpoch=-1;
 let lastGradeKey='';
 let blockedGrades=0;
 let completedGrades=0;
 let renders=0;
 let uiDepth=0;
 let uiUpdates=0;
 let lessonStarts=0;
 let blockedLessonStarts=0;
 let lessonFinishes=0;
 let pathRenders=0;
 let returnCardRenders=0;
 let profileRenders=0;
 let ceremonies=0;
 let sectionResults=0;
 let leagueRenders=0;
 let stateSaves=0;
 let commits=0;
 let questionAdvances=0;
 let blockedQuestionAdvances=0;
 let advanceBusy=false;
 let advanceSession=null;
 let advanceIndex=-1;
 let advanceKey='';
 let lessonCloses=0;
 let navigations=0;
 let settingsOpens=0;
 let reviewStarts=0;
 let macroStarts=0;
 let sectionFinalStarts=0;
 let streakOpens=0;
 let energyOpens=0;
 let rewardAds=0;
 const questionJobs=new Map();
 let cancelledQuestionJobs=0;
 let executedQuestionJobs=0;

 function cancelQuestionJobs(label){
   const jobs=questionJobs.get(label);
   if(!jobs)return;
   for(const id of jobs.timeouts||[])try{clearTimeout(id)}catch(_){}
   for(const id of jobs.rafs||[])try{cancelAnimationFrame(id)}catch(_){}
   questionJobs.delete(label);
   cancelledQuestionJobs++;
 }
 function cancelAllQuestionJobs(){
   for(const label of [...questionJobs.keys()])cancelQuestionJobs(label);
 }
 function scheduleQuestion(label,detail,fn,opts={}){
   if(typeof fn!=='function')return false;
   const safeLabel=String(label||'anonymous');
   cancelQuestionJobs(safeLabel);
   const epoch=Number(detail?.epoch)||renderEpoch;
   const key=String(detail?.key||questionKey());
   const jobs={timeouts:[],rafs:[]};
   questionJobs.set(safeLabel,jobs);
   const valid=()=>epoch===renderEpoch&&key===questionKey();
   const run=()=>{
     if(!valid())return false;
     try{fn();executedQuestionJobs++;return true}
     catch(err){try{console.warn('DEEN scheduled question job failed',safeLabel,err)}catch(_){}return false}
   };
   if(opts?.raf===true)jobs.rafs.push(requestAnimationFrame(run));
   for(const ms of Array.isArray(opts?.delays)?opts.delays:[]){
     jobs.timeouts.push(setTimeout(run,Math.max(0,Number(ms)||0)));
   }
   return true;
 }

 function questionKey(q){
   let actual=q;
   try{actual=actual||session?.questions?.[Number(session?.index)||0]}catch(_){}
   let id='';
   try{id=String(actual?.id||actual?.question_id||actual?.prompt||actual?.question||actual?.text||'')}catch(_){}
   let idx='';
   try{idx=String(Number(session?.index)||0)}catch(_){idx='0'}
   return idx+'::'+id;
 }

 function dispatch(name,detail){
   try{document.dispatchEvent(new CustomEvent(name,{detail}))}catch(_){}
 }
 function dispatchCancelable(name,detail){
   try{return document.dispatchEvent(new CustomEvent(name,{detail,cancelable:true}))}catch(_){return true}
 }

 if(typeof LEGACY_START==='function'){
   const guardedStart=function(stageId,...rest){
     if(window.DEEN_APP_LOCALE?.get?.()==='ar'&&!window.DEEN_ARABIC_PILOT?.ready)return window.DEEN_ARABIC_PILOT?.notice?.('AR_BANK_NOT_READY');
     const before=(()=>{try{return session||null}catch(_){return null}})();
     const detail={stageId:String(stageId||''),session:before};
     if(!dispatchCancelable('deen:lesson-starting',detail)){
       blockedLessonStarts++;
       return false;
     }
     const out=LEGACY_START.call(this,stageId,...rest);
     lessonStarts++;
     const active=(()=>{try{return session||null}catch(_){return null}})();
     queueMicrotask(()=>dispatch('deen:lesson-started',{
       stageId:String(stageId||''),
       session:active,
       previousSession:before,
       started:!!active&&active!==before
     }));
     return out;
   };
   guardedStart.__deen9953=true;
   guardedStart.__deen9953Original=LEGACY_START;
   window.startStage=guardedStart;
   try{startStage=guardedStart}catch(_){}
 }

 if(typeof LEGACY_FINISH==='function'){
   const guardedFinish=function(...args){
     cancelAllQuestionJobs();
     const before=(()=>{try{return session||null}catch(_){return null}})();
     const stageId=String(before?.stage?.id||'');
     dispatch('deen:lesson-finishing',{session:before,stageId});
     const out=LEGACY_FINISH.apply(this,args);
     lessonFinishes++;
     queueMicrotask(()=>dispatch('deen:lesson-finished',{session:before,stageId}));
     return out;
   };
   guardedFinish.__deen9953=true;
   guardedFinish.__deen9953Original=LEGACY_FINISH;
   window.finishLesson=guardedFinish;
   try{finishLesson=guardedFinish}catch(_){}
 }

 if(typeof LEGACY_PATHS==='function'){
   const guardedPaths=function(...args){
     dispatch('deen:path-rendering',{count:pathRenders+1});
     const out=LEGACY_PATHS.apply(this,args);
     pathRenders++;
     queueMicrotask(()=>dispatch('deen:path-rendered',{count:pathRenders}));
     return out;
   };
   guardedPaths.__deen9953=true;
   guardedPaths.__deen9953Original=LEGACY_PATHS;
   window.renderPaths=guardedPaths;
   try{renderPaths=guardedPaths}catch(_){}
 }

 if(typeof LEGACY_RETURN_CARD==='function'){
   const guardedReturnCard=function(...args){
     // The card lives on the learn screen; skip it while another tab shows. navigate() runs updateUI,
     // which draws it again, when the learn screen comes back.
     const sc=document.getElementById('v5Return')?.closest('.screen');
     if(sc&&!sc.classList.contains('active'))return;
     dispatch('deen:return-card-rendering',{count:returnCardRenders+1});
     const out=LEGACY_RETURN_CARD.apply(this,args);
     returnCardRenders++;
     dispatch('deen:return-card-rendered',{count:returnCardRenders});
     return out;
   };
   guardedReturnCard.__deen9953=true;
   guardedReturnCard.__deen9953Original=LEGACY_RETURN_CARD;
   window.returnCard=guardedReturnCard;
   try{returnCard=guardedReturnCard}catch(_){}
 }

 if(typeof LEGACY_PROFILE_VIEW==='function'){
   const guardedProfileView=function(...args){
     dispatch('deen:profile-rendering',{count:profileRenders+1});
     const out=LEGACY_PROFILE_VIEW.apply(this,args);
     profileRenders++;
     dispatch('deen:profile-rendered',{count:profileRenders});
     return out;
   };
   guardedProfileView.__deen9953=true;
   guardedProfileView.__deen9953Original=LEGACY_PROFILE_VIEW;
   window.profileView=guardedProfileView;
   try{profileView=guardedProfileView}catch(_){}
 }

 if(typeof LEGACY_CEREMONY==='function'){
   const guardedCeremony=function(event,finish,...rest){
     dispatch('deen:ceremony-opening',{event});
     const out=LEGACY_CEREMONY.call(this,event,finish,...rest);
     ceremonies++;
     dispatch('deen:ceremony-opened',{event,count:ceremonies});
     return out;
   };
   guardedCeremony.__deen9953=true;
   guardedCeremony.__deen9953Original=LEGACY_CEREMONY;
   window.ceremony=guardedCeremony;
   try{ceremony=guardedCeremony}catch(_){}
 }

 if(typeof LEGACY_SECTION_RESULT==='function'){
   const guardedSectionResult=function(...args){
     let activeSession=null;
     try{activeSession=session||null}catch(_){}
     dispatch('deen:section-result-before',{session:activeSession});
     const out=LEGACY_SECTION_RESULT.apply(this,args);
     sectionResults++;
     dispatch('deen:section-result',{session:activeSession,count:sectionResults});
     return out;
   };
   guardedSectionResult.__deen9953=true;
   guardedSectionResult.__deen9953Original=LEGACY_SECTION_RESULT;
   window.showSectionFinalResult=guardedSectionResult;
   try{showSectionFinalResult=guardedSectionResult}catch(_){}
 }


 if(typeof LEGACY_SAVE_STATE==='function'){
   const guardedSaveState=function(...args){
     dispatch('deen:state-saving',{count:stateSaves+1});
     const out=LEGACY_SAVE_STATE.apply(this,args);
     stateSaves++;
     dispatch('deen:state-saved',{count:stateSaves,result:out});
     return out;
   };
   guardedSaveState.__deen9953=true;
   guardedSaveState.__deen9953Original=LEGACY_SAVE_STATE;
   window.saveState=guardedSaveState;
   try{saveState=guardedSaveState}catch(_){}
 }

 if(typeof LEGACY_COMMIT==='function'){
   const guardedCommit=function(...args){
     let activeSession=null;
     try{activeSession=session||null}catch(_){}
     dispatch('deen:commit-before',{session:activeSession,args});
     const out=LEGACY_COMMIT.apply(this,args);
     commits++;
     dispatch('deen:committed',{session:activeSession,args,result:out,count:commits});
     return out;
   };
   guardedCommit.__deen9953=true;
   guardedCommit.__deen9953Original=LEGACY_COMMIT;
   window.commit=guardedCommit;
   try{commit=guardedCommit}catch(_){}
 }

 if(typeof LEGACY_NEXT_QUESTION==='function'){
   const releaseAdvanceLock=()=>{
     advanceBusy=false;
     advanceSession=null;
     advanceIndex=-1;
     advanceKey='';
   };

   document.addEventListener('deen:question-rendered',releaseAdvanceLock);
   document.addEventListener('deen:lesson-result',releaseAdvanceLock);
   document.addEventListener('deen:lesson-closed',releaseAdvanceLock);

   const guardedNextQuestion=function(...args){
     let activeSession=null,index=0,key='';
     try{activeSession=session||null;index=Number(session?.index)||0;key=questionKey()}catch(_){}

     /*
       The legacy game-feel nextQuestion schedules the real advance ~110 ms
       later. Keep the authoritative boundary locked until the next render or
       result so manual clicks and old auto-advance timers cannot create a
       second transition lifecycle for the same question.
     */
     if(!activeSession||advanceBusy||activeSession?.transitioning===true){
       blockedQuestionAdvances++;
       return false;
     }

     advanceBusy=true;
     advanceSession=activeSession;
     advanceIndex=index;
     advanceKey=key;
     cancelAllQuestionJobs();
     dispatch('deen:question-advancing',{session:activeSession,index,key});

     let out;
     try{
       out=LEGACY_NEXT_QUESTION.apply(this,args);
       questionAdvances++;
     }catch(err){
       releaseAdvanceLock();
       throw err;
     }

     dispatch('deen:question-advance-requested',{session:activeSession,index,key,count:questionAdvances,result:out});

     // Defensive unlock only when the legacy transition failed to reach render/result.
     setTimeout(()=>{
       if(!advanceBusy||advanceSession!==activeSession)return;
       let live=null,liveIndex=-1,transitioning=false;
       try{live=session||null;liveIndex=Number(session?.index)||0;transitioning=session?.transitioning===true}catch(_){}
       if(live!==activeSession||liveIndex!==index||!transitioning)releaseAdvanceLock();
     },900);

     return out;
   };
   guardedNextQuestion.__deen9953=true;
   guardedNextQuestion.__deen9953Original=LEGACY_NEXT_QUESTION;
   window.nextQuestion=guardedNextQuestion;
   try{nextQuestion=guardedNextQuestion}catch(_){}
 }

 if(typeof LEGACY_CLOSE_LESSON==='function'){
   const guardedCloseLesson=function(...args){
     cancelAllQuestionJobs();
     let activeSession=null;
     try{activeSession=session||null}catch(_){}
     dispatch('deen:lesson-closing',{session:activeSession});
     const out=LEGACY_CLOSE_LESSON.apply(this,args);
     lessonCloses++;
     dispatch('deen:lesson-closed',{session:activeSession,count:lessonCloses,result:out});
     return out;
   };
   guardedCloseLesson.__deen9953=true;
   guardedCloseLesson.__deen9953Original=LEGACY_CLOSE_LESSON;
   window.closeLesson=guardedCloseLesson;
   try{closeLesson=guardedCloseLesson}catch(_){}
 }

 if(typeof LEGACY_NAVIGATE==='function'){
   const guardedNavigate=function(id,...args){
     cancelAllQuestionJobs();
     const requested=String(id||'');
     dispatch('deen:navigating',{id:requested});
     const out=LEGACY_NAVIGATE.call(this,id,...args);
     navigations++;
     let activeScreen='';
     try{activeScreen=document.querySelector('.screen.active')?.id||''}catch(_){}
     dispatch('deen:navigated',{id:requested,activeScreen,count:navigations,result:out});
     return out;
   };
   guardedNavigate.__deen9953=true;
   guardedNavigate.__deen9953Original=LEGACY_NAVIGATE;
   window.navigate=guardedNavigate;
   try{navigate=guardedNavigate}catch(_){}
 }

 if(typeof LEGACY_SETTINGS_PANEL==='function'){
   const guardedSettingsPanel=function(...args){
     dispatch('deen:settings-rendering',{count:settingsOpens+1});
     const out=LEGACY_SETTINGS_PANEL.apply(this,args);
     settingsOpens++;
     dispatch('deen:settings-rendered',{count:settingsOpens,result:out});
     return out;
   };
   guardedSettingsPanel.__deen9953=true;
   guardedSettingsPanel.__deen9953Original=LEGACY_SETTINGS_PANEL;
   window.settingsPanel=guardedSettingsPanel;
   try{settingsPanel=guardedSettingsPanel}catch(_){}
 }

 if(typeof LEGACY_START_REVIEW==='function'){
   const guardedStartReview=function(...args){
     if(window.DEEN_APP_LOCALE?.get?.()==='ar'&&!window.DEEN_ARABIC_PILOT?.ready)return window.DEEN_ARABIC_PILOT?.notice?.('AR_BANK_NOT_READY');
     let before=null;
     try{before=session||null}catch(_){}
     dispatch('deen:review-starting',{session:before,args});
     const out=LEGACY_START_REVIEW.apply(this,args);
     let active=null;
     try{active=session||null}catch(_){}
     const started=!!active&&active!==before&&active.review===true;
     if(started)reviewStarts++;
     dispatch('deen:review-started',{session:active,previousSession:before,args,started,count:reviewStarts,result:out});
     return out;
   };
   guardedStartReview.__deen9953=true;
   guardedStartReview.__deen9953Original=LEGACY_START_REVIEW;
   window.startSmartReview=guardedStartReview;
   try{startSmartReview=guardedStartReview}catch(_){}
 }

 
 if(typeof LEGACY_START_MACRO==='function'){
   const guardedStartMacro=function(stageId,...rest){
     if(window.DEEN_APP_LOCALE?.get?.()==='ar'&&!window.DEEN_ARABIC_PILOT?.ready)return window.DEEN_ARABIC_PILOT?.notice?.('AR_BANK_NOT_READY');
     cancelAllQuestionJobs();
     let before=null;
     try{before=session||null}catch(_){}
     const id=String(stageId||'');
     dispatch('deen:macro-stage-starting',{stageId:id,session:before});
     const out=LEGACY_START_MACRO.call(this,stageId,...rest);
     let active=null;
     try{active=session||null}catch(_){}
     const started=!!active&&active!==before&&active.macroStage===true;
     if(started)macroStarts++;
     dispatch('deen:macro-stage-started',{stageId:id,session:active,previousSession:before,started,count:macroStarts,result:out});
     return out;
   };
   guardedStartMacro.__deen9953=true;
   guardedStartMacro.__deen9953Original=LEGACY_START_MACRO;
   window.startMacroStage=guardedStartMacro;
   try{startMacroStage=guardedStartMacro}catch(_){}
 }

 for(const [name,original] of Object.entries(LEGACY_SECTION_FINALS)){
   if(typeof original!=='function')continue;
   const guardedSectionFinal=function(...args){
     cancelAllQuestionJobs();
     let before=null;
     try{before=session||null}catch(_){}
     const section=name==='startSectionFinal'?1:name==='startSection2Final'?2:3;
     dispatch('deen:section-final-starting',{name,section,session:before,args});
     const out=original.apply(this,args);
     let active=null;
     try{active=session||null}catch(_){}
     const started=!!active&&active!==before&&active.final===true;
     if(started)sectionFinalStarts++;
     dispatch('deen:section-final-started',{name,section,session:active,previousSession:before,args,started,count:sectionFinalStarts,result:out});
     return out;
   };
   guardedSectionFinal.__deen9953=true;
   guardedSectionFinal.__deen9953Original=original;
   window[name]=guardedSectionFinal;
 }

 if(typeof LEGACY_STREAK_PANEL==='function'){
   const guardedStreakPanel=function(...args){
     dispatch('deen:streak-rendering',{count:streakOpens+1});
     const out=LEGACY_STREAK_PANEL.apply(this,args);
     streakOpens++;
     dispatch('deen:streak-rendered',{count:streakOpens,result:out});
     return out;
   };
   guardedStreakPanel.__deen9953=true;
   guardedStreakPanel.__deen9953Original=LEGACY_STREAK_PANEL;
   window.streakPanel=guardedStreakPanel;
   try{streakPanel=guardedStreakPanel}catch(_){}
 }

 if(typeof LEGACY_SHOW_ENERGY==='function'){
   const guardedShowEnergy=function(...args){
     let beforeEnergy=null;
     try{beforeEnergy=Number(state?.energy)}catch(_){}
     dispatch('deen:energy-rendering',{count:energyOpens+1,beforeEnergy});
     const out=LEGACY_SHOW_ENERGY.apply(this,args);
     energyOpens++;
     let afterEnergy=null;
     try{afterEnergy=Number(state?.energy)}catch(_){}
     dispatch('deen:energy-rendered',{count:energyOpens,beforeEnergy,afterEnergy,result:out});
     return out;
   };
   guardedShowEnergy.__deen9953=true;
   guardedShowEnergy.__deen9953Original=LEGACY_SHOW_ENERGY;
   window.showEnergy=guardedShowEnergy;
   try{showEnergy=guardedShowEnergy}catch(_){}
 }

 if(typeof LEGACY_REWARD_AD==='function'){
   const guardedRewardAd=function(...args){
     let beforeEnergy=null;
     try{beforeEnergy=Number(state?.energy)}catch(_){}
     dispatch('deen:reward-ad-starting',{beforeEnergy,args});
     const out=LEGACY_REWARD_AD.apply(this,args);
     rewardAds++;
     let afterEnergy=null;
     try{afterEnergy=Number(state?.energy)}catch(_){}
     dispatch('deen:reward-ad-completed',{beforeEnergy,afterEnergy,args,count:rewardAds,result:out});
     return out;
   };
   guardedRewardAd.__deen9953=true;
   guardedRewardAd.__deen9953Original=LEGACY_REWARD_AD;
   window.rewardAd=guardedRewardAd;
   try{rewardAd=guardedRewardAd}catch(_){}
 }

if(typeof LEGACY_RENDER==='function'){
   const guardedRender=function(...args){
     /*
       One canonical render boundary. Pre-render cleanup/planning runs through
       deen:question-rendering; visual decorators run through question-rendered.
     */
     if(renderBusy)return false;
     renderBusy=true;
     cancelAllQuestionJobs();
     const nextEpoch=renderEpoch+1;
     dispatch('deen:question-rendering',{
       epoch:nextEpoch,
       index:(()=>{try{return Number(session?.index)||0}catch(_){return 0}})(),
       key:questionKey()
     });
     const renderLocale=window.DEEN_APP_LOCALE?.get?.()||'tr';
     if(!['tr','ar'].includes(renderLocale)){
       const translated=window.DEEN_CONTENT_LOCALE?.translateQuestion?.(session?.questions?.[session.index],renderLocale);
       if(!translated){renderBusy=false;window.DEEN_BOOT?.unavailable?.();return false;}
       // The translation is rebuilt from the source question: keep the marks of a repeated question, or its answer
       // would count towards the first-try score.
       const before=session.questions[session.index];
       for(const k of ['__deenReviewRetry','__deenReviewOriginId','__deenReviewQueuedAt','_adaptive'])if(before[k]!==undefined&&translated[k]===undefined)translated[k]=before[k];
       session.questions[session.index]=translated;
     }
     if(window.DEEN_APP_LOCALE?.get?.()==='ar'){
       const bank=window.DEEN_ARABIC_PILOT;
       const q=session?.questions?.[session.index];
       const translated=bank?.translateQuestion?.(q);
       if(!translated){renderBusy=false;bank?.notice?.(q?.id);return false}
       session.questions[session.index]=translated;
     }
     renderEpoch=nextEpoch;
     gradedEpoch=-1;
     lastGradeKey='';
     let out;
     try{
       out=LEGACY_RENDER.apply(this,args);
       renders++;
     }finally{
       renderBusy=false;
     }
     const epoch=renderEpoch;
     queueMicrotask(()=>dispatch('deen:question-rendered',{
       epoch,
       index:(()=>{try{return Number(session?.index)||0}catch(_){return 0}})(),
       key:questionKey()
     }));
     return out;
   };
   guardedRender.__deen9953=true;
   guardedRender.__deen9953Original=LEGACY_RENDER;
   window.renderQuestion=guardedRender;
   try{renderQuestion=guardedRender}catch(_){}
 }

 if(typeof LEGACY_COMPLETE==='function'){
   const guardedComplete=function(correct,q,...rest){
     /*
       completeQuestion mutates answered/correct/combo immediately. A double
       click or duplicated template callback therefore may grade one render
       epoch only once. Features that must run before grading use the canonical
       synchronous deen:question-grading event instead of wrapping this method.
     */
     let actualQuestion=q;
     try{actualQuestion=actualQuestion||session?.questions?.[Number(session?.index)||0]||null}catch(_){}
     const key=questionKey(actualQuestion);

     if(gradedEpoch===renderEpoch){
       blockedGrades++;
       return false;
     }

     gradedEpoch=renderEpoch;
     lastGradeKey=key;

     dispatch('deen:question-grading',{
       epoch:renderEpoch,
       key,
       correct:correct===true,
       combo:(()=>{try{return Number(session?.combo)||0}catch(_){return 0}})(),
       index:(()=>{try{return Number(session?.index)||0}catch(_){return 0}})(),
       question:actualQuestion
     });

     let out;
     try{
       out=LEGACY_COMPLETE.call(this,correct,q,...rest);
       completedGrades++;
     }catch(err){
       gradedEpoch=-1;
       lastGradeKey='';
       throw err;
     }

     const detail={
       epoch:renderEpoch,
       key,
       correct:correct===true,
       combo:(()=>{try{return Number(session?.combo)||0}catch(_){return 0}})(),
       index:(()=>{try{return Number(session?.index)||0}catch(_){return 0}})(),
       question:actualQuestion
     };
     queueMicrotask(()=>dispatch('deen:question-graded',detail));
     return out;
   };
   guardedComplete.__deen9953=true;
   guardedComplete.__deen9953Original=LEGACY_COMPLETE;
   window.completeQuestion=guardedComplete;
   try{completeQuestion=guardedComplete}catch(_){}
 }

 if(typeof LEGACY_RESULT==='function'){
   const guardedResult=function(...args){
     let activeSession=null;
     try{activeSession=session||null}catch(_){}
     dispatch('deen:lesson-result-before',{
       session:activeSession,
       correct:(()=>{try{return Number(activeSession?.correct)||0}catch(_){return 0}})(),
       total:(()=>{try{return Number(activeSession?.questions?.length)||0}catch(_){return 0}})()
     });
     const out=LEGACY_RESULT.apply(this,args);
     queueMicrotask(()=>dispatch('deen:lesson-result',{
       session:activeSession,
       correct:(()=>{try{return Number(activeSession?.correct)||0}catch(_){return 0}})(),
       total:(()=>{try{return Number(activeSession?.questions?.length)||0}catch(_){return 0}})()
     }));
     return out;
   };
   guardedResult.__deen9953=true;
   guardedResult.__deen9953Original=LEGACY_RESULT;
   window.showResult=guardedResult;
   try{showResult=guardedResult}catch(_){}
 }


 if(typeof LEGACY_UPDATE==='function'){
   const guardedUpdate=function(...args){
     const outer=uiDepth===0;
     if(outer)dispatch('deen:ui-updating',{count:uiUpdates+1});
     uiDepth++;
     let out;
     try{
       out=LEGACY_UPDATE.apply(this,args);
       if(outer)uiUpdates++;
     }finally{
       uiDepth=Math.max(0,uiDepth-1);
     }
     if(outer)queueMicrotask(()=>dispatch('deen:ui-updated',{count:uiUpdates}));
     return out;
   };
   guardedUpdate.__deen9953=true;
   guardedUpdate.__deen9953Original=LEGACY_UPDATE;
   window.updateUI=guardedUpdate;
   try{updateUI=guardedUpdate}catch(_){}
 }

 window.DEEN_RUNTIME_SCHEDULE={
   question:scheduleQuestion,
   cancel:cancelQuestionJobs,
   cancelAll:cancelAllQuestionJobs,
   snapshot:()=>({
     groups:questionJobs.size,
     cancelled:cancelledQuestionJobs,
     executed:executedQuestionJobs
   })
 };
 window.DEEN_RUNTIME_ARBITER={
   version:VERSION,
   snapshot:()=>({
     renderEpoch,
     gradedEpoch,
     lastGradeKey,
     renderBusy,
     blockedGrades,
     completedGrades,
     renders,
     renderGuarded:!!window.renderQuestion?.__deen9953,
     gradeGuarded:!!window.completeQuestion?.__deen9953,
     resultGuarded:!!window.showResult?.__deen9953,
     uiGuarded:!!window.updateUI?.__deen9953,
     uiDepth,
     uiUpdates,
     preRenderEvent:true,
     preGradeEvent:true,
     preResultEvent:true,
     uiLifecycleEvents:true,
     lessonStarts,
     blockedLessonStarts,
     lessonFinishes,
     pathRenders,
     startGuarded:!!window.startStage?.__deen9953,
     finishGuarded:!!window.finishLesson?.__deen9953,
     pathsGuarded:!!window.renderPaths?.__deen9953,
     lessonLifecycleEvents:true,
     pathLifecycleEvents:true,
     returnCardRenders,
     profileRenders,
     ceremonies,
     sectionResults,
     returnCardGuarded:!!window.returnCard?.__deen9953,
     profileGuarded:!!window.profileView?.__deen9953,
     ceremonyGuarded:!!window.ceremony?.__deen9953,
     sectionResultGuarded:!!window.showSectionFinalResult?.__deen9953,
     viewLifecycleEvents:true,
     sectionResultLifecycleEvents:true,
     leagueRenders,
     leagueGuarded:!!window.leagueView?.__deen9953,
     leagueLifecycleEvents:true,
     stateSaves,
     commits,
     saveGuarded:!!window.saveState?.__deen9953,
     commitGuarded:!!window.commit?.__deen9953,
     stateLifecycleEvents:true,
     commitLifecycleEvents:true,
     pendingQuestionJobGroups:questionJobs.size,
     cancelledQuestionJobs,
     executedQuestionJobs,
     staleQuestionGuard:true,
     questionAdvances,
     blockedQuestionAdvances,
     advanceBusy,
     advanceIndex,
     advanceKey,
     lessonCloses,
     navigations,
     settingsOpens,
     reviewStarts,
     macroStarts,
     sectionFinalStarts,
     streakOpens,
     energyOpens,
     rewardAds,
     nextGuarded:!!window.nextQuestion?.__deen9953,
     closeGuarded:!!window.closeLesson?.__deen9953,
     navigateGuarded:!!window.navigate?.__deen9953,
     settingsGuarded:!!window.settingsPanel?.__deen9953,
     reviewGuarded:!!window.startSmartReview?.__deen9953,
     macroGuarded:!!window.startMacroStage?.__deen9953,
     sectionFinalGuards:Object.fromEntries(Object.keys(LEGACY_SECTION_FINALS).map(name=>[name,!!window[name]?.__deen9953])),
     streakGuarded:!!window.streakPanel?.__deen9953,
     energyGuarded:!!window.showEnergy?.__deen9953,
     rewardAdGuarded:!!window.rewardAd?.__deen9953,
     flowLifecycleEvents:true,
     crossCutLifecycleEvents:true
   })
 };
})();


(()=>{
 if(window.__deenV9988RuntimeRegression)return;
 window.__deenV9988RuntimeRegression=true;
 const VERSION='9.10.9-RUNTIME-REGRESSION';
 const BUILD='9109wolfhd1';
 let last=null,runs=0;

 function checks(){
  const finals=['startSectionFinal','startSection2Final','startSection3Final'];
  return {
   renderOwner:!!window.renderQuestion?.__deen9953,
   gradeOwner:!!window.completeQuestion?.__deen9953,
   resultOwner:!!window.showResult?.__deen9953,
   uiOwner:!!window.updateUI?.__deen9953,
   startOwner:!!window.startStage?.__deen9953,
   finishOwner:!!window.finishLesson?.__deen9953,
   nextOwner:!!window.nextQuestion?.__deen9953,
   closeOwner:!!window.closeLesson?.__deen9953,
   navigateOwner:!!window.navigate?.__deen9953,
   reviewOwner:!!window.startSmartReview?.__deen9953,
   macroOwner:!!window.startMacroStage?.__deen9953,
   finalOwners:finals.every(name=>!!window[name]?.__deen9953),
   streakOwner:!!window.streakPanel?.__deen9953,
   energyOwner:!!window.showEnergy?.__deen9953,
   rewardOwner:!!window.rewardAd?.__deen9953,
   scheduler:typeof window.DEEN_RUNTIME_SCHEDULE?.question==='function',
   arbiter:window.DEEN_RUNTIME_ARBITER?.version==='9.9.93-RUNTIME-ARBITER',
   noLateRenderWrapper:!window.renderQuestion?.__v873&&!window.renderQuestion?.__v890&&!window.renderQuestion?.__v891,
   noLateStartWrapper:!window.startStage?.__v910LearningLoop,
   build:!window.DEEN_BUILD_ID||window.DEEN_BUILD_ID===(window.DEEN_BOOT?.build||BUILD)
  };
 }

 function run(){
  const values=checks(),failed=Object.entries(values).filter(([,ok])=>ok!==true).map(([name])=>name);
  last={version:VERSION,build:BUILD,at:Date.now(),run:++runs,pass:failed.length===0,failed,checks:values};
  document.documentElement.dataset.deenRuntimeRegression=last.pass?'pass':'fail';
  if(!last.pass)try{console.error('DEEN runtime regression guard failed',last)}catch(_){}
  return JSON.parse(JSON.stringify(last));
 }

 window.DEEN_RUNTIME_REGRESSION={
  version:VERSION,
  build:BUILD,
  run,
  snapshot:()=>last?JSON.parse(JSON.stringify(last)):run()
 };

 [0,250,1200,2500].forEach(ms=>setTimeout(run,ms));
})();

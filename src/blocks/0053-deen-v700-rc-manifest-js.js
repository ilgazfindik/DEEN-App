
(() => {
  if(window.__deenV700RCApplied)return;window.__deenV700RCApplied=true;
  const VERSION='7.0.0-rc.1',STATE_VERSION=17;
  window.DEEN_RELEASE_VERSION=VERSION;
  window.DEEN_RELEASE_CANDIDATE_VERSION=VERSION;
  document.title='DEEN v7.0 RC — Release Candidate';
  function ensureRC(s=state){
    if(!s||typeof s!=='object')return s;
    s.stateVersion=Math.max(STATE_VERSION,Number(s.stateVersion)||0);
    s.releaseCandidateMeta={
      version:VERSION,
      featureFreeze:true,
      productShell:'final',
      religiousExpertVerificationCompleted:false,
      religiousReleaseReady:false,
      commonCoreFirst:true,
      religiousContentPremiumLocked:false,
      ...(s.releaseCandidateMeta&&typeof s.releaseCandidateMeta==='object'?s.releaseCandidateMeta:{})
    };
    s.releaseCandidateMeta.version=VERSION;
    s.releaseCandidateMeta.featureFreeze=true;
    s.releaseCandidateMeta.religiousExpertVerificationCompleted=false;
    s.releaseCandidateMeta.religiousReleaseReady=false;
    if(s.productPolicy&&typeof s.productPolicy==='object'){
      s.productPolicy.version=VERSION;
      s.productPolicy.commonCoreFirst=true;
      s.productPolicy.askMadhhabOnboarding=false;
      s.productPolicy.religiousContentPremiumLocked=false;
    }
    return s;
  }
  document.addEventListener('deen:state-saving',()=>{ensureRC()});
  document.addEventListener('deen:state-saved',()=>{ensureRC()});
  document.addEventListener('deen:ui-updating',()=>{try{ensureRC()}catch(e){}});
  window.DEEN_RC={
    version:VERSION,
    stateVersion:STATE_VERSION,
    featureFreeze:true,
    invariant:()=>({
      release:window.DEEN_RELEASE_VERSION,
      stateVersion:Number(state?.stateVersion)||0,
      questions:Array.isArray(window.QUESTIONS)?QUESTIONS.length:0,
      uniqueQuestions:Array.isArray(window.QUESTIONS)?new Set(QUESTIONS.map(q=>q.id)).size:0,
      macroStages:window.DEEN_FIVE_STAGE?.all?.()?.length||75,
      compatibilityStages:Array.isArray(window.STAGES)?STAGES.length:0,
      commonCoreFirst:state?.productPolicy?.commonCoreFirst===true,
      askMadhhabOnboarding:state?.productPolicy?.askMadhhabOnboarding===false,
      religiousContentPremiumLocked:state?.productPolicy?.religiousContentPremiumLocked===false,
      religiousExpertVerificationCompleted:false,
      religiousReleaseReady:false
    })
  };
  ensureRC();try{saveState()}catch(e){};setTimeout(()=>{try{ensureRC();updateUI()}catch(e){}},120);
})();

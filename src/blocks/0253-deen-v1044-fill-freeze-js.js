
(()=>{
  if(window.__deenV1044FillFreeze)return;
  window.__deenV1044FillFreeze=true;

  const VERSION='10.4.4-FILL-FREEZE';
  const BUILD='9144fillfreeze1';
  let runs=0;
  let last=null;

  const frame=()=>document.querySelector('#lesson .question-frame');
  const currentQuestion=()=>{
    try{return session?.questions?.[Number(session?.index)||0]||null}catch(_){return null}
  };
  const isFill=()=>{
    const q=currentQuestion();
    const type=String(q?.activity_type||q?.question_type||q?.type||'').toLowerCase();
    return type?type==='fill_blank':!!frame()?.classList.contains('v1040-fill-interactive');
  };

  function inspect(reason='manual'){
    const f=frame();
    if(!f||!isFill()){
      last={version:VERSION,build:BUILD,at:Date.now(),run:++runs,reason,active:false,pass:true,failed:[],checks:{}};
      return {...last};
    }

    const feedbackVisible=!!document.getElementById('feedback')?.classList.contains('show');
    const graded=f.classList.contains('v1043-fill-graded')||f.classList.contains('v9945-feedback-mode');
    const area=document.getElementById('answerArea');
    const bank=f.querySelector('.v1039-fill-bank,.v1040-fill-bank');
    const check=f.querySelector('.v1039-fill-check,.v1040-fill-check');
    const slot=f.querySelector('.v1039-fill-slot,.v1040-fill-slot');
    const continueBtn=document.getElementById('continueBtn');
    const question=currentQuestion();
    const chipMode=Array.isArray(question?.options_tr)&&question.options_tr.length>0;
    const input=f.querySelector('.fill-input');

    const checks={
      renderer:f.dataset.deenFillRenderer===(chipMode?'core09-v1041':'core09-v1034'),
      /* typed fills share the interactive frame class since the design-system pass; what matters there is the input */
      interactive:chipMode?f.classList.contains('v1040-fill-interactive'):!!input,
      noABCD:f.querySelectorAll('#answerArea .option,#answerArea .option-badge').length===0,
      /* the blank is drawn inside the question text (or as .blank-slot), not as a separate slot element */
      slotPresent:chipMode?(!!slot||!!f.querySelector('.blank-slot,.deen-character-question-text')):!!input,
      pregradeBank:graded||(chipMode?!!bank:!!input),
      pregradeCheck:graded||(chipMode?!!check:!!area?.querySelector('.template-action')),
      chipCount:graded||(!chipMode?!!input:f.querySelectorAll('.v1039-fill-chip,.v1040-fill-chip').length>=2),
      dragCapable:graded||(!chipMode||[...f.querySelectorAll('.v1040-fill-chip')].every(el=>el.draggable===true)),
      feedbackVisible:!graded||feedbackVisible,
      /* graded: the answer area is either gone or kept on screen but locked (v9.9.59 keeps the word bank visible) */
      answerLocked:!graded||!area||getComputedStyle(area).display==='none'||getComputedStyle(area).pointerEvents==='none',
      continueReady:!graded||(
        !!continueBtn &&
        continueBtn.disabled===false &&
        /(?:devam|continue|متابعة)/i.test(continueBtn.textContent||'')
      ),
      handoffRuntime:typeof window.DEEN_FILL_FEEDBACK_HANDOFF?.snapshot==='function',
      arbiter:!!window.completeQuestion?.__deen9953&&!!window.nextQuestion?.__deen9953
    };

    const failed=Object.entries(checks).filter(([,ok])=>ok!==true).map(([name])=>name);
    last={
      version:VERSION,
      build:BUILD,
      at:Date.now(),
      run:++runs,
      reason,
      active:true,
      graded,
      mode:chipMode?'chip':'typed',
      pass:failed.length===0,
      failed,
      checks,
      renderer:f.dataset.deenFillRenderer||null,
      deploy:String(window.__DEEN_DEPLOY_ID__||'')
    };

    document.documentElement.dataset.deenFillFreeze=last.pass?'pass':'fail';
    if(!last.pass){
      try{console.error('DEEN fill freeze regression failed',last)}catch(_){}
    }
    return JSON.parse(JSON.stringify(last));
  }

  function scheduled(reason,detail){
    const run=()=>inspect(reason);
    if(window.DEEN_RUNTIME_SCHEDULE?.question){
      window.DEEN_RUNTIME_SCHEDULE.question('v1044-fill-freeze-'+reason,detail||{},run,{raf:true,delays:[80]});
    }else{
      requestAnimationFrame(run);
      setTimeout(run,80);
    }
  }

  document.addEventListener('deen:question-rendered',e=>scheduled('rendered',e?.detail));
  document.addEventListener('deen:question-graded',e=>scheduled('graded',e?.detail));
  document.addEventListener('deen:fill-feedback-ready',e=>scheduled('feedback-ready',e?.detail));
  document.addEventListener('deen:question-advancing',()=>{document.documentElement.dataset.deenFillFreeze='idle'});

  window.DEEN_FILL_FREEZE={
    version:VERSION,
    build:BUILD,
    frozen:true,
    inspect,
    snapshot:()=>last?JSON.parse(JSON.stringify(last)):inspect('snapshot')
  };
})();

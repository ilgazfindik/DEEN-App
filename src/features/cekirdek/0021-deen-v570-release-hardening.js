
/* DEEN v5.7.0 RC
   Release hardening only. No Learning Path redesign and no religious-content edits. */
(() => {
  window.DEEN_RELEASE_VERSION='6.0.0-section3';

  const PRIMARY_KEY='deen_v4_1_state';
  const LAST_GOOD_KEY='deen_v57_last_good_state';
  const BEFORE_IMPORT_KEY='deen_v57_before_import';
  const MAX_BACKUP_BYTES=2_000_000;
  // New units (U16-U30, assets/learn/units-plus.js) register after the boot-time sanitize; their progress is kept too.
  const baseStageIds=new Set(STAGES.map(s=>s.id)),PLUS_STAGE_ID=/^U(?:1[6-9]|2[0-9]|30)-S0[1-7]$/;
  const validStageIds={has:id=>baseStageIds.has(id)||PLUS_STAGE_ID.test(id)};
  // Question packs (e.g. the U01 pilot) register after this layer and after the boot-time sanitize,
  // so a snapshot Set would silently wipe their mistakes and spaced-review history on every save.
  const QUESTION_ID_PATTERN=/^DEEN-U(?:0[1-9]|1[0-9]|2[0-9]|30)-S\d{2}-[A-Z0-9-]{1,24}$/;
  let questionIdCache=null,questionIdCount=-1;
  const validQuestionIds={has(id){
    if(QUESTION_ID_PATTERN.test(id))return true;
    if(questionIdCount!==QUESTIONS.length){questionIdCache=new Set(QUESTIONS.map(q=>q.id));questionIdCount=QUESTIONS.length}
    return questionIdCache.has(id);
  }};

  function finite(n,fallback=0,min=-Infinity,max=Infinity){
    n=Number(n);return Number.isFinite(n)?Math.max(min,Math.min(max,n)):fallback;
  }
  function uniqueValid(arr,set,cap=5000){
    if(!Array.isArray(arr))return[];
    return [...new Set(arr.filter(x=>typeof x==='string'&&set.has(x)))].slice(0,cap);
  }
  function safeObj(x){return x&&typeof x==='object'&&!Array.isArray(x)?x:{}}

  function sanitizeState(s){
    s=safeObj(s);
    s.completed=uniqueValid(s.completed,validStageIds,210);
    s.mistakes=uniqueValid(s.mistakes,validQuestionIds,1000);
    s.energy=finite(s.energy,30,0,30);
    s.xp=finite(s.xp,0,0,100_000_000);
    s.streak=finite(s.streak,0,0,100_000);
    s.currency=finite(s.currency,0,0,100_000_000);
    s.dailyGoal=[1,2,3].includes(Number(s.dailyGoal))?Number(s.dailyGoal):2;
    s.minutes=[5,10,15].includes(Number(s.minutes))?Number(s.minutes):10;

    const scores={};
    for(const[id,v]of Object.entries(safeObj(s.stageScores))){
      if(validStageIds.has(id))scores[id]=finite(v,0,0,100);
    }
    s.stageScores=scores;

    const attempts={};
    for(const[k,v]of Object.entries(safeObj(s.stageAttempts))){
      if(/^\d{4}-\d{2}-\d{2}:U\d{2}-S\d{2}$/.test(k)||/^\d{4}-\d{2}-\d{2}:SMART$/.test(k)){
        attempts[k]=finite(v,0,0,1000);
      }
    }
    s.stageAttempts=attempts;

    const review={};
    for(const[id,r0]of Object.entries(safeObj(s.reviewSchedule))){
      if(!validQuestionIds.has(id))continue;
      const r=safeObj(r0);
      const lastSeen=finite(r.lastSeen,0,0,Number.MAX_SAFE_INTEGER);
      const nextReview=finite(r.nextReview,0,0,Number.MAX_SAFE_INTEGER);
      const inferredStability=(lastSeen&&nextReview>lastSeen)?Math.max(0,Math.min(60,(nextReview-lastSeen)/DAY)):0;
      review[id]={
        lastSeen,
        nextReview,
        correctCount:finite(r.correctCount,0,0,100000),
        wrongCount:finite(r.wrongCount,0,0,100000),
        stability:finite(r.stability,inferredStability,0,60),
        recent:Array.isArray(r.recent)?r.recent.slice(-10).map(x=>x?1:0):[]
      };
    }
    s.reviewSchedule=review;

    const lessonHistory={};
    for(const[stage,ids]of Object.entries(safeObj(s.lessonHistory))){
      if(validStageIds.has(stage))lessonHistory[stage]=uniqueValid(ids,validQuestionIds,20);
    }
    s.lessonHistory=lessonHistory;

    s.history=Array.isArray(s.history)?s.history.slice(-2000).filter(h=>h&&typeof h==='object'):[];
    s.achievements=Array.isArray(s.achievements)?[...new Set(s.achievements.filter(x=>typeof x==='string'))].slice(0,200):[];
    s.celebratedUnits=Array.isArray(s.celebratedUnits)?[...new Set(s.celebratedUnits.filter(x=>/^U(?:0[1-9]|1[0-9]|2[0-9]|30)$/.test(x)))]:[];
    s.celebratedSections=Array.isArray(s.celebratedSections)?[...new Set(s.celebratedSections.filter(x=>x===1||x===2||x===3))]:[];

    s.settings={sound:true,animation:true,haptic:false,reducedMotion:false,...safeObj(s.settings)};
    for(const k of ['sound','animation','haptic','reducedMotion'])s.settings[k]=!!s.settings[k];

    s.profile={name:'Yolcu',frame:false,goldPath:false,...safeObj(s.profile)};
    if(typeof s.profile.name!=='string'||!s.profile.name.trim())s.profile.name='Yolcu';
    s.profile.name=s.profile.name.slice(0,60);

    s.sectionFinal={...DEFAULT_STATE.sectionFinal,...safeObj(s.sectionFinal)};
    s.section2Final={...DEFAULT_STATE.sectionFinal,...safeObj(s.section2Final)};
    s.section3Final={...DEFAULT_STATE.sectionFinal,...safeObj(s.section3Final)};
    for(const f of [s.sectionFinal,s.section2Final,s.section3Final]){
      f.completed=!!f.completed;
      f.bestScore=finite(f.bestScore,0,0,100);
      f.attempts=finite(f.attempts,0,0,100000);
      f.lastKnowledge=finite(f.lastKnowledge,0,0,100);
      f.lastRetention=finite(f.lastRetention,0,0,100);
      if(typeof f.rank!=='string')f.rank='';
    }

    s.streakMeta={
      lastStudyDate:null,currentStreak:s.streak||0,longestStreak:s.streak||0,
      streakFreeze:0,weeklyActivity:{},freezeDates:[],legacyCarry:false,
      ...safeObj(s.streakMeta)
    };
    s.streakMeta.currentStreak=finite(s.streakMeta.currentStreak,s.streak,0,100000);
    s.streakMeta.longestStreak=Math.max(s.streakMeta.currentStreak,finite(s.streakMeta.longestStreak,s.streak,0,100000));
    s.streakMeta.streakFreeze=finite(s.streakMeta.streakFreeze,0,0,100);
    s.streakMeta.weeklyActivity=safeObj(s.streakMeta.weeklyActivity);
    s.streakMeta.freezeDates=Array.isArray(s.streakMeta.freezeDates)?[...new Set(s.streakMeta.freezeDates.filter(x=>typeof x==='string'))].slice(-500):[];

    s.league={week:week(),xp:0,tier:0,history:[],...safeObj(s.league)};
    s.league.xp=finite(s.league.xp,0,0,100_000_000);
    s.league.tier=finite(s.league.tier,0,0,TIERS.length-1);
    s.league.history=Array.isArray(s.league.history)?s.league.history.slice(-20):[];

    s.retention={version:1,weeklyClaims:[],streakRewards:[],lifetimeQuestsCompleted:0,lifetimeWeeklyGoals:0,...safeObj(s.retention)};
    s.retention.weeklyClaims=Array.isArray(s.retention.weeklyClaims)?[...new Set(s.retention.weeklyClaims.filter(x=>typeof x==='string'))].slice(-100):[];
    s.retention.streakRewards=Array.isArray(s.retention.streakRewards)?[...new Set(s.retention.streakRewards.map(Number).filter(Number.isFinite))]:[];
    s.retention.lifetimeQuestsCompleted=finite(s.retention.lifetimeQuestsCompleted,0,0,1_000_000);
    s.retention.lifetimeWeeklyGoals=finite(s.retention.lifetimeWeeklyGoals,0,0,1_000_000);

    s.dailyQuests=safeObj(s.dailyQuests);
    s.onboarded=!!s.onboarded;
    s.premium=!!s.premium;
    // v6.3.3 persistence migration: durable spaced-repetition state.
    s.stateVersion=Math.max(10,Number(s.stateVersion)||0);
    delete s.__recoveredFromBackup;
    return s;
  }

  const V570_BASE_MIGRATE=migrate;
  migrate=function(s,existing=true){
    return sanitizeState(V570_BASE_MIGRATE(safeObj(s),existing));
  };

  const V570_BASE_SAVE=saveState;
  saveState=function(){
    // Admin full reset must not resurrect deleted progress on pagehide/beforeunload.
    if(window.__DEEN_FULL_RESET_PENDING__===true)return false;
    try{
      state=sanitizeState(state);
      const raw=JSON.stringify(state);
      if(raw.length>MAX_BACKUP_BYTES){
        console.warn('DEEN state is unusually large:',raw.length);
      }
      storageSet(LAST_GOOD_KEY,raw);
      storageSet(PRIMARY_KEY,raw);
      return true;
    }catch(e){
      console.error('DEEN save failed',e);
      try{V570_BASE_SAVE()}catch(_){}
      return false;
    }
  };

  // If boot recovered a corrupt primary save from last-good, immediately heal primary storage.
  if(state.__recoveredFromBackup){
    delete state.__recoveredFromBackup;
    state=migrate(state,true);
    saveState();
    setTimeout(()=>toast('Kayıt kurtarıldı. Son sağlam ilerleme geri yüklendi.'),50);
  }else{
    state=migrate(state,true);
    saveState();
  }

  // Stronger import validation and sanitization.
  importProgress=async function(file){
    if(!file)return;
    try{
      if(Number(file.size)>MAX_BACKUP_BYTES)throw Error('Too large');
      const text=await file.text();
      const p=JSON.parse(text),candidate=p?.state||p;
      if(!candidate||typeof candidate!=='object'||Array.isArray(candidate))throw Error('Invalid root');
      if(p?.app&&!['DEEN','Ilnura'].includes(p.app))throw Error('Wrong app');
      if(!Array.isArray(candidate.completed)||!Number.isFinite(Number(candidate.xp??NaN)))throw Error('Invalid completed');
      if(candidate.mistakes!=null&&!Array.isArray(candidate.mistakes))throw Error('Invalid mistakes');
      if(candidate.stageScores!=null&&(typeof candidate.stageScores!=='object'||Array.isArray(candidate.stageScores)))throw Error('Invalid scores');
      if(!confirm('Mevcut ilerleme yedeklenerek içe aktarılan kayıtla değiştirilsin mi?'))return;
      storageSet(BEFORE_IMPORT_KEY,JSON.stringify(state));
      state=migrate({...JSON.parse(JSON.stringify(DEFAULT_STATE)),...candidate},true);
      saveState();
      closeSheet();updateUI();toast('İlerleme yedeği güvenli biçimde içe aktarıldı.');
    }catch(e){
      console.warn('Invalid DEEN import',e);
      toast((window.DEEN_APP_LOCALE?.get?.()||'tr')==='tr'?'Yedek okunamadı. Ilnura’dan aldığın yedek dosyasını seç.':'Yedek okunamadı. Geçerli bir DEEN JSON dosyası seç.');
    }
  };

  // Clearer offline U03 wording. Never substitute generated pronunciation.
  // The central pre-start boundary makes this guard apply even when later
  // multi-lesson orchestration handles the stage.
  function v570VerifiedMediaStartGuard(event){
    const id=event?.detail?.stageId;
    if(id==='U03-S03'&&window.DEEN_VERIFIED_MEDIA&&!DEEN_VERIFIED_MEDIA.isReady()){
      sheet('İnternet bağlantısı gerekiyor',
        '<p>Dinle ve Tanı aşaması resmî DiyanetTV kaynağını kullanır.</p>'+
        '<p>Bağlantı geldiğinde tekrar deneyebilirsin. Yapay/TTS dinî telaffuz kullanılmaz ve enerji harcanmaz.</p>'+
        list('Öğrenme yoluna dön',"closeSheet();navigate('learnScreen')",'←')
      );
      event.preventDefault();
    }
  }
  document.addEventListener('deen:lesson-starting',v570VerifiedMediaStartGuard);

  // Persist at lifecycle boundaries without changing gameplay.
  addEventListener('pagehide',()=>{try{saveState()}catch(e){}});
  addEventListener('beforeunload',()=>{try{saveState()}catch(e){}});

  // Lightweight release diagnostics; invisible to production UI.
  function releaseAudit(){
    const qids=new Set(QUESTIONS.map(q=>q.id)),sids=new Set(STAGES.map(s=>s.id));
    const mediaQs=QUESTIONS.filter(q=>q.asset_requirement==='audio_shahada_verified');
    return{
      release:window.DEEN_RELEASE_VERSION,
      questions:QUESTIONS.length,
      uniqueQuestionIds:qids.size,
      uniqueQuestionText:new Set(QUESTIONS.map(q=>q.question_tr)).size,
      stages:STAGES.length,
      uniqueStageIds:sids.size,
      units:new Set(STAGES.map(s=>s.unit)).size,
      mediaQuestions:mediaQs.length,
      stateVersion:state.stateVersion,
      saveBytes:JSON.stringify(state).length,
      currentStage:(window.DEEN_RETURN_FLOW?.current?.()||null),
      due:(window.DEEN_RETURN_FLOW?.due?.()||0)
    };
  }

  window.DEEN_RELEASE={
    sanitize:x=>sanitizeState(JSON.parse(JSON.stringify(x||{}))),
    audit:()=>releaseAudit(),
    save:()=>saveState(),
    stateKey:PRIMARY_KEY,
    backupKey:LAST_GOOD_KEY
  };

  // Version copy only; no layout change.
  try{
    const footer=document.querySelector('#profileScreenBody .v5-footer-note');
    if(footer)footer.innerHTML='DEEN 6.1.0 · Kısım 3 İbadet<br>XP bir dinî yeterlilik veya ibadet ölçüsü değildir.';
  }catch(e){}
})();


(() => {
  if(window.__deenV650DailyJourneyApplied)return;
  window.__deenV650DailyJourneyApplied=true;
  const VERSION='6.5.1',STATE_VERSION=13;
  window.DEEN_DAILY_JOURNEY_VERSION=VERSION;
  window.DEEN_RELEASE_VERSION=VERSION;
  document.title='DEEN v6.5.1 — Günlük Yolculuk';

  const safeObj=x=>x&&typeof x==='object'&&!Array.isArray(x)?x:{};
  const finite=(n,f=0,min=0,max=1e9)=>{n=Number(n);return Number.isFinite(n)?Math.max(min,Math.min(max,n)):f};
  const clone650=x=>{try{return JSON.parse(JSON.stringify(x))}catch(e){return x}};
  function ensureJourney(s=state){
    const j={version:VERSION,days:{},claimedDates:[],history:[],...safeObj(s.dailyJourneyMeta)};
    j.days=safeObj(j.days);
    j.claimedDates=Array.isArray(j.claimedDates)?[...new Set(j.claimedDates.filter(x=>/^\d{4}-\d{2}-\d{2}$/.test(x)))].slice(-120):[];
    j.history=Array.isArray(j.history)?j.history.filter(x=>x&&typeof x==='object').slice(-120):[];
    const keys=Object.keys(j.days).filter(x=>/^\d{4}-\d{2}-\d{2}$/.test(x)).sort().slice(-120),clean={};
    for(const k of keys){const r=safeObj(j.days[k]);clean[k]={createdAt:finite(r.createdAt,Date.now()),claimed:!!r.claimed,claimedAt:finite(r.claimedAt,0),xpReward:finite(r.xpReward,10,0,100),sparklesReward:finite(r.sparklesReward,3,0,100),warmupFirst:!!r.warmupFirst};}
    j.days=clean;j.version=VERSION;s.dailyJourneyMeta=j;s.dailyJourneyVersion=VERSION;s.stateVersion=Math.max(STATE_VERSION,Number(s.stateVersion)||0);return s;
  }
  function rec(date=day()){ensureJourney();return state.dailyJourneyMeta.days[date]??=( {createdAt:Date.now(),claimed:false,claimedAt:0,xpReward:10,sparklesReward:3,warmupFirst:false} )}
  function todayHistory(date=day()){return (state.history||[]).filter(h=>h&&h.date===date)}
  function progressionKeys(date=day()){
    const set=new Set();for(const h of todayHistory(date)){if(h.review||!deenLessonPassed(h))continue;const k=h.macroStage?`${h.macroStage}:${h.macroLesson||1}`:(h.stage||'learning');set.add(k)}return [...set]
  }
  function reviewSessions(date=day()){return todayHistory(date).filter(h=>!!h.review)}
  function dueCount(){
    try{window.DEEN_ADAPTIVE?.balance?.();const eligible=new Set(window.DEEN_ADAPTIVE?.eligible?.()||[]),now=Date.now();return Object.entries(state.reviewSchedule||{}).filter(([id,r])=>eligible.has(id)&&Number(r?.nextReview)>0&&Number(r.nextReview)<=now).length}catch(e){return 0}
  }
  function reviewPlanCount(){try{return Number(window.DEEN_ADAPTIVE?.plan?.('quick',null,5)?.summary?.count)||0}catch(e){return 0}}
  function pendingFinal(){
    try{if(typeof finalUnlocked==='function'&&finalUnlocked()&&!state.sectionFinal?.completed)return{kind:'final',title:'Temeller Ustalığı',detail:'Kısım 1 finali · 20 soru',action:'startSectionFinal()'}}catch(e){}
    try{if(typeof final2Unlocked==='function'&&final2Unlocked()&&!state.section2Final?.completed)return{kind:'final',title:'İman Ustalığı',detail:'Kısım 2 finali · 25 soru',action:'startSection2Final()'}}catch(e){}
    try{if(window.DEEN_SECTION3?.finalUnlocked?.()&&!state.section3Final?.completed)return{kind:'final',title:'İbadet Temelleri Ustalığı',detail:'Kısım 3 finali · 25 soru',action:'startSection3Final()'}}catch(e){}
    return null;
  }
  function currentLearning(){
    const d=window.DEEN_FIVE_STAGE?.current?.();if(d){const m=window.DEEN_FIVE_STAGE.meta(d.id)||{};return{kind:'lesson',title:d.title,detail:`${d.role} · Mini ders ${Math.min(d.lessons,(Number(m.completedLessons)||0)+1)}/${d.lessons}`,action:`startMacroStage('${d.id}')`,macroId:d.id,role:d.role}}
    return pendingFinal();
  }
  function status(date=day()){
    ensureJourney();const r=rec(date),prog=progressionKeys(date),reviews=reviewSessions(date),next=currentLearning();
    const requested=Math.max(1,Math.min(3,Number(state.dailyGoal)||2));
    const courseHasLearning=!!next;
    const lessonTarget=courseHasLearning?requested:0;
    const lessons=Math.min(prog.length,lessonTarget),reviewDone=reviews.length>0,due=dueCount();
    if(!r.warmupFirst&&prog.length===0&&reviews.length===0&&due>=8){r.warmupFirst=true}
    const complete=lessons>=lessonTarget&&reviewDone;
    const total=lessonTarget+1,done=lessons+(reviewDone?1:0);
    return{date,lessonTarget,lessons,progressionUnique:prog.length,reviewDone,reviewSessions:reviews.length,due,reviewAvailable:reviewPlanCount()>0,nextLearning:next,warmupFirst:r.warmupFirst,complete,total,done,claimed:r.claimed,reward:{xp:r.xpReward,sparkles:r.sparklesReward}};
  }
  function steps(st=status()){
    const a=[];for(let i=1;i<=st.lessonTarget;i++)a.push({key:'lesson'+i,type:'lesson',label:'Ders '+i,small:'Yeni ilerleme',done:st.lessons>=i});
    const review={key:'review',type:'review',label:'Hatırla',small:'5 soru',done:st.reviewDone};
    const ordered=st.warmupFirst?[review,...a]:[...a,review];let currentSet=false;
    for(const x of ordered){x.current=!x.done&&!currentSet;if(x.current)currentSet=true}
    return ordered;
  }
  function nextAction(st=status()){
    const ss=steps(st),cur=ss.find(x=>x.current);
    if(!cur)return{kind:'done',label:'ÖĞRENME YOLUNA DÖN',action:'DEEN_SHOW_PATH()',title:'Bugünün yolculuğu tamamlandı.',detail:'Bugün için zorunlu bir adım kalmadı. Daha fazlası tamamen isteğe bağlı.'};
    if(cur.type==='review'){
      if(st.reviewAvailable)return{kind:'review',label:st.warmupFirst&&!st.lessons?'5 SORULUK ISINMA':'5 SORULUK HATIRLAMA',action:"startSmartReview('quick')",title:st.warmupFirst&&!st.lessons?'Önce hafızanı ısıt.':'Şimdi bilgiyi sabitle.',detail:st.due?`${st.due} soruyu tekrar etme zamanı; en önemlilerini seçtik.`:'5 soruluk kısa bir tekrar, öğrendiklerini aklında tutmana yardım eder.'};
      if(st.nextLearning)return{kind:'lesson',label:'DERSLE DEVAM ET',action:st.nextLearning.action,title:'Tekrar planı dersinden sonra oluşacak.',detail:st.nextLearning.title+' · '+st.nextLearning.detail};
      return{kind:'empty',label:'ÖĞRENME YOLUNA DÖN',action:'DEEN_SHOW_PATH()',title:'Tekrar planı için önce öğrenme geçmişi gerekiyor.',detail:'İlk öğrenme oturumundan sonra kişisel hafıza planın oluşur.'};
    }
    if(st.nextLearning)return{kind:st.nextLearning.kind,label:st.nextLearning.kind==='final'?'FİNALE GİR':'SIRADAKİ MİNİ DERS',action:st.nextLearning.action,title:st.nextLearning.kind==='final'?st.nextLearning.title:'Bugünkü yeni öğrenmeye devam et.',detail:st.nextLearning.title+' · '+st.nextLearning.detail};
    if(st.reviewAvailable)return{kind:'review',label:'HIZLI TEKRAR',action:"startSmartReview('quick')",title:'Yeni içerik tamamlandı.',detail:'Bugün kısa bir tekrar yaparak hafızanı canlı tutabilirsin.'};
    return{kind:'done',label:'YOLA DÖN',action:'DEEN_SHOW_PATH()',title:'Bugünkü öğrenme hazır.',detail:'Kaldığın noktadan devam edebilirsin.'};
  }
  function evaluate(date=day(),notify=true){
    ensureJourney();const st=status(date),r=rec(date);if(!st.complete||r.claimed)return{claimed:false,status:st};
    r.claimed=true;r.claimedAt=Date.now();if(!state.dailyJourneyMeta.claimedDates.includes(date))state.dailyJourneyMeta.claimedDates.push(date);
    const xp=typeof award==='function'?award(r.xpReward):(state.xp=(state.xp||0)+r.xpReward,r.xpReward);state.currency=(state.currency||0)+r.sparklesReward;
    const row={date,at:r.claimedAt,progressionSessions:st.progressionUnique,reviewSessions:st.reviewSessions,xp,sparkles:r.sparklesReward};state.dailyJourneyMeta.history=[...state.dailyJourneyMeta.history,row].slice(-120);
    if(notify&&typeof toast==='function')toast(`Günlük yolculuk tamamlandı · +${xp} XP · +${r.sparklesReward} Pırıltı`);
    try{saveState()}catch(e){}return{claimed:true,reward:{xp,sparkles:r.sparklesReward},status:status(date)};
  }
  function journeyHtml(){
    const st=status(),ss=steps(st),act=nextAction(st),q=window.DEEN_RETENTION?.daily?.()||{done:0},weekly=window.DEEN_RETENTION?.weekly?.()||{days:0,goal:5};
    const completed=st.complete,headline=completed?'Bugünün yolculuğu tamamlandı.':act.title;
    const copy=completed?'Yeni öğrenme ve hatırlama hedefin tamam. Bugün daha fazla oturum yapman gerekmiyor.':act.detail;
    const stepHtml=ss.map((x,i)=>`<div class="v650-step ${x.done?'done':x.current?'current':''}"><i>${x.done?'✓':i+1}</i><b>${esc(x.label)}</b><small>${esc(x.small)}</small></div>`).join('');
    const cta=completed?primary('ÖĞRENME YOLUNA DÖN',"navigate('learnScreen')"):primary(act.label,act.action);
    return `<section class="lp-return v650-journey ${completed?'v650-complete':''}"><div class="v650-head"><div><span class="v5-kicker">BUGÜNKÜ YOLCULUK</span></div><div class="v650-plan-badge">${st.done}/${st.total}</div></div><h1>${esc(headline)}</h1><p>${esc(copy)}</p><div class="v650-steps" style="--v650-count:${Math.max(1,ss.length)}">${stepHtml}</div>${cta}<div class="v650-foot"><span>Görevler <b>${q.done||0}/3</b></span><span>Haftalık ritim <b>${Math.min(weekly.days||0,weekly.goal||5)}/${weekly.goal||5}</b></span>${st.due?`<span><b>${st.due}</b> tekrar</span>`:''}</div><div class="v650-soft">Ödüller yalnız öğrenme oturumları içindir; ibadetin kendisi puanlanmaz. Günlük plan bittikten sonra devam etmek isteğe bağlıdır.</div></section>`;
  }
  document.addEventListener('deen:return-card-rendered',()=>{try{evaluate(day(),false);const host=$('v5Return');if(host){host.innerHTML=journeyHtml();const stats=$('v5Stats');if(stats?.parentNode&&stats.nextElementSibling!==host)stats.after(host);const streak=$('v622StreakPanel');if(streak?.parentNode&&host.nextElementSibling!==streak)host.after(streak)}}catch(e){console.warn('V6.5.1 daily journey render',e)}});

  document.addEventListener('deen:committed',()=>{try{evaluate(day(),true)}catch(e){console.warn('V6.5.1 journey commit',e)}});

  function decorateResult(){
    const host=$('v5ResultExtra');if(!host||host.querySelector('.v650-result-loop'))return;const st=status(),ss=steps(st),next=nextAction(st),box=document.createElement('div');box.className='v650-result-loop';
    box.innerHTML=`<div class="row"><b>Bugünkü yolculuk</b><span>${st.done}/${st.total}</span></div><div class="v650-mini-track">${ss.map(x=>`<i class="${x.done?'done':x.current?'current':''}"></i>`).join('')}</div><p>${st.complete?'Bugünkü plan tamamlandı; bundan sonrası isteğe bağlı.':esc(next.title)}</p>`;host.append(box);
  }
  document.addEventListener('deen:lesson-result',()=>{try{evaluate(day(),true);decorateResult()}catch(e){console.warn('V6.5.1 result loop',e)}});
  document.addEventListener('deen:section-result',()=>{try{evaluate(day(),true);decorateResult()}catch(e){}});

  const BASE_MIGRATE=typeof migrate==='function'?migrate:null;
  if(BASE_MIGRATE)migrate=function(...args){return ensureJourney(BASE_MIGRATE.apply(this,args))};
  document.addEventListener('deen:state-saving',()=>{ensureJourney()});

  window.DEEN_DAILY_JOURNEY={
    version:VERSION,stateVersion:STATE_VERSION,status:(date=day())=>clone650(status(date)),steps:(date=day())=>clone650(steps(status(date))),next:(date=day())=>clone650(nextAction(status(date))),evaluate:(date=day(),notify=false)=>clone650(evaluate(date,notify)),progressionKeys:(date=day())=>[...progressionKeys(date)],reviewSessions:(date=day())=>reviewSessions(date).length,html:()=>journeyHtml()
  };
  window.DEEN_DAILY_JOURNEY_QA={
    version:VERSION,stateVersion:STATE_VERSION,snapshot:(date=day())=>({status:clone650(status(date)),steps:clone650(steps(status(date))),next:clone650(nextAction(status(date))),record:clone650(rec(date))}),sameLessonFarmSafe:(date=day())=>progressionKeys(date).length<=todayHistory(date).filter(h=>!h.review).length
  };
  ensureJourney();try{saveState()}catch(e){}setTimeout(()=>{try{updateUI();returnCard()}catch(e){console.warn('V6.5.1 init',e)}},90);
})();

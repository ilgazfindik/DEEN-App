
(()=>{
  if(window.__deenV10913AdminPanel)return;
  window.__deenV10913AdminPanel=true;

  const VERSION='10.9.15';
  const BUILD='9216adminbadges1';
  const sectionMax=n=>Math.min(units().length,n*5);

  function clone(v){try{return JSON.parse(JSON.stringify(v))}catch(_){return v}}
  function retireLegacyAdmin(){
    try{document.getElementById('deenAdminOverlay')?.remove()}catch(_){}
    try{document.getElementById('deenAdminTrigger')?.remove()}catch(_){}
  }
  function units(){try{return Array.from({length:U.length},(_,i)=>uid(i+1))}catch(_){return Array.from({length:15},(_,i)=>'U'+String(i+1).padStart(2,'0'))}}
  function stageList(){try{return Array.isArray(STAGES)?STAGES:[]}catch(_){return[]}}
  function finalState(n){
    const key=n===1?'sectionFinal':n===2?'section2Final':'section3Final';
    if(!state[key]||typeof state[key]!=='object'){
      state[key]={attempts:0,bestScore:0,completed:false,rank:null,lastKnowledge:0,lastRetention:0};
    }
    return state[key];
  }
  function refreshRuntime(){
    try{window.DEEN_FIVE_STAGE?.sync?.()}catch(_){}
    try{renderPaths?.()}catch(_){}
    try{updateUI?.()}catch(_){}
    try{returnCard?.()}catch(_){}
    try{window.DEEN_PROFILE_COMPANION_SYNC?.apply?.()}catch(_){}
    try{window.DEEN_BADGE_ART?.hydrate?.(document)}catch(_){}
  }
  function persist(message){
    try{saveState?.()}catch(_){}
    refreshRuntime();
    render();
    notify(message);
  }
  function notify(message){
    const el=document.getElementById('deenAdminMessage');
    if(!el)return;
    el.textContent=message||'Tamamlandı.';
    el.classList.add('show');
    clearTimeout(notify.t);
    notify.t=setTimeout(()=>el.classList.remove('show'),2600);
  }
  function ensureArrays(){
    if(!Array.isArray(state.completed))state.completed=[];
    if(!state.stageScores||typeof state.stageScores!=='object')state.stageScores={};
    if(!Array.isArray(state.celebratedUnits))state.celebratedUnits=[];
    if(!Array.isArray(state.celebratedSections))state.celebratedSections=[];
    if(!Array.isArray(state.achievements))state.achievements=[];
    if(!Array.isArray(state.history))state.history=[];
    state.profile=state.profile&&typeof state.profile==='object'?state.profile:{};
    state.streakMeta=state.streakMeta&&typeof state.streakMeta==='object'?state.streakMeta:{};
  }
  function completeStages(filter){
    ensureArrays();
    const list=stageList().filter(filter);
    const done=new Set(state.completed);
    for(const s of list){
      done.add(s.id);
      state.stageScores[s.id]=100;
    }
    state.completed=[...done];
    return list.length;
  }
  function completeThrough(maxUnit){
    const count=completeStages(s=>Number(String(s.unit||'').slice(1))<=maxUnit);
    const doneUnits=units().slice(0,maxUnit);
    state.celebratedUnits=[...new Set([...(state.celebratedUnits||[]),...doneUnits])];
    return count;
  }
  function passFinal(n){
    const f=finalState(n);
    f.attempts=Math.max(1,Number(f.attempts)||0);
    f.bestScore=100;
    f.completed=true;
    f.rank='ALTIN USTALIK';
    f.lastKnowledge=100;
    f.lastRetention=100;
    state.celebratedSections=[...new Set([...(state.celebratedSections||[]),n])];
  }
  function passSection(n){
    ensureArrays();
    const max=sectionMax(n);
    const count=completeThrough(max);
    for(let i=1;i<=Math.min(3,n);i++)passFinal(i);
    persist('Kısım '+n+' tamamlandı · '+count+' teknik aşama %100.');
  }
  // Everything that is kept about the given technical stages: results, the mini lessons of the visible stages built on them,
  // which questions were seen, and their places in the review. Without the mini lessons a stage looked finished again.
  function clearStageRuntime(ids){
    const set=new Set(ids),us=new Set([...set].map(id=>String(id).slice(0,3)));
    for(const key of ['stageLessonMeta','stageAttemptCounts'])if(state[key]&&typeof state[key]==='object')for(const id of set)delete state[key][id];
    if(state.stageAttempts&&typeof state.stageAttempts==='object'){
      for(const key of Object.keys(state.stageAttempts)){
        if([...set].some(id=>key===id||key.endsWith(':'+id)))delete state.stageAttempts[key];
      }
    }
    let macros=[];try{macros=window.DEEN_FIVE_STAGE?.all?.()||[]}catch(_){}
    if(state.macroStageMeta&&typeof state.macroStageMeta==='object')for(const d of macros)if((d.legacyIds||[]).some(id=>set.has(id)))delete state.macroStageMeta[d.id];
    if(state.unitPedagogyMeta&&typeof state.unitPedagogyMeta==='object')for(const u of us)delete state.unitPedagogyMeta[u];
    const mine=q=>set.has(String(q).replace(/^DEEN-/,'').slice(0,7));
    if(state.reviewSchedule&&typeof state.reviewSchedule==='object')for(const q of Object.keys(state.reviewSchedule))if(mine(q))delete state.reviewSchedule[q];
    if(Array.isArray(state.mistakes))state.mistakes=state.mistakes.filter(q=>!mine(q));
  }
  // After a reset the smaller progress is the wanted one, also in the account.
  function keepReset(){try{window.DEEN_ACCOUNT?.force?.()}catch(_){}}
  function resetSection(n,{all=false}={}){
    ensureArrays();
    n=Math.max(1,Math.min(9,Number(n)||1));
    const minUnit=all?1:(n-1)*5+1;
    const maxUnit=units().length;
    const affectedStages=stageList().filter(s=>{
      const u=Number(String(s.unit||'').slice(1));
      return u>=minUnit&&u<=maxUnit;
    });
    const affectedIds=new Set(affectedStages.map(s=>s.id));
    const affectedUnits=new Set(units().filter(u=>Number(u.slice(1))>=minUnit));

    state.completed=state.completed.filter(id=>!affectedIds.has(id));
    for(const id of affectedIds)delete state.stageScores[id];
    clearStageRuntime([...affectedIds]);

    state.celebratedUnits=(state.celebratedUnits||[]).filter(u=>!affectedUnits.has(u));
    state.history=(state.history||[]).filter(h=>{
      const u=Number(String(h?.unit||'').slice(1));
      return !Number.isFinite(u)||u<minUnit;
    });

    for(let i=n;i<=3;i++){
      const f=finalState(i);
      Object.assign(f,{attempts:0,bestScore:0,completed:false,rank:null,lastKnowledge:0,lastRetention:0});
    }
    state.celebratedSections=(state.celebratedSections||[]).filter(x=>Number(x)<n);

    keepReset();
    persist(all
      ? 'Tüm bölüm ilerlemesi sıfırlandı.'
      : 'Kısım '+n+' ve sonraki kısımlar sıfırlandı.');
  }
  function passAll(){
    ensureArrays();
    const count=completeThrough(units().length);
    passFinal(1);passFinal(2);passFinal(3);
    persist('Tüm içerik tamamlandı · '+count+' teknik aşama %100 · 3 final geçti.');
  }
  function passSelectedStage(){
    const id=document.getElementById('deenAdminStage')?.value;
    const s=stageList().find(x=>x.id===id);
    if(!s)return notify('Aşama bulunamadı.');
    completeStages(x=>x.id===id);
    persist(id+' %100 tamamlandı.');
  }
  function resetSelectedStage(){
    const id=document.getElementById('deenAdminStage')?.value;
    if(!id)return;
    ensureArrays();
    state.completed=state.completed.filter(x=>x!==id);
    delete state.stageScores[id];
    clearStageRuntime([id]);keepReset();
    persist(id+' geri alındı.');
  }
  let adminPreviewRevision=0;
  function startSelectedStage(){
    const id=document.getElementById('deenAdminStage')?.value;
    if(!id)return;
    close();
    const prev=previewMode,revision=adminPreviewRevision;
    try{
      previewMode=true;
      if(typeof preview==='function')preview(id);
      else if(typeof startStage==='function')startStage(id);
    }finally{
      setTimeout(()=>{if(revision===adminPreviewRevision)try{previewMode=prev}catch(_){}},0);
    }
  }
  function passSelectedUnit(){
    const u=document.getElementById('deenAdminUnit')?.value;
    if(!u)return;
    const count=completeStages(s=>s.unit===u);
    state.celebratedUnits=[...new Set([...(state.celebratedUnits||[]),u])];
    persist(u+' tamamlandı · '+count+' aşama %100.');
  }
  function resetSelectedUnit(){
    const u=document.getElementById('deenAdminUnit')?.value;
    if(!u)return;
    ensureArrays();
    const ids=new Set(stageList().filter(s=>s.unit===u).map(s=>s.id));
    state.completed=state.completed.filter(id=>!ids.has(id));
    ids.forEach(id=>delete state.stageScores[id]);
    clearStageRuntime([...ids]);keepReset();
    state.celebratedUnits=state.celebratedUnits.filter(x=>x!==u);
    persist(u+' ilerlemesi geri alındı.');
  }
  function passOneFinal(n){
    ensureArrays();passFinal(n);persist('Kısım '+n+' finali Altın Ustalık olarak geçti.');
  }
  function resetFinal(n){
    const f=finalState(n);
    Object.assign(f,{attempts:0,bestScore:0,completed:false,rank:null,lastKnowledge:0,lastRetention:0});
    state.celebratedSections=(state.celebratedSections||[]).filter(x=>x!==n);
    persist('Kısım '+n+' finali sıfırlandı.');
  }
  function unlockBadges(){
    ensureArrays();
    let defs=[];
    try{defs=badges().map(b=>({id:b.id,name:b.name,desc:b.desc}))}catch(_){
      defs=(window.DEEN_BADGE_ART?.ids||[]).map(id=>({id,name:id,desc:'Başarı rozeti'}));
    }
    const ids=defs.map(b=>b.id);
    const before=new Set(state.achievements||[]);
    const newly=defs.filter(b=>!before.has(b.id));
    state.achievements=[...new Set([...(state.achievements||[]),...ids])];
    try{saveState?.()}catch(_){}
    refreshRuntime();
    close();

    // Admin action is also a visual QA path: always replay the real reward UI,
    // even if these IDs were persisted by an earlier broken admin build.
    setTimeout(()=>{
      try{
        for(const b of defs){
          celebrate({
            type:'achievement',
            id:b.id,
            name:b.name,
            title:'Yeni rozet · '+b.name,
            detail:b.desc,
            adminPreview:true
          });
        }
        runCelebrations?.();
      }catch(err){
        console.error('DEEN admin badge showcase',err);
      }
    },90);

    setTimeout(()=>{
      try{window.DEEN_BADGE_ART?.hydrate?.(document)}catch(_){}
      try{if(document.querySelector('.screen.active')?.id==='profileScreen')profileView?.()}catch(_){}
    },140);

    return{unlocked:ids.length,newly:newly.map(b=>b.id),replayed:defs.length};
  }
  function clearBadges(){
    state.achievements=[];
    try{saveState?.()}catch(_){}
    refreshRuntime();
    render();
    notify('Admin tarafından açılan achievement kayıtları temizlendi.');
  }
  function setEnergy(maxOnly=false){
    ensureArrays();
    state.energy=30;
    state.lastEnergyAt=Date.now();
    if(!maxOnly)state.premium=true;
    persist(maxOnly?'Enerji 30/30 yapıldı.':'Sınırsız enerji açıldı (admin premium flag).');
  }
  function normalEnergy(){
    state.premium=false;
    state.energy=Math.min(30,Math.max(0,Number(state.energy)||30));
    persist('Normal enerji sistemi geri açıldı.');
  }
  function addCurrency(value){
    state.currency=Math.max(0,Number(value)||0);
    persist('Pırıltı: '+state.currency);
  }
  function addXP(value){
    state.xp=Math.max(0,Number(value)||0);
    persist('XP: '+state.xp);
  }
  function setStreak(value){
    ensureArrays();
    const n=Math.max(0,Number(value)||0);
    state.streak=n;
    state.streakMeta.currentStreak=n;
    state.streakMeta.longestStreak=Math.max(n,Number(state.streakMeta.longestStreak)||0);
    // Without a day of study the app would end the streak at once.
    const today=day();state.streakMeta.lastStudyDate=n?today:null;
    if(n)(state.streakMeta.weeklyActivity=state.streakMeta.weeklyActivity&&typeof state.streakMeta.weeklyActivity==='object'?state.streakMeta.weeklyActivity:{})[today]=1;
    try{localStorage.removeItem('deen_streak_guard')}catch(_){}
    persist('Seri: '+n+' gün.');
  }
  function previewUnlock(on){
    adminPreviewRevision++;
    try{previewMode=!!on}catch(_){}
    refreshRuntime(); // Re-render actual stage paths and UI after unlock mode changes.
    render();
    notify(on?'Tüm kilitler geçici açıldı.':'Normal kilit sistemi geri açıldı.');
  }
  function clearProgress(){
    if(!confirm('Tüm dersler, finaller, XP, seri, rozetler ve tekrar listesi sıfırlansın mı? Profil, dil, Pırıltı ve şehir kalır.'))return;
    ensureArrays();
    clearStageRuntime(stageList().map(s=>s.id));
    Object.assign(state,{completed:[],stageScores:{},celebratedUnits:[],celebratedSections:[],achievements:[],history:[],stageAttempts:{},macroStageMeta:{},unitPedagogyMeta:{},reviewSchedule:{},mistakes:[],questionAnalytics:{},dailyQuests:{},xp:0,streak:0});
    Object.assign(state.streakMeta,{currentStreak:0,longestStreak:0,lastStudyDate:null,weeklyActivity:{},freezeDates:[]});
    if(state.league&&typeof state.league==='object')state.league.xp=0;
    for(const n of [1,2,3])Object.assign(finalState(n),{attempts:0,bestScore:0,completed:false,rank:null,lastKnowledge:0,lastRetention:0});
    for(const k of ['deen_streak_guard','deen_streak_quest_v1','deen_intro_seen_v1','ds-streak-last'])try{localStorage.removeItem(k)}catch(_){}
    keepReset();
    persist('İlerleme sıfırlandı; profil, Pırıltı ve şehir korundu.');
  }
  function clearCity(){
    if(!confirm('Şehir, külliye, süsler, envanter, bahçe ve dükkânlar sıfırlansın mı? Dersler ve Pırıltı kalır.'))return;
    try{window.DEEN_CITY?.close?.()}catch(_){}
    if(state.marketMeta&&typeof state.marketMeta==='object'){delete state.marketMeta.city;delete state.marketMeta.kulliye}
    for(const k of ['deen_city_pub_v1','deen_city_help_v1'])try{localStorage.removeItem(k)}catch(_){}
    keepReset();
    persist('Şehir sıfırlandı.');
  }
  async function fullReset(){
    const signed=!!window.DEEN_ACCOUNT?.signedIn?.();
    if(!confirm('HER ŞEYİ SIFIRLA: Bu cihazdaki profil, ders ilerlemesi, rozetler, şehir, dil seçimi ve ayarlar silinsin mi?'+(signed?' Hesabındaki ilerleme kopyası da silinecek (hesabın kalır).':'')+' Başlangıçta tekrar dil seçip kayıt/giriş ekranını göreceksin.'))return;
    // The copy in the account comes first: left there, it would bring everything back at the next sign-in.
    if(signed){
      notify('Hesaptaki kopya siliniyor…');
      let ok=false;try{ok=await window.DEEN_ACCOUNT.wipe()}catch(_){}
      if(!ok){notify('Hesaptaki kopya silinemedi, hiçbir şey sıfırlanmadı. İnterneti kontrol edip yeniden dene.');return}
    }
    // Prevent pagehide/beforeunload saveState from restoring deleted progress.
    window.__DEEN_FULL_RESET_PENDING__=true;
    // Remove all keys of this app, including the locale gate preference. Never clear all of github.io storage (other apps
    // may share origin). In particular DO NOT saveState() after clearing: that would restore old data.
    // The developer switch stays, so that this panel can be opened again.
    for(const store of [window.localStorage,window.sessionStorage]){
      try{
        const keys=[];
        for(let i=0;i<store.length;i++){
          const key=store.key(i);
          if(key&&/^(deen|ds|ilnura)(?:[_-]|$)/i.test(key)&&!/^deen_dev_mode/.test(key))keys.push(key);
        }
        for(const key of keys)store.removeItem(key);
      }catch(e){console.warn('[DEEN admin] local reset storage',e)}
    }
    // The iPhone app keeps a second copy and brings it back when the storage looks lost. This mark says it was wanted.
    try{localStorage.setItem('deen_cloud_native','1')}catch(_){}
    close();
    // A full reload starts the real language -> account -> onboarding sequence.
    // Strip previewAccount/build and any URL flags so the normal entry flow runs.
    window.location.replace(window.location.pathname);
    // The iPhone app does not always load the page again by itself.
    setTimeout(()=>{try{window.location.reload()}catch(_){}},2500);
  }
  function openEntry(reset=false){
    close();
    if(reset){
      try{state.onboarded=false;state.onboardingVersion=0;saveState?.()}catch(_){}
    }
    try{window.DEEN_PREMIUM_ONBOARDING?.render?.(0)}
    catch(_){try{onboarding?.(0)}catch(__){}}
  }
  function go(screen){
    close();
    try{navigate?.(screen)}catch(_){}
  }
  function audit(){
    let result={};
    try{
      result={
        badge:window.DEEN_BADGE_AUDIT?.run?.()||null,
        runtime:window.DEEN_RUNTIME_ARBITER?.snapshot?.()||window.DEEN_RUNTIME_REGRESSION?.snapshot?.()||null,
        admin:snapshot()
      };
    }catch(e){result={error:String(e?.message||e)}}
    const box=document.getElementById('deenAdminJson');
    if(box){box.textContent=JSON.stringify(result,null,2);box.classList.add('show')}
  }
  async function copyState(){
    try{
      await navigator.clipboard.writeText(JSON.stringify(state,null,2));
      notify('State JSON panoya kopyalandı.');
    }catch(_){notify('Panoya kopyalama desteklenmedi.')}
  }
  function snapshot(){
    ensureArrays();
    return{
      version:VERSION,build:BUILD,
      stages:{completed:state.completed.length,total:stageList().length},
      finals:[1,2,3].map(n=>!!finalState(n).completed),
      achievements:state.achievements.length,
      xp:Number(state.xp)||0,
      currency:Number(state.currency)||0,
      energy:state.premium?'∞':Number(state.energy)||0,
      streak:Number(state.streak)||0,
      preview:!!previewMode,
      onboarded:!!state.onboarded
    };
  }

  function optionsStage(){
    return stageList().map(s=>'<option value="'+s.id+'">'+s.id+' · '+String(s.title||s.kind||'Aşama')+'</option>').join('');
  }
  function optionsUnit(){
    const names=Array.isArray(window.U)?window.U:(typeof U!=='undefined'?U:[]);
    return units().map((u,i)=>'<option value="'+u+'">'+u+' · '+String(names[i]||('Ünite '+(i+1)))+'</option>').join('');
  }
  function ensureDialog(){
    let d=document.getElementById('deenAdminPanelV2');
    if(d)return d;
    d=document.createElement('dialog');
    d.id='deenAdminPanelV2';
    d.innerHTML='<div class="deen-admin-shell"><div class="deen-admin-head"><div><b>DEEN ADMIN</b><small>P · DEVELOPER CONTROL CENTER</small></div><button class="deen-admin-close" type="button" aria-label="Admin panelini kapat">×</button></div><div class="deen-admin-body" id="deenAdminBody"></div></div>';
    document.body.appendChild(d);
    d.querySelector('.deen-admin-close').onclick=close;
    d.addEventListener('cancel',e=>{e.preventDefault();close()});
    d.addEventListener('click',event=>{
      const b=event.target.closest('[data-admin]');
      if(!b)return;
      const a=b.dataset.admin;
      const arg=b.dataset.arg;
      const fn=actions[a];
      if(fn)fn(arg);
    });
    return d;
  }
  function render(){
    const d=ensureDialog(),body=d.querySelector('#deenAdminBody');
    const s=snapshot();
    body.innerHTML=
      '<div id="deenAdminMessage"></div>'+
      '<div class="deen-admin-status">'+
        '<div class="deen-admin-stat"><strong>'+s.stages.completed+'/'+s.stages.total+'</strong><span>AŞAMA</span></div>'+
        '<div class="deen-admin-stat"><strong>'+s.achievements+'/'+(()=>{try{return badges().length}catch(_){return 20}})()+'</strong><span>ROZET</span></div>'+
        '<div class="deen-admin-stat"><strong>'+s.xp+'</strong><span>XP</span></div>'+
        '<div class="deen-admin-stat"><strong>'+s.energy+'</strong><span>ENERJİ</span></div>'+
      '</div>'+
      '<section class="deen-admin-section"><h3>HIZLI İLERLEME</h3><div class="deen-admin-grid">'+
        '<button class="deen-admin-btn primary" data-admin="passAll">TÜM BÖLÜMLERİ GEÇ</button>'+
        '<button class="deen-admin-btn warn" data-admin="resetAllSections">TÜM BÖLÜMLERİ SIFIRLA</button>'+
        '<button class="deen-admin-btn" data-admin="passSection" data-arg="1">KISIM 1’İ GEÇ</button>'+
        '<button class="deen-admin-btn warn" data-admin="resetSection" data-arg="1">KISIM 1’İ SIFIRLA</button>'+
        '<button class="deen-admin-btn" data-admin="passSection" data-arg="2">KISIM 2’Yİ GEÇ</button>'+
        '<button class="deen-admin-btn warn" data-admin="resetSection" data-arg="2">KISIM 2’Yİ SIFIRLA</button>'+
        '<button class="deen-admin-btn" data-admin="passSection" data-arg="3">KISIM 3’Ü GEÇ</button>'+
        '<button class="deen-admin-btn warn" data-admin="resetSection" data-arg="3">KISIM 3’Ü SIFIRLA</button>'+
        (units().length>15?[4,5,6].filter(n=>units().length>(n-1)*5).map(n=>'<button class="deen-admin-btn" data-admin="passSection" data-arg="'+n+'">KISIM '+n+' GEÇ</button><button class="deen-admin-btn warn" data-admin="resetSection" data-arg="'+n+'">KISIM '+n+' SIFIRLA</button>').join(''):'')+
        '<button class="deen-admin-btn gold" data-admin="unlockBadges">TÜM ROZETLERİ AÇ</button>'+
        '<button class="deen-admin-btn '+(s.preview?'gold':'dark')+'" data-admin="previewUnlock" data-arg="'+(s.preview?'0':'1')+'">'+(s.preview?'KİLİTLERİ NORMALLEŞTİR':'TÜM KİLİTLERİ AÇ')+'</button>'+
      '</div></section>'+
      '<section class="deen-admin-section"><h3>TEK AŞAMA KONTROLÜ</h3>'+
        '<select class="deen-admin-select" id="deenAdminStage">'+optionsStage()+'</select><div class="deen-admin-grid">'+
        '<button class="deen-admin-btn primary" data-admin="passStage">SEÇİLİ AŞAMAYI GEÇ</button>'+
        '<button class="deen-admin-btn" data-admin="startStage">AŞAMAYI AÇ / BAŞLAT</button>'+
        '<button class="deen-admin-btn warn" data-admin="resetStage">AŞAMAYI GERİ AL</button>'+
        '<button class="deen-admin-btn dark" data-admin="goLearn">ÖĞREN EKRANINA DÖN</button>'+
      '</div></section>'+
      '<section class="deen-admin-section"><h3>ÜNİTE KONTROLÜ</h3>'+
        '<select class="deen-admin-select" id="deenAdminUnit">'+optionsUnit()+'</select><div class="deen-admin-grid">'+
        '<button class="deen-admin-btn primary" data-admin="passUnit">SEÇİLİ ÜNİTEYİ GEÇ</button>'+
        '<button class="deen-admin-btn warn" data-admin="resetUnit">ÜNİTEYİ GERİ AL</button>'+
      '</div></section>'+
      '<section class="deen-admin-section"><h3>FİNAL / USTALIK</h3><div class="deen-admin-grid">'+
        '<button class="deen-admin-btn gold" data-admin="passFinal" data-arg="1">KISIM 1 FİNALİNİ GEÇ</button>'+
        '<button class="deen-admin-btn warn" data-admin="resetFinal" data-arg="1">FINAL 1 SIFIRLA</button>'+
        '<button class="deen-admin-btn gold" data-admin="passFinal" data-arg="2">KISIM 2 FİNALİNİ GEÇ</button>'+
        '<button class="deen-admin-btn warn" data-admin="resetFinal" data-arg="2">FINAL 2 SIFIRLA</button>'+
        '<button class="deen-admin-btn gold" data-admin="passFinal" data-arg="3">KISIM 3 FİNALİNİ GEÇ</button>'+
        '<button class="deen-admin-btn warn" data-admin="resetFinal" data-arg="3">FINAL 3 SIFIRLA</button>'+
      '</div></section>'+
      '<section class="deen-admin-section"><h3>EKONOMİ / TEST DEĞERLERİ</h3><div class="deen-admin-grid">'+
        '<button class="deen-admin-btn primary" data-admin="unlimitedEnergy">SINIRSIZ ENERJİ</button>'+
        '<button class="deen-admin-btn" data-admin="maxEnergy">ENERJİ 30/30</button>'+
        '<button class="deen-admin-btn" data-admin="currencyMax">999.999 PIRILTI</button>'+
        '<button class="deen-admin-btn" data-admin="xp5000">5.000 XP</button>'+
        '<button class="deen-admin-btn" data-admin="xp50000">50.000 XP</button>'+
        '<button class="deen-admin-btn" data-admin="streak100">100 GÜN SERİ</button>'+
        '<button class="deen-admin-btn dark" data-admin="normalEnergy">NORMAL ENERJİ</button>'+
        '<button class="deen-admin-btn warn" data-admin="clearBadges">ROZETLERİ KİLİTLE</button>'+
      '</div></section>'+
      '<section class="deen-admin-section"><h3>GİRİŞ / NAVİGASYON</h3><div class="deen-admin-grid">'+
        '<button class="deen-admin-btn" data-admin="entry">GİRİŞ EKRANINA DÖN</button>'+
        '<button class="deen-admin-btn" data-admin="resetOnboarding">ONBOARDING’İ BAŞTAN AÇ</button>'+
        '<button class="deen-admin-btn" data-admin="profile">PROFİLE GİT</button>'+
        '<button class="deen-admin-btn" data-admin="goLearn">ÖĞREN EKRANINA GİT</button>'+
      '</div><p class="deen-admin-note">“Giriş ekranına dön” mevcut progress’i silmez. “Onboarding’i baştan aç” sadece onboarding tamamlandı bayrağını sıfırlar.</p></section>'+
      '<section class="deen-admin-section"><h3>QA / STATE</h3><div class="deen-admin-grid">'+
        '<button class="deen-admin-btn" data-admin="audit">ROZET + RUNTIME AUDIT</button>'+
        '<button class="deen-admin-btn" data-admin="copyState">STATE JSON KOPYALA</button>'+
        '<button class="deen-admin-btn warn" data-admin="clearProgress">İLERLEMEYİ SIFIRLA</button>'+
        '<button class="deen-admin-btn warn" data-admin="clearCity">ŞEHRİ SIFIRLA</button>'+
        '<button class="deen-admin-btn warn" data-admin="fullReset">HER ŞEYİ SIFIRLA</button>'+
      '</div><pre class="deen-admin-json" id="deenAdminJson"></pre></section>';
    return d;
  }
  // The panel is a developer tool: it only opens when developer mode is on (see index.html: ?dev=1, ten quick taps in the top-left corner, or localhost).
  const devOk=()=>{try{return !!window.__DEEN_DEV_MODE__}catch(_){return false}};
  function open(){
    if(!devOk())return;
    retireLegacyAdmin();
    try{document.getElementById('v5Sheet')?.open&&document.getElementById('v5Sheet').close()}catch(_){}
    const d=render();
    if(!d.open)d.showModal();
  }
  function close(){
    const d=document.getElementById('deenAdminPanelV2');
    if(d?.open)d.close();
  }
  function toggle(){if(!devOk())return;document.getElementById('deenAdminPanelV2')?.open?close():open()}

  const actions={
    passAll,
    unlockBadges,
    clearBadges,
    passSection:n=>passSection(Number(n)),
    resetSection:n=>resetSection(Number(n)),
    resetAllSections:()=>resetSection(1,{all:true}),
    previewUnlock:v=>previewUnlock(v==='1'),
    passStage:passSelectedStage,
    resetStage:resetSelectedStage,
    startStage:startSelectedStage,
    passUnit:passSelectedUnit,
    resetUnit:resetSelectedUnit,
    passFinal:n=>passOneFinal(Number(n)),
    resetFinal:n=>resetFinal(Number(n)),
    unlimitedEnergy:()=>setEnergy(false),
    maxEnergy:()=>setEnergy(true),
    normalEnergy,
    currencyMax:()=>addCurrency(999999),
    xp5000:()=>addXP(5000),
    xp50000:()=>addXP(50000),
    streak100:()=>setStreak(100),
    entry:()=>openEntry(false),
    resetOnboarding:()=>openEntry(true),
    profile:()=>go('profileScreen'),
    goLearn:()=>go('learnScreen'),
    audit,
    copyState,
    clearProgress,
    clearCity,
    fullReset
  };

  retireLegacyAdmin();
  setTimeout(retireLegacyAdmin,150);
  setTimeout(retireLegacyAdmin,950);

  document.addEventListener('keydown',event=>{
    if(event.defaultPrevented||event.ctrlKey||event.metaKey||event.altKey)return;
    const t=event.target;
    if(t&&(['INPUT','TEXTAREA','SELECT'].includes(t.tagName)||t.isContentEditable))return;
    if(String(event.key||'').toLowerCase()!=='p')return;
    event.preventDefault();
    toggle();
  },true);

  window.DEEN_ADMIN={
    authoritative:true,version:VERSION,build:BUILD,open,close,toggle,render,snapshot,
    passAll,passSection,resetSection,passFinal:passOneFinal,
    passStage:id=>{const s=stageList().find(x=>x.id===id);if(!s)return false;completeStages(x=>x.id===id);persist(id+' tamamlandı.');return true},
    passUnit:u=>{const count=completeStages(s=>s.unit===u);persist(u+' · '+count+' aşama tamamlandı.');return count},
    unlockBadges,
    entry:()=>openEntry(false),
    onboarding:()=>openEntry(true),
    audit
  };
  document.documentElement.dataset.deenAdmin='v10915';
})();

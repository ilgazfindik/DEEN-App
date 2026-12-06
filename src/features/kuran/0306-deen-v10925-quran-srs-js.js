
(()=>{
  if(window.__deenV10925QuranSrs)return;
  window.__deenV10925QuranSrs=true;

  const HOUR=60*60*1000;
  const DAY=24*HOUR;
  const OUTCOMES=['again','hard','good','easy'];
  const SURAH_NAMES={fatiha:'Fâtiha',ikhlas:'İhlâs',falaq:'Felak',nas:'Nâs',kawthar:'Kevser',asr:'Asr'};
  let reviewSession=null;

  const qstate=()=>DEEN_QURAN?.ensureState?.()||state.quranJourney;
  const num=(v,f=0)=>Number.isFinite(Number(v))?Number(v):f;
  const iso=t=>new Date(t).toISOString();
  const nowMs=()=>Date.now();
  const clone=v=>JSON.parse(JSON.stringify(v));
  const esc=v=>String(v??'').replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));

  function ensureMeta(id,n){
    const q=qstate();
    const a=q?.progress?.surahs?.[id]?.ayahs?.[n];
    if(!a)return null;
    a.srs=a.srs&&typeof a.srs==='object'?a.srs:{};
    const s=a.srs;
    s.reviewCount=Math.max(0,Math.floor(num(s.reviewCount,0)));
    s.successStreak=Math.max(0,Math.floor(num(s.successStreak,0)));
    s.lapseCount=Math.max(0,Math.floor(num(s.lapseCount,0)));
    s.stabilityDays=Math.max(0,num(s.stabilityDays,0));
    s.lastOutcome=OUTCOMES.includes(s.lastOutcome)?s.lastOutcome:null;
    s.lastReviewAt=typeof s.lastReviewAt==='string'?s.lastReviewAt:null;
    return {ayah:a,srs:s};
  }
  function stateLabel(v){
    return ({new:'New',learning:'Learning',strengthening:'Strengthening',solid:'Solid'})[v]||'New';
  }
  function intervalFor(a,s,outcome){
    const current=a.state||'new';
    const streak=s.successStreak;
    const memory=Math.max(0,Math.min(5,num(a.memorizationLevel,0)));

    if(outcome==='again')return {ms:10*60*1000,nextState:current==='new'?'learning':(current==='solid'?'strengthening':'learning'),stability:.01};
    if(outcome==='hard'){
      const base=current==='solid'?2*DAY:6*HOUR;
      return {
        ms:Math.max(base,Math.min(3*DAY,(s.stabilityDays||.25)*DAY*.55)),
        nextState:current==='new'?'learning':(current==='solid'?'strengthening':current),
        stability:Math.max(.25,(s.stabilityDays||.25)*.7)
      };
    }
    if(outcome==='easy'){
      if(current==='new')return {ms:3*DAY,nextState:'strengthening',stability:3};
      if(current==='learning')return {ms:7*DAY,nextState:'strengthening',stability:7};
      if(current==='strengthening')return {ms:21*DAY,nextState:memory>=4?'solid':'strengthening',stability:21};
      const days=Math.min(90,Math.max(30,(s.stabilityDays||21)*1.9));
      return {ms:days*DAY,nextState:'solid',stability:days};
    }

    if(current==='new')return {ms:DAY,nextState:'learning',stability:1};
    if(current==='learning'){
      const mature=streak>=1;
      return {ms:(mature?3:1)*DAY,nextState:mature?'strengthening':'learning',stability:mature?3:1};
    }
    if(current==='strengthening'){
      const canSolid=memory>=5&&streak>=2;
      const days=canSolid?14:5;
      return {ms:days*DAY,nextState:canSolid?'solid':'strengthening',stability:days};
    }
    const days=Math.min(60,Math.max(14,(s.stabilityDays||14)*1.6));
    return {ms:days*DAY,nextState:'solid',stability:days};
  }
  function updateSurahStatus(id){
    const q=qstate();
    const surah=q.progress.surahs[id];
    if(!surah)return;
    const ayahs=Object.values(surah.ayahs||{});
    const learned=ayahs.filter(a=>!!a.completedAt);
    if(!learned.length)return;
    if(learned.some(a=>a.nextReviewAt&&Date.parse(a.nextReviewAt)<=nowMs())){
      surah.status='review_due';
      q.memorizedSurahs=Array.isArray(q.memorizedSurahs)?q.memorizedSurahs.filter(x=>x!==id):[];
    }else if(learned.length===ayahs.length&&learned.every(a=>a.state==='solid'&&num(a.memorizationLevel,0)>=5)){
      surah.status='memorized';
      surah.memorizedAt=surah.memorizedAt||new Date().toISOString();
    }else{
      surah.status='learning';
      q.memorizedSurahs=Array.isArray(q.memorizedSurahs)?q.memorizedSurahs.filter(x=>x!==id):[];
    }
  }
  function record(id,n,outcome='good',source='review'){
    if(!OUTCOMES.includes(outcome))outcome='good';
    const info=ensureMeta(id,n);
    if(!info)return null;
    const {ayah:a,srs:s}=info;
    if(!a.completedAt)return null;

    const at=nowMs();
    if(outcome==='again'){
      s.successStreak=0;
      s.lapseCount++;
    }else if(outcome==='hard'){
      s.successStreak=Math.max(0,s.successStreak);
    }else{
      s.successStreak++;
    }
    s.reviewCount++;
    s.lastOutcome=outcome;
    s.lastReviewAt=iso(at);

    const plan=intervalFor(a,s,outcome);
    s.stabilityDays=plan.stability;
    a.state=plan.nextState;
    a.lastStudiedAt=iso(at);
    a.nextReviewAt=iso(at+plan.ms);

    const q=qstate();
    q.review.history=Array.isArray(q.review.history)?q.review.history:[];
    q.review.history.push({
      id:id+':'+Number(n)+':'+at,
      surahId:id,
      ayah:Number(n),
      outcome,
      source:String(source||'review'),
      reviewedAt:iso(at),
      dueAt:a.nextReviewAt,
      state:a.state,
      stabilityDays:s.stabilityDays
    });
    if(q.review.history.length>500)q.review.history=q.review.history.slice(-500);

    DEEN_QURAN.scheduleReview(id,n,a.nextReviewAt,'srs:'+outcome);
    q.review.lastRunAt=iso(at);
    updateSurahStatus(id);
    DEEN_QURAN.persistState?.();

    return {
      surahId:id,ayah:Number(n),outcome,
      state:a.state,
      dueAt:a.nextReviewAt,
      intervalMs:plan.ms,
      stabilityDays:s.stabilityDays,
      successStreak:s.successStreak,
      lapseCount:s.lapseCount
    };
  }
  function bootstrap(id,n){
    const info=ensureMeta(id,n);
    if(!info||!info.ayah.completedAt)return null;
    if(info.ayah.nextReviewAt)return null;
    if(info.srs.reviewCount===0&&num(info.ayah.memorizationLevel,0)<5){
      info.ayah.state='new';
    }
    return record(id,n,'good','learning_complete');
  }
  function dueItems(includeToday=true){
    const q=qstate();
    const limit=includeToday?(()=>{const d=new Date();d.setHours(23,59,59,999);return d.getTime()})():nowMs();
    const map=new Map();
    for(const item of q.review.queue||[]){
      const t=Date.parse(item?.dueAt);
      if(!Number.isFinite(t)||t>limit)continue;
      const id=String(item.surahId||'');
      const n=Number(item.ayah);
      const a=q?.progress?.surahs?.[id]?.ayahs?.[n];
      if(!a?.completedAt)continue;
      map.set(id+':'+n,{
        id:id+':'+n,surahId:id,ayah:n,dueAt:item.dueAt,
        state:a.state||'new',
        memorizationLevel:num(a.memorizationLevel,0),
        srs:clone(a.srs||{})
      });
    }
    return [...map.values()].sort((a,b)=>Date.parse(a.dueAt)-Date.parse(b.dueAt));
  }
  function risk(item){
    const overdue=Math.max(0,nowMs()-Date.parse(item.dueAt||0))/DAY;
    const lapses=num(item.srs?.lapseCount,0);
    const stability=Math.max(.1,num(item.srs?.stabilityDays,.1));
    return Math.round((overdue+1)*(1+lapses*.45)*100/stability);
  }
  function nextDue(){
    return dueItems(true).sort((a,b)=>risk(b)-risk(a))[0]||null;
  }
  function timeLabel(isoDate){
    const diff=Date.parse(isoDate)-nowMs();
    if(diff<=0){
      const hours=Math.floor(Math.abs(diff)/HOUR);
      return hours<1?'Şimdi':'Gecikmiş · '+hours+' sa';
    }
    const hours=Math.round(diff/HOUR);
    if(hours<24)return hours+' sa sonra';
    return Math.round(hours/24)+' gün sonra';
  }
  function reviewHtml(){
    const items=dueItems(true);
    if(!items.length){
      return '<div class="deen-srs-session"><div class="deen-srs-empty"><strong>Bugün için tekrar kalmadı</strong>'+
        '<span>Yeni tekrar zamanı ayetlerin forgetting-risk planına göre otomatik oluşacak.</span></div></div>';
    }
    const item=reviewSession?.item||nextDue();
    reviewSession=reviewSession&&reviewSession.item?.id===item.id?reviewSession:{item,revealed:false};
    const rec=DEEN_QURAN_CONTENT?.getAyah?.(item.surahId,item.ayah);
    if(!rec)return '<div class="deen-quran-pending">Doğrulanmamış içerik tekrar ekranında gösterilmedi.</div>';

    return '<div class="deen-srs-session">'+
      '<div class="deen-srs-head">'+
        '<span><b>Kur’an Tekrarı</b><small>'+esc(SURAH_NAMES[item.surahId]||item.surahId)+' · Ayet '+item.ayah+'</small></span>'+
        '<span class="deen-srs-count">'+items.length+' tekrar</span>'+
      '</div>'+
      '<div class="deen-srs-card">'+
        '<div class="deen-srs-kicker">'+esc(stateLabel(item.state).toUpperCase())+' · RİSK '+risk(item)+'</div>'+
        '<h2>Ayetin tamamını hatırla</h2>'+
        '<p>Önce metne bakmadan zihninden getir. Sonra metni aç ve kendi hatırlamanı değerlendir.</p>'+
        (reviewSession.revealed
          ?'<div class="deen-srs-arabic" lang="ar">'+esc(rec.arabic.text)+'</div>'
          :'<div class="deen-srs-prompt"><strong>Metin gizli</strong><span>Hazır olduğunda kontrol için ayeti göster.</span></div>')+
        '<div class="deen-srs-meta">'+
          '<div><strong>'+Math.round(num(item.memorizationLevel,0))+'/5</strong><small>EZBER</small></div>'+
          '<div><strong>'+num(item.srs?.successStreak,0)+'</strong><small>DOĞRU SERİ</small></div>'+
          '<div><strong>'+num(item.srs?.lapseCount,0)+'</strong><small>UNUTMA</small></div>'+
        '</div>'+
      '</div>'+
      (!reviewSession.revealed
        ?'<button class="deen-srs-btn good" type="button" onclick="DEEN_QURAN_SRS.reveal()">AYETİ GÖSTER</button>'
        :'<div class="deen-srs-actions">'+
          '<button class="deen-srs-btn again" type="button" onclick="DEEN_QURAN_SRS.grade(\'again\')">UNUTTUM</button>'+
          '<button class="deen-srs-btn hard" type="button" onclick="DEEN_QURAN_SRS.grade(\'hard\')">ZORLANDIM</button>'+
          '<button class="deen-srs-btn good" type="button" onclick="DEEN_QURAN_SRS.grade(\'good\')">HATIRLADIM</button>'+
        '</div>')+
    '</div>';
  }
  function redrawReview(){
    const mount=document.querySelector('.deen-srs-session');
    if(!mount)return false;
    const holder=document.createElement('div');
    holder.innerHTML=reviewHtml();
    mount.replaceWith(holder.firstElementChild);
    return true;
  }
  function openReview(){
    reviewSession=null;
    sheet('Kur’an Tekrarı',reviewHtml());
    document.documentElement.dataset.deenQuranSrs='v10925';
    return true;
  }
  function reveal(){
    if(!reviewSession)return false;
    reviewSession.revealed=true;
    redrawReview();
    return true;
  }
  function grade(outcome){
    if(!reviewSession?.item||!OUTCOMES.includes(outcome))return false;
    const item=reviewSession.item;
    const result=record(item.surahId,item.ayah,outcome,'review_session');
    reviewSession=null;
    redrawReview();
    return result;
  }
  function inspect(id,n){
    const q=qstate();
    const a=q?.progress?.surahs?.[id]?.ayahs?.[n];
    if(!a)return null;
    return {
      surahId:id,ayah:Number(n),
      state:a.state,
      memorizationLevel:num(a.memorizationLevel,0),
      nextReviewAt:a.nextReviewAt||null,
      srs:clone(a.srs||{}),
      queued:(q.review.queue||[]).find(x=>x.surahId===id&&Number(x.ayah)===Number(n))||null
    };
  }
  function audit(){
    const q=qstate(),rows=[];
    for(const [id,surah] of Object.entries(q.progress.surahs||{})){
      for(const [n,a] of Object.entries(surah.ayahs||{})){
        if(!a.completedAt)continue;
        rows.push(inspect(id,Number(n)));
      }
    }
    return rows;
  }
  function bootstrapAll(){
    const q=qstate();
    let count=0;
    for(const [id,surah] of Object.entries(q.progress.surahs||{})){
      for(const [n,a] of Object.entries(surah.ayahs||{})){
        if(a.completedAt&&!a.nextReviewAt){
          if(bootstrap(id,Number(n)))count++;
        }
      }
    }
    return count;
  }
  function wrapResult(obj,name,successOutcome='good',failureOutcome='again'){
    const base=obj?.[name];
    if(typeof base!=='function'||base.__deenSrsWrapped)return;
    const wrapped=function(){
      const before=obj.model?.();
      const out=base.apply(this,arguments);
      const after=obj.model?.();
      const ayah=Number(before?.ayah||after?.ayah);
      if(Number.isFinite(ayah)){
        if(name==='retry')record('ikhlas',ayah,failureOutcome,'memorization');
        else if(name==='remembered')record('ikhlas',ayah,successOutcome,'memorization');
      }
      return out;
    };
    wrapped.__deenSrsWrapped=true;
    obj[name]=wrapped;
  }
  function wrapPractice(){
    const obj=window.DEEN_QURAN_PRACTICE;
    const base=obj?.choose;
    if(typeof base!=='function'||base.__deenSrsWrapped)return;
    const wrapped=function(){
      const before=obj.model?.();
      const out=base.apply(this,arguments);
      const after=obj.model?.();
      const ayah=Number(before?.ayah||after?.ayah);
      if(Number.isFinite(ayah)){
        const wrongDelta=num(after?.stats?.wrong,0)-num(before?.stats?.wrong,0);
        const correctDelta=num(after?.stats?.correct,0)-num(before?.stats?.correct,0);
        if(wrongDelta>0)record('ikhlas',ayah,'again','practice');
        else if(correctDelta>0)record('ikhlas',ayah,'good','practice');
      }
      return out;
    };
    wrapped.__deenSrsWrapped=true;
    obj.choose=wrapped;
  }
  function wrapLearning(){
    const obj=window.DEEN_QURAN_IKHLAS;
    const base=obj?.finishAyah;
    if(typeof base!=='function'||base.__deenSrsWrapped)return;
    const wrapped=function(){
      const before=obj.model?.();
      const out=base.apply(this,arguments);
      const ayah=Number(before?.ayah);
      if(Number.isFinite(ayah))bootstrap('ikhlas',ayah);
      return out;
    };
    wrapped.__deenSrsWrapped=true;
    obj.finishAyah=wrapped;
  }

  window.DEEN_QURAN=window.DEEN_QURAN||{};
  window.DEEN_QURAN.review=openReview;
  window.DEEN_QURAN_SRS={
    record,bootstrap,bootstrapAll,
    dueItems,nextDue,risk,inspect,audit,
    openReview,reveal,grade,
    outcomes:[...OUTCOMES]
  };
  wrapLearning();
  wrapResult(window.DEEN_QURAN_MEM,'remembered','good','again');
  wrapResult(window.DEEN_QURAN_MEM,'retry','good','again');
  wrapPractice();
  bootstrapAll();
  document.documentElement.dataset.deenQuranSrs='v10925';
})();

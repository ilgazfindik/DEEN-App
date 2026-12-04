
(()=>{
  if(window.__deenV10918QuranDashboard)return;
  window.__deenV10918QuranDashboard=true;

  const META={
    fatiha:{name:'Fâtiha',ayahs:7},
    ikhlas:{name:'İhlâs',ayahs:4},
    falaq:{name:'Felak',ayahs:5},
    nas:{name:'Nâs',ayahs:6},
    kafirun:{name:'Kâfirûn',ayahs:6},
    nasr:{name:'Nasr',ayahs:3},
    masad:{name:'Tebbet',ayahs:5},
    fil:{name:'Fîl',ayahs:5},
    quraysh:{name:'Kureyş',ayahs:4},
    maun:{name:'Mâûn',ayahs:7},
    sharh:{name:'İnşirah',ayahs:8},
    tin:{name:'Tîn',ayahs:8},
    bayyina:{name:'Beyyine',ayahs:8},
    zilzal:{name:'Zilzâl',ayahs:8},
    kawthar:{name:'Kevser',ayahs:3},
    asr:{name:'Asr',ayahs:3}
  };
  const IDS=Object.keys(META);
  const TOTAL_AYAHS=IDS.reduce((n,id)=>n+META[id].ayahs,0);

  const esc=v=>String(v??'').replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
  const clampPct=n=>Math.max(0,Math.min(100,Math.round(Number(n)||0)));
  const dateKey=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');

  function qstate(){
    try{
      if(typeof DEEN_QURAN?.ensureState==='function')return DEEN_QURAN.ensureState();
      if(typeof DEEN_QURAN?.state==='function')return DEEN_QURAN.state();
    }catch(_){}
    return state?.quranJourney||{};
  }
  function surahName(id){return META[id]?.name||'Fâtiha'}
  function humanDate(iso){
    if(!iso)return 'Henüz çalışma yok';
    const d=new Date(iso);
    if(!Number.isFinite(d.getTime()))return 'Henüz çalışma yok';
    const now=new Date();
    const today=dateKey(now);
    const yesterday=new Date(now); yesterday.setDate(now.getDate()-1);
    if(dateKey(d)===today)return 'Bugün';
    if(dateKey(d)===dateKey(yesterday))return 'Dün';
    return d.toLocaleDateString('tr-TR',{day:'numeric',month:'short'});
  }
  function statusLabel(status){
    return ({
      not_started:'Başlanmadı',
      learning:'Öğreniliyor',
      memorized:'Ezberlendi',
      review_due:'Tekrar zamanı'
    })[status]||'Öğreniliyor';
  }
  function dueToday(queue){
    const now=Date.now();
    const end=new Date(); end.setHours(23,59,59,999);
    const todayEnd=end.getTime();
    return (Array.isArray(queue)?queue:[]).filter(item=>{
      const t=Date.parse(item?.dueAt);
      return Number.isFinite(t)&&t<=todayEnd;
    }).sort((a,b)=>Date.parse(a.dueAt)-Date.parse(b.dueAt));
  }
  function model(){
    const q=qstate();
    const fallbackId=IDS.includes(q?.profile?.currentSurah)?q.profile.currentSurah:'fatiha';
    const lastId=IDS.includes(q?.profile?.lastSession?.surahId)?q.profile.lastSession.surahId:fallbackId;
    const meta=META[lastId]||META.fatiha;
    const progress=q?.progress?.surahs?.[lastId]||{};
    const currentAyah=Math.max(1,Math.min(meta.ayahs,Number(q?.profile?.currentAyah||progress.currentAyah||1)));
    const completed=Math.max(0,Number(progress.completedAyahs)||0);
    const surahPct=clampPct((completed/meta.ayahs)*100);
    const structured=IDS.reduce((sum,id)=>sum+Math.max(0,Number(q?.progress?.surahs?.[id]?.completedAyahs)||0),0);
    const learned=Math.min(TOTAL_AYAHS,Math.max(structured,Number(q?.verseLearned)||0));
    const overallPct=clampPct((learned/TOTAL_AYAHS)*100);
    const due=dueToday(q?.review?.queue||q?.reviewQueue);
    const overdue=due.filter(x=>Date.parse(x.dueAt)<Date.now()).length;
    const primary=q?.goals?.primary||'ayahs';
    let goalValue=Number(q?.daily?.ayahs)||0;
    let goalTarget=Math.max(1,Number(q?.goals?.dailyAyahs)||1);
    let goalUnit='ayet';
    let goalLabel='Günlük ayet hedefi';
    if(primary==='minutes'){
      goalValue=Number(q?.daily?.minutes)||0;
      goalTarget=Math.max(1,Number(q?.goals?.dailyMinutes)||5);
      goalUnit='dk';
      goalLabel='Günlük çalışma hedefi';
    }else if(primary==='days'){
      goalValue=(Number(q?.daily?.sessions)||0)>0?1:0;
      goalTarget=1;
      goalUnit='gün';
      goalLabel='Bugünkü çalışma';
    }
    const goalPct=clampPct((goalValue/goalTarget)*100);
    const started=Array.isArray(q?.startedSurahs)?q.startedSurahs.length:0;
    const memorized=Array.isArray(q?.memorizedSurahs)?q.memorizedSurahs.length:0;
    const lastAt=q?.profile?.lastSessionAt||progress.lastStudiedAt||null;
    return {
      currentId:lastId,
      currentName:surahName(lastId),
      currentAyah,
      ayahs:meta.ayahs,
      completed,
      surahPct,
      status:progress.status||'not_started',
      started,
      memorized,
      learned,
      totalAyahs:TOTAL_AYAHS,
      overallPct,
      dueCount:due.length,
      overdue,
      goalValue,
      goalTarget,
      goalUnit,
      goalLabel,
      goalPct,
      lastAt,
      hasStarted:started>0
    };
  }
  function render(){
    try{DEEN_QURAN?.ensureState?.()}catch(_){}
    const root=document.getElementById('leagueScreenBody');
    if(!root)return false;
    const m=model();
    const today=new Date().toLocaleDateString('tr-TR',{day:'numeric',month:'short'});
    const cta=m.hasStarted?'ÇALIŞMAYA DEVAM ET':m.currentName.toUpperCase()+' İLE BAŞLA';
    const reviewCopy=m.dueCount
      ? (m.overdue?m.overdue+' gecikmiş tekrar dahil':'Bugün tamamlanması gerekenler')
      : 'Bugün için planlanmış tekrar yok';
    root.innerHTML=
      '<div class="deen-quran-shell deen-quran-dashboard">'+
        '<div class="deen-quran-head">'+
          '<div><div class="deen-quran-kicker">KUR’AN ÖĞRENME MERKEZİ</div>'+
          '<h1 class="deen-quran-title">Kur’an Yolculuğun</h1>'+
          '<p class="deen-quran-sub">Kaldığın yerden devam et, bugünkü tekrarlarını tamamla ve ilerlemeni sakin bir ritimde güçlendir.</p></div>'+
          '<div class="deen-quran-date">'+esc(today)+'</div>'+
        '</div>'+

        '<section class="deen-quran-hero">'+
          '<div class="deen-quran-hero-top">'+
            '<span class="deen-quran-live-badge">'+(m.hasStarted?'DEVAM ET':'İLK ADIM')+'</span>'+
            '<span class="deen-quran-status-pill">'+esc(statusLabel(m.status))+'</span>'+
          '</div>'+
          '<h2>'+esc(m.currentName)+' Suresi</h2>'+
          '<div class="deen-quran-hero-meta">Ayet '+m.currentAyah+' / '+m.ayahs+' · Son çalışma: '+esc(humanDate(m.lastAt))+'</div>'+
          '<div class="deen-quran-progress-row"><span>Sure ilerlemesi</span><strong>%'+m.surahPct+'</strong></div>'+
          '<div class="deen-quran-progress"><i style="width:'+m.surahPct+'%"></i></div>'+
          '<button class="deen-quran-primary" type="button" onclick="DEEN_QURAN.openSurah(\''+esc(m.currentId)+'\')">'+esc(cta)+'</button>'+
        '</section>'+

        '<div class="deen-quran-today-grid">'+
          '<section class="deen-quran-today-card">'+
            '<div class="top"><span class="label">BUGÜNKÜ HEDEF</span><span class="icon">✓</span></div>'+
            '<strong>'+m.goalValue+' / '+m.goalTarget+' '+esc(m.goalUnit)+'</strong>'+
            '<small>'+esc(m.goalLabel)+(m.goalPct>=100?' tamamlandı.':' · düzenli küçük adımlar yeterli.')+'</small>'+
            '<div class="deen-quran-mini-progress"><i style="width:'+m.goalPct+'%"></i></div>'+
          '</section>'+
          '<section class="deen-quran-today-card">'+
            '<div class="top"><span class="label">BUGÜNKÜ TEKRARLAR</span><span class="icon">↻</span></div>'+
            '<strong>'+m.dueCount+'</strong>'+
            '<small>'+esc(reviewCopy)+'</small>'+
            '<button class="deen-quran-review-link" type="button" onclick="DEEN_QURAN.review()">'+(m.dueCount?'TEKRARLARI AÇ':'TEKRAR PLANINI GÖR')+'</button>'+
          '</section>'+
        '</div>'+

        '<section class="deen-quran-overview">'+
          '<div class="deen-quran-overview-head"><b>Genel ilerleme</b><span>%'+m.overallPct+'</span></div>'+
          '<div class="deen-quran-progress"><i style="width:'+m.overallPct+'%"></i></div>'+
          '<div class="deen-quran-overview-metrics">'+
            '<div><strong>'+m.learned+'</strong><small>ÖĞRENİLEN AYET</small></div>'+
            '<div><strong>'+m.started+'</strong><small>BAŞLANAN SURE</small></div>'+
            '<div><strong>'+m.memorized+'</strong><small>EZBERLENEN SURE</small></div>'+
          '</div>'+
        '</section>'+

        '<h2 class="deen-quran-section-title">Çalışma alanları</h2>'+
        '<div class="deen-quran-quick">'+
          '<button type="button" onclick="DEEN_QURAN.surahList()"><i>☰</i><b>Sureler</b><small>Öğrenme kütüphanesi</small></button>'+
          '<button type="button" onclick="DEEN_QURAN.memorize()"><i>◌</i><b>Ezber</b><small>Hatırlama çalışması</small></button>'+
          '<button type="button" onclick="DEEN_QURAN.dailyVerse()"><i>✦</i><b>Bugünün Ayeti</b><small>Günlük anlam çalışması</small></button>'+
        '</div>'+
        '<p class="deen-quran-note">Kur’an metni ve meal kaynakları kayıt altında tutulur; uzman onayı production release gate üzerinden ayrıca izlenir.</p>'+
      '</div>';
    document.documentElement.dataset.deenQuranDashboard='v10918';
    try{window.DEEN_ARABIC_UI?.localize?.(root)}catch(_){}
    return true;
  }

  window.DEEN_QURAN=window.DEEN_QURAN||{};
  window.DEEN_QURAN.dashboardModel=model;
  window.DEEN_QURAN.dashboardRender=render;
  window.DEEN_QURAN.render=render;
  window.DEEN_QURAN.checkDashboard=()=>{
    const m=model();
    return {
      body:!!document.querySelector('#leagueScreenBody .deen-quran-dashboard'),
      current:m.currentId,
      currentAyah:m.currentAyah,
      dueToday:m.dueCount,
      goalPct:m.goalPct,
      overallPct:m.overallPct
    };
  };
  window.leagueView=render;
  try{leagueView=render}catch(_){}

  document.addEventListener('deen:navigated',()=>{
    if(document.querySelector('.screen.active')?.id==='leagueScreen')render();
  });
  if(document.querySelector('.screen.active')?.id==='leagueScreen')render();
})();


(()=>{
  if(window.__deenV10919QuranLibrary)return;
  window.__deenV10919QuranLibrary=true;

  const LIBRARY=[
    {id:'fatiha',name:'Fâtiha',order:1,ayahs:7},
    {id:'ikhlas',name:'İhlâs',order:112,ayahs:4},
    {id:'falaq',name:'Felak',order:113,ayahs:5},
    {id:'nas',name:'Nâs',order:114,ayahs:6},
    {id:'kafirun',name:'Kâfirûn',order:109,ayahs:6},
    {id:'nasr',name:'Nasr',order:110,ayahs:3},
    {id:'masad',name:'Tebbet',order:111,ayahs:5},
    {id:'fil',name:'Fîl',order:105,ayahs:5},
    {id:'quraysh',name:'Kureyş',order:106,ayahs:4},
    {id:'maun',name:'Mâûn',order:107,ayahs:7},
    {id:'sharh',name:'İnşirah',order:94,ayahs:8},
    {id:'tin',name:'Tîn',order:95,ayahs:8},
    {id:'bayyina',name:'Beyyine',order:98,ayahs:8},
    {id:'kawthar',name:'Kevser',order:108,ayahs:3},
    {id:'asr',name:'Asr',order:103,ayahs:3},
    {id:'zilzal',name:'Zilzâl',order:99,ayahs:8}
  ];

  const esc=v=>String(v??'').replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
  const pct=n=>Math.max(0,Math.min(100,Math.round(Number(n)||0)));

  function stateNow(){
    try{
      if(typeof DEEN_QURAN?.ensureState==='function')return DEEN_QURAN.ensureState();
      if(typeof DEEN_QURAN?.state==='function')return DEEN_QURAN.state();
    }catch(_){}
    return state?.quranJourney||{};
  }
  function dueForSurah(q,id){
    const end=new Date();
    end.setHours(23,59,59,999);
    const max=end.getTime();
    return (q?.review?.queue||q?.reviewQueue||[]).some(item=>{
      if(item?.surahId!==id)return false;
      const t=Date.parse(item?.dueAt);
      return Number.isFinite(t)&&t<=max;
    });
  }
  function status(q,id,s){
    if(dueForSurah(q,id))return 'review_due';
    if(s?.status==='memorized')return 'memorized';
    if(s?.status==='learning'||s?.startedAt)return 'learning';
    return 'not_started';
  }
  function label(st){
    return ({
      not_started:'BAŞLANMADI',
      learning:'ÖĞRENİLİYOR',
      memorized:'EZBERLENDİ',
      review_due:'TEKRAR ZAMANI'
    })[st]||'BAŞLANMADI';
  }
  function when(iso){
    if(!iso)return 'Henüz çalışılmadı';
    const d=new Date(iso);
    if(!Number.isFinite(d.getTime()))return 'Henüz çalışılmadı';
    const now=new Date();
    const key=x=>x.getFullYear()+'-'+String(x.getMonth()+1).padStart(2,'0')+'-'+String(x.getDate()).padStart(2,'0');
    if(key(d)===key(now))return 'Bugün çalışıldı';
    const y=new Date(now); y.setDate(now.getDate()-1);
    if(key(d)===key(y))return 'Dün çalışıldı';
    return d.toLocaleDateString('tr-TR',{day:'numeric',month:'short'})+' çalışıldı';
  }
  function rows(){
    const q=stateNow();
    const current=q?.profile?.currentSurah||q?.currentSurah||'fatiha';
    return LIBRARY.map(meta=>{
      const s=q?.progress?.surahs?.[meta.id]||{};
      const completed=Math.max(0,Math.min(meta.ayahs,Number(s.completedAyahs)||0));
      const currentAyah=Math.max(1,Math.min(meta.ayahs,Number(s.currentAyah)||1));
      const st=status(q,meta.id,s);
      return {
        ...meta,
        completed,
        currentAyah,
        progress:pct((completed/meta.ayahs)*100),
        status:st,
        current:current===meta.id,
        lastStudiedAt:s.lastStudiedAt||null
      };
    });
  }
  function render(){
    const items=rows();
    const started=items.filter(x=>x.status!=='not_started').length;
    const memorized=items.filter(x=>x.status==='memorized').length;
    const due=items.filter(x=>x.status==='review_due').length;

    sheet('Sure Kütüphanesi',
      '<div class="v5-kicker">16 SURE · ÖĞRENME & EZBER</div>'+
      '<p class="v5-muted">Her surenin ilerlemesi ve tekrar durumu ayrı tutulur. Bir sureyi seçtiğinde kaldığın ayetten devam edersin.</p>'+
      '<div class="deen-quran-library-summary">'+
        '<div><strong>'+started+'</strong><small>BAŞLANAN</small></div>'+
        '<div><strong>'+memorized+'</strong><small>EZBERLENEN</small></div>'+
        '<div><strong>'+due+'</strong><small>TEKRAR ZAMANI</small></div>'+
      '</div>'+
      '<div class="deen-quran-library-wrap">'+
        items.map(item=>
          '<button type="button" class="deen-quran-surah-card'+(item.current?' is-current':'')+'" onclick="DEEN_QURAN.openSurah(\''+esc(item.id)+'\')">'+
            '<div class="deen-quran-surah-top">'+
              '<span class="deen-quran-surah-name">'+
                '<b>'+esc(item.name)+' Suresi</b>'+
                '<small>'+item.order+'. sure · '+item.ayahs+' ayet'+(item.current?' · Şu an buradasın':'')+'</small>'+
              '</span>'+
              '<span class="deen-quran-surah-status '+item.status+'">'+esc(label(item.status))+'</span>'+
            '</div>'+
            '<div class="deen-quran-surah-progress-row">'+
              '<span>'+item.completed+' / '+item.ayahs+' ayet tamamlandı</span>'+
              '<strong>%'+item.progress+'</strong>'+
            '</div>'+
            '<div class="deen-quran-surah-bar"><i style="width:'+item.progress+'%"></i></div>'+
            '<div class="deen-quran-surah-foot">'+
              '<span>'+esc(when(item.lastStudiedAt))+'</span>'+
              '<em>'+(item.status==='not_started'?'Başla':'Ayet '+item.currentAyah+' →')+'</em>'+
            '</div>'+
          '</button>'
        ).join('')+
      '</div>'+
      '<div class="deen-quran-library-note">Arapça metin, meal ve ses kaynakları ayrı izlenir; uzman release onayı admin doğrulama hattında yönetilir.</div>'
    );
    document.documentElement.dataset.deenQuranLibrary='v10919';
    try{window.DEEN_ARABIC_UI?.localize?.(document.getElementById('v5Sheet'))}catch(_){}
    return true;
  }

  window.DEEN_QURAN=window.DEEN_QURAN||{};
  window.DEEN_QURAN.surahList=render;
  window.DEEN_QURAN.libraryRows=rows;
  window.DEEN_QURAN.checkLibrary=()=>{
    const r=rows();
    return {
      count:r.length,
      current:r.find(x=>x.current)?.id||null,
      statuses:r.reduce((acc,x)=>{acc[x.id]=x.status;return acc;},{}),
      progress:r.reduce((acc,x)=>{acc[x.id]=x.progress;return acc;},{})
    };
  };
})();

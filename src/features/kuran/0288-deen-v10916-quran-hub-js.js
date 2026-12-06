/* DEEN_DOM_WATCH: one shared MutationObserver on document.body (childList, subtree) for the Quran blocks, instead of
   one observer per block. on(fn) adds a listener; listeners run in the order they were added, each with the mutation
   records, exactly when their own observers used to run. A listener that throws does not stop the others (the error
   is still reported). */
(()=>{
if(window.DEEN_DOM_WATCH||typeof MutationObserver==='undefined')return;
const fns=[];let mo=null;
function run(records){for(const fn of fns.slice()){try{fn(records)}catch(e){queueMicrotask(()=>{throw e})}}}
function on(fn){if(typeof fn!=='function')return()=>{};fns.push(fn);if(!mo&&document.body){mo=new MutationObserver(run);mo.observe(document.body,{childList:true,subtree:true})}return()=>{const i=fns.indexOf(fn);if(i>=0)fns.splice(i,1)}}
window.DEEN_DOM_WATCH={on,count:()=>fns.length};
})();

(()=>{
  if(window.__deenV10916QuranHub)return;
  window.__deenV10916QuranHub=true;

  const VERSION='10.9.16';
  const BUILD='9217quranhub1';
  const SURAHS=[
    {id:'fatiha',name:'Fâtiha',ayahs:7,order:1},
    {id:'ikhlas',name:'İhlâs',ayahs:4,order:112},
    {id:'falaq',name:'Felak',ayahs:5,order:113},
    {id:'nas',name:'Nâs',ayahs:6,order:114},
    {id:'kafirun',name:'Kâfirûn',ayahs:6,order:109},
    {id:'nasr',name:'Nasr',ayahs:3,order:110},
    {id:'masad',name:'Tebbet',ayahs:5,order:111},
    {id:'fil',name:'Fîl',ayahs:5,order:105},
    {id:'quraysh',name:'Kureyş',ayahs:4,order:106},
    {id:'maun',name:'Mâûn',ayahs:7,order:107},
    {id:'sharh',name:'İnşirah',ayahs:8,order:94},
    {id:'tin',name:'Tîn',ayahs:8,order:95},
    {id:'bayyina',name:'Beyyine',ayahs:8,order:98},
    {id:'zilzal',name:'Zilzâl',ayahs:8,order:99},
    {id:'kawthar',name:'Kevser',ayahs:3,order:108},
    {id:'asr',name:'Asr',ayahs:3,order:103}
  ];

  function ensure(){
    state.quranJourney=state.quranJourney&&typeof state.quranJourney==='object'?state.quranJourney:{};
    const q=state.quranJourney;
    if(!Array.isArray(q.startedSurahs))q.startedSurahs=[];
    if(!Array.isArray(q.memorizedSurahs))q.memorizedSurahs=[];
    if(!Array.isArray(q.reviewQueue))q.reviewQueue=[];
    if(!SURAHS.some(s=>s.id===q.currentSurah))q.currentSurah='fatiha';
    q.verseLearned=Math.max(0,Number(q.verseLearned)||0);
    q.version=1;
    return q;
  }
  function current(){
    const q=ensure();
    return SURAHS.find(s=>s.id===q.currentSurah)||SURAHS[0];
  }
  function save(){
    try{saveState?.()}catch(_){}
  }
  function nav(){
    const b=document.querySelector('.bottomnav .navbtn[data-screen="leagueScreen"]');
    if(!b)return false;
    const label=b.querySelector('span');
    if(label)label.textContent='Kur’an';
    b.setAttribute('aria-label','Kur’an öğrenme merkezi');
    const svg=b.querySelector('svg');
    if(svg)svg.innerHTML='<path d="M4.5 5.5c2.6-.7 5-.2 7.5 1.5v11.5c-2.5-1.7-4.9-2.2-7.5-1.5z"/><path d="M19.5 5.5c-2.6-.7-5-.2-7.5 1.5v11.5c2.5-1.7 4.9-2.2 7.5-1.5z"/><path d="M12 7v11.5"/>';
    return true;
  }
  function render(){
    nav();
    const root=document.getElementById('leagueScreenBody');
    if(!root)return false;
    const q=ensure(),cur=current();
    const started=q.startedSurahs.length;
    const memorized=q.memorizedSurahs.length;
    const due=q.reviewQueue.length;
    const progress=Math.min(100,Math.round((memorized/SURAHS.length)*100));
    root.innerHTML=
      '<div class="deen-quran-shell">'+
        '<div class="deen-quran-kicker">KUR’AN ÖĞRENME MERKEZİ</div>'+
        '<h1 class="deen-quran-title">Kur’an Yolculuğun</h1>'+
        '<p class="deen-quran-sub">Sureleri adım adım öğren, ezberini güçlendir ve düzenli tekrarlarla hatırla.</p>'+
        '<section class="deen-quran-hero">'+
          '<div class="mini">'+(started?'DEVAM ET':'İLK ADIM')+'</div>'+
          '<h2>'+cur.name+' Suresi</h2>'+
          '<p>'+cur.ayahs+' ayet · Dinle → parçala → anla → hatırla → ezberden tamamla</p>'+
          '<div class="deen-quran-progress"><i style="width:'+progress+'%"></i></div>'+
          '<button class="deen-quran-primary" type="button" onclick="DEEN_QURAN.openSurah(\''+cur.id+'\')">'+(started?'ÇALIŞMAYA DEVAM ET':'SURE ÖĞRENMEYE BAŞLA')+'</button>'+
        '</section>'+
        '<div class="deen-quran-stats">'+
          '<div class="deen-quran-stat"><strong>'+started+'</strong><span>BAŞLANAN SURE</span></div>'+
          '<div class="deen-quran-stat"><strong>'+memorized+'</strong><span>EZBERLENEN</span></div>'+
          '<div class="deen-quran-stat"><strong>'+due+'</strong><span>TEKRAR</span></div>'+
        '</div>'+
        '<h2 class="deen-quran-section-title">Nasıl çalışmak istersin?</h2>'+
        '<div class="deen-quran-grid">'+
          '<button class="deen-quran-card" type="button" onclick="DEEN_QURAN.surahList()"><span class="ico">☰</span><b>Sure Öğren</b><small>Kısa sureleri adım adım öğren.</small></button>'+
          '<button class="deen-quran-card" type="button" onclick="DEEN_QURAN.memorize()"><span class="ico">◌</span><b>Ezber</b><small>Dinle, gizle, sırala ve hatırla.</small></button>'+
          '<button class="deen-quran-card" type="button" onclick="DEEN_QURAN.dailyVerse()"><span class="ico">✦</span><b>Bugünün Ayeti</b><small>Bir ayeti anlamıyla birlikte çalış.</small></button>'+
          '<button class="deen-quran-card" type="button" onclick="DEEN_QURAN.review()"><span class="ico">↻</span><b>Kur’an Tekrarı</b><small>Öğrendiğin sure ve ayetleri pekiştir.</small></button>'+
        '</div>'+
        '<p class="deen-quran-note">Kur’an metni, meal ve ses içerikleri doğrulanmış kaynak bağlantısı tamamlanmadan yayınlanmaz.</p>'+
      '</div>';
    document.documentElement.dataset.deenQuranHub='v10916';
    return true;
  }
  function surahList(){
    ensure();
    sheet('Sure Öğren',
      '<p class="v5-muted">İlk öğrenme paketi kısa surelerle başlayacak.</p>'+
      '<div class="deen-quran-list">'+SURAHS.map(s=>
        '<button type="button" onclick="DEEN_QURAN.openSurah(\''+s.id+'\')">'+
          '<span><b>'+s.name+' Suresi</b><small>'+s.order+'. sure · '+s.ayahs+' ayet</small></span>'+
          '<em>→</em>'+
        '</button>'
      ).join('')+'</div>'+
      '<div class="deen-quran-pending">Ayet metni, meal ve kıraat sesleri içerik doğrulama hattından geçtikçe bu öğrenme akışına bağlanacak.</div>'
    );
  }
  function openSurah(id){
    const s=SURAHS.find(x=>x.id===id)||SURAHS[0],q=ensure();
    q.currentSurah=s.id;
    if(!q.startedSurahs.includes(s.id))q.startedSurahs.push(s.id);
    save();
    render();
    sheet(s.name+' Suresi',
      '<div class="v5-kicker">ÖĞRENME AKIŞI · '+s.ayahs+' AYET</div>'+
      '<p class="v5-muted">Bu sureyi tek seferde ezberlemek yerine küçük adımlarla ilerleyeceğiz.</p>'+
      '<div class="deen-quran-flow">'+
        step('1','Dinle & takip et','Doğrulanmış kıraat kaydı eşliğinde metni takip et.')+
        step('2','Parçalara böl','Ayeti kısa, hatırlanabilir parçalara ayır.')+
        step('3','Anlamını öğren','Doğrulanmış meal ve kısa bağlam notuyla anlamı kur.')+
        step('4','Hatırla','Kelimeler ve parçalar aşamalı olarak gizlenir.')+
        step('5','Ezberden tamamla','Başlangıç ipucundan sonra devamını zihninden getir.')+
      '</div>'+
      '<div class="deen-quran-pending">İçerik paketi henüz doğrulama aşamasında. Öğrenme motoru hazır; ayet/meal/ses bağlandığında bu adımlar aktif olacak.</div>'
    );
  }
  function step(n,title,desc){
    return '<div class="deen-quran-step"><i>'+n+'</i><span><b>'+title+'</b><small>'+desc+'</small></span></div>';
  }
  function memorize(){
    sheet('Ezber Modu',
      '<p class="v5-muted">Ezber çalışması tek bir yönteme bağlı kalmayacak.</p>'+
      '<div class="deen-quran-flow">'+
        step('1','Dinle & takip et','Kıraat ilerlerken metni takip et.')+
        step('2','Gizleyerek oku','Kelimeler aşamalı kaybolur; sen devam edersin.')+
        step('3','Sırala','Ayet parçalarını doğru sıraya getir.')+
        step('4','Hatırlama testi','Yalnız başlangıç ipucu verilir; devamını hatırlarsın.')+
      '</div>'+
      '<div class="deen-quran-pending">Telaffuz/kıraat için otomatik “doğru-yanlış” hükmü bu ilk sürümde verilmeyecek. İlk aşama dinleme ve self-check odaklı olacak.</div>'
    );
  }
  function dailyVerse(){
    sheet('Bugünün Ayeti',
      '<div class="v5-kicker">GÜNLÜK AYET ÇALIŞMASI</div>'+
      '<h2 style="margin:8px 0 6px">Ayet havuzu hazırlanıyor</h2>'+
      '<p class="v5-muted">Burada Arapça ayet, sure/ayet numarası, doğrulanmış Türkçe meal ve kısa öğrenme notu birlikte gösterilecek.</p>'+
      '<div class="deen-quran-pending">Doğrulanmış kaynak bağlanmadan rastgele ayet veya meal yayınlamıyoruz.</div>'
    );
  }
  function review(){
    const q=ensure();
    sheet('Kur’an Tekrarı',
      '<div class="v5-kicker">'+q.reviewQueue.length+' TEKRAR BEKLİYOR</div>'+
      '<h2 style="margin:8px 0 6px">'+(q.reviewQueue.length?'Bugünkü ezber tekrarların':'Şimdilik tekrar yok')+'</h2>'+
      '<p class="v5-muted">'+(q.reviewQueue.length?'Öğrendiğin sure ve ayetler unutma aralığına göre burada sıralanacak.':'İlk sure çalışmalarını tamamladıkça tekrar planın burada oluşacak.')+'</p>'+
      '<div class="deen-quran-pending">Kur’an tekrarları genel “Tekrar” sekmesinden ayrı tutulur; burada yalnız sure/ayet ezberi yönetilir.</div>'
    );
  }

  // Retire user-facing league mechanics while preserving legacy state compatibility.
  window.rollWeek=function quranEraWeekRoll(){
    try{
      const w=week();
      if(state.league&&state.league.week!==w){
        state.league.week=w;
        state.league.xp=0;
      }
    }catch(_){}
  };

  window.leagueView=render;
  try{leagueView=render}catch(_){}

  const baseProfile=window.profileView;
  if(typeof baseProfile==='function'&&!baseProfile.__deenQuranWrapped){
    const wrapped=function(){
      const out=baseProfile.apply(this,arguments);
      try{
        const q=ensure();
        const metrics=document.querySelectorAll('#profileScreenBody .v5-profilemetrics > div');
        const last=metrics[metrics.length-1];
        if(last){
          const strong=last.querySelector('strong');
          const small=last.querySelector('small');
          if(strong)strong.textContent=String(q.memorizedSurahs.length);
          if(small)small.textContent='Ezberlenen sure';
        }
      }catch(_){}
      return out;
    };
    wrapped.__deenQuranWrapped=true;
    window.profileView=wrapped;
    try{profileView=wrapped}catch(_){}
  }

  window.DEEN_QURAN={
    version:VERSION,
    build:BUILD,
    surahs:SURAHS.map(x=>({...x})),
    render,
    surahList,
    openSurah,
    memorize,
    dailyVerse,
    review,
    state:()=>JSON.parse(JSON.stringify(ensure())),
    check:()=>({
      nav:document.querySelector('.bottomnav .navbtn[data-screen="leagueScreen"] span')?.textContent||null,
      body:!!document.querySelector('#leagueScreenBody .deen-quran-shell'),
      leagueVisible:/\bLig\b/i.test(document.getElementById('leagueScreen')?.innerText||''),
      current:current().id
    })
  };

  nav();
  if(document.querySelector('.screen.active')?.id==='leagueScreen')render();
  document.addEventListener('deen:navigated',e=>{
    nav();
    if(document.querySelector('.screen.active')?.id==='leagueScreen')render();
  });
  setTimeout(nav,80);
  setTimeout(nav,500);
})();

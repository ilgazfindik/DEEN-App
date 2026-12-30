
(()=>{
if(window.__deenV10966QuranHubIA)return;window.__deenV10966QuranHubIA=true;
const BUILD='9281quranhubia1';
const IDS=['fatiha','ikhlas','falaq','nas','kafirun','nasr','masad','fil','quraysh','maun','sharh','tin','bayyina','zilzal','kawthar','asr'];
let timer=0;
const qs=()=>{try{return DEEN_QURAN?.ensureState?.()||state?.quranJourney||{}}catch(_){return state?.quranJourney||{}}};
function current(){const id=qs()?.profile?.currentSurah;return IDS.includes(id)?id:'fatiha'}
function safe(fn,fallback='Bu alan henüz hazır değil.'){try{const r=fn?.();if(r===false&&typeof sheet==='function')sheet('Kur’an', '<p class="v5-muted">'+fallback+'</p>');return r}catch(e){if(typeof sheet==='function')sheet('Kur’an','<p class="v5-muted">'+fallback+'</p>');return false}}
function action(key){
 const id=current();
 if(key==='surahs')return safe(()=>DEEN_QURAN?.surahList?.());
 if(key==='journey')return safe(()=>DEEN_QURAN_JOURNEY_V2?.open?.(id));
 if(key==='juz')return safe(()=>DEEN_QURAN_JUZ_AMMA?.open?.());
 if(key==='words')return safe(()=>DEEN_QURAN_WORD_INTEL?.open?.());
 if(key==='memorize')return safe(()=>DEEN_QURAN?.memorize?.(id),'Önce bir sure seçip öğrenmeye başla.');
 if(key==='continuous')return safe(()=>DEEN_QURAN_MEM_V2?.openContinuous?.(id),'Bu surede henüz öğrenilmiş ayet yok.');
 if(key==='weakmem')return safe(()=>DEEN_QURAN_MEM_V2?.openWeak?.(),'Henüz zayıf ayet oluşmadı.');
 if(key==='sequence')return safe(()=>DEEN_QURAN_MEM_V2?.openSequence?.(id),'Ayet sıralaması için bu surede en az iki ayet öğren.');
 if(key==='progress')return safe(()=>DEEN_QURAN_PROGRESS?.open?.());
 if(key==='mastery')return safe(()=>DEEN_QURAN_CHALLENGE?.openMastery?.());
 if(key==='review')return safe(()=>DEEN_QURAN?.review?.());
 if(key==='plan')return safe(()=>DEEN_QURAN_PLAN?.open?.());
 return false
}
function stats(){
 const q=qs();let learned=0;
 for(const id of IDS){const s=q?.progress?.surahs?.[id]?.ayahs||{};learned+=Object.values(s).filter(a=>a?.completedAt).length}
 const missions=DEEN_QURAN_REWARDS?.missions?.()||{done:0,rows:[]};
 const weak=(DEEN_QURAN_QUESTION_ARENA?.weakRows?.()||[]).length;
 const p=DEEN_QURAN_PROGRESS?.model?.()||{};
 let mastery=0,count=0;for(const id of IDS){const v=DEEN_QURAN_CHALLENGE?.masteryScore?.(id);if(Number.isFinite(Number(v))){mastery+=Number(v);count++}}
 return{learned,missionsDone:Number(missions.done)||0,weak,due:Number(p.due)||0,strength:Number(p.strength)||0,mastery:count?Math.round(mastery/count):50}
}
function section(id,title,sub,badge,klass=''){
 const s=document.createElement('section');s.className='deen-qia-section '+klass;s.dataset.qiaSection=id;s.id='deenQia-'+id;
 const h=document.createElement('div');h.className='deen-qia-section-head';h.innerHTML='<span><h2>'+title+'</h2><p>'+sub+'</p></span><em data-qia-badge="'+id+'">'+badge+'</em>';
 const body=document.createElement('div');body.className='deen-qia-section-body';body.dataset.qiaBody=id;s.append(h,body);return s
}
function actionGrid(items){
 const g=document.createElement('div');g.className='deen-qia-actions';
 for(const x of items){const b=document.createElement('button');b.type='button';b.className='deen-qia-action'+(x.primary?' primary':'')+(x.warn?' warn':'');b.innerHTML='<i>'+x.icon+'</i><b>'+x.title+'</b><small>'+x.sub+'</small>';b.onclick=()=>action(x.key);g.appendChild(b)}
 return g
}
function nav(){
 const n=document.createElement('nav');n.className='deen-qia-nav';n.dataset.qiaNav='1';n.setAttribute('aria-label','Kur’an bölümleri');
 [['today','Bugün'],['learn','Öğren'],['play','Oyna'],['memorize','Ezber'],['progress','İlerleme']].forEach(([id,label])=>{const b=document.createElement('button');b.type='button';b.textContent=label;b.onclick=()=>document.getElementById('deenQia-'+id)?.scrollIntoView?.({behavior:'smooth',block:'start'});n.appendChild(b)});return n
}
function ensureStructure(shell){
 let root=shell.querySelector(':scope > [data-qia-root]');
 if(!root){
  root=document.createElement('div');root.dataset.qiaRoot='1';
  const today=section('today','Bugün','Şu an ne yapman gerektiğini tek yerde gör.','Günlük akış','deen-qia-today');
  const learn=section('learn','Öğren','Sureleri keşfet, anlamı ve yapıyı adım adım çalış.','16 sure · 90 ayet','deen-qia-learn');
  learn.querySelector('[data-qia-body]').appendChild(actionGrid([
   {key:'surahs',icon:'☰',title:'Sureler',sub:'16 surelik öğrenme kütüphanesi',primary:true},
   {key:'journey',icon:'▶',title:'Sure Oyunu',sub:'Öğren · ezberle · test et'},
   {key:'words',icon:'ك',title:'Sık Kelimeler',sub:'Tekrar eden kelimeleri tanı'},
   {key:'juz',icon:'30',title:'Cüz Amma Haritası',sub:'Hazır ve sıradaki sureleri gör'}
  ]));
  const play=section('play','Oyna','Bilgiyi aktif hatırlamayla sınayıp güçlendir.','7+ soru modu','deen-qia-play');

  // One clear entry to the five-question Ayet Testi. Existing Soru Arenası stays intact.
  const ayetTestBtn=document.createElement('button');
  ayetTestBtn.type='button';
  ayetTestBtn.className='deen-atest-entry';
  ayetTestBtn.setAttribute('aria-label','Sure Testleri · Ayet Testi, Anlam Testi, Sure Finali');
  ayetTestBtn.innerHTML='<span><b>Sure Testleri</b><small>Seçtiğin sureye özel Ayet · Anlam · Final</small></span><i class="deen-atest-arrow" aria-hidden="true">→</i>';
  ayetTestBtn.onclick=()=>action('journey');
  play.querySelector('[data-qia-body]').appendChild(ayetTestBtn);
  const mem=section('memorize','Ezber','Hatırlamayı ve ayet sırasını ayrı egzersizlerle çalış.','Ezber araçları','deen-qia-memorize');
  mem.querySelector('[data-qia-body]').appendChild(actionGrid([
   {key:'memorize',icon:'◌',title:'Ezbere Başla',sub:'Mevcut surede hatırlama turu',primary:true},
   {key:'continuous',icon:'∞',title:'Kesintisiz Ezber',sub:'Öğrendiğin ayetleri art arda çağır'},
   {key:'weakmem',icon:'↻',title:'Zayıf Ayetler',sub:'Riskli ayetleri önce güçlendir',warn:true},
   {key:'sequence',icon:'⇅',title:'Ayet Sıralaması',sub:'Sure içindeki doğru sırayı kur'}
  ]));
  const progress=section('progress','İlerleme','Öğrenme, tekrar ve sure ustalığını birlikte izle.','Kişisel ölçüm','deen-qia-progress');
  progress.querySelector('[data-qia-body]').appendChild(actionGrid([
   {key:'progress',icon:'◫',title:'İlerleme Merkezi',sub:'Hedefler ve hafıza gücü',primary:true},
   {key:'mastery',icon:'★',title:'Sure Ustalığı',sub:'Seviye ve performans puanları'},
   {key:'review',icon:'↻',title:'Tekrar Planı',sub:'Bugün zamanı gelen ayetler'},
   {key:'plan',icon:'✓',title:'Kişisel Plan',sub:'Günlük çalışma temposunu ayarla'}
  ]));
  const coverage=document.createElement('div');coverage.className='deen-qia-coverage';coverage.innerHTML='<span>Kur’an alanı yalnız kayıtlı ayet, meal, ses ve ilerleme verilerini kullanır.</span><b>16 SURE · 90 AYET</b>';progress.querySelector('[data-qia-body]').appendChild(coverage);
  root.append(today,learn,play,mem,progress);
  const head=shell.querySelector('.deen-quran-head');if(head)head.insertAdjacentElement('afterend',nav());else shell.insertAdjacentElement('afterbegin',nav());
  const anchor=shell.querySelector('[data-qia-nav]');anchor?.insertAdjacentElement('afterend',root);
 }
 return root
}
function move(node,target){if(node&&target&&node.parentElement!==target)target.appendChild(node)}
function updateBadges(root){
 const s=stats(),set=(id,v)=>{const x=root.querySelector('[data-qia-badge="'+id+'"]');const value=window.DEEN_ARABIC_UI?.active?.()?DEEN_ARABIC_UI.translate(v):String(v);if(x&&x.textContent!==value)x.textContent=value};
 set('today',s.missionsDone+'/3 görev');
 set('learn',s.learned+'/90 ayet');
 set('play',s.weak?(''+s.weak+' zayıf ayet'):/^tr/.test(document.documentElement.lang||'tr')?'Meydan okuma hazır':'Challenge hazır');
 set('memorize',s.strength?('%'+Math.round(s.strength)+' hafıza'):'Ezber araçları');
 set('progress',s.due?(s.due+' tekrar bugün'):(s.learned?('Ustalık %'+s.mastery):'Başlanmadı'));
}
function organize(){
 const shell=document.querySelector?.('#leagueScreenBody .deen-quran-dashboard');if(!shell)return false;
 const root=ensureStructure(shell),body=id=>root.querySelector('[data-qia-body="'+id+'"]');
 const today=body('today'),play=body('play'),progress=body('progress');
 move(shell.querySelector('.deen-qdc'),today);
 move(shell.querySelector('.deen-quran-hero'),today);
 move(shell.querySelector('.deen-quran-today-grid'),today);
 move(shell.querySelector('[data-quran-reward-daily]'),today);
 move(shell.querySelector('[data-qarena-hub]'),play);
 move(shell.querySelector('.deen-quran-overview'),progress);
 move(shell.querySelector('.deen-quran-note'),progress);
 const quick=shell.querySelector('.deen-quran-quick');if(quick)quick.classList.add('deen-qia-legacy-quick');
 shell.querySelectorAll(':scope > .deen-quran-section-title').forEach(x=>x.style.display='none');
 updateBadges(root);document.documentElement.dataset.deenQuranHubIA='v10966';return true
}
function schedule(){clearTimeout(timer);timer=setTimeout(organize,35)}
const old=DEEN_QURAN.dashboardRender||DEEN_QURAN.render;
if(typeof old==='function'&&!old.__deenHubIAWrapped){const w=function(){const r=old.apply(this,arguments);schedule();return r};w.__deenHubIAWrapped=true;DEEN_QURAN.dashboardRender=w;DEEN_QURAN.render=w;window.leagueView=w;try{leagueView=w}catch(_){}}
document.addEventListener?.('deen:navigated',schedule);
if(typeof MutationObserver!=='undefined')DEEN_DOM_WATCH.on(schedule);
window.DEEN_QURAN_HUB_V2={organize,action,stats,audit:()=>({build:BUILD,sections:document.querySelectorAll?.('[data-qia-section]')?.length||0,nav:!!document.querySelector?.('[data-qia-nav]'),stats:stats()})};
schedule();
})();


(function(){
  if(window.__deenV624Applied)return;window.__deenV624Applied=true;
  const LOOP=['Öğren','Tanı','Hatırla','Uygula','Ustalaş'];
  function lessonTotal(stageId){const s=String(stageId||'').split('-').pop();return ({S01:3,S02:4,S03:4,S04:5,S05:4,S06:3,S07:1})[s]||3}
  function energyCost(stageId){
    const st=STAGES.find(s=>s.id===stageId);if(!st)return 0;
    return lessonTotal(stageId)===1?st.energy:Math.max(1,Math.min(3,Math.round(st.energy/2)));
  }
  function heartCount(){return state.premium?5:Math.max(0,Math.min(5,Math.ceil((state.energy||0)/6)))}
  function heartMarkup(cls='v624-heart'){const n=heartCount();let x='';for(let i=1;i<=5;i++)x+=`<span class="${cls} ${i<=n?'on':'off'}">♥</span>`;return x}
  function regenMinutes(){if(state.premium||state.energy>=MAX_ENERGY)return 0;const last=Number.isFinite(state.lastEnergyAt)?state.lastEnergyAt:Date.now();return Math.max(1,Math.ceil(Math.max(0,300000-(Date.now()-last))/60000))}
  function retryIntent(){const x=window.__v624EnergyIntent;if(!x?.stageId)return;setTimeout(()=>{try{startStage(x.stageId)}catch(e){console.warn(e)}},180)}
  document.addEventListener('deen:lesson-starting',event=>{const id=event?.detail?.stageId;if(event.defaultPrevented)return;if(id&&STAGES.some(s=>s.id===id))window.__v624EnergyIntent={stageId:id,cost:energyCost(id),at:Date.now()}});
  function paintEnergyModal(){
    const modal=document.getElementById('energyModal'),sheet=modal?.querySelector('.sheet');if(!sheet)return;
    const intent=window.__v624EnergyIntent||{};const cost=intent.cost||3;const missing=Math.max(0,cost-(state.energy||0));
    sheet.className='sheet v624-energy-modal';
    sheet.innerHTML=`<div class="v624-energy-icon">♥</div><h3>${state.energy<=0?'Enerjin bitti':'Biraz daha enerji gerekiyor'}</h3><p>${intent.stageId?`${esc((STAGES.find(s=>s.id===intent.stageId)||{}).title||'Bu ders')} için ${cost} enerji gerekiyor.`:'Bu derse devam etmek için enerjini yenile.'} Mevcut sistemde yanlış cevap ayrıca enerji düşürmez.</p><div class="v624-heart-row">${heartMarkup('')}</div><div class="v624-energy-stats"><div><strong>${state.premium?'∞':state.energy+'/30'}</strong><span>ENERJİ</span></div><div><strong>${missing||0}</strong><span>EKSİK</span></div><div><strong>${state.premium?'—':regenMinutes()+' dk'}</strong><span>YENİLENME</span></div></div><div class="v624-energy-tip">Enerji 5 dakikada +1 yenilenir. Premium yalnız konfor sağlar; dinî içerik kilitlenmez. Ödüllü reklam bu HTML prototipinde simülasyondur.</div><div class="v624-energy-actions"><button class="btn primary-energy" id="v624AdEnergy">ÖDÜLLÜ REKLAM SİMÜLASYONU · +10</button><button class="btn premium-energy" id="v624PremiumEnergy">PREMIUM · SINIRSIZ ENERJİ</button><button class="btn wait-energy" id="v624WaitEnergy">ŞİMDİLİK KAPAT</button></div>`;
    sheet.querySelector('#v624AdEnergy').onclick=()=>{rewardAd();retryIntent()};
    sheet.querySelector('#v624PremiumEnergy').onclick=()=>{if(!state.premium){state.premium=true;saveState();updateUI()}hideEnergy();retryIntent()};
    sheet.querySelector('#v624WaitEnergy').onclick=()=>hideEnergy();
  }
  window.showEnergy=function(){paintEnergyModal();document.getElementById('energyModal')?.classList.add('show');try{sound?.('wrong')}catch(_){}};
  function paintLessonEnergy(){
    if(!session||!document.getElementById('quizView'))return;let bar=document.getElementById('v624LessonEnergy');
    if(!bar){bar=document.createElement('div');bar.id='v624LessonEnergy';const qv=document.getElementById('quizView');const anchor=document.getElementById('mlStageProgress')||qv.firstElementChild;if(anchor?.parentNode)anchor.parentNode.insertBefore(bar,anchor);else qv.prepend(bar)}
    bar.innerHTML=`<span class="v624-hearts">${heartMarkup()}</span><span>${state.premium?'Premium · ∞ enerji':`${state.energy}/30 enerji`}</span>`;
  }
  function onV624Rendered(){try{paintLessonEnergy()}catch(e){}}
  function onV624Graded(e){
    const correct=e?.detail?.correct===true;
    const run=()=>{
      const hearts=[...document.querySelectorAll('#v624LessonEnergy .v624-heart.on')];
      const target=hearts.at(-1);
      if(target){
        target.classList.remove('warn','v624-heart-burst');
        void target.offsetWidth;
        target.classList.add(correct?'v624-heart-burst':'warn');
      }
    };
    if(!window.DEEN_RUNTIME_SCHEDULE?.question?.('v624-energy-feedback',e?.detail,run,{delays:[30]}))setTimeout(run,30);
  }
  document.addEventListener('deen:question-rendered',onV624Rendered);
  document.addEventListener('deen:question-graded',onV624Graded);
  document.addEventListener('deen:lesson-finishing',()=>document.getElementById('v624LessonEnergy')?.remove());
  document.addEventListener('deen:lesson-closing',()=>document.getElementById('v624LessonEnergy')?.remove());
  function lessonLabel(session){if(!session?.multiLessonStage)return session?.final?'Final':'Ders';if(session.lessonTotal===1)return'Challenge';return LOOP[Math.min(LOOP.length-1,Math.max(0,(session.lessonNo||1)-1))]}
  function stageMeta(stageId){return state.stageLessonMeta?.[stageId]||null}
  function nextStage(stageId){try{const u=stageId.slice(0,3),arr=unitStages(u),i=arr.findIndex(s=>s.id===stageId);return arr[i+1]||null}catch(e){return null}}
  function decorateResult(snapshot){
    const rv=document.getElementById('resultView');if(!rv?.classList.contains('show')||!snapshot)return;rv.classList.add('v624-premium-result');
    document.getElementById('v624ResultTop')?.remove();document.getElementById('v624LearningLoop')?.remove();document.getElementById('v624NextCard')?.remove();document.getElementById('v624SecondaryResult')?.remove();
    const total=snapshot.total||1,pct=snapshot.pct,passed=pct>=(snapshot.final?80:70),perfect=pct===100;
    const top=document.createElement('div');top.id='v624ResultTop';top.className='v624-result-topline';const badge=document.createElement('div');badge.className='v624-result-badge '+(perfect?'gold':passed?'':'retry');badge.textContent=snapshot.final?(perfect?'Altın performans':passed?'Final geçildi':'Tekrar öneriliyor'):(snapshot.completedNow?'Aşama tamamlandı':perfect?'Kusursuz ders':passed?'Mini ders geçildi':'Mini dersi tekrar et');top.append(badge);rv.insertBefore(top,document.getElementById('resultTitle'));
    const pctEl=document.getElementById('resultPct');if(pctEl){pctEl.style.setProperty('--v624-pct',pct+'%');pctEl.style.setProperty('--v624-ring',perfect?'#efd687':passed?'#4ce0c9':'#f08172')}
    if(snapshot.multi){
      const loop=document.createElement('div');loop.id='v624LearningLoop';loop.className='v624-loop';let steps='';const active=Math.min(5,snapshot.lessonNo);for(let i=1;i<=5;i++){const visible=i<=snapshot.lessonTotal;steps+=`<div class="v624-loop-step ${visible?(i<active?'done':i===active?'active':''):''}" style="${visible?'':'opacity:.22'}">${LOOP[i-1]}</div>`}loop.innerHTML=`<div class="v624-loop-title"><span>AŞAMA ÖĞRENME DÖNGÜSÜ</span><b>Ders ${snapshot.lessonNo}/${snapshot.lessonTotal}</b></div><div class="v624-loop-steps">${steps}</div>`;document.querySelector('.result-grid')?.before(loop)
    }
    const next=document.createElement('div');next.id='v624NextCard';next.className='v624-next-card '+(snapshot.completedNow?'gold':'');
    let title='',copy='',progress=0;
    if(snapshot.final){title=passed?'Büyük ödül seremonisi hazır':'Smart Review ile güçlendir';copy=passed?'Devam ettiğinde final ödül sandığı ve yeni kısım geçişi açılacak.':'Geçiş için %80 gerekiyor. Zayıf alanlarını tekrar ederek yeniden deneyebilirsin.';progress=pct}
    else if(snapshot.completedNow){const n=nextStage(snapshot.stageId);title=n?`Sıradaki aşama · ${n.title}`:'Ünite kapısı hazır';copy='Bu aşamadaki tüm mini dersleri tamamladın. Yol üzerindeki bir sonraki düğüm açıldı.';progress=100}
    else if(passed&&snapshot.multi){const nextNo=Math.min(snapshot.lessonTotal,snapshot.lessonNo+1);title=snapshot.lessonNo<snapshot.lessonTotal?`Sonraki mini ders · ${LOOP[Math.min(4,nextNo-1)]}`:'Aşamayı tamamla';copy=`${snapshot.lessonTotal} derslik bu aşamada ${Math.max(snapshot.lessonNo,stageMeta(snapshot.stageId)?.completedLessons||0)}/${snapshot.lessonTotal} ilerlemedesin.`;progress=(Math.max(snapshot.lessonNo,stageMeta(snapshot.stageId)?.completedLessons||0)/snapshot.lessonTotal)*100}
    else if(passed){title='Yolculuğa devam et';copy='Bu dersi başarıyla tamamladın. Öğrenme yolunda bir sonraki adıma geçebilirsin.';progress=100}
    else{title='Bu dersi tekrar et';copy='Yanlış yaptığın sorular tekrar sistemine eklendi. %70 ve üzeriyle geçtiğinde ilerleme açılır.';progress=pct}
    next.innerHTML=`<div class="v624-next-kicker">SIRADAKİ EN İYİ ADIM</div><div class="v624-next-title">${esc(title)}</div><div class="v624-next-copy">${esc(copy)}</div><div class="v624-progress-line"><i style="width:${Math.max(0,Math.min(100,progress))}%"></i></div>`;
    const extra=document.getElementById('v5ResultExtra');if(extra)extra.append(next);else document.getElementById('resultContinueBtn')?.before(next);
    const btn=document.getElementById('resultContinueBtn');if(btn){btn.classList.add('v624-main-cta');if(snapshot.final)btn.textContent=passed?'BÜYÜK ÖDÜLÜ TOPLA':'TEKRARA DÖN';else if(snapshot.completedNow)btn.textContent='YENİ AŞAMAYI AÇ';else if(passed&&snapshot.multi)btn.textContent=snapshot.lessonNo<snapshot.lessonTotal?'SONRAKİ MİNİ DERS':'AŞAMAYI TAMAMLA';else if(!passed)btn.textContent='DERSİ TEKRARLA'}
    if(passed&&!snapshot.final){const secondary=document.createElement('button');secondary.id='v624SecondaryResult';secondary.className='v624-secondary-result';secondary.textContent='ÖĞRENME YOLUNA DÖN';secondary.onclick=()=>{try{finishLesson();navigate('learnScreen')}catch(e){finishLesson()}};btn?.after(secondary)}
  }
  let v624PendingResult=null;
  document.addEventListener('deen:lesson-result-before',e=>{
    const s=e?.detail?.session;
    if(!s||s.macroStage){v624PendingResult=null;return}
    v624PendingResult={
      stageId:s.stage?.id,
      total:s.questions?.length||0,
      pct:s.questions?.length?Math.round((s.correct||0)/s.questions.length*100):0,
      lessonNo:s.lessonNo||1,
      lessonTotal:s.lessonTotal||1,
      multi:!!s.multiLessonStage,
      final:!!s.final,
      wasComplete:s.stage?.id?state.completed.includes(s.stage.id):false
    };
  });
  document.addEventListener('deen:lesson-result',()=>{
    const snap=v624PendingResult;v624PendingResult=null;
    if(!snap)return;
    snap.completedNow=!snap.wasComplete&&state.completed.includes(snap.stageId);
    setTimeout(()=>decorateResult(snap),90);
  });
  let v624PendingSectionResult=null;
  document.addEventListener('deen:section-result-before',event=>{
    const s=event?.detail?.session;
    v624PendingSectionResult=s?{
      stageId:s.stage?.id,
      total:s.questions?.length||0,
      pct:s.questions?.length?Math.round((s.correct||0)/s.questions.length*100):0,
      lessonNo:1,lessonTotal:1,multi:false,final:true,completedNow:false
    }:null;
  });
  document.addEventListener('deen:section-result',()=>{
    const snap=v624PendingSectionResult;v624PendingSectionResult=null;
    if(snap)setTimeout(()=>decorateResult(snap),100);
  });
  try{paintEnergyModal()}catch(e){}
})();

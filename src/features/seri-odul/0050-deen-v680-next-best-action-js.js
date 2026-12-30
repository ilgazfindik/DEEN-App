
(() => {
  if(window.__deenV680Applied)return;window.__deenV680Applied=true;
  const VERSION='6.8.0',STATE_VERSION=15;
  window.DEEN_RELEASE_VERSION=VERSION;window.DEEN_NEXT_ACTION_VERSION=VERSION;document.title='DEEN v6.8.0 — Next Best Action';
  const safe=x=>x&&typeof x==='object'&&!Array.isArray(x)?x:{};
  const clone=x=>{try{return JSON.parse(JSON.stringify(x))}catch(e){return x}};
  const esc680=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  function ensure(s=state){
    const m={version:VERSION,active:null,lastDecision:null,history:[],...safe(s.nextActionMeta)};
    m.history=Array.isArray(m.history)?m.history.filter(x=>x&&typeof x==='object').slice(-120):[];
    m.active=m.active&&typeof m.active==='object'?m.active:null;m.version=VERSION;s.nextActionMeta=m;s.nextActionVersion=VERSION;s.stateVersion=Math.max(STATE_VERSION,Number(s.stateVersion)||0);return s;
  }
  const journey=()=>{try{return window.DEEN_DAILY_JOURNEY?.status?.()||{}}catch(e){return{}}};
  const jsteps=()=>{try{return window.DEEN_DAILY_JOURNEY?.steps?.()||[]}catch(e){return[]}};
  const jnext=()=>{try{return window.DEEN_DAILY_JOURNEY?.next?.()||null}catch(e){return null}};
  const econ=()=>{try{return window.DEEN_ECONOMY?.status?.()||{}}catch(e){return{}}};
  const todayQuest=()=>safe(econ().quests);
  function optionalDecision(j,e){
    const due=Number(j.due)||0;
    if(due>0&&j.reviewAvailable)return{kind:'optional_review',source:'optional',title:'Bugünkü plan tamam.',detail:`İstersen ${Math.min(5,due)} soruluk kısa bir tekrar daha yapabilirsin.`,label:'İSTEĞE BAĞLI TEKRAR',action:"startSmartReview('quick')",reason:'Günlük hedef tamamlandı · ekstra oturum zorunlu değil',optional:true,gold:false};
    // The plan is done and no review waits: the button starts the next lesson for those who want to go on.
    const nl=j.nextLearning;
    if(nl?.action)return{kind:'done',source:'optional',title:'Bugünlük tamam.',detail:'Bugünkü hedefin tamam! İstersen devam edebilirsin.',label:nl.kind==='final'?'FİNALE GİR':'SIRADAKİ MİNİ DERS',action:nl.action,reason:'Günlük hedef tamamlandı',optional:true,gold:false};
    return{kind:'done',source:'optional',title:'Bugünlük tamam.',detail:'Bugünkü hedefin tamam! İstersen devam edebilirsin.',label:'ÖĞRENME YOLUNA DÖN',action:'DEEN_SHOW_PATH()',reason:'Günlük hedef tamamlandı',optional:true,gold:false};
  }
  // Shows the path itself: on the home page "go to the path" would otherwise do nothing.
  window.DEEN_SHOW_PATH=()=>{navigate('learnScreen');setTimeout(()=>document.getElementById('v5Paths')?.scrollIntoView({block:'start',behavior:state.settings?.reducedMotion?'auto':'smooth'}),60)};
  function decide(context='home'){
    ensure();const j=journey(),e=econ(),dc=safe(e.dailyChest),wc=safe(e.weeklyChest),n=jnext();let d;
    if(!j.complete&&n){d={kind:n.kind||'lesson',source:'daily_journey',title:n.title||'Sıradaki günlük adım',detail:n.detail||'',label:n.label||'DEVAM ET',action:n.action||"navigate('learnScreen')",reason:`Bugünkü Yolculuk · ${Number(j.done)||0}/${Number(j.total)||0}`,optional:false,gold:false};}
    else if(j.complete&&dc.ready&&!dc.claimed){d={kind:'daily_chest',source:'reward',title:'Günlük sandığın hazır.',detail:'Bugünkü Yolculuk ve 3 görev mührü tamamlandı. Ödülünü topla.',label:'KÜÇÜK SANDIĞI AÇ',action:'DEEN_ECONOMY.openDailyChest()',reason:'Günlük ödül döngüsündeki bekleyen tek zorunlu adım',optional:false,gold:true};}
    else if(j.complete&&wc.ready&&!wc.claimed){d={kind:'weekly_chest',source:'reward',title:'Haftalık ritim sandığın hazır.',detail:'5 farklı günde Bugünkü Yolculuk tamamlandı. Orta sandığı açabilirsin.',label:'ORTA SANDIĞI AÇ',action:'DEEN_ECONOMY.openWeeklyChest()',reason:'Haftalık ritim tamamlandı',optional:false,gold:true};}
    else d=optionalDecision(j,e);
    d.context=context;d.at=Date.now();state.nextActionMeta.lastDecision={...d,action:undefined};return d;
  }
  function execute(d,{closeLessonFirst=false}={}){
    if(!d)return;try{if(closeLessonFirst&&document.getElementById('lesson')?.classList.contains('active'))closeLesson()}catch(e){}
    if(d.kind==='daily_chest')return window.DEEN_ECONOMY?.openDailyChest?.();
    if(d.kind==='weekly_chest')return window.DEEN_ECONOMY?.openWeeklyChest?.();
    try{return Function(d.action||"navigate('learnScreen')")()}catch(e){console.warn('V6.8.0 action',e);try{navigate('learnScreen')}catch(_){}}
  }
  function stepMarkup(){const ss=jsteps();return ss.map((x,i)=>`<div class="v680-step ${x.done?'done':x.current?'current':''}"><span>${x.done?'✓':x.type==='review'?'↻':i+1}</span><b>${esc680(x.label||'Adım')}</b><small>${esc680(x.small||'')}</small></div>`).join('')}
  function homeHtml(){
    const j=journey(),e=econ(),d=decide('home'),q=safe(e.quests),w=safe(e.weeklyChest),ss=jsteps(),complete=!!j.complete;
    const badge=d.kind.includes('chest')?'HAZIR':complete?'TAMAM':Number(j.lessonTarget)?`${Number(j.lessons)||0}/${Number(j.lessonTarget)}`:`${Number(j.done)||0}/${Number(j.total)||0}`;
    const lg=window.DEEN_APP_LOCALE?.get?.()||'tr';
    // Somebody who has not finished a lesson yet is starting, not continuing.
    const fresh=!(Number(state.xp)>0)&&!(state.completed||[]).length;
    const kicker=lg==='tr'?'SIRADAKİ ADIM':'ŞİMDİKİ EN İYİ ADIM';
    if(fresh&&d.kind!=='final')d.title={tr:'İlk dersine başla.',en:'Start your first lesson.',de:'Starte deine erste Lektion.',fr:'Commence ta première leçon.',ar:'ابدأ درسك الأول.'}[lg]||d.title;
    return `<section class="lp-return v680-nba ${complete?'complete':''}"><div class="v680-top"><div><span class="v680-kicker">${kicker}</span></div><div class="v680-badge">${esc680(badge)}</div></div><h1>${esc680(d.title)}</h1><p>${esc680(d.detail)}</p><div class="v680-why"><i></i><b>Neden şimdi?</b><span>${esc680(d.reason)}</span></div>${ss.length?`<div class="v680-steps" style="--v680-count:${Math.max(1,ss.length)}">${stepMarkup()}</div>`:''}<button class="v680-main ${d.gold?'gold':''}" id="v680HomeAction">${esc680(d.label)}</button><div class="v680-meta"><div><b>${Number(q.done)||0}/3</b><small>GÖREV MÜHRÜ</small></div><div><b>${Math.min(Number(w.days)||0,5)}/5</b><small>HAFTALIK RİTİM</small></div><div><b>${Number(j.due)||0}</b><small>VADESİ GELEN</small></div></div></section>`;
  }
  window.__DEEN_FINAL_HOME_READY__=true;
function renderHome(){
    try{window.DEEN_DAILY_JOURNEY?.evaluate?.(day(),false);window.DEEN_ECONOMY?.evaluate?.(day(),false)}catch(e){}
    const host=document.getElementById('v5Return');if(!host)return;host.innerHTML=homeHtml();const btn=document.getElementById('v680HomeAction');if(btn){
      btn.style.setProperty('font-family','var(--deen-font-ui)','important');
      btn.style.setProperty('font-size','12.5px','important');
      btn.style.setProperty('font-weight','900','important');
      btn.style.setProperty('line-height','1','important');
      btn.style.setProperty('letter-spacing','.45px','important');
      btn.style.setProperty('-webkit-text-stroke','.16px currentColor','important');
      btn.dataset.deenCtaTypography='bold';
      btn.onclick=()=>execute(decide('home'));
    }
    const stats=document.getElementById('v5Stats');if(stats?.parentNode&&stats.nextElementSibling!==host)stats.after(host);const streak=document.getElementById('v622StreakPanel');if(streak?.parentNode&&host.nextElementSibling!==streak)host.after(streak);
  }
  function begin(kind){
    ensure();const d=decide('session_start');const s=session||{};const a={id:`nba-${Date.now()}-${Math.random().toString(36).slice(2,7)}`,startedAt:Date.now(),kind,recommendedKind:d.kind,recommendedSource:d.source,recommendedLabel:d.label,stageId:s.stage?.id||null,macroId:s.macroId||null,macroLesson:s.lessonNo||null,review:!!s.review};state.nextActionMeta.active=a;try{saveState()}catch(e){}renderSessionBrief();return a;
  }
  function renderSessionBrief(){
    const a=state.nextActionMeta?.active;if(!a||!document.getElementById('lesson')?.classList.contains('active'))return;const center=document.querySelector('.lesson-head-center');if(!center)return;let el=document.getElementById('v680SessionBrief');if(!el){el=document.createElement('div');el.id='v680SessionBrief';el.className='v680-session-brief';center.append(el)}const j=journey();const label=a.review?'HATIRLA':session?.macroRole||'ÖĞREN';el.innerHTML=`<i></i><b>${esc680(label)} · BUGÜNKÜ YOLCULUK ${Math.min(Number(j.done)||0,Number(j.total)||0)}/${Number(j.total)||0}</b>`;
  }
  function finishTelemetry(outcome,next){
    ensure();const a=state.nextActionMeta.active;if(!a)return;const row={...a,endedAt:Date.now(),durationMs:Math.max(0,Date.now()-Number(a.startedAt||Date.now())),outcome,nextKind:next?.kind||null,nextSource:next?.source||null,nextLabel:next?.label||null};state.nextActionMeta.history=[...state.nextActionMeta.history,row].slice(-120);state.nextActionMeta.active=null;try{saveState()}catch(e){}
  }
  function resultDecision(){return decide('result')}
  function decorateResult(){
    const rv=document.getElementById('resultView');if(!rv?.classList.contains('show'))return;const total=Number(session?.questions?.length)||0,pct=total?Math.round((Number(session?.correct)||0)/total*100):0;const macro=!!session?.macroStage,review=!!session?.review,final=!!session?.final;const threshold=final?80:macro?50:0,passed=pct>=threshold;const host=document.getElementById('v5ResultExtra')||rv;rv.querySelectorAll('.v55-next-card,.v624-next-card,.v680-result-next').forEach(x=>x.remove());const btn=document.getElementById('resultContinueBtn');if(!btn)return;delete btn.dataset.dsNext;delete btn.dataset.dsRetry;
    const completedMacro=macro&&(()=>{try{const m=window.DEEN_FIVE_STAGE?.meta?.(session.macroId);return Number(m?.completedLessons)>=Number(session.lessonTotal||999)}catch(e){return false}})();
    const keepMilestone=final||completedMacro;
    let d=resultDecision(),title=d.title,detail=d.detail,retry=!passed&&threshold>0;
    if(retry){title='Önce bu adımı sağlamlaştır.';detail=`Geçiş için %${threshold} gerekiyor. Aynı atanmış soru seti korunacak; yeni first-pass içerik tüketilmeyecek.`;d={kind:'retry',source:'lesson',label:macro?'MİNİ DERSİ TEKRARLA':btn.textContent,reason:'Geçiş eşiği henüz tamamlanmadı',gold:false};}
    else if(keepMilestone){const unitFinished=macro&&Number(session?.macroDef?.index)===4;title=final?'Ustalık sonucu hazır.':unitFinished?'Ünite tamamlandı. Büyük ödül akışı hazır.':'Aşama tamamlandı. Yeni düğüm açıldı.';detail=final?'Final sonucunu kapat; ilerleme ve ustalık akışı ardından güncellenecek.':unitFinished?'Önce ünite tamamlama akışını kapat; günlük plan yeni duruma göre yeniden hesaplanacak.':'Önce yeni aşamayı aç; günlük plan ardından yeni ilerleme durumuna göre yeniden hesaplanacak.';d={kind:'milestone',source:'progression',label:btn.textContent,reason:'Progression milestone önce tamamlanır',gold:true};}
    const box=document.createElement('div');box.className=`v680-result-next ${d.gold?'gold':''} ${retry?'retry':''}`;box.innerHTML=`<div class="head"><span>SIRADAKİ EN İYİ ADIM</span><b>${retry?'TEKRAR':d.source==='progression'?'İLERLEME':d.source==='reward'?'ÖDÜL':d.optional?'İSTEĞE BAĞLI':'GÜNLÜK PLAN'}</b></div><strong>${esc680(title)}</strong><p>${esc680(detail)}</p>`;btn.before(box);btn.classList.add('v680-next-cta');
    if(!retry&&!keepMilestone){btn.dataset.dsNext='1';btn.textContent=d.label;btn.onclick=()=>{finishTelemetry({pct,passed:true},d);execute(d,{closeLessonFirst:true})};}
    else if(retry){btn.dataset.dsRetry='1';const old=btn.onclick;btn.onclick=()=>{finishTelemetry({pct,passed:false},d);return old?.call(btn)};}
    else{const old=btn.onclick;btn.onclick=()=>{finishTelemetry({pct,passed:true,milestone:true},d);return old?.call(btn)};}
  }
  document.addEventListener('deen:return-card-rendered',()=>{try{renderHome()}catch(e){console.warn('V6.8.0 home',e)}});
  document.addEventListener('deen:navigated',event=>{const d=event?.detail||{};if(d.id==='learnScreen'||d.activeScreen==='learnScreen')setTimeout(()=>{try{renderHome()}catch(e){}},0)});
  document.addEventListener('deen:question-rendered',()=>{try{renderSessionBrief()}catch(e){}});
  document.addEventListener('deen:macro-stage-started',event=>{
    if(event?.detail?.started!==true)return;
    document.querySelectorAll('#resultView .v680-result-next').forEach(x=>x.remove());
    begin('lesson');
  });
  document.addEventListener('deen:review-started',event=>{
    if(event?.detail?.started!==true)return;
    document.querySelectorAll('#resultView .v680-result-next').forEach(x=>x.remove());
    begin('review');
  });
  document.addEventListener('deen:section-final-started',event=>{
    if(event?.detail?.started===true)begin('final');
  });
  document.addEventListener('deen:lesson-result',()=>{try{window.DEEN_DAILY_JOURNEY?.evaluate?.(day(),true);window.DEEN_ECONOMY?.evaluate?.(day(),false);decorateResult()}catch(e){console.warn('V6.8.0 result',e)}});
  document.addEventListener('deen:section-result',()=>{try{decorateResult()}catch(e){}});
  document.addEventListener('deen:profile-rendered',()=>{try{const f=document.querySelector('#profileScreenBody .v5-footer-note');if(f)f.innerHTML='DEEN 6.8.0 · Next Best Action<br>XP ve Pırıltı yalnız öğrenme sistemini oyunlaştırır; ibadet puanlanmaz.'}catch(e){}});
  document.addEventListener('deen:state-saving',()=>{ensure()});
  window.DEEN_NEXT_ACTION={version:VERSION,stateVersion:STATE_VERSION,decide:(context='home')=>clone(decide(context)),execute:(context='home')=>execute(decide(context)),render:()=>renderHome(),session:()=>clone(state.nextActionMeta?.active||null),history:()=>clone(state.nextActionMeta?.history||[])};
  window.DEEN_NEXT_ACTION_QA={version:VERSION,stateVersion:STATE_VERSION,snapshot:()=>clone({decision:decide('qa'),journey:journey(),economy:econ(),active:state.nextActionMeta?.active||null,historyCount:state.nextActionMeta?.history?.length||0}),ctaCount:()=>document.querySelectorAll('#v5Return .v680-main').length,resultState:()=>{const box=document.querySelector('#resultView.show .v680-result-next');const btn=document.getElementById('resultContinueBtn');return box?{present:true,title:box.querySelector('strong')?.textContent||'',copy:box.querySelector('p')?.textContent||'',button:btn?.textContent||''}:{present:false}},futureActionConflict:()=>document.querySelectorAll('#v5Return .v680-main').length!==1};
  ensure();try{saveState()}catch(e){}setTimeout(()=>{try{updateUI();renderHome()}catch(e){console.warn('V6.8.0 init',e)}},120);
})();

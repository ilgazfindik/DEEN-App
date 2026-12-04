(function runtime(config){
  if(window.__deenV940SpacedReview)return;window.__deenV940SpacedReview=true;
  const VERSION=config.version,BUILD=config.build,DAY=config.day,TARGETS=config.targets,CHECKPOINTS=config.checkpoints;
  const KEY='u01SpacedReviews',RETRY='__deenReviewRetry';let scheduled=0,started=0,completed=0,last=null;
  const clone=value=>JSON.parse(JSON.stringify(value));
  function getSession(){let value=null;try{value=session}catch(_){try{value=window.session}catch(__){}}return value}
  function store(){if(!state[KEY]||typeof state[KEY]!=='object'||Array.isArray(state[KEY]))state[KEY]={};return state[KEY]}
  function checkpointTemplate(key,learnedAt){const rule=CHECKPOINTS[key];return{key,label:rule.label,dueAt:learnedAt+rule.days*DAY,completedAt:null,firstCorrect:null,total:rule.positions.length,score:null}}
  function normalize(){
   const data=store();let changed=false;
   for(const [stageId,entry] of Object.entries(data)){
    if(!TARGETS.includes(stageId)||!entry||typeof entry!=='object'){delete data[stageId];changed=true;continue}
    const learnedAt=Number(entry.learnedAt)||Date.now();entry.learnedAt=learnedAt;entry.stageId=stageId;entry.checkpoints=entry.checkpoints&&typeof entry.checkpoints==='object'?entry.checkpoints:{};
    for(const key of Object.keys(CHECKPOINTS)){
     const base=checkpointTemplate(key,learnedAt),current=entry.checkpoints[key];
     entry.checkpoints[key]={...base,...(current&&typeof current==='object'?current:{})};
     entry.checkpoints[key].dueAt=base.dueAt;entry.checkpoints[key].total=base.total;
    }
   }
   return changed;
  }
  function stageQuestionIds(stageId){let questions=[];try{questions=typeof chooseQuestions==='function'?chooseQuestions(stageId):window.chooseQuestions?.(stageId)||[]}catch(_){}return[...new Set(questions.map(q=>String(q?.id||'')).filter(Boolean))]}
  function syncQuestionSchedule(stageId,nextReview,lastSeen,stability){
   if(!state.reviewSchedule||typeof state.reviewSchedule!=='object')state.reviewSchedule={};
   for(const id of stageQuestionIds(stageId)){
    const current=state.reviewSchedule[id]&&typeof state.reviewSchedule[id]==='object'?state.reviewSchedule[id]:{};
    state.reviewSchedule[id]={lastSeen:Number(current.lastSeen)||Number(lastSeen)||0,correctCount:Number(current.correctCount)||0,wrongCount:Number(current.wrongCount)||0,nextReview:Number(nextReview)||0,stability:Number(stability)||0,recent:Array.isArray(current.recent)?current.recent.slice(-5):[],spacedReviewManaged:true,spacedReviewStage:stageId};
   }
  }
  function scheduleStage(stageId,learnedAt=Date.now()){
   if(!TARGETS.includes(stageId))return null;normalize();const data=store();
   if(data[stageId])return clone(data[stageId]);
   const at=Number(learnedAt)||Date.now();data[stageId]={version:VERSION,stageId,learnedAt:at,createdAt:Date.now(),checkpoints:{d1:checkpointTemplate('d1',at),d7:checkpointTemplate('d7',at)}};
   syncQuestionSchedule(stageId,data[stageId].checkpoints.d1.dueAt,at,1);
   scheduled++;last={type:'scheduled',stageId,at};try{saveState()}catch(_){}renderPanel();return clone(data[stageId]);
  }
  function migrateCompleted(){
   normalize();let changed=false;
   for(const stageId of TARGETS){
    if(!state.completed?.includes(stageId)||store()[stageId])continue;
    const history=[...(state.history||[])].reverse().find(item=>item?.stage===stageId&&!item?.review),at=Number(history?.at)||Date.now();scheduleStage(stageId,at);changed=true;
   }
   if(changed)try{saveState()}catch(_){}
  }
  function pending(now=Date.now()){
   normalize();const rows=[];
   for(const stageId of TARGETS){const entry=store()[stageId];if(!entry)continue;
    for(const key of ['d1','d7']){const checkpoint=entry.checkpoints[key];if(checkpoint.completedAt)continue;rows.push({stageId,key,...clone(checkpoint),learnedAt:entry.learnedAt,due:checkpoint.dueAt<=now});break}
   }
   return rows.sort((a,b)=>a.dueAt-b.dueAt);
  }
  function due(now=Date.now()){return pending(now).filter(item=>item.due)}
  function markComplete(stageId,key,firstCorrect,total,at=Date.now()){
   normalize();const entry=store()[stageId],checkpoint=entry?.checkpoints?.[key];if(!checkpoint||checkpoint.completedAt)return checkpoint?clone(checkpoint):null;
   const count=Math.max(0,Math.min(Number(total)||checkpoint.total,Number(firstCorrect)||0)),size=Math.max(1,Number(total)||checkpoint.total);
   checkpoint.completedAt=Number(at)||Date.now();checkpoint.firstCorrect=count;checkpoint.total=size;checkpoint.score=Math.round(count/size*100);
   if(key==='d1')syncQuestionSchedule(stageId,entry.checkpoints.d7.dueAt,checkpoint.completedAt,7);
   else syncQuestionSchedule(stageId,checkpoint.completedAt+30*DAY,checkpoint.completedAt,30);
   completed++;last={type:'completed',stageId,key,score:checkpoint.score,at:checkpoint.completedAt};
   try{saveState()}catch(_){}renderPanel();return clone(checkpoint);
  }
  function stageTitle(stageId){try{return STAGES.find(item=>item.id===stageId)?.title||stageId}catch(_){return stageId}}
  function reviewQuestions(stageId,key){
   const rule=CHECKPOINTS[key];if(!rule)return[];let pool=[];
   try{pool=typeof chooseQuestions==='function'?chooseQuestions(stageId):window.chooseQuestions?.(stageId)||[]}catch(_){}
   const ordered=[...pool].sort((a,b)=>(Number(a.pilot_order)||0)-(Number(b.pilot_order)||0));
   return rule.positions.map(position=>ordered[position-1]).filter(Boolean).map(question=>{
    const item=clone(question);delete item.teaching_card;item.__v940SpacedReview=true;item.__v940ReviewOriginalId=String(question.id);item.__v940Checkpoint=key;return item;
   });
  }
  function openReview(stageId,key,{force=false}={}){
   normalize();const entry=store()[stageId],checkpoint=entry?.checkpoints?.[key];if(!checkpoint||checkpoint.completedAt)return false;
   if(!force&&checkpoint.dueAt>Date.now())return false;
   const questions=reviewQuestions(stageId,key);if(questions.length!==CHECKPOINTS[key].positions.length)return false;
   session={stage:{id:'SMART',title:CHECKPOINTS[key].label,xp:35,energy:0},questions,index:0,correct:0,combo:0,bestCombo:0,review:true,startedAt:Date.now(),v5responses:[],__v940Spaced:{stageId,key,firstAttempts:{},firstCorrect:0,total:questions.length}};
   const lesson=document.getElementById('lesson'),quiz=document.getElementById('quizView');if(!lesson||!quiz)return false;
   lesson.classList.add('active');quiz.style.display='flex';resetResultView(false);setLessonStatus(false);renderQuestion();
   started++;last={type:'started',stageId,key,at:Date.now()};try{saveState();updateUI()}catch(_){}return true;
  }
  function startNext(){const item=due()[0];return item?openReview(item.stageId,item.key):false}
  function formatRemaining(timestamp){const diff=timestamp-Date.now();if(diff<=0)return'Hazır';const days=Math.ceil(diff/DAY);return days===1?'Yarın':days+' gün sonra'}
  function escapeHtml(value){return String(value).replace(/[&<>'"]/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;',"'":'&#39;','"':'&quot;'}[char]))}
  function renderPanel(){
   const screen=document.getElementById('reviewScreen');if(!screen)return false;migrateCompleted();
   const scroll=screen.querySelector('.scroll')||screen;let panel=document.getElementById('v940SpacedPanel');
   if(!panel){panel=document.createElement('section');panel.id='v940SpacedPanel';panel.className='v940-spaced-panel';const anchor=scroll.querySelector('.mini-grid')?.nextElementSibling||scroll.querySelector('.glass');anchor?scroll.insertBefore(panel,anchor):scroll.append(panel)}
   const rows=pending(),ready=rows.filter(item=>item.due),all=Object.values(store()),done=all.reduce((sum,entry)=>sum+Object.values(entry.checkpoints||{}).filter(cp=>cp.completedAt).length,0);
   const list=rows.slice(0,7).map(item=>`<div class="v940-review-row ${item.due?'due':'upcoming'}"><div><b>${escapeHtml(stageTitle(item.stageId))}</b><span>${escapeHtml(item.label)}</span></div><strong>${escapeHtml(formatRemaining(item.dueAt))}</strong></div>`).join('');
   panel.innerHTML=`<div class="v940-panel-head"><div><span>ARALIKLI TEKRAR</span><h2>1. gün + 7. gün</h2></div><strong>${ready.length} HAZIR</strong></div><p>Dersi bitirdiğin gün değil, unutma başlamadan hemen önce hatırla.</p>${list||'<div class="v940-empty">Bir U01 dersi tamamladığında tekrar takvimin burada oluşacak.</div>'}<button type="button" ${ready.length?'':'disabled'}>${ready.length?'SIRADAKİ TEKRARI BAŞLAT':'ŞİMDİLİK TAMAM'}</button><small>${done} kontrol noktası tamamlandı</small>`;
   panel.querySelector('button').onclick=startNext;
   const oldCopy=[...screen.querySelectorAll('.page-sub')].find(el=>el.textContent.includes('1 → 3 → 7'));if(oldCopy)oldCopy.textContent='Yanlışlar aynı derste düzeltilir; kalıcı öğrenme 1. ve 7. gün kontrol edilir.';
   const nav=document.querySelector('.bottomnav [data-screen="reviewScreen"]');if(nav){let badge=nav.querySelector('.v940-due-badge');if(ready.length&&!badge){badge=document.createElement('span');badge.className='v940-due-badge';nav.append(badge)}if(badge){badge.textContent=String(Math.min(ready.length,9));badge.hidden=!ready.length}}
   return true;
  }
  function installLifecycle(){
   document.addEventListener('deen:question-grading',event=>{
    const s=getSession(),meta=s?.__v940Spaced,actual=event?.detail?.question||s?.questions?.[Number(s?.index)||0];
    if(meta&&actual&&s?.answeredIndex!==s?.index&&!actual[RETRY]){
     const id=String(actual.__v940ReviewOriginalId||actual.id);
     if(!Object.prototype.hasOwnProperty.call(meta.firstAttempts,id)){
      meta.firstAttempts[id]=event?.detail?.correct===true;
      if(event?.detail?.correct===true)meta.firstCorrect++;
     }
    }
   });
   document.addEventListener('deen:lesson-result-before',event=>{
    const s=event?.detail?.session||getSession(),meta=s?.__v940Spaced;
    if(meta)s.correct=meta.firstCorrect;
   });
   document.addEventListener('deen:lesson-result',event=>{
    const s=event?.detail?.session||getSession(),meta=s?.__v940Spaced;
    if(meta){
     const result=markComplete(meta.stageId,meta.key,meta.firstCorrect,meta.total),pct=result?.score??0;
     const title=document.getElementById('resultTitle'),subtitle=document.getElementById('resultSubtitle'),percent=document.getElementById('resultPct'),correct=document.getElementById('resultCorrect');
     if(title)title.textContent=CHECKPOINTS[meta.key].label+' tamamlandı';
     if(subtitle)subtitle.textContent='Gecikmeli hatırlama doğruluğu';
     if(percent)percent.textContent=pct+'%';
     if(correct)correct.textContent=meta.firstCorrect+'/'+meta.total;
     const extra=document.createElement('div');extra.className='v940-result-note';
     extra.textContent=meta.key==='d1'?'Bir sonraki kontrol, ilk öğrenmeden 7 gün sonra.':'Bu dersin 1 ve 7 günlük tekrar döngüsü tamamlandı.';
     document.getElementById('resultContinueBtn')?.before(extra);
    }else if(s&&TARGETS.includes(String(s.stage?.id||''))&&state.completed?.includes(s.stage.id)){
     scheduleStage(s.stage.id,Date.now());
    }
    renderPanel();
   });
   document.addEventListener('deen:ui-updated',()=>queueMicrotask(renderPanel));
   return true;
  }
  function install(){normalize();migrateCompleted();installLifecycle();renderPanel();document.addEventListener('visibilitychange',()=>{if(!document.hidden)renderPanel()});window.addEventListener?.('pageshow',renderPanel);document.documentElement.dataset.deenSpacedReview='ready'}
  window.DEEN_SPACED_REVIEW={version:VERSION,build:BUILD,day:DAY,targets:[...TARGETS],checkpoints:clone(CHECKPOINTS),schedule:scheduleStage,pending,due,markComplete,questions:reviewQuestions,start:openReview,startNext,render:renderPanel,sync:syncQuestionSchedule,state:()=>clone(store()),check:()=>({version:VERSION,build:BUILD,ready:true,scheduled,started,completed,due:due().length,pending:pending().length,last})};
  install();
 })({"version":"9.4.0-U01-SPACED-REVIEW","build":"940spaced1","day":86400000,"targets":["U01-S01","U01-S02","U01-S03","U01-S04","U01-S05","U01-S06","U01-S07"],"checkpoints":{"d1":{"label":"1 günlük tekrar","days":1,"positions":[3,5,7,9,11,12]},"d7":{"label":"7 günlük tekrar","days":7,"positions":[2,4,6,8,10,12]}}});

(() => {
  if(window.__deenV633RetentionApplied)return;
  window.__deenV633RetentionApplied=true;
  window.DEEN_RETENTION_SCHEDULER_VERSION='6.3.3';
  window.DEEN_V633={version:'6.3.3',stateVersion:10};
  const clone633=x=>{try{return JSON.parse(JSON.stringify(x))}catch(e){return x}};
  function ensureTelemetry(){
    state.pedagogyTelemetry=state.pedagogyTelemetry&&typeof state.pedagogyTelemetry==='object'?state.pedagogyTelemetry:{};
    state.pedagogyTelemetry.version='6.3.3';
    state.pedagogyTelemetry.lessons=state.pedagogyTelemetry.lessons&&typeof state.pedagogyTelemetry.lessons==='object'?state.pedagogyTelemetry.lessons:{};
    return state.pedagogyTelemetry;
  }
  function counts(items,key){return (items||[]).reduce((m,q)=>{const k=q?.[key]||'unknown';m[k]=(m[k]||0)+1;return m},{})}
  function scheduleSummary(s){
    const ids=(s?.questions||[]).map(q=>q.id),now=Date.now();let durable=0,dueSoon=0;
    for(const id of ids){const r=state.reviewSchedule?.[id];if(!r)continue;if(Number(r.stability)>0&&Number(r.nextReview)>Number(r.lastSeen))durable++;if(Number(r.nextReview)>now&&Number(r.nextReview)<=now+DAY)dueSoon++}
    return {durable,dueSoon};
  }
  function record(s,pct){
    if(!s?.macroStage)return null;const t=ensureTelemetry(),key=`${s.macroId}:L${s.lessonNo}`,prev=t.lessons[key]||{},responses=Array.isArray(s.v5responses)?s.v5responses:[];
    const row={macroId:s.macroId,unit:s.stage?.unit||null,role:s.macroRole,lessonNo:s.lessonNo,profileKey:s.pedagogyProfile?.key||null,profileTitle:s.pedagogyProfile?.title||null,attempts:(Number(prev.attempts)||0)+1,lastScore:pct,lastAt:Date.now(),questionIds:(s.questions||[]).map(q=>q.id),wrongIds:responses.filter(r=>!r.correct).map(r=>r.id),activityCounts:counts(s.questions,'activity_type'),cognitiveCounts:counts(s.questions,'cognitive_level'),difficultyCounts:counts(s.questions,'difficulty'),review:scheduleSummary(s)};
    t.lessons[key]=row;const keys=Object.keys(t.lessons);if(keys.length>225)keys.sort((a,b)=>(t.lessons[a]?.lastAt||0)-(t.lessons[b]?.lastAt||0)).slice(0,keys.length-225).forEach(k=>delete t.lessons[k]);return row;
  }
  function debrief(s,row){
    const host=document.getElementById('v5ResultExtra');if(!host||!s?.macroStage||!row)return;host.querySelector('.v633-debrief')?.remove();
    const d=s.macroDef,m=window.DEEN_FIVE_STAGE?.meta?.(d.id),passed=row.lastScore>=70,nextNo=Math.min(d.lessons,(Number(m?.completedLessons)||0)+1),next=window.DEEN_PEDAGOGY?.profile?.(d.id,nextNo),types=Object.keys(row.activityCounts||{}).filter(k=>k!=='unknown').length,wrong=row.wrongIds.length;
    const box=document.createElement('div');box.className='v633-debrief';box.innerHTML=`<div class="head"><b>${esc(row.profileTitle||'Mini ders')} · öğrenme özeti</b><span>HAFIZA PLANI AKTİF</span></div><div class="v633-debrief-grid"><div><strong>${types}</strong><small>ETKİNLİK TÜRÜ</small></div><div><strong>${wrong}</strong><small>TEKRAR ÖNCELİĞİ</small></div><div><strong>${row.review.durable}/${row.questionIds.length}</strong><small>KALICI PLAN</small></div></div><p>${passed?(m?.completedLessons>=d.lessons?'Bu macro aşama tamamlandı; bir sonraki düğüm artık açılabilir.':`Sıradaki mini ders: <span class="next">${esc(next?.title||'sonraki adım')}</span>.`):'Aynı atanmış soru seti korunur; tekrar denemesi yeni first-pass içeriği tüketmez.'}</p>`;host.append(box);
  }
  let v633PendingResult=null;
  document.addEventListener('deen:lesson-result-before',e=>{
    const s=e?.detail?.session;
    if(!s?.macroStage){v633PendingResult=null;return}
    const total=s.questions?.length||0;
    const pct=total?Math.round((s.correct||0)/total*100):0;
    v633PendingResult={s,pct};
  });
  document.addEventListener('deen:lesson-result',()=>{
    const pending=v633PendingResult;v633PendingResult=null;
    if(!pending)return;
    try{
      const row=record(pending.s,pending.pct);
      debrief(pending.s,row);
      saveState();
    }catch(e){console.warn('V6.3.3 debrief',e)}
  });
  document.addEventListener('deen:state-saving',()=>{
    ensureTelemetry();
    for(const r of Object.values(state.reviewSchedule||{})){
      if(!r||typeof r!=='object')continue;
      const st=Number(r.stability);r.stability=Number.isFinite(st)?Math.max(0,Math.min(60,st)):0;
      if(!Number.isFinite(Number(r.nextReview)))r.nextReview=0;
    }
  });
  window.DEEN_RETENTION_QA={
    version:'6.3.3',
    snapshot:id=>clone633(state.reviewSchedule?.[id]||null),
    telemetry:()=>clone633(ensureTelemetry()),
    intervalDays:id=>{const r=state.reviewSchedule?.[id];return r&&r.lastSeen&&r.nextReview?Math.max(0,(r.nextReview-r.lastSeen)/DAY):0}
  };
  ensureTelemetry();saveState();
})();

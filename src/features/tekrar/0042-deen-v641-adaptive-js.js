
(() => {
  if(window.__deenV641AdaptiveApplied)return;
  window.__deenV641AdaptiveApplied=true;
  window.DEEN_ADAPTIVE_VERSION='6.4.1';
  window.DEEN_RELEASE_VERSION='6.4.1';
  const VERSION='6.4.1', STATE_VERSION=12, DAY640=86400000;
  const clone640=x=>{try{return JSON.parse(JSON.stringify(x))}catch(e){return x}};
  const finite640=(x,f=0,min=-Infinity,max=Infinity)=>{x=Number(x);return Number.isFinite(x)?Math.max(min,Math.min(max,x)):f};
  const unitId=n=>'U'+String(n).padStart(2,'0');
  const qUnit=q=>q?.stage_id?.slice(0,3)||'';
  let eligibilityCache640=null;
  const clearEligibility640=()=>{eligibilityCache640=null};
  function eligibility640(){
    if(!eligibilityCache640||eligibilityCache640.owner!==state||eligibilityCache640.bankSize!==QUESTIONS.length||eligibilityCache640.completedSize!==(state.completed||[]).length||eligibilityCache640.answered!==state.answered){
      eligibilityCache640={owner:state,bankSize:QUESTIONS.length,completedSize:(state.completed||[]).length,answered:state.answered,completed:new Set(state.completed||[]),firstPass:new Map(),concepts:new Map()};
    }
    return eligibilityCache640;
  }
  const firstPassIds=u=>{const cache=eligibility640();if(!cache.firstPass.has(u))cache.firstPass.set(u,new Set(state.unitPedagogyMeta?.[u]?.firstPassSeenIds||[]));return cache.firstPass.get(u)};
  const completedStages=()=>eligibility640().completed;
  for(const event of ['deen:state-saving','deen:lesson-result','deen:question-graded'])document.addEventListener(event,clearEligibility640);
  const now640=()=>Date.now();
  function hash640(s){let h=2166136261>>>0;for(const c of String(s)){h^=c.charCodeAt(0);h=Math.imul(h,16777619)>>>0}return h>>>0}
  function jitter640(id,salt=''){return (hash640(day()+'|'+salt+'|'+id)%1000)/1000}
  function ensureAdaptive(s=state){
    if(!s||typeof s!=='object')return s;
    const a=s.adaptiveReviewMeta&&typeof s.adaptiveReviewMeta==='object'?s.adaptiveReviewMeta:{};
    a.version=VERSION;
    a.lastPlan=a.lastPlan&&typeof a.lastPlan==='object'?a.lastPlan:null;
    a.lastResult=a.lastResult&&typeof a.lastResult==='object'?a.lastResult:null;
    a.history=Array.isArray(a.history)?a.history.slice(-60):[];
    a.sessions=finite640(a.sessions,0,0,1000000);
    s.adaptiveReviewMeta=a;
    s.adaptiveMasteryVersion=VERSION;
    s.stateVersion=Math.max(STATE_VERSION,Number(s.stateVersion)||0);
    return s;
  }
  function safe640(q){return !!q && !(typeof audioBlocked==='function'&&audioBlocked(q))&&!deenRetired(q)}
  function hasPedagogyHistory640(u){const m=state.unitPedagogyMeta?.[u],fp=firstPassIds(u);return fp.size>0||Number(m?.firstPassStartedAt)>0||Number(m?.firstPassCompletedAt)>0}
  function attempted640(q){return !!state.reviewSchedule?.[q.id]}
  function completedFirstPass640(q){const u=qUnit(q);return firstPassIds(u).has(q.id)&&completedStages().has(q.stage_id)}
  function learnedConceptSet640(u){
    const cache=eligibility640();if(cache.concepts.has(u))return cache.concepts.get(u);
    const set=new Set();
    for(const q of QUESTIONS){
      if(qUnit(q)!==u)continue;
      if((attempted640(q)||completedFirstPass640(q))&&q.concept_id)set.add(q.concept_id);
    }
    cache.concepts.set(u,set);return set;
  }
  function allowed640(q){
    if(!safe640(q))return false;
    const u=qUnit(q);
    // A merely assigned-but-abandoned question is not reviewable yet. It becomes learned after an answer
    // or after its technical stage is actually completed. This prevents Smart Review from bypassing progression.
    if(attempted640(q)||completedFirstPass640(q))return true;
    if(!completedStages().has(q.stage_id))return false;
    // Legacy saves without v6.3 first-pass metadata keep their old completed-stage review behavior.
    if(!hasPedagogyHistory640(u))return true;
    // In modern saves, a reserved variation may reinforce only a concept the learner has already met.
    return !!q.concept_id&&learnedConceptSet640(u).has(q.concept_id);
  }
  function learned640(q){
    if(!safe640(q))return false;
    const u=qUnit(q);
    if(attempted640(q)||completedFirstPass640(q))return true;
    // Completed-stage fallback exists only for legacy saves that predate first-pass metadata.
    return !hasPedagogyHistory640(u)&&completedStages().has(q.stage_id);
  }
  function conceptRows(unit=null){
    const now=now640(),map=new Map();
    for(const q of QUESTIONS){
      const u=qUnit(q);if(unit&&u!==unit)continue;if(!learned640(q))continue;
      const cid=q.concept_id||'uncategorized',key=u+'|'+cid;
      let x=map.get(key);if(!x){x={key,unit:u,conceptId:cid,topic:q.topic||cid,questionIds:[],stageIds:new Set(),attemptedIds:new Set(),correct:0,wrong:0,recent:[],stabilities:[],due:0,mistakes:0,lastSeen:0};map.set(key,x)}
      x.questionIds.push(q.id);x.stageIds.add(q.stage_id);
      const r=state.reviewSchedule?.[q.id];
      if(r){
        const c=finite640(r.correctCount),w=finite640(r.wrongCount);x.correct+=c;x.wrong+=w;if(c+w>0)x.attemptedIds.add(q.id);
        if(Array.isArray(r.recent))x.recent.push(...r.recent.slice(-5).map(v=>v?1:0));
        const st=finite640(r.stability,0,0,60);if(c+w>0)x.stabilities.push(st);
        if(Number(r.nextReview)>0&&Number(r.nextReview)<=now)x.due++;
        x.lastSeen=Math.max(x.lastSeen,finite640(r.lastSeen));
      }
      if(state.mistakes?.includes(q.id))x.mistakes++;
    }
    const out=[];
    for(const x of map.values()){
      const attempts=x.correct+x.wrong;
      const acc=attempts?x.correct/attempts:0;
      const recentAcc=x.recent.length?x.recent.reduce((a,b)=>a+b,0)/x.recent.length:acc;
      const avgStability=x.stabilities.length?x.stabilities.reduce((a,b)=>a+b,0)/x.stabilities.length:0;
      const stageScores=[...x.stageIds].map(id=>finite640(state.stageScores?.[id],0,0,100)).filter(v=>v>0);
      const baseline=stageScores.length?stageScores.reduce((a,b)=>a+b,0)/stageScores.length/100:0;
      const coverage=Math.min(1,x.attemptedIds.size/Math.max(1,Math.min(4,x.questionIds.length)));
      const stability=Math.min(1,avgStability/7);
      const duePenalty=x.attemptedIds.size?Math.min(1,x.due/x.attemptedIds.size):0;
      const mistakePenalty=Math.min(1,x.mistakes/Math.max(1,x.questionIds.length));
      let score;
      if(attempts){score=100*(.43*recentAcc+.20*acc+.15*stability+.12*coverage+.10*baseline)-12*duePenalty-8*mistakePenalty}
      else score=baseline*45;
      score=Math.round(Math.max(0,Math.min(100,score)));
      const band=score>=85&&coverage>=.5?'strong':score>=70?'stable':score>=50?'developing':'weak';
      out.push({...x,stageIds:[...x.stageIds],attemptedIds:[...x.attemptedIds],attempts,accuracy:Math.round(acc*100),recentAccuracy:Math.round(recentAcc*100),avgStability:Number(avgStability.toFixed(2)),coverage:Number(coverage.toFixed(2)),score,band});
    }
    return out.sort((a,b)=>a.score-b.score||b.due-a.due||b.mistakes-a.mistakes||a.key.localeCompare(b.key));
  }
  function unitMastery(unit){
    const rows=conceptRows(unit);if(!rows.length)return{unit,score:0,learnedConcepts:0,weak:0,due:0,strong:0};
    const weights=rows.map(r=>Math.max(1,Math.min(4,r.questionIds.length))),den=weights.reduce((a,b)=>a+b,0);
    const score=Math.round(rows.reduce((s,r,i)=>s+r.score*weights[i],0)/den);
    return{unit,score,learnedConcepts:rows.length,weak:rows.filter(r=>r.band==='weak'||r.band==='developing').length,due:rows.reduce((a,r)=>a+r.due,0),strong:rows.filter(r=>r.band==='strong').length};
  }
  function globalMastery(){
    const rows=[];for(let n=1;n<=U.length;n++){const u=unitMastery(unitId(n));if(u.learnedConcepts)rows.push(u)}
    if(!rows.length)return{score:0,units:0,weak:0,due:0};
    return{score:Math.round(rows.reduce((a,b)=>a+b.score,0)/rows.length),units:rows.length,weak:rows.reduce((a,b)=>a+b.weak,0),due:rows.reduce((a,b)=>a+b.due,0)};
  }
  // Every new question falls due the next day, so a daily learner's list grew without end (180 after a month). Once a day the
  // list is balanced: the fifteen that need it most stay due, the others are spread over the following days.
  const DUE_MAX=15;
  function balance640(){
    const today=day();if(!state?.reviewSchedule||state.adaptiveReviewMeta?.balanced===today)return;
    ensureAdaptive();state.adaptiveReviewMeta.balanced=today;const now=now640();
    const rows=Object.entries(state.reviewSchedule).filter(([,r])=>Number(r?.nextReview)>0&&Number(r.nextReview)<=now);if(rows.length<=DUE_MAX)return;
    const wrong=new Set(state.mistakes||[]),need=([id,r])=>(wrong.has(id)?100:0)+((r.recent||[]).slice(-3).some(v=>!v)?50:0)+Math.max(0,10-(Number(r.stability)||0))+jitter640(id,'balance');
    rows.map(x=>[need(x),x]).sort((a,b)=>b[0]-a[0]).slice(DUE_MAX).forEach(([,x],i)=>{x[1].nextReview=now+DAY640*(1+Math.floor(i/DUE_MAX))});
  }
  function questionSignals(q,conceptMap){
    const r=state.reviewSchedule?.[q.id],c=conceptMap.get(qUnit(q)+'|'+(q.concept_id||'uncategorized'));
    const u=qUnit(q),fp=firstPassIds(u),now=now640(),due=!!(r&&Number(r.nextReview)>0&&Number(r.nextReview)<=now),mistake=!!state.mistakes?.includes(q.id),recentWrong=!!r?.recent?.slice?.(-3).some(v=>!v),stability=finite640(r?.stability,0,0,60),reserved=hasPedagogyHistory640(u)&&!r&&!fp.has(q.id)&&completedStages().has(q.stage_id),overdueDays=due?Math.min(14,Math.max(0,(now-Number(r.nextReview||now))/DAY640)):0;
    return{due,mistake,recentWrong,stability,reserved,overdueDays,conceptScore:c?.score??45,conceptBand:c?.band||'weak'};
  }
  function reason640(sig){
    if(sig.mistake)return'Önceki yanlış';
    if(sig.due)return'Tekrar zamanı';
    if(sig.conceptScore<50)return'Zayıf kavram';
    if(sig.recentWrong)return'Son cevaplarda zorlandı';
    if(sig.stability>0&&sig.stability<2)return'Hafıza gücü düşük';
    if(sig.reserved)return'Yeni soru varyasyonu';
    return'Karma pekiştirme';
  }
  function candidateScore(q,sig,mode,unit){
    let s=jitter640(q.id,mode+'|'+(unit||'all'))*.18;
    if(sig.mistake)s+=8.5;
    if(sig.due)s+=7.2+Math.min(3,sig.overdueDays*.35);
    if(sig.recentWrong)s+=3.4;
    s+=Math.max(0,(75-sig.conceptScore)/10);
    if(sig.stability>0)s+=Math.max(0,2.6-Math.min(2.6,sig.stability/2.5));
    if(q.cognitive_level==='recall')s+=1.0;if(q.cognitive_level==='application')s+=.75;
    if(q.difficulty==='medium')s+=.35;if(q.difficulty==='hard')s+=.2;
    if(sig.reserved)s+=(mode==='smart'||mode==='quick'||mode==='weak')?1.15:-5;
    return s;
  }
  function repairTypes(selected,candidates,target,maxReserved){
    const typeCount=arr=>new Set(arr.map(x=>x.q.activity_type)).size;
    const available=[...new Set(candidates.map(x=>x.q.activity_type))];
    const goal=Math.min(3,target,available.length);if(typeCount(selected)>=goal)return selected;
    const selectedIds=new Set(selected.map(x=>x.q.id));
    for(const t of available){
      if(typeCount(selected)>=goal)break;if(selected.some(x=>x.q.activity_type===t))continue;
      const add=candidates.find(x=>x.q.activity_type===t&&!selectedIds.has(x.q.id)&&(!x.sig.reserved||selected.filter(z=>z.sig.reserved).length<maxReserved));if(!add)continue;
      let idx=-1,best=Infinity;
      for(let i=selected.length-1;i>=0;i--){const x=selected[i];if(x.sig.mistake||x.sig.due)continue;const count=selected.filter(z=>z.q.activity_type===x.q.activity_type).length;if(count>1&&x.score<best){best=x.score;idx=i}}
      if(idx>=0){selectedIds.delete(selected[idx].q.id);selected[idx]=add;selectedIds.add(add.q.id)}
    }
    return selected;
  }
  function plan(mode='smart',unit=null,target=null){
    if(typeof mode!=='string')mode='smart';
    try{balance640()}catch(_){}
    const size=Math.max(1,Math.min(10,Number(target)||(mode==='quick'?5:7))),concepts=conceptRows(unit),cmap=new Map(concepts.map(c=>[c.key,c]));
    let qs=QUESTIONS.filter(q=>allowed640(q)&&(!unit||qUnit(q)===unit));
    const now=now640();
    if(mode==='mistakes')qs=qs.filter(q=>state.mistakes?.includes(q.id));
    if(mode==='due')qs=qs.filter(q=>Number(state.reviewSchedule?.[q.id]?.nextReview)>0&&Number(state.reviewSchedule[q.id].nextReview)<=now);
    if(mode==='weak')qs=qs.filter(q=>(cmap.get(qUnit(q)+'|'+(q.concept_id||'uncategorized'))?.score??45)<60);
    const rows=qs.map(q=>{const sig=questionSignals(q,cmap);return{q,sig,score:candidateScore(q,sig,mode,unit),reason:reason640(sig)}}).sort((a,b)=>b.score-a.score||a.q.id.localeCompare(b.q.id));
    const maxReserved=(mode==='smart'?2:mode==='quick'||mode==='weak'?1:0),selected=[],ids=new Set(),conceptCounts={},typeCounts={},variants=new Set();
    const take=x=>{if(!x||ids.has(x.q.id))return false;const cid=x.q.concept_id||'uncategorized',t=x.q.activity_type||'unknown',v=x.q.variant_group_id||'';if((conceptCounts[cid]||0)>=2)return false;if((typeCounts[t]||0)>=2&&selected.length>=3)return false;if(v&&variants.has(v))return false;if(x.sig.reserved&&selected.filter(z=>z.sig.reserved).length>=maxReserved)return false;selected.push(x);ids.add(x.q.id);conceptCounts[cid]=(conceptCounts[cid]||0)+1;typeCounts[t]=(typeCounts[t]||0)+1;if(v)variants.add(v);return true};
    // Anchor the plan in due items, mistakes and the weakest learned concepts before general filling.
    take(rows.find(x=>x.sig.due));
    take(rows.find(x=>x.sig.mistake&&!ids.has(x.q.id)));
    const weakKeys=concepts.filter(c=>c.score<60).slice(0,4).map(c=>c.key);
    for(const key of weakKeys){if(selected.length>=size)break;take(rows.find(x=>(qUnit(x.q)+'|'+(x.q.concept_id||'uncategorized'))===key&&!ids.has(x.q.id)))}
    for(const x of rows){if(selected.length>=size)break;take(x)}
    // Relax only type/variant constraints if the filtered mode has too few candidates; never relax future-stage or reserved caps.
    for(const x of rows){if(selected.length>=size)break;if(ids.has(x.q.id)||x.sig.reserved&&selected.filter(z=>z.sig.reserved).length>=maxReserved)continue;const cid=x.q.concept_id||'uncategorized';if((conceptCounts[cid]||0)>=3)continue;selected.push(x);ids.add(x.q.id);conceptCounts[cid]=(conceptCounts[cid]||0)+1}
    // Early on there are few concepts: rather a third question of one than a shorter list.
    for(const x of rows){if(selected.length>=size)break;if(ids.has(x.q.id)||x.sig.reserved)continue;selected.push(x);ids.add(x.q.id)}
    repairTypes(selected,rows,size,maxReserved);
    const final=selected.slice(0,size),summary={mode,unit,target:size,count:final.length,due:final.filter(x=>x.sig.due).length,mistakes:final.filter(x=>x.sig.mistake).length,reserved:final.filter(x=>x.sig.reserved).length,concepts:new Set(final.map(x=>x.q.concept_id)).size,activityTypes:new Set(final.map(x=>x.q.activity_type)).size,weakConcepts:concepts.filter(c=>c.score<60).length};
    return{version:VERSION,createdAt:now640(),summary,questions:final.map(x=>({...x.q,_adaptive:{score:Number(x.score.toFixed(2)),reason:x.reason,signals:x.sig}}))};
  }
  function rememberPlan(p){
    ensureAdaptive();const a=state.adaptiveReviewMeta,compact={at:p.createdAt,status:'started',mode:p.summary.mode,unit:p.summary.unit,count:p.summary.count,due:p.summary.due,mistakes:p.summary.mistakes,reserved:p.summary.reserved,concepts:p.summary.concepts,activityTypes:p.summary.activityTypes,ids:p.questions.map(q=>q.id)};a.lastPlan=compact;a.history=[...a.history,compact].slice(-60);a.sessions=finite640(a.sessions)+1;
  }
  const BASE_START_REVIEW=window.startSmartReview;
  window.startSmartReview=function(mode='smart',unit=null){
    if(typeof mode!=='string')mode='smart';ensureAdaptive();
    const p=plan(mode,unit,mode==='quick'?5:7);
    if(!p.questions.length){
      if(typeof BASE_START_REVIEW==='function')return BASE_START_REVIEW(mode,unit);
      sheet('Tekrar listen hazır değil','<p>Bu listede henüz soru yok. Yeni bir ders tamamladığında tekrar planın oluşur.</p>'+primary('Öğrenmeye dön',"closeSheet();navigate('learnScreen')"));return;
    }
    if(window.DEEN_APP_LOCALE?.get?.()==='ar'){const translated=window.DEEN_ARABIC_PILOT?.translateBatch?.(p.questions);if(!translated)return;p.questions=translated}
    refillEnergy();const cost=mode==='quick'?0:3;if(!state.premium&&state.energy<cost){window.__v624EnergyIntent={cost,at:Date.now()};showEnergy();return}if(!state.premium)state.energy-=cost;
    state.lastReviewIds=p.questions.map(q=>q.id);rememberPlan(p);
    const before=unit?unitMastery(unit):globalMastery();
    session={stage:{id:'SMART',title:mode==='quick'?'Hızlı Tekrar':'Adaptif Akıllı Tekrar',xp:45,energy:cost},questions:p.questions,index:0,correct:0,combo:0,bestCombo:0,review:true,adaptiveReview:true,adaptiveMode:mode,adaptiveUnit:unit,adaptivePlan:clone640(p.summary),adaptiveMasteryBefore:clone640(before),startedAt:Date.now(),v5responses:[],lessonComposer:{version:VERSION,mode:'adaptive-review'}};
    openQuiz();saveState();updateUI();
  };
  function weakLabel(c){return c?.score<50?'Öncelikli':c?.score<70?'Gelişiyor':'Dengeli'}
  function planCardHtml(p){
    const concepts=conceptRows().slice(0,5),chips=concepts.map(c=>`<span class="v640-concept-chip ${c.due?'due':c.score<60?'weak':''}">${esc(c.topic)} · %${c.score}</span>`).join('');
    const action=p.summary.count?primary('ADAPTİF TEKRARI BAŞLAT · '+p.summary.count+' SORU',"startSmartReview('smart')"):'<button class="v5-primary" type="button" disabled>İLK DERSİ TAMAMLA</button>';
    return `<div class="v640-memory-card"><div class="top"><div><div class="eyebrow">ADAPTIVE MEMORY ENGINE · v6.4</div><h2>Bugünkü hafıza planın</h2><p>${p.summary.count?(p.summary.due?'Vadesi gelen bilgiler önce geliyor.':'Vadesi gelen soru yok; plan zayıf kavramlar ve kontrollü varyasyonlarla dengeleniyor.'):'İlk mini dersini tamamladığında kişisel tekrar planın burada oluşacak.'}</p></div><div class="v640-plan-count"><div><b>${p.summary.count}</b><small>SORU</small></div></div></div><div class="v640-plan-metrics"><div><b>${p.summary.due}</b><small>VADESİ GELEN</small></div><div><b>${p.summary.mistakes}</b><small>YANLIŞ ÖNCELİĞİ</small></div><div><b>${p.summary.activityTypes}</b><small>ETKİNLİK TÜRÜ</small></div></div><div class="v640-concepts">${chips||'<span class="v640-concept-chip">İlk dersinden sonra kişiselleşir</span>'}</div>${action}</div>`;
  }
  const BASE_REVIEW_VIEW=window.reviewView;
  window.reviewView=function(){
    ensureAdaptive();const p=plan('smart',null,7),due=Object.values(state.reviewSchedule||{}).filter(r=>Number(r.nextReview)>0&&Number(r.nextReview)<=now640()).length,concepts=conceptRows(),weak=concepts.filter(c=>c.score<60),unitCards=[];
    for(let n=1;n<=U.length;n++){const u=unitId(n),m=unitMastery(u);if(!m.learnedConcepts)continue;unitCards.push(`<button class="v640-unit-card" onclick="startSmartReview('smart','${u}')"><div class="row"><b>${esc(U[n-1]||('Ünite '+n))}</b><span class="score">%${m.score}</span></div>${bar(m.score)}<small>${m.learnedConcepts} öğrenilmiş kavram · ${m.weak} güçlendirilecek · ${m.due} vadesi gelen</small></button>`)}
    const weakRows=weak.slice(0,5).map(c=>`<div class="v640-weak-row"><div class="row"><b>${esc(c.topic)}</b><span>%${c.score}</span></div><small>${esc(U[Number(c.unit.slice(1))-1]||c.unit)} · ${weakLabel(c)}${c.due?' · '+c.due+' tekrar bekliyor':''}</small></div>`).join('');
    $('reviewScreenBody').innerHTML=heading('HATIRLA · PEKİŞTİR','Unutmaya göre çalışan tekrar.','Plan, geçmiş cevapların ve tekrar zamanlarınla otomatik değişir.')+planCardHtml(p)+`<div class="v5-tilegrid">`+[['mistakes','Yanlışların',state.mistakes.length+' soru','review'],['weak','Zayıf Kavramlar',weak.length+' kavram · 3 enerji','bulb'],['quick','Hızlı Tekrar','5 soru · Ücretsiz','book'],['due','Vadesi Gelen',due+' soru','review']].map(([mode,title,desc,icon])=>`<button onclick="startSmartReview('${mode}')"><span>${SVG[icon]}</span><b>${title}</b><small>${desc}</small></button>`).join('')+`</div><h2 class="v5-section-label">Öğrenme hafızası</h2>${weakRows?`<div class="v640-weak-list">${weakRows}</div>`:'<p class="v5-muted">Henüz yeterli cevap geçmişi yok. Birkaç ders sonra zayıf kavramlar burada görünür.</p>'}<h2 class="v5-section-label">Ünite bazında</h2>${unitCards.join('')||'<p class="v5-muted">İlk üniteni oynadıkça burada kişisel hafıza skoru oluşur.</p>'}<p class="v5-muted">Bu skor yalnız öğrenme ve hatırlama performansını yönetir; dinî yeterlilik veya ibadet değeri değildir.</p>`;
  };
  document.addEventListener('deen:return-card-rendered',()=>{
    try{const host=$('v5Return'),p=plan('smart',null,7);if(host&&p.summary.count&&conceptRows().length){host.querySelector('.v640-return-hint')?.remove();const x=document.createElement('div');x.className='v640-return-hint';x.innerHTML=`<b>Hafıza planı:</b> ${p.summary.due} vadesi gelen · ${p.summary.mistakes} yanlış önceliği · ${p.summary.concepts} kavram`;host.append(x)}}catch(e){}
  });
  let v641PendingResult=null;
  document.addEventListener('deen:lesson-result-before',e=>{
    const s=e?.detail?.session;
    v641PendingResult=s?.adaptiveReview?{
      session:s,
      unit:s.adaptiveUnit,
      before:clone640(s.adaptiveMasteryBefore),
      plan:clone640(s.adaptivePlan),
      total:s.questions?.length||0
    }:null;
  });
  document.addEventListener('deen:lesson-result',()=>{
    const snap=v641PendingResult;v641PendingResult=null;
    if(!snap)return;
    try{
      const s=snap.session;
      const after=snap.unit?unitMastery(snap.unit):globalMastery();
      const beforeScore=Number(snap.before?.score)||0;
      const delta=after.score-beforeScore;
      const host=$('v5ResultExtra');
      ensureAdaptive();
      const result={
        at:Date.now(),
        mode:snap.plan?.mode||'smart',
        unit:snap.unit||null,
        correct:Number(s?.correct)||0,
        total:snap.total,
        pct:snap.total?Math.round((Number(s?.correct)||0)/snap.total*100):0,
        masteryBefore:beforeScore,
        masteryAfter:after.score,
        masteryDelta:delta,
        ids:[...(state.lastReviewIds||[])]
      };
      state.adaptiveReviewMeta.lastResult=result;
      const h=state.adaptiveReviewMeta.history;
      if(Array.isArray(h)&&h.length){
        const last=h[h.length-1];
        if(last&&last.status==='started'&&JSON.stringify(last.ids||[])===JSON.stringify(result.ids)){
          Object.assign(last,{status:'completed',correct:result.correct,total:result.total,pct:result.pct,masteryBefore:result.masteryBefore,masteryAfter:result.masteryAfter,masteryDelta:result.masteryDelta,completedAt:result.at});
        }
      }
      if(host){
        host.querySelector('.v640-result')?.remove();
        const box=document.createElement('div');
        box.className='v640-result';
        box.innerHTML=`<div class="row"><b>Adaptif hafıza özeti</b><span>${delta>0?'+':''}${delta} puan</span></div><p>${snap.plan?.due||0} vadesi gelen · ${snap.plan?.mistakes||0} yanlış önceliği · ${snap.plan?.activityTypes||0} etkinlik türü işlendi. Sonraki plan yeni cevaplarına göre yeniden hesaplanacak.</p>`;
        host.append(box);
      }
      saveState();
    }catch(e){console.warn('V6.4.1 result mastery',e)}
  });
  const BASE_MIGRATE_640=typeof migrate==='function'?migrate:null;
  if(BASE_MIGRATE_640)migrate=function(...args){const s=BASE_MIGRATE_640.apply(this,args);return ensureAdaptive(s)};
  document.addEventListener('deen:state-saving',()=>{ensureAdaptive()});
  function futureLeakage(ids){
    const bad=[];for(const id of ids||[]){const q=QMAP?.get?.(id)||QUESTIONS.find(x=>x.id===id);if(!q||!allowed640(q))bad.push(id)}return bad;
  }
  window.DEEN_ADAPTIVE={balance:balance640,version:VERSION,stateVersion:STATE_VERSION,concepts:(u=null)=>clone640(conceptRows(u)),unit:u=>clone640(unitMastery(u)),global:()=>clone640(globalMastery()),plan:(mode='smart',u=null,target=null)=>clone640(plan(mode,u,target)),eligible:(u=null)=>QUESTIONS.filter(q=>allowed640(q)&&(!u||qUnit(q)===u)).map(q=>q.id),start:(mode='smart',u=null)=>startSmartReview(mode,u),futureLeakage};
  window.DEEN_ADAPTIVE_QA={version:VERSION,conceptCount:(u=null)=>conceptRows(u).length,plan:(mode='smart',u=null,target=null)=>{const p=plan(mode,u,target);return{summary:p.summary,ids:p.questions.map(q=>q.id),types:p.questions.map(q=>q.activity_type),concepts:p.questions.map(q=>q.concept_id),reasons:p.questions.map(q=>q._adaptive.reason),reservedConcepts:p.questions.filter(q=>q._adaptive.signals.reserved).map(q=>q.concept_id),leakage:futureLeakage(p.questions.map(q=>q.id))}},unit:u=>clone640(unitMastery(u)),state:()=>clone640(state.adaptiveReviewMeta),canReview:id=>{const q=QMAP?.get?.(id)||QUESTIONS.find(x=>x.id===id);return !!q&&allowed640(q)},learnedConcepts:u=>[...learnedConceptSet640(u)]};
  ensureAdaptive();saveState();setTimeout(()=>{try{updateUI()}catch(e){console.warn('V6.4.1 init',e)}},80);
})();

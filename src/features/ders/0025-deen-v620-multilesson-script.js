
(function(){
  if(window.__deenV620MultiLessonApplied) return;
  window.__deenV620MultiLessonApplied = true;

  const LESSON_PLAN_BY_SUFFIX = {S01:3,S02:4,S03:4,S04:5,S05:4,S06:3,S07:1};
  const LESSON_TARGET_BY_SUFFIX = {S01:5,S02:5,S03:5,S04:6,S05:5,S06:5,S07:10};
  const LESSON_RECIPES = [
    {types:['multiple_choice','true_false','missing_item','card_grid'], cognition:['recognition','recall'], difficulty:['easy','medium']},
    {types:['multiple_choice','matching','fill_blank','missing_item','speed_review'], cognition:['recognition','recall'], difficulty:['easy','medium']},
    {types:['fill_blank','progressive_recall','matching','sequence','multiple_choice'], cognition:['recall','application'], difficulty:['medium','hard']},
    {types:['scenario','error_spotting','multiple_choice','fill_blank','true_false','listening'], cognition:['application','recall'], difficulty:['medium','hard']},
    {types:['scenario','error_spotting','progressive_recall','fill_blank','multiple_choice','matching','sequence'], cognition:['application','recall'], difficulty:['medium','hard']}
  ];

  function ensureStateShape(){
    state.stageLessonMeta = state.stageLessonMeta && typeof state.stageLessonMeta==='object' ? state.stageLessonMeta : {};
    state.stageAttemptCounts = state.stageAttemptCounts && typeof state.stageAttemptCounts==='object' ? state.stageAttemptCounts : {};
    state.multiLessonVersion = 'v6.2.0';
  }
  ensureStateShape();

  function suffixOf(stageId){ return String(stageId).split('-').pop(); }
  function lessonTotalFor(stageId){ return LESSON_PLAN_BY_SUFFIX[suffixOf(stageId)] || 3; }
  function lessonTargetFor(stageId){ return LESSON_TARGET_BY_SUFFIX[suffixOf(stageId)] || 5; }
  function deepClone(obj){ try{return JSON.parse(JSON.stringify(obj));}catch(e){return obj;} }
  function getStageMeta(stageId){
    ensureStateShape();
    const total = lessonTotalFor(stageId);
    const base = state.stageLessonMeta[stageId] || {};
    const meta = Object.assign({completedLessons:0,lessonScores:{},seenIds:[],lastLessonNo:1,totalLessons:total,lastPct:0}, base);
    meta.totalLessons = total;
    meta.completedLessons = Math.max(0, Math.min(total, Number(meta.completedLessons)||0));
    meta.lessonScores = meta.lessonScores && typeof meta.lessonScores==='object' ? meta.lessonScores : {};
    meta.seenIds = Array.isArray(meta.seenIds) ? meta.seenIds : [];
    meta.lastLessonNo = Math.max(1, Math.min(total, Number(meta.lastLessonNo)||1));
    meta.lastPct = Number(meta.lastPct)||0;
    state.stageLessonMeta[stageId] = meta;
    return meta;
  }
  function updateAggregateScore(stageId){
    const meta = getStageMeta(stageId);
    const vals = Object.values(meta.lessonScores||{}).map(Number).filter(Number.isFinite);
    if(vals.length){ state.stageScores[stageId] = Math.round(vals.reduce((a,b)=>a+b,0)/vals.length); }
  }
  function isStageComplete(stageId){
    const meta = getStageMeta(stageId);
    return meta.completedLessons >= meta.totalLessons && state.completed.includes(stageId);
  }
  function nextLessonNo(stageId){
    const meta = getStageMeta(stageId);
    if(isStageComplete(stageId)) return meta.totalLessons;
    return Math.min(meta.completedLessons + 1, meta.totalLessons);
  }
  function pickLessonRecipe(stageId, lessonNo){
    if(lessonTotalFor(stageId)===1) return {types:[], cognition:['recognition','recall','application'], difficulty:['easy','medium','hard']};
    return LESSON_RECIPES[Math.max(0, Math.min(LESSON_RECIPES.length-1, lessonNo-1))];
  }
  function questionScoreForRecipe(q, recipe, seenSet){
    let s = Math.random()*0.4;
    if(recipe.types.includes(q.activity_type)) s += 4.2;
    if(recipe.cognition.includes(q.cognitive_level)) s += 1.8;
    if(recipe.difficulty.includes(q.difficulty)) s += 1.2;
    if(state.mistakes && state.mistakes.includes(q.id)) s += 1.6;
    if(!seenSet.has(q.id)) s += 2.0; else s -= 1.5;
    if(q.activity_type==='listening' && (window.audioBlocked && audioBlocked(q))) s -= 99;
    return s;
  }
  function chooseMultiLessonQuestions(stageId, lessonNo){
    const totalLessons = lessonTotalFor(stageId);
    const target = totalLessons===1 ? lessonTargetFor(stageId) : (lessonNo>=4 ? 6 : 5);
    const meta = getStageMeta(stageId);
    const seenSet = new Set(meta.seenIds||[]);
    let pool = ((window.DEEN_APP_LOCALE?.get?.()==='ar' ? QUESTIONS.filter(q=>q.stage_id===stageId) : (typeof poolFor==='function' ? poolFor(stageId) : []))).filter(q => !(window.audioBlocked && audioBlocked(q)) && !deenRetired(q));
    if(!pool.length) return [];
    const recipe = pickLessonRecipe(stageId, lessonNo);
    const groups = {};
    const uniqueConcepts = new Set();
    pool.sort((a,b)=>questionScoreForRecipe(b, recipe, seenSet) - questionScoreForRecipe(a, recipe, seenSet));
    const preferred = pool.filter(q => questionScoreForRecipe(q, recipe, seenSet) > 0.8);
    const basePool = preferred.length >= Math.min(target, pool.length) ? preferred : pool;
    basePool.forEach(q => { (groups[q.activity_type] = groups[q.activity_type] || []).push(q); });
    const picked = [];
    const usedIds = new Set();
    Object.keys(groups).sort((a,b)=>{
      const ap = recipe.types.indexOf(a), bp = recipe.types.indexOf(b);
      return (ap<0?99:ap) - (bp<0?99:bp);
    }).forEach(type => {
      const list = groups[type];
      if(!list || !list.length || picked.length>=target) return;
      const candidate = list[0];
      if(candidate && !usedIds.has(candidate.id)){
        picked.push(candidate); usedIds.add(candidate.id); if(candidate.concept_id) uniqueConcepts.add(candidate.concept_id);
      }
    });
    for(const q of basePool){
      if(picked.length>=target) break;
      if(usedIds.has(q.id)) continue;
      if(q.concept_id && uniqueConcepts.has(q.concept_id) && Math.random() < 0.35) continue;
      picked.push(q); usedIds.add(q.id); if(q.concept_id) uniqueConcepts.add(q.concept_id);
    }
    for(const q of pool){
      if(picked.length>=target) break;
      if(usedIds.has(q.id)) continue;
      picked.push(q); usedIds.add(q.id);
    }
    return (typeof shuffle==='function' ? shuffle(picked) : picked).slice(0,target);
  }

  const __oldStartStage = window.startStage;
  const __oldShowResult = window.showResult;

  function beginMultiLessonStage(stageId, lessonNoOverride, replayMode){
    ensureStateShape();
    const st = STAGES.find(x=>x.id===stageId);
    if(!st) return;
    const totalLessons = lessonTotalFor(stageId);
    const meta = getStageMeta(stageId);
    const lessonNo = Math.max(1, Math.min(totalLessons, Number(lessonNoOverride)||nextLessonNo(stageId)));
    const lessonEnergy = totalLessons===1 ? st.energy : Math.max(1, Math.min(3, Math.round(st.energy/2)));
    if(!state.premium && state.energy < lessonEnergy){ if(typeof showEnergy==='function') showEnergy(); return; }
    let qs = chooseMultiLessonQuestions(stageId, lessonNo);
    if(window.DEEN_APP_LOCALE?.get?.()==='ar'){qs=window.DEEN_ARABIC_PILOT?.translateBatch?.(qs);if(!qs)return;}
    if(!Array.isArray(qs) || !qs.length){ console.error('Multi-lesson stage question pool empty', stageId, lessonNo); return; }
    if(!state.premium) state.energy -= lessonEnergy;
    meta.lastLessonNo = lessonNo;
    state.stageAttemptCounts[stageId] = (state.stageAttemptCounts[stageId]||0) + 1;
    qs.forEach(q=>{ if(!meta.seenIds.includes(q.id)) meta.seenIds.push(q.id); });
    session = {stage:deepClone(st),questions:qs,index:0,correct:0,combo:0,bestCombo:0,multiLessonStage:true,lessonNo,lessonTotal:totalLessons,lessonEnergy,replayMode:!!replayMode,stageMetaRef:meta};
    const lesson = document.getElementById('lesson');
    if(!lesson) return;
    lesson.classList.add('active');
    document.getElementById('quizView').style.display='flex';
    if(typeof resetResultView==='function') resetResultView(false);
    if(typeof setLessonStatus==='function') setLessonStatus(false);
    saveState();
    updateUI();
    renderQuestion();
  }

  window.startStage = function(stageId){
    const st = STAGES.find(x=>x.id===stageId);
    if(!st) return __oldStartStage.apply(this, arguments);
    if(stageId==='SMART' || session?.final || session?.review) return __oldStartStage.apply(this, arguments);
    return beginMultiLessonStage(stageId, null, isStageComplete(stageId));
  };

  function ensureQuizStageProgress(){
    if(!session || !session.multiLessonStage || session.final) return;
    const qv = document.getElementById('quizView');
    if(!qv) return;
    let bar = document.getElementById('mlStageProgress');
    if(!bar){
      bar = document.createElement('div');
      bar.id = 'mlStageProgress';
      bar.className = 'ml-stage-progress';
      const anchor = qv.querySelector('.question-frame') || qv.firstElementChild;
      if(anchor && anchor.parentNode) anchor.parentNode.insertBefore(bar, anchor);
      else qv.prepend(bar);
    }
    const done = Math.max(0, session.lessonNo-1);
    let dots='';
    for(let i=1;i<=session.lessonTotal;i++) dots += `<i class="${i<session.lessonNo?'done':(i===session.lessonNo?'current':'future')}"></i>`;
    bar.innerHTML = `<span>Ders ${session.lessonNo}/${session.lessonTotal}</span><span class="ml-dots">${dots}</span>`;
    const qStage = document.getElementById('qStage');
    if(qStage) qStage.textContent = `${session.stage.title} · Ders ${session.lessonNo}/${session.lessonTotal}`;
    const qMeta = document.getElementById('qMeta');
    if(qMeta && session.stage && session.stage.meta) qMeta.textContent = session.stage.meta;
  }

  document.addEventListener('deen:question-rendered',function(){
    try{ ensureQuizStageProgress(); }catch(e){ console.warn(e); }
  });

  function renderMultiLessonResult(){
    document.getElementById('quizView').style.display='none';
    const rv = document.getElementById('resultView');
    rv.classList.add('show');
    rv.classList.remove('final-mode');
    const total = session.questions.length;
    const pct = Math.round(session.correct / total * 100);
    const passed = pct >= 70 || session.reviewMastery === 100;
    const stageId = session.stage.id;
    const meta = getStageMeta(stageId);
    meta.lastPct = pct;
    meta.lessonScores[String(session.lessonNo)] = pct;
    if(passed && meta.completedLessons < session.lessonNo) meta.completedLessons = session.lessonNo;
    updateAggregateScore(stageId);
    const stageCompletedNow = passed && meta.completedLessons >= meta.totalLessons;
    if(stageCompletedNow && !state.completed.includes(stageId)) state.completed.push(stageId);
    const baseXp = Math.max(10, Math.round((session.stage.xp || 40) * (passed ? 0.42 : 0.18)));
    const earned = session.replayMode ? Math.max(5, Math.round(baseXp * 0.45)) : baseXp;
    state.xp += earned;

    const title = stageCompletedNow ? 'Aşama tamamlandı' : (passed ? 'Ders tamamlandı' : 'Dersi tekrar et');
    const subtitle = stageCompletedNow ? `${session.stage.title} · ${session.lessonTotal}/${session.lessonTotal} ders` : `${session.stage.title} · Ders ${session.lessonNo}/${session.lessonTotal}`;
    document.getElementById('resultTitle').textContent = title;
    document.getElementById('resultSubtitle').textContent = subtitle;
    document.getElementById('resultPct').textContent = pct + '%';
    document.getElementById('resultCorrect').textContent = session.correct + '/' + total;
    document.getElementById('resultXp').textContent = '+' + earned;
    document.getElementById('resultCombo').textContent = session.bestCombo + 'x';
    const medal = document.getElementById('resultMedal');
    if(medal) medal.style.color = stageCompletedNow ? 'var(--gold)' : (passed ? 'var(--ok)' : 'var(--danger)');

    let kicker = document.getElementById('mlResultKicker');
    if(!kicker){
      kicker = document.createElement('div');
      kicker.id = 'mlResultKicker';
      const anchor = document.getElementById('resultTitle');
      if(anchor && anchor.parentNode) anchor.parentNode.insertBefore(kicker, anchor);
    }
    kicker.className = 'ml-result-kicker' + (stageCompletedNow ? ' gold' : (passed ? '' : ' bad'));
    kicker.textContent = stageCompletedNow ? 'AŞAMA USTALIĞI' : (passed ? `DERS ${session.lessonNo}/${session.lessonTotal} GEÇİLDİ` : `DERS ${session.lessonNo}/${session.lessonTotal} TEKRAR`);

    const resultText = document.getElementById('resultText') || document.getElementById('resultSubtitle');
    if(resultText){
      if(stageCompletedNow) resultText.textContent = 'Harika! Bu aşamadaki tüm dersler tamamlandı. Sıradaki aşama şimdi açıldı.';
      else if(passed) resultText.textContent = `Çok iyi. Şimdi bu aşamadaki ${session.lessonNo < session.lessonTotal ? 'sonraki derse' : 'son adıma'} geçebilirsin.`;
      else resultText.textContent = 'Bu aşamayı açmak için bu dersi %70 veya üzeriyle tamamlaman gerekiyor.';
    }

    const btn = document.getElementById('resultContinueBtn');
    if(stageCompletedNow){
      btn.textContent = 'YOLCULUĞA DEVAM';
      btn.onclick = function(){ window.finishLesson(); };
    }else if(passed){
      const nextNo = Math.min(session.lessonNo + 1, session.lessonTotal);
      btn.textContent = session.lessonNo >= session.lessonTotal ? 'AŞAMAYI TAMAMLA' : 'SONRAKİ DERS';
      const stageIdCopy = stageId;
      btn.onclick = function(){ beginMultiLessonStage(stageIdCopy, nextNo, false); };
    }else{
      const stageIdCopy = stageId, sameLesson = session.lessonNo;
      btn.textContent = 'DERSİ TEKRARLA';
      btn.onclick = function(){ beginMultiLessonStage(stageIdCopy, sameLesson, false); };
    }
    saveState();
    updateUI();
  }

  window.showResult = function(){
    if(session && session.multiLessonStage && !session.final && session.stage && session.stage.id !== 'SMART') return renderMultiLessonResult();
    return __oldShowResult.apply(this, arguments);
  };

  document.addEventListener('deen:lesson-finishing',function(){
    const kicker = document.getElementById('mlResultKicker');
    if(kicker) kicker.remove();
    const stageProgress = document.getElementById('mlStageProgress');
    if(stageProgress) stageProgress.remove();
  });

  function decoratePathCards(){
    document.querySelectorAll('.stage-card[data-stage]').forEach(card => {
      const stageId = card.getAttribute('data-stage');
      if(!stageId) return;
      const st = STAGES.find(x=>x.id===stageId);
      if(!st) return;
      const total = lessonTotalFor(stageId);
      const meta = getStageMeta(stageId);
      const small = card.querySelector('small');
      if(small){
        small.classList.add('lesson-meta-override');
        if(total===1){
          small.textContent = `Challenge · ${lessonTargetFor(stageId)} soru`;
        } else if(state.completed.includes(stageId)) {
          small.textContent = `${total}/${total} ders tamamlandı`;
        } else if(meta.completedLessons>0) {
          small.textContent = `${meta.completedLessons}/${total} ders tamamlandı`;
        } else {
          small.textContent = `${total} ders · aşama akışı`;
        }
      }
      const old = card.querySelector('.lesson-chip'); if(old) old.remove();
      if(total>1){
        const chip = document.createElement('div');
        chip.className = 'lesson-chip' + (state.completed.includes(stageId) ? ' complete' : '');
        let dots='';
        const current = Math.min(total, meta.completedLessons + 1);
        for(let i=1;i<=total;i++) dots += `<i class="${i<=meta.completedLessons?'done':(i===current && !state.completed.includes(stageId)?'current':'')}"></i>`;
        chip.innerHTML = `<b>${state.completed.includes(stageId)?'Aşama bitti':('Ders ' + Math.max(1, current) + '/' + total)}</b><span class="lesson-dots">${dots}</span>`;
        const chev = card.querySelector('.chev');
        if(chev && chev.parentNode===card) card.insertBefore(chip, chev); else card.appendChild(chip);
      }
    });
  }

  document.addEventListener('deen:path-rendered',function(){
    try{ decoratePathCards(); }catch(e){ console.warn(e); }
  });

  document.addEventListener('deen:ui-updated',function(){
    try{ decoratePathCards(); if(session && session.multiLessonStage) ensureQuizStageProgress(); }catch(e){ console.warn(e); }
  });

  // initial paint sync
  try{ saveState(); }catch(e){}
  setTimeout(function(){ try{ decoratePathCards(); }catch(e){} }, 40);
})();

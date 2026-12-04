
/* DEEN v5.5.0
   Smart return experience + post-lesson next action.
   Theme, question data, adaptive composer and rewards are preserved. */
(() => {
  window.DEEN_RETURN_VERSION='5.5.0';

  const DAY_MS=86400000;
  function daysSince(dateStr){
    if(!dateStr)return 0;
    const a=new Date(dateStr+'T12:00:00'),b=new Date(day()+'T12:00:00');
    return Math.max(0,Math.round((b-a)/DAY_MS));
  }
  function currentStage(){
    return STAGES.find(s=>{
      const arr=unitStages(s.unit),idx=arr.findIndex(x=>x.id===s.id);
      return idx>=0&&stageState(s.unit,idx).current;
    })||null;
  }
  function currentState(s){
    if(!s)return null;
    const arr=unitStages(s.unit),idx=arr.findIndex(x=>x.id===s.id);
    return idx>=0?stageState(s.unit,idx):null;
  }
  function dueCount(){try{return reviewPool('due').filter(q=>!audioBlocked(q)&&!deenRetired(q)).length}catch(e){return 0}}
  function weakCount(){
    try{return Object.keys(state.stageScores||{}).filter(id=>Number(state.stageScores[id])<75).length}catch(e){return 0}
  }
  function dailyStatus(){
    const d=daily(),r=window.DEEN_RETENTION?.daily?.()||{done:0,complete:false,rows:[]};
    const w=window.DEEN_RETENTION?.weekly?.()||{days:0,goal:5};
    return {d,r,w};
  }
  function newlyOpenedUnit(next){
    if(!next||!next.id.endsWith('S01'))return null;
    const n=Number(next.unit.slice(1));
    if(n<=1)return null;
    const currentUnitDone=unitStages(next.unit).some(s=>state.completed.includes(s.id));
    const prev='U'+String(n-1).padStart(2,'0');
    const prevDone=unitStages(prev).length>0&&unitStages(prev).every(s=>state.completed.includes(s.id));
    if(currentUnitDone||!prevDone)return null;
    const name=(typeof U!=='undefined'&&U[n-1])?U[n-1]:(next.title||'Yeni ünite');
    return{
      type:'new_unit',title:name+' açıldı.',
      detail:'Yeni bir öğrenme bölümü hazır. İlk aşamayla başlayabilirsin.',
      action:`scrollToCurrent('${next.unit}');preview('${next.id}')`,
      cta:'YENİ ÜNİTEYE BAŞLA'
    };
  }
  function sectionRecentlyUnlocked(){
    if(finalUnlocked()&&!state.sectionFinal.completed)return {type:'final1',title:'Temeller Ustalığı hazır',detail:'Kısım 1 bilgilerini bir araya getir.',action:"startSectionFinal()",cta:'FİNALE GİR'};
    if(final2Unlocked()&&!state.section2Final.completed)return {type:'final2',title:'İman Ustalığı hazır',detail:'Kısım 2 bilgilerini bir araya getir.',action:"startSection2Final()",cta:'FİNALE GİR'};
    return null;
  }
  function smartReturnDecision(){
    const {d,r,w}=dailyStatus(),next=currentStage(),due=dueCount();
    const inactive=daysSince(state.streakMeta?.lastStudyDate);
    const firstToday=(d.lessons||0)===0;
    const goalDone=(d.lessons||0)>=state.dailyGoal;
    const allDone=goalDone&&r.complete;
    const final=sectionRecentlyUnlocked();

    if(final&&firstToday)return {...final,reason:'milestone'};

    if(firstToday&&!state.streakMeta?.lastStudyDate&&!(state.history?.length||0)&&!(state.completed?.length||0)&&next){
      return {
        type:'first_start',title:'Yolculuğuna başla.',
        detail:`${next.title} · 7 soru · yaklaşık 3 dakika.`,
        action:`scrollToCurrent('${next.unit}');preview('${next.id}')`,
        cta:'İLK DERSE BAŞLA'
      };
    }

    const newUnit=newlyOpenedUnit(next);
    if(newUnit&&firstToday)return newUnit;

    // After a few inactive days, reduce friction instead of talking about a lost streak.
    if(firstToday&&inactive>=3){
      if(due>=5)return {
        type:'return_review',title:'Tekrar başlayalım.',
        detail:`${due} soru tekrar bekliyor. 5 soruluk kısa bir ısınmayla geri dön.`,
        action:"startSmartReview('quick')",cta:'5 SORULUK ISINMA',soft:'Kaldığın yol burada. Seri baskısı yok.'
      };
      if(next)return {
        type:'return_lesson',title:'Tekrar başlayalım.',
        detail:`${next.title} · yaklaşık 5 dakika.`,
        action:`scrollToCurrent('${next.unit}');preview('${next.id}')`,cta:'KISA DERSE BAŞLA',soft:'Kaldığın yerden devam et.'
      };
    }

    // First session: lots of due material gets a quick warm-up before new content.
    if(firstToday&&due>=8){
      return {
        type:'warmup',title:'Önce kısa bir ısınma.',
        detail:`${due} tekrar bekliyor. 5 soruyla hafızanı tazele, sonra yeni derse geç.`,
        action:"startSmartReview('quick')",cta:'5 SORULUK ISINMA',soft:'Yaklaşık 2 dakika.'
      };
    }

    // Maintain an active streak with one obvious next lesson.
    if(firstToday&&state.streak>0&&next){
      const st=currentState(next);
      const challenge=next.id.endsWith('S07')||next.kind==='challenge';
      return {
        type:challenge?'challenge':'streak',
        title:challenge?'Challenge hazır.':`${state.streak} günlük serini bugün de sürdür.`,
        detail:`${next.title} · ${challenge?'10 soru':'7 soru'} · yaklaşık ${challenge?'4':'3'} dakika.`,
        action:`scrollToCurrent('${next.unit}');preview('${next.id}')`,
        cta:challenge?'CHALLENGE’A GİR':'SERİYİ SÜRDÜR'
      };
    }

    // After the daily lesson target, due review becomes the best next action.
    if(goalDone&&due>0&&!allDone){
      return {
        type:'review',title:'Günlük ders hedefin tamam.',
        detail:`Şimdi ${due} bekleyen sorudan kısa bir tekrar yaparak bilgiyi sabitle.`,
        action:"startSmartReview('due')",cta:'KISA TEKRAR'
      };
    }

    if(allDone){
      return {
        type:'done',title:'Bugünün yolculuğu tamamlandı.',
        detail:'Ders hedefin ve günlük görevlerin bitti. İstersen kısa bir tekrar yapabilirsin.',
        action:"startSmartReview('quick')",cta:'İSTEĞE BAĞLI TEKRAR',soft:'Bugün daha fazla oynaman gerekmiyor.'
      };
    }

    if(final)return {...final,reason:'milestone'};
    if(next){
      const challenge=next.id.endsWith('S07')||next.kind==='challenge';
      return {
        type:challenge?'challenge':'lesson',
        title:challenge?'Challenge hazır.':'Kaldığın yerden devam et.',
        detail:`${next.title} · ${challenge?'10 soru':'7 soru'} · yaklaşık ${challenge?'4':'3'} dakika.`,
        action:`scrollToCurrent('${next.unit}');preview('${next.id}')`,
        cta:challenge?'CHALLENGE’A GİR':'DEVAM ET'
      };
    }
    return {
      type:'review',title:'Bugün bilgini tazele.',
      detail:'Kısa bir tekrar oturumuyla öğrendiklerini canlı tut.',
      action:"startSmartReview('quick')",cta:'HIZLI TEKRAR'
    };
  }

  function journeyMarkup(){
    const {d,r,w}=dailyStatus(),due=dueCount();
    return `<small class="v55-return-summary">Görevler ${r.done}/3 · Haftalık ritim ${Math.min(w.days,w.goal)}/${w.goal} gün${due?' · '+due+' tekrar':''}</small>`;
  }

  returnCard=function(){
    const decision=smartReturnDecision(),{d}=dailyStatus();
    $('v5Return').innerHTML=`<section class="lp-return ${decision.type==='done'?'v55-done':''}">
      <div class="v5-row"><span class="v5-kicker">${decision.type==='done'?'BUGÜN TAMAM':'SIRADAKİ ADIM'}</span><b>${Math.min(d.lessons,state.dailyGoal)} / ${state.dailyGoal}</b></div>
      <h1>${esc(decision.title)}</h1>
      <p>${esc(decision.detail)}</p>
      ${primary(decision.cta,decision.action)}
      ${journeyMarkup()}
    </section>`;
  };

  function recommendationAfterLesson(){
    const {d,r}=dailyStatus(),due=dueCount(),next=currentStage();
    const goalDone=d.lessons>=state.dailyGoal;
    const allDone=goalDone&&r.complete;

    if(allDone)return {
      kind:'done',title:'Bugünün yolculuğu tamamlandı.',
      detail:'Ders hedefin ve 3 günlük görevin bitti.',
      primary:{label:'ÖĞRENME YOLUNA DÖN',action:"closeLesson();navigate('learnScreen')"},
      secondary:due?{label:'İSTEĞE BAĞLI TEKRAR',action:"closeLesson();startSmartReview('quick')"}:null
    };
    if(goalDone&&due>0)return {
      kind:'review',title:'Şimdi hatırlamayı güçlendir.',
      detail:`${due} soru tekrar bekliyor.`,
      primary:{label:'KISA TEKRAR',action:"closeLesson();startSmartReview('due')"},
      secondary:next?{label:'SONRAKİ DERS',action:`closeLesson();navigate('learnScreen');setTimeout(()=>{scrollToCurrent('${next.unit}');preview('${next.id}')},80)`}:null
    };
    if(next){
      const challenge=next.id.endsWith('S07')||next.kind==='challenge';
      const newUnit=newlyOpenedUnit(next);
      return {
        kind:newUnit?'new_unit':challenge?'challenge':'next',
        title:newUnit?newUnit.title:challenge?'Challenge hazır.':'Bir adım daha?',
        detail:newUnit?newUnit.detail:`${next.title} · ${challenge?'10':'7'} soru.`,
        primary:{
          label:newUnit?'YENİ ÜNİTEYE BAŞLA':challenge?'CHALLENGE’A GİR':'SONRAKİ DERS',
          action:`closeLesson();navigate('learnScreen');setTimeout(()=>{scrollToCurrent('${next.unit}');preview('${next.id}')},80)`
        },
        secondary:due?{label:'ÖNCE KISA TEKRAR',action:"closeLesson();startSmartReview('quick')"}:null
      };
    }
    return {
      kind:'review',title:'Ders tamamlandı.',
      detail:'Kısa bir tekrar istersen hazır.',
      primary:{label:'YOLA DÖN',action:"closeLesson();navigate('learnScreen')"},
      secondary:{label:'HIZLI TEKRAR',action:"closeLesson();startSmartReview('quick')"}
    };
  }

  function nextCardMarkup(rec){
    return `<div class="v55-next-card ${rec.kind==='done'?'v55-done':''}">
      <span class="v5-kicker">SIRADA NE VAR?</span>
      <b>${esc(rec.title)}</b>
      <p>${esc(rec.detail)}</p>
      <div class="v55-next-actions">
        ${primary(rec.primary.label,rec.primary.action)}
        ${rec.secondary?`<button class="v5-secondary" onclick="${rec.secondary.action}">${esc(rec.secondary.label)}</button>`:''}
      </div>
    </div>`;
  }

  function v550DecorateLessonResult(){
    const extra=$('v5ResultExtra');
    if(extra&&!extra.querySelector('.v55-next-card'))extra.insertAdjacentHTML('beforeend',nextCardMarkup(recommendationAfterLesson()));
  }
  document.addEventListener('deen:lesson-result',v550DecorateLessonResult);

  // Section-final and navigation decoration now consume authoritative lifecycle events.
  document.addEventListener('deen:section-result',()=>{
    try{
      const extra=$('v5ResultExtra');
      if(extra&&!extra.querySelector('.v55-journey'))extra.insertAdjacentHTML('beforeend',journeyMarkup());
    }catch(e){}
  });

  document.addEventListener('deen:navigated',event=>{
    const detail=event?.detail||{};
    if(detail.id==='learnScreen'||detail.activeScreen==='learnScreen'){
      try{returnCard()}catch(e){}
    }
  });

  window.DEEN_RETURN_FLOW={
    decide:()=>smartReturnDecision(),
    afterLesson:()=>recommendationAfterLesson(),
    due:()=>dueCount(),
    inactiveDays:()=>daysSince(state.streakMeta?.lastStudyDate),
    current:()=>currentStage()?.id||null
  };

  try{returnCard()}catch(e){}
})();

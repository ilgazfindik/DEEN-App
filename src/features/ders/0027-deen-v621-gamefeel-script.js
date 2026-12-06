
(function(){
  if(window.__deenV621GameFeelApplied) return;
  window.__deenV621GameFeelApplied = true;

  function ensureFxLayer(){
    let layer=document.getElementById('deenFxLayer');
    if(!layer){layer=document.createElement('div');layer.id='deenFxLayer';document.body.appendChild(layer)}
    return layer;
  }
  function fxBurst(el, kind='ok', count=14){
    const layer=ensureFxLayer();
    const r=(el?.getBoundingClientRect?.())||{left:window.innerWidth/2,top:window.innerHeight/2,width:0,height:0};
    const wrap=document.createElement('div');
    wrap.className='deen-fx-burst '+kind;
    wrap.style.left=(r.left+r.width/2)+'px';
    wrap.style.top=(r.top+r.height/2)+'px';
    for(let i=0;i<count;i++){
      const dot=document.createElement('i');
      const angle=(Math.PI*2/count)*i + Math.random()*0.35;
      const dist=28 + Math.random()*46;
      dot.style.setProperty('--dx', (Math.cos(angle)*dist)+'px');
      dot.style.setProperty('--dy', (Math.sin(angle)*dist)+'px');
      wrap.appendChild(dot);
    }
    layer.appendChild(wrap);
    setTimeout(()=>wrap.remove(), 900);
  }
  function fxBanner(title, subtitle, kind='ok'){
    const layer=ensureFxLayer();
    const node=document.createElement('div');
    node.className='deen-fx-banner '+kind;
    node.innerHTML='<strong>'+title+'</strong><small>'+subtitle+'</small>';
    layer.appendChild(node);
    setTimeout(()=>node.remove(), 2200);
  }
  function pulse(el, cls, ms=1000){ if(!el) return; el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); setTimeout(()=>el.classList.remove(cls), ms); }
  function stageAnimate(stageId, mode){
    if(!stageId) return;
    ['.stage-node[data-stage="'+stageId+'"]','.stage-card[data-stage="'+stageId+'"]'].forEach(sel=>{
      const el=document.querySelector(sel); if(!el) return;
      const cls=mode==='next'?'gf-stage-next':'gf-stage-complete';
      pulse(el,cls,1400);
      if(mode==='next') try{el.scrollIntoView({behavior:'smooth',block:'center'})}catch(e){}
    });
  }
  function nextStageId(stageId){
    try{
      const unit = String(stageId).slice(0,3);
      const arr = typeof unitStages==='function' ? unitStages(unit) : [];
      const idx = arr.findIndex(x=>x.id===stageId);
      return idx>=0 && arr[idx+1] ? arr[idx+1].id : null;
    }catch(e){return null}
  }

  let audioCtx=null;
  function ensureAudio(){
    const Ctx=window.AudioContext||window.webkitAudioContext;
    if(!Ctx) return null;
    if(!audioCtx) audioCtx=new Ctx();
    if(audioCtx.state==='suspended') audioCtx.resume().catch(()=>{});
    return audioCtx;
  }
  function tone(freq, start, dur, type='sine', gain=.03){
    const ctx=ensureAudio(); if(!ctx) return;
    const osc=ctx.createOscillator(); const g=ctx.createGain();
    osc.type=type; osc.frequency.setValueAtTime(freq,start);
    g.gain.setValueAtTime(0.0001,start);
    g.gain.exponentialRampToValueAtTime(gain,start+.02);
    g.gain.exponentialRampToValueAtTime(0.0001,start+dur);
    osc.connect(g).connect(ctx.destination);
    osc.start(start); osc.stop(start+dur+.03);
  }
  function chord(freqs, shape='sine', gain=.026, step=.05){
    const ctx=ensureAudio(); if(!ctx) return;
    const t=ctx.currentTime+.01;
    freqs.forEach((f,i)=>tone(f,t+i*step,.18,shape,gain));
  }
  function sfxCorrect(){ chord([523.25,659.25,783.99],'triangle',.03,.055); }
  function sfxWrong(){ const ctx=ensureAudio(); if(!ctx) return; const t=ctx.currentTime+.01; tone(220,t,.16,'sawtooth',.026); tone(174,t+.08,.18,'square',.022); }
  function sfxUnlock(){ chord([392,523.25,659.25,783.99],'triangle',.03,.06); }
  function sfxPerfect(){ chord([523.25,659.25,783.99,1046.5],'triangle',.03,.05); }
  function sfxTap(){ const ctx=ensureAudio(); if(!ctx) return; const t=ctx.currentTime+.005; tone(680,t,.07,'triangle',.012); }

  document.addEventListener('click', function(ev){
    const btn=ev.target.closest?.('.option,.match-card,.choice-card,.btn,.stage-card,.stage-node,.navbtn');
    if(btn && !btn.disabled){ if(!btn.id || (btn.id!=='continueBtn' && btn.id!=='resultContinueBtn')) sfxTap(); }
  }, {capture:true});

  document.addEventListener('deen:question-graded',function(event){
    const correct=event?.detail?.correct===true;
    const run=function(){
      const box=document.getElementById('feedbackBox');
      const btn=document.getElementById('continueBtn');
      if(box){ box.classList.remove('gf-ok','gf-bad'); void box.offsetWidth; box.classList.add(correct?'gf-ok':'gf-bad'); }
      if(btn) pulse(btn,'gf-cta',1000);
      fxBurst(box || document.getElementById('feedback') || document.body, correct?'ok':'bad', correct?16:12);
      correct ? sfxCorrect() : sfxWrong();
    };
    if(!window.DEEN_RUNTIME_SCHEDULE?.question?.('v621-feedback',event?.detail,run,{delays:[20]}))setTimeout(run,20);
  });

  let v621ResultCtx=null;
  document.addEventListener('deen:lesson-result-before',function(event){
    const active=event?.detail?.session;
    v621ResultCtx=active ? {
      stageId: active.stage?.id,
      title: active.stage?.title || 'Aşama',
      lessonNo: active.lessonNo || 1,
      lessonTotal: active.lessonTotal || 1,
      score: active.questions?.length ? Math.round(active.correct/active.questions.length*100) : 0,
      wasCompleted: active.stage?.id ? state.completed.includes(active.stage.id) : false
    } : null;
  });
  document.addEventListener('deen:lesson-result',function(){
    const ctx=v621ResultCtx;v621ResultCtx=null;
    setTimeout(function(){
      const rv=document.getElementById('resultView'); if(!rv||!rv.classList.contains('show')) return;
      rv.classList.remove('gf-perfect','gf-pass','gf-retry');
      const btn=document.getElementById('resultContinueBtn'); if(btn) pulse(btn,'gf-cta',1100);
      if(!ctx) return;
      const nowCompleted = ctx.stageId ? state.completed.includes(ctx.stageId) : false;
      const completedNow = !ctx.wasCompleted && nowCompleted;
      const perfect = ctx.score===100;
      const passed = ctx.score>=70;
      window.__deenV621LastResult = {stageId:ctx.stageId, completedNow, passed, perfect, nextStageId:completedNow?nextStageId(ctx.stageId):null, title:ctx.title};
      if(completedNow){
        rv.classList.add(perfect?'gf-perfect':'gf-pass');
        fxBanner('Aşama tamamlandı', ctx.title+' artık bitti. Sıradaki düğüm açıldı.', 'gold');
        fxBurst(document.getElementById('resultMedal')||rv,'gold',22);
        perfect ? sfxPerfect() : sfxUnlock();
      }else if(passed){
        rv.classList.add(perfect?'gf-perfect':'gf-pass');
        fxBanner(perfect?'Kusursuz ders':'Ders geçildi', perfect?'Bu mini derste hepsini doğru yaptın.':'Sonraki mini derse geçebilirsin.', perfect?'gold':'ok');
        fxBurst(document.getElementById('resultPct')||rv, perfect?'gold':'ok', perfect?18:14);
        perfect ? sfxPerfect() : sfxCorrect();
      }else{
        rv.classList.add('gf-retry');
        fxBanner('Bir tur daha', 'Bu mini dersi %70 ve üzeri ile geçmen gerekiyor.', 'bad');
        fxBurst(document.getElementById('resultPct')||rv,'bad',10);
        sfxWrong();
      }
    }, 30);
  });

  document.addEventListener('deen:lesson-finished',function(){
    const info = window.__deenV621LastResult ? Object.assign({}, window.__deenV621LastResult) : null;
    window.__deenV621LastResult=null;
    setTimeout(function(){
      if(!info) return;
      if(info.completedNow){
        stageAnimate(info.stageId,'complete');
        if(info.nextStageId){
          stageAnimate(info.nextStageId,'next');
          const nextTitle = (STAGES.find(s=>s.id===info.nextStageId)||{}).title || 'Sıradaki ders';
          fxBanner('Yeni ders açıldı', nextTitle+' artık oynanabilir.', 'ok');
        }
      }
    }, 120);
  });
})();


(function(){
  if(window.__deenV623Applied) return;
  window.__deenV623Applied = true;
  function ensureState(){
    state.v622Rewards ??= {units:{},sections:{}};
    state.v623ChestHistory ??= [];
  }
  function rewardForEvent(e){
    ensureState();
    if(e.type==='unit_complete'){
      const unit=e.unit, n=Number(unit.slice(1));
      const existing=state.v622Rewards.units[unit];
      if(existing) return existing;
      const reward={sparkles:(n===5||n===10)?25:15,xpBonus:(n===5||n===10)?40:25,freezeBonus:(n%5===0 ? 1 : 0)};
      state.currency=(state.currency||0)+reward.sparkles;
      reward.xpBonus=award(reward.xpBonus);
      if(reward.freezeBonus) state.streakMeta.streakFreeze=Math.min(2,(state.streakMeta.streakFreeze||0)+reward.freezeBonus);
      state.v622Rewards.units[unit]=reward; saveState();
      return reward;
    }
    if(e.type==='section_complete'){
      const key='S'+e.section;
      const existing=state.v622Rewards.sections[key];
      if(existing) return existing;
      const reward={sparkles:e.gold?60:40,xpBonus:e.gold?90:60,freezeBonus:e.gold?2:1};
      state.currency=(state.currency||0)+reward.sparkles;
      reward.xpBonus=award(reward.xpBonus);
      state.streakMeta.streakFreeze=Math.min(2,(state.streakMeta.streakFreeze||0)+reward.freezeBonus);
      state.v622Rewards.sections[key]=reward; saveState();
      return reward;
    }
    return {sparkles:0,xpBonus:0,freezeBonus:0};
  }
  const oldCeremony = window.ceremony;
  window.ceremony = function(e, finish){
    if(!(e && (e.type==='unit_complete' || e.type==='section_complete'))){
      return oldCeremony.apply(this, arguments);
    }
    if(document.getElementById('v5Sheet')?.open){ celebrationQueue.unshift(e); finish(); return; }
    const reward=rewardForEvent(e);
    const dialog=document.createElement('dialog');
    dialog.className='v623-ceremony';
    dialog.setAttribute('aria-labelledby','v623Title');
    const isUnit=e.type==='unit_complete';
    const gold=!!e.gold;
    const n=isUnit?Number(e.unit.slice(1)):0;
    const title=isUnit?e.name:(gold?'Altın Ustalık':(e.section===1?'Temeller Ustalığı':'İman Ustalığı'));
    const kicker=isUnit?'ÜNİTE TAMAMLANDI':`KISIM ${e.section} TAMAMLANDI`;
    const copy=isUnit
      ? 'Sandığını aç, ödüllerini topla ve öğrenme yolunda bir sonraki düğüme geç.'
      : 'Büyük bir kapıyı açtın. Bu final geçişini ödül seremonisiyle taçlandıralım.';
    const nextTitle=isUnit
      ? (n===5?'Temeller Ustalığı Finali':n===10?'İman Ustalığı Finali':(U[n]||'Sonraki ünite'))
      : (e.section===1?'Kısım 2 · İman':'Bir sonraki öğrenme adımı');
    const primaryLabel=isUnit
      ? (n===5||n===10?'FİNAL KAPISINA GİT':'SONRAKİ ÜNİTEYE GEÇ')
      : (e.section===1?'KISIM 2’YE GEÇ':'YOLCULUĞA DEVAM');
    dialog.innerHTML=`<div class="v623-card ${gold?'gold':''} v623-closed"><div class="v623-bgfx"></div><div class="v623-stars"><i>✦</i><i>✦</i><i>✦</i><i>✦</i><i>✦</i></div><div class="v623-word">DEEN</div><div class="v623-kicker">${kicker}</div><h2 class="v623-title" id="v623Title">${esc(title)}</h2><p class="v623-copy">${copy}</p><div class="v623-chest-wrap"><div class="v623-aura"></div><div class="v623-rays"></div><div class="v623-chest"><div class="v623-chest-lid"></div><div class="v623-chest-base"></div><div class="v623-lock"></div></div><div class="v623-spark-burst"><i>✦</i><i>✦</i><i>✦</i><i>✦</i><i>✦</i></div></div><div class="v623-meta"><div class="v623-metric"><strong>${isUnit?'7 / 7':'%'+e.pct}</strong><span>${isUnit?'AŞAMA':'SKOR'}</span></div><div class="v623-metric"><strong>${isUnit?('%'+e.mastery):('%'+e.retention)}</strong><span>${isUnit?'USTALIK':'HATIRLAMA'}</span></div><div class="v623-metric"><strong>+${reward.xpBonus}</strong><span>BONUS XP</span></div></div><div class="v623-stage-note"><b>Sıradaki adım:</b> ${esc(nextTitle)}</div><div class="v623-reward-body"><div class="v623-loot"><div class="v623-loot-head">🎁 ÖDÜL SANDIĞI AÇILDI</div><div class="v623-loot-grid"><div class="v623-loot-item"><strong>◇ ${reward.sparkles}</strong><span>${deenL("PIRILTI","SPARKLES","FUNKELN","ÉCLATS","بريق")}</span></div><div class="v623-loot-item"><strong>${reward.freezeBonus?('❄ +'+reward.freezeBonus):'—'}</strong><span>SERİ KORUMA</span></div><div class="v623-loot-item"><strong>${isUnit?e.perfect:(gold?'ALTIN':'USTALIK')}</strong><span>${isUnit?'KUSURSUZ':'RÜTBE'}</span></div></div></div><button class="v623-cta alt" id="v623Open">SANDIĞI AÇ</button><button class="v623-cta" id="v623Continue" hidden>${primaryLabel}</button><div class="v623-subcta">Öğren · Anla · Hatırla · Uygula</div></div></div>`;
    document.getElementById('phone').append(dialog);
    dialog.showModal();
    try{ DEENFeel.polishCeremony(dialog,e); }catch(_){ }
    let opened=false, consumed=false;
    const after=()=>{
      if(isUnit){
        if(n===5||n===10) document.getElementById('gate-'+(n===5?1:2))?.scrollIntoView({block:'center',behavior:motionOff()?'instant':'smooth'});
        else celebrate({type:'unit_intro',unit:uid(n+1)});
      }else if(e.section===1){
        celebrate({type:'section_intro',section:2});
      }
    };
    const done=()=>{
      if(consumed) return; consumed=true;
      try{DEENFeel.end('ceremony')}catch(_){ }
      dialog.close(); dialog.remove(); after(); finish();
    };
    celebrationFinish=done;
    const card=dialog.querySelector('.v623-card');
    const openBtn=dialog.querySelector('#v623Open');
    const continueBtn=dialog.querySelector('#v623Continue');
    const openChest=()=>{
      if(opened) return; opened=true;
      card.classList.remove('v623-closed'); card.classList.add('v623-opened');
      try{sound?.('unlock')}catch(_){ }
      if(!motionOff()){
        try{DEENFeel.particles(dialog.querySelector('.v623-chest-wrap'),6,'ceremony','gold',820)}catch(_){ }
      }
      setTimeout(()=>{ try{sound?.(gold?'gold':(isUnit?'unit':'section'))}catch(_){ } }, motionOff()?10:360);
      setTimeout(()=>{
        openBtn.hidden=true; continueBtn.hidden=false; continueBtn.focus();
      }, motionOff()?0:420);
      state.v623ChestHistory.push({at:Date.now(),type:e.type,id:isUnit?e.unit:('S'+e.section)}); saveState();
    };
    openBtn.onclick=openChest;
    continueBtn.onclick=done;
    dialog.oncancel=(ev)=>{ev.preventDefault(); if(!opened) openChest(); else done();};
    if(motionOff()) openChest();
  };

  let v623ResultCtx=null;
  document.addEventListener('deen:lesson-result-before',event=>{
    const active=event?.detail?.session;
    const stageId=active?.stage?.id||null;
    v623ResultCtx={stageId,wasDone:!!(stageId&&state.completed.includes(stageId)),session:active};
  });
  document.addEventListener('deen:lesson-result',()=>{
    const ctx=v623ResultCtx;v623ResultCtx=null;
    setTimeout(()=>{
      const active=ctx?.session;
      if(!active || !document.getElementById('resultView')?.classList.contains('show')) return;
      const pct=active.questions?.length?Math.round(active.correct/active.questions.length*100):0;
      const extra=document.getElementById('v5ResultExtra');
      if(!extra || document.getElementById('v623ResultBanner')) return;
      if(pct===100 || (!ctx.wasDone && ctx.stageId && state.completed.includes(ctx.stageId))){
        const banner=document.createElement('div');
        banner.id='v623ResultBanner'; banner.className='v623-result-banner';
        banner.innerHTML=`<b>${pct===100?'Kusursuz ders ödülü hazır':'Yeni aşama ödülü hazır'}</b><small>${pct===100?'Bu mini dersi hatasız bitirdin. Devam ettiğinde daha güçlü bir ödül hissi göreceksin.':'Bu düğümü ilk kez geçtin. Devam ettiğinde açılma efekti ve ödül akışı seni bekliyor.'}</small>`;
        extra.append(banner);
        const btn=document.getElementById('resultContinueBtn');
        if(btn) btn.textContent = pct===100 ? 'ÖDÜLÜ AL VE DEVAM ET' : 'AÇILMA EFEKTİNE GEÇ';
      }
    },80);
  });

  let v623SectionResultSession=null;
  document.addEventListener('deen:section-result-before',event=>{
    v623SectionResultSession=event?.detail?.session||null;
  });
  document.addEventListener('deen:section-result',()=>{
    const active=v623SectionResultSession;v623SectionResultSession=null;
    setTimeout(()=>{
      if(!active || !document.getElementById('resultView')?.classList.contains('show')) return;
      const total=active.questions?.length||0;
      const pct=total?Math.round(active.correct/total*100):0;
      if(pct>=80){
        const btn=document.getElementById('resultContinueBtn');
        if(btn) btn.textContent='BÜYÜK ÖDÜLÜ TOPLA';
        const extra=document.getElementById('v5ResultExtra');
        if(extra && !document.getElementById('v623ResultBanner')){
          const banner=document.createElement('div');
          banner.id='v623ResultBanner'; banner.className='v623-result-banner';
          banner.innerHTML=`<b>Final kapısı açıldı</b><small>Bu kısım başarıyla tamamlandı. Devam ettiğinde güçlü bir sandık açılış seremonisi göreceksin.</small>`;
          extra.append(banner);
        }
      }
    },80);
  });
})();

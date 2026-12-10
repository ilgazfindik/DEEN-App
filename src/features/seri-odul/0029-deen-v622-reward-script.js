
(function(){
  if(window.__deenV622Applied) return;
  window.__deenV622Applied = true;
  function ensureState(){
    state.v622Rewards ??= {units:{},sections:{}};
    state.v622AdViews = Number.isFinite(state.v622AdViews) ? state.v622AdViews : 0;
  }
  function streakMilestone(n){
    const list=[3,7,14,30,50,100];
    const next=list.find(x=>n<x) || (Math.ceil((n+1)/25)*25);
    const prev=[0,...list].filter(x=>x<n).at(-1) || 0;
    return {prev,next,progress: Math.max(0, Math.min(100, ((n-prev)/Math.max(1,next-prev))*100))};
  }
  function minutesToNextEnergy(){
    if(state.premium) return 0;
    const max=30;
    if(state.energy>=max) return 0;
    const now=Date.now();
    const last=Number.isFinite(state.lastEnergyAt) ? state.lastEnergyAt : now;
    const diff=now-last;
    const remain=Math.max(0, 300000-diff);
    return Math.ceil(remain/60000);
  }
  function renderStreakPanel(){
    const root=document.getElementById('v5Stats'); if(!root) return;
    let panel=document.getElementById('v622StreakPanel');
    if(!panel){ panel=document.createElement('div'); panel.id='v622StreakPanel'; panel.className='v622-streak-panel'; root.after(panel); }
    const m=state.streakMeta||{currentStreak:0,longestStreak:0,streakFreeze:0};
    const info=streakMilestone(m.currentStreak||0);
    panel.innerHTML=`<div class="v622-streak-head"><div><b>Seri sistemi</b><small>Her gün öğren, serini büyüt ve ritmini koru.</small></div><div class="v622-streak-badge">🔥 ${m.currentStreak||0}</div></div><div class="v622-streak-grid"><div class="v622-pill"><strong>${m.currentStreak||0}</strong><span>MEVCUT SERİ</span></div><div class="v622-pill"><strong>${m.longestStreak||0}</strong><span>EN UZUN</span></div><div class="v622-pill"><strong>${m.streakFreeze||0}</strong><span>SERİ KORUMA</span></div></div><div class="v622-next"><div class="v622-next-row"><span>Sonraki seri ödülü</span><b>${info.next} gün</b></div><div class="v622-mini-bar"><i style="width:${info.progress}%"></i></div></div><button class="v622-streak-cta" type="button">SERİ DETAYLARINI AÇ</button>`;
    panel.querySelector('button').onclick=()=>typeof streakPanel==='function'&&streakPanel();
  }
  document.addEventListener('deen:ui-updated',()=>{
    try{ensureState(); renderStreakPanel();}catch(e){console.error('v6.2.2 updateUI patch',e)}
  });
  setTimeout(()=>{try{ensureState();renderStreakPanel()}catch(e){}},0);

  function updateEnergyModal(){
    const modal=document.getElementById('energyModal'); if(!modal) return;
    const sheet=modal.querySelector('.sheet'); if(!sheet) return;
    const mins=minutesToNextEnergy();
    const m=state.streakMeta||{streakFreeze:0};
    sheet.innerHTML=`<div class="v622-energy-rich"><h3>Enerji azaldı</h3><p>Derse devam etmek için enerjini yenileyebilirsin. Premium enerji sınırını kaldırır, reklam ise hızlı bir destek verir.</p><div class="v622-energy-metrics"><div><strong>${state.premium?'∞':state.energy}</strong><span>MEVCUT</span></div><div><strong>${state.premium?'0 dk':mins+' dk'}</strong><span>SONRAKİ ENERJİ</span></div><div><strong>${m.streakFreeze||0}</strong><span>SERİ KORUMA</span></div></div><div class="v622-energy-note">Premium yalnızca konfor özelliğidir. Dini içerik herkese açıktır. Reklam butonu bu HTML önizlemesinde simülasyondur.</div><button class="btn" id="v622AdBtn">REKLAM İZLE · +10 ENERJİ</button><button class="btn gold" id="v622PremiumBtn">PREMIUM · SINIRSIZ ENERJİ</button><button class="btn secondary" id="v622WaitBtn">KAPAT VE BEKLE</button></div>`;
    sheet.querySelector('#v622AdBtn').onclick=()=>rewardAd();
    sheet.querySelector('#v622PremiumBtn').onclick=()=>{togglePremium();hideEnergy();};
    sheet.querySelector('#v622WaitBtn').onclick=()=>hideEnergy();
  }
  // Energy and rewarded-ad cross-cuts are lifecycle consumers; v624 owns the modal implementation.
  document.addEventListener('deen:energy-rendering',()=>{
    try{ensureState();updateEnergyModal()}catch(e){}
  });
  document.addEventListener('deen:reward-ad-starting',()=>{
    ensureState();
    state.v622AdViews=(state.v622AdViews||0)+1;
  });
  document.addEventListener('deen:reward-ad-completed',event=>{
    try{
      const before=event?.detail?.beforeEnergy;
      const after=event?.detail?.afterEnergy;
      sound?.('reward');
      toast?.(`Enerji yenilendi · ${before ?? state.energy} → ${after ?? state.energy}`);
    }catch(e){}
  });

  let v622ResultCtx=null;
  document.addEventListener('deen:lesson-result-before',event=>{
    const active=event?.detail?.session;
    const stageId=active?.stage?.id||null;
    v622ResultCtx={stageId,wasCompleted:stageId?state.completed.includes(stageId):false,session:active};
  });
  document.addEventListener('deen:lesson-result',()=>{
    const ctx=v622ResultCtx;v622ResultCtx=null;
    setTimeout(()=>{
      const active=ctx?.session;
      const extra=document.getElementById('v5ResultExtra'); if(!extra || document.getElementById('v622ResultStrip')) return;
      const pct = active?.questions?.length ? Math.round((active.correct/active.questions.length)*100) : 0;
      const current = state.streakMeta?.currentStreak || state.streak || 0;
      const next = streakMilestone(current).next;
      const strip=document.createElement('div');
      strip.id='v622ResultStrip'; strip.className='v622-result-strip';
      const completedNow = ctx?.stageId && !ctx.wasCompleted && state.completed.includes(ctx.stageId);
      strip.innerHTML=`<div class="k">DERS RİTMİ</div><div class="row"><b>🔥 ${current} günlük seri</b><span>Sonraki seri ödülü: ${next} gün</span></div>`;
      extra.append(strip);
      const chest=document.createElement('div');
      chest.className='v622-chest';
      chest.innerHTML=`<div class="v622-chest-head"><div class="v622-chest-icon">${completedNow?'👑':pct===100?'⭐':'🎁'}</div><div><small>${completedNow?'AŞAMA ÖDÜLÜ':'DERS ÖDÜLÜ'}</small><b>${completedNow?'Yeni düğüm açıldı':'Ritmini koruyorsun'}</b></div></div><p>${completedNow?'Bu ders zincirini geçtin. Sonraki düğüm ve ünite ilerleyişi daha güçlü hissettirilecek.':(pct>=70||session?.reviewMastery===100)?'Mini ders geçti. İstersen hemen sıradaki mini derse atlayabilirsin.':'Bu mini ders için akıllı tekrar öneriliyor.'}</p>`;
      extra.append(chest);
    },60);
  });

  // v6.2.3 owns the authoritative unit/section ceremony.
  // v6.2.2 no longer wraps ceremony; retention rewards are handled downstream.
  ensureState();
  setTimeout(()=>{ try{renderStreakPanel(); updateEnergyModal();}catch(e){console.error('v6.2.2 init',e)} },0);
})();

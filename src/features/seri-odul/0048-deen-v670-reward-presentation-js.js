
(() => {
  if(window.__deenV670Applied)return;window.__deenV670Applied=true;
  const VERSION='6.7.0'; window.DEEN_RELEASE_VERSION=VERSION; window.DEEN_REWARD_PRESENTATION_VERSION=VERSION;
  const BASE_OPEN_DAILY=window.DEEN_ECONOMY?.openDailyChest;
  const BASE_OPEN_WEEKLY=window.DEEN_ECONOMY?.openWeeklyChest;
  const BASE_CLAIM_DAILY=window.DEEN_ECONOMY?.claimDailyChest;
  const BASE_CLAIM_WEEKLY=window.DEEN_ECONOMY?.claimWeeklyChest;
  const safe=x=>x&&typeof x==='object'?x:{};
  const status=()=>window.DEEN_ECONOMY?.status?.()||{};
  const off=()=>{try{return !!(state.settings?.reducedMotion||!state.settings?.animation||matchMedia('(prefers-reduced-motion: reduce)').matches)}catch(e){return false}};
  const esc670=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  function closeExisting(){document.querySelectorAll('dialog.v670-reward').forEach(d=>{try{d.close()}catch(e){}d.remove()})}
  function nextTarget(kind){
    const st=status(),w=safe(st.weeklyChest),j=window.DEEN_DAILY_JOURNEY?.status?.();
    if(kind==='daily'){
      if(w.ready&&!w.claimed)return{icon:'✦',title:'Haftalık sandığın hazır',copy:'5 günlük ritim tamamlandı. Orta sandığı şimdi açabilirsin.',action:'weekly'};
      if(!w.claimed)return{icon:'↗',title:`Haftalık ritim · ${Math.min(Number(w.days)||0,5)}/5`,copy:`Orta sandığa ${Math.max(0,5-(Number(w.days)||0))} tamamlanmış günlük yolculuk kaldı.`,action:null};
      return{icon:'✓',title:'Bugünün ödül döngüsü tamam',copy:'Yarın yeni Daily Journey ve yeni görev mühürleri açılacak.',action:null};
    }
    const next=window.DEEN_ECONOMY?.status?.().nextStreak;
    if(next)return{icon:'◇',title:`Sıradaki seri kilometre taşı · ${next} gün`,copy:`Mevcut seri ${Number(state.streak)||0} gün. Öğrenme ritmini kendi temponda sürdür.`,action:null};
    return{icon:'✓',title:'Haftalık ritim tamamlandı',copy:'Yeni haftada sayaç yeniden başlar; dini içerik erişimi bu ödül sistemine bağlı değildir.',action:null};
  }
  function meta(kind,c){
    if(kind==='daily')return{tier:'KÜÇÜK SANDIK',title:c.claimed?'Günlük sandık açıldı':c.ready?'Günlük sandığın hazır':'Günlük sandık',sub:c.claimed?'Bugünün görev ödülü daha önce toplandı.':c.ready?'3 görev mührü ve Bugünkü Yolculuk tamamlandı.':'3 görev mührü + tamamlanmış Bugünkü Yolculuk gerekir.',medium:false,progress:`${Math.min(Number(c.seals)||0,3)}/3 mühür`,pct:Math.min(100,(Number(c.seals)||0)/3*100)};
    return{tier:'ORTA SANDIK',title:c.claimed?'Haftalık sandık açıldı':c.ready?'Haftalık ritim ödülü hazır':'Haftalık ritim sandığı',sub:c.claimed?'Bu haftanın ödülü daha önce toplandı.':c.ready?'5 farklı günde Daily Journey tamamlandı.':'5 farklı günde Bugünkü Yolculuk tamamla.',medium:true,progress:`${Math.min(Number(c.days)||0,5)}/5 gün`,pct:Math.min(100,(Number(c.days)||0)/5*100)};
  }
  function rewardsFor(kind,c,claimedResult){
    const r=safe(claimedResult?.reward||c.reward);
    if(kind==='daily')return[{icon:'◇',value:Number(r.sparkles)||0,label:deenL("Pırıltı","Sparkles","Funkeln","Éclats","بريق"),key:'sparkles'}];
    return[{icon:'XP',value:Number(r.xp)||0,label:'XP',key:'xp'},{icon:'◇',value:Number(r.sparkles)||0,label:deenL("Pırıltı","Sparkles","Funkeln","Éclats","بريق"),key:'sparkles'},{icon:'❄',value:Number(r.freeze)||0,label:deenL('Seri koruması','Streak freeze','Serienschutz','Protection de série','حماية السلسلة'),key:'freeze'}];
  }
  function animateNumber(el,target){target=Math.max(0,Math.round(Number(target)||0));if(off()||target<2){el.textContent='+'+target;return}const start=performance.now(),dur=520;const tick=t=>{const p=Math.min(1,Math.max(0,(t-start)/dur)),e=1-Math.pow(1-p,3);el.textContent='+'+Math.round(target*e);if(p<1)requestAnimationFrame(tick)};requestAnimationFrame(tick)}
  const art670=x=>{try{const p=x.key==='sparkles'?'gem':x.key==='freeze'?'shield':'';return p&&window.DEEN_MARKET?.pic?.(p)||esc670(x.icon)}catch(_){return esc670(x.icon)}};
  function renderLoot(host,items){host.classList.toggle('one',items.length===1);host.style.setProperty('--cols',String(Math.max(1,items.length)));host.innerHTML=items.map((x,i)=>`<div class="v670-loot-item" style="--delay:${i*100}ms"><div class="v670-loot-icon ${esc670(x.key)}">${art670(x)}</div><strong data-reward="${esc670(x.key)}">+0</strong><small>${esc670(x.label)}</small></div>`).join('');setTimeout(()=>items.forEach(x=>{const el=host.querySelector(`[data-reward="${x.key}"]`);if(el)animateNumber(el,x.value)}),off()?0:260)}
  function openReward(kind){
    closeExisting(); const st=status(),c=safe(kind==='weekly'?st.weeklyChest:st.dailyChest),m=meta(kind,c),claimed=!!c.claimed,ready=!!c.ready,next=nextTarget(kind);
    const d=document.createElement('dialog');d.className='v670-reward';d.setAttribute('aria-labelledby','v670Title');
    d.innerHTML=`<div class="v670-card ${m.medium?'medium':''} ${claimed?'claimed opened':''}"><div class="v670-glow"></div><div class="v670-rings"></div><button class="v670-close" aria-label="Kapat">×</button><div class="v670-tier">${m.tier}</div><h2 id="v670Title">${esc670(m.title)}</h2><p class="v670-sub">${esc670(m.sub)}</p><div class="v670-chest-stage"><div class="v670-rays"></div><div class="v670-chest"><div class="v670-chest-lid"></div><div class="v670-chest-base"></div><div class="v670-chest-band"></div><div class="v670-lock"></div></div><div class="v670-sparks"><i>✦</i><i>✦</i><i>✦</i><i>✦</i><i>✦</i><i>✦</i></div></div><div class="v670-progress"><div class="v670-progress-row"><span>${kind==='daily'?'Görev mühürleri':'Tamamlanmış günler'}</span><b>${esc670(m.progress)}</b></div><div class="v670-track"><i style="--pct:${m.pct}%"></i></div></div><button class="v670-open" ${(!ready||claimed)?'disabled':''}>${claimed?'DAHA ÖNCE AÇILDI':ready?'SANDIĞI AÇ':'SANDIK HENÜZ KİLİTLİ'}</button><div class="v670-reveal"><div class="v670-loot"></div><div class="v670-next${/\/5$/.test(next.title)?' days':''}"><div class="v670-next-icon">${esc670(next.icon)}</div><div><b>${esc670(next.title)}</b><small>${esc670(next.copy)}</small>${((/· (\d)\/5$/.exec(next.title)||[])[1]!==undefined)?'<span class="v670-days" aria-hidden="true">'+[1,2,3,4,5].map(i=>'<i class="'+(i<=Number(/· (\d)\/5$/.exec(next.title)[1])?'ok':'')+'"></i>').join('')+'<img src="assets/design/market/chest-rare.webp" alt=""></span>':''}</div></div><button class="v670-continue">${next.action==='weekly'?'HAFTALIK SANDIĞA GEÇ':'YOLCULUĞA DÖN'}</button></div><div class="v670-safety">Ödül öğrenme ve hatırlama davranışına aittir; ibadetin kendisi puanlanmaz. Premium dini içeriği kilitlemez.</div></div>`;
    document.getElementById('phone')?.append(d); d.showModal();
    const card=d.querySelector('.v670-card'),open=d.querySelector('.v670-open'),reveal=d.querySelector('.v670-reveal'),loot=d.querySelector('.v670-loot'),cont=d.querySelector('.v670-continue'),x=d.querySelector('.v670-close');let busy=false;
    const close=()=>{try{d.close()}catch(e){}d.remove()};x.onclick=close;d.oncancel=e=>{e.preventDefault();close()};
    if(claimed){renderLoot(loot,rewardsFor(kind,c,null));reveal.style.display='block';reveal.style.opacity='1';reveal.style.transform='none'}
    open.onclick=()=>{
      if(busy||!ready||claimed)return;busy=true;open.disabled=true;open.textContent='AÇILIYOR…';
      let res;try{res=kind==='daily'?BASE_CLAIM_DAILY?.():BASE_CLAIM_WEEKLY?.()}catch(e){res={claimed:false,error:String(e)}}
      if(!res?.claimed){busy=false;open.textContent='TEKRAR DENE';open.disabled=false;return}
      card.classList.add('opened');try{sound?.('unlock');DEENFeel?.haptic?.('complete')}catch(e){}if(!off())try{DEENFeel?.particles?.(d.querySelector('.v670-chest-stage'),8,'reward','gold',900)}catch(e){}
      renderLoot(loot,rewardsFor(kind,c,res));
      setTimeout(()=>{open.hidden=true;reveal.style.display='block';requestAnimationFrame(()=>{reveal.style.opacity='1';reveal.style.transform='none';cont.focus()})},off()?0:420);
      try{state.rewardPresentationMeta={version:VERSION,lastReveal:{at:Date.now(),kind,reward:res.reward}};saveState()}catch(e){}
    };
    cont.onclick=()=>{const goWeekly=next.action==='weekly';close();if(goWeekly)setTimeout(()=>openReward('weekly'),50)};
    return d;
  }
  if(window.DEEN_ECONOMY){
    window.DEEN_ECONOMY.openDailyChest=()=>openReward('daily');
    window.DEEN_ECONOMY.openWeeklyChest=()=>openReward('weekly');
  }
  document.addEventListener('deen:ceremony-opened',event=>{
    const e=event?.detail?.event;
    if(e?.type==='unit_complete'||e?.type==='section_complete')setTimeout(()=>{const d=document.querySelector('dialog.v623-ceremony[open]');if(!d)return;d.classList.add('v670-grand');const k=d.querySelector('.v623-kicker');if(k)k.dataset.v670Tier=e.type==='section_complete'?'USTALIK SANDIĞI':'BÜYÜK SANDIK';const note=d.querySelector('.v623-stage-note');if(note&&!/SIRADAKİ HEDEF/i.test(note.textContent||'')){const html=note.innerHTML.replace(/<b>Sıradaki adım:<\/b>/i,'<b>SIRADAKİ HEDEF:</b>');note.innerHTML=html}},0);
  });
  document.addEventListener('deen:profile-rendered',()=>{try{const f=document.querySelector('#profileScreenBody .v5-footer-note');if(f)f.innerHTML='DEEN 6.7.0 · Reward Presentation<br>XP ve Pırıltı yalnız öğrenme sistemini oyunlaştırır; ibadet puanlanmaz.'}catch(e){}});
  window.DEEN_REWARD_PRESENTATION={version:VERSION,openDaily:()=>openReward('daily'),openWeekly:()=>openReward('weekly'),nextTarget:(kind='daily')=>nextTarget(kind),status:()=>({daily:safe(status().dailyChest),weekly:safe(status().weeklyChest),lastReveal:state.rewardPresentationMeta?.lastReveal||null})};
  window.DEEN_REWARD_PRESENTATION_QA={version:VERSION,dialogState:()=>{const d=document.querySelector('dialog.v670-reward[open]');return d?{open:true,opened:d.querySelector('.v670-card')?.classList.contains('opened'),tier:d.querySelector('.v670-tier')?.textContent,title:d.querySelector('h2')?.textContent,loot:[...d.querySelectorAll('.v670-loot-item')].map(x=>x.textContent.trim()),next:d.querySelector('.v670-next b')?.textContent}: {open:false}},grandState:()=>{const d=document.querySelector('dialog.v623-ceremony[open]');return d?{open:true,unified:d.classList.contains('v670-grand'),tier:d.querySelector('.v623-kicker')?.dataset?.v670Tier||null,metric:d.querySelector('.v623-metric strong')?.textContent}: {open:false}}};
  try{saveState()}catch(e){}
})();


(()=>{
  if(window.__deenV1088LegacyNeonPersist)return;
  window.__deenV1088LegacyNeonPersist=true;

  const VERSION='10.8.8';
  const BASE_PREVIEW=typeof window.preview==='function'?window.preview:null;

  const safeEsc=x=>{
    try{return typeof esc==='function'?esc(String(x??'')):String(x??'')}catch(_){return String(x??'')}
  };

  function stageIcon(kind,done,locked){
    if(locked)return '<path d="M8 11V8a4 4 0 0 1 8 0v3"/><rect x="6" y="11" width="12" height="9" rx="2"/>';
    if(done)return '<path d="m5 12 4 4L19 6"/>';
    if(kind==='challenge')return '<path d="m12 3 2.5 5.3L20 9l-4 3.9.9 5.6L12 16l-4.9 2.5.9-5.6L4 9l5.5-.7L12 3Z"/>';
    if(kind==='review')return '<path d="M20 7v5h-5"/><path d="M19 12a7 7 0 1 1-2-5"/>';
    return '<path d="M5 5.5A2.5 2.5 0 0 1 7.5 3H12v17H7.5A2.5 2.5 0 0 0 5 22V5.5Z"/><path d="M19 5.5A2.5 2.5 0 0 0 16.5 3H12v17h4.5A2.5 2.5 0 0 1 19 22V5.5Z"/>';
  }

  function neonPreview(id){
    try{
      const stg=STAGES.find(x=>x.id===id);
      if(!stg)return BASE_PREVIEW?.(id);

      const unit=stg.unit;
      const stages=unitStages(unit);
      const index=stages.indexOf(stg);
      const status=stageState(unit,index);
      const qs=chooseQuestions(id);
      const due=poolFor(id).filter(q=>state.reviewSchedule[q.id]?.nextReview<=Date.now()).length;
      const desc=DESC[Number(unit.slice(1))-1]||'';
      const mastery=masteryFor(unit);
      const label=stg.kind==='challenge'?'USTALIK':stg.kind==='review'?'PEKİŞTİRME':'KISA DERS';
      const accent=stg.kind==='challenge'?'#d9bc79':stg.kind==='review'?'#8d79ff':'#bc35ed';
      const soft=stg.kind==='challenge'?'#f1dca6':stg.kind==='review'?'#d9d2ff':'#efd0ff';
      const locked=!!status.locked;
      const done=!!status.done;
      const reason=Number(unit.slice(1))>=6&&!state.sectionFinal.completed
        ?'Kısım 1 · Temeller Ustalığı finalini geçmelisin.'
        :index>0
          ?'Önce “'+safeEsc(stages[index-1].title)+'” aşamasını tamamla.'
          :'Önce bir önceki ünitenin son aşamasını tamamla.';

      const action=locked
        ?'<div class="deen-intro-status">⌑ '+reason+'</div>'
        :!qs.length
          ?'<div class="deen-intro-status">Doğrulanmış uygun soru henüz bağlı değil. Enerji harcanmaz.</div>'
          :'<button class="v5-primary" type="button" onclick="startStage(\''+safeEsc(id)+'\')">'+(done?'TEKRAR BAŞLA':'BAŞLA')+'</button>';

      const reinforce=due>=2&&!locked
        ?'<button class="v5-listbtn" type="button" onclick="startStage(\''+safeEsc(id)+'\')"><span>↻ Bu konuyu pekiştir</span><b>→</b></button>'
        :'';

      const body=
        '<div class="deen-stage-intro" style="--deen-intro-accent:'+accent+';--deen-intro-soft:'+soft+'">'+
          '<button class="deen-intro-back" type="button" onclick="closeSheet()"><span>‹</span> Öğrenme yoluna dön</button>'+
          '<div class="deen-intro-art">'+
            '<span class="deen-intro-halo"></span>'+
            '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">'+stageIcon(stg.kind,done,locked)+'</svg>'+
            '<i class="deen-intro-spark one">✦</i><i class="deen-intro-spark two">✧</i>'+
          '</div>'+
          '<div class="deen-intro-kicker">ÜNİTE '+Number(unit.slice(1))+' · AŞAMA '+(index+1)+' · '+label+'</div>'+
          '<div class="deen-intro-title">'+safeEsc(stg.title)+'</div>'+
          '<p class="deen-intro-desc">'+safeEsc(desc)+'</p>'+
          '<div class="deen-intro-goal"><span>HEDEF</span><b>'+qs.length+' soru · '+stg.energy+' enerji · +'+stg.xp+' baz XP · Ustalık %'+mastery+'</b></div>'+
          '<div class="deen-intro-reward"><span>✦</span> Yaklaşık '+(stg.kind==='challenge'?5:3)+' dakika</div>'+
          action+reinforce+
          '<div class="deen-intro-status">Gün içindeki tekrarlarında XP azalır.</div>'+
        '</div>';

      sheet(locked?'Bu ders henüz kilitli':stg.title,body);
      ensureDialog();
      return true;
    }catch(err){
      console.warn('Legacy neon preview fallback',err);
      return BASE_PREVIEW?.(id);
    }
  }

  function ensureDialog(){
    const d=document.getElementById('v5Sheet');
    if(!d)return false;
    const hasIntro=!!d.querySelector('.deen-stage-intro');
    if(hasIntro&&!d.classList.contains('deen-intro-dialog')){
      d.classList.add('deen-intro-dialog');
    }
    return hasIntro;
  }

  window.preview=neonPreview;
  try{preview=neonPreview}catch(_){}

  const d=document.getElementById('v5Sheet');
  if(d&&'MutationObserver' in window){
    new MutationObserver(()=>{
      if(d.querySelector('.deen-stage-intro')&&!d.classList.contains('deen-intro-dialog')){
        d.classList.add('deen-intro-dialog');
      }
    }).observe(d,{childList:true,subtree:true,attributes:true,attributeFilter:['class']});
  }

  document.addEventListener('deen:path-rendered',()=>{
    document.documentElement.dataset.deenLegacyNeon='persistent';
  });

  window.DEEN_LEGACY_NEON={
    version:VERSION,
    preview:neonPreview,
    ensureDialog,
    check:()=>({
      current:document.querySelectorAll('.restored-path.deen-old-path .lp-node.current').length,
      intro:!!document.querySelector('#v5Sheet.deen-intro-dialog .deen-stage-intro'),
      css:!!document.getElementById('deen-v1088-legacy-neon-persist-css')
    })
  };

  document.documentElement.dataset.deenLegacyNeon='persistent';
})();

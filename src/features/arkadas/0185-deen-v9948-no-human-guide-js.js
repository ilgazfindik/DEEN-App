
(()=>{
  if(window.__deenV9948NoHumanGuide)return;
  window.__deenV9948NoHumanGuide=true;

  const VERSION='9.9.48-NO-HUMAN-GUIDE';
  let observer=null;

  const SELECTORS=[
    '#lesson .v732-reaction-avatar',
    '#lesson .v732-reaction-name',
    '#lesson [class*="v732-reaction-avatar"]',
    '#lesson [class*="v732-reaction-name"]',
    '#lesson .v730-presenter',
    '#lesson .v730-avatar-wrap',
    '#lesson .v730-avatar',
    '#lesson [data-legacy-guide]',
    '#lesson [data-guide-avatar]',
    '#lesson .legacy-guide-avatar',
    '#lesson .legacy-human-guide'
  ];

  function kill(root=document){
    let removed=0;
    SELECTORS.forEach(sel=>{
      root.querySelectorAll?.(sel)?.forEach(el=>{
        try{
          el.style.setProperty('display','none','important');
          el.style.setProperty('visibility','hidden','important');
          el.style.setProperty('opacity','0','important');
          el.setAttribute('aria-hidden','true');
          el.dataset.deenLegacyGuideDisabled='9948';
          removed++;
        }catch(_){}
      });
    });

    const icon=document.getElementById('feedbackIcon');
    if(icon){
      icon.style.setProperty('display','none','important');
      icon.setAttribute('aria-hidden','true');
    }

    document.querySelectorAll('#lesson .feedback-box.v732-feedback').forEach(box=>{
      box.style.setProperty('grid-template-columns','minmax(0,1fr)','important');
      box.style.setProperty('gap','0','important');
    });

    return removed;
  }

  function watch(){
    const lesson=document.getElementById('lesson');
    if(!lesson||!('MutationObserver' in window))return;
    try{observer?.disconnect?.()}catch(_){}
    observer=new MutationObserver(mutations=>{
      let needsKill=false;
      for(const m of mutations){
        if(m.addedNodes?.length){needsKill=true;break}
      }
      if(needsKill)kill(lesson);
    });
    observer.observe(lesson,{childList:true,subtree:true});
  }

  /*
    Canonical lifecycle plus the structural observer is enough to suppress
    legacy guide nodes. This avoids the old multi-timeout render/grade burst.
  */
  document.addEventListener('deen:question-rendered',()=>{
    kill();
    requestAnimationFrame(()=>kill());
  });
  document.addEventListener('deen:question-graded',()=>{
    kill();
    requestAnimationFrame(()=>kill());
  });

  /*
    Also neutralize the old celebration helper's visible reaction nodes.
    We keep the object itself intact for compatibility with older code.
  */
  function neutralizeCelebration(){
    try{
      const c=window.DEEN_CELEBRATION;
      if(c && !c.__deenNoHumanGuide){
        c.__deenNoHumanGuide=true;
        if(typeof c.test==='function'){
          const original=c.test.bind(c);
          c.test=(...args)=>{
            const r=original(...args);
            kill();
            requestAnimationFrame(()=>kill());
            return r;
          };
        }
      }
    }catch(_){}
  }

  window.DEEN_NO_HUMAN_GUIDE={
    version:VERSION,
    apply:()=>{neutralizeCelebration();return kill()},
    snapshot:()=>({
      visibleLegacyGuides:SELECTORS.reduce((n,sel)=>n+[...document.querySelectorAll(sel)].filter(el=>getComputedStyle(el).display!=='none'&&getComputedStyle(el).visibility!=='hidden').length,0),
      companion:document.querySelector('#lesson .deen-character-question-avatar')?.dataset?.animal||null
    })
  };

  kill();
  watch();
  neutralizeCelebration();
  [120,400,900,1600].forEach(ms=>setTimeout(()=>{
    kill();
    neutralizeCelebration();
  },ms));
})();

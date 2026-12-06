
(() => {
  if(window.__deenV625LivingPathApplied) return;
  window.__deenV625LivingPathApplied = true;
  window.DEEN_LIVING_PATH_VERSION='6.2.5';

  function motionDisabled(){
    try{return typeof motionOff==='function' ? !!motionOff() : !!state?.settings?.reducedMotion}
    catch(e){return false}
  }
  function currentStageId(){
    try{
      const node=document.querySelector('.restored-path.deen-old-path .lp-node.deen-old-node.current[data-stage]');
      if(node?.dataset?.stage) return node.dataset.stage;
      for(const st of STAGES){
        const arr=unitStages(st.unit),idx=arr.findIndex(x=>x.id===st.id);
        if(idx>=0 && stageState(st.unit,idx).current) return st.id;
      }
    }catch(e){}
    return null;
  }
  function recentUnlock(){
    const r=state?.v625LastUnlocked;
    if(!r||!r.id||!r.at) return null;
    return Date.now()-Number(r.at) < 30000 ? r : null;
  }
  function addOrbit(node){
    if(!node||node.querySelector(':scope > .v625-orbit')) return;
    const orbit=document.createElement('span');
    orbit.className='v625-orbit';
    orbit.setAttribute('aria-hidden','true');
    node.appendChild(orbit);
  }
  function addNewPill(card){
    if(!card||card.querySelector(':scope > .v625-new-pill')) return;
    const pill=document.createElement('span');
    pill.className='v625-new-pill';
    pill.textContent='YENİ';
    pill.setAttribute('aria-hidden','true');
    card.appendChild(pill);
  }
  function addFlowTraces(root=document){
    root.querySelectorAll('.restored-path.deen-old-path svg.lp-connectors').forEach(svg=>{
      [...svg.querySelectorAll('path.lp-link.filled:not(.v625-flow-source)')].forEach(path=>{
        path.classList.add('v625-flow-source');
        const id=path.id||Math.random().toString(36).slice(2);
        if(svg.querySelector(`.v625-flow-trace[data-for="${CSS.escape(id)}"]`)) return;
        const clone=path.cloneNode(false);
        clone.removeAttribute('id');
        clone.setAttribute('data-for',id);
        clone.setAttribute('aria-hidden','true');
        clone.className.baseVal='v625-flow-trace'+(path.classList.contains('gold')?' gold':'');
        path.after(clone);
      });
    });
  }
  function decorateLivingPath(){
    const phone=document.getElementById('phone')||document.body;
    phone.classList.toggle('v625-motion-off',motionDisabled());

    document.querySelectorAll('.v625-current-node').forEach(el=>el.classList.remove('v625-current-node'));
    document.querySelectorAll('.v625-current-card').forEach(el=>el.classList.remove('v625-current-card'));
    document.querySelectorAll('.v625-new-unlock').forEach(el=>el.classList.remove('v625-new-unlock'));
    document.querySelectorAll('.v625-new-pill').forEach(el=>el.remove());
    document.querySelectorAll('.restored-path.deen-old-path .deen-path-dot').forEach((dot,i)=>{
      dot.classList.toggle('v625-lit',i%2===0);
    });

    const cur=currentStageId();
    if(cur){
      const node=document.querySelector(`.restored-path.deen-old-path .lp-node.deen-old-node[data-stage="${CSS.escape(cur)}"]`);
      const card=document.querySelector(`.restored-path.deen-old-path .deen-stage-card[data-stage-card="${CSS.escape(cur)}"]`);
      if(node){node.classList.add('v625-current-node');addOrbit(node)}
      if(card)card.classList.add('v625-current-card');
    }

    const unlocked=recentUnlock();
    if(unlocked){
      const node=document.querySelector(`.restored-path.deen-old-path .lp-node.deen-old-node[data-stage="${CSS.escape(unlocked.id)}"]`);
      const card=document.querySelector(`.restored-path.deen-old-path .deen-stage-card[data-stage-card="${CSS.escape(unlocked.id)}"]`);
      if(node)node.classList.add('v625-new-unlock');
      if(card){card.classList.add('v625-new-unlock');addNewPill(card)}
    }

    addFlowTraces(document);
  }

  document.addEventListener('deen:path-rendered',()=>{
    try{decorateLivingPath()}catch(e){console.warn('V6.2.5 renderPaths',e)}
  });

  document.addEventListener('deen:ui-updated',()=>{
    try{decorateLivingPath()}catch(e){console.warn('V6.2.5 updateUI',e)}
  });

  let v625BeforeFinish='';
  document.addEventListener('deen:lesson-finishing',()=>{v625BeforeFinish=currentStageId()||''});
  document.addEventListener('deen:lesson-finished',()=>{
    const before=v625BeforeFinish;v625BeforeFinish='';
    setTimeout(()=>{
      const after=currentStageId();
      if(after && after!==before){
        state.v625LastUnlocked={id:after,at:Date.now()};
        try{saveState()}catch(e){}
        try{decorateLivingPath()}catch(e){}
        const target=document.querySelector(`.restored-path.deen-old-path .deen-stage-card[data-stage-card="${CSS.escape(after)}"]`);
        if(target && !motionDisabled()){
          try{target.scrollIntoView({behavior:'smooth',block:'center'})}catch(e){}
        }
      }
    },180);
  });

  window.DEEN_LIVING_PATH={
    version:'6.2.5',
    decorate:()=>decorateLivingPath(),
    current:()=>currentStageId(),
    recentUnlock:()=>recentUnlock()
  };

  setTimeout(()=>{try{decorateLivingPath()}catch(e){}},80);
})();

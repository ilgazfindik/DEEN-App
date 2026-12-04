
(()=>{
  if(window.__deenV1093StageTransition)return;
  window.__deenV1093StageTransition=true;

  const BASE_PREVIEW=typeof window.preview==='function'?window.preview.bind(window):null;
  if(!BASE_PREVIEW)return;

  let busy=false,timer=0;
  const motionOff=()=>{
    try{
      return !!state?.settings?.reducedMotion||
        state?.settings?.animation===false||
        matchMedia('(prefers-reduced-motion: reduce)').matches;
    }catch(_){
      return matchMedia('(prefers-reduced-motion: reduce)').matches;
    }
  };

  function sourceFor(id){
    const node=document.querySelector('#learnScreen .lp-node[data-stage="'+CSS.escape(String(id))+'"]');
    return node?.closest('.lp-stop')||document.getElementById('stop-'+id)||null;
  }

  function cleanup(){
    clearTimeout(timer);
    document.querySelectorAll('#learnScreen .lp-stop.deen-stage-transition-source')
      .forEach(x=>x.classList.remove('deen-stage-transition-source'));
    document.getElementById('learnScreen')?.classList.remove('deen-stage-transition-out');
    busy=false;
  }

  function animatePreview(id){
    if(!id)return BASE_PREVIEW(id);
    if(busy)return false;
    if(motionOff())return BASE_PREVIEW(id);

    const source=sourceFor(id);
    if(!source)return BASE_PREVIEW(id);

    const node=source.querySelector('.lp-node');
    if(node?.classList.contains('locked'))return BASE_PREVIEW(id);

    busy=true;
    source.classList.add('deen-stage-transition-source');
    document.getElementById('learnScreen')?.classList.add('deen-stage-transition-out');

    timer=setTimeout(()=>{
      try{
        BASE_PREVIEW(id);
        const sheet=document.getElementById('v5Sheet');
        if(sheet?.open){
          sheet.classList.remove('deen-stage-enter');
          void sheet.offsetWidth;
          sheet.classList.add('deen-stage-enter');
          setTimeout(()=>sheet.classList.remove('deen-stage-enter'),520);
        }
      }finally{
        setTimeout(cleanup,90);
      }
    },300);
    return true;
  }

  window.preview=animatePreview;
  try{preview=animatePreview}catch(_){}

  document.addEventListener('close',e=>{
    if(e.target?.id==='v5Sheet')cleanup();
  },true);

  window.DEEN_STAGE_TRANSITION={
    version:'10.9.3',
    build:'9204stagetransition1',
    preview:animatePreview,
    cleanup,
    snapshot:()=>({
      busy,
      source:document.querySelector('.deen-stage-transition-source')?.id||null,
      sheetAnimated:document.getElementById('v5Sheet')?.classList.contains('deen-stage-enter')||false,
      reduced:motionOff()
    })
  };
})();

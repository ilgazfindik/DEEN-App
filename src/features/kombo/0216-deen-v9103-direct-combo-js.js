
(()=>{
 if(window.__deenV9103DirectCombo)return;
 window.__deenV9103DirectCombo=true;
 window.__DEEN_COMBO_TIERS_ACTIVE=true;
 window.__DEEN_COMBO_OWNER_V9102=true;
 window.__DEEN_SINGLE_COMPANION_COMBO_ACTIVE=true;
 window.__DEEN_COMBO_CANVAS_ACTIVE=true;

 const VERSION='9.10.9-COMBO-TIERS';
 const BUILD='9293livecombo1';

 let active=null;
 let timer=0;
 let lastKey='';
 let shows=0;
 let source='';

 function keyFor(detail={}){
   if(detail.key)return String(detail.key);
   let idx=0;
   try{idx=Number(detail.index ?? session?.index ?? 0)||0}catch(_){}
   const q=detail.question||null;
   return idx+'::'+String(q?.id||q?.question_id||q?.prompt||q?.question||q?.text||'');
 }

 function removeOld(){
   for(const id of [
     'deenStreakOverlay','deenComboMediaOverlay','deenComboWebmOverlay',
     'deenComboCanvasOverlay','deenSingleCompanionCombo','deenAuthoritativeCombo'
   ]){
     try{document.getElementById(id)?.remove()}catch(_){}
   }
 }

 function clear(immediate=false){
   clearTimeout(timer);
   timer=0;
   const node=active;
   active=null;
   if(!node)return false;
   if(immediate){
     try{node.remove()}catch(_){}
     return true;
   }
   node.classList.add('closing');
   setTimeout(()=>{try{node.remove()}catch(_){}},210);
   return true;
 }

 const COMBO_ASSETS={
   // Use visually verified image files. The AVIF variants can render corrupt
   // rectangles / scanlines even while network loading succeeds (no onerror).
   lion:{3:'assets/companions/lion/lion_combo_3.webp',5:'assets/companions/lion/lion_combo_5.webp'},
   cat:{3:'assets/companions/cat/cat_combo_3.webp',5:'assets/companions/cat/cat_combo_5.webp'},
   eagle:{3:'assets/companions/eagle/eagle_combo_3.avif',5:'assets/companions/eagle/eagle_combo_5.avif'},
   turtle:{3:'assets/companions/turtle/turtle_combo_3.avif',5:'assets/companions/turtle/turtle_combo_5.avif'},
   owl:{3:'assets/companions/owl/owl_combo_3.avif',5:'assets/companions/owl/owl_combo_5.avif'},
   wolf:{3:'assets/companions/wolf/wolf_combo_3.avif',5:'assets/companions/wolf/wolf_combo_5.avif'}
 };

 function selectedCompanion(){
   let id='owl';
   try{id=String(window.DEEN_COMPANION_ASSETS?.selected?.()||state?.profile?.companion||'owl').toLowerCase()}catch(_){}
   return COMBO_ASSETS[id]?id:'owl';
 }

 function fallbackCompanionSrc(){
   const id=selectedCompanion();
   const live=document.querySelector('#lesson .question-frame .deen-companion-runtime-img');
   if(live?.complete && live?.naturalWidth>0 && live.src)return live.src;
   if(live?.src)return live.src;

   try{
     const s=window.DEEN_COMPANION_ASSETS?.asset?.('lesson_idle');
     if(s)return s;
   }catch(_){}

   return 'assets/companions/'+id+'/'+id+'_lesson_idle.png?v='+BUILD;
 }

 function comboCompanionSrc(combo){
   const id=selectedCompanion();
   const tier=(Number(combo)===5)?5:3;
   return (COMBO_ASSETS[id]?.[tier]||'')+'?v='+BUILD;
 }

 function show(detail={},combo=3){
   removeOld();
   clear(true);

   const frame=document.querySelector('#lesson .question-frame');
   if(!frame)return false;

   const src=comboCompanionSrc(combo);
   if(!src)return false;
   source=src;

   const overlay=document.createElement('div');
   overlay.id='deenDirectComboRise';
   overlay.setAttribute('aria-hidden','true');

   const img=document.createElement('img');
   img.className='deen9103-animal';
   img.alt='';
   img.decoding='async';
   img.src=src;

   img.onerror=()=>{
     const id=selectedCompanion();
     const tier=(Number(combo)===5)?5:3;
     const webp='assets/companions/'+id+'/'+id+'_combo_'+tier+'.webp?v='+BUILD;
     if(!img.dataset.webpFallback && /\.avif(?:\?|$)/i.test(img.src)){
       img.dataset.webpFallback='1';
       img.src=webp;
       return;
     }
     const fallback=fallbackCompanionSrc();
     if(fallback && img.src!==fallback)img.src=fallback;
   };

   overlay.appendChild(img);
   frame.appendChild(overlay);
   active=overlay;
   shows++;

   timer=setTimeout(()=>clear(false),1900);
   try{navigator.vibrate?.([18,24,18])}catch(_){}
   return true;
 }

 function checkAndShow(detail={}){
   if(detail.correct!==true)return false;

   let combo=0;
   try{combo=Number(session?.combo)||0}catch(_){}
   if(combo!==3 && combo!==5)combo=Math.max(0,Number(detail.combo)||0);
   if(combo!==3 && combo!==5)return false;

   const key=keyFor(detail)+'::'+combo;
   if(key && key===lastKey)return false;
   lastKey=key;
   return show(detail,combo);
 }

 document.addEventListener('deen:question-graded',event=>{
   const detail=event?.detail||{};
   if(detail.correct!==true){
     clear(true);
     return;
   }

   // Read authoritative session.combo after completeQuestion has committed it.
   queueMicrotask(()=>checkAndShow(detail));
   setTimeout(()=>checkAndShow(detail),80);
 });

 document.addEventListener('deen:question-advancing',()=>clear(true));
 document.addEventListener('deen:question-rendering',()=>clear(true));
 document.addEventListener('deen:lesson-result',()=>clear(true));
 document.addEventListener('deen:lesson-closed',()=>clear(true));
 document.addEventListener('deen:navigating',()=>clear(true));
 document.addEventListener('deen:question-rendered',removeOld);

 removeOld();

 window.DEEN_DIRECT_COMBO={
   version:VERSION,
   build:BUILD,
   show,
   clear,
   snapshot:()=>({
     version:VERSION,
     build:BUILD,
     shows,
     active:!!active,
     lastKey,
     source,
     selected:selectedCompanion(),
     renderedSrc:active?.querySelector?.('img')?.currentSrc||active?.querySelector?.('img')?.src||'',
     combo:(()=>{try{return Number(session?.combo)||0}catch(_){return 0}})()
   })
 };
})();

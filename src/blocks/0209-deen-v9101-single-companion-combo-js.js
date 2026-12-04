
(()=>{
 if(window.__deenV9101SingleCompanionCombo)return;
 window.__deenV9101SingleCompanionCombo=true;
 window.__DEEN_SINGLE_COMPANION_COMBO_ACTIVE=true;

 const VERSION='9.10.1-SINGLE-COMPANION-COMBO';
 const BUILD='9101singlecompanion1';

 let active=null;
 let timer=0;
 let lastKey='';
 let shows=0;
 let fallbacks=0;

 function selectedCompanion(){
   try{
     return String(
       window.DEEN_COMPANION_ASSETS?.selected?.() ||
       state?.profile?.companion ||
       'owl'
     ).toLowerCase();
   }catch(_){
     return 'owl';
   }
 }

 function assetForSelected(){
   try{
     const src=window.DEEN_COMPANION_ASSETS?.asset?.('celebrate');
     if(src)return src;
   }catch(_){}

   const id=selectedCompanion();
   return 'assets/companions/'+id+'/'+id+'_celebrate.png';
 }

 function keyFor(detail={}){
   if(detail.key)return String(detail.key);
   const q=detail.question||null;
   let index=0;
   try{index=Number(detail.index ?? session?.index ?? 0)||0}catch(_){}
   return index+'::'+String(q?.id||q?.question_id||q?.question||q?.prompt||'');
 }

 function destroyLegacyCombo(){
   try{window.DEEN_COMBO_MEDIA?.clear?.(true)}catch(_){}
   try{window.DEEN_COMBO_WEBM?.clear?.(true)}catch(_){}
   try{window.DEEN_COMBO_CANVAS?.clear?.(true)}catch(_){}

   document.getElementById('deenComboMediaOverlay')?.remove();
   document.getElementById('deenComboWebmOverlay')?.remove();
   document.getElementById('deenComboCanvasOverlay')?.remove();
   document.getElementById('deenStreakOverlay')?.classList?.add?.('closing');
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
   setTimeout(()=>{try{node.remove()}catch(_){}},190);
   return true;
 }

 function show(detail={}){
   if(window.__DEEN_COMBO_OWNER_V9102===true)return false;
   destroyLegacyCombo();

   const key=keyFor(detail);
   if(key && key===lastKey && active)return false;
   lastKey=key;

   clear(true);

   const quiz=document.getElementById('quizView');
   if(!quiz)return false;

   if(getComputedStyle(quiz).position==='static'){
     quiz.style.position='relative';
   }

   const overlay=document.createElement('div');
   overlay.id='deenSingleCompanionCombo';
   overlay.setAttribute('aria-hidden','true');

   const head=document.querySelector('#quizView .lesson-head');
   const headHeight=Math.max(0,Math.round(head?.getBoundingClientRect?.().height||70));
   overlay.style.top=headHeight+'px';

   const img=document.createElement('img');
   img.className='deen9101-companion';
   img.alt='';
   img.decoding='async';
   img.src=assetForSelected()+(assetForSelected().includes('?')?'&':'?')+'v='+BUILD;

   img.onerror=()=>{
     fallbacks++;
     const id=selectedCompanion();
     img.src='assets/companions/'+id+'/'+id+'_idle.png?v='+BUILD;
   };

   overlay.appendChild(img);
   quiz.appendChild(overlay);
   active=overlay;
   shows++;

   timer=setTimeout(()=>clear(false),1800);
   try{navigator.vibrate?.([18,24,18])}catch(_){}
   return true;
 }

 function maybe(detail={}){
   const combo=Math.max(0,Number(detail.combo)||0);
   if(detail.correct===true && combo===3){
     return show(detail);
   }
   if(detail.correct!==true){
     clear(true);
     lastKey='';
   }
   return false;
 }

 document.addEventListener('deen:question-graded',event=>{
   if(window.__DEEN_COMBO_TIERS_ACTIVE)return;
   maybe(event?.detail||{});
 });
 document.addEventListener('deen:question-advancing',()=>clear(true));
 document.addEventListener('deen:question-rendering',()=>clear(true));
 document.addEventListener('deen:lesson-result',()=>clear(true));
 document.addEventListener('deen:lesson-closed',()=>clear(true));
 document.addEventListener('deen:navigating',()=>clear(true));
 document.addEventListener('deen:question-rendered',destroyLegacyCombo);

 destroyLegacyCombo();

 window.DEEN_SINGLE_COMPANION_COMBO={
   version:VERSION,
   build:BUILD,
   show,
   clear,
   selected:selectedCompanion,
   snapshot:()=>({
     version:VERSION,
     build:BUILD,
     selected:selectedCompanion(),
     shows,
     fallbacks,
     active:!!active,
     lastKey
   })
 };
})();

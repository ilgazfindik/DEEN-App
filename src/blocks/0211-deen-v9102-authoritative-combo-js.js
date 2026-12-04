
(()=>{
 if(window.__deenV9102AuthoritativeCombo)return;
 window.__deenV9102AuthoritativeCombo=true;
 window.__DEEN_COMBO_OWNER_V9102=true;

 const VERSION='9.10.2-AUTHORITATIVE-COMBO';
 const BUILD='9102authoritativecombo1';
 const IDS=['lion','wolf','owl','turtle','eagle','cat'];

 let active=null;
 let timer=0;
 let lastKey='';
 let lastCombo=-1;
 let shows=0;
 let fallbacks=0;

 function selected(){
   let id='';
   try{id=String(window.DEEN_COMPANION_ASSETS?.selected?.()||'').toLowerCase()}catch(_){}
   if(!IDS.includes(id)){
     try{id=String(state?.profile?.companion||'').toLowerCase()}catch(_){}
   }
   return IDS.includes(id)?id:'owl';
 }

 function currentQuestionKey(q){
   let idx=0;
   try{idx=Number(session?.index)||0}catch(_){}
   return idx+'::'+String(q?.id||q?.question_id||q?.prompt||q?.question||q?.text||'');
 }

 function removeLegacy(){
   for(const id of [
     'deenStreakOverlay',
     'deenComboMediaOverlay',
     'deenComboWebmOverlay',
     'deenComboCanvasOverlay',
     'deenSingleCompanionCombo'
   ]){
     try{document.getElementById(id)?.remove()}catch(_){}
   }

   try{window.DEEN_COMBO_MEDIA?.clear?.(true)}catch(_){}
   try{window.DEEN_COMBO_WEBM?.clear?.(true)}catch(_){}
   try{window.DEEN_COMBO_CANVAS?.clear?.(true)}catch(_){}
   try{window.DEEN_SINGLE_COMPANION_COMBO?.clear?.(true)}catch(_){}
 }

 function asset(){
   let src='';
   try{src=String(window.DEEN_COMPANION_ASSETS?.asset?.('celebrate')||'')}catch(_){}
   if(src)return src;

   // The visible lesson companion is guaranteed to match the user's selection.
   try{
     src=String(document.querySelector('#lesson .deen-companion-runtime-img')?.src||'');
   }catch(_){}
   if(src)return src;

   const id=selected();
   return 'assets/companions/'+id+'/'+id+'_celebrate.png';
 }

 function preload(){
   try{
     const img=new Image();
     img.decoding='async';
     img.src=asset()+(asset().includes('?')?'&':'?')+'v='+BUILD;
   }catch(_){}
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
   setTimeout(()=>{try{node.remove()}catch(_){}},230);
   return true;
 }

 function show(q){
   removeLegacy();
   clear(true);

   const frame=document.querySelector('#lesson .question-frame');
   if(!frame)return false;

   const overlay=document.createElement('div');
   overlay.id='deenAuthoritativeCombo';
   overlay.setAttribute('aria-hidden','true');

   const img=document.createElement('img');
   img.className='deen9102-animal';
   img.alt='';
   img.decoding='async';

   const src=asset();
   img.src=src+(src.includes('?')?'&':'?')+'v='+BUILD;

   img.onerror=()=>{
     fallbacks++;
     const live=document.querySelector('#lesson .deen-companion-runtime-img');
     const liveSrc=String(live?.src||'');
     if(liveSrc && img.src!==liveSrc){
       img.src=liveSrc;
       return;
     }
     const id=selected();
     const idle='assets/companions/'+id+'/'+id+'_idle.png?v='+BUILD;
     if(!img.src.includes(id+'_idle.png'))img.src=idle;
   };

   overlay.appendChild(img);
   frame.appendChild(overlay);
   active=overlay;
   shows++;

   timer=setTimeout(()=>clear(false),1850);
   try{navigator.vibrate?.([18,24,18])}catch(_){}
   return true;
 }

 function authoritativeOnGrade(correct,officialCombo,q){
   if(window.__DEEN_COMBO_TIERS_ACTIVE)return false;
   if(typeof correct!=='boolean')return false;

   const combo=correct?Math.max(0,Number(officialCombo)||0):0;
   const key=currentQuestionKey(q);

   if(key===lastKey && combo===lastCombo)return false;
   lastKey=key;
   lastCombo=combo;

   if(!correct){
     clear(true);
     return true;
   }

   if(combo===3){
     setTimeout(()=>show(q),110);
   }
   return true;
 }

 function installOwner(){
   if(window.__DEEN_COMBO_TIERS_ACTIVE)return false;
   const api=window.DEEN_COMPANION_STREAK||window.DEEN_COMBO;
   if(!api)return false;

   api.onGrade=authoritativeOnGrade;
   api.celebrate=combo=>Number(combo)===3?show(null):false;
   api.selected=selected;
   api.version=VERSION;

   window.DEEN_COMPANION_STREAK=api;
   window.DEEN_COMBO=api;
   return true;
 }

 document.addEventListener('deen:question-rendered',()=>{
   removeLegacy();
   preload();
   installOwner();
 });
 document.addEventListener('deen:question-advancing',()=>clear(true));
 document.addEventListener('deen:question-rendering',()=>clear(true));
 document.addEventListener('deen:lesson-result',()=>clear(true));
 document.addEventListener('deen:lesson-closed',()=>clear(true));
 document.addEventListener('deen:navigating',()=>clear(true));

 removeLegacy();
 installOwner();
 preload();
 [0,80,250,800].forEach(ms=>setTimeout(installOwner,ms));

 window.DEEN_AUTHORITATIVE_COMBO={
   version:VERSION,
   build:BUILD,
   show,
   clear,
   install:installOwner,
   selected,
   snapshot:()=>({
     version:VERSION,
     build:BUILD,
     selected:selected(),
     shows,
     fallbacks,
     active:!!active,
     lastKey,
     lastCombo,
     owner:window.DEEN_COMPANION_STREAK?.onGrade===authoritativeOnGrade
   })
 };
})();

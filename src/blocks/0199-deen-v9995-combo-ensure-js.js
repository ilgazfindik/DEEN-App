
(()=>{
 if(window.__deenV9995ComboEnsure)return;
 window.__deenV9995ComboEnsure=true;

 const VERSION='9.9.95-COMBO-ENSURE';
 const BUILD='9995comboensure1';
 let directTriggers=0;
 let eventTriggers=0;
 let patched=false;
 let lastKey='';

 function currentKey(q){
   let idx=0;
   try{idx=Number(session?.index)||0}catch(_){}
   return idx+'::'+String(q?.id||q?.question_id||q?.question||q?.prompt||'');
 }

 function enhance(){
   const ov=document.getElementById('deenComboMediaOverlay');
   if(!ov||ov.dataset.deen9995Enhanced==='1')return false;
   ov.dataset.deen9995Enhanced='1';

   const ring=document.createElement('i');
   ring.className='deen9995-ring';
   ov.prepend(ring);

   for(let i=0;i<10;i++){
     const s=document.createElement('i');
     s.className='deen9995-spark s'+i;
     ov.appendChild(s);
   }
   return true;
 }

 function forceShow(key=''){
   if(window.__DEEN_COMBO_OWNER_V9102===true)return false;
   if(key&&key===lastKey&&document.getElementById('deenComboMediaOverlay'))return false;
   if(key)lastKey=key;

   const api=window.DEEN_COMBO_MEDIA;
   let shown=false;
   try{shown=api?.show?.(key)!==false}catch(_){shown=false}

   /*
     The user's uploaded files currently decode as blank single-frame PNGs.
     Force the selected companion celebration image immediately so milestone
     feedback is still visible. When valid combo GIF assets exist, v9994 can
     use them without changing this trigger contract.
   */
   const applyFallback=()=>{
     const ov=document.getElementById('deenComboMediaOverlay');
     if(!ov)return;
     const img=ov.querySelector('.deen9994-media');
     if(img){
       let src='';
       try{src=window.DEEN_COMPANION_ASSETS?.asset?.('celebrate')||''}catch(_){}
       if(!src){
         let id='owl';
         try{id=String(window.DEEN_COMPANION_ASSETS?.selected?.()||state?.profile?.companion||'owl').toLowerCase()}catch(_){}
         src='assets/companions/'+id+'/'+id+'_celebrate.png';
       }
       const sep=src.includes('?')?'&':'?';
       img.src=src+sep+'v='+encodeURIComponent(window.DEEN_BUILD_ID||BUILD);
     }
     enhance();
   };

   requestAnimationFrame(applyFallback);
   setTimeout(applyFallback,45);
   return shown;
 }

 function installDirectBridge(){
   if(window.__DEEN_COMBO_TIERS_ACTIVE)return false;
   const api=window.DEEN_COMPANION_STREAK||window.DEEN_COMBO;
   if(!api||typeof api.onGrade!=='function'||api.onGrade.__deen9995)return false;

   const original=api.onGrade.bind(api);
   const wrapped=function(correct,combo,q){
     if(window.__DEEN_COMBO_TIERS_ACTIVE)return false;
     const result=original(correct,combo,q);
     const n=Math.max(0,Number(combo)||0);
     if(correct===true&&n===3){
       directTriggers++;
       forceShow(currentKey(q));
     }
     if(correct!==true){
       try{window.DEEN_COMBO_MEDIA?.clear?.(true)}catch(_){}
       lastKey='';
     }
     return result;
   };
   wrapped.__deen9995=true;
   wrapped.__deen9995Original=original;
   api.onGrade=wrapped;
   window.DEEN_COMPANION_STREAK=api;
   window.DEEN_COMBO=api;
   patched=true;
   return true;
 }

 document.addEventListener('deen:question-graded',event=>{
   if(window.__DEEN_COMBO_TIERS_ACTIVE)return;
   const d=event?.detail||{};
   const combo=Math.max(0,Number(d.combo)||0);
   if(d.correct===true&&combo===3){
     eventTriggers++;
     forceShow(String(d.key||currentKey(d.question)));
   }
 });

 document.addEventListener('deen:question-rendered',()=>installDirectBridge());
 document.addEventListener('deen:lesson-started',()=>installDirectBridge());

 installDirectBridge();
 [0,80,300,900].forEach(ms=>setTimeout(installDirectBridge,ms));

 window.DEEN_COMBO_ENSURE={
   version:VERSION,
   build:BUILD,
   forceShow,
   install:installDirectBridge,
   snapshot:()=>({
     version:VERSION,
     build:BUILD,
     patched,
     directTriggers,
     eventTriggers,
     active:!!document.getElementById('deenComboMediaOverlay'),
     lastKey
   })
 };
})();

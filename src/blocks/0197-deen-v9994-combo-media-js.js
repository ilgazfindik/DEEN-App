
(()=>{
 if(window.__deenV9994ComboMedia)return;
 window.__deenV9994ComboMedia=true;

 const VERSION='9.9.94-COMBO-MEDIA';
 const BUILD='9994combogif1';

 // Drop the user's real animated files at these paths when available.
 // Until then, onerror falls back to the selected companion celebrate asset.
 const MEDIA=[
   'assets/combo/combo-gif-1.gif?v=9994combogif1',
   'assets/combo/combo-gif-2.gif?v=9994combogif1'
 ];

 let active=null;
 let closeTimer=0;
 let lastPick=-1;
 let lastKey='';
 let shows=0;
 let fallbackLoads=0;

 function selected(){
   try{return String(window.DEEN_COMPANION_ASSETS?.selected?.()||state?.profile?.companion||'owl').toLowerCase()}
   catch(_){return 'owl'}
 }

 function fallbackSrc(){
   const id=selected();
   try{
     const src=window.DEEN_COMPANION_ASSETS?.asset?.('celebrate');
     if(src)return src+(src.includes('?')?'&':'?')+'v='+encodeURIComponent(window.DEEN_BUILD_ID||BUILD);
   }catch(_){}
   return 'assets/companions/'+id+'/'+id+'_celebrate.png?v='+BUILD;
 }

 function pick(){
   if(MEDIA.length<2)return 0;
   let n=Math.floor(Math.random()*MEDIA.length);
   if(n===lastPick)n=(n+1)%MEDIA.length;
   lastPick=n;
   return n;
 }

 function clear(immediate=false){
   clearTimeout(closeTimer);
   closeTimer=0;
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

 function show(key=''){
   if(window.__DEEN_COMBO_OWNER_V9102===true)return false;
   if(key&&key===lastKey)return false;
   if(key)lastKey=key;

   clear(true);
   const idx=pick();

   const ov=document.createElement('div');
   ov.id='deenComboMediaOverlay';
   ov.className=idx===1?'variant-b':'variant-a';
   ov.setAttribute('aria-hidden','true');

   const img=document.createElement('img');
   img.className='deen9994-media';
   img.alt='';
   img.decoding='async';
   img.src=MEDIA[idx];

   let fallbackUsed=false;
   img.onerror=()=>{
     if(fallbackUsed)return;
     fallbackUsed=true;
     fallbackLoads++;
     img.src=fallbackSrc();
   };

   const badge=document.createElement('div');
   badge.className='deen9994-badge';
   badge.textContent='3 SERİ ✦';

   ov.append(img,badge);
   document.body.appendChild(ov);
   active=ov;
   shows++;

   try{navigator.vibrate?.([15,24,15])}catch(_){}
   closeTimer=setTimeout(()=>clear(false),1450);
   return true;
 }

 document.addEventListener('deen:question-graded',event=>{
   if(window.__DEEN_COMBO_TIERS_ACTIVE)return;
   const d=event?.detail||{};
   const combo=Math.max(0,Number(d.combo)||0);
   if(d.correct===true&&combo===3){
     setTimeout(()=>show(String(d.key||'')),155);
   }
   if(d.correct!==true)clear(true);
 });

 document.addEventListener('deen:question-advancing',()=>clear(true));
 document.addEventListener('deen:question-rendering',()=>clear(true));
 document.addEventListener('deen:lesson-result',()=>clear(true));
 document.addEventListener('deen:lesson-closed',()=>clear(true));
 document.addEventListener('deen:navigating',()=>clear(true));

 window.DEEN_COMBO_MEDIA={
   version:VERSION,
   build:BUILD,
   media:[...MEDIA],
   show,
   clear,
   snapshot:()=>({
     version:VERSION,
     build:BUILD,
     shows,
     fallbackLoads,
     active:!!active,
     lastPick,
     lastKey
   })
 };
})();

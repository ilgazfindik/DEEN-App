
(()=>{
 if(window.__deenV9996ComboWebm)return;
 window.__deenV9996ComboWebm=true;

 const VERSION='9.9.96-COMBO-WEBM';
 const BUILD='9996combowebm1';
 const MEDIA=[
   'assets/combo/combo-1.webm?v='+BUILD,
   'assets/combo/combo-2.webm?v='+BUILD
 ];

 let active=null;
 let timer=0;
 let lastPick=-1;
 let lastKey='';
 let shows=0;
 let videoErrors=0;
 let directTriggers=0;
 let eventTriggers=0;

 function keyFor(detail,q){
   if(detail?.key)return String(detail.key);
   let idx=0;
   try{idx=Number(detail?.index ?? session?.index ?? 0)||0}catch(_){}
   return idx+'::'+String(q?.id||q?.question_id||q?.question||q?.prompt||'');
 }

 function pick(){
   if(MEDIA.length<2)return 0;
   let n=Math.floor(Math.random()*MEDIA.length);
   if(n===lastPick)n=(n+1)%MEDIA.length;
   lastPick=n;
   return n;
 }

 function fallback(video){
   videoErrors++;
   const wrap=video?.parentElement;
   if(!wrap)return;
   let src='';
   try{src=window.DEEN_COMPANION_ASSETS?.asset?.('celebrate')||''}catch(_){}
   if(!src)return;
   const img=document.createElement('img');
   img.className='deen9996-video';
   img.alt='';
   img.src=src+(src.includes('?')?'&':'?')+'v='+BUILD;
   video.replaceWith(img);
 }

 function clear(immediate=false){
   clearTimeout(timer);
   timer=0;
   const node=active;
   active=null;
   if(!node)return false;
   try{
     const v=node.querySelector('video');
     if(v){v.pause();v.removeAttribute('src');v.load()}
   }catch(_){}
   if(immediate){try{node.remove()}catch(_){};return true}
   node.classList.add('closing');
   setTimeout(()=>{try{node.remove()}catch(_){}},190);
   return true;
 }

 function disableLegacy(){
   try{
     if(window.DEEN_COMBO_MEDIA && !window.DEEN_COMBO_MEDIA.__deen9996Disabled){
       window.DEEN_COMBO_MEDIA.__deen9996Disabled=true;
       window.DEEN_COMBO_MEDIA.__deen9996OriginalShow=window.DEEN_COMBO_MEDIA.show;
       window.DEEN_COMBO_MEDIA.show=()=>false;
       window.DEEN_COMBO_MEDIA.clear?.(true);
     }
   }catch(_){}
   document.getElementById('deenComboMediaOverlay')?.remove();
 }

 function show(detail={}){
   if(window.__DEEN_COMBO_OWNER_V9102===true)return false;
   if(window.__DEEN_COMBO_CANVAS_ACTIVE===true)return false;
   disableLegacy();
   const q=detail?.question||null;
   const key=keyFor(detail,q);
   if(key&&key===lastKey&&active)return false;
   lastKey=key;

   clear(true);

   const ov=document.createElement('div');
   ov.id='deenComboWebmOverlay';
   ov.setAttribute('aria-hidden','true');

   const wrap=document.createElement('div');
   wrap.className='deen9996-wrap';

   const video=document.createElement('video');
   video.className='deen9996-video';
   video.autoplay=true;
   video.muted=true;
   video.loop=false;
   video.playsInline=true;
   video.preload='auto';
   video.src=MEDIA[pick()];
   video.onerror=()=>fallback(video);

   const badge=document.createElement('div');
   badge.className='deen9996-badge';
   badge.textContent='3 SERİ ✦';

   wrap.append(video,badge);
   ov.appendChild(wrap);
   document.body.appendChild(ov);
   active=ov;
   shows++;

   const play=()=>{try{video.play()?.catch?.(()=>{})}catch(_){}};
   play();
   video.addEventListener('loadedmetadata',play,{once:true});
   video.addEventListener('ended',()=>clear(false),{once:true});

   timer=setTimeout(()=>clear(false),5200);
   try{navigator.vibrate?.([18,26,18])}catch(_){}
   return true;
 }

 function maybe(detail={}){
   const combo=Math.max(0,Number(detail.combo)||0);
   if(detail.correct===true&&combo===3)return show(detail);
   if(detail.correct!==true){
     clear(true);
     lastKey='';
   }
   return false;
 }

 function installDirect(){
   if(window.__DEEN_COMBO_TIERS_ACTIVE)return false;
   const api=window.DEEN_COMPANION_STREAK||window.DEEN_COMBO;
   if(!api||typeof api.onGrade!=='function'||api.onGrade.__deen9996)return false;
   const original=api.onGrade.bind(api);
   const wrapped=function(correct,combo,q){
     if(window.__DEEN_COMBO_TIERS_ACTIVE)return false;
     const out=original(correct,combo,q);
     if(correct===true&&Math.max(0,Number(combo)||0)===3){
       directTriggers++;
       show({correct:true,combo,question:q,key:keyFor({},q)});
     }else if(correct!==true){
       clear(true);
       lastKey='';
     }
     return out;
   };
   wrapped.__deen9996=true;
   wrapped.__deen9996Original=original;
   api.onGrade=wrapped;
   window.DEEN_COMPANION_STREAK=api;
   window.DEEN_COMBO=api;
   return true;
 }

 document.addEventListener('deen:question-graded',event=>{
   if(window.__DEEN_COMBO_TIERS_ACTIVE)return;
   const d=event?.detail||{};
   if(d.correct===true&&Math.max(0,Number(d.combo)||0)===3)eventTriggers++;
   maybe(d);
 });
 document.addEventListener('deen:question-advancing',()=>clear(true));
 document.addEventListener('deen:question-rendering',()=>clear(true));
 document.addEventListener('deen:lesson-result',()=>clear(true));
 document.addEventListener('deen:lesson-closed',()=>clear(true));
 document.addEventListener('deen:navigating',()=>clear(true));
 document.addEventListener('deen:question-rendered',()=>{disableLegacy();installDirect()});
 document.addEventListener('deen:lesson-started',()=>{disableLegacy();installDirect()});

 disableLegacy();
 installDirect();
 [0,100,350,900].forEach(ms=>setTimeout(()=>{disableLegacy();installDirect()},ms));

 window.DEEN_COMBO_WEBM={
   version:VERSION,
   build:BUILD,
   media:[...MEDIA],
   show,
   clear,
   snapshot:()=>({
     version:VERSION,build:BUILD,shows,videoErrors,directTriggers,eventTriggers,
     active:!!active,lastPick,lastKey
   })
 };
})();

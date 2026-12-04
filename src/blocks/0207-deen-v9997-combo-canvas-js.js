
(()=>{
 if(window.__deenV9997ComboCanvas)return;
 window.__deenV9997ComboCanvas=true;
 window.__DEEN_COMBO_CANVAS_ACTIVE=true;

 const VERSION='9.10.5-SINGLE-COMPANION-LEGACY';
 const BUILD='9105lionassetfix1';
 const RENDER_MIN_WIDTH=480;
 const RENDER_MAX_WIDTH=640;

 const MEDIA_BY_COMPANION={
   lion:[
     'assets/combo/combo-1.webm?v='+BUILD,
     'assets/combo/combo-2.webm?v='+BUILD
   ]
 };

 let active=null;
 let timer=0;
 let frameHandle=0;
 let lastPick=-1;
 let lastKey='';
 let shows=0;
 let keyedFrames=0;
 let renderErrors=0;
 let eventTriggers=0;

 function selectedCompanion(){
   try{return String(window.DEEN_COMPANION_ASSETS?.selected?.()||state?.profile?.companion||'lion').toLowerCase()}
   catch(_){return 'lion'}
 }

 function mediaFor(id){
   return MEDIA_BY_COMPANION[id]||null;
 }

 function questionKey(detail={}){
   if(detail.key)return String(detail.key);
   const q=detail.question||null;
   let idx=0;
   try{idx=Number(detail.index ?? session?.index ?? 0)||0}catch(_){}
   return idx+'::'+String(q?.id||q?.question_id||q?.question||q?.prompt||'');
 }

 function pick(list){
   if(!list?.length)return null;
   if(list.length===1)return list[0];
   let n=Math.floor(Math.random()*list.length);
   if(n===lastPick)n=(n+1)%list.length;
   lastPick=n;
   return list[n];
 }

 function stopFrameLoop(video){
   if(!frameHandle)return;
   try{
     if(typeof video?.cancelVideoFrameCallback==='function')video.cancelVideoFrameCallback(frameHandle);
     else cancelAnimationFrame(frameHandle);
   }catch(_){}
   frameHandle=0;
 }

 function clear(immediate=false){
   clearTimeout(timer);
   timer=0;
   const node=active;
   active=null;
   if(!node)return false;

   const video=node.querySelector('video');
   stopFrameLoop(video);
   try{
     if(video){
       video.pause();
       video.removeAttribute('src');
       video.load();
     }
   }catch(_){}

   if(immediate){
     try{node.remove()}catch(_){}
     return true;
   }
   node.classList.add('closing');
   setTimeout(()=>{try{node.remove()}catch(_){}},190);
   return true;
 }

 function disableOldOverlays(){
   document.getElementById('deenComboMediaOverlay')?.remove();
   document.getElementById('deenComboWebmOverlay')?.remove();

   try{
     if(window.DEEN_COMBO_MEDIA){
       window.DEEN_COMBO_MEDIA.show=()=>false;
       window.DEEN_COMBO_MEDIA.clear?.(true);
     }
   }catch(_){}
   try{
     if(window.DEEN_COMBO_WEBM){
       window.DEEN_COMBO_WEBM.show=()=>false;
       window.DEEN_COMBO_WEBM.clear?.(true);
     }
   }catch(_){}
 }

 function fallbackCelebrate(stage){
   let src='';
   try{src=window.DEEN_COMPANION_ASSETS?.asset?.('celebrate')||''}catch(_){}
   if(!src)return false;
   const img=document.createElement('img');
   img.className='deen9997-canvas';
   img.alt='';
   img.src=src+(src.includes('?')?'&':'?')+'v='+BUILD;
   stage.replaceChildren(img);
   requestAnimationFrame(()=>stage.classList.add('deen9998-ready'));
   return true;
 }

 function keyBlackPixels(ctx,w,h){
   const frame=ctx.getImageData(0,0,w,h);
   const d=frame.data;

   for(let i=0;i<d.length;i+=4){
     const a=d[i+3];
     if(a===0)continue;

     const r=d[i],g=d[i+1],b=d[i+2];
     const max=Math.max(r,g,b);
     const min=Math.min(r,g,b);
     const spread=max-min;

     // Pure/near-black matte -> transparent.
     if(max<=18){
       d[i+3]=0;
       continue;
     }

     // Feather neutral dark antialiasing so no black rectangle/halo remains.
     if(max<56 && spread<13){
       const t=Math.max(0,Math.min(1,(max-18)/38));
       d[i+3]=Math.round(a*t*t);
     }
   }

   ctx.putImageData(frame,0,0);
   keyedFrames++;
 }

 function renderLoop(video,canvas,ctx,stage){
   let firstFrame=false;
   stage.dataset.deenCanvasFrame='0';
   const render=()=>{
     if(!active||!video.isConnected||video.ended)return;

     try{
       if(video.readyState>=2 && video.videoWidth>0 && video.videoHeight>0){
         const dpr=Math.max(1,Math.min(3,Number(window.devicePixelRatio)||1));
         const cssWidth=Math.max(1,Math.round(stage.getBoundingClientRect().width||300));
         const w=Math.max(RENDER_MIN_WIDTH,Math.min(RENDER_MAX_WIDTH,Math.round(cssWidth*dpr)));
         const h=Math.max(1,Math.round(w*(video.videoHeight/video.videoWidth)));
         if(canvas.width!==w||canvas.height!==h){
           canvas.width=w;
           canvas.height=h;
           ctx.imageSmoothingEnabled=true;
           try{ctx.imageSmoothingQuality='high'}catch(_){}
         }
         ctx.clearRect(0,0,w,h);
         ctx.drawImage(video,0,0,w,h);
         keyBlackPixels(ctx,w,h);
         if(!firstFrame){
           firstFrame=true;
           stage.dataset.deenCanvasFrame='1';
           requestAnimationFrame(()=>stage.classList.add('deen9998-ready'));
         }
       }
     }catch(err){
       renderErrors++;
       try{console.warn('DEEN combo canvas render failed',err)}catch(_){}
     }

     if(typeof video.requestVideoFrameCallback==='function'){
       frameHandle=video.requestVideoFrameCallback(render);
     }else{
       frameHandle=requestAnimationFrame(render);
     }
   };

   if(typeof video.requestVideoFrameCallback==='function'){
     frameHandle=video.requestVideoFrameCallback(render);
   }else{
     frameHandle=requestAnimationFrame(render);
   }
 }

 function show(detail={}){
   if(window.__DEEN_COMBO_OWNER_V9102===true)return false;
   if(window.__DEEN_SINGLE_COMPANION_COMBO_ACTIVE===true)return false;
   disableOldOverlays();

   const companion=selectedCompanion();
   const media=mediaFor(companion);
   const key=questionKey(detail);

   if(key&&key===lastKey&&active)return false;
   lastKey=key;

   clear(true);

   const quiz=document.getElementById('quizView');
   if(!quiz)return false;

   const ov=document.createElement('div');
   ov.id='deenComboCanvasOverlay';
   ov.setAttribute('aria-hidden','true');

   const head=document.querySelector('#quizView .lesson-head');
   ov.style.top=Math.max(0,Math.round(head?.getBoundingClientRect?.().height||70))+'px';

   const stage=document.createElement('div');
   stage.className='deen9997-stage';

   // Only lion videos exist for now. Other companions keep a safe static fallback
   // until their own combo media are added.
   if(!media?.length){
     ov.appendChild(stage);
     quiz.appendChild(ov);
     active=ov;
     shows++;
     fallbackCelebrate(stage);
     timer=setTimeout(()=>clear(false),1500);
     return true;
   }

   const canvas=document.createElement('canvas');
   canvas.className='deen9997-canvas';
   canvas.setAttribute('aria-hidden','true');

   const video=document.createElement('video');
   video.className='deen9997-video-source';
   video.muted=true;
   video.defaultMuted=true;
   video.autoplay=false;
   video.loop=false;
   video.playsInline=true;
   video.preload='auto';
   video.setAttribute('playsinline','');
   video.src=pick(media);

   stage.append(canvas,video);
   ov.appendChild(stage);
   quiz.appendChild(ov);
   active=ov;
   shows++;

   const ctx=canvas.getContext('2d',{alpha:true,willReadFrequently:true});
   if(!ctx){
     renderErrors++;
     fallbackCelebrate(stage);
     timer=setTimeout(()=>clear(false),1500);
     return true;
   }

   let watchdog=0;
   const failToFallback=()=>{
     if(!active||stage.dataset.deenCanvasFrame==='1')return;
     renderErrors++;
     stopFrameLoop(video);
     try{video.pause()}catch(_){}
     fallbackCelebrate(stage);
     clearTimeout(watchdog);
     watchdog=0;
     timer=setTimeout(()=>clear(false),1650);
   };

   const start=()=>{
     try{
       video.currentTime=0;
       watchdog=setTimeout(failToFallback,320);
       const p=video.play();
       p?.catch?.(failToFallback);
     }catch(_){
       failToFallback();
     }
   };

   video.addEventListener('playing',()=>{
     renderLoop(video,canvas,ctx,stage);
   },{once:true});

   video.addEventListener('ended',()=>{
     clearTimeout(watchdog);
     clear(false);
   },{once:true});
   video.addEventListener('error',failToFallback,{once:true});

   if(video.readyState>=1)start();
   else video.addEventListener('loadedmetadata',start,{once:true});

   timer=setTimeout(()=>clear(false),5200);
   try{navigator.vibrate?.([18,26,18])}catch(_){}
   return true;
 }

 function maybe(detail={}){
   const combo=Math.max(0,Number(detail.combo)||0);
   if(detail.correct===true&&combo===3){
     eventTriggers++;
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
 document.addEventListener('deen:question-rendered',disableOldOverlays);

 disableOldOverlays();

 window.DEEN_COMBO_CANVAS={
   version:VERSION,
   build:BUILD,
   motion:'bottom-up',
   renderRange:[RENDER_MIN_WIDTH,RENDER_MAX_WIDTH],
   show,
   clear,
   mediaByCompanion:JSON.parse(JSON.stringify(MEDIA_BY_COMPANION)),
   snapshot:()=>({
     version:VERSION,
     build:BUILD,
     selected:selectedCompanion(),
     shows,
     keyedFrames,
     renderErrors,
     eventTriggers,
     active:!!active,
     lastPick,
     lastKey
   })
 };
})();


(()=>{
 if(window.__deenV9936CompanionRuntime)return;
 window.__deenV9936CompanionRuntime=true;
 window.__DEEN_COMPANION_ASSET_MODE=true;

 const VERSION='9.9.58-COMPANION-ASSET-CACHE';
 const IDS=['lion','wolf','owl','turtle','eagle','cat'];
 const STATES=['lesson_idle','correct','try_again','celebrate','avatar'];
 const DEFAULT='owl';
 const availability=new Map();
 const pending=new Map();
 let renderToken=0;

 const ASSETS={};
 IDS.forEach(id=>{
   ASSETS[id]={
     lesson_idle:'assets/companions/'+id+'/'+id+'_lesson_idle.png',
     correct:'assets/companions/'+id+'/'+id+'_correct.png',
     try_again:'assets/companions/'+id+'/'+id+'_try_again.png',
     celebrate:'assets/companions/'+id+'/'+id+'_celebrate.png',
     avatar:'assets/companions/'+id+'/'+id+'_avatar.png'
   };
 });

 function selectedId(){
   const id=String(state?.profile?.companion||DEFAULT).toLowerCase();
   return IDS.includes(id)?id:DEFAULT;
 }

 function path(id,mood){
   const safeId=IDS.includes(id)?id:DEFAULT;
   const safeMood=STATES.includes(mood)?mood:'lesson_idle';
   return ASSETS[safeId]?.[safeMood]||ASSETS[safeId]?.lesson_idle||ASSETS[DEFAULT].lesson_idle;
 }

 function assetVersion(){
   return String(window.__DEEN_DEPLOY_ID__||window.DEEN_BUILD_ID||'9958assetcache1');
 }

 function versioned(src){
   const sep=src.includes('?')?'&':'?';
   return src+sep+'v='+encodeURIComponent(assetVersion());
 }

 function dispatchRendered(id,mood){
   try{document.dispatchEvent(new CustomEvent('deen:companion-rendered',{detail:{animal:id,mood}}))}catch(_){}
 }

 function probe(src){
   const url=versioned(src);
   if(availability.has(url))return Promise.resolve(availability.get(url));
   if(pending.has(url))return pending.get(url);
   const p=new Promise(resolve=>{
     const img=new Image();
     let settled=false;
     const done=ok=>{
       if(settled)return;
       settled=true;
       availability.set(url,ok);
       pending.delete(url);
       resolve(ok);
     };
     img.onload=()=>done(true);
     img.onerror=()=>done(false);
     img.src=url;
     if(img.complete&&img.naturalWidth>0)done(true);
     setTimeout(()=>done(false),3500);
   });
   pending.set(url,p);
   return p;
 }

 function fallbackLesson(){
   try{window.DEEN_SAFE_CENTER?.apply?.()}catch(_){}
   try{window.DEEN_MASCOT_STABILITY?.apply?.()}catch(_){}
 }

 function markLayout(avatar,id){
   const row=avatar?.closest?.('.deen-character-question-row');
   if(!row)return;
   row.classList.add('deen-companion-runtime-row');
   row.dataset.companionAnimal=id;
 }

 async function renderLesson(mood='lesson_idle'){
   if(mood==='lesson_idle'&&Number(window.__DEEN_COMPANION_REACTION_LOCK||0)>Date.now())return false;
   const q=session?.questions?.[session?.index];
   const f=document.querySelector('#lesson .question-frame');
   if(!f||!q)return false;

   let avatar=f.querySelector('.deen-character-question-avatar');
   if(!avatar)return false;

   const id=selectedId();
   let resolvedMood=STATES.includes(mood)?mood:'lesson_idle';
   let src=path(id,resolvedMood);

   const existing=avatar.querySelector('.deen-companion-runtime-img');
   if(
     avatar.classList.contains('deen-companion-runtime-ready')&&
     avatar.dataset.animal===id&&
     avatar.dataset.deenCompanionMood===resolvedMood&&
     existing?.dataset?.companion===id&&
     existing?.dataset?.mood===resolvedMood
   ){
     markLayout(avatar,id);
     dispatchRendered(id,resolvedMood);
     return true;
   }

   const token=++renderToken;
   avatar.dataset.deenCompanionMood=resolvedMood;
   avatar.dataset.animal=id;

   let ok=await probe(src);
   if(token!==renderToken)return false;

   const liveFrame=document.querySelector('#lesson .question-frame');
   avatar=liveFrame?.querySelector('.deen-character-question-avatar');
   if(!avatar||!avatar.isConnected)return false;
   avatar.dataset.deenCompanionMood=resolvedMood;
   avatar.dataset.animal=id;
   markLayout(avatar,id);

   if(!ok&&resolvedMood!=='lesson_idle'){
     resolvedMood='lesson_idle';
     src=path(id,resolvedMood);
     ok=await probe(src);
     if(token!==renderToken)return false;
     const liveFrame2=document.querySelector('#lesson .question-frame');
     avatar=liveFrame2?.querySelector('.deen-character-question-avatar');
     if(!avatar||!avatar.isConnected)return false;
     avatar.dataset.deenCompanionMood=resolvedMood;
     avatar.dataset.animal=id;
     markLayout(avatar,id);
   }

   if(!ok){
     avatar.classList.remove('deen-companion-runtime-ready');
     fallbackLesson();
     return false;
   }

   const img=new Image();
   img.className='deen-companion-runtime-img';
   img.alt='';
   img.setAttribute('aria-hidden','true');
   img.dataset.companion=id;
   img.dataset.mood=resolvedMood;
   img.src=versioned(src);

   avatar.classList.add('deen-companion-runtime-ready');
   avatar.replaceChildren(img);
   dispatchRendered(id,resolvedMood);
   return true;
 }

 async function renderProfile(){
   const root=document.getElementById('profileScreenBody');
   if(!root)return false;
   const id=selectedId();
   const src=path(id,'avatar');
   const ok=await probe(src);
   if(!ok)return false;

   const candidates=[
     root.querySelector('.v997-companion-avatar'),
     root.querySelector('.v994-companion-avatar'),
     root.querySelector('.v5-profilehead .v5-avatar.large'),
     root.querySelector('.v742-profile-avatar'),
     root.querySelector('[data-profile-avatar]')
   ].filter(Boolean);

   if(!candidates.length)return false;
   const el=candidates[0];
   const current=el.querySelector('.deen-companion-profile-img');
   if(current?.dataset?.companion===id)return true;

   const img=new Image();
   img.className='deen-companion-profile-img';
   img.alt='';
   img.setAttribute('aria-hidden','true');
   img.dataset.companion=id;
   img.src=versioned(src);
   el.replaceChildren(img);
   return true;
 }

 function preload(){
   const id=selectedId();
   ['lesson_idle','correct','try_again','avatar','celebrate'].forEach(mood=>probe(path(id,mood)));
 }

 /*
   Question lifecycle is now owned by DEEN_RUNTIME_ARBITER. This runtime only
   reacts to those canonical events; it no longer wraps render/grade/result.
 */
 document.addEventListener('deen:question-rendered',event=>{
   const run=()=>renderLesson('lesson_idle');
   if(!window.DEEN_RUNTIME_SCHEDULE?.question?.('v9936-companion',event?.detail,run,{raf:true}))requestAnimationFrame(run);
 });
 document.addEventListener('deen:question-graded',e=>{
   const mood=e?.detail?.correct===true?'correct':'try_again';
   const run=()=>{
     const avatar=document.querySelector('#lesson .question-frame .deen-character-question-avatar');
     const img=avatar?.querySelector('.deen-companion-runtime-img');
     if(avatar&&img){
       // Keep the already-visible mascot asset mounted during feedback.
       // The reaction layer animates this image; swapping to a mood asset here
       // could briefly blank the companion when an alternate asset is missing.
       avatar.dataset.deenCompanionMood=mood;
       return true;
     }
     return renderLesson('lesson_idle');
   };
   if(!window.DEEN_RUNTIME_SCHEDULE?.question?.('v9936-companion',e?.detail,run,{raf:true}))requestAnimationFrame(run);
 });
 document.addEventListener('deen:lesson-result',()=>{
   requestAnimationFrame(()=>renderLesson('celebrate'));
 });

 document.addEventListener('deen:profile-rendered',()=>requestAnimationFrame(renderProfile));
 document.addEventListener('deen:ui-updated',()=>requestAnimationFrame(()=>{preload();renderProfile()}));

 if(window.DEEN_COMPANION&&typeof window.DEEN_COMPANION.select==='function'&&!window.DEEN_COMPANION.select.__deen9936){
   const baseSelect=window.DEEN_COMPANION.select;
   const wrapped=function(...args){
     const r=baseSelect.apply(this,args);
     requestAnimationFrame(()=>{preload();renderLesson('lesson_idle');renderProfile()});
     return r;
   };
   wrapped.__deen9936=true;
   window.DEEN_COMPANION.select=wrapped;
 }

 window.DEEN_COMPANION_ASSETS={
   version:VERSION,
   ids:[...IDS],
   states:[...STATES],
   assets:JSON.parse(JSON.stringify(ASSETS)),
   selected:selectedId,
   asset:(mood='lesson_idle')=>path(selectedId(),mood),
   preload,
   renderLesson,
   renderProfile,
   assetVersion,
   availability:()=>Object.fromEntries(availability.entries())
 };

 preload();
 requestAnimationFrame(()=>renderProfile());
})();

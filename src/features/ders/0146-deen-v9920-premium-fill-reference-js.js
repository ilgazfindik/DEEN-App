
(()=>{
 if(window.__deenV9920PremiumFill)return;window.__deenV9920PremiumFill=true;
 const VERSION='9.9.20-PREMIUM-FILL';

 const current=()=>session?.questions?.[session?.index]||null;
 const frame=()=>document.querySelector('#lesson .question-frame');

 function animalId(){
   const id=String(state?.profile?.companion||'owl').toLowerCase();
   return ['lion','wolf','owl','turtle','eagle','cat'].includes(id)?id:'owl';
 }

 function audioTrigger(){
   const panel=document.querySelector('#lesson .audio-panel');
   if(!panel)return null;
   const audio=panel.querySelector('audio');
   const play=panel.querySelector('button,.audio-play');
   return ()=>{
     if(audio){try{audio.currentTime=0;audio.play()}catch(e){};return}
     try{play?.click?.()}catch(e){}
   };
 }

 function decorate(){
   const q=current(),f=frame();
   if(!f)return;
   const isFill=String(q?.activity_type||'')==='fill_blank';
   f.classList.toggle('deen-premium-fill',isFill);
   /* v9.9.59: decorate runs again when the answer is graded; it must not rebuild the scene or wipe the character then */
   if(!isFill){f.querySelector('.v9920-lesson-scene')?.remove();return}

   if(!f.querySelector('.v9920-lesson-scene')){
     const scene=document.createElement('div');
     scene.className='v9920-lesson-scene v998-hero';
     scene.setAttribute('aria-hidden','true');
     f.prepend(scene);
   }

   const avatar=f.querySelector('.deen-character-question-avatar');
   if(avatar && !window.__DEEN_COMPANION_ASSET_MODE && !avatar.classList.contains('deen-companion-runtime-ready') && !avatar.querySelector('img,canvas')){
     avatar.classList.add('v998-companion-hero');
     avatar.dataset.animal=animalId();
     avatar.textContent='';
   }

   const bubble=f.querySelector('.deen-character-question-bubble');
   if(bubble&&!bubble.querySelector('.deen-character-question-audio')){
     const trigger=audioTrigger();
     if(trigger){
       const b=document.createElement('button');
       b.type='button';
       b.className='deen-character-question-audio';
       b.textContent='🔊';
       b.setAttribute('aria-label',window.DEEN_ARABIC_UI?.active?.()?'استمع إلى السؤال':'Soruyu dinle');
       b.title=window.DEEN_ARABIC_UI?.active?.()?'استمع إلى السؤال':'Soruyu dinle';
       b.onclick=e=>{e.preventDefault();e.stopPropagation();trigger()};
       bubble.appendChild(b);
     }
   }

   try{window.DEEN_MOBILE_LESSON?.fit?.()}catch(e){}
 }

 document.addEventListener('deen:question-rendered',event=>{
  if(!window.DEEN_RUNTIME_SCHEDULE?.question?.('v9920',event?.detail,decorate,{"raf":true,"delays":[80]}))decorate();
 });
 document.addEventListener('deen:question-graded',event=>{
  if(!window.DEEN_RUNTIME_SCHEDULE?.question?.('v9920',event?.detail,decorate,{"raf":false,"delays":[0]}))decorate();
 });

 window.DEEN_PREMIUM_FILL={
   version:VERSION,
   apply:decorate,
   snapshot:()=>({
     active:!!frame()?.classList.contains('deen-premium-fill'),
     animal:frame()?.querySelector('.deen-character-question-avatar')?.dataset?.animal||null,
     scene:!!frame()?.querySelector('.v9920-lesson-scene'),
     choices:frame()?.querySelectorAll('.fill-choice')?.length||0
   })
 };
 setTimeout(decorate,700);
})();

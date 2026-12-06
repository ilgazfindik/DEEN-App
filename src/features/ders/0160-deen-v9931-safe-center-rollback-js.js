
(()=>{
 if(window.__deenV9931ClassicCompanion)return;
 window.__deenV9931ClassicCompanion=true;

 const VERSION='9.9.31-SAFE-CENTER';
 const EMOJI={lion:'🦁',wolf:'🐺',owl:'🦉',turtle:'🐢',eagle:'🦅',cat:'🐈'};
 const frame=()=>document.querySelector('#lesson .question-frame');
 const qNow=()=>session?.questions?.[session?.index]||null;

 function restoreMascot(f){
   if(window.__DEEN_COMPANION_ASSET_MODE)return;
   const avatar=f.querySelector('.deen-character-question-avatar');
   if(!avatar)return;
   if(avatar.classList.contains('deen-companion-runtime-ready'))return;
   const id=String(state?.profile?.companion||avatar.dataset.animal||'owl').toLowerCase();
   const animal=EMOJI[id]?id:'owl';
   avatar.dataset.animal=animal;

   let mascot=avatar.querySelector('.v9926-mascot');
   if(!mascot){
     mascot=document.createElement('span');
     mascot.className='v9926-mascot';
     avatar.replaceChildren(mascot);
   }
   mascot.dataset.animal=animal;
   delete mascot.dataset.vectorAnimal;
   mascot.innerHTML='<span class="v9926-mascot-glyph" aria-hidden="true">'+EMOJI[animal]+'</span>';
 }

 function apply(){
   const f=frame(),q=qNow();
   if(!f||String(q?.activity_type||'')!=='fill_blank')return;
   f.classList.add('deen-premium-fill');

   restoreMascot(f);

   const row=f.querySelector('.deen-character-question-row');
   if(row){
     row.style.removeProperty('width');
     row.style.removeProperty('margin-left');
     row.style.removeProperty('margin-right');
   }

   const bank=f.querySelector('.v710-word-bank');
   if(bank){
     bank.style.removeProperty('width');
     bank.style.removeProperty('margin-left');
     bank.style.removeProperty('margin-right');
   }

   const cta=bank?.nextElementSibling;
   if(cta?.classList?.contains('template-action')){
     cta.style.removeProperty('width');
     cta.style.removeProperty('margin-left');
     cta.style.removeProperty('margin-right');
   }

   f.querySelectorAll('.v960-narration-bar,.v960-narration-note,.audio-panel,.v5-source,details.v5-source,.source,[class*="source-note"]').forEach(el=>el.remove());
   try{window.DEEN_MOBILE_LESSON?.fit?.()}catch(_){}
 }

 document.addEventListener('deen:question-rendered',event=>{
  if(!window.DEEN_RUNTIME_SCHEDULE?.question?.('v9931',event?.detail,apply,{"raf":true,"delays":[60,160,360,720]}))apply();
 });

 window.DEEN_SAFE_CENTER={
   version:VERSION,
   apply,
   snapshot:()=>({
     active:!!frame()?.classList.contains('deen-premium-fill'),
     mascot:frame()?.querySelector('.v9926-mascot-glyph')?.textContent||null,
     rowDisplay:getComputedStyle(frame()?.querySelector('.deen-character-question-row')||document.body).display
   })
 };
 setTimeout(apply,760);
})();

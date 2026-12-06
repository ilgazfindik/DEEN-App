
(()=>{
 if(window.__deenV9921FillDomHotfix)return;window.__deenV9921FillDomHotfix=true;
 const VERSION='9.9.21-FILL-DOM-HOTFIX';
 function clean(){
   const q=session?.questions?.[session?.index];
   const f=document.querySelector('#lesson .question-frame');
   if(!f||q?.activity_type!=='fill_blank')return;
   f.classList.add('deen-premium-fill');

   f.querySelectorAll('.v950-age-badge,.v710-type-pill,.audio-panel,#v624LessonEnergy,.v624-lesson-energy').forEach(el=>el.remove());

   const avatar=f.querySelector('.deen-character-question-avatar');
   if(avatar && !window.__DEEN_COMPANION_ASSET_MODE && !avatar.classList.contains('deen-companion-runtime-ready')){
     avatar.classList.add('v998-companion-hero');
     const id=String(state?.profile?.companion||avatar.dataset.animal||'owl').toLowerCase();
     avatar.dataset.animal=['lion','wolf','owl','turtle','eagle','cat'].includes(id)?id:'owl';
     avatar.textContent='';
   }

   const bank=f.querySelector('.v710-word-bank');
   if(bank){
     bank.querySelectorAll('.v710-word-chip').forEach(btn=>{
       btn.removeAttribute('style');
     });
   }

   try{window.DEEN_MOBILE_LESSON?.fit?.()}catch(e){}
 }
 document.addEventListener('deen:question-rendered',event=>{
  if(!window.DEEN_RUNTIME_SCHEDULE?.question?.('v9921',event?.detail,clean,{"raf":true,"delays":[40,120]}))clean();
 });
 document.addEventListener('deen:question-graded',event=>{
  if(!window.DEEN_RUNTIME_SCHEDULE?.question?.('v9921',event?.detail,clean,{"raf":false,"delays":[0]}))clean();
 });

 window.DEEN_FILL_DOM_HOTFIX={version:VERSION,apply:clean,snapshot:()=>({
   premium:!!document.querySelector('#lesson .question-frame.deen-premium-fill'),
   ageBadge:!!document.querySelector('#lesson .question-frame .v950-age-badge'),
   wordLabel:!!document.querySelector('#lesson .question-frame .v710-type-pill'),
   audioPanel:!!document.querySelector('#lesson .question-frame .audio-panel'),
   wordChoices:document.querySelectorAll('#lesson .question-frame .v710-word-chip').length
 })};
 setTimeout(clean,700);
})();

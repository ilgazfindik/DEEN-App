
(()=>{
 if(window.__deenV1038FillAuthoritative)return;
 window.__deenV1038FillAuthoritative=true;
 const VERSION='10.3.8-FILL-AUTHORITATIVE';

 function apply(){
   let q=null;
   try{q=session?.questions?.[session?.index]||null}catch(_){}
   const f=document.querySelector('#lesson .question-frame');
   if(!f||String(q?.activity_type||'')!=='fill_blank')return false;

   f.classList.add('deen-premium-fill','v1038-fill-authoritative');
   f.classList.remove('v9932-screen-centered','v9933-screen-centered','v9934-fixed-center','v9935-reference-balanced');
   f.style.removeProperty('--v9932-center-shift');
   f.style.removeProperty('--v9933-center-shift');

   const row=f.querySelector('.deen-character-question-row');
   const area=f.querySelector('#answerArea');
   [row,area].forEach(el=>{
     if(!el)return;
     el.style.removeProperty('transform');
     el.style.removeProperty('top');
     el.style.removeProperty('margin-top');
   });

   document.documentElement.dataset.deenFillLayout='v1038';
   try{window.DEEN_MOBILE_LESSON?.fit?.()}catch(_){}
   return true;
 }

 document.addEventListener('deen:question-rendered',()=>{
   [0,80,220,520,900].forEach(ms=>setTimeout(apply,ms));
 });
 document.addEventListener('deen:question-graded',()=>{
   [0,120,360].forEach(ms=>setTimeout(apply,ms));
 });
 document.addEventListener('deen:question-rendering',()=>setTimeout(apply,0));

 setTimeout(apply,900);

 window.DEEN_FILL_AUTHORITATIVE={
   version:VERSION,
   apply,
   snapshot:()=>({
     active:!!document.querySelector('#lesson .question-frame.v1038-fill-authoritative'),
     layout:document.documentElement.dataset.deenFillLayout||null,
     choices:document.querySelectorAll('#lesson .fill-choice').length,
     selected:document.querySelectorAll('#lesson .fill-choice.selected').length
   })
 };
})();

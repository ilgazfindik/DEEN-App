
(()=>{
 if(window.__deenV1013ReferenceMatching)return;window.__deenV1013ReferenceMatching=true;
 const VERSION='10.1.3-REFERENCE-MATCHING';
 let observer=null;

 function currentQuestion(){
   try{return session?.questions?.[session?.index]||null}catch(_){return null}
 }
 function isMatching(q=currentQuestion()){return q?.activity_type==='matching'}
 function frame(){return document.querySelector('#lesson .question-frame')}
 function syncProgress(f){
   if(!f)return;
   const left=[...f.querySelectorAll('.match-card.match-left')];
   const total=left.length;
   const done=left.filter(x=>x.classList.contains('matched')).length;
   const progress=f.querySelector('.matching-progress');
   if(!progress||!total)return;
   let meter=progress.querySelector('.v1013-match-meter');
   if(!meter){
     meter=document.createElement('div');
     meter.className='v1013-match-meter';
     meter.innerHTML='<i></i>';
     progress.appendChild(meter);
   }
   meter.querySelector('i')?.style.setProperty('width',Math.round(done/total*100)+'%');
 }
 function scenery(f){
   let s=f.querySelector(':scope > .v1013-match-scenery');
   if(s)return s;
   s=document.createElement('div');
   s.className='v1013-match-scenery';
   s.setAttribute('aria-hidden','true');
   s.innerHTML='<span class="v1013-moon-cut"></span>';
   f.prepend(s);
   return s;
 }
 function title(f){
   const h=f.querySelector('.v9916-task-title');
   if(h)h.innerHTML='Eşleşen <span class="v1013-mint">çiftleri</span> bul';
   let sub=f.querySelector('.v1013-match-subtitle');
   if(!sub){
     sub=document.createElement('div');
     sub.className='v1013-match-subtitle';
     sub.textContent='Doğru kavramları anlamlarıyla eşleştir.';
     h?.insertAdjacentElement('afterend',sub);
   }
 }
 function watch(f){
   try{observer?.disconnect?.()}catch(_){}
   const grid=f.querySelector('.match-grid');
   if(!grid||!('MutationObserver' in window))return;
   observer=new MutationObserver(()=>syncProgress(f));
   observer.observe(grid,{subtree:true,attributes:true,attributeFilter:['class']});
 }
 function clear(){
   try{observer?.disconnect?.()}catch(_){}
   observer=null;
   const f=frame();if(!f)return;
   f.classList.remove('v1013-match-ref');
   f.querySelector(':scope > .v1013-match-scenery')?.remove();
   f.querySelector('.v1013-match-subtitle')?.remove();
 }
 function apply(){
   const q=currentQuestion(),f=frame();
   if(!f)return false;
   if(f.classList.contains('v1017-match-screen')){
     clear();
     return false;
   }
   if(!isMatching(q)){clear();return false}
   f.classList.add('v1013-match-ref');
   scenery(f);title(f);syncProgress(f);watch(f);
   return true;
 }
 function schedule(){
   [0,90,180,320].forEach(ms=>setTimeout(()=>{try{apply()}catch(_){}},ms));
 }
 document.addEventListener('deen:question-rendering',()=>{try{clear()}catch(_){}});
 document.addEventListener('deen:question-rendered',schedule);
 document.addEventListener('deen:question-graded',schedule);
 window.DEEN_REFERENCE_MATCHING={
   version:VERSION,
   apply,
   check:()=>({
     version:VERSION,
     active:!!document.querySelector('#lesson .question-frame.v1013-match-ref'),
     title:document.querySelector('#lesson .v9916-task-title')?.textContent||'',
     cards:document.querySelectorAll('#lesson .v1013-match-ref .match-card').length,
     matched:document.querySelectorAll('#lesson .v1013-match-ref .match-left.matched').length,
     meter:!!document.querySelector('#lesson .v1013-match-ref .v1013-match-meter')
   })
 };
})();

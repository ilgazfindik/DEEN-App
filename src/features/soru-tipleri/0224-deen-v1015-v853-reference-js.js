
(()=>{
 if(window.__deenV1015V853Reference)return;window.__deenV1015V853Reference=true;
 let observer=null;

 function frame(){return document.querySelector('#lesson .question-frame.v1013-match-ref')}
 function sync(){
   const f=frame();if(!f)return false;
   const cards=[...f.querySelectorAll('.v853-match-card[data-side="left"]')];
   if(!cards.length)return false;
   const total=cards.length;
   const done=cards.filter(x=>x.classList.contains('matched')).length;
   const status=f.querySelector('.v853-match-status');
   if(status){
     const b=status.querySelector('b');
     if(b)b.textContent=done+' / '+total+' eşleşme';
     let fill=status.querySelector('.v1015-match-fill');
     if(!fill){
       fill=document.createElement('i');
       fill.className='v1015-match-fill';
       status.appendChild(fill);
     }
     fill.style.width=Math.round(done/total*100)+'%';
   }
   f.classList.toggle('v1014-three-pairs',total===3);
   f.classList.toggle('v1014-four-pairs',total===4);
   f.style.transform='';
   f.style.width='100%';
   f.style.maxWidth='none';
   document.getElementById('lesson')?.classList.remove('v9913-fitted');
   return true;
 }
 function watch(){
   try{observer?.disconnect?.()}catch(_){}
   const f=frame();if(!f)return;
   const wrap=f.querySelector('.v853-match-wrap');
   if(!wrap)return;
   observer=new MutationObserver(()=>queueMicrotask(sync));
   observer.observe(wrap,{subtree:true,attributes:true,childList:true,attributeFilter:['class']});
 }
 function apply(){const ok=sync();if(ok)watch();return ok}
 function schedule(){[0,60,150,280].forEach(ms=>setTimeout(()=>{try{apply()}catch(_){}},ms))}
 document.addEventListener('deen:question-rendered',schedule);
 document.addEventListener('deen:question-graded',schedule);
 window.DEEN_V853_REFERENCE_MATCHING={
   version:'10.1.5',
   apply,
   check:()=>({
     active:!!frame(),
     cards:document.querySelectorAll('#lesson .v1013-match-ref .v853-match-card').length,
     matched:document.querySelectorAll('#lesson .v1013-match-ref .v853-match-card[data-side="left"].matched').length,
     legacyScale:document.querySelector('#lesson .question-frame')?.style.transform||''
   })
 };
})();

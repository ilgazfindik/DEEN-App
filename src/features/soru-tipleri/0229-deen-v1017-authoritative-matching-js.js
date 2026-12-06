
(()=>{
 if(window.__deenV1017AuthoritativeMatching)return;
 window.__deenV1017AuthoritativeMatching=true;

 // v10.2.1: visual CSS remains here, but rendering has one owner: segment-09.
 const VERSION='10.2.1-CORE09-GUARD';

 function currentRenderer(){
   return typeof window.renderMatching==='function'?window.renderMatching:null;
 }

 function render(q,area){
   const fn=currentRenderer();
   return fn?fn(q,area):false;
 }

 function takeoverCurrent(){
   try{
     const q=session?.questions?.[session?.index]||null;
     if(!q||q.activity_type!=='matching'||!Array.isArray(q.pairs))return false;
     const area=document.getElementById('answerArea');
     if(!area)return false;
     if(area.querySelector('.v1017-shell'))return true;
     const ok=render(q,area);
     if(ok)document.documentElement.dataset.deenMatchingTakeover='core09';
     return !!ok;
   }catch(err){
     console.error('DEEN matching core guard',err);
     document.documentElement.dataset.deenMatchingTakeover='error';
     return false;
   }
 }

 window.DEEN_AUTHORITATIVE_MATCHING={
   version:VERSION,
   render,
   takeover:takeoverCurrent,
   check:()=>({
     version:VERSION,
     owner:'segment-09',
     active:!!document.querySelector('#lesson .question-frame.v1017-match-screen'),
     cards:document.querySelectorAll('#lesson .v1017-card').length,
     renderer:document.documentElement.dataset.deenMatchingRenderer||'core09-v1020',
     transform:document.querySelector('#lesson .question-frame')?.style.transform||'',
     fitted:document.getElementById('lesson')?.classList.contains('v9913-fitted')||false
   })
 };

 document.documentElement.dataset.deenMatchingOwner='segment-09';
})();

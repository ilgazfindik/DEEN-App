
(()=>{
 if(window.__deenV853Matching)return;
 window.__deenV853Matching=true;

 // v10.2.1: segment-09 is the only matching renderer owner.
 // This legacy package remains as a compatibility/diagnostic bridge only.
 const VERSION='10.2.1-CORE-BRIDGE',BUILD='9121corematch1';
 let bridgeCalls=0;

 function coreRender(q,area){
   bridgeCalls++;
   const fn=window.renderMatching;
   if(typeof fn!=='function')return false;
   return fn(q,area);
 }

 window.DEEN_MATCHING_MINIGAME={
   version:VERSION,
   build:BUILD,
   render:coreRender,
   check:()=>({
     version:VERSION,
     build:BUILD,
     ready:typeof window.renderMatching==='function',
     active:!!document.querySelector('.v1017-shell'),
     renderer:document.documentElement.dataset.deenMatchingRenderer||'core09-v1020',
     owner:'segment-09',
     bridgeCalls,
     eventDriven:true
   })
 };

 document.documentElement.dataset.deenMatching='ready';
 document.documentElement.dataset.deenMatchingOwner='segment-09';
})();


(()=>{
 window.__DEEN_WORLD_RETIRED_RUNTIME__=true;
 window.__DEEN_LEGACY_AVATAR_RETIRED__=true;
 if(window.__deenV995WorldRetired)return;window.__deenV995WorldRetired=true;
 const VERSION='9.9.65-LEGACY-WORLD-AVATAR-QUIESCED';
 let busy=false,observer=null;
 function fallback(){
  const learn=document.getElementById('learnScreen');
  if(learn&&!document.querySelector('.screen.active:not(#worldScreen)'))learn.classList.add('active');
  const nav=document.querySelector('.bottomnav [data-screen="learnScreen"]');
  if(nav&&!document.querySelector('.bottomnav .navbtn.active:not([data-screen="worldScreen"])'))nav.classList.add('active');
 }
 function retire(){
  if(busy)return;busy=true;
  try{
   window.__DEEN_WORLD_RETIRED_RUNTIME__=true;
   window.__DEEN_LEGACY_AVATAR_RETIRED__=true;
   try{window.DEEN_WORLD_PROGRESS_STABLE?.stop?.()}catch(e){}
   document.querySelectorAll(
    '#v760Overlay,#v812Wardrobe,#v820RoomOverlay,#v820ShopOverlay,#v821AreasOverlay,#v821MemoriesOverlay,'+
    '.v760-profile-cta,.v760-launch,.v760-launch-tab,.v741-avatar-tab'
   ).forEach(x=>x.remove());
   document.querySelectorAll('.bottomnav [data-screen="worldScreen"]').forEach(x=>x.remove());
   const world=document.getElementById('worldScreen');
   if(world?.classList.contains('active')){
    world.classList.remove('active');
    try{BASE_NAVIGATE?.('learnScreen')}catch(e){fallback()}
   }
   if(world){world.setAttribute('aria-hidden','true');world.setAttribute('inert','');}
   fallback();
  }finally{busy=false}
 }
 const BASE_NAVIGATE=typeof window.navigate==='function'?window.navigate.bind(window):null;
 if(BASE_NAVIGATE){
  window.navigate=function(id,...args){
   if(id==='worldScreen'){retire();return BASE_NAVIGATE('learnScreen',...args)}
   const r=BASE_NAVIGATE(id,...args);setTimeout(retire,0);return r;
  };
 }
 document.addEventListener('deen:ui-updated',()=>setTimeout(retire,120));
 document.addEventListener('click',e=>{
  const t=e.target?.closest?.('[data-screen="worldScreen"]');
  if(!t)return;e.preventDefault();e.stopImmediatePropagation();retire();
 },true);
 function watch(){
  const nav=document.querySelector('.bottomnav');if(!nav||observer)return;
  observer=new MutationObserver(()=>setTimeout(retire,0));
  observer.observe(nav,{childList:true,subtree:true});
 }
 window.DEEN_WORLD_RETIREMENT={version:VERSION,retire,snapshot:()=>({
  worldNavCount:document.querySelectorAll('.bottomnav [data-screen="worldScreen"]').length,
  bottomNavCount:document.querySelectorAll('.bottomnav .navbtn').length,
  worldVisible:!!document.getElementById('worldScreen')&&getComputedStyle(document.getElementById('worldScreen')).display!=='none',
  legacyRuntimeQuiesced:!!window.__DEEN_WORLD_RETIRED_RUNTIME__,
  legacyAvatarQuiesced:!!window.__DEEN_LEGACY_AVATAR_RETIRED__,
  legacyAvatarUiCount:document.querySelectorAll('#v760Overlay,#v812Wardrobe,.v760-profile-cta,.v741-avatar-tab').length
 })};
 retire();watch();
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',()=>{retire();watch()},{once:true});
 [100,350,800,1500,3000].forEach(ms=>setTimeout(()=>{retire();watch()},ms));
})();

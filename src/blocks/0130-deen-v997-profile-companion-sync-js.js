
(()=>{
 if(window.__deenV997ProfileCompanionSync)return;window.__deenV997ProfileCompanionSync=true;
 const VERSION='9.9.52-PROFILE-COMPANION-LOOP-FIX';
 let observer=null,busy=false;
 function companion(){
  try{
   const c=window.DEEN_COMPANION?.current?.();
   if(c?.emoji)return c;
  }catch(e){}
  const id=String(state?.profile?.companion||'');
  const all=window.DEEN_COMPANION?.animals||{};
  return all[id]?{id,...all[id]}:null;
 }
 function candidates(root){
  return [
   root.querySelector('.v5-profilehead .v5-avatar.large'),
   root.querySelector('.v5-profilehead .v742-profile-avatar'),
   root.querySelector('.v742-profile-avatar'),
   root.querySelector('[data-profile-avatar]'),
   root.querySelector('.v5-profilehead > span:first-child')
  ].filter(Boolean);
 }
 function configure(el,a){
  el.classList.add('v997-companion-avatar','v994-companion-avatar');
  el.title=a.name+' · '+a.trait;
  el.setAttribute('aria-label','Yol arkadaşın '+a.name+'. Değiştirmek için dokun.');
  el.onclick=e=>{e.preventDefault();e.stopPropagation();try{window.DEEN_COMPANION?.open?.('profile')}catch(_){}};
 }
 function ensureFallback(el,a){
  /*
    Once the real companion asset runtime owns this avatar, this legacy sync
    layer must NEVER replace its children. Previously it rewrote innerHTML on
    every observer callback, causing PNG -> emoji -> observer -> emoji loops.
  */
  if(window.__DEEN_COMPANION_ASSET_MODE)return false;
  const existing=el.querySelector(':scope > .v997-animal');
  if(existing && el.children.length===1 && existing.textContent===a.emoji)return false;
  const span=document.createElement('span');
  span.className='v997-animal';
  span.setAttribute('aria-hidden','true');
  span.textContent=a.emoji;
  el.replaceChildren(span);
  return true;
 }
 function apply(){
  if(busy)return false;busy=true;
  try{
   const a=companion(),root=document.getElementById('profileScreenBody');
   if(!a||!root)return false;

   // Removing a legacy CTA is idempotent; subsequent observer passes do nothing.
   root.querySelectorAll('.v760-profile-cta').forEach(x=>x.remove());

   const seen=new Set(),els=candidates(root).filter(el=>!seen.has(el)&&(seen.add(el),true));
   if(!els.length)return false;

   for(const el of els){
    configure(el,a);
    ensureFallback(el,a);
   }
   return true;
  }finally{busy=false}
 }
 let scheduleTimers=[];
 function schedule(){
  scheduleTimers.forEach(id=>clearTimeout(id));
  scheduleTimers=[0,80,220].map(ms=>setTimeout(()=>{try{apply()}catch(e){}},ms));
 }
 document.addEventListener('deen:profile-rendered',schedule);
 document.addEventListener('deen:ui-updated',schedule);
 document.addEventListener('click',e=>{
  const nav=e.target?.closest?.('.navbtn[data-screen="profileScreen"]');
  if(nav)schedule();
 },true);
 function watch(){
  const root=document.getElementById('profileScreenBody');
  if(!root||!('MutationObserver' in window))return;
  try{observer?.disconnect?.()}catch(_){}
  observer=new MutationObserver(mutations=>{
   if(busy)return;
   // Only react to actual child-tree changes. Attribute changes from configure()
   // are deliberately not observed, preventing self-triggered synchronization.
   if(!mutations.some(m=>m.type==='childList'&&(m.addedNodes.length||m.removedNodes.length)))return;
   queueMicrotask(()=>{try{apply()}catch(e){}});
  });
  observer.observe(root,{childList:true,subtree:true});
 }
 window.DEEN_PROFILE_COMPANION_SYNC={version:VERSION,apply,snapshot:()=>({
  companion:companion()?.id||null,
  assetMode:!!window.__DEEN_COMPANION_ASSET_MODE,
  profileImage:!!document.querySelector('#profileScreenBody .deen-companion-profile-img'),
  visibleEmoji:document.querySelector('#profileScreenBody .v997-animal')?.textContent||null,
  oldAvatarSvgCount:document.querySelectorAll('#profileScreenBody .v997-companion-avatar svg').length,
  legacyProfileCtaCount:document.querySelectorAll('#profileScreenBody .v760-profile-cta').length
 })};
 schedule();watch();
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',()=>{watch();schedule()},{once:true});
 setTimeout(()=>{watch();schedule()},700);
})();


(()=>{
  if(window.__deenV1035AdminPanelRetired)return;
  window.__deenV1035AdminPanelRetired=true;
  const cleanup=()=>{
    try{document.getElementById('deenAdminOverlay')?.remove()}catch(_){}
    try{document.getElementById('deenAdminTrigger')?.remove()}catch(_){}
  };
  cleanup();
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',cleanup,{once:true});
  setTimeout(cleanup,120);
  setTimeout(cleanup,900);
  window.DEEN_LEGACY_ADMIN={
    version:'10.3.5-retired',
    retired:true,
    reason:'Replaced by authoritative v10.9.13 admin control center.'
  };
})();

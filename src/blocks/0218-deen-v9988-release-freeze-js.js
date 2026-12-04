
(()=>{
 const VERSION='9.10.9',BUILD='9109wolfhd1';
 function snapshot(){
  const checks={
   production:document.documentElement.dataset.deenEnvironment==='production'||window.DEEN_RELEASE_VERSION==='9.10.9-PRODUCTION',
   arbiter:window.DEEN_RUNTIME_ARBITER?.version==='9.9.93-RUNTIME-ARBITER',
   regression:window.DEEN_RUNTIME_REGRESSION?.build===BUILD,
   adminRemoved:!window.DEEN_ADMIN_PANEL&&!document.getElementById('deenAdminTestPanel'),
   previewRemoved:!document.getElementById('previewToggle'),
   previewLocked:(()=>{try{return previewMode===false}catch(_){return true}})(),
   premiumSimulationDisabled:(()=>{try{return typeof togglePremium!=='function'||togglePremium.__deenProductionDisabled===true}catch(_){return true}})(),
   worldRetired:window.__DEEN_WORLD_RETIRED_RUNTIME__===true,
   nativeMutationObserver:!window.MutationObserver?.__deenV850
  };
  const failed=Object.entries(checks).filter(([,ok])=>ok!==true).map(([k])=>k);
  return{version:VERSION,build:BUILD,frozen:true,pass:failed.length===0,failed,checks};
 }
 window.DEEN_RELEASE_FREEZE={version:VERSION,build:BUILD,snapshot};
 setTimeout(()=>{const s=snapshot();document.documentElement.dataset.deenReleaseFreeze=s.pass?'pass':'fail';if(!s.pass)console.error('DEEN release freeze failed',s)},2700);
})();

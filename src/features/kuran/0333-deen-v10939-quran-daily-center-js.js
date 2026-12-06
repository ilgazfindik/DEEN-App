
(()=>{
if(window.__deenV10939QuranDailyCenter)return;
window.__deenV10939QuranDailyCenter=true;
function remove(){
  let count=0;
  document.querySelectorAll?.('.deen-qdc')?.forEach?.(node=>{node.remove();count++});
  return count;
}
function inject(){remove();return false}
function refresh(){remove();return false}
function html(){return ''}
window.DEEN_QURAN_DAILY_CENTER={inject,refresh,html,remove,audit:()=>({visible:false,count:document.querySelectorAll?.('.deen-qdc')?.length||0})};
remove();
document.addEventListener?.('deen:navigated',remove);
// No body observer: nothing creates .deen-qdc any more (0332 hides it too); remove() still runs on navigation.
document.documentElement.dataset.deenQuranDailyCenter='retired';
})();

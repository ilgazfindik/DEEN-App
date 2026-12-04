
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
if(typeof MutationObserver!=='undefined')new MutationObserver(()=>remove()).observe(document.body,{childList:true,subtree:true});
document.documentElement.dataset.deenQuranDailyCenter='retired';
})();

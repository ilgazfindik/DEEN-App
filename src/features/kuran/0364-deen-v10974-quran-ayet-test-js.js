
(()=>{
if(window.__deenV10974QuranAyetTest)return;
window.__deenV10974QuranAyetTest=true;
const IDS=['fatiha','ikhlas','falaq','nas','kafirun','nasr','masad','fil','quraysh','maun','sharh','tin','bayyina','zilzal','kawthar','asr'];
function journey(){return window.DEEN_QURAN_JOURNEY_V2}
function current(){
 try{const id=String(window.DEEN_QURAN?.ensureState?.()?.profile?.currentSurah||'');return IDS.includes(id)?id:'fatiha'}catch(_){return'fatiha'}
}
function open(){return journey()?.open?.(current())||false}
function start(id){
 const n=IDS.includes(id)?id:current(),j=journey();
 if(!j?.open?.(n))return false;
 return j.startQuiz?.('ayah')||false;
}
window.DEEN_QURAN_AYET_TEST={
 open,start,
 select:id=>journey()?.choose?.(id)||false,
 check:()=>journey()?.checkAnswer?.()||false,
 next:()=>journey()?.nextQuestion?.()||false,
 snapshot:()=>journey()?.quizSnapshot?.()||{phase:'surah_select'},
 available:id=>!!journey()?.stats?.(id)?.sourceReady,
 audit:()=>({build:'9295surahbytest1',mode:'surah_journey',surahs:IDS.length,duplicateTestScreen:false})
};
document.documentElement.dataset.deenQuranAyetTest='surah-journey';
})();

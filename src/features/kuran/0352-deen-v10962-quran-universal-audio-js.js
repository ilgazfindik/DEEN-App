
(()=>{
if(window.__deenV10960QuranUniversalAudio)return;
window.__deenV10960QuranUniversalAudio=true;

const BUILD='9268wordtimingready1';
const CONFIG={"fatiha":{"name":"Fâtiha","count":7,"root":".deen-qmulti-session","base":"./assets/quran/audio/fatiha/","files":["fatiha_1.mp3","fatiha_2.mp3","fatiha_3.mp3","fatiha_4.mp3","fatiha_5.mp3","fatiha_6.mp3","fatiha_7.mp3"],"leadMax":0.18,"leadFactor":0.075,"tailMax":0.14,"tailFactor":0.055,"id":"fatiha"},"ikhlas":{"name":"İhlâs","count":4,"root":".deen-ikhlas-session","base":"./assets/quran/audio/ikhlas/","files":["ihlas_1.mp3","ihlas_2.mp3","ihlas_3.mp3","ihlas_4.mp3"],"leadMax":0.16,"leadFactor":0.07,"tailMax":0.12,"tailFactor":0.05,"id":"ikhlas"},"falaq":{"name":"Felak","count":5,"root":".deen-qmulti-session","base":"./assets/quran/audio/falaq/","files":["felak_1.mp3","felak_2.mp3","felak_3.mp3","felak_4.mp3","felak_5.mp3"],"leadMax":0.16,"leadFactor":0.07,"tailMax":0.12,"tailFactor":0.05,"id":"falaq"},"nas":{"name":"Nâs","count":6,"root":".deen-qmulti-session","base":"./assets/quran/audio/nas/","files":["nas_1.mp3","nas_2.mp3","nas_3.mp3","nas_4.mp3","nas_5.mp3","nas_6.mp3"],"leadMax":0.16,"leadFactor":0.07,"tailMax":0.12,"tailFactor":0.05,"id":"nas"},"kawthar":{"name":"Kevser","count":3,"root":".deen-qmulti-session","base":"./assets/quran/audio/kawthar/","files":["kevser_1.mp3","kevser_2.mp3","kevser_3.mp3"],"leadMax":0.16,"leadFactor":0.07,"tailMax":0.12,"tailFactor":0.05,"id":"kawthar"},"asr":{"name":"Asr","count":3,"root":".deen-qmulti-session","base":"./assets/quran/audio/asr/","files":["asr_1.mp3","asr_2.mp3","asr_3.mp3"],"leadMax":0.16,"leadFactor":0.07,"tailMax":0.12,"tailFactor":0.05,"id":"asr"},"kafirun":{"name":"Kâfirûn","count":6,"root":".deen-qmulti-session","base":"./assets/quran/audio/kafirun/","files":["kafirun_1.mp3","kafirun_2.mp3","kafirun_3.mp3","kafirun_4.mp3","kafirun_5.mp3","kafirun_6.mp3"],"leadMax":0.16,"leadFactor":0.07,"tailMax":0.12,"tailFactor":0.05,"id":"kafirun"},"nasr":{"name":"Nasr","count":3,"root":".deen-qmulti-session","base":"./assets/quran/audio/nasr/","files":["nasr_1.mp3","nasr_2.mp3","nasr_3.mp3"],"leadMax":0.16,"leadFactor":0.07,"tailMax":0.12,"tailFactor":0.05,"id":"nasr"},"masad":{"name":"Tebbet","count":5,"root":".deen-qmulti-session","base":"./assets/quran/audio/masad/","files":["tebbet_1.mp3","tebbet_2.mp3","tebbet_3.mp3","tebbet_4.mp3","tebbet_5.mp3"],"leadMax":0.16,"leadFactor":0.07,"tailMax":0.12,"tailFactor":0.05,"id":"masad"},"fil":{"name":"Fîl","count":5,"root":".deen-qmulti-session","base":"./assets/quran/audio/fil/","files":["fil_1.mp3","fil_2.mp3","fil_3.mp3","fil_4.mp3","fil_5.mp3"],"leadMax":0.16,"leadFactor":0.07,"tailMax":0.12,"tailFactor":0.05,"id":"fil"},"quraysh":{"name":"Kureyş","count":4,"root":".deen-qmulti-session","base":"./assets/quran/audio/quraysh/","files":["kureys_1.mp3","kureys_2.mp3","kureys_3.mp3","kureys_4.mp3"],"leadMax":0.16,"leadFactor":0.07,"tailMax":0.12,"tailFactor":0.05,"id":"quraysh"},"maun":{"name":"Mâûn","count":7,"root":".deen-qmulti-session","base":"./assets/quran/audio/maun/","files":["maun_1.mp3","maun_2.mp3","maun_3.mp3","maun_4.mp3","maun_5.mp3","maun_6.mp3","maun_7.mp3"],"leadMax":0.16,"leadFactor":0.07,"tailMax":0.12,"tailFactor":0.05,"id":"maun"},"sharh":{"name":"İnşirah","count":8,"root":".deen-qmulti-session","base":"./assets/quran/audio/sharh/","files":["inshirah_1.mp3","inshirah_2.mp3","inshirah_3.mp3","inshirah_4.mp3","inshirah_5.mp3","inshirah_6.mp3","inshirah_7.mp3","inshirah_8.mp3"],"leadMax":0.16,"leadFactor":0.07,"tailMax":0.12,"tailFactor":0.05,"id":"sharh"},"tin":{"name":"Tîn","count":8,"root":".deen-qmulti-session","base":"./assets/quran/audio/tin/","files":["tin_1.mp3","tin_2.mp3","tin_3.mp3","tin_4.mp3","tin_5.mp3","tin_6.mp3","tin_7.mp3","tin_8.mp3"],"leadMax":0.16,"leadFactor":0.07,"tailMax":0.12,"tailFactor":0.05,"id":"tin"},"bayyina":{"name":"Beyyine","count":8,"root":".deen-qmulti-session","base":"./assets/quran/audio/bayyina/","files":["beyyine_1.mp3","beyyine_2.mp3","beyyine_3.mp3","beyyine_4.mp3","beyyine_5.mp3","beyyine_6.mp3","beyyine_7.mp3","beyyine_8.mp3"],"leadMax":0.16,"leadFactor":0.07,"tailMax":0.12,"tailFactor":0.05,"id":"bayyina"},"zilzal":{"name":"Zilzâl","count":8,"root":".deen-qmulti-session","base":"./assets/quran/audio/zilzal/","files":["zilzal_1.mp3","zilzal_2.mp3","zilzal_3.mp3","zilzal_4.mp3","zilzal_5.mp3","zilzal_6.mp3","zilzal_7.mp3","zilzal_8.mp3"],"leadMax":0.16,"leadFactor":0.07,"tailMax":0.12,"tailFactor":0.05,"id":"zilzal"}};
const IDS=Object.keys(CONFIG);
const TOTAL_AYAHS=IDS.reduce((sum,id)=>sum+CONFIG[id].count,0);
const TIMING_URL='./assets/quran/audio/word-timings.json';
let exactTimingEntries={};
let timingStatus='idle';
let timingLoadedAt=null;

let player=null;
let activeSurah=null;
let currentAyah=null;
let status='idle';
let journeyQuizAudio=false;
function visibleQuizPrompt(){
 const node=document.querySelector?.('#v5Sheet .deen-qj2-quiz .deen-qj2-audio-prompt');
 return !!node&&(typeof node.getClientRects!=='function'||node.getClientRects().length>0);
}
let rafId=0;
let timer=null;

function q(){
  try{return DEEN_QURAN?.ensureState?.()||DEEN_QURAN?.state?.()||state?.quranJourney||null}catch(_){
    return state?.quranJourney||null;
  }
}
function cfg(id){
  const x=CONFIG[id];
  return x?x:null;
}
function currentId(){
  const id=q()?.profile?.currentSurah||q()?.currentSurah||null;
  if(CONFIG[id])return id;
  const roots=[
    document.querySelector?.('.deen-ikhlas-session'),
    document.querySelector?.('.deen-qmulti-session')
  ].filter(Boolean);
  for(const root of roots){
    const text=(root.querySelector?.('.deen-ikhlas-progresshead b')?.textContent||'').toLocaleLowerCase('tr-TR');
    if(!text)continue;
    for(const sid of IDS){
      if(text.includes(CONFIG[sid].name.toLocaleLowerCase('tr-TR')))return sid;
    }
  }
  return null;
}
function currentCfg(){
  const id=currentId();
  return id?CONFIG[id]:null;
}
function rootFor(c){
  if(!c)return null;
  return document.querySelector?.(c.root)||null;
}
function cardFor(root){
  return root?.querySelector?.('.deen-ikhlas-card')||null;
}
function isListenCard(card){return card?.dataset?.deenLearningStep==='listen'}
function visibleAyah(c,root=rootFor(c)){
  if(!c)return 1;
  const text=root?.querySelector?.('.deen-ikhlas-progresshead b')?.textContent||
             root?.querySelector?.('.deen-ikhlas-card h2')?.textContent||'';
  const m=String(text).match(/(?:Ayet|الآية|آية)\s*(\d+)/i);
  const fallback=Number(q()?.profile?.currentAyah)||1;
  const n=Number(root?.dataset?.deenAyah)||(m?Number(m[1]):fallback);
  return Math.max(1,Math.min(c.count,Number.isFinite(n)?n:1));
}
function fileFor(c,n){
  return c?.files?.[n-1]||null;
}
function audioUrl(c,n){
  const file=fileFor(c,n);
  return file?c.base+file+'?v='+BUILD:null;
}
async function loadExactTimings(){
  timingStatus='loading';
  try{
    const res=await fetch(TIMING_URL+'?build='+encodeURIComponent(BUILD)+'&t='+Date.now(),{cache:'no-store'});
    if(!res.ok)throw new Error('HTTP '+res.status);
    const data=await res.json();
    exactTimingEntries=data?.entries&&typeof data.entries==='object'?data.entries:{};
    timingStatus='ready';
    timingLoadedAt=new Date().toISOString();
    document.documentElement.dataset.deenQuranWordTimings='ready';
    syncText();
    return {ok:true,entries:Object.keys(exactTimingEntries).length};
  }catch(e){
    exactTimingEntries={};
    timingStatus='fallback';
    timingLoadedAt=new Date().toISOString();
    document.documentElement.dataset.deenQuranWordTimings='fallback';
    return {ok:false,error:String(e?.message||e)};
  }
}
function exactWords(c,n,spanCount){
  const row=exactTimingEntries[c.id+':'+Number(n)];
  const words=Array.isArray(row?.words)?row.words:[];
  if(!words.length||words.length!==spanCount)return null;
  const clean=words.map(w=>({start:Number(w.start),end:Number(w.end)}));
  if(clean.some(w=>!Number.isFinite(w.start)||!Number.isFinite(w.end)||w.end<w.start))return null;
  return clean;
}
function cleanWord(w){
  return String(w||'')
    .replace(/[\u064B-\u065F\u0670\u06D6-\u06ED]/g,'')
    .replace(/[^\u0621-\u064A]/g,'');
}
function hint(msg,error=false,c=currentCfg()){
  const root=rootFor(c);
  const h=root?.querySelector?.('.deen-ayah-inline-hint');
  if(!h)return false;
  h.textContent=msg;
  h.classList.toggle('error',!!error);
  return true;
}
function arabicEl(c,root=rootFor(c)){
  return root?.querySelector?.('.deen-ikhlas-card .deen-ikhlas-arabic')||null;
}
function prepareSyncedText(c=currentCfg()){
  if(!c)return null;
  const root=rootFor(c);
  const ar=arabicEl(c,root);
  if(!ar)return null;
  const n=visibleAyah(c,root);
  if(ar.dataset.deenAudioSync==='1'&&ar.dataset.syncSurah===c.id&&Number(ar.dataset.syncAyah)===n)return ar;

  const raw=String(ar.textContent||'').trim();
  if(!raw)return null;
  const list=raw.split(/\s+/).filter(Boolean);
  ar.innerHTML=list.map((w,i)=>
    '<span class="deen-ayah-sync-word" data-sync-index="'+i+'" data-sync-weight="'+
    Math.max(1,cleanWord(w).length)+'">'+w+'</span>'
  ).join(' ')+'<div class="deen-ayah-sync-track" aria-hidden="true"><i></i></div>';
  ar.dataset.deenAudioSync='1';
  ar.dataset.syncSurah=c.id;
  ar.dataset.syncAyah=String(n);
  return ar;
}
function resetSyncedText(clearProgress=true,c=activeSurah?cfg(activeSurah):currentCfg()){
  if(!c)return false;
  const ar=arabicEl(c);
  if(!ar)return false;
  for(const w of ar.querySelectorAll('.deen-ayah-sync-word'))w.classList.remove('past','current');
  if(clearProgress){
    const bar=ar.querySelector('.deen-ayah-sync-track i');
    if(bar)bar.style.width='0%';
  }
  return true;
}
function syncText(){
  const c=activeSurah?cfg(activeSurah):currentCfg();
  if(!c||!player||currentAyah!==visibleAyah(c))return false;
  const ar=prepareSyncedText(c);
  if(!ar)return false;

  const spans=[...ar.querySelectorAll('.deen-ayah-sync-word')];
  const bar=ar.querySelector('.deen-ayah-sync-track i');
  const dur=Number(player.duration),t=Number(player.currentTime)||0;
  if(!Number.isFinite(dur)||dur<=0||!spans.length)return false;

  const progress=Math.max(0,Math.min(1,t/dur));
  if(bar)bar.style.width=(progress*100).toFixed(2)+'%';

  if(status==='ended'){
    spans.forEach(w=>{w.classList.add('past');w.classList.remove('current')});
    return true;
  }

  const exact=exactWords(c,currentAyah,spans.length);
  if(exact){
    let active=-1;
    for(let i=0;i<exact.length;i++){
      if(t>=exact[i].start&&t<exact[i].end){active=i;break}
    }
    spans.forEach((w,i)=>{
      w.classList.toggle('past',t>=exact[i].end);
      w.classList.toggle('current',i===active);
    });
    ar.dataset.syncMode='exact';
    return true;
  }

  const lead=Math.min(c.leadMax,dur*c.leadFactor);
  const tail=Math.min(c.tailMax,dur*c.tailFactor);
  const usable=Math.max(.1,dur-lead-tail);
  const p=Math.max(0,Math.min(.999,(t-lead)/usable));
  const weights=spans.map(w=>Math.max(1,Number(w.dataset.syncWeight)||1));
  const total=weights.reduce((a,b)=>a+b,0);
  let acc=0,idx=0;
  for(let i=0;i<weights.length;i++){
    acc+=weights[i]/total;
    if(p<acc){idx=i;break}
  }
  spans.forEach((w,i)=>{
    w.classList.toggle('past',i<idx);
    w.classList.toggle('current',i===idx&&t>=lead);
  });
  ar.dataset.syncMode='weighted';
  return true;
}
function stopRaf(){
  if(rafId&&typeof cancelAnimationFrame==='function')cancelAnimationFrame(rafId);
  rafId=0;
}
function startRaf(){
  stopRaf();
  const step=()=>{
    syncText();
    if(status==='playing'&&typeof requestAnimationFrame==='function')rafId=requestAnimationFrame(step);
  };
  if(typeof requestAnimationFrame==='function')rafId=requestAnimationFrame(step);
}
function ensurePlayer(){
  if(player)return player;
  if(typeof Audio!=='function')return null;
  player=new Audio();
  player.preload='auto';
  player.addEventListener('play',()=>{
    status='playing';syncButton();prepareSyncedText(activeSurah?cfg(activeSurah):currentCfg());startRaf();syncText();
  });
  player.addEventListener('pause',()=>{
    if(status!=='error'&&status!=='ended')status='paused';
    stopRaf();syncButton();syncText();
  });
  player.addEventListener('ended',()=>{
    status='ended';stopRaf();syncButton();syncText();
    hint('Ayet sesi tamamlandı. Tekrar dinlemek için hoparlöre dokun.',false,activeSurah?cfg(activeSurah):currentCfg());
  });
  player.addEventListener('error',()=>{
    status='error';stopRaf();syncButton();
    hint('Ayet sesi yüklenemedi. Sayfayı yenileyip tekrar dene.',true,activeSurah?cfg(activeSurah):currentCfg());
  });
  player.addEventListener('loadedmetadata',syncText);
  player.addEventListener('timeupdate',syncText);
  return player;
}
function buttonFor(c=currentCfg()){
  return rootFor(c)?.querySelector?.('.deen-ayah-inline-speaker')||null;
}
function syncButton(c=currentCfg()){
  if(!c)return false;
  const b=buttonFor(c);
  if(!b)return false;
  const n=visibleAyah(c);
  const playing=status==='playing'&&activeSurah===c.id&&currentAyah===n&&player&&!player.paused;
  b.classList.toggle('playing',playing);
  b.textContent=playing?'Ⅱ':'🔊';
  const label=window.DEEN_ARABIC_UI?.active?.()?(playing?'أوقف تلاوة الآية مؤقتًا':'استمع إلى تلاوة الآية '+n):(playing?'Ayet sesini duraklat':'Ayet '+n+' sesini dinle');
  if(b.getAttribute('aria-label')!==label)b.setAttribute('aria-label',label);
  b.setAttribute('data-ayah-audio',String(n));
  b.setAttribute('data-surah-audio',c.id);
  return true;
}
async function play(n,surahId=currentId(),context=null){
  const c=cfg(surahId);
  if(!c)return false;
  n=Math.max(1,Math.min(c.count,Number(n)||1));
  journeyQuizAudio=context==='journey-quiz';
  const p=ensurePlayer();
  if(!p){hint('Bu tarayıcı ses oynatmayı desteklemiyor.',true,c);return false}

  if(activeSurah!==c.id||currentAyah!==n||!p.src){
    const previous=activeSurah?cfg(activeSurah):null;
    try{p.pause()}catch(_){}
    if(previous)resetSyncedText(true,previous);
    activeSurah=c.id;
    currentAyah=n;
    resetSyncedText(true,c);
    prepareSyncedText(c);
    p.src=audioUrl(c,n)||'';
    try{p.currentTime=0}catch(_){}
  }else if(status==='ended'){
    try{p.currentTime=0}catch(_){}
    resetSyncedText(true,c);
  }

  hint('Ayet '+n+' dinleniyor…',false,c);
  try{
    const out=p.play();
    if(out&&typeof out.then==='function')await out;
    status='playing';syncButton(c);startRaf();syncText();
    DEEN_QURAN_ANALYTICS?.track?.('audio_play',{surahId:c.id,mode:'ayah_local_universal'});
    return true;
  }catch(e){
    status='error';journeyQuizAudio=false;syncButton(c);
    hint('Ayet sesi açılamadı: '+String(e?.message||e),true,c);
    return false;
  }
}
function pause(surahId=activeSurah||currentId()){
  const c=cfg(surahId);
  if(!player||!c)return false;
  try{player.pause()}catch(_){}
  status='paused';stopRaf();syncButton(c);syncText();
  hint('Ayet sesi duraklatıldı.',false,c);
  return true;
}
async function toggle(surahId=currentId()){
  const c=cfg(surahId);
  if(!c)return false;
  const n=visibleAyah(c);
  if(player&&activeSurah===c.id&&currentAyah===n&&!player.paused&&status==='playing')return pause(c.id);
  return play(n,c.id);
}
function stop(){
  journeyQuizAudio=false;
  const old=activeSurah?cfg(activeSurah):null;
  if(player){try{player.pause();player.currentTime=0}catch(_){}}
  status='idle';stopRaf();
  if(old)resetSyncedText(true,old);
  activeSurah=null;currentAyah=null;
  if(old)syncButton(old);
  const now=currentCfg();if(now&&now!==old)syncButton(now);
  return true;
}
function decorate(){
  // Learning-card auto-stop must not interrupt the question audio.
  // On close/hide, getClientRects() becomes empty and playback stops.
  if(journeyQuizAudio){
    if(!visibleQuizPrompt())stop();
    return false;
  }
  const c=currentCfg();
  if(!c)return false;
  const root=rootFor(c);
  if(!root)return false;
  const card=cardFor(root);
  if(!card)return false;

  if(!isListenCard(card)){
    root.removeAttribute('data-deen-ayah-audio');
    if(activeSurah===c.id&&status==='playing')stop();
    return false;
  }

  root.setAttribute('data-deen-ayah-audio','1');
  root.setAttribute('data-deen-audio-surah',c.id);

  let row=card.querySelector('.deen-ayah-audio-row');
  const h2=card.querySelector('h2');
  if(!row&&h2){
    row=document.createElement('div');
    row.className='deen-ayah-audio-row';
    h2.parentNode.insertBefore(row,h2);
    row.appendChild(h2);
  }

  let button=card.querySelector('.deen-ayah-inline-speaker');
  if(!button&&row){
    button=document.createElement('button');
    button.type='button';
    button.className='deen-ayah-inline-speaker';
    row.appendChild(button);
  }
  if(button&&button.dataset.deenAudioBound!=='1'){
    button.dataset.deenAudioBound='1';
    button.addEventListener('click',()=>{
      const id=button.dataset.surahAudio||currentId();
      return toggle(id);
    });
  }

  let h=card.querySelector('.deen-ayah-inline-hint');
  if(!h){
    h=document.createElement('p');
    h.className='deen-ayah-inline-hint';
    row?.insertAdjacentElement('afterend',h);
  }
  if(h&&!h.classList.contains('error')){const text='Hoparlöre dokun: Ayet '+visibleAyah(c,root)+' kaydını dinle.';const value=window.DEEN_ARABIC_UI?.active?.()?DEEN_ARABIC_UI.translate(text):text;if(h.textContent!==value)h.textContent=value;}

  const n=visibleAyah(c,root);
  if(activeSurah&&activeSurah!==c.id)stop();
  if(activeSurah===c.id&&currentAyah!==null&&currentAyah!==n)stop();

  prepareSyncedText(c);
  syncText();
  syncButton(c);
  return true;
}
function schedule(){
  clearTimeout(timer);
  timer=setTimeout(decorate,25);
}
function bindRecitations(){
  let bound=0,missing=0;
  for(const id of IDS){
    const c=CONFIG[id];
    for(let n=1;n<=c.count;n++){
      const base=DEEN_QURAN_CONTENT?.internalGet?.(id,n);
      if(!base){missing++;continue}
      const url=c.base+c.files[n-1];
      try{
        DEEN_QURAN_CONTENT.register({
          ...base,
          recitation:{
            audio_url:url,
            qari:'Samir - Modern Arabic',
            riwayah:'Hafs',
            source:{
              provider:'DEEN user-provided ElevenLabs generation',
              edition:c.name+' ayah audio',
              reference:c.name+' '+n,
              url,
              license:'User-provided generated asset',
              rights_reference:'Generated/provided by DEEN project owner for in-app use'
            },
            verification_status:'production_ready',
            rights_status:'cleared'
          },
          updated_at:new Date().toISOString()
        });
        bound++;
      }catch(_){missing++}
    }
  }
  return {bound,missing,total:TOTAL_AYAHS};
}
function filesAudit(){
  return IDS.flatMap(id=>CONFIG[id].files.map((file,i)=>({
    surahId:id,ayah:i+1,file,url:CONFIG[id].base+file
  })));
}
function regressionAudit(){
  const files=filesAudit();
  const duplicateUrls=files.filter((x,i,a)=>a.findIndex(y=>y.url===x.url)!==i).map(x=>x.url);
  const configIssues=IDS.flatMap(id=>{
    const c=CONFIG[id],issues=[];
    if(c.id!==id)issues.push(id+':id_mismatch');
    if(c.files.length!==c.count)issues.push(id+':file_count');
    if(!c.root)issues.push(id+':root_missing');
    return issues;
  });
  const registryRows=files.map(x=>({
    ...x,
    contentReady:!!DEEN_QURAN_CONTENT?.internalGet?.(x.surahId,x.ayah),
    verifiedAudio:!!DEEN_QURAN_AUDIO?.verifiedAudio?.(x.surahId,x.ayah)
  }));
  const failedRegistry=registryRows.filter(x=>!x.contentReady||!x.verifiedAudio);
  const ok=IDS.length===16&&TOTAL_AYAHS===90&&files.length===90&&
    !duplicateUrls.length&&!configIssues.length&&!failedRegistry.length;
  document.documentElement.dataset.deenQuranAudioQa=ok?'pass':'fail';
  return {
    ok,version:'v10962',build:BUILD,
    surahs:IDS.length,ayahs:TOTAL_AYAHS,files:files.length,
    duplicateUrls,configIssues,
    registryReady:registryRows.length-failedRegistry.length,
    registryTotal:registryRows.length,
    failedRegistry,
    exactTimingAyahs:Object.keys(exactTimingEntries).filter(k=>Array.isArray(exactTimingEntries[k]?.words)&&exactTimingEntries[k].words.length).length,
    timingStatus,
    timingLoadedAt,
    singlePlayer:true,
    singleObserver:true,
    dynamicSharedButton:true,
    wikimediaKept:!!window.DEEN_QURAN_CHAPTER_AUDIO
  };
}
function audit(){
  const qa=regressionAudit();
  const files=filesAudit();
  return {
    ...qa,
    version:'v10962',
    build:BUILD,
    surahs:IDS.length,
    ayahs:TOTAL_AYAHS,
    files:files.length,
    currentSurah:currentId(),
    wikimediaKept:!!window.DEEN_QURAN_CHAPTER_AUDIO,
    singlePlayer:true,
    singleObserver:true,
    configs:JSON.parse(JSON.stringify(CONFIG))
  };
}
function stateNow(){
  return {
    status,activeSurah,currentAyah,journeyQuizAudio,
    src:player?.src||null,
    currentTime:player?.currentTime||0,
    duration:Number.isFinite(player?.duration)?player.duration:null
  };
}
function compat(id){
  return {
    toggle:()=>toggle(id),
    play:n=>play(n,id),
    pause:()=>pause(id),
    stop,
    decorate,
    syncButton:()=>syncButton(cfg(id)),
    syncText,
    prepareSyncedText:()=>prepareSyncedText(cfg(id)),
    ayah:()=>visibleAyah(cfg(id)),
    audit,
    state:stateNow
  };
}

document.addEventListener?.('click',e=>{if(e.target?.closest?.('#v5Sheet'))schedule()},true);
document.addEventListener?.('deen:navigating',stop);
document.addEventListener?.('deen:navigated',schedule);
document.addEventListener?.('close',e=>{if(e.target?.id==='v5Sheet')stop()},true);
if(typeof MutationObserver!=='undefined')new MutationObserver(schedule).observe(document.body,{childList:true,subtree:true});
setInterval(()=>{decorate();const c=currentCfg();if(c)syncButton(c)},350);

window.DEEN_QURAN_AYAH_AUDIO={
  play,pause,stop,toggle,decorate,syncText,prepareSyncedText,audit,regressionAudit,bindRecitations,loadExactTimings,state:stateNow,
  timing:()=>({status:timingStatus,loadedAt:timingLoadedAt,exactAyahs:Object.keys(exactTimingEntries).length}),
  config:id=>cfg(id)?JSON.parse(JSON.stringify(cfg(id))):null,
  configs:()=>JSON.parse(JSON.stringify(CONFIG))
};

const registryBindResult=bindRecitations();

window.DEEN_QURAN_FATIHA_INLINE_AUDIO=compat('fatiha');
window.DEEN_QURAN_IKHLAS_INLINE_AUDIO=compat('ikhlas');
window.DEEN_QURAN_FALAQ_INLINE_AUDIO=compat('falaq');
window.DEEN_QURAN_NAS_INLINE_AUDIO=compat('nas');
window.DEEN_QURAN_KAWTHAR_INLINE_AUDIO=compat('kawthar');
window.DEEN_QURAN_ASR_INLINE_AUDIO=compat('asr');
window.DEEN_QURAN_KAFIRUN_INLINE_AUDIO=compat('kafirun');
window.DEEN_QURAN_NASR_INLINE_AUDIO=compat('nasr');
window.DEEN_QURAN_MASAD_INLINE_AUDIO=compat('masad');
window.DEEN_QURAN_FIL_INLINE_AUDIO=compat('fil');
window.DEEN_QURAN_QURAYSH_INLINE_AUDIO=compat('quraysh');
window.DEEN_QURAN_MAUN_INLINE_AUDIO=compat('maun');
window.DEEN_QURAN_SHARH_INLINE_AUDIO=compat('sharh');
window.DEEN_QURAN_TIN_INLINE_AUDIO=compat('tin');
window.DEEN_QURAN_BAYYINA_INLINE_AUDIO=compat('bayyina');
window.DEEN_QURAN_ZILZAL_INLINE_AUDIO=compat('zilzal');

// Backward-compatible Fâtiha metadata API; playback is now handled by the universal engine.
window.DEEN_QURAN_FATIHA_AUDIO={
  bind:()=>CONFIG.fatiha.count,
  audit,
  files:()=>Object.fromEntries(CONFIG.fatiha.files.map((file,i)=>[i+1,file])),
  count:()=>CONFIG.fatiha.count
};

window.__deenV10945FatihaLocalAudio=true;
window.__deenV10946FatihaInlineAudio=true;
window.__deenV10947FatihaDirectInline=true;
window.__deenV10949IkhlasInlineAudio=true;
window.__deenV10950FalaqInlineAudio=true;
window.__deenV10951NasInlineAudio=true;
window.__deenV10952KawtharInlineAudio=true;
window.__deenV10953AsrInlineAudio=true;
window.__deenV10954KafirunInlineAudio=true;
window.__deenV10955NasrInlineAudio=true;
window.__deenV10956MasadInlineAudio=true;
window.__deenV10957FilInlineAudio=true;
window.__deenV10958QurayshInlineAudio=true;
window.__deenV10959MaunInlineAudio=true;

document.documentElement.dataset.deenQuranUniversalAudio='v10962';
document.documentElement.dataset.deenFatihaAudio='v10962';
document.documentElement.dataset.deenFatihaInlineAudio='v10962';
document.documentElement.dataset.deenQuranAudioRegistry=registryBindResult.bound===TOTAL_AYAHS?'ready':'incomplete';
setTimeout(()=>regressionAudit(),0);
loadExactTimings();
schedule();
})();

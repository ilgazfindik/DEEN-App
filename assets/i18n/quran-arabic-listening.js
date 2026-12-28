/* DEEN Arabic Learning Phase 6: review-gated listening curriculum.
   No audio becomes playable without explicit rights, recitation review and SHA-256.
   Existing surah audio is NOT implicitly approved for isolated pronunciation. */
(()=>{
 'use strict';
 if(window.DEEN_ARABIC_LISTENING)return;
 const item=(id,glyph,clipId)=>Object.freeze({id,glyph,clipId});
 const lessons=Object.freeze([
  Object.freeze({id:'arabic-listen-syllables-01',index:16,kind:'listen-syllable',items:Object.freeze([
   item('listen-ba-fatha','بَ','syllable-ba-fatha'),
   item('listen-ba-kasra','بِ','syllable-ba-kasra'),
   item('listen-ba-damma','بُ','syllable-ba-damma')
  ])}),
  Object.freeze({id:'arabic-listen-words-01',index:17,kind:'listen-word',items:Object.freeze([
   item('listen-qul','قُلْ','word-qul'),
   item('listen-huwa','هُوَ','word-huwa'),
   item('listen-lam','لَمْ','word-lam')
  ])})
 ]);
 const ids=lessons.flatMap(x=>x.items.map(y=>y.clipId));
 // Deliberately fail-closed: a clip without its file, hash, rights and confirmation is not playable.
 // Confirmed by the app owner, who listened to each clip; not by a qualified teacher.
 const hashes={"syllable-ba-fatha":"acb36da82711635269318e82baedf2a3f0846f4c81bc942428f9c32e97383fed","syllable-ba-kasra":"9d7e755c7d679bf1cc445c90396a903c10e6524f8662a15c093c8c5ece1bce05","syllable-ba-damma":"ba5c72925f6fc00e6b5d16f5fac5451f32fe1fc7f521f3cfa1709a6c6fb7bba6","word-qul":"204de5811a5805942f7523c9320f2e3d0b9339f13830606ff4ccc34d0b8028d1","word-huwa":"91d80fca6d811eefe48486765954448aca80c54cc61f2612d5ee65f8193f7660","word-lam":"d4e3b35c81e88f52729bd4344629c2f797b4bdb39e62d1bb2e59e6f11d233a68"};
 const records=Object.freeze(Object.fromEntries(lessons.flatMap(x=>x.items).map(x=>[x.clipId,Object.freeze({
  state:'approved',file:'assets/quran/audio/arabic-learning/v2/'+x.clipId+'.mp3',sha256:hashes[x.clipId],
  reciter:'ElevenLabs voice: Mahmoud - Arabic Teacher',auditedText:x.glyph,
  rights:Object.freeze({state:'approved',evidence:'owner-elevenlabs-paid-plan-2026-12-28'}),
  pronunciation:Object.freeze({state:'approved',reviewRef:'owner-listened-2026-12-28'})
 })])));
 const safe=(record,expectedGlyph)=>{
  if(!record||record.state!=='approved'||typeof record.file!=='string')return false;
  if(!/^assets\/quran\/audio\/arabic-learning\/[a-z0-9][a-z0-9/_-]*\.mp3$/.test(record.file))return false;
  if(!/^[a-f0-9]{64}$/.test(String(record.sha256||'')))return false;
  if(typeof record.reciter!=='string'||record.reciter.trim().length<3)return false;
  if(typeof expectedGlyph!=='string'||record.auditedText!==expectedGlyph)return false;
  if(record.rights?.state!=='approved'||typeof record.rights.evidence!=='string'||record.rights.evidence.trim().length<8)return false;
  if(record.pronunciation?.state!=='approved'||typeof record.pronunciation.reviewRef!=='string'||record.pronunciation.reviewRef.trim().length<8)return false;
  return true;
 };
 const clipReady=id=>{
  const item=lessons.flatMap(x=>x.items).find(x=>x.clipId===id);
  return !!item&&safe(records[id],item.glyph);
 };
 const lessonReady=id=>{
  const lesson=lessons.find(x=>x.id===id);
  return !!lesson&&lesson.items.every(x=>clipReady(x.clipId));
 };
 let audio=null,blobUrl=null,controller=null,settle=null,seq=0;
 function stop(){
  seq++;
  if(settle){const resolve=settle;settle=null;resolve(false)}
  if(controller){controller.abort();controller=null}
  if(audio){audio.pause();audio.removeAttribute('src');audio.load();audio=null}
  if(blobUrl){URL.revokeObjectURL(blobUrl);blobUrl=null}
 }
 async function play(id){
  stop();
  if(!clipReady(id)||!window.crypto?.subtle)return false;
  const record=records[id],turn=seq;
  try{
   const url=new URL('./'+record.file,document.baseURI);
   const folder=new URL('./assets/quran/audio/arabic-learning/',document.baseURI);
   if(url.origin!==location.origin||!url.pathname.startsWith(folder.pathname))return false;
   controller=new AbortController();
   const requestController=controller;
   const response=await fetch(url.href,{credentials:'same-origin',cache:'no-store',signal:requestController.signal});
   if(!response.ok||turn!==seq)return false;
   const data=await response.arrayBuffer();
   if(data.byteLength<128||data.byteLength>2000000||turn!==seq)return false;
   const digest=await crypto.subtle.digest('SHA-256',data);
   const hash=Array.from(new Uint8Array(digest),x=>x.toString(16).padStart(2,'0')).join('');
   if(hash!==record.sha256||turn!==seq)return false;
   const objectUrl=URL.createObjectURL(new Blob([data],{type:'audio/mpeg'}));
   if(turn!==seq){URL.revokeObjectURL(objectUrl);return false}
   blobUrl=objectUrl;
   audio=new Audio(objectUrl);audio.preload='none';audio.volume=1;
   const playing=audio;
   const finished=new Promise(resolve=>{
    settle=resolve;
    playing.addEventListener('ended',()=>{
     if(turn!==seq)return;
     const complete=settle;settle=null;if(complete)complete(true);
     stop();
    },{once:true});
    playing.addEventListener('error',()=>{if(turn===seq)stop()},{once:true});
   });
   await playing.play();
   if(turn!==seq)return false;
   // Learner cannot choose until the reviewed clip has finished playing.
   return await finished;
  }catch(_){if(turn===seq)stop();return false}
  finally{if(turn===seq)controller=null}
 }
 window.DEEN_ARABIC_LISTENING=Object.freeze({
  version:1,startIndex:16,lessonCount:2,lessons,records,
  approvedCount:()=>ids.filter(clipReady).length,
  requiredCount:ids.length,isRecordApproved:safe,clipReady,lessonReady,play,stop,
  audioStatus:'owner-confirmed;no-teacher-review'
 });
})();

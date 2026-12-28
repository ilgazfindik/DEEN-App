/* Arabic letter names (28) and the short syllables and words of the lessons, spoken by one voice.
   Made with ElevenLabs on a paid plan, checked by speech recognition, then listened to and
   confirmed by the app owner (2026-12-28). NOT reviewed by a qualified teacher. Verses are never
   spoken by this voice: they keep their human recitation. Details: arabic-learning/v2/clips.json */
(()=>{
 'use strict';
 if(window.DEEN_ARABIC_LETTER_AUDIO)return;
 const dir='assets/quran/audio/arabic-learning/v2/';
 const raw=[["alif","ا","b145d953e2e7677f92cabcc181aabf57a0941e600fe352d74a1fa449c048b2b4",6731],["ba","ب","3a8b2e2190347a21c68495ed911e68f614140fe8a9fa985ac836f0df3c1d4cf8",8403],["ta","ت","702804cc2e83eef6d8fed244d3870ac2f3abff4260d92c735a8d326746b343a2",7776],["tha","ث","098ed7a80fd4f9a3bcfda1941c0ae0a84700d8806b61a3eb37a1b427c5b13bce",8403],["jim","ج","862088daeba66a19ab22e83e51f45df3bc47201bbfac3e4b002e4ffa136474bc",8821],["hha","ح","680ff3a2693fa558a3afa4161457cdbdcf265a3c4fb5de39afcbecdf5078c9b2",9866],["kha","خ","fff456dbb818ce16ab0d4f7a6984307e2c075ea5b1109f9d0d54b0ae1cdbb619",8194],["dal","د","ada92dc5305830f0ab290d9de783c2fdeae8e190682c0f9217e86be299037ee8",8612],["dhal","ذ","eb049b6b00cb700f61ea6ebbfed0588bbc505c65082b719d60af6fa100ff5004",9239],["ra","ر","63b22251388ab06ab59ae0303d13140e1384550ec8ff0752418e3347b7f84a42",7149],["zay","ز","92462d994115f34fbcbf6ed0f43711550df7bf122f485937c782988de831af80",7358],["sin","س","c095fbb9c8c7811e0541c3de34a02b53fca230bf88e61e8ec73b874ff2dd2727",9657],["shin","ش","218228248d9437c55d2a3d567b70584ac5817557b0834567130147e69d2054b9",8612],["sad","ص","2614f752e287b3e1987c2b3e7eeab6f8e4b01ce42bfe4dc585ec56f56f6da985",9657],["dad","ض","20f8483603fb473a387020fb7f40bce4ca042c047442e295f7e5b07d6d69ac0a",7985],["tta","ط","3fce7a77002bceae6ec7bd5329fc7b1b31b67adb66df28125b239b63982bd159",7358],["zza","ظ","ec82888f52078150c22082598443d2b06a3dbc598f4de35c2df8364a150883fb",8612],["ayn","ع","8920e8148ab4c584e2755eabf47a8a93da99097dc1d9bd6c9c079f362fb43b70",10075],["ghayn","غ","9ec3dae5653aa6dab6cae0bc176b363bf0482674d48279ff2b185d376a797727",8194],["fa","ف","411e504499b1983ff4207544ca2a49337b80d77532d326cd9f9211615b7b6062",8194],["qaf","ق","fcf276d0bc47717cea8e185ce70876d34a9a0aa49b552703231755cdcc9e06dc",8612],["kaf","ك","83f0c78dc8c53fc5f6e9f6a0fb03615c5dad4891336466741725fddb784d24ab",7985],["lam","ل","d6f58ab7df8f98676045e906eca779906de876778082398e0dedd42926dd558b",8194],["mim","م","c39e4755e4c6a574a58d51370290523a02bd88b77d504f04ebd3a54d852fa463",8194],["nun","ن","25de23222ca3ae6bfcdca0de47df6683ae677c231ad2b63eb64d692596870b5f",7985],["ha","ه","4910f6b733a89693bdd2a3f75edcf028d2f66d447d72893699cbab0ef0404a1f",7985],["waw","و","fe6f95ef39dfa2902024ce5db61bddad4051c1195b7f538f1393128653052e38",8403],["ya","ي","3b1f2d8c0a0c81471a813d21c06ec4b8f1bd6842f85593854921d93e3b94778d",7776]];
 // Lesson syllables and words by their written form; a silent letter (sukun) is heard after a vowel.
 const clips=Object.freeze({"بَ":"syllable-ba-fatha","بِ":"syllable-ba-kasra","بُ":"syllable-ba-damma","تَ":"syllable-ta-fatha","تِ":"syllable-ta-kasra","تُ":"syllable-ta-damma","بَا":"syllable-ba-alif","بِي":"syllable-ba-ya","بُو":"syllable-ba-waw","بْ":"word-ab","تْ":"word-at","مْ":"word-am","بَّ":"word-abba","بِّ":"word-ibbi","بُّ":"word-ubbu","قُلْ":"word-qul","هُوَ":"word-huwa","لَمْ":"word-lam","خَلَقَ":"word-khalaqa","قَالَ":"word-qala","بِسْمِ":"word-bismi","رَبِّ":"word-rabbi","أَحَدٌ":"word-ahad","مَلِكِ":"word-maliki","ٱلنَّاسِ":"word-nas","ٱلصَّمَدُ":"word-samad","ٱلْحَمْدُ":"word-hamd","إِلَٰهِ":"word-ilahi","ٱللَّهُ":"word-allah"});
 // The same vowel marks can be typed in a different order; NFC puts them in one order.
 const clipUrl=glyph=>{const g=String(glyph||'').normalize('NFC');return Object.prototype.hasOwnProperty.call(clips,g)?dir+clips[g]+'.mp3':null};
 const records=Object.freeze(Object.fromEntries(raw.map(([id,glyph,sha256,size])=>[id,Object.freeze({
  id,glyph,file:dir+'letter-'+id+'.mp3',sha256,size,
  origin:'ElevenLabs paid plan',
  rights:'owner-attested',
  pronunciation:'creator-confirmed',
  rightsEvidence:'owner-elevenlabs-paid-plan-2026-12-28',
  creatorConfirmation:'owner-listened-2026-12-28',
  pronunciationReviewRef:null
 })])));
 const labels=Object.freeze({
  tr:['Dinle','Telaffuz onayı bekleniyor'],
  en:['Listen','Awaiting pronunciation review'],
  ar:['استمع','بانتظار مراجعة النطق'],
  de:['Anhören','Ausspracheprüfung ausstehend'],
  fr:['Écouter','Prononciation à vérifier']
 });
 const label=(locale,ready)=>(labels[locale]||labels.tr)[ready?0:1];
 const hasClip=id=>Object.prototype.hasOwnProperty.call(records,id);
 const approved=id=>{
  const r=records[id];
  return !!r&&r.pronunciation==='approved'&&r.rights==='owner-attested'&&
   typeof r.rightsEvidence==='string'&&r.rightsEvidence.trim().length>=12&&
   typeof r.pronunciationReviewRef==='string'&&r.pronunciationReviewRef.trim().length>=12;
 };
 // User-authorized previews are permitted in production; this must not
 // be mistaken for independent phonetic approval. Local QA can additionally
 // preview as-yet-unreviewed clips, but their state is recorded explicitly.
 const previewHost=['localhost','127.0.0.1','[::1]'].includes(String(location.hostname||'').toLowerCase());
 const available=id=>{
  const r=records[id],letter=window.DEEN_ARABIC_LETTERS?.get?.(id);
  const creatorPreview=!!r&&r.rights==='owner-attested'&&r.pronunciation==='creator-confirmed'&&
   r.rightsEvidence==='owner-elevenlabs-paid-plan-2026-12-28'&&
   r.creatorConfirmation==='owner-listened-2026-12-28';
  return !!r&&(approved(id)||creatorPreview||(previewHost&&r.rights==='owner-attested'&&r.pronunciation==='pending-review'))&&
   letter?.glyph===r.glyph&&r.size>512&&r.size<300000&&
   /^[a-f0-9]{64}$/.test(r.sha256)&&/^assets\/quran\/audio\/arabic-learning\/v2\/letter-[a-z]+\.mp3$/.test(r.file);
 };
 // Audio assets are the primary source; missing assets use the device's
 // Arabic speech engine, never a different recorded letter.
 const spokenNames=Object.freeze({
  alif:'أَلِف',ba:'بَاء',ta:'تَاء',tha:'ثَاء',jim:'جِيم',
  hha:'حَاء',kha:'خَاء',dal:'دَال',dhal:'ذَال',ra:'رَاء',
  zay:'زَاي',sin:'سِين',shin:'شِين',sad:'صَاد',dad:'ضَاد',
  tta:'طَاء',zza:'ظَاء',ayn:'عَيْن',ghayn:'غَيْن',fa:'فَاء',
  qaf:'قَاف',kaf:'كَاف',lam:'لَام',mim:'مِيم',nun:'نُون',
  ha:'هَاء',waw:'وَاو',ya:'يَاء'
 });
 const speechSupported=()=>typeof window.SpeechSynthesisUtterance==='function'&&
  typeof window.speechSynthesis?.speak==='function';
 const arabicVoices=()=>{
  if(!speechSupported())return [];
  try{
   const list=window.speechSynthesis.getVoices?.();
   return Array.from(list||[]).filter(v=>/^ar(?:-|$)/i.test(String(v?.lang||'')));
  }catch(_){return []}
 };
 const hasArabicVoice=()=>arabicVoices().length>0;
 // SpeechSynthesis being defined does NOT mean an Arabic voice is installed.
 const modeFor=id=>available(id)?'recorded':
  (window.DEEN_ARABIC_LETTERS?.get?.(id)&&spokenNames[id]&&hasArabicVoice())?'device':null;
 const emitStatus=(code,id)=>{
  if(typeof document.dispatchEvent==='function'&&typeof CustomEvent==='function')
   document.dispatchEvent(new CustomEvent('deen:arabic-letter-audio-status',{detail:{code,id}}));
 };
 if(typeof window.speechSynthesis?.addEventListener==='function'){
  window.speechSynthesis.addEventListener('voiceschanged',()=>{
   if(typeof document.dispatchEvent==='function'&&typeof Event==='function')
    document.dispatchEvent(new Event('deen:arabic-letter-voiceschanged'));
  });
 }
 let current=null,utterance=null,speechWatchdog=null;
 function stop(){
  if(speechWatchdog){clearTimeout(speechWatchdog);speechWatchdog=null}
  if(current){
   const sound=current;current=null;
   try{sound.pause();sound.removeAttribute('src');sound.load()}catch(_){}
  }
  if(utterance){
   utterance=null;
   try{window.speechSynthesis?.cancel?.()}catch(_){}
  }
 }
 function speakName(id){
  if(!window.DEEN_ARABIC_LETTERS?.get?.(id)||!spokenNames[id])return false;
  if(!hasArabicVoice()){emitStatus('no-arabic-voice',id);return false}
  stop();
  try{
   const synth=window.speechSynthesis;
   const speech=new window.SpeechSynthesisUtterance(spokenNames[id]);
   speech.lang='ar-SA';speech.rate=.85;speech.pitch=1;
   speech.voice=arabicVoices()[0];
   utterance=speech;
   let started=false;
   speech.onstart=()=>{
    if(utterance===speech){
     started=true;
     if(speechWatchdog){clearTimeout(speechWatchdog);speechWatchdog=null}
     emitStatus('device-started',id);
    }
   };
   speech.onend=()=>{if(utterance===speech){utterance=null;if(speechWatchdog)clearTimeout(speechWatchdog);speechWatchdog=null}};
   speech.onerror=()=>{
    if(utterance===speech){stop();emitStatus('device-error',id)}
   };
   synth.speak(speech); // invoke inside the real user gesture
   // Some browsers silently accept speak() but never start any audio.
   speechWatchdog=setTimeout(()=>{
    speechWatchdog=null;
    if(utterance===speech&&!started){stop();emitStatus('device-error',id)}
   },4500);
   return true;
  }catch(_){stop();emitStatus('device-error',id);return false}
 }
 function playChoice(id){
  if(available(id))return play(id)?'recorded':null;
  return speakName(id)?'device':null;
 }
 function play(id){
  if(!available(id)||typeof Audio!=='function')return false;
  const record=records[id];
  let url,folder;
  try{
   url=new URL('./'+record.file,document.baseURI);
   folder=new URL('./'+dir,document.baseURI);
   if(url.origin!==location.origin||!url.pathname.startsWith(folder.pathname))return false;
  }catch(_){return false}
  stop();
  try{
   // play() runs directly in a user click handler, preserving mobile autoplay permission.
   const sound=new Audio(url.href);
   sound.preload='auto';sound.volume=1;current=sound;
   sound.addEventListener('ended',()=>{if(current===sound)stop()},{once:true});
   sound.addEventListener('playing',()=>emitStatus('mp3-started',id),{once:true});
   sound.addEventListener('error',()=>{if(current===sound){stop();emitStatus('mp3-error',id)}},{once:true});
   const playing=sound.play();
   if(playing?.catch)playing.catch(()=>{if(current===sound){stop();emitStatus('mp3-error',id)}});
   return true;
  }catch(_){stop();emitStatus('mp3-error',id);return false}
 }
 // Stop isolated letter previews when a phone locks or the web app backgrounds.
 // This does not interrupt the independent surah recitation player.
 document.addEventListener?.('visibilitychange',()=>{if(document.hidden)stop()});
 window.addEventListener?.('pagehide',stop);
 window.DEEN_ARABIC_LETTER_AUDIO=Object.freeze({
  version:5,records,clips,clipUrl,hasClip,available,approved,label,play,stop,playChoice,modeFor,speechSupported,hasArabicVoice,
  pendingCount:()=>Object.keys(records).filter(id=>!approved(id)).length,
  creatorConfirmedCount:()=>Object.keys(records).filter(id=>records[id].pronunciation==='creator-confirmed').length,
  previewCount:()=>Object.keys(records).filter(available).length,
  releaseStatus:'owner-confirmed-preview;independent-review-pending'
 });
})();

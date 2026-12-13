/* Sound design for the motion system. The engine's DEENSound keeps every call site, the sound
   setting (state.settings.sound) and its rules; only the sounds themselves are replaced: layered
   bell / pluck / thud voices with a short room and a compressor, synthesised in the browser (no
   audio files). Kinds the engine plays: click, correct (+2/+3), combo, combo3/5/7, wrong, review,
   complete, perfect, unlock, unit, section, gold, level, reward. Kinds the motion layer adds:
   select, pop, tick, stamp, pathUnlock, streak, start, chestTap1/2, spend, energyOut, freeze. Opening a chest plays chest in place of unlock. */
(()=>{
 'use strict';
 if(window.DEEN_DS_SOUND)return;
 const appState=()=>{try{return state||{}}catch(_){return{}}};

 // One audible engine. The app grew several legacy synth engines (the original DEENSound, the
 // v6.2.1 game-feel layer, v7.3.3 SFX, the toddler playSound) that each open their own
 // AudioContext and would play over these sounds. Every AudioContext created after this point,
 // except ours, keeps working but outputs to a muted node. Recitation and letter audio use <audio>
 // elements and speech uses speechSynthesis, so they are not affected.
 const NativeAC=window.AudioContext||window.webkitAudioContext;
 if(NativeAC&&!NativeAC.__dsMuted){
  class LegacyAC extends NativeAC{
   constructor(...args){
    super(...args);
    try{const mute=super.createGain();mute.gain.value=0;mute.connect(super.destination);Object.defineProperty(this,'destination',{value:mute,configurable:true})}catch(_){}
   }
  }
  LegacyAC.__dsMuted=true;
  try{if(window.AudioContext)window.AudioContext=LegacyAC;if(window.webkitAudioContext)window.webkitAudioContext=LegacyAC}catch(_){}
 }
 const enabled=()=>!!appState().settings?.sound&&!document.hidden;

 // ---- Audio graph: voices → bus → (dry + room) → compressor → master ----
 let ctx=null,bus=null,master=null,room=null;
 function ensure(){
  if(ctx)return ctx;
  if(!NativeAC)return null;
  ctx=new NativeAC();
  master=ctx.createGain();master.gain.value=.6;
  const comp=ctx.createDynamicsCompressor();comp.threshold.value=-20;comp.knee.value=12;comp.ratio.value=4;comp.attack.value=.003;comp.release.value=.18;
  comp.connect(master);master.connect(ctx.destination);
  bus=ctx.createGain();bus.connect(comp);
  // A short generated room: decaying noise, mixed in softly for depth.
  room=ctx.createConvolver();
  const len=Math.floor(ctx.sampleRate*1.1),ir=ctx.createBuffer(2,len,ctx.sampleRate);
  for(let ch=0;ch<2;ch++){const d=ir.getChannelData(ch);for(let i=0;i<len;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/len,3.2)}
  room.buffer=ir;const wet=ctx.createGain();wet.gain.value=.16;bus.connect(room);room.connect(wet);wet.connect(comp);
  return ctx;
 }
 function resume(){try{const c=ensure();if(c&&c.state==='suspended')c.resume().catch(()=>{})}catch(_){}}
 // Browsers only start audio after a gesture.
 for(const type of ['pointerdown','keydown','touchstart'])document.addEventListener(type,()=>{if(enabled())resume()},{capture:true,passive:true});

 const env=(g,t,peak,attack,dur)=>{g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(peak,t+attack);g.gain.exponentialRampToValueAtTime(.0001,t+dur)};
 const osc=(type,f,t,dur)=>{const o=ctx.createOscillator();o.type=type;o.frequency.setValueAtTime(f,t);o.start(t);o.stop(t+dur+.05);return o};
 // Bell: fundamental, octave and a faint inharmonic shimmer — the "ding" of a correct answer.
 function bell(f,at,dur=.45,vol=.22){
  const t=ctx.currentTime+at,out=ctx.createGain();out.connect(bus);env(out,t,vol,.004,dur);
  for(const [ratio,amp,type] of [[1,1,'sine'],[2,.32,'sine'],[3.01,.1,'triangle']]){
   const g=ctx.createGain();g.gain.value=amp;osc(type,f*ratio,t,dur).connect(g);g.connect(out);
  }
 }
 // Pluck: a soft triangle with a closing low-pass — taps, picks, pops.
 function pluck(f,at,dur=.12,vol=.14){
  const t=ctx.currentTime+at,g=ctx.createGain(),lp=ctx.createBiquadFilter();lp.type='lowpass';
  lp.frequency.setValueAtTime(4200,t);lp.frequency.exponentialRampToValueAtTime(900,t+dur);
  osc('triangle',f,t,dur).connect(lp);lp.connect(g);g.connect(bus);env(g,t,vol,.003,dur);
 }
 // Thud: a falling, muffled sine — a gentle "not quite", never harsh.
 function thud(f,at,dur=.22,vol=.26){
  const t=ctx.currentTime+at,g=ctx.createGain(),lp=ctx.createBiquadFilter();lp.type='lowpass';lp.frequency.value=900;
  const o=osc('sine',f,t,dur);o.frequency.exponentialRampToValueAtTime(f*.72,t+dur);o.connect(lp);lp.connect(g);g.connect(bus);env(g,t,vol,.006,dur);
 }
 // Whoosh: filtered noise sweeping up — unlocks and big moments.
 let noise=null;
 function whoosh(at,dur=.32,vol=.09,from=500,to=3200){
  if(!noise){noise=ctx.createBuffer(1,ctx.sampleRate,ctx.sampleRate);const d=noise.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}
  const t=ctx.currentTime+at,src=ctx.createBufferSource(),bp=ctx.createBiquadFilter(),g=ctx.createGain();src.buffer=noise;
  bp.type='bandpass';bp.Q.value=1.4;bp.frequency.setValueAtTime(from,t);bp.frequency.exponentialRampToValueAtTime(to,t+dur);
  src.connect(bp);bp.connect(g);g.connect(bus);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+dur*.45);g.gain.exponentialRampToValueAtTime(.0001,t+dur);
  src.start(t);src.stop(t+dur+.05);
 }
 // Sparkle: a few tiny, quick high bells.
 function sparkle(at,n=5,vol=.05){for(let i=0;i<n;i++)bell(1800+Math.random()*2200,at+i*.045,.22,vol)}

 // Note helpers (Hz).
 const N={C5:523.25,D5:587.33,E5:659.25,F5:698.46,G5:783.99,A5:880,B5:987.77,C6:1046.5,D6:1174.66,E6:1318.51,G6:1567.98,A6:1760,C7:2093};
 const up=(f,semis)=>f*Math.pow(2,semis/12);
 let streak=0,streakAt=0;
 const SOUNDS={
  click:()=>pluck(1250,0,.04,.07),
  select:()=>pluck(N.A5,0,.09,.11),
  pop:()=>{pluck(N.E6,0,.08,.12);pluck(N.A6,.03,.08,.06)},
  tick:()=>pluck(up(N.C7,Math.random()*2),0,.035,.035),
  // Correct answers climb a little with each consecutive one (reset after a pause or a miss).
  correct:()=>{const now=Date.now();streak=now-streakAt<9000?Math.min(streak+1,4):0;streakAt=now;const s=[0,2,4,5,7][streak];
   bell(up(N.C6,s),0,.42,.2);bell(up(N.E6,s),.075,.55,.2);sparkle(.12,3,.03)},
  wrong:()=>{streak=0;thud(311.13,0,.2,.24);thud(233.08,.11,.26,.22)},
  review:()=>{bell(N.G5,0,.4,.12);bell(N.E5,.1,.5,.12)},
  combo3:()=>{SOUNDS.correct();[N.G6,N.C7].forEach((f,i)=>bell(f,.2+i*.07,.4,.1));sparkle(.32,5,.04)},
  combo5:()=>{SOUNDS.correct();[N.E6,N.G6,N.C7].forEach((f,i)=>bell(f,.18+i*.06,.45,.11));whoosh(.15,.35,.05);sparkle(.36,7,.045)},
  combo7:()=>{SOUNDS.correct();[N.E6,N.G6,N.A6,N.C7].forEach((f,i)=>bell(f,.16+i*.055,.5,.12));whoosh(.12,.4,.07);sparkle(.38,9,.05)},
  complete:()=>{[N.C5,N.E5,N.G5].forEach((f,i)=>bell(f,i*.09,.5,.16));[N.C6,N.E6,N.G6].forEach(f=>bell(f,.3,1.1,.1));sparkle(.42,6,.04)},
  perfect:()=>{[N.C5,N.E5,N.G5,N.C6].forEach((f,i)=>bell(f,i*.085,.5,.16));[N.E6,N.G6,N.C7].forEach(f=>bell(f,.38,1.3,.1));whoosh(.3,.45,.06);sparkle(.5,10,.045)},
  unlock:()=>{whoosh(0,.36,.08);[N.G5,N.C6,N.E6,N.G6].forEach((f,i)=>bell(f,.08+i*.06,.45,.13));sparkle(.34,6,.04)},
  pathUnlock:()=>{whoosh(0,.3,.05);[N.C6,N.E6,N.G6].forEach((f,i)=>bell(f,.06+i*.07,.5,.11));sparkle(.3,4,.035)},
  stamp:()=>{thud(196,0,.12,.18);pluck(N.G5,.03,.1,.1)},
  reward:()=>{bell(N.B5,0,.3,.14);bell(up(N.E6,2),.08,.5,.14);sparkle(.14,5,.045)},
  snap:()=>{pluck(N.E6,0,.07,.13);bell(N.A6,.04,.3,.08)},
  softWrong:()=>thud(277.18,0,.16,.16),
  start:()=>{whoosh(0,.34,.07,400,2600);bell(N.G5,.06,.35,.12);bell(N.C6,.13,.5,.14);sparkle(.24,4,.035)},
  chestTap1:()=>{thud(146.83,0,.18,.26);pluck(N.E5,.02,.1,.1)},
  chestTap2:()=>{thud(174.61,0,.2,.28);pluck(N.A5,.02,.1,.12);sparkle(.08,3,.03)},
  spend:()=>{pluck(N.E6,0,.07,.08);pluck(N.B5,.06,.09,.07)},
  energyOut:()=>{bell(N.G5,.05,.4,.1);bell(N.E5,.2,.45,.1);thud(196,.36,.3,.16)},
  freeze:()=>{[N.E6,N.G6,N.C7].forEach((f,i)=>bell(f,i*.08,.6,.09));sparkle(.2,8,.04)},
  streak:()=>{whoosh(0,.5,.08,220,1900);[N.C5,N.G5,N.C6,N.E6].forEach((f,i)=>bell(f,.12+i*.09,.6,.14));sparkle(.48,7,.045)},
  chest:()=>{thud(130.81,0,.26,.3);whoosh(.06,.4,.07,300,2400);[N.C6,N.E6,N.G6,N.C7].forEach((f,i)=>bell(f,.2+i*.06,.45,.1));sparkle(.42,9,.05)},
  level:()=>{[N.C5,N.G5,N.C6,N.E6].forEach((f,i)=>bell(f,i*.1,.6,.15));sparkle(.45,8,.045)},
  unit:()=>{[N.G5,N.B5,N.D6,N.G6].forEach((f,i)=>bell(f,i*.11,.7,.16));[N.G5,N.D6,N.G6].forEach(f=>bell(f,.48,1.5,.09));whoosh(.4,.5,.06);sparkle(.6,10,.045)},
  section:()=>{[N.C5,N.E5,N.G5,N.C6,N.E6].forEach((f,i)=>bell(f,i*.12,.7,.16));[N.C6,N.E6,N.G6,N.C7].forEach(f=>bell(f,.62,1.7,.08));whoosh(.5,.6,.07);sparkle(.75,12,.05)},
  gold:()=>{[N.A5,up(N.C6,1),N.E6,N.A6].forEach((f,i)=>bell(f,i*.1,.7,.16));[N.A5,N.E6,N.A6].forEach(f=>bell(f,.45,1.6,.09));sparkle(.55,12,.05)},
  // First-run guide and onboarding: the companion arrives, the light moves, it talks, it cheers.
  guideIn:()=>{whoosh(0,.5,.1,220,2400);bell(N.E6,.22,.45,.12);bell(N.A6,.3,.55,.1);sparkle(.36,4,.035)},
  guideMove:()=>{whoosh(0,.3,.075,700,3600);pluck(N.A5,.17,.1,.08)},
  guideType:()=>pluck(up(N.E6,Math.round(Math.random()*4)),0,.03,.028),
  guideTap:()=>{whoosh(0,.26,.06,900,3800);bell(N.C6,.12,.35,.1);bell(N.G6,.2,.45,.08)},
  guideDone:()=>{whoosh(0,.42,.09,300,3200);[N.C6,N.E6,N.G6].forEach((f,i)=>bell(f,.1+i*.07,.5,.11));sparkle(.32,5,.04)},
  coachPop:()=>{pluck(N.G5,0,.06,.07);pluck(N.D6,.035,.07,.05)},
  meet:()=>{thud(110,0,.45,.2);whoosh(.04,.7,.12,180,2800);[N.G5,N.C6,N.E6,N.G6].forEach((f,i)=>bell(f,.42+i*.08,.6,.12));sparkle(.7,7,.04)},
  pledge1:()=>pluck(N.C6,0,.09,.07),pledge2:()=>pluck(N.E6,0,.09,.08),pledge3:()=>pluck(N.G6,0,.09,.09),
  pledgeDone:()=>{bell(N.C6,0,.5,.14);bell(N.E6,.06,.55,.13);bell(N.G6,.12,.7,.12);sparkle(.16,6,.045)},
  dawn:()=>{whoosh(0,.9,.12,160,3000);[N.C5,N.G5,N.C6,N.E6,N.G6].forEach((f,i)=>bell(f,.35+i*.11,.9,.12));[N.C6,N.G6].forEach(f=>bell(f,1.0,2.2,.07));sparkle(.9,10,.045)}
 };
 SOUNDS.combo=SOUNDS.combo3;SOUNDS.correct2=SOUNDS.correct;SOUNDS.correct3=SOUNDS.correct;

 // Same rules as the engine: no sound when the setting is off or the app is hidden, and a click
 // or repeat right after another sound is dropped.
 let lastAt=-Infinity,lastKind='';
 function play(kind='click'){
  if(!enabled())return false;
  // Starting a lesson without enough energy plays wrong before the energy sheet opens; the sheet
  // has its own sad cue (energyOut), so the wrong is dropped when the sheet follows.
  if(kind==='wrong'&&!document.getElementById('lesson')?.classList.contains('active')){
   setTimeout(()=>{if(!document.getElementById('energyModal')?.classList.contains('show'))voice('wrong')},50);return true}
  return voice(kind);
 }
 function voice(kind){
  const now=Date.now();
  if(now-lastAt<65&&(kind==='click'||kind==='tick'||kind===lastKind))return false;
  if(kind==='click'&&now-lastAt<160)return false;
  lastAt=now;lastKind=kind;
  // The engine plays unlock when a chest opens; the chest's own sound fits it better.
  if(kind==='unlock'&&document.querySelector('dialog.v670-reward[open] .v670-card.opened'))kind='chest';
  const fn=SOUNDS[kind]||SOUNDS.reward;
  try{const c=ensure();if(!c)return false;
   if(c.state==='suspended'){c.resume().then(()=>{try{fn()}catch(_){}}).catch(()=>{});return true}
   fn();return true}catch(_){return false}
 }
 function stop(){try{if(master&&ctx){const t=ctx.currentTime;master.gain.cancelScheduledValues(t);master.gain.setTargetAtTime(.0001,t,.03);setTimeout(()=>{if(master)master.gain.setTargetAtTime(.6,ctx.currentTime,.05)},400)}}catch(_){}}

 function install(){
  const S=window.DEENSound;
  if(!S){setTimeout(install,300);return}
  if(S.__dsSound)return;
  const base={play:S.play,stop:S.stop};
  S.play=play;
  S.stop=()=>{stop();try{base.stop?.()}catch(_){}};
  S.settingsChanged=()=>{if(!enabled())S.stop()};
  S.__dsSound=true;
 }
 install();

 // The micro sounds the v7.3.3 layer played from its own (now muted) engine, on the same events:
 // choosing an answer, a matched / mismatched pair, dropping a sequence block, opening a chest.
 const sfx=kind=>{try{window.DEENSound?.play?.(kind)}catch(_){}};
 document.addEventListener('click',e=>{
  const el=e.target.closest?.('#answerArea .v710-word-chip,#answerArea .v710-decision,#answerArea .v710-clue,#answerArea .v710-listen-option,#answerArea .v710-binary button,#answerArea .fill-choice,#answerArea .option,#answerArea .v858-odd-card,#answerArea .v1017-card:not(.matched)');
  if(el&&!el.disabled)sfx('select');
  // Onboarding picks: a language, an age, daily minutes; the companion gets a pop.
  const pick=e.target.closest?.('#deenLanguageGate [data-locale],#v998Onboarding .v998-choice,#v998Onboarding .v998-animal');
  if(pick&&!pick.disabled)sfx(pick.classList.contains('v998-animal')?'pop':'select');
  const chest=e.target.closest?.('[data-v670-open],.v670-open-btn,.v670-chest-card button,#v670ChestOpen');
  if(chest&&!chest.disabled)sfx('chest');
 },{capture:true});
 document.addEventListener('drop',e=>{if(e.target.closest?.('.v710-builder-piece,.v710-builder-zone'))sfx('snap')},{capture:true});
 const watchMatches=()=>{
  const lesson=document.getElementById('lesson');if(!lesson){setTimeout(watchMatches,300);return}
  // The engine rewrites a card's classes more than once per pair; one sound per moment.
  let heardAt=0;
  new MutationObserver(records=>{
   for(const r of records){
    if(Date.now()-heardAt<300)break;
    const el=r.target;if(!el.classList?.contains('v710-match-card')&&!el.classList?.contains('v1017-card'))continue;
    const had=String(r.oldValue||'').split(/\s+/);
    if(el.classList.contains('matched')&&!had.includes('matched')){sfx('snap');heardAt=Date.now()}
    else if((el.classList.contains('error')&&!had.includes('error'))||(el.classList.contains('wrong')&&!had.includes('wrong'))){sfx('softWrong');heardAt=Date.now()}
   }
  }).observe(lesson,{subtree:true,attributes:true,attributeFilter:['class'],attributeOldValue:true});
 };
 watchMatches();
 window.DEEN_DS_SOUND=Object.freeze({version:'ds-sound-1',play,kinds:Object.keys(SOUNDS),context:()=>{try{return ensure()}catch(_){return null}}});
})();

/* Background music: one seamless loop, quiet under everything else.
   - On by default, switch in Settings ("Background music"), stored in state.settings.music.
   - Silent in the Qur'an section (Arabic, surahs, recitation) and while any recording or narration plays.
   - Ducked during lessons; paused when the app is hidden.
   - Web Audio buffer loop, so there is no gap at the loop point (an <audio loop> leaves one).
   The track is temporary; replacing it is replacing assets/audio/music-loop.{m4a,mp3} and LOOP_LEN. */
(()=>{
 'use strict';
 if(window.DEEN_MUSIC)return;
 const LOOP_LEN=149.3334,BASE=.5,DUCK=.32,FADE=.9;
 const LABEL={tr:'Arka plan müziği',en:'Background music',de:'Hintergrundmusik',fr:'Musique de fond',ar:'موسيقى الخلفية',es:'Música de fondo'};
 const lang=()=>{try{return window.DEEN_APP_LOCALE?.get?.()||'tr'}catch(_){return 'tr'}};
 const auto=(()=>{try{return navigator.webdriver===true&&localStorage.getItem('deen_music_test')!=='1'}catch(_){return false}})();
 const app=()=>{try{return state}catch(_){return null}};
 const wanted=()=>{const s=app();return !!s&&!!s.settings&&s.settings.music!==false};
 let ctx=null,gain=null,src=null,buf=null,loading=null,started=false,target=-1,el=null,err='',shared=false;
 const vis=el=>!!el&&el.getClientRects().length>0&&getComputedStyle(el).visibility!=='hidden';
 function quranOpen(){return !!document.getElementById('leagueScreen')?.classList.contains('active')}
 function lessonOpen(){const l=document.getElementById('lesson');return !!l&&(l.classList.contains('active')||vis(l))}
 function otherAudio(){
  try{if(window.speechSynthesis&&speechSynthesis.speaking)return true}catch(_){}
  for(const m of document.querySelectorAll('audio,video'))if(m!==el&&!m.paused&&!m.ended&&!m.muted&&m.volume>0)return true;
  return false;
 }
 function level(){
  if(!wanted()||document.hidden||quranOpen()||otherAudio())return 0;
  return lessonOpen()?BASE*DUCK:BASE;
 }
 async function load(){
  if(buf)return buf;if(loading)return loading;
  loading=(async()=>{
   for(const f of ['assets/audio/music-loop.m4a','assets/audio/music-loop.mp3']){
    try{const r=await fetch(f);if(!r.ok){err='fetch '+r.status;continue}const ab=await r.arrayBuffer();buf=await new Promise((ok,no)=>ctx.decodeAudioData(ab,ok,no));if(buf)return buf}catch(e){err='decode '+(e&&(e.name||e.message)||e)}
   }
   return null;
  })();
  return loading;
 }
 function ensure(){
  if(ctx)return ctx;
  // Share the interface sounds' context: it is the one iOS already lets play. A second context is only a fallback.
  try{const c=window.DEEN_DS_SOUND&&window.DEEN_DS_SOUND.context&&window.DEEN_DS_SOUND.context();if(c){ctx=c;shared=true}}catch(_){}
  if(!ctx){let A=window.AudioContext||window.webkitAudioContext;if(!A){err='no AudioContext';return null}
   // The sound layer above mutes every later AudioContext class; the music needs the real one.
   if(A.__dsMuted)A=Object.getPrototypeOf(A);
   try{ctx=new A()}catch(e){err='ctx '+(e&&e.name);return null}}
  gain=ctx.createGain();gain.gain.value=0;gain.connect(ctx.destination);return ctx;
 }
 async function begin(){
  if(started||src||auto||!wanted())return;started=true;
  const c=ensure();if(!c){started=false;return}
  try{if(c.state==='suspended')c.resume()}catch(_){}
  const b=await load();
  if(src)return;
  if(!b){
   // Decoding failed: stream the file through an <audio> element into the same gain node.
   try{if(!el){el=new Audio('assets/audio/music-loop.mp3');el.loop=true;el.preload='auto';el.setAttribute('playsinline','');c.createMediaElementSource(el).connect(gain)}
    await el.play();src=el;target=-1;tick();return}catch(e){err+=' · audio '+(e&&e.name);started=false;return}
  }
  // Encoders pad the start (AAC priming, MP3 delay): the loop starts at the first real sample.
  const d=b.getChannelData(0);let lead=0;const lim=Math.min(d.length,Math.floor(b.sampleRate*.12));while(lead<lim&&Math.abs(d[lead])<1e-4)lead++;
  const ls=lead/b.sampleRate,le=Math.min(b.duration,ls+LOOP_LEN);
  src=c.createBufferSource();src.buffer=b;src.loop=true;src.loopStart=ls;src.loopEnd=le;src.connect(gain);src.start(0,ls);
  target=-1;tick();
 }
 function tick(){
  if(!ctx||!gain)return;
  const v=level();if(v===target)return;target=v;
  const t=ctx.currentTime;try{gain.gain.cancelScheduledValues(t);gain.gain.setValueAtTime(gain.gain.value,t);gain.gain.linearRampToValueAtTime(v,t+(v>gain.gain.value?FADE*1.6:FADE))}catch(_){}
  if(v===0&&document.hidden){setTimeout(()=>{if(document.hidden&&ctx.state==='running')ctx.suspend().catch(()=>{})},FADE*1000+100)}
  else if(v>0&&ctx.state==='suspended')ctx.resume().catch(()=>{});
 }
 function set(on){const s=app();if(!s)return;s.settings=s.settings||{};s.settings.music=!!on;try{saveState()}catch(_){}if(on)begin().then(tick);else tick()}
 // iOS only lets audio start inside a finished touch (touchend / click), not on touchstart or pointerdown.
 // Every such touch makes sure the context is running and the loop has started; a failed first try is retried.
 function unlock(){
  if(auto||!wanted())return;
  const c=ensure();if(!c)return;
  if(c.state!=='running'){
   try{c.resume()}catch(_){}
   // A silent one-sample buffer played inside the touch wakes WebKit's audio output.
   try{const b=c.createBuffer(1,1,22050),s=c.createBufferSource();s.buffer=b;s.connect(c.destination);s.start(0)}catch(_){}
  }
  if(el&&src===el&&el.paused)el.play().catch(()=>{});
  if(!src){started=false;begin()}else{target=-1;tick()}
 }
 for(const ev of ['touchend','click','keydown'])document.addEventListener(ev,unlock,{capture:true,passive:true});
 document.addEventListener('visibilitychange',tick);
 document.addEventListener('play',()=>setTimeout(tick,30),true);
 for(const ev of ['pause','ended'])document.addEventListener(ev,()=>setTimeout(tick,60),true);
 setInterval(tick,700);
 // Settings: a switch right under "Interface sounds".
 function addSwitch(){
  const body=document.getElementById('v5SheetBody');if(!body)return;
  const snd=body.querySelector('input[onchange*="state.settings.sound"]');if(!snd)return;
  const row=snd.closest('label');if(!row)return;
  let mine=body.querySelector('label[data-deen-music]');
  if(!mine){mine=document.createElement('label');mine.className=row.className;mine.dataset.deenMusic='1';
   mine.innerHTML='<span></span><input type="checkbox">';row.after(mine);
   mine.querySelector('input').addEventListener('change',e=>set(e.target.checked))}
  const t=LABEL[lang()]||LABEL.tr,sp=mine.querySelector('span'),inp=mine.querySelector('input');
  if(sp.textContent!==t)sp.textContent=t;if(inp.checked!==wanted())inp.checked=wanted();
 }
 const watch=()=>{const sh=document.getElementById('v5Sheet');if(!sh)return setTimeout(watch,400);new MutationObserver(()=>{try{addSwitch()}catch(_){}}).observe(sh,{childList:true,subtree:true})};
 watch();
 window.DEEN_MUSIC=Object.freeze({version:'music-1',start:begin,set,level,state:()=>({started,playing:!!src,shared,err,mode:src?(src===el?'audio':'webaudio'):'',ctx:ctx&&ctx.state,gain:gain?+gain.gain.value.toFixed(3):0,target,loaded:!!buf,wanted:wanted()})});
})();

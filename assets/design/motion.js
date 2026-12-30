/* M0 — motion system, M1 — the answer moment, M2 — in-lesson flow (behaviour half; the look is motion.css).
   - No vibration on answers: the product decision is motion and sound there (unit scenes below add soft haptics).
   - Marks the combo level on #lesson so the progress bar turns gold from 3 in a row.
   - Makes the mascot hop only when the engine shows its combo-milestone mascot.
   - Pops the check button when it becomes available and shines the progress bar when it moves.
   - At every section end the learner's own companion celebrates, with a burst of confetti.
   Everything reacts to the engine's own DOM; no lesson logic or timing changes. */
(()=>{
 'use strict';
 if(window.DEEN_DS_MOTION)return;
 try{if(navigator.vibrate)Object.defineProperty(navigator,'vibrate',{configurable:true,value:()=>false})}catch(_){}

 const root=document.documentElement;
 const reduced=()=>root.classList.contains('v5-reduce')||matchMedia('(prefers-reduced-motion: reduce)').matches;
 const scale=()=>reduced()?0:1;
 const appState=()=>{try{return state||{}}catch(_){return{}}};
 const lessonSession=()=>{try{return session||null}catch(_){return null}};
 const companion=()=>String(appState().profile?.companion||'owl').replace(/[^a-z]/g,'')||'owl';
 // Forcing a layout to replay an animation is costly on slow phones; it is only needed when the
 // class is already on.
 const restart=(el,cls)=>{if(!el.classList.contains(cls)){el.classList.add(cls);return}el.classList.remove(cls);void el.offsetWidth;el.classList.add(cls)};
 // Sounds go through the engine's DEENSound, so the sound setting and its rules apply (sound.js).
 const sfx=kind=>{try{window.DEENSound?.play?.(kind)}catch(_){}};

 // ---- iPhone text size ----
 // Settings > Display > Text Size (Dynamic Type) also sizes the app's text. The system body font follows that setting:
 // 17 px is the default. Text only grows, up to 130 % (115 % on the narrowest screens), so every screen keeps its layout;
 // titles that are large already and tight labels stay as they are (motion.css, ds-text-lg). Elsewhere the font is unknown
 // and nothing changes. `deen_text_scale` (for tests) stands in for the system value.
 const TEXT_MAX=1.3;
 let textScale=1;
 function applyTextSize(){
  let px=17;
  try{const t=Number(localStorage.getItem('deen_text_scale'));
   if(t>0)px=17*t;
   else if(window.CSS&&CSS.supports('font','-apple-system-body')&&document.body&&matchMedia('(pointer:coarse)').matches){const p=document.createElement('span');p.style.cssText='position:absolute;visibility:hidden;font:-apple-system-body';document.body.append(p);px=parseFloat(getComputedStyle(p).fontSize)||17;p.remove()}
  }catch(_){}
  const k=Math.round(Math.max(1,Math.min(innerWidth<360?1.15:TEXT_MAX,px/17))*100)/100;if(k===textScale)return;textScale=k;
  const v=k===1?'':Math.round(k*100)+'%';root.style.setProperty('-webkit-text-size-adjust',v);root.style.setProperty('text-size-adjust',v);
  root.classList.toggle('ds-text-lg',k>1.05);root.style.setProperty('--ds-text-k',String(k));
 }
 if(document.body)applyTextSize();else document.addEventListener('DOMContentLoaded',applyTextSize,{once:true});
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)applyTextSize()});

 // ---- Confetti (canvas, transform-free) ----
 function confetti(host){
  if(!scale())return;
  const cv=document.createElement('canvas');cv.className='ds-confetti';cv.setAttribute('aria-hidden','true');host.append(cv);
  const r=cv.getBoundingClientRect(),d=Math.min(2,devicePixelRatio||1);cv.width=r.width*d;cv.height=r.height*d;
  const g=cv.getContext('2d');
  // Kept light for slow phones: 84 pieces, one transform per piece (no save/restore), and steps
  // scaled by elapsed time so a slower frame rate does not stretch the burst.
  const colors=['#3fd7ad','#ffd27a','#f39b8f','#7cc8f2','#ffffff','#e9cf93'],parts=[];
  for(const x of [r.width*.28,r.width*.72])for(let k=0;k<42;k++){const a=-Math.PI/2+(Math.random()-.5)*1.6,v=6+Math.random()*7;
   parts.push({x,y:r.height*.32,vx:Math.cos(a)*v,vy:Math.sin(a)*v,r:4+Math.random()*4,c:colors[k%colors.length],rot:Math.random()*6,vr:(Math.random()-.5)*.3,life:90+Math.random()*50})}
  let last=0;
  const tick=t=>{const k=last?Math.min(3,(t-last)/16.7):1;last=t;
   g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,cv.width,cv.height);let alive=0;
   if(document.hidden){cv.remove();return}
   for(const p of parts){if((p.life-=k)<=0)continue;alive++;p.vy+=.22*k;p.x+=p.vx*k;p.y+=p.vy*k;p.rot+=p.vr*k;
    const c=Math.cos(p.rot)*d,s=Math.sin(p.rot)*d;g.setTransform(c,s,-s,c,p.x*d,p.y*d);
    g.globalAlpha=Math.min(1,p.life/20);g.fillStyle=p.c;g.fillRect(-p.r,-p.r*.5,p.r*2,p.r)}
   if(alive)requestAnimationFrame(tick);else cv.remove()};
  requestAnimationFrame(tick);
 }

 // ---- Section end ----
 let celebrated=null;
 // The companion card ("… seninle kutluyor!") is the mascot's place. Other result layers add it a
 // moment after the view opens, so placement is re-checked on every update; results without the
 // card keep the mascot at the top.
 function placeMascot(view){
  const card=view.querySelector('#v994ResultCompanion'),host=card||view;
  let img=view.querySelector('.ds-end-mascot');
  if(!img){
   img=new Image();img.className='ds-end-mascot';img.alt='';img.decoding='async';img.setAttribute('aria-hidden','true');
   const animal=companion();
   /* the sharp celebration picture first (300 px wide, in its outfit); the old 128-160 px one and the owl are the fallbacks */
   img.onerror=()=>{img.onerror=()=>{img.onerror=null;img.src='assets/companions/owl/owl_celebrate.png'};img.src='assets/companions/'+animal+'/'+animal+'_celebrate.png'};
   img.src='assets/companions/'+animal+'/'+animal+'_combo_5.webp';
  }
  if(img.parentElement!==host){host.prepend(img);restart(img,'ds-end-mascot')}
 }
 function celebrate(view){
  placeMascot(view);
  if(celebrated===view.dataset.dsRun)return;
  view.dataset.dsRun=celebrated=String(Date.now());
  restart(view.querySelector('.ds-end-mascot'),'ds-end-mascot');
  const ls=lessonSession(),n=ls?.questions?.length||0;if(!n||(Number(ls.correct)||0)/n>=.5)setTimeout(()=>confetti(document.getElementById('lesson')||document.body),420); // no party below the pass mark
  // One pop per stat tile as it lands (motion.css: XP 300 ms, correct 400 ms, combo 500 ms).
  [380,480,580].forEach(ms=>setTimeout(()=>sfx('pop'),scale()?ms:0));
 }

 // ---- Lesson observer ----
 let lastWidth='',lastCombo=-1,queued=false;const popped=new WeakSet();
 function sync(){
  queued=false;
  const lesson=document.getElementById('lesson');if(!lesson)return;
  const combo=Number(lessonSession()?.combo)||0;
  if(combo!==lastCombo){
   lastCombo=combo;if(combo>=3)lesson.setAttribute('data-ds-combo-hot','');else lesson.removeAttribute('data-ds-combo-hot');
   lesson.dataset.dsComboTier=String(combo>=10?3:combo>=5?2:combo>=3?1:0);
  }
  const bar=document.getElementById('v9914MiniProgress'),fill=bar?.firstElementChild;
  if(fill){const w=fill.style.width;if(w!==lastWidth){const grew=parseFloat(w)>parseFloat(lastWidth||'0');lastWidth=w;if(grew)restart(bar,'ds-shine')}}
  // The result sheet is anchored to the frame's bottom edge: keep the frame at the top while it is up.
  const feedback=document.getElementById('feedback'),frame=feedback?.parentElement;
  if(feedback?.classList.contains('show')&&frame){
   if(frame.scrollTop)frame.scrollTop=0;
   if(!frame.dataset.dsPinned){frame.dataset.dsPinned='1';frame.addEventListener('scroll',()=>{if(document.getElementById('feedback')?.classList.contains('show')&&frame.scrollTop)frame.scrollTop=0},{passive:true})}
  }
  const view=document.getElementById('resultView');
  if(view?.classList.contains('show'))celebrate(view);else if(view)delete view.dataset.dsRun;
 }
 const schedule=()=>{if(!queued){queued=true;requestAnimationFrame(sync)}};

 // ---- Combo milestone (3 and 5 in a row) ----
 const COMBO_SAY={
  tr:{3:'3 doğru üst üste!',5:'5 doğru! Durdurulamazsın!'},
  en:{3:'3 in a row!',5:'5 in a row! Unstoppable!'},
  ar:{3:'3 إجابات صحيحة متتالية!',5:'5 متتالية! لا يمكن إيقافك!'},
  de:{3:'3 richtig in Folge!',5:'5 in Folge! Nicht zu stoppen!'},
  fr:{3:'3 bonnes réponses d’affilée !',5:'5 d’affilée ! Inarrêtable !'}
 };
 function uiLang(){
  let code='';try{code=window.DEEN_APP_LOCALE?.get?.()||''}catch(_){}
  code=String(code||root.lang||'tr').slice(0,2).toLowerCase();return COMBO_SAY[code]?code:'tr';
 }
 function sheetHeight(){
  const f=document.getElementById('feedback');
  return f?.classList.contains('show')?Math.round(f.getBoundingClientRect().height):0;
 }
 function comboMoment(rise){
  const combo=Number(lessonSession()?.combo)||3,tier=combo>=5?5:3;
  const frame=rise.parentElement;
  // The sheet slides up and settles its text a moment after the grade; keep measuring while the
  // companion is on screen so it always stands on the sheet edge.
  const place=()=>{const h=sheetHeight();if(h&&frame)frame.style.setProperty('--ds-sheet-h',h+'px')};
  place();for(const ms of [120,260,420,650,900,1300])setTimeout(place,ms);
  if(!rise.querySelector('.ds-combo-say')){
   const say=document.createElement('div');say.className='ds-combo-say';say.textContent=COMBO_SAY[uiLang()][tier];rise.append(say);
  }
  const avatar=document.querySelector('#lesson .deen-character-question-avatar');if(avatar){restart(avatar,'ds-hop');setTimeout(()=>avatar.classList.remove('ds-hop'),700)}
 }

 // M2: the next question (or the first one, when a lesson opens) enters with .ds-q-in, kept for the
 // whole entrance because the engine's own -in class is removed after ~190 ms.
 let enterTimer=0;
 function enter(frame){
  if(!frame)return;restart(frame,'ds-q-in');clearTimeout(enterTimer);
  enterTimer=setTimeout(()=>frame.classList.remove('ds-q-in'),scale()?720:0);
 }
 const gained=(r,cls)=>r.target.classList?.contains(cls)&&!String(r.oldValue||'').split(/\s+/).includes(cls);

 function onMutations(records){
  for(const r of records){
   const t=r.target;
   if(r.type==='attributes'&&r.attributeName==='class'){
    if(t.classList.contains('question-frame')&&(gained(r,'gf520-question-in')||gained(r,'gf-question-in')))enter(t);
    else if(t.id==='lesson'&&gained(r,'active'))setTimeout(()=>enter(document.querySelector('#quizView .question-frame')),scale()?260:0);
   }
   // The engine's combo-milestone mascot appeared: it says the streak out loud, stands on the result
   // sheet, and the question mascot hops with it.
   if(r.type==='childList')for(const n of r.addedNodes){
    const rise=n.nodeType===1&&(n.id==='deenDirectComboRise'?n:n.querySelector?.('#deenDirectComboRise'));
    if(rise)comboMoment(rise);
   }
   // A check button that just became available pops once. Some engine layers re-sync the button
   // on every input, so only a real disabled → enabled change counts, once per button.
   if(r.type==='attributes'&&r.attributeName==='disabled'&&r.oldValue!==null&&!t.disabled&&t.classList?.contains('template-action')&&!popped.has(t)){popped.add(t);restart(t,'ds-ready')}
  }
  schedule();
 }
 function install(){
  const lesson=document.getElementById('lesson');
  if(!lesson){setTimeout(install,300);return}
  new MutationObserver(onMutations).observe(lesson,{childList:true,subtree:true,attributes:true,attributeOldValue:true,attributeFilter:['class','style','disabled']});
  sync();
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',install,{once:true});else install();
 // ---- M4: path and header ----
 // Changes made while a lesson covers the path (new current stop, XP, streak, energy) are kept
 // and played once the path is on screen.
 // An offer, streak or reward dialog over the path also hides it.
 const overlayOpen=()=>[...document.querySelectorAll('dialog[open],[aria-modal="true"]')].some(d=>d.getClientRects().length&&getComputedStyle(d).visibility!=='hidden');
 const homeVisible=()=>document.getElementById('learnScreen')?.classList.contains('active')&&!document.getElementById('lesson')?.classList.contains('active')&&!overlayOpen();
 // Boot writes the saved values into the header and path; that is not progress, so the first
 // seconds only record a baseline.
 const bootAt=Date.now(),settling=()=>Date.now()-bootAt<2500;
 let lastStop=null,pendingStop=null,waitTimer=0,visibleSince=0;const pendingCounts=new Map(),lastCounts=new Map(),counting=new Set();
 function syncHome(){
  const cur=document.querySelector('#v5Paths .lp-stop.current');
  if(cur){if(lastStop&&cur.id!==lastStop&&!settling())pendingStop={from:lastStop,to:cur.id};lastStop=cur.id}
  for(const id of ['xpTop','streakTop','energyTop']){
   const el=document.getElementById(id);if(!el||counting.has(id))continue;
   const text=el.textContent.trim();if(!/^\d+$/.test(text))continue;
   const v=Number(text),prev=lastCounts.get(id);lastCounts.set(id,v);
   if(prev!=null&&prev!==v&&!settling()){const p=pendingCounts.get(id);pendingCounts.set(id,{from:p?p.from:prev,to:v})}
  }
  // Dialogs close outside the observed trees, so a pending moment checks back until it can play.
  // The path must also have been on screen for a moment: offer or streak dialogs open ~0.5–1 s
  // after a lesson closes, and the moment should not play underneath them.
  const pending=pendingStop||pendingCounts.size;
  if(!homeVisible()){visibleSince=0;if(pending&&!waitTimer)waitTimer=setTimeout(()=>{waitTimer=0;scheduleHome()},400);return}
  if(pending&&!visibleSince)visibleSince=Date.now();
  if(pending&&Date.now()-visibleSince<700){if(!waitTimer)waitTimer=setTimeout(()=>{waitTimer=0;scheduleHome()},250);return}
  if(!streakChecked&&checkStreakOnOpen())return;
  // A longer streak (the day's first lesson) gets its own moment first; the rest waits for it.
  // A streak that restarted after a lesson gets the gentle "ended" moment instead.
  const streak=pendingCounts.get('streakTop');
  if(streak&&streakShownFor!==streak.to&&(streak.to>streak.from||(streak.from>=2&&streak.to<=1))){
   streakShownFor=streak.to;remember.set('ds-streak-last',String(streak.to));
   streakMoment(streak.from,streak.to,streak.to>streak.from?'up':'lost');return}
  if(pendingStop){
   const {from,to}=pendingStop;pendingStop=null;
   if(scale()){
    const done=document.getElementById(from),next=document.getElementById(to);
    if(done){restart(done,'ds-stop-done');sfx('stamp')}
    setTimeout(()=>{const n=document.getElementById(to);if(!n)return;restart(n,'ds-stop-unlock');sfx('pathUnlock');try{n.scrollIntoView({block:'center',behavior:'smooth'})}catch(_){}},320);
    setTimeout(()=>{document.getElementById(from)?.classList.remove('ds-stop-done');document.getElementById(to)?.classList.remove('ds-stop-unlock')},2400);
   }
  }
  for(const [id,{from,to}] of pendingCounts){
   pendingCounts.delete(id);
   if(id==='xpTop'&&to>from&&scale())flyXp(()=>tick(id,from,to));else tick(id,from,to);
  }
 }
 // Earned XP flies to the header counter as a handful of gold stars; the count starts as the
 // first one lands, and each landing ticks.
 function flyXp(done){
  const target=document.getElementById('xpTop')?.closest('.stat')||document.getElementById('xpTop');
  if(!target){done();return}
  const t=target.getBoundingClientRect(),tx=t.left+t.width/2,ty=t.top+t.height/2,ox=innerWidth/2,oy=innerHeight*.62;
  let landed=0;
  for(let i=0;i<7;i++){
   const s=document.createElement('span');s.className='ds-xp-orb';s.setAttribute('aria-hidden','true');
   s.style.left=ox+'px';s.style.top=oy+'px';document.body.append(s);
   const sx=(i-3)*26,sy=-30-Math.abs(i-3)*8,dx=tx-ox,dy=ty-oy;
   const a=s.animate([{transform:'translate(-50%,-50%) scale(.3)',opacity:0},{transform:`translate(calc(-50% + ${sx}px),calc(-50% + ${sy}px)) scale(1.1)`,opacity:1,offset:.3},{transform:`translate(calc(-50% + ${dx}px),calc(-50% + ${dy}px)) scale(.55)`,opacity:.9}],{duration:720,delay:i*60,easing:'cubic-bezier(.5,0,.75,.4)',fill:'both'});
   a.onfinish=()=>{s.remove();landed++;sfx('tick');restart(target,'ds-count-up');if(landed===1)done()};
  }
 }
 // Header counters tick from the old to the new value; the final text is the engine's own.
 function tick(id,from,to){
  const el=document.getElementById(id),stat=el?.closest('.stat');if(!el||!stat)return;
  const up=to>from;restart(stat,up?'ds-count-up':'ds-count-down');setTimeout(()=>stat.classList.remove('ds-count-up','ds-count-down'),500);
  if(!up||!scale()||id==='energyTop')return;
  const final=el.textContent,dur=Math.min(900,280+(to-from)*12),t0=performance.now();counting.add(id);
  let written=el.textContent=String(from);
  const step=now=>{
   if(!el.isConnected||el.textContent!==written){counting.delete(id);return}
   const k=Math.min(1,Math.max(0,(now-t0)/dur)),before=written;written=el.textContent=k>=1?final:String(Math.round(from+(to-from)*ease(k)));
   if(written!==before)sfx('tick');
   if(k<1)requestAnimationFrame(step);else counting.delete(id);
  };
  requestAnimationFrame(step);
 }
 const ease=k=>1-Math.pow(1-k,3);
 let homeQueued=false;
 const scheduleHome=()=>{if(!homeQueued){homeQueued=true;requestAnimationFrame(()=>{homeQueued=false;syncHome()})}};
 function installHome(){
  const learn=document.getElementById('learnScreen'),stats=document.querySelector('.app-header .stats');
  if(!learn||!stats){setTimeout(installHome,300);return}
  const watch=new MutationObserver(scheduleHome);
  watch.observe(learn,{childList:true,subtree:true,attributes:true,attributeFilter:['class']});
  watch.observe(stats,{childList:true,subtree:true,characterData:true});
  const lesson=document.getElementById('lesson');if(lesson)watch.observe(lesson,{attributes:true,attributeFilter:['class']});
  syncHome();setTimeout(scheduleHome,2700);
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',installHome,{once:true});else installHome();

 // ---- Matching, sequence and typed answers ----
 // A finished matching board waves once the last pair has popped; the counter bumps on each pair.
 // A sequence block springs in only when it is new to the answer row (reordering keeps still),
 // and a block sent back pops its bank chip. Each keystroke in a typed answer pulses the field.
 // The engine may redraw the whole row and bank on each tap, so blocks and chips are compared by
 // their text with the previous state of the same question rather than by element.
 let seqKey=null,seqPieces=[],seqOff=[];
 function syncSequence(){
  const area=document.getElementById('answerArea'),zone=area?.querySelector('.v710-builder-zone'),ss=lessonSession();
  const key=zone&&ss?ss.index+':'+(ss.questions?.[ss.index]?.id||''):null;
  const pieces=zone?[...zone.querySelectorAll('.v710-builder-piece')]:[],off=[...(area?.querySelectorAll('.ds-order .v710-word-chip')||[])];
  const pieceTexts=pieces.map(x=>x.textContent),offTexts=off.filter(x=>x.disabled).map(x=>x.textContent);
  if(key&&key===seqKey&&scale()){
   const left=[...seqPieces];for(const piece of pieces){const i=left.indexOf(piece.textContent);if(i>=0)left.splice(i,1);else restart(piece,'ds-piece-in')}
   const was=[...seqOff];for(const chip of off){const i=was.indexOf(chip.textContent);if(i<0)continue;was.splice(i,1);if(!chip.disabled)restart(chip,'ds-chip-back')}
  }
  seqKey=key;seqPieces=pieceTexts;seqOff=offTexts;
 }
 let seqQueued=false;
 function onAnswers(records){
  for(const r of records){
   const el=r.target;
   if(r.type==='characterData'||(r.type==='childList'&&el.classList?.contains('v1017-count'))){
    const c=el.nodeType===3?el.parentElement:el;if(c?.classList.contains('v1017-count')&&scale())restart(c,'ds-bump');continue}
   if(!seqQueued&&(r.type==='childList'||r.attributeName==='disabled')&&el.closest?.('#answerArea')){seqQueued=true;requestAnimationFrame(()=>{seqQueued=false;syncSequence()})}
   if(r.attributeName==='class'&&el.classList.contains('v1017-card')&&el.classList.contains('matched')&&!String(r.oldValue||'').split(/\s+/).includes('matched')){
    const board=el.closest('.v1017-board');
    if(board&&!board.querySelector('.v1017-card:not(.matched)')&&!board.classList.contains('ds-all-matched'))setTimeout(()=>{if(board.isConnected&&scale())restart(board,'ds-all-matched')},420);
   }
  }
 }
 function installAnswers(){
  const lesson=document.getElementById('lesson');if(!lesson){setTimeout(installAnswers,300);return}
  new MutationObserver(onAnswers).observe(lesson,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['class','disabled'],attributeOldValue:true});
  lesson.addEventListener('input',e=>{const w=e.target.closest?.('.fill-input-wrap');if(w&&scale())restart(w,'ds-key')});
  lesson.addEventListener('animationend',e=>{const t=e.target;if(t.classList?.contains('ds-key'))t.classList.remove('ds-key')});
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',installAnswers,{once:true});else installAnswers();

 // ---- Lesson start ----
 // A tapped path stop presses in; the stage intro's start button sends a wave of light from where
 // it was tapped, and the lesson zooms in with the start sound. The engine's own flow is untouched.
 let launchAt=0,energyMark=NaN;
 // The spent energy floats up from the lesson's energy pill, which dips.
 function energySpent(spent){
  const pill=document.getElementById('v9916MiniEnergy');if(!pill||!pill.getClientRects().length)return;
  sfx('spend');if(!scale())return;
  restart(pill,'ds-energy-dip');setTimeout(()=>pill.classList.remove('ds-energy-dip'),450);
  const r=pill.getBoundingClientRect(),chip=document.createElement('span');chip.className='ds-energy-spend';chip.setAttribute('aria-hidden','true');
    // Just left of and below the pill: the account button can sit over the pill's right side.
  chip.textContent='−'+spent;chip.style.left=Math.round(r.left-14)+'px';chip.style.top=Math.round(r.bottom+6)+'px';
  document.body.append(chip);setTimeout(()=>chip.remove(),1200);
 }
 // Running out of energy gets a soft, sad cue as the hearts drain.
 function installEnergy(){
  const modal=document.getElementById('energyModal');if(!modal){setTimeout(installEnergy,300);return}
  new MutationObserver(records=>{
   for(const r of records)if(modal.classList.contains('show')&&!String(r.oldValue||'').split(/\s+/).includes('show'))setTimeout(()=>{if(modal.classList.contains('show')&&modal.querySelector('.v624-heart-row'))sfx('energyOut')},80);
  }).observe(modal,{attributes:true,attributeFilter:['class'],attributeOldValue:true});
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',installEnergy,{once:true});else installEnergy();
 function installStart(){
  const paths=document.getElementById('v5Paths'),lesson=document.getElementById('lesson');
  if(!paths||!lesson){setTimeout(installStart,300);return}
  paths.addEventListener('pointerdown',e=>{const n=e.target.closest?.('.lp-stop .lp-node,.lp-stop .deen-stage-card');if(n&&scale())restart(n,'ds-press')});
  paths.addEventListener('animationend',e=>{if(e.target.classList?.contains('ds-press'))e.target.classList.remove('ds-press')});
  document.addEventListener('click',e=>{
   const b=e.target.closest?.('.deen-intro-dialog .deen-stage-intro .v5-primary');if(!b)return;
   launchAt=Date.now();if(!scale())return;
   const r=b.getBoundingClientRect(),w=document.createElement('div');w.className='ds-launch';w.setAttribute('aria-hidden','true');
   w.style.setProperty('--ds-x',Math.round(r.left+r.width/2)+'px');w.style.setProperty('--ds-y',Math.round(r.top+r.height/2)+'px');
   document.body.append(w);setTimeout(()=>w.remove(),700);
  },{capture:true});
  // Energy as it was at the last tap, so a lesson that opens can show what it cost.
  document.addEventListener('pointerdown',()=>{energyMark=Number(appState().energy)},{capture:true,passive:true});
  new MutationObserver(records=>{
   for(const r of records){
    if(!lesson.classList.contains('active')||String(r.oldValue||'').split(/\s+/).includes('active'))continue;
    const spent=energyMark-Number(appState().energy);energyMark=NaN;
    if(spent>0)setTimeout(()=>energySpent(spent),520);
    if(Date.now()-launchAt<2000)sfx('start');
    if(scale()){restart(lesson,'ds-lesson-zoom');setTimeout(()=>lesson.classList.remove('ds-lesson-zoom'),420)}
   }
  }).observe(lesson,{attributes:true,attributeFilter:['class'],attributeOldValue:true});
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',installStart,{once:true});else installStart();

 // ---- Leaving a lesson ----
 // The exit button used the browser's plain confirm box. Our own sheet asks instead, with the
 // companion looking sad; the engine's exit still runs (its confirm is answered for it).
 const EXIT_SAY={
  tr:{title:'Gerçekten ayrılıyor musun?',body:null,stay:'Öğrenmeye devam et',leave:'Dersi bırak'},
  en:{title:'Leaving already?',body:'Your answers are saved, but you won’t get the lesson reward. Spent energy isn’t refunded.',stay:'Keep learning',leave:'Quit lesson'},
  ar:{title:'هل ستغادر الآن؟',body:'ستُحفظ إجاباتك، لكنك لن تحصل على مكافأة الدرس، ولا تُسترد الطاقة المستهلكة.',stay:'واصل التعلّم',leave:'اترك الدرس'},
  de:{title:'Schon gehen?',body:'Deine Antworten werden gespeichert, aber du bekommst keine Lektionsbelohnung. Verbrauchte Energie wird nicht erstattet.',stay:'Weiterlernen',leave:'Lektion beenden'},
  fr:{title:'Tu pars déjà ?',body:'Tes réponses sont enregistrées, mais tu ne recevras pas la récompense de la leçon. L’énergie dépensée n’est pas rendue.',stay:'Continuer à apprendre',leave:'Quitter la leçon'}
 };
 let exitPass=false;
 function runExit(btn,answer){
  const native=window.confirm;let asked=null;
  window.confirm=m=>{asked=String(m??'');return answer};
  exitPass=true;try{btn.click()}finally{exitPass=false;window.confirm=native}
  return asked;
 }
 document.addEventListener('click',e=>{
  const btn=e.target.closest?.('#v9914ExitLesson');if(!btn||exitPass)return;
  e.preventDefault();e.stopImmediatePropagation();
  // Ask the engine first with "no": if it wants a confirmation, show ours; if not, it already left.
  const asked=runExit(btn,false);if(asked==null)return;
  const say=EXIT_SAY[uiLang()],d=document.createElement('dialog');d.className='ds-exit';d.setAttribute('aria-labelledby','dsExitTitle');
  d.innerHTML='<div class="ds-exit-card"><img class="ds-exit-pet" alt="" aria-hidden="true" decoding="async"><h2 id="dsExitTitle"></h2><p></p><button type="button" class="ds-exit-stay"></button><button type="button" class="ds-exit-leave"></button></div>';
  const pet=companion();d.querySelector('img').src='assets/companions/'+pet+'/'+pet+'_try_again.png';
  d.querySelector('h2').textContent=say.title;// The engine's text opens with the same question the title asks; only its explanation is kept.
  d.querySelector('p').textContent=say.body||asked.replace(/^[^?]*\?\s*/,'')||asked;
  d.querySelector('.ds-exit-stay').textContent=say.stay;d.querySelector('.ds-exit-leave').textContent=say.leave;
  const close=()=>{try{d.close()}catch(_){}d.remove()};
  d.querySelector('.ds-exit-stay').addEventListener('click',()=>{sfx('pop');close()});
  d.querySelector('.ds-exit-leave').addEventListener('click',()=>{close();runExit(btn,true)});
  d.addEventListener('cancel',ev=>{ev.preventDefault();close()});
  (document.getElementById('phone')||document.body).append(d);
  try{d.showModal()}catch(_){d.remove();runExit(btn,true);return}
  d.querySelector('.ds-exit-stay').focus({preventScroll:true});sfx('softWrong');
 },{capture:true});

 // ---- Surah listening ----
 // The chapter player keeps its audio to itself, so playback is noticed when any media starts
 // while the surah card is playing; its progress fills a line along the card. Read only.
 const nativePlay=HTMLMediaElement.prototype.play;
 const followed=new WeakSet();
 HTMLMediaElement.prototype.play=function(){
  try{if(!followed.has(this)&&document.querySelector('.deen-qchapter')){followed.add(this);
   const media=this,paint=()=>{const card=document.querySelector('.deen-qchapter');if(!card)return;
    const p=media.duration&&!media.ended?Math.min(1,media.currentTime/media.duration):0;
    const v=p.toFixed(3);if(card.style.getPropertyValue('--ds-p')!==v)card.style.setProperty('--ds-p',v)};
   media.addEventListener('timeupdate',paint);media.addEventListener('ended',paint);media.addEventListener('pause',()=>setTimeout(paint,60))}}catch(_){}
  return nativePlay.apply(this,arguments);
 };

 // ---- Companion poses in the lesson ----
 // The question's companion shows its happy pose on every second correct answer and its
 // "try again" pose on the first wrong one and every second after; the combo figure covers
 // 3 and 5 in a row. The next question brings the idle pose back.
 let poseRights=0,poseWrongs=0,poseSession=null;
 function poseOn(kind){
  const img=document.querySelector('#lesson .deen-character-question-avatar img');if(!img)return;
  const src=img.getAttribute('src')||'';if(!/_lesson_idle\./.test(src))return;
  const next=src.replace('_lesson_idle.',kind==='right'?'_correct.':'_try_again.');
  /* swap only once the new picture has really loaded and decoded: a missing or broken file must never blank the character */
  const probe=new Image();
  probe.onload=()=>{if(img.isConnected&&img.getAttribute('src')===src){img.src=next;restart(img,kind==='right'?'ds-pose-joy':'ds-pose-sad')}};
  probe.onerror=()=>{};
  probe.src=next;
 }
 function onPoseFeedback(){
  const s=lessonSession();if(!s)return;
  if(s!==poseSession){poseSession=s;poseRights=0;poseWrongs=0;
   const pet=companion();for(const p of ['correct','try_again']){const i=new Image();i.src='assets/companions/'+pet+'/'+pet+'_'+p+'.png'}}
  const bad=document.getElementById('feedbackBox')?.classList.contains('bad');
  if(bad){poseWrongs++;if(poseWrongs%2===1)poseOn('wrong')}
  else{poseRights++;const combo=Number(s.combo)||0;if(poseRights%2===0&&combo!==3&&combo!==5)poseOn('right')}
 }
 function installPoses(){
  const fb=document.getElementById('feedback');if(!fb){setTimeout(installPoses,300);return}
  new MutationObserver(records=>{for(const r of records)if(fb.classList.contains('show')&&!String(r.oldValue||'').split(/\s+/).includes('show'))onPoseFeedback()})
   .observe(fb,{attributes:true,attributeFilter:['class'],attributeOldValue:true});
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',installPoses,{once:true});else installPoses();

 // ---- Living companion ----
 // Tapping the companion (lesson, result, profile, review) makes it jump with a pop.
 document.addEventListener('pointerdown',e=>{
  const img=e.target.closest?.('.dsp-avatar-slot img,.dsr-empty-art img,#lesson .deen-character-question-avatar img,#lesson #resultView.show .ds-end-mascot');
  if(!img||!scale())return;restart(img,'ds-alive-tap');sfx('pop');
  setTimeout(()=>img.classList.remove('ds-alive-tap'),600);
 },{capture:true,passive:true});

 // ---- Streak and chest moments ----
 const STREAK_SAY={
  tr:{title:n=>n+' günlük seri!',first:'Serin başladı! Yarın da gel, alev büyüsün.',more:'Her gün bir adım. Yarın da gel!',cta:'Devam et',locale:'tr-TR'},
  en:{title:n=>n+'-day streak!',first:'Your streak has started! Come back tomorrow to grow the flame.',more:'One step every day. See you tomorrow!',cta:'Continue',locale:'en-GB'},
  ar:{title:n=>'سلسلة '+n+' '+(n===1?'يوم':n<=10?'أيام':'يومًا')+'!',first:'بدأت سلسلتك! عد غدًا ليكبر اللهب.',more:'خطوة كل يوم. نراك غدًا!',cta:'متابعة',locale:'ar'},
  de:{title:n=>n+(n===1?' Tag':' Tage')+' in Folge!',first:'Deine Serie hat begonnen! Komm morgen wieder, damit die Flamme wächst.',more:'Jeden Tag ein Schritt. Bis morgen!',cta:'Weiter',locale:'de-DE'},
  fr:{title:n=>'Série de '+n+(n===1?' jour':' jours')+' !',first:'Ta série commence ! Reviens demain pour faire grandir la flamme.',more:'Un pas chaque jour. À demain !',cta:'Continuer',locale:'fr-FR'}
 };
 // A milestone day, a streak freeze that saved the streak, and a streak that ended.
 const STREAK_MORE={
  tr:{mile:'KİLOMETRE TAŞI',freezeTitle:'Seri koruman devrede!',freeze:n=>'Dün ara verdin ama '+n+' günlük serin korundu. Bugün devam et!',lostTitle:'Serin sona erdi',lostNew:'Sorun değil, yeni serin başladı. Yarın da gel!',lostIdle:'Sorun değil. Bugün bir ders yap, yeni serin başlasın!'},
  en:{mile:'MILESTONE',freezeTitle:'Streak freeze used!',freeze:n=>'You took yesterday off, but your '+n+'-day streak is safe. Keep going today!',lostTitle:'Your streak ended',lostNew:'No worries, a new streak has started. See you tomorrow!',lostIdle:'No worries. Do a lesson today to start a new streak!'},
  ar:{mile:'إنجاز جديد',freezeTitle:'حماية السلسلة فعّالة!',freeze:n=>'أخذت استراحة أمس، لكن سلسلتك ('+n+' '+(n===1?'يوم':n<=10?'أيام':'يومًا')+') محفوظة. واصل اليوم!',lostTitle:'انتهت سلسلتك',lostNew:'لا بأس، بدأت سلسلة جديدة. نراك غدًا!',lostIdle:'لا بأس. أكمل درسًا اليوم لتبدأ سلسلة جديدة!'},
  de:{mile:'MEILENSTEIN',freezeTitle:'Serienschutz eingesetzt!',freeze:n=>'Gestern hast du pausiert, aber deine Serie von '+n+(n===1?' Tag':' Tagen')+' ist sicher. Mach heute weiter!',lostTitle:'Deine Serie ist vorbei',lostNew:'Kein Problem, eine neue Serie hat begonnen. Bis morgen!',lostIdle:'Kein Problem. Mach heute eine Lektion und starte eine neue Serie!'},
  fr:{mile:'NOUVEAU PALIER',freezeTitle:'Protection de série utilisée !',freeze:n=>'Tu as fait une pause hier, mais ta série de '+n+(n===1?' jour':' jours')+' est protégée. Continue aujourd’hui !',lostTitle:'Ta série est terminée',lostNew:'Pas de souci, une nouvelle série a commencé. À demain !',lostIdle:'Pas de souci. Fais une leçon aujourd’hui pour lancer une nouvelle série !'}
 };
 const STREAK_MILESTONES=[3,7,14,30,50,100,150,200,250,300,365,500,1000];
 let streakShownFor=null,streakMilestoneAt=0;
 const SNOWFLAKE='<svg class="ds-flame ds-ice" viewBox="0 0 120 140" aria-hidden="true"><g fill="none" stroke="#bfefff" stroke-width="9" stroke-linecap="round"><path d="M60 14v112M12 42l96 56M12 98l96-56"/><path d="M44 22l16 14 16-14M44 118l16-14 16 14M18 60l22-4-8-21M102 80l-22 4 8 21M18 80l22 4-8 21M102 60l-22-4 8-21" stroke-width="7"/></g></svg>';
 const isoDay=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
 const FLAME='<svg class="ds-flame" viewBox="0 0 120 140" aria-hidden="true"><defs><linearGradient id="dsFlameOut" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#ff5a1f"/><stop offset=".6" stop-color="#ff9a2e"/><stop offset="1" stop-color="#ffc34d"/></linearGradient><linearGradient id="dsFlameIn" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#ffd166"/><stop offset="1" stop-color="#fff4c2"/></linearGradient></defs>'
  +'<path fill="url(#dsFlameOut)" d="M60 4c6 22 30 34 36 62 7 33-12 66-36 70-24-4-43-37-36-70 3-14 11-22 16-32 2 10 6 16 12 20-2-20 2-36 8-50z"/>'
  +'<path fill="url(#dsFlameIn)" d="M61 60c4 14 18 22 20 40 2 20-9 32-21 34-12-2-23-14-21-34 1-9 6-14 9-20 2 6 4 9 8 11-1-12 1-22 5-31z"/></svg>';
 // variant: 'up' (a longer streak, bigger on milestone days), 'freeze' (a freeze kept it) or 'lost'.
 function streakMoment(from,to,variant='up'){
  // Never over a lesson: a lesson that starts while the moment is on its way keeps it for the next visit home.
  if(document.getElementById('lesson')?.classList.contains('active')){streakShownFor=null;return}
  // The screen of the first badge has already said that the streak began.
  if(variant==='up'&&to===1&&from===0){const a=appState();if((a.achievements||[]).includes('first')&&(Number(a.marketMeta?.lessonsDone)||0)===1&&(a.history||[]).length<=1)return}
  // One full-screen moment at a time: wait for an open badge or level screen (level.js waits for this one).
  if(document.querySelector('.bd-up,.lv-up')){setTimeout(()=>streakMoment(from,to,variant),250);return}
  const code=uiLang(),say=STREAK_SAY[code],more=STREAK_MORE[code],meta=appState().streakMeta||{},week=meta.weeklyActivity||{};
  const today=new Date(),first=new Date(today);first.setDate(today.getDate()-(today.getDay()+6)%7);
  const yesterday=new Date(today);yesterday.setDate(today.getDate()-1);const freezeDays=new Set(meta.freezeDates||[]);
  // A streak that was bought back does not tick today: today's lesson is still to come.
  const did=!!week[isoDay(today)]||meta.lastStudyDate===isoDay(today);
  const mile=variant==='up'&&(STREAK_MILESTONES.includes(to)||Date.now()-streakMilestoneAt<120000);
  let names=null;try{names=new Intl.DateTimeFormat(say.locale,{weekday:'narrow'})}catch(_){}
  const d=document.createElement('dialog');d.className='ds-streak'+(mile?' ds-milestone':'')+(variant!=='up'?' ds-'+variant:'');d.setAttribute('aria-labelledby','dsStreakTitle');
  const card=document.createElement('div');card.className='ds-streak-card';
  card.innerHTML=(mile?'<div class="ds-ribbon"></div>':'')+'<div class="ds-flame-wrap">'+(variant==='freeze'?SNOWFLAKE:FLAME)+'</div><div class="ds-count" aria-hidden="true"><span class="old"></span><span class="new"></span></div><h2 id="dsStreakTitle"></h2><p></p><div class="ds-week"></div><button type="button" class="ds-streak-cta"></button>';
  if(mile)card.querySelector('.ds-ribbon').textContent=more.mile;
  card.querySelector('.old').textContent=String(from);card.querySelector('.new').textContent=String(to);
  card.querySelector('h2').textContent=variant==='freeze'?more.freezeTitle:variant==='lost'?more.lostTitle:say.title(to);
  card.querySelector('p').textContent=variant==='freeze'?more.freeze(to):variant==='lost'?(to>=1?more.lostNew:more.lostIdle):to===1?say.first:did?say.more:deenL("Bugün bir ders çöz ki serin sürsün.","Do one lesson today to keep it going.","Mach heute eine Lektion, damit sie weitergeht.","Fais une leçon aujourd’hui pour la garder.","أكمل درسًا اليوم لتستمر سلسلتك.");
  const row=card.querySelector('.ds-week');
  for(let i=0;i<7;i++){
   const day=new Date(first);day.setDate(first.getDate()+i);const ago=Math.round((today-day)/864e5);
   const ice=ago>0&&freezeDays.has(isoDay(day));
   const on=!ice&&ago>=0&&((variant==='up'&&(did?ago<to:ago>0&&ago<=to))||!!week[isoDay(day)]);
   const cell=document.createElement('span');cell.className='ds-day'+(on?' on':'')+(ice?' ice':'')+(ago===0?' today':'');
   const label=document.createElement('b');label.textContent=names?names.format(day):'';cell.append(label,document.createElement('i'));row.append(cell);
  }
  const cta=card.querySelector('.ds-streak-cta');cta.textContent=say.cta;
  d.append(card);(document.getElementById('phone')||document.body).append(d);
  /* A second quick tap on "Continue" must not land on the path behind the closed card. */
  const swallow=()=>{const until=Date.now()+600;const h=e=>{if(Date.now()>until){['click','pointerup','touchend'].forEach(t=>document.removeEventListener(t,h,true));return}e.stopPropagation();e.preventDefault()};['click','pointerup','touchend'].forEach(t=>document.addEventListener(t,h,true));setTimeout(()=>['click','pointerup','touchend'].forEach(t=>document.removeEventListener(t,h,true)),650)};
  d.addEventListener('close',()=>{d.remove();swallow();scheduleHome()},{once:true});
  cta.addEventListener('click',()=>d.close());
  try{d.showModal()}catch(_){d.remove();return}
  // A lesson opened underneath (a quick tap before the dialog took focus) closes the moment.
  {const les=document.getElementById('lesson');if(les){const mo=new MutationObserver(()=>{if(!d.open){mo.disconnect();return}if(les.classList.contains('active')){mo.disconnect();d.close()}});mo.observe(les,{attributes:true,attributeFilter:['class']});d.addEventListener('close',()=>mo.disconnect(),{once:true})}}
  card.tabIndex=-1;card.style.outline='0';card.focus({preventScroll:true}); // not the button: its focus ring would show at once
  sfx(variant==='freeze'?'freeze':variant==='lost'?'review':mile?'gold':'streak');
  if(scale()&&variant==='up')setTimeout(()=>{if(!d.open)return;sfx('pop');if(mile)confetti(d)},1400);
 }
 // On opening the app: a streak freeze used yesterday, or a streak that ended since last time.
 // Each is shown once (remembered in this browser).
 const remember={get:k=>{try{return localStorage.getItem(k)}catch(_){return null}},set:(k,v)=>{try{localStorage.setItem(k,v)}catch(_){}}};
 var streakChecked=false; // var: the home sync reads it before this part of the file runs
 function checkStreakOnOpen(){
  if(streakChecked||settling()||!homeVisible())return false;streakChecked=true;
  const s=appState(),meta=s.streakMeta||{},cur=Number(s.streak??meta.currentStreak??0)||0;
  const y=new Date();y.setDate(y.getDate()-1);const yIso=isoDay(y);
  const last=Number(remember.get('ds-streak-last'));remember.set('ds-streak-last',String(cur));
  if(cur>=1&&(meta.freezeDates||[]).includes(yIso)&&remember.get('ds-freeze-seen')!==yIso){remember.set('ds-freeze-seen',yIso);streakMoment(cur,cur,'freeze');return true}
  let quest=false;try{quest=!!localStorage.getItem('deen_streak_quest_v1')}catch(_){}
  if(!quest&&last>=2&&cur<last&&cur<=1){streakMoment(last,cur,'lost');return true}
  return false;
 }
 // The drawn chest replaces the CSS one (the weekly chest is seen from the other side). A ready
 // chest opens on the third tap, on the chest or its button; the first two shake it harder and
 // let more light out, and the third lets the engine's own open button run.
 // The unit / section ceremony carries the same chest and the same three-tap opening.
 const CHEST_ART='assets/design/chest/';
 const CHEST_KINDS=[
  {card:'dialog.v670-reward .v670-card',chest:'.v670-chest',stage:'.v670-chest-stage',btn:'.v670-open',opened:'opened',art:card=>card.classList.contains('medium')?'chest-closed-b.webp':'chest-closed.webp',sound:'reward'},
  {card:'dialog.v623-ceremony .v623-card',chest:'.v623-chest',stage:'.v623-chest-wrap',btn:'#v623Open',opened:'v623-opened',art:()=>'chest-closed.webp',sound:null}
 ];
 const chestKind=card=>CHEST_KINDS.find(k=>card.matches(k.card));
 const CHEST_HINT={tr:'Açmak için ekrana dokun',en:'Tap anywhere to open',de:'Tippe irgendwo, um sie zu öffnen',fr:'Touche l’écran pour l’ouvrir',ar:'اضغط في أي مكان لفتحه'};
 function dressChest(card){
  const kind=chestKind(card),chest=kind&&card.querySelector(kind.chest);if(!chest||chest.classList.contains('ds-art'))return;
  chest.classList.add('ds-art');
  const closed=new Image();closed.className='ds-chest-img closed';closed.alt='';closed.decoding='async';closed.src=CHEST_ART+kind.art(card);
  const open=new Image();open.className='ds-chest-img open';open.alt='';open.decoding='async';open.src=CHEST_ART+'chest-open.webp';
  const burst=document.createElement('span');burst.className='ds-chest-burst';
  const pips=document.createElement('span');pips.className='ds-chest-pips';pips.setAttribute('aria-hidden','true');pips.append(document.createElement('i'),document.createElement('i'),document.createElement('i'));
  chest.prepend(closed,open);chest.append(pips);
  const stage=card.querySelector(kind.stage)||chest;stage.append(burst);
  // Opening is by tapping anywhere (no button): a hint under the chest says so, and the reward comes with turning rays
  // and a flash of light.
  card.classList.add('ds-tapopen');
  // A ready chest takes the whole screen on a single colour close to its own (nothing else of the app shows), and
  // breaks open on the third tap: the lid flies off, shards scatter in 3D, a beam of light rises and a shock wave spreads.
  const btn0=card.querySelector(kind.btn),dlg=card.closest('dialog');
  if(dlg&&btn0&&!btn0.disabled&&!card.classList.contains(kind.opened))dlg.classList.add('ds-full');
  const lid=new Image();lid.className='ds-chest-img lid';lid.alt='';lid.decoding='async';lid.src=closed.src;lid.setAttribute('aria-hidden','true');chest.append(lid);
  for(const c of ['ds-chest-beam','ds-chest-shock'])stage.append(Object.assign(document.createElement('span'),{className:c}));
  const SHARD_COLORS=['#f3cf7a','#e2b04f','#1f7c78','#2aa39c','#fff1c2','#b8862f'];
  for(let k=0;k<18;k++){const sh=document.createElement('span');sh.className='ds-shard';const a=(k/18)*Math.PI*2+(k%3)*.2,d=150+(k%5)*38;
   sh.style.cssText='--dx:'+Math.round(Math.cos(a)*d)+'px;--dy:'+Math.round(Math.sin(a)*d*.85-60)+'px;--rx:'+(200+k*37)%540+'deg;--ry:'+(120+k*53)%540+'deg;--sz:'+(9+(k*7)%16)+'px;--c:'+SHARD_COLORS[k%SHARD_COLORS.length]+';--d:'+(k%4)*25+'ms';
   sh.setAttribute('aria-hidden','true');stage.append(sh)}
  const rays=document.createElement('span');rays.className='ds-chest-rays';rays.setAttribute('aria-hidden','true');stage.prepend(rays);
  const flash=document.createElement('span');flash.className='ds-chest-flash';flash.setAttribute('aria-hidden','true');card.append(flash);
  const hint=document.createElement('p');hint.className='ds-chest-hint';hint.setAttribute('aria-hidden','true');hint.textContent=CHEST_HINT[uiLang()]||CHEST_HINT.tr;
  stage.after(hint);
  for(let k=0;k<10;k++){const sp=document.createElement('span');sp.className='ds-chest-spark'+(k%3===2?' mint':'');const a=-Math.PI/2+(k-4.5)*.33,d=90+(k%4)*22;
   sp.style.setProperty('--dx',Math.round(Math.cos(a)*d)+'px');sp.style.setProperty('--dy',Math.round(Math.sin(a)*d)+'px');sp.style.setProperty('--d',(440+k*28)+'ms');stage.append(sp)}
  [closed,open].forEach(i=>i.setAttribute('aria-hidden','true'));
 }
 // The engine's chest dialog is written in Turkish only; its text is translated in place for the
 // other app languages (exact lines, then lines with numbers).
 const CHEST_TEXT={
  'KÜÇÜK SANDIK':['SMALL CHEST','الصندوق الصغير','KLEINE TRUHE','PETIT COFFRE'],
  'ORTA SANDIK':['MEDIUM CHEST','الصندوق المتوسط','MITTLERE TRUHE','COFFRE MOYEN'],
  'Günlük sandık açıldı':['Daily chest opened','تم فتح الصندوق اليومي','Tägliche Truhe geöffnet','Coffre du jour ouvert'],
  'Günlük sandığın hazır':['Your daily chest is ready','صندوقك اليومي جاهز','Deine tägliche Truhe ist bereit','Ton coffre du jour est prêt'],
  'Günlük sandık':['Daily chest','الصندوق اليومي','Tägliche Truhe','Coffre du jour'],
  'Bugünün görev ödülü daha önce toplandı.':['Today’s quest reward has already been collected.','تم جمع مكافأة مهام اليوم مسبقًا.','Die heutige Aufgabenbelohnung wurde bereits abgeholt.','La récompense des quêtes du jour a déjà été récupérée.'],
  '3 görev mührü ve Bugünkü Yolculuk tamamlandı.':['3 quest seals and Today’s Journey completed.','اكتملت 3 أختام مهام ورحلة اليوم.','3 Aufgabensiegel und die Heutige Lernreise geschafft.','3 sceaux de quête et le Parcours du jour terminés.'],
  '3 görev mührü + tamamlanmış Bugünkü Yolculuk gerekir.':['Needs 3 quest seals + a completed Today’s Journey.','يتطلب 3 أختام مهام + إكمال رحلة اليوم.','Benötigt 3 Aufgabensiegel + eine abgeschlossene Heutige Lernreise.','Il faut 3 sceaux de quête + le Parcours du jour terminé.'],
  'Haftalık sandık açıldı':['Weekly chest opened','تم فتح الصندوق الأسبوعي','Wochentruhe geöffnet','Coffre de la semaine ouvert'],
  'Haftalık ritim ödülü hazır':['Weekly rhythm reward ready','مكافأة الإيقاع الأسبوعي جاهزة','Wochenrhythmus-Belohnung bereit','Récompense du rythme hebdo prête'],
  'Haftalık ritim sandığı':['Weekly rhythm chest','صندوق الإيقاع الأسبوعي','Wochenrhythmus-Truhe','Coffre du rythme hebdo'],
  'Bu haftanın ödülü daha önce toplandı.':['This week’s reward has already been collected.','تم جمع مكافأة هذا الأسبوع مسبقًا.','Die Belohnung dieser Woche wurde bereits abgeholt.','La récompense de la semaine a déjà été récupérée.'],
  '5 farklı günde Daily Journey tamamlandı.':['Today’s Journey completed on 5 different days.','اكتملت رحلة اليوم في 5 أيام مختلفة.','Heutige Lernreise an 5 verschiedenen Tagen geschafft.','Parcours du jour terminé sur 5 jours différents.'],
  '5 farklı günde Bugünkü Yolculuk tamamla.':['Complete Today’s Journey on 5 different days.','أكمل رحلة اليوم في 5 أيام مختلفة.','Schließe die Heutige Lernreise an 5 verschiedenen Tagen ab.','Termine le Parcours du jour sur 5 jours différents.'],
  'Görev mühürleri':['Quest seals','أختام المهام','Aufgabensiegel','Sceaux de quête'],
  'Tamamlanmış günler':['Completed days','الأيام المكتملة','Abgeschlossene Tage','Jours terminés'],
  'DAHA ÖNCE AÇILDI':['ALREADY OPENED','فُتح مسبقًا','BEREITS GEÖFFNET','DÉJÀ OUVERT'],
  'SANDIĞI AÇ':['OPEN CHEST','افتح الصندوق','TRUHE ÖFFNEN','OUVRIR LE COFFRE'],
  'SANDIK HENÜZ KİLİTLİ':['CHEST STILL LOCKED','الصندوق ما زال مقفلًا','TRUHE NOCH GESPERRT','COFFRE ENCORE VERROUILLÉ'],
  'AÇILIYOR…':['OPENING…','جارٍ الفتح…','WIRD GEÖFFNET…','OUVERTURE…'],
  'TEKRAR DENE':['TRY AGAIN','حاول مجددًا','ERNEUT VERSUCHEN','RÉESSAYER'],
  'HAFTALIK SANDIĞA GEÇ':['GO TO WEEKLY CHEST','انتقل إلى الصندوق الأسبوعي','ZUR WOCHENTRUHE','VERS LE COFFRE HEBDO'],
  'YOLCULUĞA DÖN':['BACK TO THE JOURNEY','العودة إلى الرحلة','ZURÜCK ZUR REISE','RETOUR AU PARCOURS'],
  'PIRILTI':['SPARKLES','بريق','FUNKELN','ÉCLATS'],
  'BONUS XP':['BONUS XP','نقاط خبرة إضافية','BONUS-XP','XP BONUS'],
  'SERİ KORUMA':['STREAK PROTECTION','حماية السلسلة','SERIENSCHUTZ','PROTECTION DE SÉRIE'],
  'Haftalık sandığın hazır':['Your weekly chest is ready','صندوقك الأسبوعي جاهز','Deine Wochentruhe ist bereit','Ton coffre de la semaine est prêt'],
  '5 günlük ritim tamamlandı. Orta sandığı şimdi açabilirsin.':['Your 5-day rhythm is complete. You can open the medium chest now.','اكتمل إيقاع الأيام الخمسة. يمكنك فتح الصندوق المتوسط الآن.','Dein 5-Tage-Rhythmus ist geschafft. Du kannst jetzt die mittlere Truhe öffnen.','Ton rythme de 5 jours est complet. Tu peux ouvrir le coffre moyen maintenant.'],
  'Bugünün ödül döngüsü tamam':['Today’s reward cycle is complete','اكتملت دورة مكافآت اليوم','Der heutige Belohnungszyklus ist geschafft','Le cycle de récompenses du jour est terminé'],
  'Yarın yeni Daily Journey ve yeni görev mühürleri açılacak.':['Tomorrow a new Today’s Journey and new quest seals open.','غدًا تُفتح رحلة يوم جديدة وأختام مهام جديدة.','Morgen öffnen sich eine neue Heutige Lernreise und neue Aufgabensiegel.','Demain, un nouveau Parcours du jour et de nouveaux sceaux de quête s’ouvrent.'],
  'Haftalık ritim tamamlandı':['Weekly rhythm complete','اكتمل الإيقاع الأسبوعي','Wochenrhythmus geschafft','Rythme hebdo terminé'],
  'Yeni haftada sayaç yeniden başlar; dini içerik erişimi bu ödül sistemine bağlı değildir.':['The counter restarts next week; access to religious content does not depend on this reward system.','يبدأ العداد من جديد في الأسبوع القادم، ولا يرتبط الوصول إلى المحتوى الديني بنظام المكافآت هذا.','Der Zähler beginnt in der neuen Woche von vorn; der Zugang zu religiösen Inhalten hängt nicht von diesem Belohnungssystem ab.','Le compteur repart la semaine prochaine ; l’accès au contenu religieux ne dépend pas de ce système de récompenses.'],
  'Ödül öğrenme ve hatırlama davranışına aittir; ibadetin kendisi puanlanmaz. Premium dini içeriği kilitlemez.':['Rewards are for learning and remembering; worship itself is never scored. Premium never locks religious content.','المكافأة على التعلّم والتذكّر، أما العبادة نفسها فلا تُقيَّم بالنقاط. ولا يقفل الاشتراك المميز المحتوى الديني.','Belohnt wird Lernen und Erinnern; die Anbetung selbst wird nie bewertet. Premium sperrt keine religiösen Inhalte.','La récompense porte sur l’apprentissage et la mémorisation ; l’adoration elle-même n’est jamais notée. Premium ne verrouille aucun contenu religieux.'],
  'Kapat':['Close','إغلاق','Schließen','Fermer'],
  // Lines of the unit / section ceremony that the language layers leave in Turkish.
  'Kısım 2 · İman':['Section 2 · Faith','القسم 2 · الإيمان','Abschnitt 2 · Glaube','Partie 2 · Foi'],
  'SORULUK HAVUZ':['QUESTION POOL','بنك الأسئلة','FRAGENPOOL','QUESTIONS'],
  'Öğren · Anla · Hatırla · Uygula':['Learn · Understand · Remember · Apply','تعلّم · افهم · تذكّر · طبّق','Lernen · Verstehen · Erinnern · Anwenden','Apprendre · Comprendre · Retenir · Appliquer']
 };
 const CHEST_PATTERNS=[
  [/^(\d+)\/3 mühür$/,n=>[n+'/3 seals',n+'/3 أختام',n+'/3 Siegel',n+'/3 sceaux']],
  [/^(\d+)\/5 gün$/,n=>[n+'/5 days',n+'/5 أيام',n+'/5 Tage',n+'/5 jours']],
  [/^Haftalık ritim · (\d+)\/5$/,n=>['Weekly rhythm · '+n+'/5','الإيقاع الأسبوعي · '+n+'/5','Wochenrhythmus · '+n+'/5','Rythme hebdo · '+n+'/5']],
  [/^Orta sandığa (\d+) tamamlanmış günlük yolculuk kaldı\.$/,n=>{const one=n==='1';return [n+' more completed '+(one?'Today’s Journey':'Today’s Journeys')+' to the medium chest.','تبقّى '+n+' من رحلات اليوم المكتملة للصندوق المتوسط.','Noch '+n+' abgeschlossene '+(one?'Tagesreise':'Tagesreisen')+' bis zur mittleren Truhe.','Encore '+n+' Parcours du jour '+(one?'terminé':'terminés')+' avant le coffre moyen.']}],
  [/^Sıradaki seri kilometre taşı · (\d+) gün$/,n=>['Next streak milestone · '+n+(n==='1'?' day':' days'),'المحطة التالية للسلسلة · '+DEEN_AR(n,'يوم'),'Nächster Serien-Meilenstein · '+n+(n==='1'?' Tag':' Tage'),'Prochain palier de série · '+n+(n==='1'?' jour':' jours')]],
  [/^Mevcut seri (\d+) gün\. Öğrenme ritmini kendi temponda sürdür\.$/,n=>['Current streak: '+n+(n==='1'?' day':' days')+'. Keep your learning rhythm at your own pace.','السلسلة الحالية '+n+' يوم. واصل إيقاع تعلّمك بوتيرتك.','Aktuelle Serie: '+n+(n==='1'?' Tag':' Tage')+'. Behalte deinen Lernrhythmus in deinem Tempo bei.','Série actuelle : '+n+(n==='1'?' jour':' jours')+'. Garde ton rythme d’apprentissage à ton propre tempo.']]
 ];
 const CHEST_LANGS={en:0,ar:1,de:2,fr:3};
 function chestLine(text,i){
  const hit=CHEST_TEXT[text];if(hit)return hit[i];
  for(const [re,fn] of CHEST_PATTERNS){const m=re.exec(text);if(m)return fn(m[1])[i]}
  return null;
 }
 // Writes only when a line changes, so the dialog's own observer settles at once.
 function localizeChest(d){
  const i=CHEST_LANGS[uiLang()];if(i==null)return;
  const walk=document.createTreeWalker(d,NodeFilter.SHOW_TEXT);
  for(let n=walk.nextNode();n;n=walk.nextNode()){
   const raw=n.data,text=raw.trim();if(!text)continue;const to=chestLine(text,i);
   if(to!=null&&to!==text)n.data=raw.replace(text,to);
  }
  for(const el of d.querySelectorAll('[aria-label]')){const to=chestLine(el.getAttribute('aria-label').trim(),i);if(to!=null&&to!==el.getAttribute('aria-label'))el.setAttribute('aria-label',to)}
 }
 const chestTaps=new WeakMap();let chestPass=false;
 const chestHaptic=k=>{try{window.DEEN_DS_HAPTIC&&DEEN_DS_HAPTIC[k]&&DEEN_DS_HAPTIC[k]()}catch(_){}};
 // A ready chest opens by tapping anywhere on its dialog (its open button is hidden; the close button and other
 // controls keep their own job). Each tap swings it in 3D to one side and then the other, letting more light out; the
 // third brings it back to the middle, and only then does the engine's open button run. (First right, then left.)
 document.addEventListener('click',e=>{
  if(chestPass)return;
  const d=e.target.closest?.('dialog.v670-reward,dialog.v623-ceremony');if(!d)return;
  const card=d.querySelector(CHEST_KINDS.map(k=>k.card).join(','));const kind=card&&chestKind(card);
  if(!kind||card.classList.contains(kind.opened))return;
  const btn=card.querySelector(kind.btn);if(!btn||btn.disabled)return;
  const onBtn=e.target.closest(kind.btn);
  if(!onBtn&&e.target.closest('button,a,input,select,textarea,label,[role="button"]'))return;
  e.preventDefault();e.stopImmediatePropagation();
  if(card.classList.contains('ds-opening'))return;
  const chest=card.querySelector(kind.chest),n=(chestTaps.get(card)||0)+1;
  chest?.style.setProperty('--ds-charge',String(Math.min(n,3)));
  card.querySelectorAll('.ds-chest-pips i').forEach((p,i)=>p.classList.toggle('on',i<n));
  if(n>=3){
   chestTaps.set(card,0);card.classList.add('ds-opening');
   if(chest){chest.classList.remove('ds-tilt-l','ds-tilt-r');restart(chest,'ds-center')}
   sfx('chestTap3');chestHaptic('tap');
   setTimeout(()=>{card.classList.remove('ds-opening');chestPass=true;try{btn.click()}finally{chestPass=false}},scale()?(d.classList.contains('ds-full')?620:380):0);
   return;
  }
  chestTaps.set(card,n);
  if(chest){chest.classList.remove('ds-tilt-l','ds-tilt-r');chest.classList.add(n%2?'ds-tilt-r':'ds-tilt-l');if(scale())restart(chest,'ds-hop')}
  sfx('chestTap'+n);chestHaptic('select');
 },{capture:true});
 // A chest that opens bursts into confetti as its loot appears, with the reward sound.
 function onChest(records){
  for(const r of records){
   if(r.type==='childList'){for(const n of r.addedNodes){if(n.matches?.('.gf-reward-toast,dialog.gf-reward-modal'))dressReward(n);if(n.matches?.('dialog.lp-ceremony')){localizeChest(n);new MutationObserver(()=>localizeChest(n)).observe(n,{subtree:true,childList:true,characterData:true})}const c=n.matches?.('dialog.v670-reward,dialog.v623-ceremony')&&n.querySelector('.v670-card,.v623-card');if(c){dressChest(c);localizeChest(n);new MutationObserver(()=>localizeChest(n)).observe(n,{subtree:true,childList:true,characterData:true});chestWatch.observe(c,{attributes:true,attributeFilter:['class'],attributeOldValue:true})}}continue}
   const c=r.target,kind=chestKind(c);if(!kind||!c.classList.contains(kind.opened)||String(r.oldValue||'').split(/\s+/).includes(kind.opened))continue;
   c.querySelectorAll('.ds-chest-pips i').forEach(p=>p.classList.add('on'));
   // The ceremony plays its own unit / section fanfare; the small chests get the reward sound.
   const d=c.closest('dialog');setTimeout(()=>{if(!d?.open)return;confetti(d);if(kind.sound)sfx(kind.sound)},scale()?900:0);
  }
 }
 const chestWatch=new MutationObserver(onChest);

 // ---- Reward moments: quests, goals, badges, levels ----
 // The engine shows quests, goals and streak milestones as a small toast and badges / levels as a
 // modal; which one it is comes from the celebrate() call that queued it. A finished quest stamps
 // its seal (gold, with confetti, for the day's set, the daily goal and the week); a badge or level
 // drops in under turning rays with a shine and confetti. The toast for a streak milestone is
 // hidden when the streak moment covers that day.
 const rewardQueue=[];
 const SEAL_KINDS=new Set(['quest_complete','quest_bundle','daily_all','goal_complete','weekly_complete']);
 const GOLD_SEALS=new Set(['daily_all','goal_complete','weekly_complete']);
 function watchCelebrate(){
  const base=window.celebrate;if(typeof base!=='function'){setTimeout(watchCelebrate,300);return}
  if(base.__dsWatched)return;
  const watched=function(e){
   try{if(e&&e.type){rewardQueue.push({type:e.type,title:String(e.title||'')});if(rewardQueue.length>16)rewardQueue.shift();if(e.type==='streak')streakMilestoneAt=Date.now()}}catch(_){}
   return base.apply(this,arguments);
  };
  watched.__dsWatched=true;window.celebrate=watched;
 }
 function rewardKind(node){
  const text=node.querySelector('b')?.textContent.trim()||'';
  let i=rewardQueue.findIndex(x=>x.title&&text.toLocaleLowerCase('tr').includes(x.title.toLocaleLowerCase('tr')));
  if(i<0)i=rewardQueue.findIndex(x=>node.matches('dialog')?['achievement','level_up','league_promotion'].includes(x.type):!['achievement','level_up','league_promotion'].includes(x.type));
  return i<0?'':rewardQueue.splice(i,1)[0].type;
 }
 // Level up: the new level as a big gold medal, a "level up" kicker over the title, and the Sparkles reward as a chip.
 const LEVEL_KICKER={tr:'SEVİYE ATLADIN',en:'LEVEL UP',ar:'ارتقيت مستوى',de:'NEUES LEVEL',fr:'NIVEAU SUPÉRIEUR'};
 function dressLevel(node,medal){
  if(node.classList.contains('ds-level'))return;node.classList.add('ds-level');
  const label=node.getAttribute('aria-label')||node.querySelector('b')?.textContent||'';
  const m=label.match(/(\d+)\s*(?:→|->|‹|›|←)\s*(\d+)/)||label.match(/(\d+)\D*$/);
  const to=m?(m[2]||m[1]):'';
  if(medal&&to){medal.textContent='';const n=document.createElement('span');n.className='ds-level-num';n.textContent=to;medal.append(n)}
  const box=node.querySelector(':scope>div');
  // The engine writes the title in Turkish ("Seviye 2 → 3"); other languages get their own word for "level".
  const LEVEL_WORD={en:'Level',ar:'المستوى',de:'Level',fr:'Niveau'}[uiLang()];
  const title=box&&box.querySelector('b');if(title&&LEVEL_WORD&&/^\s*Seviye\b/.test(title.textContent||''))title.textContent=title.textContent.replace(/^\s*Seviye\b/,LEVEL_WORD);
  if(box&&!box.querySelector('.ds-level-kicker')){const k=document.createElement('span');k.className='ds-level-kicker';k.textContent=LEVEL_KICKER[uiLang()]||LEVEL_KICKER.tr;box.prepend(k)}
  // The reward line ("+5 Pırıltı") becomes a chip; a copy of it at the end of the detail text is dropped.
  const smalls=[...(box?box.querySelectorAll(':scope>small'):[])];
  const reward=smalls.find(x=>/^\s*\+\s*\d+/.test(x.textContent||''));
  if(reward){reward.classList.add('ds-level-reward');const r=reward.textContent.trim();
   for(const x of smalls)if(x!==reward){const t=x.textContent||'';if(t.trim().endsWith(r)&&t.trim()!==r)x.textContent=t.trim().slice(0,-r.length).replace(/[\s·•\-–—|]+$/,'').trim()}}
 }
 function dressReward(node){
  const kind=rewardKind(node);node.dataset.dsKind=kind||'other';
  if(node.matches('.gf-reward-toast')){
   if(kind==='streak'&&(document.querySelector('dialog.ds-streak')||pendingCounts.has('streakTop'))){node.classList.add('ds-covered');return}
   if(!SEAL_KINDS.has(kind)&&kind!=='streak')return;
   node.classList.add('ds-seal');if(GOLD_SEALS.has(kind))node.classList.add('ds-seal-gold');
   if(scale())setTimeout(()=>{if(!node.isConnected)return;sfx('stamp');if(GOLD_SEALS.has(kind))confetti(document.getElementById('phone')||document.body)},380);
   return;
  }
  node.classList.add('ds-badge');
  const medal=node.querySelector('.gf-reward-medal');
  if(medal&&!node.querySelector('.ds-badge-rays')){const rays=document.createElement('span');rays.className='ds-badge-rays';rays.setAttribute('aria-hidden','true');medal.before(rays)}
  if(kind==='level_up')dressLevel(node,medal);
  if(scale())setTimeout(()=>{if(!node.open)return;sfx('level');confetti(node)},460);
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',watchCelebrate,{once:true});else watchCelebrate();
 function installChest(){
  const phone=document.getElementById('phone');if(!phone){setTimeout(installChest,300);return}
  chestWatch.observe(phone,{childList:true});chestWatch.observe(document.body,{childList:true});
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',installChest,{once:true});else installChest();

 // ---- M5: tab changes ----
 // A screen that becomes active slides in from the side of the chosen tab (tab order decides,
 // mirrored right-to-left) and its tab icon hops. Navigation itself is untouched.
 const tabOrder=()=>[...document.querySelectorAll('.navbtn[data-screen]')].map(b=>b.dataset.screen);
 let activeScreen=null,screenTimer=0;
 function onScreens(records){
  for(const r of records){
   const s=r.target;if(!s.classList.contains('screen')||!s.classList.contains('active')||String(r.oldValue||'').split(/\s+/).includes('active'))continue;
   const order=tabOrder(),from=order.indexOf(activeScreen),to=order.indexOf(s.id);activeScreen=s.id;
   if(settling()||!scale()||from<0||to<0||from===to)continue;
   const dir=(to>from?1:-1)*(root.getAttribute('dir')==='rtl'?-1:1);
   s.style.setProperty('--ds-from',(28*dir)+'px');restart(s,'ds-screen-in');
   const tab=document.querySelector('.navbtn[data-screen="'+s.id+'"]');if(tab)restart(tab,'ds-nav-hop');
   clearTimeout(screenTimer);screenTimer=setTimeout(()=>{s.classList.remove('ds-screen-in');tab?.classList.remove('ds-nav-hop')},700);
  }
 }
 function installScreens(){
  const screens=document.querySelectorAll('.screen');
  if(!screens.length){setTimeout(installScreens,300);return}
  activeScreen=document.querySelector('.screen.active')?.id||null;
  const watch=new MutationObserver(onScreens);
  for(const s of screens)watch.observe(s,{attributes:true,attributeFilter:['class'],attributeOldValue:true});
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',installScreens,{once:true});else installScreens();
 window.DEEN_DS_MOTION=Object.freeze({version:'ds-motion-m11',celebrate,confetti,reduced,streakMoment});
})();

// ---- The character must stay painted after an answer ----
// iOS WebKit can stop painting an animated, filtered image for a moment. After grading, nudge the holder into a fresh layer a few
// times (no visual change) and put the picture back if it somehow lost its source.
(()=>{
 const nudge=()=>{
  const a=document.querySelector('#lesson .question-frame .deen-character-question-avatar');if(!a)return;
  const img=a.querySelector('img');
  if(img&&img.getAttribute('src')&&img.naturalWidth===0&&img.complete){const s=img.getAttribute('src');img.removeAttribute('src');img.setAttribute('src',s)}
  a.style.transform='translateZ(0)';requestAnimationFrame(()=>{a.style.transform=''});
 };
 document.addEventListener('deen:question-graded',()=>{[90,350,900].forEach(ms=>setTimeout(nudge,ms))});
})();

/* Unit scenes — when a unit is finished, the unit ceremony opens with a short scene of its own:
   a line drawing in gold that draws itself (the Kaaba for Hajj, a crescent and lantern for Ramadan,
   a balance for Zakat ...), then the learner's companion and the unit's name. About three seconds;
   a tap skips it, and the engine's ceremony (the chest) carries on underneath. Soft haptics mark its beats. No people or faces
   are drawn, only symbols. With reduced motion the finished picture is shown without movement. */
(()=>{
 'use strict';
 if(window.DEEN_UNIT_SCENES)return;
 const SAY={
  tr:{done:n=>'ÜNİTE '+n+' TAMAMLANDI',tap:'Devam etmek için dokun'},
  en:{done:n=>'UNIT '+n+' COMPLETE',tap:'Tap to continue'},
  de:{done:n=>'EINHEIT '+n+' ABGESCHLOSSEN',tap:'Tippen zum Fortfahren'},
  fr:{done:n=>'UNITÉ '+n+' TERMINÉE',tap:'Touche pour continuer'},
  ar:{done:n=>'اكتملت الوحدة '+n,tap:'اضغط للمتابعة'}
 };
 const lang=()=>{let l='tr';try{l=window.DEEN_APP_LOCALE?.get?.()||localStorage.getItem('deen_app_language_v1')||'tr'}catch(_){}return SAY[l]?l:'tr'};
 const st=()=>{try{return state||{}}catch(_){return{}}};
 const reduced=()=>document.documentElement.classList.contains('v5-reduce')||matchMedia('(prefers-reduced-motion: reduce)').matches;
 const animal=()=>String(st().profile?.companion||'owl').replace(/[^a-z]/g,'')||'owl';

 // ---- drawing helpers (viewBox 0 0 200 200; t = start in seconds) ----
 const s=t=>' style="--dl:'+t+'s"';
 const D=(d,t,c='')=>'<path pathLength="1" class="us-d '+c+'"'+s(t)+' d="'+d+'"/>';
 const F=(d,t,c='',fill='')=>'<path class="us-f '+c+'"'+s(t)+(fill?' fill="'+fill+'"':'')+' d="'+d+'"/>';
 const O=(x,y,r,t,c='us-d')=>'<circle pathLength="1" class="'+c+'"'+s(t)+' cx="'+x+'" cy="'+y+'" r="'+r+'"/>';
 const P=(x,y,r,t,c='')=>'<circle class="us-p '+c+'"'+s(t)+' cx="'+x+'" cy="'+y+'" r="'+r+'"/>';
 const star=(x,y,k,t)=>'<path class="us-tw"'+s(t)+' d="M'+x+' '+(y-k)+'Q'+x+' '+y+' '+(x+k)+' '+y+'Q'+x+' '+y+' '+x+' '+(y+k)+'Q'+x+' '+y+' '+(x-k)+' '+y+'Q'+x+' '+y+' '+x+' '+(y-k)+'Z"/>';
 const stars=(list,t)=>list.map(([x,y,k],i)=>star(x,y,k||4,t+i*.12)).join('');
 const T=(txt,x,y,size,t,c='')=>'<text class="us-f us-ar '+c+'"'+s(t)+' x="'+x+'" y="'+y+'" font-size="'+size+'" text-anchor="middle">'+txt+'</text>';
 const G=(inner,t,c)=>'<g class="'+c+'"'+s(t)+'>'+inner+'</g>';
 const ground=t=>D('M20 168H180',t,'us-soft');
 const crescent=(x,y,r,t)=>F('M'+x+' '+(y-r)+'A'+r+' '+r+' 0 1 0 '+x+' '+(y+r)+'A'+(r*1.25)+' '+(r*1.25)+' 0 0 1 '+x+' '+(y-r)+'Z',t,'us-moon');
 const rays=(x,y,n,r1,r2,t)=>{let o='';for(let i=0;i<n;i++){const a=Math.PI*2*i/n,c=Math.cos(a),sn=Math.sin(a);o+=D('M'+(x+c*r1).toFixed(1)+' '+(y+sn*r1).toFixed(1)+'L'+(x+c*r2).toFixed(1)+' '+(y+sn*r2).toFixed(1),t+i*.04,'us-soft')}return o};
 const book=(x,y,w,h,t)=>D('M'+x+' '+y+'h'+w+'v'+h+'h-'+w+'Z',t)+D('M'+(x+5)+' '+(y+h*.35)+'h'+(w-10)+'M'+(x+5)+' '+(y+h*.65)+'h'+(w-10),t+.3,'us-soft');
 const coin=(x,y,t)=>P(x,y,6,t,'us-gold')+O(x,y,3.5,t+.1,'us-d us-thin');
 const lantern=(x,y,t)=>D('M'+x+' '+(y-30)+'v10M'+(x-10)+' '+(y-20)+'h20l-4 8h-12z',t)+D('M'+(x-8)+' '+(y-12)+'q-6 18 0 30h16q6-12 0-30z',t+.3)+P(x,y+3,5,t+.9,'us-glow')+D('M'+(x-6)+' '+(y+18)+'h12l-3 6h-6z',t+.6);
 const dome=(x,y,w,t)=>D('M'+(x-w)+' '+y+'Q'+(x-w)+' '+(y-w*1.1)+' '+x+' '+(y-w*1.25)+'Q'+(x+w)+' '+(y-w*1.1)+' '+(x+w)+' '+y,t)+D('M'+x+' '+(y-w*1.25)+'v-10',t+.5)+crescent(x+1,y-w*1.25-16,5,t+.8);
 const minaret=(x,y,h,t)=>D('M'+(x-5)+' '+y+'v-'+h+'h10v'+h+'M'+(x-7)+' '+(y-h*.6)+'h14M'+(x-5)+' '+(y-h)+'l5-14l5 14',t);
 const house=(x,y,t)=>D('M'+(x-14)+' '+y+'v-22l14-12l14 12v22z',t)+'<rect class="us-p us-glow"'+s(t+.9)+' x="'+(x-4)+'" y="'+(y-18)+'" width="8" height="8" rx="1"/>';
 const scale=(x,y,t,extra='')=>D('M'+x+' '+(y+70)+'V'+(y-6)+'M'+(x-22)+' '+(y+70)+'h44',t)+G(D('M'+(x-50)+' '+y+'h100',t+.4)+D('M'+(x-50)+' '+y+'l-14 36M'+(x-50)+' '+y+'l14 36M'+(x+50)+' '+y+'l-14 36M'+(x+50)+' '+y+'l14 36',t+.6,'us-soft')+D('M'+(x-66)+' '+(y+36)+'q16 14 32 0M'+(x+34)+' '+(y+36)+'q16 14 32 0',t+.8)+extra,0,'us-tilt')+P(x,y,4,t+.3,'us-gold');

 // ---- one scene per unit ----
 const SCENES={
  1:t=>ground(t)+F('M60 168A40 40 0 0 1 140 168Z',t+.2,'us-sunrise')+rays(100,168,9,48,62,t+.6)+crescent(100,70,20,t+1)+stars([[60,55],[142,48],[150,90,3],[48,96,3]],t+1.3),
  2:t=>rays(100,92,16,30,70,t)+P(100,92,26,t+.4,'us-glow')+T('الله',100,104,30,t+.9,'us-ink')+stars([[30,40],[170,40],[40,160,3],[164,158,3]],t+1.2),
  3:t=>D('M40 86h120M40 128h120',t,'us-soft')+T('لَا إِلٰهَ إِلَّا اللّٰه',100,80,22,t+.4,'us-gold-t')+T('مُحَمَّدٌ رَسُولُ اللّٰه',100,122,22,t+1,'us-gold-t')+stars([[30,50],[170,150,3]],t+1.4),
  4:t=>ground(t)+[46,73,100,127,154].map((x,i)=>G('<rect class="us-col" x="'+(x-8)+'" y="98" width="16" height="70" rx="2"/>',t+.2+i*.18,'us-rise')).join('')+D('M30 98Q100 30 170 98',t+1.2)+P(100,52,5,t+1.6,'us-gold'),
  5:t=>O(100,100,52,t,'us-d us-soft')+[0,1,2,3,4,5].map(i=>{const a=-Math.PI/2+i*Math.PI/3;return P((100+Math.cos(a)*52).toFixed(1),(100+Math.sin(a)*52).toFixed(1),9,t+.4+i*.2,'us-glow')}).join('')+P(100,100,14,t+1.7,'us-gold'),
  6:t=>D('M100 150C60 130 40 90 50 50C70 80 85 100 100 110',t)+D('M100 150C140 130 160 90 150 50C130 80 115 100 100 110',t+.2)+D('M62 70q14 18 30 28M138 70q-14 18-30 28M70 100q12 10 24 14M130 100q-12 10-24 14',t+.6,'us-soft')+P(100,112,6,t+1.1,'us-glow')+stars([[40,40],[160,36],[100,30,3],[30,120,3],[172,120,3]],t+1.2),
  7:t=>ground(t)+book(52,148,96,18,t+.1)+book(58,130,84,18,t+.3)+book(64,112,72,18,t+.5)+G(D('M100 112C84 100 66 100 56 104V82C66 78 84 78 100 90ZM100 112C116 100 134 100 144 104V82C134 78 116 78 100 90Z',0)+rays(100,80,7,10,26,.3),t+.9,'us-pop-g'),
  8:t=>D('M30 172C70 150 40 120 90 110S150 80 120 56',t,'us-soft')+[[38,166],[66,146],[92,110],[126,98],[122,60]].map(([x,y],i)=>P(x,y,6,t+.4+i*.25,'us-glow')).join('')+star(124,36,9,t+1.7),
  9:t=>ground(t)+F('M52 168A48 48 0 0 1 148 168Z',t+.2,'us-sunrise')+rays(100,168,11,54,72,t+.5)+scale(100,80,t+1),
  10:t=>D('M70 40h60M70 160h60M76 40c0 40 48 40 48 60s-48 20-48 60M124 40c0 40-48 40-48 60s48 20 48 60',t)+F('M84 62h32l-16 30z',t+.6,'us-sand')+F('M80 156h40l-20-26z',t+1,'us-sand')+'<line class="us-stream" x1="100" y1="96" x2="100" y2="140"/>'+stars([[40,60],[160,70],[150,150,3]],t+1.3),
  11:t=>O(100,92,46,t,'us-d us-soft')+Array.from({length:22},(_,i)=>{const a=-Math.PI/2+i*Math.PI*2/22;return P((100+Math.cos(a)*46).toFixed(1),(92+Math.sin(a)*46).toFixed(1),4.5,t+.3+i*.05,'us-gold')}).join('')+D('M100 138v18M94 162l6-6l6 6',t+1.5)+P(100,168,5,t+1.7,'us-glow'),
  12:t=>D('M56 140h88q-6 28-44 28t-44-28z',t)+D('M100 40v26q-10 12 0 18',t+.3,'us-soft')+[0,1,2].map(i=>'<path class="us-drop"'+s(t+.6+i*.45)+' d="M100 74q-6 8 0 12q6-4 0-12z"/>').join('')+O(100,146,10,t+1.2,'us-ripple')+O(100,146,22,t+1.5,'us-ripple'),
  13:t=>O(100,100,56,t)+rays(100,100,12,48,54,t+.3)+G(D('M100 100L100 54',0,'us-needle')+F('M94 60l6-12l6 12z',0,'','#f2cf84'),t+.8,'us-turn')+F('M133 22h14v14h-14z',t+1.5,'us-kaaba')+P(100,100,5,t+.6,'us-gold'),
  14:t=>D('M50 168V90Q50 44 100 34Q150 44 150 90V168',t)+D('M66 168V96Q66 62 100 54Q134 62 134 96V168',t+.4,'us-soft')+G('<rect class="us-rug" x="74" y="120" width="52" height="48" rx="3"/>'+D('M84 168V140Q84 128 100 124Q116 128 116 140V168',0,'us-thin'),t+1,'us-unroll')+P(100,78,5,t+1.6,'us-glow'),
  15:t=>D('M20 170H180',t,'us-soft')+crescent(62,62,22,t+.3)+stars([[30,40],[110,30],[150,60,3],[40,100,3],[170,30]],t+.6)+G(lantern(140,100,0),t+.8,'us-swing'),
  16:t=>scale(100,64,t,[0,1,2].map(i=>'<g class="us-coin-drop"'+s(t+1.1+i*.3)+'>'+coin(50,94-i*7,0)+'</g><g class="us-coin-drop"'+s(t+1.25+i*.3)+'>'+coin(150,94-i*7,0)+'</g>').join(''))+stars([[40,40],[160,40,3]],t+1.9),
  17:t=>{const orb='<circle class="us-orbiter us-f"'+s(t+1.1)+' r="4"><animateMotion dur="2.6s" repeatCount="indefinite" path="M30 150a70 16 0 1 0 140 0a70 16 0 1 0 -140 0"/></circle>';
   // The light circles the Kaaba: behind it on the far half of the ring, in front of it on the near half.
   return '<defs><clipPath id="usNear17"><rect x="0" y="150" width="200" height="50"/></clipPath></defs>'+ground(t)+'<ellipse class="us-orbit"'+s(t+1.1)+' cx="100" cy="150" rx="70" ry="16"/>'+orb
    +F('M70 160V96L100 84L130 96V160Z',t+.2,'us-kaaba')+D('M70 112L100 100L130 112',t+.7,'us-gold-line')+D('M108 160v-22h12v22',t+.9,'us-thin')
    +'<g clip-path="url(#usNear17)"><ellipse class="us-orbit"'+s(t+1.1)+' cx="100" cy="150" rx="70" ry="16"/>'+orb+'</g>'},
  18:t=>ground(t)+dome(100,168,40,t+.1)+minaret(38,168,90,t+.5)+minaret(162,168,90,t+.6)+[[56,40],[144,46],[100,26]].map(([x,y],i)=>rays(x,y,8,4,12,t+1.3+i*.2)).join(''),
  19:t=>D('M60 168L100 128L140 168M60 128L140 168M140 128L60 168',t,'us-soft')+D('M100 128C80 112 56 112 44 118V88C56 82 80 82 100 98ZM100 128C120 112 144 112 156 118V88C144 82 120 82 100 98Z',t+.5)+rays(100,84,9,14,40,t+1.1),
  20:t=>[60,86,112,138].map((y,i)=>D('M36 '+y+'q16-8 32 0t32 0t32 0t32 0',t+i*.25,'us-soft')).join('')+[60,86,112,138].map((y,i)=>O(170,y,6,t+.4+i*.25,'us-d us-thin')+P(170,y,2,t+.6+i*.25,'us-gold')).join(''),
  21:t=>D('M10 168L70 80L100 112L130 70L190 168',t)+F('M118 112q8-10 16 0v12h-16z',t+.8,'us-cave')+crescent(150,40,12,t+1)+star(64,46,6,t+1.3)+D('M10 186q50-14 90 0t90 0',t+.4,'us-soft'),
  22:t=>ground(t)+F('M70 168V128H130V168Z',t+.2,'us-wall')+F('M76 128Q76 92 100 84Q124 92 124 128Z',t+.5,'us-green')+D('M100 84v-10',t+.9)+crescent(101,66,5,t+1)+D('M30 168V120M30 120q-14-4-20 4M30 120q14-4 20 4M30 120q-10-12-18-10M30 120q10-12 18-10',t+.8)+D('M170 168V116M170 116q-14-4-20 4M170 116q14-4 20 4M170 116q-10-12-18-10M170 116q10-12 18-10',t+1),
  23:t=>D('M10 156q22-12 45 0t45 0t45 0t45 0',t,'us-soft')+G(D('M54 136h92l-14 22H68z',0)+D('M100 136V84M100 88l34 40H100',.3),t+.4,'us-bob')+D('M10 176q22-12 45 0t45 0t45 0t45 0',t+.3,'us-soft')+D('M30 70a70 70 0 0 1 140 0',t+1.3,'us-rainbow'),
  24:t=>{const p=[[40,70],[72,44],[110,58],[150,40],[164,84],[128,110],[90,100],[56,128],[100,150],[146,148]];return D('M'+p.map(a=>a.join(' ')).join('L'),t+.3,'us-soft')+p.map(([x,y],i)=>star(x,y,6,t+i*.1)).join('')},
  25:t=>D('M30 130Q100 40 170 130',t,'us-soft')+[[30,130,0],[58,96,.25],[100,78,.5],[142,96,.75],[170,130,1]].map(([x,y,k],i)=>P(x,y,10,t+.3+i*.25,'us-moonball')+(k<1?'<circle class="us-p us-shade"'+s(t+.3+i*.25)+' cx="'+(x-20+k*40)+'" cy="'+y+'" r="10"/>':'')).join('')+T('١٤٤٨',100,170,18,t+1.6,'us-gold-t'),
  26:t=>D('M100 150C40 110 50 60 80 58C92 57 98 66 100 74C102 66 108 57 120 58C150 60 160 110 100 150Z',t)+G(F('M100 112q-14-12 0-28q14 16 0 28z',0,'us-petal')+F('M100 112q-22-2-22-22q18 0 22 22z',.15,'us-petal')+F('M100 112q22-2 22-22q-18 0-22 22z',.3,'us-petal'),t+1,'us-bloom')+D('M100 112v20',t+1.1,'us-thin'),
  27:t=>ground(t)+house(48,168,t+.1)+house(100,168,t+.35)+house(152,168,t+.6)+D('M48 120Q74 96 100 120Q126 96 152 120',t+1.2,'us-soft')+P(74,108,3,t+1.5,'us-gold')+P(126,108,3,t+1.6,'us-gold'),
  28:t=>D('M100 34L150 52V96C150 130 128 152 100 166C72 152 50 130 50 96V52Z',t)+D('M76 100l16 16l32-34',t+.9,'us-check')+F('M150 150q20-30 40-16q-14 30-40 16z',t+1.3,'us-green')+D('M150 150q14-8 30-12',t+1.4,'us-thin'),
  29:t=>D('M70 160C56 140 50 112 56 90C60 80 70 82 72 92L76 120M130 160C144 140 150 112 144 90C140 80 130 82 128 92L124 120',t)+D('M76 120Q100 134 124 120',t+.4,'us-soft')+[0,1,2,3].map(i=>'<circle class="us-rise-dot"'+s(t+.8+i*.3)+' cx="'+(90+i*7)+'" cy="110" r="3"/>').join('')+stars([[100,30,6],[70,50],[132,48]],t+1.3),
  30:t=>Array.from({length:33},(_,i)=>{const a=-Math.PI/2+i*Math.PI*2/33;return P((100+Math.cos(a)*62).toFixed(1),(100+Math.sin(a)*62).toFixed(1),3.4,t+i*.035,'us-gold')}).join('')+Array.from({length:33},(_,i)=>{const a=-Math.PI/2+i*Math.PI*2/33+.09;return P((100+Math.cos(a)*48).toFixed(1),(100+Math.sin(a)*48).toFixed(1),2.6,t+.4+i*.035,'us-glow')}).join('')+Array.from({length:33},(_,i)=>{const a=-Math.PI/2+i*Math.PI*2/33+.18;return P((100+Math.cos(a)*34).toFixed(1),(100+Math.sin(a)*34).toFixed(1),2,t+.8+i*.035,'us-gold')}).join('')+T('٩٩',100,112,32,t+1.9,'us-gold-t')
 };
 function svgFor(n){const f=SCENES[n]||SCENES[1];return '<svg class="us-svg" viewBox="0 0 200 200" aria-hidden="true">'+f(.15)+'</svg>'}

 // Haptics: a few soft taps on the scene's beats (the picture done, the companion arriving, then a success
 // pattern with the title), through the native Haptics plugin on iPhone. The Settings switch "Dokunsal geri
 // bildirim" (state.settings.haptic) turns them off; a tap that closes the scene cancels the rest.
 const HAPTIC_PLAN=[[1250,'impact','MEDIUM'],[1950,'impact','LIGHT'],[2250,'notification','SUCCESS']];
 const hapticOn=()=>st().settings?.haptic!==false;
 function buzz(kind,style){
  if(!hapticOn())return;
  try{if(Array.isArray(window.__dsUnitHapticSpy))window.__dsUnitHapticSpy.push(kind+':'+style)}catch(_){}
  let H=null;try{const C=window.Capacitor,native=!!(C&&(C.isNativePlatform?C.isNativePlatform():C.getPlatform&&C.getPlatform()!=='web'));H=native&&window.DEEN_NATIVE_PLUGIN?window.DEEN_NATIVE_PLUGIN('Haptics'):null}catch(_){H=null}
  if(!H)return;
  try{const p=kind==='notification'?H.notification?.({type:style}):H.impact?.({style});if(p&&p.catch)p.catch(()=>{})}catch(_){}
 }
 let buzzTimers=[];
 let pending=null,open=null,timer=0;
 function close(){if(!open)return;const o=open;open=null;clearTimeout(timer);buzzTimers.forEach(clearTimeout);buzzTimers=[];o.classList.add('out');setTimeout(()=>o.remove(),500)}
 function show(host,ev){
  const n=Number(String(ev.unit||'').replace(/\D/g,''))||1,l=lang(),a=animal();
  const o=document.createElement('div');o.className='ds-unit-scene'+(reduced()?' us-still':'');o.dataset.unit=String(n);o.setAttribute('role','status');
  let name='';try{name=String((typeof U!=='undefined'&&U[n-1])||ev.name||'')}catch(_){name=String(ev.name||'')}
  o.innerHTML='<div class="us-stage">'+svgFor(n)+'</div><img class="us-pet" alt="" aria-hidden="true" decoding="async"><small class="us-kicker"></small><b class="us-name"></b><span class="us-tap"></span>';
  const img=o.querySelector('.us-pet');img.onerror=()=>{img.onerror=null;img.src='assets/companions/owl/owl_celebrate.png'};img.src='assets/companions/'+a+'/'+a+'_celebrate.png';
  o.querySelector('.us-kicker').textContent=SAY[l].done(n);o.querySelector('.us-name').textContent=name;o.querySelector('.us-tap').textContent=SAY[l].tap;
  o.dir=l==='ar'?'rtl':'ltr';
  host.append(o);open=o;
  timer=setTimeout(close,reduced()?3500:4200);
  buzzTimers=(reduced()?[[150,'notification','SUCCESS']]:HAPTIC_PLAN).map(([ms,k,v])=>setTimeout(()=>buzz(k,v),ms));
 }
 function watch(){
  const base=window.celebrate;if(typeof base!=='function'){setTimeout(watch,300);return}
  if(base.__dsUnitScene)return;
  const w=function(e){try{if(e&&e.type==='unit_complete')pending={ev:{unit:e.unit,name:e.name},at:Date.now()}}catch(_){}return base.apply(this,arguments)};
  w.__dsUnitScene=true;window.celebrate=w;
 }
 watch();
 // The ceremony dialog handles taps itself, so the scene listens first (window, capture phase) and keeps
 // its tap from also skipping the ceremony underneath.
 window.addEventListener('click',e=>{if(open&&open.contains(e.target)){e.stopPropagation();e.preventDefault();close()}},true);
 function check(){
  if(!pending||open)return;
  const dlg=document.querySelector('dialog.v623-ceremony[open]');if(!dlg)return;
  const p=pending;pending=null;if(Date.now()-p.at>180000)return;
  show(dlg,p.ev);
 }
 new MutationObserver(check).observe(document.body||document.documentElement,{subtree:true,childList:true,attributes:true,attributeFilter:['open']});
 window.DEEN_UNIT_SCENES=Object.freeze({haptics:HAPTIC_PLAN.map(x=>x.join(':')),count:Object.keys(SCENES).length,svgFor,show:(n,host)=>show(host||document.body,{unit:'U'+n}),close});
})();

/* Screen/state flags for CSS. iPhone WebKit re-checks every `body:has(...)`
   rule on each DOM change anywhere in the page, which made long screens
   (Profile) paint late while scrolling. These attributes replace those rules. */
(function(){
 if(window.__deenScreenFlags)return;window.__deenScreenFlags=1;
 var de=document.documentElement,queued=false;
 function sync(){queued=false;var b=document.body;if(!b)return;
  var a=document.querySelectorAll('[id$="Screen"].active'),ids=[];for(var i=0;i<a.length;i++)ids.push(a[i].id);
  var s=ids.join(' ');if(b.getAttribute('data-screen')!==s)b.setAttribute('data-screen',s);
  var rv=document.querySelector('#lesson #resultView.show');b.classList.toggle('deen-result-show',!!rv);
  /* room is kept only for an admin button that really stands in the top corner */var ad=document.getElementById('deenMobileAdminButton'),ar=ad&&ad.getClientRects()[0];de.classList.toggle('deen-has-admin',!!(ar&&ar.top<120&&ar.width));}
 function q(){if(!queued){queued=true;(window.queueMicrotask||setTimeout)(sync)}}
 function start(){sync();new MutationObserver(function(ms){for(var i=0;i<ms.length;i++){var m=ms[i];
   if(m.type==='childList'){q();return}var t=m.target;if(t.id&&(/Screen$/.test(t.id)||t.id==='resultView')){q();return}}})
  .observe(document.body,{subtree:true,childList:true,attributes:true,attributeFilter:['class']});}
 if(document.body)start();else document.addEventListener('DOMContentLoaded',start);
})();

/* Lesson result: next to the big "go on" button there is always a quiet way out, so nobody is pulled into the next lesson.
   Finishing a stage or a final keeps its single button: it already leads home, through the celebration. */
(()=>{
 'use strict';
 if(window.DEEN_RESULT_HOME)return;window.DEEN_RESULT_HOME=true;
 const T={tr:['Bugünlük yeter, ana sayfaya dön','SIRADAKİ DERSE GEÇ'],en:['That’s enough for now, go home','NEXT LESSON'],de:['Für heute genug, zur Startseite','NÄCHSTE LEKTION'],fr:['Ça suffit pour l’instant, accueil','LEÇON SUIVANTE'],ar:['يكفي الآن، إلى الصفحة الرئيسية','الدرس التالي']};
 const t=()=>T[(()=>{try{return DEEN_APP_LOCALE.get()}catch(_){return 'tr'}})()]||T.tr;
 function add(){
  const rv=document.getElementById('resultView'),btn=document.getElementById('resultContinueBtn');
  if(!rv||!btn||!rv.classList.contains('show'))return;
  document.getElementById('dsResultHome')?.remove();
  let s=null;try{s=session}catch(_){}
  // continueJourney is the button's own way home; only a button that starts the next lesson needs the second one.
  const retry=btn.dataset.dsRetry==='1';
  if(!s||s.final||!btn.classList.contains('v680-next-cta')||(btn.dataset.dsNext!=='1'&&!retry))return;
  // "Collect your reward" would be misleading here: the reward was already given.
  if(!retry&&/^(ÖDÜLÜ AL|AÇILMA)/.test(btn.textContent))btn.textContent=t()[1];
  if(document.getElementById('v624SecondaryResult'))return; // a review already has its own way back
  const b=document.createElement('button');b.type='button';b.id='dsResultHome';b.className='ds-result-home';b.textContent=t()[0];
  b.onclick=()=>{b.disabled=true;try{typeof continueJourney==='function'?continueJourney():(finishLesson(),navigate('learnScreen'))}catch(_){try{finishLesson();navigate('learnScreen')}catch(__){}}};
  btn.after(b);
 }
 document.addEventListener('deen:lesson-result',()=>{document.getElementById('dsResultHome')?.remove();setTimeout(add,160)});
 document.addEventListener('deen:question-rendered',()=>document.getElementById('dsResultHome')?.remove());
})();

/* The app's bottom sheet closes with a tap outside it, like every other sheet. Not while a companion must be chosen, and
   only when the press also began outside (a drag that ends there is not a tap). */
(()=>{
 'use strict';
 let from=null;const outside=e=>{const d=document.getElementById('v5Sheet');if(!d||!d.open||e.target!==d)return null;const r=d.getBoundingClientRect();return e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom?d:null};
 document.addEventListener('pointerdown',e=>{from=outside(e)},true);
 document.addEventListener('click',e=>{const d=outside(e),ok=d&&from===d;from=null;if(!ok||d.dataset.companionRequired==='1')return;try{closeSheet()}catch(_){d.close()}});
})();

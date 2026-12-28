
(()=>{
 if(window.__deenV998PremiumOnboarding)return;window.__deenV998PremiumOnboarding=true;
 const VERSION='9.12.77-LOCALIZED-ONBOARDING',ONBOARDING_VERSION=5;
 const T=(key,params)=>window.DEEN_I18N.t(key,params);
 const AGES={
  child:{label:'Çocuk',range:'8–12',icon:'📚',desc:'Kısa, sade ve görsel ağırlıklı anlatım'},
  teen:{label:'Genç',range:'13–17',icon:'🎓',desc:'Açık, akıcı ve günlük hayata yakın örnekler'},
  adult:{label:'Yetişkin',range:'18+',icon:'📖',desc:'Daha derin, dengeli ve düzenli açıklamalar'}
 };
 const ANIMALS=window.DEEN_COMPANION?.animals||{
  lion:{emoji:'🦁',name:'Aslan',trait:'Cesaret'},wolf:{emoji:'🐺',name:'Kurt',trait:'Kararlılık'},owl:{emoji:'🦉',name:'Baykuş',trait:'Öğrenme / Bilgelik'},turtle:{emoji:'🐢',name:'Kaplumbağa',trait:'Sabır'},eagle:{emoji:'🦅',name:'Kartal',trait:'Odak'},cat:{emoji:'🐈',name:'Kedi',trait:'Sakinlik'}
 };
 const GOAL_BY_MINUTES={5:1,10:2,15:3};
 // Why / companion meeting / pledge add weight to the start. Automated test browsers skip them unless deen_ob_test=1.
 const LIVE=(()=>{try{return !(navigator.webdriver===true&&localStorage.getItem('deen_ob_test')!=='1')}catch(_){return true}})();
 const REASONS=[['prayer','🕌'],['quran','📖'],['faith','🌙'],['child','👨‍👧']];
 const motionOff=()=>{try{return matchMedia('(prefers-reduced-motion: reduce)').matches}catch(_){return false}};
 const petArt=id=>'assets/companions/'+id+'/'+id+'_celebrate.png';
 const esc=s=>String(s??'').replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));

 function ensure(){
  state.profile=state.profile&&typeof state.profile==='object'?state.profile:{};
  if(!String(state.profile.name||'').trim())state.profile.name='Yolcu';
  if(!AGES[state.learningProfile])state.learningProfile='teen';
  if(!ANIMALS[state.profile.companion])state.profile.companion=null;
  if(![5,10,15].includes(Number(state.minutes)))state.minutes=10;
  state.dailyGoal=GOAL_BY_MINUTES[Number(state.minutes)]||2;
 }

 function close(){
  document.getElementById('v998Onboarding')?.remove();
  const phone=document.querySelector('.phone');if(phone)phone.inert=false;
  try{document.getElementById('v5Sheet')?.close?.()}catch(e){}
 }

 function brand(){return '<div class="v998-brand"><span class="v998-brand-mark"></span><span>DEEN</span></div>'}
 function dots(step){return '<div class="v998-dots">'+Array.from({length:6},(_,i)=>'<i class="'+(i===step?'on':'')+'"></i>').join('')+'</div>'}
 function primary(label,action){return '<button class="v998-primary" type="button" onclick="'+action+'"><span>'+label+'</span></button>'}

 function frame(step,content,{back=true,dotsOn=true,bottom=''}={}){
  const previous=document.getElementById('v998Onboarding');
  const lastStep=previous?Number(previous.dataset.step):null;
  const direction=lastStep===null?'initial':step===lastStep?'steady':step>lastStep?'forward':'backward';
  close();
  const root=document.createElement('div');
  root.id='v998Onboarding';
  root.dataset.step=String(step);
  root.dataset.deenMotion=direction;
  root.dataset.totalSteps='7';
  root.innerHTML='<div class="v998-shell"><div class="v998-screen"><div class="v998-top">'+
    (back?'<button class="v998-back" type="button" onclick="onboarding('+(step-1)+')" aria-label="'+esc(T('back'))+'">‹</button>':'')+
    brand()+'</div>'+content+(dotsOn?dots(step):'')+'<div class="v998-bottom">'+bottom+'</div></div></div>';
  root.lang=window.DEEN_APP_LOCALE.get();
  root.querySelectorAll('.v998-copy,.v998-helper').forEach(el=>el.dir=root.lang==='ar'?'rtl':'ltr');
  const phone=document.querySelector('.phone');if(phone)phone.inert=true;
  document.body.appendChild(root);
  return root;
 }

 function ageCards(){
  return '<div class="v998-list">'+Object.entries(AGES).map(([id,a])=>
    '<button class="v998-choice '+(state.onboardingAgeChosen&&state.learningProfile===id?'selected':'')+'" type="button" onclick="DEEN_PREMIUM_ONBOARDING.age(\''+id+'\')">'+
    '<span class="choice-ico">'+a.icon+'</span><span><b>'+esc(T(id))+' ('+a.range+')</b><small>'+esc(T(id+'Desc'))+'</small></span><span class="v998-radio"></span></button>'
  ).join('')+'</div>';
 }

 function animalCards(){
  return '<div class="v998-animal-grid">'+Object.entries(ANIMALS).map(([id,a])=>
    '<button data-animal="'+id+'" class="v998-animal '+(state.profile.companion===id?'selected':'')+'" type="button" onclick="DEEN_PREMIUM_ONBOARDING.animal(\''+id+'\')">'+
    '<span class="check"></span><span class="emoji">'+a.emoji+'</span><b>'+esc(T(id))+'</b><small>'+esc(T(id+'Trait'))+'</small></button>'
  ).join('')+'</div>';
 }

 function timeCards(){
  return '<div class="v998-list">'+[5,10,15].map(n=>
    '<button class="v998-choice '+(Number(state.minutes)===n?'selected':'')+'" type="button" onclick="DEEN_PREMIUM_ONBOARDING.minutes('+n+')">'+
    '<span class="choice-ico">◷</span><span><b>'+esc(T('minutes',{n}))+'</b><small>'+esc(T('time'+n))+
    '</small></span><span class="v998-radio"></span></button>'
  ).join('')+'</div>';
 }

 function summary(){
  const a=ANIMALS[state.profile.companion]||ANIMALS.owl;
  const p=AGES[state.learningProfile]||AGES.teen;
  return '<div class="v998-summary">'+
   [['♙',T('nameLabel'),esc(state.profile.name==='Yolcu'?T('traveller'):state.profile.name||T('traveller'))],
    ['⌂',T('ageLabel'),T(state.learningProfile||'teen')],
    ['✦',T('animalLabel'),T(state.profile.companion||'owl')],
    ['◷',T('timeLabel'),T('minutes',{n:state.minutes})],
    ['◎',T('goalLabel'),T('lessons',{n:state.dailyGoal})]]
   .map(x=>'<div class="v998-summary-row"><span class="ico">'+x[0]+'</span><span>'+x[1]+':</span><b>'+x[2]+'</b></div>').join('')+
  '</div>';
 }

 function render(step=0){
  ensure();
  // Hard prerequisite: even a direct onboarding(5) must ask for language first.
  if(state?.settings?.onboardingLanguageConfirmed!==true)
    return window.DEEN_LANGUAGE_ONBOARDING?.render?.()||false;
  step=Math.max(0,Math.min(5,Number(step)||0));
  // Remember the step so a restart (iOS can kill the app in the background) resumes here.
  if(!state.onboarded&&state.onboardingStep!==step){state.onboardingStep=step;try{saveState()}catch(_){}}

  if(step===0)return frame(0,
    '<div class="v998-copy"><h1>'+esc(T('welcome'))+'</h1><p>'+esc(T('welcomeSub'))+'</p></div>'+
    '<p class="deen-guest-note">'+esc(T('guestNote'))+'</p>',
    {back:false,bottom:primary(esc(T('guest')),'onboarding(1)')}
  );

  if(step===1)return frame(1,
    '<div class="v998-copy"><h1>'+esc(T('nameTitle'))+'</h1><p>'+esc(T('nameSub'))+'</p></div>'+
    '<label class="v998-field"><span class="ico">♙</span><input id="v998Name" maxlength="24" autocomplete="name" placeholder="'+esc(T('namePlaceholder'))+'" value="'+esc(state.profile.name==='Yolcu'?'':state.profile.name)+'"></label>'+
    '<p class="v998-helper">'+esc(T('nameHelp'))+'</p>',
    {bottom:primary(esc(T('next')),'DEEN_PREMIUM_ONBOARDING.nameNext()')}
  );

  if(step===2){const r=frame(2,
    '<div class="v998-copy"><h1>'+esc(T('ageTitle'))+'</h1><p>'+esc(T('ageSub'))+'</p></div>'+
    ageCards(),
    {bottom:primary(esc(T('next')),'DEEN_PREMIUM_ONBOARDING.ageNext()')}
  );const b=LIVE&&r.querySelector('.v998-back');if(b)b.setAttribute('onclick','DEEN_PREMIUM_ONBOARDING.why()');return r}

  if(step===3)return frame(3,
    '<div class="v998-copy" style="margin-top:28px"><h1>'+esc(T('animalTitle'))+'</h1><p>'+esc(T('animalSub'))+'</p></div>'+
    animalCards(),
    {bottom:primary(esc(T(state.profile.companion?'next':'chooseAnimal')),'DEEN_PREMIUM_ONBOARDING.animalNext()')}
  );

  if(step===4)return frame(4,
    '<div class="v998-copy"><h1>'+esc(T('timeTitle'))+'</h1><p>'+esc(T('timeSub'))+'</p></div>'+
    timeCards()+
    '<p class="v998-helper">ⓘ '+esc(T('timeHelp'))+'</p>',
    {bottom:primary(esc(T('next')),'onboarding(5)')}
  );

  const a=ANIMALS[state.profile.companion]||ANIMALS.owl;
  if(LIVE)setTimeout(armPledge,0);
  return frame(5,
    '<div class="v998-copy"><span class="v998-tag">✓ '+esc(T('setupDone'))+'</span><h1>'+esc(T('ready'))+'</h1><p>'+esc(T('readySub'))+'</p></div>'+
    summary(),
    {dotsOn:false,bottom:(LIVE?pledge():primary(esc(T('start')),'DEEN_PREMIUM_ONBOARDING.finish()'))+'<button class="v998-secondary" type="button" onclick="onboarding(1)">'+esc(T('edit'))+'</button>'}
  );
 }

 function nameNext(){
  ensure();
  const input=document.getElementById('v998Name');
  const name=String(input?.value||'').trim().slice(0,24);
  // A name is required: an empty field used to continue silently as "Yolcu".
  if(input&&!name){
   const help=input.closest('.v998-field')?.nextElementSibling;
   if(help&&help.classList.contains('v998-helper')){help.textContent=T('nameRequired')||help.textContent;help.classList.add('is-error')}
   const field=input.closest('.v998-field');if(field){field.classList.remove('is-error');void field.offsetWidth;field.classList.add('is-error')}
   input.setAttribute('aria-invalid','true');try{input.focus()}catch(e){}
   return;
  }
  state.profile.name=name||'Yolcu';
  try{saveState()}catch(e){}
  if(LIVE)return why();
  render(2);
 }

 // Nothing is preselected and the step cannot be passed over: the page before it moves on by itself, so a second tap on
 // "continue" used to land here and quietly made a child an adult.
 function ageNext(){
  if(LIVE&&!state.onboardingAgeChosen){const l=document.querySelector('#v998Onboarding .v998-list');if(l){l.classList.remove('is-error');void l.offsetWidth;l.classList.add('is-error')}{const q=document.querySelector('#v998Onboarding .v998-copy p');if(q){q.textContent=T('whyPick');q.classList.add('is-error')}}return}
  if(!state.onboardingAgeChosen){state.learningProfile='adult';try{window.DEEN_AGE_PROFILE?.set?.('adult',{persist:false,refresh:false})}catch(e){}try{saveState()}catch(e){}}
  render(3);
 }

 function age(id){
  if(!AGES[id])return;
  state.learningProfile=id;
  state.onboardingAgeChosen=true;
  try{window.DEEN_AGE_PROFILE?.set?.(id,{persist:false,refresh:false})}catch(e){}
  try{saveState()}catch(e){}
  render(2);
 }

 function animal(id){
  if(!ANIMALS[id])return;
  state.profile.companion=id;
  try{saveState()}catch(e){}
  render(3);
 }

 function animalNext(){
  if(!state.profile.companion){
    try{toast?.(T('chooseAnimal'))}catch(e){}
    return;
  }
  if(LIVE)return meet();
  render(4);
 }

 function minutes(n){
  n=Number(n);
  if(![5,10,15].includes(n))return;
  state.minutes=n;
  state.dailyGoal=GOAL_BY_MINUTES[n];
  try{saveState()}catch(e){}
  render(4);
 }

 // Kept only for compatibility with any stale inline handler from an older cached screen.
 function goal(n){
  n=Math.max(1,Math.min(3,Number(n)||2));
  state.dailyGoal=n;
  state.minutes=n===1?5:n===3?15:10;
  try{saveState()}catch(e){}
  render(4);
 }

 // After the promise: warm gold light opens from the button, the companion and "your journey begins", then home.
 function finishWave(){
  if(window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches)return;
  document.querySelector('.deen-onboard-liquid')?.remove();
  const btn=document.querySelector('#v998Onboarding .v998-hold,#v998Onboarding .v998-primary');
  const r=btn?.getBoundingClientRect?.();
  const x=r?((r.left+r.width/2)/innerWidth*100).toFixed(1)+'%':'50%',y=r?((r.top+r.height/2)/innerHeight*100).toFixed(1)+'%':'85%';
  const id=state.profile?.companion||'owl';
  const wave=document.createElement('div');
  wave.className='deen-onboard-liquid';
  wave.setAttribute('aria-hidden','true');
  wave.style.setProperty('--x',x);wave.style.setProperty('--y',y);
  wave.innerHTML='<div class="dawn-light"></div><div class="dawn-rays"></div>'+
   Array.from({length:16},(_,i)=>{const ang=i/16*Math.PI*2,d=140+(i%3)*60;return '<i class="dawn-spark" style="--tx:'+Math.round(Math.cos(ang)*d)+'px;--ty:'+Math.round(Math.sin(ang)*d)+'px;--d:'+(0.1+(i%4)*0.05).toFixed(2)+'s"></i>'}).join('')+
   '<img class="dawn-pet" alt="" src="'+petArt(id)+'"><p class="dawn-text">'+esc(T('journeyStarts'))+'</p>';
  document.body.appendChild(wave);
  try{typeof sound==='function'&&sound('dawn')}catch(e){}
  setTimeout(()=>wave.remove(),4850);
 }

 function finish(){
  if(state?.settings?.onboardingLanguageConfirmed!==true)return window.DEEN_LANGUAGE_ONBOARDING?.render?.()||false;
  ensure();
  if(!state.profile.companion)return render(3);
  if(window.DEEN_BOOT&&!window.DEEN_BOOT.isReady()){window.DEEN_BOOT.finishOnboarding(finish);return false}
  state.onboarded=true;
  state.onboardingVersion=ONBOARDING_VERSION;
  try{saveState()}catch(e){}
  finishWave();
  close();
  try{updateUI()}catch(e){}
  try{window.DEEN_PROFILE_COMPANION_SYNC?.apply?.()}catch(e){}
  try{window.DEEN_COMPANION_ASSETS?.renderProfile?.()}catch(e){}
  // The first look at the home page starts at its top, with the "start your first lesson" card.
  const top=()=>{for(const id of ['learnScreen','learnScroll'])try{const n=document.getElementById(id);if(n)n.scrollTop=0}catch(e){}};
  top();requestAnimationFrame(top);setTimeout(top,350);
 }

 function skip(){
  if(state?.settings?.onboardingLanguageConfirmed!==true)return window.DEEN_LANGUAGE_ONBOARDING?.render?.()||false;
  ensure();
  state.profile.name=state.profile.name||'Yolcu';
  if(!state.onboardingAgeChosen||!AGES[state.learningProfile])state.learningProfile='adult';
  state.profile.companion=state.profile.companion||'owl';
  state.minutes=10;
  state.dailyGoal=2;
  finish();
 }

 // "Why do you want to learn?" between the name and the age.
 function why(){
  const r=frame(2,
   '<div class="v998-copy"><h1>'+esc(T('whyTitle'))+'</h1><p>'+esc(T('whySub'))+'</p></div>'+
   '<div class="v998-list">'+REASONS.map(([id,ico])=>
    '<button class="v998-choice '+(state.learningReason===id?'selected':'')+'" type="button" data-reason="'+id+'" onclick="DEEN_PREMIUM_ONBOARDING.reason(\''+id+'\')">'+
    '<span class="choice-ico">'+ico+'</span><span><b>'+esc(T('why_'+id))+'</b></span><span class="v998-radio"></span></button>').join('')+'</div>',
   {bottom:primary(esc(T('next')),'DEEN_PREMIUM_ONBOARDING.reasonNext()')});
  r.dataset.sub='why';
  return r;
 }
 function reason(id){
  if(!REASONS.some(x=>x[0]===id))return;
  state.learningReason=id;try{saveState()}catch(e){}
  document.querySelectorAll('#v998Onboarding [data-reason]').forEach(b=>b.classList.toggle('selected',b.dataset.reason===id));
  clearTimeout(reason.t);reason.t=setTimeout(()=>{if(document.querySelector('#v998Onboarding[data-sub="why"]'))render(2)},420);
 }
 function reasonNext(){
  if(!state.learningReason){const l=document.querySelector('#v998Onboarding .v998-list');if(l){l.classList.remove('is-error');void l.offsetWidth;l.classList.add('is-error')}{const q=document.querySelector('#v998Onboarding .v998-copy p');if(q){q.textContent=T('whyPick');q.classList.add('is-error')}}return}
  render(2);
 }

 // Meeting the companion: a short scene after it is chosen.
 function meet(){
  const id=state.profile.companion||'owl';
  const root=document.getElementById('v998Onboarding');
  if(!root)return render(4);
  document.querySelector('.v998-meet')?.remove();
  const o=document.createElement('div');o.className='v998-meet';o.setAttribute('role','dialog');o.setAttribute('aria-modal','true');
  o.dir=window.DEEN_APP_LOCALE?.get?.()==='ar'?'rtl':'ltr';
  const nm=state.profile.name&&state.profile.name!=='Yolcu'?state.profile.name:T('traveller');
  const say=T('meetSay',{name:nm,pet:T(id)})+' '+T('meetGoal_'+(state.learningReason||'faith'));
  o.innerHTML='<div class="v998-meet-rays"></div><div class="v998-meet-glow"></div>'+
   '<div class="v998-meet-stars">'+Array.from({length:14},(_,i)=>'<i style="--x:'+((i*37)%100)+'%;--y:'+((i*53)%70)+'%;--d:'+(i%5)*0.25+'s"></i>').join('')+'</div>'+
   '<img class="v998-meet-pet" alt="" src="'+petArt(id)+'">'+
   '<div class="v998-meet-name">'+esc(T(id))+'</div>'+
   '<p class="v998-meet-say"></p>'+
   '<button class="v998-primary v998-meet-go" type="button"><span>'+esc(T('meetGo'))+'</span></button>';
  root.appendChild(o);
  const p=o.querySelector('.v998-meet-say'),go=o.querySelector('.v998-meet-go');
  requestAnimationFrame(()=>o.classList.add('on'));
  try{navigator.vibrate&&navigator.vibrate([15,60,25])}catch(e){}
  try{typeof sound==='function'&&sound('meet')}catch(e){}
  // The line types itself out, then the button appears.
  let k=0;const chars=[...say];const start=motionOff()?0:900;
  const type=()=>{if(!o.isConnected)return;if(motionOff()){p.textContent=say;go.classList.add('show');return}
   p.textContent=chars.slice(0,++k).join('');if(k%3===0&&!spoken)try{typeof sound==='function'&&sound('guideType')}catch(e){}if(k<chars.length)setTimeout(type,28);else go.classList.add('show')};
  // The companion says it aloud too (without the player's name).
  let spoken=false;try{spoken=!!window.DEEN_VOICE?.say(window.DEEN_VOICE.pet(id),['@meet:'+id,T('meetGoal_'+(state.learningReason||'faith'))])}catch(e){}
  setTimeout(type,start);
  const done=()=>{if(!o.isConnected)return;try{window.DEEN_VOICE?.stop()}catch(e){}o.classList.add('out');setTimeout(()=>{o.remove();render(4)},motionOff()?0:320)};
  go.onclick=e=>{e.stopPropagation();try{typeof sound==='function'&&sound('guideMove')}catch(_){}done()};
  o.addEventListener('click',()=>{if(k<chars.length){k=chars.length;p.textContent=say;go.classList.add('show')}});
  return o;
 }

 // The pledge: hold the button to promise the daily minutes.
 function pledge(){
  return '<p class="v998-pledge-line">'+esc(T('pledgeLine',{n:state.minutes||10}))+'</p>'+
   '<button class="v998-primary v998-hold" type="button" aria-label="'+esc(T('pledgeHold'))+'"><i class="v998-hold-fill"></i><span>'+esc(T('pledgeHold'))+'</span></button>';
 }
 function armPledge(){
  const b=document.querySelector('#v998Onboarding .v998-hold');if(!b||b.dataset.armed)return;b.dataset.armed='1';
  const MS=motionOff()?300:1300;let t0=0,raf=0,doneFlag=false,lastStep=0;
  const fill=b.querySelector('.v998-hold-fill');
  const tick=()=>{const k=Math.min(1,(performance.now()-t0)/MS);fill.style.transform='scaleX('+k+')';
   if(k>=1){doneFlag=true;b.classList.add('done');b.querySelector('span').textContent=T('pledgeDone');try{navigator.vibrate&&navigator.vibrate([30,50,60])}catch(e){}
    try{typeof sound==='function'&&sound('pledgeDone')}catch(e){}setTimeout(finish,motionOff()?0:650);return}
   const step=k>=.75?3:k>=.5?2:k>=.25?1:0;if(step>lastStep){lastStep=step;try{typeof sound==='function'&&sound('pledge'+step)}catch(e){}try{navigator.vibrate&&navigator.vibrate(8)}catch(e){}}
   raf=requestAnimationFrame(tick)};
  const down=e=>{if(doneFlag)return;e.preventDefault();t0=performance.now();lastStep=0;b.classList.add('holding');cancelAnimationFrame(raf);raf=requestAnimationFrame(tick)};
  const up=()=>{if(doneFlag)return;cancelAnimationFrame(raf);b.classList.remove('holding');fill.style.transform='scaleX(0)';
   if(t0&&performance.now()-t0<MS){const h=document.querySelector('#v998Onboarding .v998-pledge-line');if(h){h.classList.remove('nudge');void h.offsetWidth;h.classList.add('nudge')}}t0=0};
  b.addEventListener('pointerdown',down);['pointerup','pointerleave','pointercancel'].forEach(ev=>b.addEventListener(ev,up));
  b.addEventListener('contextmenu',e=>e.preventDefault());
  // Keyboard and screen readers: Enter or Space confirms at once.
  b.addEventListener('keydown',e=>{if((e.key==='Enter'||e.key===' ')&&!doneFlag){e.preventDefault();doneFlag=true;finish()}});
 }

 window.onboarding=render;
 try{onboarding=render}catch(e){}
 window.finishOnboarding=finish;
 window.DEEN_PREMIUM_ONBOARDING={
  version:VERSION,
  render,nameNext,age,ageNext,animal,animalNext,minutes,goal,finish,skip,reason,reasonNext,why,meet,
  transitions:{type:'soft-slide',durationMs:320,cardDelayMs:48,finish:'mint-liquid',finishDurationMs:720},
  snapshot:()=>({
    name:state.profile?.name,
    age:state.learningProfile,
    animal:state.profile?.companion,
    minutes:state.minutes,
    goal:state.dailyGoal,
    reason:state.learningReason,
    onboarded:state.onboarded,
    version:state.onboardingVersion,
    step:Number(document.getElementById('v998Onboarding')?.dataset?.step||-1),
    totalSteps:7
  })
 };
})();

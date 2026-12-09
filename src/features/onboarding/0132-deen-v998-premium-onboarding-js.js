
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
    '<button class="v998-choice '+(state.learningProfile===id?'selected':'')+'" type="button" onclick="DEEN_PREMIUM_ONBOARDING.age(\''+id+'\')">'+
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

  if(step===2)return frame(2,
    '<div class="v998-copy"><h1>'+esc(T('ageTitle'))+'</h1><p>'+esc(T('ageSub'))+'</p></div>'+
    ageCards(),
    {bottom:primary(esc(T('next')),'onboarding(3)')}
  );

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
  return frame(5,
    '<div class="v998-copy"><span class="v998-tag">✓ '+esc(T('setupDone'))+'</span><h1>'+esc(T('ready'))+'</h1><p>'+esc(T('readySub'))+'</p></div>'+
    summary(),
    {dotsOn:false,bottom:primary(esc(T('start')),'DEEN_PREMIUM_ONBOARDING.finish()')+'<button class="v998-secondary" type="button" onclick="onboarding(1)">'+esc(T('edit'))+'</button>'}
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
  render(2);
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

 function finishWave(){
  if(window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches)return;
  document.querySelector('.deen-onboard-liquid')?.remove();
  const wave=document.createElement('div');
  wave.className='deen-onboard-liquid';
  wave.setAttribute('aria-hidden','true');
  wave.addEventListener('animationend',()=>wave.remove(),{once:true});
  document.body.appendChild(wave);
  setTimeout(()=>wave.remove(),850);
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
  try{scrollToCurrent('U01')}catch(e){}
 }

 function skip(){
  if(state?.settings?.onboardingLanguageConfirmed!==true)return window.DEEN_LANGUAGE_ONBOARDING?.render?.()||false;
  ensure();
  state.profile.name=state.profile.name||'Yolcu';
  state.learningProfile=AGES[state.learningProfile]?state.learningProfile:'teen';
  state.profile.companion=state.profile.companion||'owl';
  state.minutes=10;
  state.dailyGoal=2;
  finish();
 }

 window.onboarding=render;
 try{onboarding=render}catch(e){}
 window.finishOnboarding=finish;
 window.DEEN_PREMIUM_ONBOARDING={
  version:VERSION,
  render,nameNext,age,animal,animalNext,minutes,goal,finish,skip,
  transitions:{type:'soft-slide',durationMs:320,cardDelayMs:48,finish:'mint-liquid',finishDurationMs:720},
  snapshot:()=>({
    name:state.profile?.name,
    age:state.learningProfile,
    animal:state.profile?.companion,
    minutes:state.minutes,
    goal:state.dailyGoal,
    onboarded:state.onboarded,
    version:state.onboardingVersion,
    step:Number(document.getElementById('v998Onboarding')?.dataset?.step||-1),
    totalSteps:7
  })
 };
})();


(()=>{
 if(window.__deenV994AnimalCompanion)return;window.__deenV994AnimalCompanion=true;
 const VERSION='9.9.4-ANIMAL-COMPANION',STATE_VERSION=50;
 const ANIMALS={
  lion:{emoji:'🦁',name:'Aslan',trait:'Cesaret'},
  wolf:{emoji:'🐺',name:'Kurt',trait:'Kararlılık'},
  owl:{emoji:'🦉',name:'Baykuş',trait:'Öğrenme · Bilgelik'},
  turtle:{emoji:'🐢',name:'Kaplumbağa',trait:'Sabır'},
  eagle:{emoji:'🦅',name:'Kartal',trait:'Odak'},
  cat:{emoji:'🐈',name:'Kedi',trait:'Sakinlik'}
 };
 const esc=s=>String(s??'').replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
 // Source-aware companion labels, with a safe fallback during early boot.
 const T=key=>{
  const localized=window.DEEN_I18N?.t?.(key);
  if(typeof localized==='string'&&localized.trim()&&localized!==key)return localized;
  const m=String(key).match(/^(lion|wolf|owl|turtle|eagle|cat)(Trait)?$/);
  return m?ANIMALS[m[1]][m[2]?'trait':'name']:key;
 };
 let pickerMode='profile',entryPromptShown=false;
 function ensure(){
  try{
   state.profile=state.profile&&typeof state.profile==='object'?state.profile:{name:'Yolcu',frame:false,goldPath:false};
   const id=String(state.profile.companion||'');
   if(id&&!ANIMALS[id])state.profile.companion=null;
   state.stateVersion=Math.max(STATE_VERSION,Number(state.stateVersion)||0);
  }catch(e){}
 }
 function current(){ensure();const id=String(state?.profile?.companion||'');return ANIMALS[id]?{id,...ANIMALS[id]}:null}
 function cards(){
  const active=current()?.id||'';
  return '<div class="v994-animal-grid">'+Object.entries(ANIMALS).map(([id,a])=>'<button type="button" class="v994-animal-card '+(active===id?'selected':'')+'" onclick="DEEN_COMPANION.select(\''+id+'\')"><span class="animal" aria-hidden="true"><img src="assets/companions/'+id+'/'+id+'_avatar.png" data-own-look="1" alt="" decoding="async" draggable="false"></span><b>'+esc(T(id))+'</b><small>'+esc(T(id+'Trait'))+'</small></button>').join('')+'</div>';
 }
 function setRequired(on){
  const d=document.getElementById('v5Sheet');if(!d)return;
  if(on)d.dataset.companionRequired='1';else delete d.dataset.companionRequired;
 }
 function open(mode='profile'){
  ensure();pickerMode=mode;
  const required=mode==='onboarding'||mode==='required';
  if(typeof sheet!=='function')return false;
  sheet('Yol arkadaşını seç','<p>DEEN boyunca sana eşlik edecek hayvanı seç. Bu bir kişilik testi değil; sadece senin görsel yol arkadaşın.</p>'+cards()+'<p class="v994-picker-note">Seçimini daha sonra Profil ekranındaki hayvana dokunarak değiştirebilirsin.</p>');
  setRequired(required);
  return true;
 }
 function select(id){
  if(!ANIMALS[id])return false;ensure();
  state.profile.companion=id;
  try{saveState()}catch(e){}
  const mode=pickerMode;setRequired(false);
  if(mode==='onboarding'){
   try{BASE_ONBOARDING(0)}catch(e){try{closeSheet()}catch(_){}}
  }else{
   try{closeSheet()}catch(e){}
   try{updateUI()}catch(e){}
   setTimeout(()=>{decorateProfile();retireLegacyCharacterUi()},0);
  }
  return true;
 }
 function decorateProfile(){
  const a=current(),root=document.getElementById('profileScreenBody');if(!a||!root)return false;
  const avatar=root.querySelector('.v5-profilehead .v5-avatar.large');if(!avatar)return false;
  avatar.classList.add('v994-companion-avatar');avatar.innerHTML='<span class="v994-profile-animal" aria-hidden="true">'+a.emoji+'</span>';
  avatar.title=a.name+' · '+a.trait;avatar.setAttribute('aria-label','Yol arkadaşın '+a.name+'. Değiştirmek için dokun.');
  avatar.onclick=()=>open('profile');
  return true;
 }
 function decorateStreak(){
  const a=current(),body=document.getElementById('v5SheetBody');if(!a||!body||document.getElementById('v994StreakCompanion'))return false;
  const streak=Number(state?.streakMeta?.currentStreak??state?.streak??0)||0;
  body.insertAdjacentHTML('afterbegin','<div class="v994-streak-companion" id="v994StreakCompanion"><span class="animal" aria-hidden="true">'+a.emoji+'</span><div><b>'+esc(window.DEEN_SOCIAL?.petName?.()||a.name)+' · '+esc(deenL("Seri: {n} gün","Streak: {n} days","Serie: {n} Tage","Série : {n} jours","السلسلة: {n} يوم").replace('{n}',streak))+'</b><small>'+esc(deenL("Bugün de küçük bir adım yeter.","A small step is enough today.","Heute genügt ein kleiner Schritt.","Un petit pas suffit aujourd’hui.","خطوة صغيرة تكفي اليوم."))+'</small></div></div>');
  return true;
 }
 function reaction(){
  const a=current(),rv=document.getElementById('resultView');if(!a||!rv?.classList.contains('show'))return false;
  rv.querySelector('#v994ResultCompanion')?.remove();
  const total=Number(session?.questions?.length)||0,pct=total?Math.round((Number(session?.correct)||0)/total*100):0;
  const perfect=pct===100;
  const ok70=pct>=50;
  const msg=perfect?a.name+' seninle kutluyor!':ok70?a.name+' gururla yanında.':'Bir adım daha — '+a.name+' yanında.';
  const sub=perfect?'Kusursuz ders · '+a.trait:ok70?'Dersi tamamladın · '+a.trait:'Tekrar ettikçe güçlenir · '+a.trait;
  const card='<div class="v994-result-companion '+(perfect?'perfect':'')+'" id="v994ResultCompanion"><span class="animal" aria-hidden="true">'+a.emoji+'</span><div><b>'+esc(msg)+'</b><small>'+esc(sub)+'</small></div></div>';
  const subtitle=document.getElementById('resultSubtitle');
  if(subtitle)subtitle.insertAdjacentHTML('afterend',card);else rv.insertAdjacentHTML('afterbegin',card);
  return true;
 }
 function retireLegacyCharacterUi(){
  try{
   const ws=document.getElementById('worldScreen');ws?.classList.remove('v773-gated');
   document.getElementById('v773WorldGate')?.remove();
   document.querySelectorAll('#worldScreen .v760-launch').forEach(x=>x.remove());
   document.querySelectorAll('#worldScreen button,#worldScreen [role="button"]').forEach(x=>{
    if(x.closest?.('.v994-animal-grid'))return;
    const t=(x.textContent||'').trim();
    if(/AVATAR STUDIO|KARAKTERİNİ (OLUŞTUR|SEÇ)|KARAKTERİ DÜZENLE/i.test(t))x.style.display='none';
   });
  }catch(e){}
 }
 document.addEventListener('deen:profile-rendered',()=>setTimeout(decorateProfile,0));
 document.addEventListener('deen:streak-rendered',()=>setTimeout(decorateStreak,0));
 document.addEventListener('deen:lesson-result',()=>setTimeout(reaction,0));
 document.addEventListener('deen:ui-updated',()=>{ensure();setTimeout(()=>{decorateProfile();retireLegacyCharacterUi()},20)});
 document.addEventListener('cancel',e=>{if(e.target?.id==='v5Sheet'&&e.target?.dataset?.companionRequired==='1'){e.preventDefault()}},true);
 function promptExisting(){
  ensure();retireLegacyCharacterUi();
  if(entryPromptShown||!state?.onboarded||current())return;
  entryPromptShown=true;setTimeout(()=>open('required'),450);
 }
 window.DEEN_COMPANION={version:VERSION,animals:JSON.parse(JSON.stringify(ANIMALS)),current:()=>current(),open,select,reaction};
 ensure();
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',promptExisting,{once:true});else promptExisting();
 setTimeout(()=>{try{promptExisting();decorateProfile();retireLegacyCharacterUi()}catch(e){}},900);
})();

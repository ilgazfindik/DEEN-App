/* Onboarding look: a progress bar replaces the step dots, and the companion asks each question
   from a speech bubble (the owl until a companion is picked, then that one). The steps, fields
   and what they save are the engine's; only presentation is added, and only when it changes. */
(()=>{
 'use strict';
 if(window.DEEN_DS_ONBOARDING)return;
 let lastPct='0%';
 const LINE='<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">';
 const CHOICE_ICONS={
  '📚':LINE+'<path d="M4 19V6a1 1 0 0 1 1-1h3v14H5a1 1 0 0 1-1-1z"/><path d="M8 5h3v14H8"/><path d="m13.5 6.2 2.9-.8 3.6 13.1-2.9.8z"/></svg>',
  '🎓':LINE+'<path d="m2.5 9.5 9.5-4.5 9.5 4.5-9.5 4.5z"/><path d="M6.5 11.5v4.2c1.6 1.4 3.5 2.1 5.5 2.1s3.9-.7 5.5-2.1v-4.2"/><path d="M21.5 9.5v5"/></svg>',
  '📖':LINE+'<path d="M3.5 5.5c2.9-.9 5.7-.4 8.5 1.6v12c-2.8-2-5.6-2.5-8.5-1.6z"/><path d="M20.5 5.5c-2.9-.9-5.7-.4-8.5 1.6v12c2.8-2 5.6-2.5 8.5-1.6z"/></svg>'
 };
 function companion(root){
  let pick=root.querySelector('.v998-animal.selected')?.dataset.animal;
  try{pick=pick||state?.profile?.companion}catch(_){}
  return String(pick||'owl').replace(/[^a-z]/g,'')||'owl';
 }
 function decorate(root){
  const step=Number(root.dataset.step)||0;
  root.classList.toggle('ds-ob-intro',step===0);
  const dots=[...root.querySelectorAll('.v998-dots i')],top=root.querySelector('.v998-top');
  if(top&&dots.length){
   const at=Math.max(0,dots.findIndex(d=>d.classList.contains('on')));
   // The engine's welcome dot counts as the start, so the name step shows the first fifth.
   const pct=Math.max(6,Math.round(at/Math.max(1,dots.length-1)*100))+'%';
   let bar=top.querySelector('.ds-ob-bar');
   // The engine redraws each step, so a new bar starts at the last width and grows from there.
   if(!bar){bar=document.createElement('div');bar.className='ds-ob-bar';bar.setAttribute('aria-hidden','true');bar.append(document.createElement('i'));bar.style.setProperty('--p',lastPct);top.append(bar);requestAnimationFrame(()=>requestAnimationFrame(()=>bar.style.setProperty('--p',pct)))}
   else if(bar.style.getPropertyValue('--p')!==pct)bar.style.setProperty('--p',pct);
   lastPct=pct;
  }
  // The narration choices used emoji; they get line icons in the app's own style.
  for(const ico of root.querySelectorAll('.choice-ico')){const svg=CHOICE_ICONS[ico.textContent.trim()];if(svg){ico.innerHTML=svg;ico.classList.add('ds-ob-ico')}}
  const grid=root.querySelector('.v998-animal-grid');
  if(grid)pickStep(root,grid);else root.classList.remove('ds-ob-pick');
  const copy=root.querySelector('.v998-copy');
  // The welcome step greets with the whole crew of companions over a gold arch.
  if(copy&&step===0&&!root.querySelector('.ds-ob-crew')){
   const crew=document.createElement('div');crew.className='ds-ob-crew';crew.setAttribute('aria-hidden','true');
   for(const [i,pet] of ['lion','cat','owl','eagle','turtle'].entries()){const s=document.createElement('span');s.className='ds-ob-crew-pet ds-ob-crew-'+i;const im=new Image();im.alt='';im.decoding='async';im.src='assets/companions/'+pet+'/'+pet+'_avatar.png';s.append(im);crew.append(s)}
   copy.before(crew);
  }
  // The welcome screen says which school and sources the lessons follow; the page that asks for a name asks for a name
  // only (the same note stands in Settings › About and in the terms).
  if(copy&&step===0){
   const notes=window.DEEN_MADHHAB_NOTE;let l='tr';try{l=window.DEEN_APP_LOCALE?.get?.()||localStorage.getItem('deen_app_language_v1')||'tr'}catch(_){}
   const text=notes&&(notes[l]||notes.tr);let n=root.querySelector('.ds-ob-madhhab');
   if(text&&!n){n=document.createElement('p');n.className='ds-ob-madhhab';copy.after(n)}
   if(n&&n.textContent!==text){n.textContent=text;n.dir=l==='ar'?'rtl':'auto'}
  }
  if(copy&&step>0){
   const pet=companion(root),src='assets/companions/'+pet+'/'+pet+'_avatar.png';
   let img=copy.querySelector('.ds-ob-pet');
   if(!img){img=new Image();img.className='ds-ob-pet';img.alt='';img.decoding='async';img.setAttribute('aria-hidden','true');copy.prepend(img)}
   if(img.getAttribute('src')!==src)img.src=src;
  }
 }
 // ---- Companion step: one large preview of the chosen companion, and the six as a row of round chips ----
 // The engine's buttons stay (they select and lock as before); they are restyled as chips, and a preview card
 // shows the chosen one in its usual outfit with its trait and one line. Tapping a locked one previews it with
 // the level that opens it (companions.js still shows its toast and keeps it locked).
 const PICK={
  tr:{lock:n=>'Seviye '+n+' olunca açılır',line:{lion:'Zor sorularda bile cesaretle devam et.',wolf:'Her gün bir adım, kararlılıkla.',owl:'Öğrendikçe bilgin derinleşir.',turtle:'Sabırla, acele etmeden ilerle.',eagle:'Hedefine odaklan ve yüksel.',cat:'Sakin bir kalple öğren.'}},
  en:{lock:n=>'Unlocks at level '+n,line:{lion:'Keep going bravely, even on hard questions.',wolf:'One step every day, with determination.',owl:'The more you learn, the deeper your knowledge grows.',turtle:'Move forward patiently, without rushing.',eagle:'Focus on your goal and rise.',cat:'Learn with a calm heart.'}},
  de:{lock:n=>'Ab Stufe '+n+' verfügbar',line:{lion:'Bleib mutig dran, auch bei schweren Fragen.',wolf:'Jeden Tag ein Schritt, voller Entschlossenheit.',owl:'Je mehr du lernst, desto tiefer wird dein Wissen.',turtle:'Geh geduldig voran, ohne Eile.',eagle:'Konzentrier dich auf dein Ziel und steig auf.',cat:'Lerne mit ruhigem Herzen.'}},
  fr:{lock:n=>'Débloqué au niveau '+n,line:{lion:'Continue avec courage, même face aux questions difficiles.',wolf:'Un pas chaque jour, avec détermination.',owl:'Plus tu apprends, plus ton savoir grandit.',turtle:'Avance avec patience, sans te presser.',eagle:'Concentre-toi sur ton but et élève-toi.',cat:'Apprends le cœur apaisé.'}},
  ar:{lock:n=>'يُفتح في المستوى '+n,line:{lion:'واصل بشجاعة حتى مع الأسئلة الصعبة.',wolf:'خطوة كل يوم بعزيمة.',owl:'كلما تعلّمت ازداد علمك عمقًا.',turtle:'تقدّم بصبر ودون عجلة.',eagle:'ركّز على هدفك وارتقِ.',cat:'تعلّم بقلب هادئ.'}}
 };
 const pickLang=()=>{let l='tr';try{l=window.DEEN_APP_LOCALE?.get?.()||localStorage.getItem('deen_app_language_v1')||'tr'}catch(_){}return PICK[l]?l:'tr'};
 const animalOf=b=>{let id=b?.dataset.animal;if(!id){const m=/'([a-z]+)'/.exec(b?.getAttribute('onclick')||'');id=m&&m[1]}return String(id||'').replace(/[^a-z]/g,'')};
 let preview=null;
 function pickStep(root,grid){
  root.classList.add('ds-ob-pick');
  const btns=[...grid.querySelectorAll('.v998-animal')];if(!btns.length)return;
  for(const b of btns){
   const id=animalOf(b);if(!id)continue;
   let im=b.querySelector('.ds-ob-chip');
   if(!im){im=new Image();im.className='ds-ob-chip';im.alt='';im.decoding='async';im.setAttribute('aria-hidden','true');b.prepend(im)}
   const src='assets/companions/'+id+'/'+id+'_avatar.png';if(im.getAttribute('src')!==src)im.src=src;
   const lv=(b.querySelector('.dcz-tag')?.textContent||'').replace(/\D/g,'');
   let badge=b.querySelector('.ds-ob-lv');
   if(b.classList.contains('dcz-locked')&&lv){if(!badge){badge=document.createElement('i');badge.className='ds-ob-lv';badge.setAttribute('aria-hidden','true');b.append(badge)}if(badge.textContent!=='🔒 '+lv)badge.textContent='🔒 '+lv}else badge?.remove();
  }
  let sel=grid.querySelector('.v998-animal.selected');
  // With the preview showing a companion, the first open one starts chosen (the learner can change it).
  if(!sel&&!root.dataset.dsPickAuto){root.dataset.dsPickAuto='1';const first=btns.find(b=>!b.classList.contains('dcz-locked'));if(first){setTimeout(()=>{try{if(!document.querySelector('#v998Onboarding .v998-animal.selected'))first.click()}catch(_){}},0)}}
  let shown=preview&&btns.find(b=>animalOf(b)===preview);
  if(!shown){preview=null;shown=sel||btns.find(b=>!b.classList.contains('dcz-locked'))||btns[0]}
  const id=animalOf(shown),l=pickLang(),P=PICK[l];
  const locked=shown.classList.contains('dcz-locked'),lv=(shown.querySelector('.dcz-tag')?.textContent||'').replace(/\D/g,'');
  const name=shown.querySelector('b')?.textContent||'',trait=shown.querySelector('small')?.textContent||'';
  const key=[id,l,locked,lv,name,trait].join('|');
  // A locked companion on show: the button waits until an open one is chosen.
  root.classList.toggle('ds-ob-pick-locked',locked);
  const primary=root.querySelector('.v998-primary');
  if(primary){if(locked)primary.setAttribute('aria-disabled','true');else if(primary.getAttribute('aria-disabled')==='true')primary.removeAttribute('aria-disabled')}
  let hero=root.querySelector('.ds-ob-hero');
  if(!hero){hero=document.createElement('div');hero.className='ds-ob-hero';hero.setAttribute('aria-live','polite');hero.innerHTML='<img class="ds-ob-hero-pet" alt="" decoding="async"><div class="ds-ob-hero-info"><b></b><span class="ds-ob-trait"></span><p></p></div>'}
  if(hero.nextElementSibling!==grid)grid.before(hero);
  if(hero.dataset.k!==key){
   hero.dataset.k=key;hero.classList.toggle('locked',locked);hero.dir=l==='ar'?'rtl':'ltr';
   const img=hero.querySelector('img');img.src='assets/companions/'+id+'/'+id+'_avatar.png';
   hero.querySelector('b').textContent=name;hero.querySelector('.ds-ob-trait').textContent=trait;
   hero.querySelector('p').textContent=locked&&lv?P.lock(lv):(P.line[id]||'');
   hero.classList.remove('ds-ob-swap');void hero.offsetWidth;hero.classList.add('ds-ob-swap');
  }
 }
 // The button is held while a locked companion is on show: the tap is stopped and the preview nudges.
 window.addEventListener('click',e=>{
  const root=document.getElementById('v998Onboarding');
  if(!root?.classList.contains('ds-ob-pick-locked')||!e.target.closest?.('#v998Onboarding .v998-primary'))return;
  e.stopImmediatePropagation();e.preventDefault();
  const h=root.querySelector('.ds-ob-hero');if(h){h.classList.remove('ds-ob-nudge');void h.offsetWidth;h.classList.add('ds-ob-nudge')}
 },true);
 // Runs before companions.js (window, capture): note which companion was tapped, locked or not.
 window.addEventListener('click',e=>{const b=e.target.closest?.('#v998Onboarding .v998-animal');if(!b)return;preview=b.classList.contains('dcz-locked')?animalOf(b):null;schedule()},true);
 let queued=false;
 const schedule=()=>{if(queued)return;queued=true;requestAnimationFrame(()=>{queued=false;const root=document.getElementById('v998Onboarding');if(root)decorate(root)})};
 // Only the onboarding element is watched closely; the page-wide watch just notices it arriving.
 // With the account screen skipped, the welcome screen has already greeted the learner: the engine's
 // own welcome step is passed once, before it is painted (observer callbacks run before paint).
 function skipIntro(){
  const root=document.getElementById('v998Onboarding');
  if(!window.__DEEN_SKIP_ONBOARDING_INTRO__||root?.dataset.step!=='0')return false;
  window.__DEEN_SKIP_ONBOARDING_INTRO__=false;
  try{root.remove();window.DEEN_PREMIUM_ONBOARDING.render(1);return true}catch(_){return false}
 }
 const inner=new MutationObserver(()=>{if(!skipIntro())schedule()});let watched=null;
 function attach(){
  if(skipIntro())return attach();
  const root=document.getElementById('v998Onboarding');if(!root||root===watched)return;
  watched=root;inner.disconnect();inner.observe(root,{childList:true,subtree:true,attributes:true,attributeFilter:['class','data-step']});schedule();
 }
 function install(){
  if(!document.body){setTimeout(install,50);return}
  new MutationObserver(records=>{for(const r of records)for(const n of r.addedNodes)if(n.id==='v998Onboarding'||n.querySelector?.('#v998Onboarding')){attach();return}})
   .observe(document.body,{childList:true,subtree:true});
  attach();
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',install,{once:true});else install();
 window.DEEN_DS_ONBOARDING=Object.freeze({version:'ds-onboarding-1'});
})();

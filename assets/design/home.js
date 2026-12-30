/* Liquid Glass tab bar for iPhones on iOS 26 and later (iOS 27 included). The web view's user agent freezes the OS
   version at 18.x, so the version is detected by a WebKit feature that first shipped with iOS 26 (CSS anchor positioning,
   or scroll-driven animations). ?glass=1 / ?glass=0 or localStorage ilnura_glass=1/0 force it on or off for testing. */
(()=>{
 'use strict';
 try{
  const ua=navigator.userAgent||'';
  let force=null;
  try{const q=new URLSearchParams(location.search).get('glass');if(q==='1'||q==='0'){force=q==='1';localStorage.setItem('ilnura_glass',q)}
   else{const v=localStorage.getItem('ilnura_glass');if(v==='1'||v==='0')force=v==='1'}}catch(_){}
  let native='';try{native=window.Capacitor&&window.Capacitor.getPlatform?window.Capacitor.getPlatform():''}catch(_){}
  const ios=/iP(hone|ad|od)/.test(ua)||(/Macintosh/.test(ua)&&navigator.maxTouchPoints>1)||native==='ios';
  const webkit26=!!(window.CSS&&CSS.supports&&(CSS.supports('anchor-name','--ilnura')||CSS.supports('animation-timeline','scroll()')));
  const on=force===null?(ios&&webkit26):force;
  if(on)document.documentElement.classList.add('ilnura-glass');
  window.DEEN_DS_GLASS=Object.freeze({on,ios,webkit26});
 }catch(_){}
})();

/* Home (Learn tab) behaviour on the design system — Phase 2.
   Only adds state attributes/classes to the legacy DOM, so every re-render by the old
   renderers is re-decorated idempotently:
   - the current unit is open, earlier (done) and later (upcoming) units are collapsed;
   - a unit header toggles its path (click, Enter, Space) and remembers the choice;
   - "Next unit" dividers between units of the same section are hidden.
   Scroll position is left to the legacy scrollToCurrent(), which centres the current stage. */
(()=>{
 'use strict';
 if(window.DEEN_DS_HOME)return;
 const opened=new Set(),closed=new Set();
 const setAttr=(el,name,value)=>{if(el.getAttribute(name)!==value)el.setAttribute(name,value)};
 const setClass=(el,name,on)=>{if(el.classList.contains(name)!==on)el.classList.toggle(name,on)};
 const world=el=>[...el.classList].find(c=>/^world-\d+$/.test(c))||'';
 function units(paths){return [...paths.querySelectorAll(':scope>section.restored-unit')]}
 function currentIndex(list){
  let i=list.findIndex(u=>u.querySelector('.lp-stop.current'));
  if(i<0)i=list.findIndex(u=>u.querySelector('.lp-stop:not(.locked)'));
  return i<0?0:i;
 }
 function decorate(){
  const paths=document.getElementById('v5Paths');if(!paths){decorateNextStep();return}
  const list=units(paths),current=currentIndex(list);
  list.forEach((unit,i)=>{
   const state=i<current?'done':i>current?'upcoming':'current';
   setAttr(unit,'data-ds-unit',state);
   const open=opened.has(unit.id)||(!closed.has(unit.id)&&state==='current');
   setClass(unit,'ds-collapsed',!open);
   const hero=unit.querySelector(':scope>.hero'),path=unit.querySelector(':scope>.lp-path');
   if(!hero)return;
   if(path&&!path.id)path.id=unit.id+'-path';
   setAttr(hero,'role','button');setAttr(hero,'tabindex','0');
   setAttr(hero,'aria-expanded',String(open));
   if(path)setAttr(hero,'aria-controls',path.id);
  });
  for(const divider of paths.querySelectorAll(':scope>.restore-section-divider')){
   const prev=divider.previousElementSibling,next=divider.nextElementSibling;
   const betweenUnits=prev?.matches('section.restored-unit')&&next?.matches('section.restored-unit')&&world(prev)===world(next);
   setClass(divider,'ds-unit-divider',!!betweenUnits);
  }
  decorateNextStep();
 }
 // "Your next step" card (v680) in the reference style. The engine rebuilds it on every home
 // render and the locale layers translate its text nodes in place, so everything is added as
 // decoration around the engine's own nodes: the art, icons, and an accented copy of the
 // title (the real <h1> stays in the DOM, visually hidden, for screen readers and locale layers).
 const ICON={
  layers:'<svg class="ds-nba-ico" viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"><path d="m12 3 9 4.6-9 4.6-9-4.6L12 3Z"/><path d="m3 12.2 9 4.6 9-4.6"/><path d="m3 16.6 9 4.6 9-4.6"/></svg>',
  info:'<svg class="ds-nba-info" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><circle cx="12" cy="12" r="10" fill="currentColor"/><path d="M12 10.6v6" stroke="#06302b" stroke-width="2.2" stroke-linecap="round"/><circle cx="12" cy="7.3" r="1.35" fill="#06302b"/></svg>',
  infoLine:'<svg class="ds-nba-info-line" viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="12" r="9.2"/><path d="M12 10.8v5.6"/><path d="M12 7.6h.01" stroke-width="2.6"/></svg>',
  play:'<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M9 6.6v10.8l8.6-5.4L9 6.6Z" fill="currentColor"/></svg>',
  chevrons:'<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="m5 6 6 6-6 6"/><path d="m12 6 6 6-6 6"/></svg>',
  swoosh:'<svg class="ds-swoosh" viewBox="0 0 200 12" preserveAspectRatio="none" aria-hidden="true" focusable="false"><path d="M3 9.5C55 3.5 120 2 197 5.5" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round"/><path d="M40 10.5C90 7 140 6.5 182 8" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" opacity=".55"/></svg>'
 };
 const ART='assets/design/mosque-arch.webp?v=2';
 // The accent is the closing phrase: the last two words of longer titles, otherwise the last one.
 function splitAccent(text){
  const words=text.trim().split(/\s+/),n=words.length>=4?2:1;
  return [words.slice(0,-n).join(' '),words.slice(-n).join(' ')];
 }
 // Card copy the locale tables miss: the due-review sentence (it carries a count), the section
 // final details and one button. Everything else on the card is already translated.
 const NEXT_STEP_COPY={
  en:{due:n=>n===1?'1 review is due; the short plan picks the most important ones.':n+' reviews are due; the short plan picks the most important ones.',
   final:(k,q)=>'Section '+k+' final · '+q+' questions',lesson:'CONTINUE WITH THE LESSON'},
  de:{due:n=>n===1?'1 Wiederholung ist fällig; der kurze Plan wählt die wichtigsten aus.':n+' Wiederholungen sind fällig; der kurze Plan wählt die wichtigsten aus.',
   final:(k,q)=>'Finale von Teil '+k+' · '+q+' Fragen',lesson:'MIT DER LEKTION WEITER'},
  fr:{due:n=>n===1?'1 révision à faire ; le plan court choisit les plus importantes.':n+' révisions à faire ; le plan court choisit les plus importantes.',
   final:(k,q)=>'Finale de la partie '+k+' · '+q+' questions',lesson:'CONTINUER AVEC LA LEÇON'},
  // Arabic translates the sentence and the question count itself; only these two remain.
  ar:{part:k=>'نهائي القسم '+k,lesson:'تابع الدرس'}
 };
 // The lesson button as the engine writes it, and as the English table half-translates it.
 const LESSON_BUTTON=new Set(['DERSLE DEVAM ET','DERSLE CONTINUE']);
 function localeTranslator(code){
  const api=code==='en'?(window.DEEN_ENGLISH_UI&&{translate:k=>window.DEEN_ENGLISH_UI.t(k)}):code==='de'?window.DEEN_GERMAN_UI:code==='fr'?window.DEEN_FRENCH_UI:null;
  if(!api?.translate)return()=>null;
  return key=>{let v=null;try{v=api.translate(key)}catch(_){}return v&&v!==key?v:null};
 }
 const TURKISH=/[ğışĞİŞ]|\bsoru\b|finali/;
 const MINI_LESSON=/Mini ders\s+(\d+)\s*\/\s*(\d+)/,MINI_WORD={en:'Mini lesson',de:'Mini-Lektion',fr:'Mini-leçon'};
 function localizeNextStep(card){
  let code='';try{code=window.DEEN_APP_LOCALE?.get?.()||''}catch(_){}
  code=String(code||document.documentElement.lang||'').slice(0,2).toLowerCase();
  const C=NEXT_STEP_COPY[code];if(!C)return;
  const tx=localeTranslator(code);
  const nodes=[card.querySelector(':scope>p'),card.querySelector('.v680-main')].flatMap(el=>el?[...el.childNodes].filter(n=>n.nodeType===3&&n.data.trim()):[]);
  for(const node of nodes){
   const text=node.data.trim();
   if(LESSON_BUTTON.has(text)){node.data=node.data.replace(text,C.lesson);continue}
   // Whole line first: the locale layers translate "<title> · ÖĞREN · Mini ders n/m" only as one piece, so translating
   // its parts one by one (below) would leave "Mini ders" behind.
   const whole=tx(text);if(whole){node.data=node.data.replace(text,whole);continue}
   if(!TURKISH.test(text)&&!MINI_LESSON.test(text))continue;
   let out=text;
   if(MINI_WORD[code])out=out.replace(MINI_LESSON,(_,a,b)=>MINI_WORD[code]+' '+a+'/'+b);
   if(C.due)out=out.replace(/^(\d+) soruyu tekrar etme zamanı; en önemlilerini seçtik\.$/,(_,n)=>C.due(Number(n)));
   if(C.final)out=out.replace(/Kısım (\d+) finali · (\d+) soru/,(_,k,q)=>C.final(k,q));
   if(C.part)out=out.replace(/Kısım (\d+) finali/,(_,k)=>C.part(k));
   // Final details arrive as "<final title> · Kısım n finali · m soru"; the title has a table entry.
   // A stage line ("<title> · <role> · Mini ders n/m") is split even when its title has none of the letters above.
   if(TURKISH.test(out)||MINI_LESSON.test(text))out=out.split(' · ').map(part=>tx(part)||part).join(' · ');
   if(out!==text)node.data=node.data.replace(text,out);
  }
 }
 // Completed-day states of the next-step card (done, optional review, chests). The engine writes these in Turkish and the
 // word-level locale layers mangle them, so the card is localised from the engine's own decision (state.nextActionMeta.lastDecision).
 const DONE_COPY={
  en:{done:{title:'All done for today.',detail:'Your learning and review goals are complete. Continuing is entirely optional.',reason:'Daily goal complete',badge:'DONE',label:'RETURN TO THE LEARNING PATH'},
   optional_review:{title:'Today’s plan is done.',detail:n=>'If you like, you can do another short '+n+'-question review.',reason:'Daily goal complete · an extra session is optional',badge:'DONE',label:'OPTIONAL REVIEW'},
   daily_chest:{title:'Your daily chest is ready.',detail:'Today’s Journey and 3 task seals are complete. Collect your reward.',reason:'The only required step left in today’s reward loop',badge:'READY',label:'OPEN THE SMALL CHEST'},
   weekly_chest:{title:'Your weekly rhythm chest is ready.',detail:'Today’s Journey was completed on 5 different days. You can open the medium chest.',reason:'Weekly rhythm complete',badge:'READY',label:'OPEN THE MEDIUM CHEST'}},
  de:{done:{title:'Für heute geschafft.',detail:'Dein Lern- und Wiederholungsziel ist erreicht. Weiterzumachen ist völlig freiwillig.',reason:'Tagesziel erreicht',badge:'FERTIG',label:'ZURÜCK ZUM LERNPFAD'},
   optional_review:{title:'Der heutige Plan ist erledigt.',detail:n=>'Wenn du magst, kannst du noch eine kurze Wiederholung mit '+n+' Fragen machen.',reason:'Tagesziel erreicht · eine zusätzliche Einheit ist freiwillig',badge:'FERTIG',label:'FREIWILLIGE WIEDERHOLUNG'},
   daily_chest:{title:'Deine Tagestruhe ist bereit.',detail:'Die heutige Tagesreise und 3 Aufgabensiegel sind abgeschlossen. Hol dir deine Belohnung.',reason:'Der einzige noch nötige Schritt im heutigen Belohnungskreislauf',badge:'BEREIT',label:'KLEINE TRUHE ÖFFNEN'},
   weekly_chest:{title:'Deine Wochenrhythmus-Truhe ist bereit.',detail:'An 5 verschiedenen Tagen wurde die Tagesreise abgeschlossen. Du kannst die mittlere Truhe öffnen.',reason:'Wochenrhythmus abgeschlossen',badge:'BEREIT',label:'MITTLERE TRUHE ÖFFNEN'}},
  fr:{done:{title:'C’est tout pour aujourd’hui.',detail:'Ton objectif d’apprentissage et de révision est atteint. Continuer est entièrement facultatif.',reason:'Objectif du jour atteint',badge:'FAIT',label:'RETOUR AU PARCOURS'},
   optional_review:{title:'Le plan du jour est terminé.',detail:n=>'Si tu veux, tu peux faire encore une courte révision de '+n+' questions.',reason:'Objectif du jour atteint · une séance supplémentaire est facultative',badge:'FAIT',label:'RÉVISION FACULTATIVE'},
   daily_chest:{title:'Ton coffre du jour est prêt.',detail:'Le parcours du jour et 3 sceaux de défi sont terminés. Récupère ta récompense.',reason:'La seule étape obligatoire restante du cycle de récompenses du jour',badge:'PRÊT',label:'OUVRIR LE PETIT COFFRE'},
   weekly_chest:{title:'Ton coffre du rythme hebdomadaire est prêt.',detail:'Le parcours du jour a été terminé sur 5 jours différents. Tu peux ouvrir le coffre moyen.',reason:'Rythme hebdomadaire atteint',badge:'PRÊT',label:'OUVRIR LE COFFRE MOYEN'}},
  ar:{done:{title:'انتهيت لهذا اليوم.',detail:'اكتمل هدفك للتعلّم والمراجعة. المتابعة اختيارية تمامًا.',reason:'اكتمل الهدف اليومي',badge:'تم',label:'العودة إلى مسار التعلّم'},
   optional_review:{title:'اكتملت خطة اليوم.',detail:n=>'إن شئت يمكنك إجراء مراجعة قصيرة أخرى من '+DEEN_AR(n,'سؤال',1)+'.',reason:'اكتمل الهدف اليومي · الجلسة الإضافية اختيارية',badge:'تم',label:'مراجعة اختيارية'},
   daily_chest:{title:'صندوقك اليومي جاهز.',detail:'اكتملت رحلة اليوم و3 أختام مهام. اجمع مكافأتك.',reason:'الخطوة الإلزامية الوحيدة المتبقية في دورة مكافآت اليوم',badge:'جاهز',label:'افتح الصندوق الصغير'},
   weekly_chest:{title:'صندوق إيقاعك الأسبوعي جاهز.',detail:'اكتملت رحلة اليوم في 5 أيام مختلفة. يمكنك فتح الصندوق المتوسط.',reason:'اكتمل الإيقاع الأسبوعي',badge:'جاهز',label:'افتح الصندوق المتوسط'}}
 };
 function setText(el,text){if(el&&el.textContent!==text)el.textContent=text}
 function localizeDecision(card){
  let code='';try{code=window.DEEN_APP_LOCALE?.get?.()||''}catch(_){}
  const C=DONE_COPY[String(code).slice(0,2)];if(!C)return;
  let d=null;try{d=state.nextActionMeta?.lastDecision}catch(_){}
  const K=d&&C[d.kind];if(!K)return;
  setText(card.querySelector(':scope>h1'),K.title);
  const n=Math.min(5,Number((String(d.detail||'').match(/\d+/)||[5])[0])||5);
  setText(card.querySelector(':scope>p'),typeof K.detail==='function'?K.detail(n):K.detail);
  setText(card.querySelector('.v680-why>span'),K.reason);
  setText(card.querySelector('.v680-badge'),K.badge);
  const cta=card.querySelector('.v680-main');
  const node=cta&&[...cta.childNodes].find(x=>x.nodeType===3&&x.data.trim());
  if(node&&node.data.trim()!==K.label)node.data=K.label;
 }
 function decorateNextStep(){
  const card=document.querySelector('#v5Return .v680-nba');if(!card)return;
  setClass(card,'ds-nba',true);
  localizeNextStep(card);
  localizeDecision(card);
  if(!card.querySelector(':scope>.ds-nba-art')){
   const art=document.createElement('img');art.className='ds-nba-art';art.src=ART;art.alt='';art.decoding='async';art.setAttribute('aria-hidden','true');
   card.prepend(art);
  }
  const kicker=card.querySelector('.v680-kicker');
  if(kicker&&!kicker.querySelector('.ds-nba-ico'))kicker.insertAdjacentHTML('afterbegin',ICON.layers);
  const h1=card.querySelector(':scope>h1');
  if(h1){
   setClass(h1,'ds-sr',true);
   const text=h1.textContent.trim();let copy=card.querySelector(':scope>.ds-nba-title');
   if(copy&&copy.dataset.dsSource!==text){copy.remove();copy=null}
   if(!copy&&text){
    const [lead,accent]=splitAccent(text);
    copy=document.createElement('div');copy.className='ds-nba-title';copy.dataset.dsSource=text;copy.setAttribute('aria-hidden','true');
    const em=document.createElement('em');em.textContent=accent;
    copy.append(document.createTextNode(lead?lead+' ':''),em);copy.insertAdjacentHTML('beforeend',ICON.swoosh);
    h1.after(copy);
   }
  }
  const why=card.querySelector('.v680-why');
  if(why&&!why.querySelector('.ds-nba-info'))why.insertAdjacentHTML('afterbegin',ICON.info);
  const cta=card.querySelector('.v680-main');
  if(cta){
   if(!cta.querySelector(':scope>.ds-cta-play')){
    cta.insertAdjacentHTML('afterbegin','<span class="ds-cta-play" aria-hidden="true">'+ICON.play+'</span>');
    cta.insertAdjacentHTML('beforeend','<span class="ds-cta-end" aria-hidden="true">'+ICON.chevrons+'</span>');
   }
   // renderHome() pins a 12.5px label inline; the reference button uses a larger label.
   if(cta.style.getPropertyValue('font-size')!=='15px')cta.style.setProperty('font-size','15px','important');
   // The Arabic layer translates only the "5 SORU" part of "5 SORULUK ISINMA" and leaves
   // "LUK ISINMA" behind; replace that half-translated label with the whole phrase.
   const label=[...cta.childNodes].find(n=>n.nodeType===3&&n.data.trim());
   const m=label?.data.trim().match(/^(\d+)\s*أسئلة\s*LUK ISINMA$/);
   if(m)label.data='إحماء بـ '+m[1]+' أسئلة';
  }
  const soft=card.querySelector('.v680-soft');
  if(soft&&!soft.querySelector('.ds-nba-info-line'))soft.insertAdjacentHTML('afterbegin',ICON.infoLine);
 }

 function toggle(hero){
  const unit=hero.closest('section.restored-unit');if(!unit)return;
  const open=unit.classList.contains('ds-collapsed');
  (open?opened:closed).add(unit.id);(open?closed:opened).delete(unit.id);
  decorate();
  if(open)requestAnimationFrame(()=>hero.scrollIntoView({block:'nearest'}));
 }
 const heroFrom=target=>target?.closest?.('#v5Paths>section.restored-unit>.hero');
 document.addEventListener('click',event=>{
  const hero=heroFrom(event.target);if(!hero||event.target.closest('button,a'))return;
  event.preventDefault();toggle(hero);
 });
 document.addEventListener('keydown',event=>{
  if(event.key!=='Enter'&&event.key!==' ')return;
  const hero=heroFrom(event.target);if(!hero||event.target!==hero)return;
  event.preventDefault();toggle(hero);
 });

 // Re-decorate after the legacy renderers rebuild the path; our own attribute writes do not loop.
 let queued=false;
 // Decorate in a microtask so a rebuilt card is restyled before the next paint (a setTimeout let one frame of the
 // undecorated card show). A burst guard falls back to setTimeout if decorating keeps triggering itself.
 let burst=0,burstReset=0;
 const schedule=()=>{if(queued)return;queued=true;
  const run=()=>{queued=false;decorate()};
  if(++burst>8){setTimeout(run,0)}else queueMicrotask(run);
  if(!burstReset)burstReset=requestAnimationFrame(()=>{burst=0;burstReset=0});
 };
 let observer=null;
 function watch(){
  // Watch #learnScreen, not #learnScroll: the core renderHome() rebuilds #learnScreen's innerHTML, which replaces
  // #learnScroll; an observer on the old node then saw nothing and the home card showed undecorated (old look) for a moment.
  const scroll=document.getElementById('learnScreen')||document.getElementById('learnScroll');
  if(!scroll){setTimeout(watch,300);return}
  // Text changes matter too: the locale layers translate the next-step title in place.
  observer=new MutationObserver(records=>{if(records.some(r=>r.type==='childList'||r.type==='characterData'))schedule()});
  observer.observe(scroll,{childList:true,subtree:true,characterData:true});
  decorate();
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',watch,{once:true});else watch();
 // Arabic: "الملف الشخصي" does not fit the bottom bar and was cut ("الملف الشخ…"); the short form fits.
 function fixNavLabels(){
  let code='';try{code=window.DEEN_APP_LOCALE?.get?.()||''}catch(_){}
  if(code!=='ar')return;
  const span=document.querySelector('.bottomnav .navbtn[data-screen="profileScreen"] span');
  if(span&&span.textContent.trim()!=='ملفي')span.textContent='ملفي';
 }
 setInterval(()=>{try{fixNavLabels()}catch(_){}},1500);
 window.DEEN_DS_HOME=Object.freeze({decorate,version:'ds-home-v1'});
})();

/* Native plugin access. The app does not bundle @capacitor/core, and Capacitor's injected native bridge does not fill
   Capacitor.Plugins; it does provide Capacitor.nativePromise(plugin, method, options) and Capacitor.addListener(plugin,
   event, callback). DEEN_NATIVE_PLUGIN(name) returns an object whose methods call the native plugin through them (or the
   Capacitor.Plugins entry when one exists), or null outside the iOS app. */
window.DEEN_NATIVE_PLUGIN=window.DEEN_NATIVE_PLUGIN||function(name){
 const C=window.Capacitor;if(!C)return null;
 let native=false;try{native=!!(C.isNativePlatform?C.isNativePlatform():C.getPlatform&&C.getPlatform()!=='web')}catch(_){}
 if(!native)return null;
 try{if(C.Plugins&&C.Plugins[name])return C.Plugins[name]}catch(_){}
 if(typeof C.nativePromise!=='function')return null;
 return new Proxy({},{get:(_,m)=>{
  if(m==='then'||typeof m!=='string')return undefined;
  if(m==='addListener')return (event,cb)=>Promise.resolve(typeof C.addListener==='function'?C.addListener(name,event,cb):null);
  return (args)=>C.nativePromise(name,m,args||{});
 }});
};

/* The back button or gesture of Android (MainActivity.java asks here): the close or back button that is on top right now is
   pressed, so back does exactly what the learner could do by hand. Without one, the learn page comes; from there it
   returns false and the app goes to the background. */
(()=>{
 'use strict';
 const CLOSE='.ds-exit-stay,.dac-quit .dac-cta,.ds-intro-go,#v5Sheet .v5-iconbtn[onclick*="closeSheet"],.sheet-close,.deen-admin-close,.mk-sheet-x,.soc-x,.sub-x,.lv-x,.qr-x,.ds-en-x,.dcz-x,.dcz-soon-x,.dsn-close,.dsa-close,.cty-x,.cty-room-x,.cty-card-x,.v670-close,.ds-env-back,.dlg-back,.deen-intro-back,.ib-back,.tes-back,.cty-back,.kl-back,.mk-back,.dac-x,#v9914ExitLesson,.v998-back,.deen-path-back';
 const BEHIND='.tes-sheet-back,.mk-sheet-back,.lv-back,.qr-back,.ds-env-backdrop';
 const top=e=>{const r=e.getBoundingClientRect();if(r.width<4||r.height<4)return false;const x=r.left+r.width/2,y=r.top+r.height/2;if(x<0||y<0||x>innerWidth||y>innerHeight)return false;const h=document.elementFromPoint(x,y);return !!h&&(e===h||e.contains(h))};
 // A sent click, not e.click(): the lesson's own exit button presses itself again to ask, which the browser ignores inside click().
 const press=e=>e.dispatchEvent(new MouseEvent('click',{bubbles:true,cancelable:true,view:window}));
 window.DEEN_BACK=()=>{
  const all=[...document.querySelectorAll(CLOSE)].filter(top);
  // An open dialog comes before the page it lies on, although both buttons can be seen.
  const btn=all.find(e=>e.closest('dialog[open]'))||all.sort((a,b)=>CLOSE.split(',').findIndex(s=>a.matches(s))-CLOSE.split(',').findIndex(s=>b.matches(s)))[0];
  if(btn){press(btn);return true}
  const back=[...document.querySelectorAll(BEHIND)].find(e=>e.getClientRects().length);if(back){press(back);return true}
  const nav=document.querySelector('nav.bottomnav'),on=nav?.querySelector('button.navbtn.active');
  const r=nav?.getBoundingClientRect(),free=r&&r.width>10&&nav.contains(document.elementFromPoint(r.left+r.width*.25,r.top+r.height/2));
  // A celebration or a page that has to be finished: back does nothing there. Start-up and onboarding may be left.
  if(!free)return !!document.querySelector('.phone .screen.active')&&!document.querySelector('#deenLanguageGate,#v998Onboarding,#ilnura-veil,#deenPreparation');
  if(on&&on.dataset.screen!=='learnScreen'){nav.querySelector('[data-screen="learnScreen"]').click();return true}
  return false;
 };
})();

/* Haptics + swipeable glass tab bar.
   - Haptics go through the native Capacitor Haptics plugin on iOS (navigator.vibrate does nothing there); elsewhere
     navigator.vibrate is used. The Settings switch "Dokunsal geri bildirim" (state.settings.haptic) turns every haptic
     off; it is switched on once for existing players, since it never worked on iPhone before.
   - The game's own answer vibrations stay off (motion.js switched them off on purpose); only the tab bar uses haptics.
   - The tab bar: a tap gives a light tap; in Liquid Glass mode a glass lens sits under the active tab and can be dragged
     left and right like the iOS 26 tab bars (WhatsApp, Music…). Each tab the lens passes ticks; letting go opens it. */
(()=>{
 'use strict';
 const C=window.Capacitor;
 let native=false;try{native=!!(C&&(C.isNativePlatform?C.isNativePlatform():C.getPlatform&&C.getPlatform()!=='web'))}catch(_){}
 let H=null;try{H=native?window.DEEN_NATIVE_PLUGIN('Haptics'):null}catch(_){H=null}
 const webVibrate=typeof navigator.vibrate==='function'?navigator.vibrate.bind(navigator):null;
 // The game keeps its state in a global `let` (not a window property), so it is read by name.
 const S=()=>{try{return typeof state==='object'&&state?state:null}catch(_){return null}};
 function defaultOn(){try{const st=S();if(!st||!st.settings)return false;if(localStorage.getItem('ilnura_haptic_default_v2')!=='1'){st.settings.haptic=true;localStorage.setItem('ilnura_haptic_default_v2','1');try{saveState()}catch(_){}}return true}catch(_){return true}}
 (function retry(n){if(!defaultOn()&&n<40)setTimeout(()=>retry(n+1),250)})(0);
 const enabled=()=>{const st=S();return !st||!st.settings||st.settings.haptic!==false};
 const call=(fn,arg)=>{try{const p=H&&H[fn]&&H[fn](arg);if(p&&p.catch)p.catch(()=>{})}catch(_){}};
 function tap(){if(!enabled())return;if(H)call('impact',{style:'LIGHT'});else if(webVibrate)try{webVibrate(8)}catch(_){}}
 function select(){if(!enabled())return;if(H)call('selectionChanged');else if(webVibrate)try{webVibrate(5)}catch(_){}}
 function selectStart(){if(H&&enabled())call('selectionStart')}
 function selectEnd(){if(H)call('selectionEnd')}
 window.DEEN_DS_HAPTIC=Object.freeze({tap,select,enabled,native:!!H});

 const glass=()=>document.documentElement.classList.contains('ilnura-glass');
 let suppressClick=0;
 function install(){
  const nav=document.querySelector('nav.bottomnav');if(!nav){setTimeout(install,400);return}
  const tabs=()=>[...nav.querySelectorAll('button.navbtn')];
  let lens=null;
  function ensureLens(){if(!glass())return null;if(!lens||!lens.isConnected){lens=document.createElement('i');lens.className='ilnura-glass-lens';lens.setAttribute('aria-hidden','true');nav.prepend(lens);nav.classList.add('has-lens')}return lens}
  function place(i,dragX){const l=ensureLens();if(!l)return;const t=tabs();const b=t[i];if(!b)return;const nr=nav.getBoundingClientRect(),br=b.getBoundingClientRect();
   const w=br.width,x=dragX==null?br.left-nr.left:Math.max(6,Math.min(nr.width-6-w,dragX-nr.left-w/2));
   l.style.width=w+'px';l.style.transform='translateX('+x+'px)'}
  const activeIndex=()=>Math.max(0,tabs().findIndex(b=>b.classList.contains('active')));
  const sync=()=>{if(!drag)place(activeIndex())};
  new MutationObserver(sync).observe(nav,{subtree:true,attributes:true,attributeFilter:['class']});
  new MutationObserver(()=>{if(glass())sync()}).observe(document.documentElement,{attributes:true,attributeFilter:['class']});
  window.addEventListener('resize',sync);setTimeout(sync,60);setTimeout(sync,600);

  let drag=null;
  const indexAt=x=>{const t=tabs();let best=0,bd=1e9;t.forEach((b,i)=>{const r=b.getBoundingClientRect(),d=Math.abs(r.left+r.width/2-x);if(d<bd){bd=d;best=i}});return best};
  nav.addEventListener('pointerdown',e=>{if(!glass()||e.button>0)return;drag={id:e.pointerId,x0:e.clientX,y0:e.clientY,moved:false,idx:indexAt(e.clientX),start:activeIndex()}},{passive:true});
  nav.addEventListener('pointermove',e=>{
   if(!drag||e.pointerId!==drag.id)return;
   const dx=e.clientX-drag.x0,dy=e.clientY-drag.y0;
   if(!drag.moved){if(Math.abs(dx)<8||Math.abs(dx)<Math.abs(dy))return;drag.moved=true;try{nav.setPointerCapture(e.pointerId)}catch(_){}nav.classList.add('is-dragging');selectStart()}
   place(drag.idx,e.clientX);const i=indexAt(e.clientX);
   if(i!==drag.idx){drag.idx=i;select();tabs().forEach((b,k)=>b.classList.toggle('lens-over',k===i))}
  });
  const end=e=>{
   if(!drag||(e&&e.pointerId!==drag.id))return;const d=drag;drag=null;
   nav.classList.remove('is-dragging');tabs().forEach(b=>b.classList.remove('lens-over'));
   if(d.moved){selectEnd();suppressClick=Date.now();const b=tabs()[d.idx];
    if(b&&!b.classList.contains('active'))b.click();else place(activeIndex())}
  };
  nav.addEventListener('pointerup',end);nav.addEventListener('pointercancel',e=>{if(drag&&e.pointerId===drag.id){drag=null;nav.classList.remove('is-dragging');tabs().forEach(b=>b.classList.remove('lens-over'));place(activeIndex())}});
  // A drag ends with a synthetic click on the tab it started from: swallow that one. Real taps give a light tap.
  nav.addEventListener('click',e=>{
   if(Date.now()-suppressClick<350&&e.isTrusted){e.stopImmediatePropagation();e.preventDefault();return}
   if(e.isTrusted&&e.target.closest('button.navbtn'))tap();
  },true);
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',install,{once:true});else install();
})();

/* Native iOS tab bar (iOS 26+). When the app runs in the iOS shell and the NativeTabBar plugin (ios/App/App/
   NativeTabBar.swift) reports it is available, the real UITabBar is shown over the web view: the system draws it in
   Liquid Glass, with its own lens, drag-to-switch gesture and feedback. The web tab bar stays in the DOM as the router
   (transparent, under the native bar):
   - a native tab selection clicks the matching web tab, so every screen change goes through the existing code, and gives
     the same light haptic tap as the web bar (Settings switch respected);
   - a web-side screen change (from a card, a link…) selects the matching native tab;
   - the native bar hides whenever the web tab bar is not the top element at its spot (lesson, sheets, dialogs, start-up),
     and the titles follow the web tab labels (language changes). */
(()=>{
 'use strict';
 const C=window.Capacitor;
 let native=false;try{native=!!(C&&(C.isNativePlatform?C.isNativePlatform():C.getPlatform&&C.getPlatform()!=='web'))}catch(_){}
 if(!native)return;
 let NT=null;try{NT=window.DEEN_NATIVE_PLUGIN('NativeTabBar')}catch(_){NT=null}
 if(!NT||typeof NT.isAvailable!=='function')return;
 const ICONS={learnScreen:['book','book.fill'],reviewScreen:['arrow.clockwise.circle','arrow.clockwise.circle.fill'],leagueScreen:['text.book.closed','text.book.closed.fill'],marketScreen:['bag','bag.fill'],profileScreen:['person','person.fill']};
 const safe=p=>{try{const r=p&&p.then?p:Promise.resolve(p);return r.catch(()=>null)}catch(_){return Promise.resolve(null)}};
 let nav=null,lastTabs='',lastSel='',hidden=null,ready=false;
 const tabsOf=()=>[...nav.querySelectorAll('button.navbtn')].map(b=>({id:b.dataset.screen,title:(b.querySelector('span')?.textContent||'').trim(),label:b.getAttribute('aria-label')||'',icon:(ICONS[b.dataset.screen]||['circle'])[0],selectedIcon:(ICONS[b.dataset.screen]||['circle','circle'])[1]}));
 const activeId=()=>nav.querySelector('button.navbtn.active')?.dataset.screen||'learnScreen';
 // One step for everything: while something covers the web tab bar (start-up, onboarding, a lesson, a sheet) the
 // native bar is not shown at all (it is only asked for once the web bar is really on top), so it can never sit
 // invisibly over a screen's own bottom button.
 function push(){
  if(!ready||!nav)return;
  if(covered()&&!document.querySelector('.dtour.tabs')){if(hidden!==true){hidden=true;safe(NT.setHidden({hidden:true}))}return}
  const tabs=tabsOf(),key=JSON.stringify(tabs),sel=activeId();
  if(key!==lastTabs){lastTabs=key;lastSel=sel;hidden=false;safe(NT.show({tabs,selected:sel,tint:'#f2cf84'})).then(r=>{if(r&&r.shown===false){ready=false;document.documentElement.classList.remove('native-tabbar');return}if(r&&r.height)document.documentElement.style.setProperty('--native-tabbar-h',Math.round(r.height)+'px')});safe(NT.setHidden({hidden:false}));return}
  if(sel!==lastSel){lastSel=sel;safe(NT.select({id:sel}))}
  if(hidden!==false){hidden=false;safe(NT.setHidden({hidden:false}))}
 }
 function covered(){
  const d=document.documentElement;
  if(d.dataset.deenDesign!=='ready'||document.getElementById('ilnura-veil'))return true;
  const prep=document.getElementById('deenPreparation');if(prep&&getComputedStyle(prep).display!=='none'&&getComputedStyle(prep).visibility!=='hidden')return true;
  const r=nav.getBoundingClientRect();if(r.width<10||r.height<10)return true;
  const cs=getComputedStyle(nav);if(cs.display==='none'||cs.visibility==='hidden')return true;
  // Read the spot inside the visible area: if the keyboard left the page scrolled, the bar's box can sit below the
  // screen edge, where nothing is hit and the native bar would stay hidden for good.
  const y=Math.min(innerHeight-2,Math.max(1,r.top+r.height/2));
  const pts=[[r.left+r.width*.25,y],[r.left+r.width*.75,y]];
  return pts.some(([x,y])=>{const el=document.elementFromPoint(x,y);return !el||!nav.contains(el)});
 }
 const visibility=push;
 function install(){
  nav=document.querySelector('nav.bottomnav');if(!nav){setTimeout(install,400);return}
  safe(NT.isAvailable()).then(r=>{
   if(!r||!r.available)return;
   ready=true;document.documentElement.classList.add('native-tabbar');
   safe(NT.addListener&&NT.addListener('tabSelected',e=>{/* during the guide a tap on the bar is the guide's own "next" */const gd=document.querySelector('.dtour.tabs');if(gd){safe(NT.select({id:activeId()}));gd.querySelector('.dtour-next')?.click();return}const b=nav.querySelector('button.navbtn[data-screen="'+String(e&&e.id||'')+'"]');if(b&&!b.classList.contains('active')){try{window.DEEN_DS_HAPTIC&&DEEN_DS_HAPTIC.tap()}catch(_){}b.click()}lastSel=e&&e.id||lastSel}));
   new MutationObserver(push).observe(nav,{subtree:true,attributes:true,attributeFilter:['class','aria-label'],childList:true,characterData:true});
   let t=0;new MutationObserver(()=>{if(t)return;t=setTimeout(()=>{t=0;visibility()},80)}).observe(document.body,{subtree:true,childList:true,attributes:true,attributeFilter:['class','open','style','hidden']});
   new MutationObserver(visibility).observe(document.documentElement,{attributes:true,attributeFilter:['data-deen-design','class']});
   // When the keyboard goes down, put back a page the web view left scrolled (the app itself never scrolls the document).
   try{window.visualViewport&&visualViewport.addEventListener('resize',()=>{setTimeout(()=>{const a=document.activeElement;if(a&&/^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName))return;if(window.scrollY)window.scrollTo(0,0);push()},120)})}catch(_){}
   setInterval(visibility,400);push();
  });
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',install,{once:true});else install();
})();

/* Energy sheet (the header's energy chip, or a lesson that needs more energy). Its buttons did nothing: the energy modal
   opens with its own "show" class, but its close and reward helpers had been pointed at the general sheet. It is drawn
   again here in the app's indigo and gold, with its own close: the energy now (hearts, a bar and a live countdown to the
   next point), +10 energy (the rewarded ad is not connected yet: it says so), the real Premium offer (it never turns
   Premium on by itself) and Got it; a tap outside closes it too. Premium learners see unlimited energy. */
(()=>{
 'use strict';
 if(window.DEEN_DS_ENERGY)return;
 const LANGS=['tr','en','de','fr','ar'];
 const lang=()=>{try{const l=localStorage.getItem('deen_app_language_v1');return LANGS.includes(l)?l:'tr'}catch(_){return 'tr'}};
 const T={
  tr:{title:'Enerjin',low:'Biraz daha enerji gerekiyor',empty:'Enerjin bitti',premium:'Sınırsız enerji',need:(t,n)=>t+' için '+n+' enerji gerekiyor.',next:m=>'+1 enerji · '+m,full:'Enerjin dolu',every:'Enerji her 5 dakikada 1 dolar. Yanlış cevap enerji düşürmez.',fill:n=>'Hemen doldur · '+n+' Pırıltı',more:'Beklerken enerji harcamadan:',rev:'Hızlı tekrar',kur:'Kur’an bölümü',wait:(n,m)=>'Ders için '+n+' enerji daha · yaklaşık '+m+' dk',faith:'Hızlı tekrar ve Kur’an bölümü enerji harcamaz.',premiumOn:'Premium açık: enerjin hiç bitmez.',ad:'+10 enerji al',adNote:'Ödüllü reklam henüz bağlı değil; bu deneme sürümünde ücretsiz.',prem:'Premium · sınırsız enerji',ok:'Tamam',got:'+10 enerji eklendi',close:'Kapat'},
  en:{title:'Your energy',low:'You need a bit more energy',empty:'You are out of energy',premium:'Unlimited energy',need:(t,n)=>t+' needs '+n+' energy.',next:m=>'+1 energy · '+m,full:'Your energy is full',every:'Energy refills by 1 every 5 minutes. Wrong answers don’t cost energy.',fill:n=>'Refill now · '+n+' Sparkles',more:'Meanwhile, without energy:',rev:'Quick review',kur:'Quran section',wait:(n,m)=>n+' more energy for a lesson · about '+m+' min',faith:'Quick review and the Quran section need no energy.',premiumOn:'Premium is on: your energy never runs out.',ad:'Get +10 energy',adNote:'Rewarded ads aren’t connected yet; it’s free in this test version.',prem:'Premium · unlimited energy',ok:'Got it',got:'+10 energy added',close:'Close'},
  de:{title:'Deine Energie',low:'Du brauchst etwas mehr Energie',empty:'Deine Energie ist leer',premium:'Unbegrenzte Energie',need:(t,n)=>t+' braucht '+n+' Energie.',next:m=>'+1 Energie · '+m,full:'Deine Energie ist voll',every:'Alle 5 Minuten kommt 1 Energie dazu. Falsche Antworten kosten keine Energie.',fill:n=>'Jetzt auffüllen · '+n+' Funkeln',more:'In der Zwischenzeit, ohne Energie:',rev:'Schnell wiederholen',kur:'Koran-Bereich',wait:(n,m)=>'Noch '+n+' Energie für eine Lektion · etwa '+m+' Min.',faith:'Die schnelle Wiederholung und der Koran-Bereich brauchen keine Energie.',premiumOn:'Premium ist an: Deine Energie geht nie aus.',ad:'+10 Energie holen',adNote:'Belohnte Werbung ist noch nicht verbunden; in dieser Testversion kostenlos.',prem:'Premium · unbegrenzte Energie',ok:'Alles klar',got:'+10 Energie hinzugefügt',close:'Schließen'},
  fr:{title:'Ton énergie',low:'Il te faut un peu plus d’énergie',empty:'Tu n’as plus d’énergie',premium:'Énergie illimitée',need:(t,n)=>t+' demande '+n+' d’énergie.',next:m=>'+1 énergie · '+m,full:'Ton énergie est pleine',every:'L’énergie remonte de 1 toutes les 5 minutes. Une mauvaise réponse ne coûte pas d’énergie.',fill:n=>'Recharger · '+n+' Éclats',more:'En attendant, sans énergie :',rev:'Révision rapide',kur:'Section Coran',wait:(n,m)=>'Encore '+n+' d’énergie pour une leçon · environ '+m+' min',faith:'La révision rapide et la section Coran ne demandent pas d’énergie.',premiumOn:'Premium est actif : ton énergie ne s’épuise jamais.',ad:'Obtenir +10 d’énergie',adNote:'Les pubs récompensées ne sont pas encore reliées ; c’est gratuit dans cette version de test.',prem:'Premium · énergie illimitée',ok:'Compris',got:'+10 d’énergie ajoutés',close:'Fermer'},
  ar:{title:'طاقتك',low:'تحتاج إلى طاقة أكثر قليلًا',empty:'نفدت طاقتك',premium:'طاقة غير محدودة',need:(t,n)=>t+' يحتاج '+n+' طاقة.',next:m=>'+1 طاقة · '+m,full:'طاقتك ممتلئة',every:'تزداد الطاقة 1 كل 5 دقائق. الإجابة الخاطئة لا تستهلك طاقة.',fill:n=>'املأ الآن · '+n+' بريق',more:'في هذه الأثناء، دون طاقة:',rev:'مراجعة سريعة',kur:'قسم القرآن',wait:(n,m)=>'ينقصك '+n+' طاقة للدرس · نحو '+m+' د',faith:'المراجعة السريعة وقسم القرآن لا يحتاجان إلى طاقة.',premiumOn:'بريميوم مفعّل: طاقتك لا تنفد أبدًا.',ad:'احصل على +10 طاقة',adNote:'الإعلانات بمكافأة غير موصولة بعد؛ مجانًا في هذه النسخة التجريبية.',prem:'بريميوم · طاقة غير محدودة',ok:'حسنًا',got:'تمت إضافة +10 طاقة',close:'إغلاق'}
 };
 const t=()=>T[lang()];
 const app=()=>{try{return state||{}}catch(_){return {}}};
 const MAX=30,STEP=300000;
 const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const BOLT='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M13.5 2 4.5 13.5h6L9.5 22l9-11.5h-6z" fill="currentColor"/></svg>';
 let timer=0;
 const modal=()=>document.getElementById('energyModal');
 function close(){const m=modal();if(!m)return;m.classList.remove('show');clearInterval(timer);timer=0}
 function countdown(){const st=app();if(st.premium||(Number(st.energy)||0)>=MAX)return '';const last=Number.isFinite(st.lastEnergyAt)?st.lastEnergyAt:Date.now();const left=Math.max(0,STEP-((Date.now()-last)%STEP));const s=Math.ceil(left/1000);return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')}
 function retry(){const x=window.__v624EnergyIntent;if(!x||!x.stageId||Date.now()-(x.at||0)>120000)return;setTimeout(()=>{try{startStage(x.stageId)}catch(_){}},200)}
 function paint(){
  const m=modal(),sheet=m&&m.querySelector('.sheet');if(!sheet)return;
  const L=t(),st=app(),prem=!!st.premium,e=Math.max(0,Math.min(MAX,Number(st.energy)||0));
  const intent=window.__v624EnergyIntent&&Date.now()-(window.__v624EnergyIntent.at||0)<120000?window.__v624EnergyIntent:null;
  const need=intent&&!prem&&e<(intent.cost||0),cost=need?intent.cost:3;
  const title=prem?L.premium:e<=0?L.empty:need?L.low:L.title;
  const stage=intent&&(()=>{try{return intent.title||(STAGES.find(s=>s.id===intent.stageId)||{}).title||''}catch(_){return ''}})();
  const M=window.DEEN_MARKET,price=(M&&M.boosts||[]).find(b=>b.k==='energy')?.price||0,low=!prem&&e<cost;
  sheet.className='sheet ds-energy';sheet.setAttribute('role','dialog');sheet.setAttribute('aria-modal','true');sheet.setAttribute('aria-label',title);
  sheet.dir=lang()==='ar'?'rtl':'ltr';
  sheet.innerHTML='<button type="button" class="ds-en-x" aria-label="'+esc(L.close)+'">×</button>'+
   '<div class="ds-en-orb'+(prem?' prem':'')+'">'+BOLT+'</div><h3>'+esc(title)+'</h3>'+
   (need&&stage?'<p class="ds-en-need">'+esc(L.need(stage,intent.cost))+'</p>':'')+
   (prem?'<div class="ds-en-count"><b>∞</b></div><p class="ds-en-note">'+esc(L.premiumOn)+'</p>':
    '<div class="ds-en-count"><b>'+e+'</b><span>/ '+MAX+'</span></div><div class="ds-en-bar"><i style="width:'+Math.round(e/MAX*100)+'%"></i></div>'+
    '<p class="ds-en-next" id="dsEnNext">'+esc(e>=MAX?L.full:L.next(countdown()))+'</p>'+(low?'<p class="ds-en-wait">'+esc(L.wait(cost-e,(cost-e)*5))+'</p>':'')+
    '<p class="ds-en-note">'+esc(L.every)+' '+esc(L.faith)+'</p>')+
   '<div class="ds-en-actions">'+(!prem&&e<MAX&&price&&(Number(st.currency)||0)>=price?'<button type="button" class="ds-en-btn fill" data-act="fill">'+BOLT+'<span>'+esc(L.fill(price))+'</span></button>':'')+
    (low?'<p class="ds-en-more">'+esc(L.more)+'</p><div class="ds-en-two"><button type="button" class="ds-en-btn alt" data-act="review">'+esc(L.rev)+'</button><button type="button" class="ds-en-btn alt" data-act="quran">'+esc(L.kur)+'</button></div>':'')+(prem?'':(e<MAX&&window.__DEEN_DEV_MODE__===true?'<button type="button" class="ds-en-btn ad" data-act="ad">'+BOLT+'<span>'+esc(L.ad)+'</span></button><small class="ds-en-adnote">'+esc(L.adNote)+'</small>':'')+
    '<button type="button" class="ds-en-btn prem" data-act="prem">'+esc(L.prem)+'</button>')+'<button type="button" class="ds-en-btn ok" data-act="ok">'+esc(L.ok)+'</button></div>';
  sheet.querySelector('.ds-en-x').onclick=close;
  sheet.querySelectorAll('[data-act]').forEach(b=>b.onclick=ev=>{
   ev.stopPropagation();const a=b.dataset.act;try{window.DEEN_DS_HAPTIC&&DEEN_DS_HAPTIC.tap()}catch(_){}
   if(a==='ok')return close();
   if(a==='fill'){const x=window.DEEN_MARKET.buyBoost('energy');if(x&&x.ok){close();try{toast(x.msg)}catch(_){}retry()}else paint();return}
   if(a==='review'||a==='quran'){close();try{if(a==='review')startSmartReview('quick');else{
     // The Quran tab's screen is called leagueScreen in the engine. A lesson or its result lies over the tabs, so it is closed first.
     if(document.querySelector('#lesson.active'))finishLesson();navigate('leagueScreen')}}catch(_){}return}
   if(a==='ad'&&window.__DEEN_DEV_MODE__===true){const s=app();s.energy=Math.min(MAX,(Number(s.energy)||0)+10);s.lastEnergyAt=Date.now();try{saveState()}catch(_){}try{updateUI()}catch(_){}close();try{toast(L.got)}catch(_){}retry();return}
   if(a==='prem'){close();setTimeout(()=>{try{if(window.DEEN_PREMIUM_OFFER&&DEEN_PREMIUM_OFFER.open)DEEN_PREMIUM_OFFER.open();else premiumPanel()}catch(_){try{premiumPanel()}catch(__){}}},150)}
  });
  clearInterval(timer);timer=setInterval(()=>{const n=document.getElementById('dsEnNext');if(!n||!m.classList.contains('show')){clearInterval(timer);timer=0;return}const s=app(),v=Math.max(0,Math.min(MAX,Number(s.energy)||0));n.textContent=v>=MAX?L.full:L.next(countdown())},1000);
 }
 function install(){
  const prev=window.showEnergy;if(typeof prev!=='function'){setTimeout(install,300);return}
  const mine=function(...args){let out;try{out=prev.apply(this,args)}catch(_){}paint();modal()?.classList.add('show');return out};
  // Keeps the marks of the boundary it wraps, which the runtime regression guard checks (energyOwner).
  for(const k of Object.keys(prev))if(k.startsWith('__deen'))mine[k]=prev[k];
  window.showEnergy=mine;try{showEnergy=mine}catch(_){}
  const m=modal();if(m&&!m.__dsEnergy){m.__dsEnergy=true;m.addEventListener('click',e=>{if(e.target===m)close()})}
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',install,{once:true});else install();
 window.DEEN_DS_ENERGY=Object.freeze({version:'ds-energy-1',close,paint});
})();

/* XP and streak sheets (the header's XP and streak chips) in the app's indigo and gold. The engine draws both in the
   shared sheet; they are recognised by their content and given a class, an XP level ring, and a streak hero (flame and
   count) with the companion's own picture in place of its emoji. Their numbers, texts and buttons stay the engine's. */
(()=>{
 'use strict';
 if(window.DEEN_DS_PANELS)return;
 const FLAME='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.5c.6 3.2 3.6 4.6 3.6 8.4a3.6 3.6 0 0 1-1.1 2.6c.2-1.7-.7-3-2-3.8.3 2.1-1.3 3-2.3 4.1-.8.9-1.2 1.9-1.2 3A3.6 3.6 0 0 0 12 20.4a6.6 6.6 0 0 1-6.6-6.6c0-4.9 5.3-6.6 6.6-11.3z" fill="url(#dsFlameG)"/><defs><linearGradient id="dsFlameG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe28a"/><stop offset=".55" stop-color="#ff9d4a"/><stop offset="1" stop-color="#e0485a"/></linearGradient></defs></svg>';
 const num=s=>{const m=String(s||'').match(/\d+/);return m?Number(m[0]):0};
 function decorate(){
  const d=document.getElementById('v5Sheet');if(!d||!d.open)return;
  const body=d.querySelector('#v5SheetBody');if(!body)return;
  const isXp=!!body.querySelector(':scope>.v5-big')&&!!body.querySelector(':scope>.v5-bar');
  const isStreak=!!body.querySelector(':scope>.v5-calendar')&&!!body.querySelector(':scope>.v5-metricrow');
  if(d.classList.contains('ds-xpsheet')!==isXp)d.classList.toggle('ds-xpsheet',isXp);
  if(d.classList.contains('ds-streaksheet')!==isStreak)d.classList.toggle('ds-streaksheet',isStreak);
  const isName=!!body.querySelector('#v5Name');
  if(d.classList.contains('ds-namesheet')!==isName)d.classList.toggle('ds-namesheet',isName);
  if(isXp&&!body.querySelector('.ds-xp-hero')){
   const title=d.querySelector('#v5SheetTitle')?.textContent||'',lvl=num(title),pct=Math.max(0,Math.min(100,Number(body.querySelector(':scope>.v5-bar')?.getAttribute('aria-valuenow'))||0));
   const C=2*Math.PI*54,hero=document.createElement('div');hero.className='ds-xp-hero';hero.setAttribute('aria-hidden','true');
   hero.innerHTML='<svg viewBox="0 0 128 128"><defs><linearGradient id="dsXpRing" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff1bf"/><stop offset="1" stop-color="#e2b95f"/></linearGradient></defs><circle cx="64" cy="64" r="54" class="trk"/><circle cx="64" cy="64" r="54" class="val" stroke-dasharray="'+C.toFixed(1)+'" stroke-dashoffset="'+(C*(1-pct/100)).toFixed(1)+'"/></svg><b>'+lvl+'</b><small>'+String(title).replace(/\d+/g,'').trim()+'</small>';
   body.prepend(hero);
  }
  // The engine adds the companion card at the top after drawing; the hero stays first.
  const oldHero=isStreak&&body.querySelector(':scope>.ds-st-hero');if(oldHero&&body.firstElementChild!==oldHero)body.prepend(oldHero);
  if(isStreak&&!body.querySelector('.ds-st-hero')){
   const metric=body.querySelector('.v5-metricrow>span'),n=num(metric?.firstChild?.textContent||metric?.textContent),label=metric?.querySelector('small')?.textContent||'';
   const hero=document.createElement('div');hero.className='ds-st-hero';hero.setAttribute('aria-hidden','true');
   hero.innerHTML='<span class="ds-st-flame'+(n>0?' lit':'')+'">'+FLAME+'</span><b>'+n+'</b><small>'+label+'</small>';
   body.prepend(hero);
  }
  if(isStreak){
   // The calendar and the companion card can arrive after the hero (the engine adds the card later): checked each time.
   const today=body.querySelector('.v5-calendar')?.lastElementChild;if(today&&!today.classList.contains('ds-today'))today.classList.add('ds-today');
   const a=(()=>{try{return String(state?.profile?.companion||'').replace(/[^a-z]/g,'')}catch(_){return ''}})(),comp=body.querySelector('.v994-streak-companion .animal');
   if(a&&comp&&!comp.querySelector('img')){comp.textContent='';const im=new Image();im.src='assets/companions/'+a+'/'+a+'_avatar.png';im.alt='';comp.append(im)}
  }
 }
 let q=0;const schedule=()=>{if(q)return;q=requestAnimationFrame(()=>{q=0;decorate()})};
 function install(){
  const d=document.getElementById('v5Sheet');if(!d){setTimeout(install,400);return}
  new MutationObserver(schedule).observe(d,{attributes:true,attributeFilter:['open'],childList:true,subtree:true});schedule();
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',install,{once:true});else install();
 window.DEEN_DS_PANELS=Object.freeze({version:'ds-panels-1',decorate});
})();

/* First-run guide: the companion walks a brand-new player through the home screen (Clash-style spotlight).
   Only the highlighted control is tappable on "tap here" steps; "Rehberi geç" skips it. Runs once, for players
   with no progress, after onboarding and once no sheet is open. DEEN_TOUR.start() replays it (admin panel). */
(()=>{
 'use strict';
 const KEY='deen_tour_v1',LANGS=['tr','en','de','fr','ar'];
 const lang=()=>{let l='tr';try{l=window.DEEN_APP_LOCALE?.get?.()||localStorage.getItem('deen_app_language_v1')||'tr'}catch(_){}return LANGS.includes(l)?l:'tr'};
 const app=()=>{try{return typeof state==='object'&&state?state:null}catch(_){return null}};
 const native=()=>{try{return !!window.Capacitor?.isNativePlatform?.()}catch(_){return false}};
 const PET={tr:{cat:'Kedi',owl:'Baykuş',eagle:'Kartal',lion:'Aslan',wolf:'Kurt',turtle:'Kaplumbağa'},en:{cat:'Cat',owl:'Owl',eagle:'Eagle',lion:'Lion',wolf:'Wolf',turtle:'Turtle'},de:{cat:'Katze',owl:'Eule',eagle:'Adler',lion:'Löwe',wolf:'Wolf',turtle:'Schildkröte'},fr:{cat:'Chat',owl:'Chouette',eagle:'Aigle',lion:'Lion',wolf:'Loup',turtle:'Tortue'},ar:{cat:'القط',owl:'البومة',eagle:'النسر',lion:'الأسد',wolf:'الذئب',turtle:'السلحفاة'}};
 const T={
  tr:{hi:(n,p)=>`Merhaba ${n}, ben ${p}. Kısa bir tur yapalım.`,stats:'Seri, enerji ve XP. Her gün bir ders serini büyütür.',crown:'Premium: sınırsız enerji ve ek özellikler.',card:'Her gün nereden devam edeceğin burada.',nav:'Tekrar, Kur’an, Market ve Profil alttan açılır.',go:'Hazırsın. İlk bölümü başlat.',lesson:'Doğru cevabı seç, ardından kontrol et.',next:'Devam',ok:'Tamam',skip:'Rehberi geç',tap:'Dokun',cPick:'Bir cevap seç.',cCheck:'Şimdi kontrol et.',cGood:'Harika! Devam et.',cBad:'Sorun değil. Doğrusunu gör, sonra devam et.',cDone:'Çok iyi gidiyorsun. Gerisi sende!',open:'Sandığı aç',collect:'Topla',chestSay:'İlk dersin tamam. Bu senin için!',chestT:'Hoş geldin sandığı',bonusT:'Başlangıç görevleri tamam',lootP:'Pırıltı',lootF:'Seri koruması',lootX:'XP',tasksT:'Başlangıç görevleri',tasksFinal:'Hepsi bitince bir sandık daha seni bekliyor.',task:{lesson:'İlk dersini bitir',goal:'Günlük hedefini seç',quran:'Kur’an’da ilk dersini bitir',market:'Market’i keşfet',review:'Bir tekrar yap'}},
  en:{hi:(n,p)=>`Hi ${n}, I’m ${p}. Let’s take a quick tour.`,stats:'Streak, energy and XP. One lesson a day grows your streak.',crown:'Premium: unlimited energy and extra features.',card:'Your next step, every day.',nav:'Review, The Quran, Shop and Profile are below.',go:'You’re ready. Start the first lesson.',lesson:'Choose the right answer, then check it.',next:'Next',ok:'OK',skip:'Skip the guide',tap:'Tap',cPick:'Pick an answer.',cCheck:'Now check it.',cGood:'Great! Keep going.',cBad:'No problem. See the right answer, then continue.',cDone:'You’re doing great. Over to you!',open:'Open the chest',collect:'Collect',chestSay:'Your first lesson is done. This is for you!',chestT:'Welcome chest',bonusT:'Starter tasks complete',lootP:'Sparkles',lootF:'Streak freeze',lootX:'XP',tasksT:'Starter tasks',tasksFinal:'Finish them all for one more chest.',task:{lesson:'Finish your first lesson',goal:'Choose your daily goal',quran:'Finish your first Quran lesson',market:'Explore the Shop',review:'Do one review'}},
  de:{hi:(n,p)=>`Hallo ${n}, ich bin ${p}. Eine kurze Tour.`,stats:'Serie, Energie und XP. Eine Lektion pro Tag lässt deine Serie wachsen.',crown:'Premium: unbegrenzte Energie und mehr Funktionen.',card:'Dein nächster Schritt, jeden Tag.',nav:'Wiederholen, Koran, Shop und Profil findest du unten.',go:'Du bist bereit. Starte die erste Lektion.',lesson:'Wähle die richtige Antwort und prüfe sie.',next:'Weiter',ok:'OK',skip:'Anleitung überspringen',tap:'Tippen',cPick:'Wähle eine Antwort.',cCheck:'Jetzt prüfen.',cGood:'Super! Weiter so.',cBad:'Kein Problem. Sieh dir die richtige Antwort an und mach weiter.',cDone:'Du machst das toll. Jetzt du!',open:'Truhe öffnen',collect:'Einsammeln',chestSay:'Deine erste Lektion ist geschafft. Das ist für dich!',chestT:'Willkommenstruhe',bonusT:'Startaufgaben erledigt',lootP:'Funkeln',lootF:'Serienschutz',lootX:'XP',tasksT:'Startaufgaben',tasksFinal:'Schaffst du alle, wartet noch eine Truhe.',task:{lesson:'Erste Lektion abschließen',goal:'Tagesziel wählen',quran:'Erste Koran-Lektion abschließen',market:'Den Shop entdecken',review:'Eine Wiederholung machen'}},
  fr:{hi:(n,p)=>`Bonjour ${n}, je suis ${p}. Faisons un petit tour.`,stats:'Série, énergie et XP. Une leçon par jour fait grandir ta série.',crown:'Premium : énergie illimitée et fonctions en plus.',card:'Ta prochaine étape, chaque jour.',nav:'Révision, Le Coran, Boutique et Profil sont en bas.',go:'Tu es prêt. Lance la première leçon.',lesson:'Choisis la bonne réponse, puis vérifie.',next:'Suivant',ok:'OK',skip:'Passer le guide',tap:'Touche',cPick:'Choisis une réponse.',cCheck:'Maintenant, vérifie.',cGood:'Super ! Continue.',cBad:'Pas de souci. Regarde la bonne réponse, puis continue.',cDone:'Tu te débrouilles très bien. À toi de jouer !',open:'Ouvrir le coffre',collect:'Récupérer',chestSay:'Ta première leçon est terminée. C’est pour toi !',chestT:'Coffre de bienvenue',bonusT:'Missions de départ terminées',lootP:'Éclats',lootF:'Protection de série',lootX:'XP',tasksT:'Missions de départ',tasksFinal:'Termine-les toutes pour un coffre de plus.',task:{lesson:'Termine ta première leçon',goal:'Choisis ton objectif du jour',quran:'Termine ta première leçon du Coran',market:'Découvre la Boutique',review:'Fais une révision'}},
  ar:{hi:(n,p)=>`مرحبًا ${n}، أنا ${p}. لنقم بجولة قصيرة.`,stats:'السلسلة والطاقة والنقاط. درس واحد يوميًا ينمّي سلسلتك.',crown:'بريميوم: طاقة غير محدودة وميزات إضافية.',card:'خطوتك التالية كل يوم.',nav:'المراجعة والقرآن والمتجر والملف الشخصي في الأسفل.',go:'أنت جاهز. ابدأ الدرس الأول.',lesson:'اختر الإجابة الصحيحة ثم تحقق.',next:'التالي',ok:'حسنًا',skip:'تخطَّ الدليل',tap:'اضغط',cPick:'اختر إجابة.',cCheck:'تحقق الآن.',cGood:'رائع! تابع.',cBad:'لا بأس. انظر إلى الإجابة الصحيحة ثم تابع.',cDone:'أنت تبلي حسنًا. الآن دورك!',open:'افتح الصندوق',collect:'اجمع',chestSay:'أنهيت درسك الأول. هذا لك!',chestT:'صندوق الترحيب',bonusT:'اكتملت مهام البداية',lootP:'بريق',lootF:'حماية السلسلة',lootX:'نقاط',tasksT:'مهام البداية',tasksFinal:'أكملها كلها لتحصل على صندوق آخر.',task:{lesson:'أنهِ درسك الأول',goal:'اختر هدفك اليومي',quran:'أنهِ أول درس في القرآن',market:'استكشف المتجر',review:'قم بمراجعة واحدة'}}
 };
 const done=()=>{try{if(localStorage.getItem(KEY)==='1')return true}catch(_){}const s=app();return !!(s&&s.settings&&s.settings.tourV1)};
 const markDone=()=>{try{localStorage.setItem(KEY,'1')}catch(_){}const s=app();if(s){s.settings=s.settings||{};s.settings.tourV1=true;try{saveState()}catch(_){}}};
 const fresh=()=>{const s=app();if(!s||!s.onboarded)return null;const c=s.completed;const n=s.placedUnits&&!(s.history||[]).length?0:Array.isArray(c)?c.length:Object.keys(c||{}).length;/* units opened by the level question are not lessons done */return n===0&&!(Number(s.xp)>0)};
 const vis=e=>{if(!e||!e.getClientRects().length)return false;const r=e.getBoundingClientRect(),c=getComputedStyle(e);return r.width>0&&r.height>0&&c.visibility!=='hidden'&&c.display!=='none'};
 const lessonOpen=()=>{try{return !!session}catch(_){return false}};
 // The level question comes right after the onboarding: the guide waits until it is answered.
 const levelAsked=()=>{const s=app();return !window.DEEN_PLACEMENT||!s||!!s.placementAsked};
 const busy=()=>lessonOpen()||!!document.querySelector('dialog[open],.ib-page,.ds-intro,.sub-welcome,.deen-onboard-liquid,[class*="onboard"][class*="overlay"]:not([hidden]),#deenOnboarding:not([hidden])')||!vis(document.getElementById('learnScreen'))||(window.DEEN_BOOT&&window.DEEN_BOOT.isReady&&!window.DEEN_BOOT.isReady());
 let root=null,steps=[],idx=0,lessonTip=false;
 const q=s=>document.querySelector(s);
 function buildSteps(){
  const t=T[lang()]||T.tr,s=app()||{},pet=String(s.profile&&s.profile.companion||'owl').replace(/[^a-z]/g,'')||'owl';
  const name=String(s.profile&&s.profile.name||'').trim().split(/\s+/)[0]||'';
  const nav=()=>{const n=q('nav.bottomnav');if(!native()&&vis(n))return n.getBoundingClientRect();const h=document.documentElement.classList.contains('native-tabbar')?Math.max(56,parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--native-tabbar-h'))||84):88;return {left:12,top:innerHeight-h+4,width:innerWidth-24,height:h-10}};
  return {t,pet,list:[
   {text:t.hi(name||'👋',(PET[lang()]||PET.tr)[pet]||pet)},
   {sel:'#learnScreen .app-header .stats .stat:not(.sub-crown)',group:true,text:t.stats},
   {sel:'#learnScreen .app-header .sub-crown',text:t.crown,optional:true},
   {sel:'#learnScreen .ds-nba',text:t.card,scroll:true},
   {rect:nav,text:t.nav,down:true},
   {sel:'#v680HomeAction',text:t.go,tap:true,scroll:true}
  ].filter(st=>!st.optional||vis(q(st.sel)))};
 }
 function rectOf(st){
  if(st.rect)return st.rect();
  if(!st.sel)return null;
  const els=[...document.querySelectorAll(st.sel)].filter(vis);if(!els.length)return null;
  const rs=els.map(e=>e.getBoundingClientRect());
  const l=Math.min(...rs.map(r=>r.left)),tp=Math.min(...rs.map(r=>r.top)),r=Math.max(...rs.map(r=>r.right)),b=Math.max(...rs.map(r=>r.bottom));
  return {left:l,top:tp,width:r-l,height:b-tp};
 }
 function close(finished){
  window.DEEN_VOICE?.stop();
  if(root){root.classList.add('out');const r=root;setTimeout(()=>r.remove(),260);root=null}
  removeEventListener('resize',place);document.removeEventListener('scroll',place,true);
  markDone();
  if(finished)lessonTip=true,watchLesson();
 }
 function place(){
  if(!root)return;const st=steps.list[idx];const hole=root.querySelector('.dtour-hole'),card=root.querySelector('.dtour-card');
  const r=rectOf(st);const pad=8;
  if(r){hole.hidden=false;hole.style.cssText=`left:${r.left-pad}px;top:${r.top-pad}px;width:${r.width+pad*2}px;height:${r.height+pad*2}px`}else hole.hidden=true;
  const ch=card.offsetHeight||180,m=14,safeTop=(native()?56:16);
  let top;
  if(!r)top=Math.max(safeTop,(innerHeight-ch)/2-40);
  else if(r.top+r.height/2<innerHeight/2)top=Math.min(r.top+r.height+pad+m,innerHeight-ch-(native()?100:90));
  else top=Math.max(safeTop,r.top-pad-m-ch);
  card.style.top=top+'px';
  root.classList.toggle('tap',!!st.tap);
 }
 const sfx=k=>{try{window.DEENSound?.play?.(k)}catch(_){}};
 let typing=0;
 const voiceOf=()=>{try{return window.DEEN_VOICE?.mine()||''}catch(_){return ''}};
 // The companion "says" the line: letters appear quickly with soft blips.
 function typeText(p,txt){
  clearInterval(typing);const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
  /* the card keeps the height of the whole line while the letters arrive, so it never grows over what it points at */p.style.minHeight='';p.textContent=txt;p.style.minHeight=p.offsetHeight+'px';
  if(reduce){p.textContent=txt;return}
  const ch=[...txt];let k=0;p.textContent='';p.setAttribute('aria-label',txt);
  setTimeout(()=>{typing=setInterval(()=>{if(!p.isConnected)return clearInterval(typing);k=Math.min(ch.length,k+2);p.textContent=ch.slice(0,k).join('');if(k%4===0&&!root?.classList.contains('speaks'))sfx('guideType');if(k>=ch.length)clearInterval(typing)},26)},260);
 }
 function show(i){
  idx=i;const st=steps.list[i];if(!st)return close(true);
  const el=st.sel&&q(st.sel);
  if(st.scroll&&el){try{el.scrollIntoView({block:'center',behavior:'smooth'})}catch(_){el.scrollIntoView()}}
  root.classList.toggle('tabs',!!st.down);
  // The guide has come to the foot of the screen: the page goes down as well and shows what lies below.
  if(st.down){const u=q('#learnScreen #lessonPath,#learnScreen .ds-path,#learnScreen .unit')||null,sc=q('#learnScroll');if(sc){const y=u?sc.scrollTop+u.getBoundingClientRect().top-sc.getBoundingClientRect().top-90:innerHeight*.75;try{sc.scrollTo({top:Math.max(innerHeight*.5,y),behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'})}catch(_){sc.scrollTop=y}}}
  if(st.sel&&!st.rect&&!rectOf(st))return show(i+1);
  const card=root.querySelector('.dtour-card');card.classList.remove('in');
  typeText(root.querySelector('.dtour-text'),st.text);
  const heard=window.DEEN_VOICE?.say(voiceOf(),i===0?'@tour:'+steps.pet:st.text);root.classList.toggle('speaks',!!heard);
  sfx(i===0?'guideIn':st.tap?'guideTap':'guideMove');
  root.querySelector('.dtour-next').hidden=!!st.tap;
  root.querySelector('.dtour-hint').hidden=!st.tap;
  root.querySelector('.dtour-dots').innerHTML=steps.list.map((_,k)=>`<i class="${k===i?'on':''}"></i>`).join('');
  setTimeout(()=>{place();void card.offsetWidth;card.classList.add('in')},st.scroll||st.down?420:30);
 }
 function start(force){
  if(root)return;if(!force&&(done()||busy()))return;
  steps=buildSteps();const t=steps.t,l=lang();
  root=document.createElement('div');root.className='dtour';root.dir=l==='ar'?'rtl':'ltr';root.setAttribute('role','dialog');root.setAttribute('aria-modal','true');
  root.innerHTML=`<div class="dtour-block"></div><div class="dtour-hole" hidden></div><div class="dtour-card"><img class="dtour-pet" alt="" src="assets/companions/${steps.pet}/${steps.pet}_avatar.png" onerror="this.src='assets/companions/owl/owl_avatar.png'"><div class="dtour-body"><p class="dtour-text"></p><div class="dtour-row"><span class="dtour-dots"></span><span class="dtour-hint">👆 ${t.tap}</span><button type="button" class="dtour-next">${t.next}</button></div><button type="button" class="dtour-skip">${t.skip}</button></div></div>`;
  document.body.appendChild(root);
  root.querySelector('.dtour-next').onclick=e=>{e.stopPropagation();show(idx+1)};
  root.querySelector('.dtour-skip').onclick=e=>{e.stopPropagation();close(false)};
  root.querySelector('.dtour-block').addEventListener('click',e=>{
   const st=steps.list[idx];if(!st)return;
   if(!st.tap){if(!st.sel&&!st.rect)return;return show(idx+1)}
   const r=rectOf(st);if(r&&e.clientX>=r.left-8&&e.clientX<=r.left+r.width+8&&e.clientY>=r.top-8&&e.clientY<=r.top+r.height+8){const el=q(st.sel);sfx('guideDone');close(true);el&&el.click()}
   else{const h=root.querySelector('.dtour-hole');h.classList.remove('nudge');void h.offsetWidth;h.classList.add('nudge');sfx('softWrong')}
  });
  addEventListener('resize',place);document.addEventListener('scroll',place,true);
  show(0);
 }
 // First-lesson coach: stays with the player for the first questions of the first lesson.
 function watchLesson(){
  let n=0,seen=0,phase='',fbOn=false,tip=null;
  const t=T[lang()]||T.tr,s=app()||{},pet=String(s.profile&&s.profile.companion||'owl').replace(/[^a-z]/g,'')||'owl';
  const say=(txt,mood)=>{
   // At the bottom while the question is read; at the top once the answer panel covers the bottom.
   setTimeout(()=>tip&&tip.classList.toggle('top',!!mood),0);
   if(!tip){tip=document.createElement('div');tip.className='dtour-tip';tip.dir=lang()==='ar'?'rtl':'ltr';tip.innerHTML=`<img alt=""><p></p>`;document.body.appendChild(tip);requestAnimationFrame(()=>tip.classList.add('in'))}
   const img=tip.querySelector('img'),src=`assets/companions/${pet}/${pet}_${mood==='happy'?'celebrate':mood==='oops'?'try_again':'avatar'}.png`;
   if(img.getAttribute('src')!==src){img.onerror=()=>{img.onerror=null;img.src=`assets/companions/${pet}/${pet}_avatar.png`};img.src=src}
   const p=tip.querySelector('p');if(p.textContent!==txt){p.textContent=txt;window.DEEN_VOICE?.say(voiceOf(),txt);tip.classList.remove('pop');void tip.offsetWidth;tip.classList.add('pop')}
  };
  const bye=()=>{if(!tip)return;const x=tip;tip=null;x.classList.remove('in');setTimeout(()=>x.remove(),260)};
  const tm=setInterval(()=>{
   const ls=document.getElementById('lesson');
   if(++n>2400){clearInterval(tm);return bye()}
   if(!vis(ls)){if(seen>0||n>80){clearInterval(tm);bye()}return}
   const fb=document.getElementById('feedback'),fbShow=!!(fb&&fb.classList.contains('show')&&vis(fb));
   if(fbShow){
    if(!fbOn){fbOn=true;seen++;const bad=!!document.querySelector('#feedbackBox.bad,#feedbackBox.gf-bad');say(bad?t.cBad:t.cGood,bad?'oops':'happy')}
    return;
   }
   if(fbOn){fbOn=false;phase='';if(seen>=3){say(t.cDone,'happy');clearInterval(tm);setTimeout(bye,2200);return}}
   const chk=[...ls.querySelectorAll('button')].find(x=>vis(x)&&/kontrol|check|prüf|vérif|تحقق/i.test(x.textContent));
   const ph=chk&&!chk.disabled?'check':'pick';
   if(ph!==phase){phase=ph;say(ph==='check'?t.cCheck:t.cPick);sfx('coachPop')}
  },250);
 }
 // Automated test browsers (navigator.webdriver) never get the guide unless deen_tour_test=1, so it cannot block other tests.
 const auto=(()=>{try{return navigator.webdriver===true&&localStorage.getItem('deen_tour_test')!=='1'}catch(_){return false}})();
 let tries=0,calm=0;
 const poll=auto?0:setInterval(()=>{
  if(++tries>600||root)return tries>600&&clearInterval(poll);
  if(done())return clearInterval(poll);
  const f=fresh();if(f===null)return;
  if(f===false){markDone();return clearInterval(poll)}
  if(!busy()&&(levelAsked()||++calm>8))setTimeout(()=>{if(!root&&!done()&&!busy()){clearInterval(poll);start(false)}},700);
 },1000);
 window.DEEN_TOUR={start:()=>start(true),reset:()=>{try{localStorage.removeItem(KEY)}catch(_){}const s=app();if(s&&s.settings)delete s.settings.tourV1}};
})();

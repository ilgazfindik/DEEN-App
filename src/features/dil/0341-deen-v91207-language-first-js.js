
(()=>{
 if(window.DEEN_LANGUAGE_ONBOARDING)return;
 if(window.DEEN_I18N){
  const premium=window.DEEN_PREMIUM_ONBOARDING;
  const render=()=>window.DEEN_I18N.showGate(async lang=>{
   if(!await window.DEEN_APP_LOCALE.set(lang))return render();
   state.settings.onboardingLanguageConfirmed=true;saveState();
   if(state.onboarded){updateUI();return;}
   premium.render(0);
  });
  window.DEEN_LANGUAGE_ONBOARDING={render,choose:lang=>window.DEEN_APP_LOCALE.set(lang),confirmed:()=>state.settings.onboardingLanguageConfirmed===true,options:window.DEEN_I18N.languages,version:'global-locale-entry-v1'};
  return;
 }
 const premium=window.DEEN_PREMIUM_ONBOARDING;
 if(!premium||typeof premium.render!=='function')return;
 const original=premium.render.bind(premium);
 const options=[
  {id:'tr',code:'TR',name:'Türkçe'},{id:'en',code:'EN',name:'English'},
  {id:'ar',code:'AR',name:'العربية'},{id:'de',code:'DE',name:'Deutsch'},
  {id:'es',code:'ES',name:'Español'},{id:'fr',code:'FR',name:'Français'}
 ];
 const messages={
 tr:{title:'Hangi dili kullanmak istersin?',sub:'DEEN deneyimini sana en uygun dilde başlatalım.',next:'Devam et',note:'Ders ve meal çevirileri aşamalı tamamlanıyor. Kur’an ayetleri Arapça kalır.'},
 en:{title:'Which language would you like to use?',sub:'Choose the language for your DEEN journey.',next:'Continue',note:'Lesson and translation support is being expanded. Quran verses remain in Arabic.'},
 ar:{title:'ما اللغة التي تفضل استخدامها؟',sub:'اختر لغتك لبدء رحلتك مع DEEN.',next:'متابعة',note:'تُضاف ترجمات الدروس والمعاني تدريجيًا. يبقى نص القرآن باللغة العربية.'},
 de:{title:'Welche Sprache möchtest du verwenden?',sub:'Wähle deine Sprache für DEEN.',next:'Weiter',note:'Lektions- und Versübersetzungen werden schrittweise ergänzt. Der Korantext bleibt arabisch.'},
 es:{title:'¿Qué idioma quieres utilizar?',sub:'Elige el idioma de tu experiencia DEEN.',next:'Continuar',note:'Las traducciones se añadirán gradualmente. El texto del Corán sigue en árabe.'},
 fr:{title:'Quelle langue souhaites-tu utiliser ?',sub:'Choisis la langue de ton parcours DEEN.',next:'Continuer',note:'Les traductions seront ajoutées progressivement. Le texte coranique reste en arabe.'}
 };
 const stateRef=()=>{try{return typeof state==='object'&&state?state:null}catch(_){return null}};
 const allowed=id=>options.some(x=>x.id===id);
 const selected=()=>allowed(stateRef()?.settings?.onboardingLanguageDraft)?stateRef().settings.onboardingLanguageDraft:null;
 const confirmed=()=>stateRef()?.settings?.onboardingLanguageConfirmed===true;
 // URL-only preview never clears the user's completed onboarding or progress.
 const previewRequested=()=>{try{return /(?:^|[?&])previewLanguage=1(?:&|$)/.test(String(window.location?.search||''))}catch(_){return false}};
 const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 function renderLanguage(){
  if(!stateRef())return false;
  document.getElementById('v998Onboarding')?.remove();
  try{document.getElementById('v5Sheet')?.close?.()}catch(_){}
  const current=window.DEEN_APP_LOCALE?.get?.()||'tr',msg=messages[current]||messages.tr,chosen=selected();
  const root=document.createElement('div');root.id='v998Onboarding';root.dataset.step='language';root.dataset.totalSteps='7';
  root.dir='ltr'; // Language selection screen keeps the original physical layout.
  root.setAttribute('role','dialog');root.setAttribute('aria-modal','true');root.setAttribute('aria-label',msg.title);
  root.innerHTML='<div class="v998-shell"><div class="v998-screen"><div class="v998-top"><div class="v998-brand"><span class="v998-brand-mark"></span><span>DEEN</span></div></div>'+
   '<div class="deen-language-intro"><div class="deen-language-symbol" aria-hidden="true">文</div><h1>'+esc(msg.title)+'</h1><p>'+esc(msg.sub)+'</p></div>'+
   '<div class="deen-language-options" role="group" aria-label="'+esc(msg.title)+'">'+options.map(x=>
    '<button type="button" class="deen-language-choice" aria-pressed="'+(x.id===chosen)+'" lang="'+x.id+'" dir="'+(x.id==='ar'?'rtl':'ltr')+'" onclick="DEEN_LANGUAGE_ONBOARDING.choose(\''+x.id+'\')">'+
    '<small>'+x.code+'</small><b>'+esc(x.name)+'</b></button>').join('')+'</div>'+
   '<p class="deen-language-note">'+esc(msg.note)+'</p><div class="v998-bottom">'+
   '<button type="button" class="v998-primary" '+(!chosen?'disabled aria-disabled="true"':'')+' onclick="DEEN_LANGUAGE_ONBOARDING.continue()"><span>'+esc(msg.next)+'</span></button></div></div></div>';
  document.body.appendChild(root);return true;
 }
 function choose(lang){
  if(!allowed(lang)||!window.DEEN_APP_LOCALE?.set?.(lang))return false;
  const s=stateRef();if(!s)return false;
  s.settings=s.settings&&typeof s.settings==='object'?s.settings:{};
  s.settings.onboardingLanguageDraft=lang;
  try{saveState()}catch(_){}
  return renderLanguage();
 }
 function complete(){
  const s=stateRef(),lang=selected();
  if(!s||!lang||!window.DEEN_APP_LOCALE?.set?.(lang))return false;
  s.settings.onboardingLanguageConfirmed=true;delete s.settings.onboardingLanguageDraft;
  try{saveState()}catch(_){}
  if(s.onboarded===true){
    document.getElementById('v998Onboarding')?.remove();
    try{updateUI()}catch(_){}
    return true;
  }
  return original(0);
 }
 function render(step=0){
  if(!confirmed())return renderLanguage();
  return original(step);
 }
 premium.render=render;window.onboarding=render;
 try{onboarding=render}catch(_){}
 window.DEEN_LANGUAGE_ONBOARDING={choose,continue:complete,render:renderLanguage,selected,confirmed,options:()=>options.map(o=>({...o})),version:'9311firstlanguagegate1'};
 function ensureFirstScreen(){
  const s=stateRef();
  if(window.__DEEN_BOOT_SELECTED_LANGUAGE__&&s){s.settings.onboardingLanguageConfirmed=true;delete s.settings.onboardingLanguageDraft;saveState()}
  if(confirmed()&&!previewRequested())return;
  if(document.getElementById('v998Onboarding')?.dataset?.step==='language')return;
  renderLanguage();
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',ensureFirstScreen,{once:true});
 else ensureFirstScreen();
})();

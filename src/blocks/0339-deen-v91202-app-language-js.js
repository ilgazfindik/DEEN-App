
(()=>{
 if(window.DEEN_APP_LOCALE)return;
 const KEY='deen_app_language_v1';
 let current=null;
 const SUPPORTED=['tr','en','ar','de','es','fr'];
 const norm=v=>{const s=String(v||'').toLowerCase().trim().split('-')[0];return SUPPORTED.includes(s)?s:null};
 const appState=()=>{try{return typeof state==='object'&&state?state:null}catch(_){return null}};
 function stored(){try{return norm(window.localStorage?.getItem(KEY))}catch(_){return null}}
 function get(){return current||stored()||norm(appState()?.settings?.language)||'tr'}
 function apply(lang){
  current=lang;
  const s=appState();
  if(s){
   s.settings=s.settings&&typeof s.settings==='object'?s.settings:{};
   s.settings.language=lang;
   if(s.quranJourney&&typeof s.quranJourney==='object')s.quranJourney.quizLocale=lang;
  }
  document.documentElement.lang=lang;
  document.documentElement.dir='ltr'; // The tab order and overall layout must never mirror when only locale text changes.
  document.documentElement.dataset.deenAppLocale=lang;
  try{window.DEEN_TYPOGRAPHY?.setLocale?.(lang)}catch(_){};
 }
 function hydrate(){
  const chosen=get(),s=appState();
  const dirty=!!s&&(s.settings?.language!==chosen||(s.quranJourney&&s.quranJourney.quizLocale!==chosen));
  apply(chosen);
  if(dirty)try{saveState()}catch(_){}
  return chosen;
 }
 function set(lang){
  const next=norm(lang);if(!next)return false;
  const before=get();
  if(next===before)return true;
  if(window.DEEN_BOOT?.changeLanguage){window.DEEN_BOOT.changeLanguage(next);return true}
  apply(next);
  try{window.localStorage?.setItem(KEY,next)}catch(_){}
  try{saveState()}catch(_){}
  renderSettings();
  if(next!==before)try{document.dispatchEvent(new CustomEvent('deen:language-changed',{detail:{language:next,previous:before}}))}catch(_){}
  return true;
 }
 function renderSettings(){
  const body=document.getElementById?.('v5SheetBody'),title=document.getElementById?.('v5SheetTitle');
  if(!body||!title||!['Ayarlar','Settings','الإعدادات'].includes(String(title.textContent||'').trim()))return false;
  let section=body.querySelector?.('[data-deen-app-language]');
  if(!section){
   body.insertAdjacentHTML('afterbegin','<section class="deen-app-language-setting" data-deen-app-language="1"><label for="deenAppLanguage">Uygulama dili / App language <select id="deenAppLanguage" aria-label="Uygulama dili" onchange="DEEN_APP_LOCALE.set(this.value)"><option value="tr">Türkçe</option><option value="en">English</option><option value="ar">العربية</option><option value="de">Deutsch</option><option value="es">Español</option><option value="fr">Français</option></select></label><p>Tek bir dil seçimi Kur’an testlerini de yönetir. Diğer ekranların çevirileri kademeli hazırlanıyor; Arapça ayet metni değişmez.</p></section>');
   section=body.querySelector?.('[data-deen-app-language]');
  }
  const select=section?.querySelector?.('select');
  if(select)select.value=get();
  return !!section;
 }
 window.DEEN_APP_LOCALE={get,set,apply,hydrate,renderSettings,supported:()=>[...SUPPORTED],version:'9309sixlanguageonboarding1'};
 document.addEventListener?.('deen:settings-rendered',renderSettings);
 hydrate();
})();

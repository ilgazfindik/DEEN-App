/* Admin test mode. A section in the admin panel (the P button, which is on the live site too) with one switch that opens every
   section for trying: the Learn path's locks (the panel's own "preview" switch), the Arabic path (letters, vowels,
   reading, words, meaning, ...), the reading-signs and letter-form units, the unit reviews and the surah path, with
   unlimited energy. Nothing is completed or erased: the switch only lifts the locks, and turns off again.
   The panel also has two wardrobe switches (all wardrobe open, unlimited Sparkles). Under it, one tap goes into each section, including the arena, the review and the progress screen.
   The locks ask window.DEEN_ADMIN_UNLOCK(); it answers true once the switch has been turned on in the panel. Like the
   panel's other switches (pass everything, open every lock) it only changes this device's own progress view. */
(()=>{
 'use strict';
 if(window.DEEN_ADMIN_TEST)return;
 // Not 'deen_admin_unlock_all': the production guard purges that name, and resets the Learn path's preview switch and
 // the premium flag on every load for about 6.5 s, so the mode is applied again after it has finished.
 const KEY='deen_admin_test_unlock',PREM='deen_admin_test_prev_premium';
 // Only where the admin panel itself is allowed (TestFlight, ?dev=1 on the web, localhost): in the App Store app these
 // switches stay off even if the stored values are edited by hand.
 const dev=()=>window.__DEEN_DEV_MODE__===true;
 const stored=()=>{if(!dev())return false;try{return localStorage.getItem(KEY)==='1'}catch(_){return false}};
 const on=()=>stored();
 window.DEEN_ADMIN_UNLOCK=on;

 /* Wardrobe test switches (same non-destructive idea as the test mode): "all wardrobe" makes every animal, backdrop, frame,
    badge and outfit usable without buying (nothing is saved as bought); "unlimited Sparkles" keeps the balance topped up
    and puts the real balance back when it is turned off. Own storage names, so the production guard does not purge them. */
 const RKEY='deen_admin_room_open',WKEY='deen_admin_all_wardrobe',SKEY='deen_admin_inf_sparkles',SPREV='deen_admin_inf_sparkles_prev',BIG=999999;
 const flag=k=>{if(!dev())return false;try{return localStorage.getItem(k)==='1'}catch(_){return false}};
 const wardrobeOn=()=>flag(WKEY),sparklesOn=()=>flag(SKEY),roomOn=()=>flag(RKEY);
 window.DEEN_ADMIN_ROOM=roomOn;
 window.DEEN_ADMIN_WARDROBE=wardrobeOn;
 const SEAS='deen_admin_season';
 const seasonNow=()=>{try{const v=localStorage.getItem(SEAS);return v==='ramadan'||v==='eid'?v:''}catch(_){return ''}};
 window.DEEN_ADMIN_SEASON=seasonNow;
 function cycleSeason(){const n=seasonNow(),next=n===''?'ramadan':n==='ramadan'?'eid':'';try{next?localStorage.setItem(SEAS,next):localStorage.removeItem(SEAS)}catch(_){}try{window.DEEN_ADMIN?.render?.()}catch(_){}note(next==='ramadan'?'Ramazan teması açık (deneme).':next==='eid'?'Bayram teması açık (deneme).':'Özel gün teması gerçek takvime döndü.')}
 function topUp(){
  if(!sparklesOn())return;
  try{if(typeof state==='object'&&state&&(Number(state.currency)||0)<BIG){state.currency=BIG;saveState?.();updateUI?.()}}catch(_){}
 }
 function setSparkles(v){
  try{
   if(v){
    try{if(localStorage.getItem(SPREV)==null)localStorage.setItem(SPREV,String(Number(state.currency)||0))}catch(_){}
    localStorage.setItem(SKEY,'1');topUp();
   }else{
    localStorage.removeItem(SKEY);
    let prev=null;try{prev=localStorage.getItem(SPREV);localStorage.removeItem(SPREV)}catch(_){}
    if(prev!=null&&Number.isFinite(Number(prev))){state.currency=Number(prev);saveState?.();updateUI?.()}
   }
  }catch(_){}
  try{window.DEEN_ADMIN?.render?.()}catch(_){}
  note(v?'Sınırsız Pırıltı açık.':'Sınırsız Pırıltı kapalı: gerçek bakiyen geri geldi.');
 }
 function setRoom(v){
  try{v?localStorage.setItem(RKEY,'1'):localStorage.removeItem(RKEY)}catch(_){}
  try{window.DEEN_COMPANIONS?.closeSoon?.()}catch(_){}
  try{window.DEEN_ADMIN?.render?.()}catch(_){}
  note(v?'Hayvan Odası açık: sadece sen gerçek odaya girersin.':'Hayvan Odası herkes gibi Yakında ekranını gösterir.');
 }
 // New units (U16+) await expert review: they show only on this device while this switch is on (assets/learn/units-plus.js).
 const UKEY='deen_admin_units_plus',unitsOn=()=>flag(UKEY);
 function setUnits(v){
  try{v?localStorage.setItem(UKEY,'1'):localStorage.removeItem(UKEY)}catch(_){}
  note(v?'Yeni üniteler açılıyor: sayfa yenileniyor…':'Yeni üniteler gizleniyor: sayfa yenileniyor…');
  setTimeout(()=>{try{location.reload()}catch(_){}},400);
 }
 function setWardrobe(v){
  try{v?localStorage.setItem(WKEY,'1'):localStorage.removeItem(WKEY)}catch(_){}
  try{window.DEEN_ADMIN?.render?.()}catch(_){}
  note(v?'Tüm gardırop açık: hayvanlar, arka planlar, çerçeveler, rozetler ve kıyafetler.':'Gardırop kilitleri normale döndü.');
 }

 function refresh(){
  try{window.DEEN_QURAN_PATHS?.refresh?.()}catch(_){}
  try{window.DEEN_QURAN_PATH?.remount?.()}catch(_){}
  try{renderPaths?.()}catch(_){}
  try{updateUI?.()}catch(_){}
 }
 // The Learn path's own preview switch and unlimited energy, set the way the panel sets them.
 function legacy(v){
  try{previewMode=!!v}catch(_){}
  try{
   if(v){
    try{if(localStorage.getItem(PREM)==null)localStorage.setItem(PREM,state.premium?'1':'0')}catch(_){}
    state.premium=true;state.energy=30;state.lastEnergyAt=Date.now();
   }else{
    let was='0';try{was=localStorage.getItem(PREM)||'0';localStorage.removeItem(PREM)}catch(_){}
    state.premium=was==='1'||!!window.DEEN_PREMIUM_ENTITLEMENT?.active;
   }
   saveState?.();
  }catch(_){}
 }
 function set(v){
  try{v?localStorage.setItem(KEY,'1'):localStorage.removeItem(KEY)}catch(_){}
  legacy(v);refresh();
  try{window.DEEN_ADMIN?.render?.()}catch(_){}
  note(v?'Test modu açık: tüm bölümlerin kilidi kalktı.':'Test modu kapalı: normal kilitler geri geldi.');
 }
 function note(text){
  const el=document.getElementById('deenAdminMessage');
  if(el){el.textContent=text;el.classList.add('show');clearTimeout(note.t);note.t=setTimeout(()=>el.classList.remove('show'),2600)}
 }

 const GO=[
  ['learn','ÖĞREN'],['review','TEKRAR'],['quran',"KUR’AN ANA SAYFA"],
  ['arabic','ARAPÇA YOLU'],['surah','SURE YOLU'],['arena','SORU ARENASI'],
  ['sreview','SURE TEKRARI'],['progress','İLERLEME'],['profile','PROFİL']
 ];
 const later=(fn,ms)=>setTimeout(()=>{try{fn()}catch(e){console.warn('admin test go',e)}},ms);
 function go(where){
  try{window.DEEN_ADMIN?.close?.()}catch(_){}
  const nav=id=>{try{navigate(id)}catch(_){}};
  if(where==='learn')nav('learnScreen');
  else if(where==='review')nav('reviewScreen');
  else if(where==='profile')nav('profileScreen');
  else if(where==='quran'){nav('leagueScreen');later(()=>window.DEEN_QURAN_PATHS?.home?.(),500)}
  else if(where==='arabic'){nav('leagueScreen');later(()=>window.DEEN_QURAN_PATHS?.enterArabic?.(),600)}
  else if(where==='surah'){nav('leagueScreen');later(()=>window.DEEN_QURAN_PATHS?.openSurahs?.(),600)}
  else if(where==='arena'){nav('leagueScreen');later(()=>window.DEEN_QURAN_PATH?.arena?.(),500)}
  else if(where==='sreview'){nav('leagueScreen');later(()=>window.DEEN_QURAN_PATH?.review?.(),500)}
  else if(where==='progress'){nav('leagueScreen');later(()=>window.DEEN_QURAN_PATH?.progress?.(),500)}
 }

 const PKEY='deen_admin_perf',perfOn=()=>flag(PKEY);
 function setPerf(v){try{v?localStorage.setItem(PKEY,'1'):localStorage.removeItem(PKEY)}catch(_){}note(v?'Performans göstergesi açılıyor; uygulama yeniden yükleniyor.':'Performans göstergesi kapandı.');setTimeout(()=>location.reload(),700)}
 const premOff=()=>!!window.DEEN_SUBSCRIBE?.forcedOff?.();
 function setPremOff(v){try{window.DEEN_SUBSCRIBE?.setForcedOff?.(v)}catch(_){}try{window.DEEN_ADMIN?.render?.()}catch(_){}inject();note(v?'Premium bu cihazda kapalı (test). Ücretsiz deneyimi görebilirsin.':'Premium App Store’daki duruma döndü.')}
 function build(){
  const isOn=on(),sec=document.createElement('section');
  sec.id='deenAdminTestMode';sec.className='deen-admin-section';sec.dataset.on=String(isOn)+(unitsOn()?'u':'')+(premOff()?'p':'')+(perfOn()?'f':'');
  sec.innerHTML='<h3>TEST MODU · TÜM BÖLÜMLER</h3>'+
   '<div class="deen-admin-grid"><button class="deen-admin-btn '+(isOn?'gold':'primary')+'" data-adm2="toggle" style="grid-column:1/-1">'+
   (isOn?'TEST MODU AÇIK · KİLİTLERİ NORMALLEŞTİR':'TÜM BÖLÜMLERİ AÇ · TEST MODU')+'</button>'+
   '<button class="deen-admin-btn '+(unitsOn()?'gold':'primary')+'" data-adm2="units" style="grid-column:1/-1">'+
   (unitsOn()?'YENİ ÜNİTELER (U16+): AÇIK · SADECE SEN':'YENİ ÜNİTELER (U16+): GİZLİ · UZMAN ONAYI BEKLİYOR')+'</button>'+
   '<button class="deen-admin-btn '+(premOff()?'gold':'primary')+'" data-adm2="premoff">'+(premOff()?'PREMIUM KAPALI (TEST) · GERİ AÇ':'PREMIUM’DAN HEMEN ÇIK (TEST)')+'</button>'+
   '<button class="deen-admin-btn" data-adm2="manage">APPLE ABONELİK AYARLARI</button>'+
   '<button class="deen-admin-btn '+(perfOn()?'gold':'primary')+'" data-adm2="perf" style="grid-column:1/-1">'+(perfOn()?'PERFORMANS GÖSTERGESİ AÇIK · KAPAT':'PERFORMANS GÖSTERGESİ (YAVAŞLIK ÖLÇ)')+'</button>'+
   '<button class="deen-admin-btn primary" data-adm2="tour" style="grid-column:1/-1">İLK GİRİŞ REHBERİNİ GÖSTER</button>'+
   '<button class="deen-admin-btn" data-adm2="music" style="grid-column:1/-1">MÜZİK DURUMU (BAŞLAT)</button></div>'+
   '<p class="deen-admin-note">“Premium’dan hemen çık” yalnızca bu cihazda Premium’u kapatır; ücretsiz deneyimi ve ödeme ekranını hemen görürsün. Apple aboneliğin iptal olmaz; iptal için “Apple abonelik ayarları”nı kullan. Tekrar basınca Premium App Store’daki duruma döner.</p>'+
   '<p class="deen-admin-note">Açıkken Öğren, Arapça yolu (harfler, harekeler, okuma, kelimeler, anlam…), okuma işaretleri, harf biçimleri, ünite tekrarları ve Sure Yolu’nun tüm kilitleri kalkar ve enerji sınırsız olur. Hiçbir ders tamamlanmış sayılmaz, ilerlemen silinmez; kapatınca kilitler geri gelir.</p>'+
   '<h4 style="margin:12px 0 6px;font-size:11px;letter-spacing:.12em;opacity:.7">BÖLÜME GİT</h4>'+
   '<div class="deen-admin-grid">'+GO.map(([k,l])=>'<button class="deen-admin-btn" data-adm2="go" data-arg="'+k+'">'+l+'</button>').join('')+'</div>';
  return sec;
 }
 function buildWardrobe(){
  const w=wardrobeOn(),sp=sparklesOn(),ro=roomOn(),sec=document.createElement('section');
  sec.id='deenAdminWardrobe';sec.className='deen-admin-section';sec.dataset.on=(w?'1':'0')+(sp?'1':'0')+(ro?'1':'0')+seasonNow();
  sec.innerHTML='<h3>GARDIROP · PIRILTI</h3><div class="deen-admin-grid">'+
   '<button class="deen-admin-btn '+(sp?'gold':'primary')+'" data-adm2="sparkles">'+(sp?'SINIRSIZ PIRILTI AÇIK':'SINIRSIZ PIRILTI')+'</button>'+
   '<button class="deen-admin-btn '+(w?'gold':'primary')+'" data-adm2="wardrobe">'+(w?'TÜM GARDIROP AÇIK':'TÜM GARDIROBU AÇ')+'</button>'+
   '<button class="deen-admin-btn '+(ro?'gold':'primary')+'" data-adm2="room" style="grid-column:1/-1">'+(ro?'HAYVAN ODASI: AÇIK (SADECE SEN)':'HAYVAN ODASI: YAKINDA (HERKES GİBİ)')+'</button>'+
   '<button class="deen-admin-btn '+(seasonNow()?'gold':'primary')+'" data-adm2="season" style="grid-column:1/-1">'+(seasonNow()==='ramadan'?'ÖZEL GÜN: RAMAZAN (DENEME)':seasonNow()==='eid'?'ÖZEL GÜN: BAYRAM (DENEME)':'ÖZEL GÜN TEMASI: GERÇEK TAKVİM')+'</button></div>'+
   '<p class="deen-admin-note">Sınırsız Pırıltı bakiyeyi 999.999’da tutar; kapatınca gerçek bakiyen geri gelir (bu sırada satın aldıkların kalır). Tüm gardırop açıkken bütün hayvanlar, arka planlar, çerçeveler, rozetler ve kıyafetler ücretsiz denenebilir; hiçbiri satın alınmış sayılmaz, kapatınca kilitler geri gelir.</p>';
  return sec;
 }
 function inject(){
  const body=document.getElementById('deenAdminBody');if(!body)return;
  const old=document.getElementById('deenAdminTestMode');
  if(old&&old.dataset.on===String(on())+(unitsOn()?'u':'')+(premOff()?'p':'')+(perfOn()?'f':'')){injectWardrobe();return}
  old?.remove();
  const sec=build(),status=body.querySelector('.deen-admin-status');
  if(status&&status.nextSibling)body.insertBefore(sec,status.nextSibling);else body.append(sec);
  injectWardrobe();
 }
 function injectWardrobe(){
  const body=document.getElementById('deenAdminBody');if(!body)return;
  const key=(wardrobeOn()?'1':'0')+(sparklesOn()?'1':'0')+(roomOn()?'1':'0')+seasonNow(),old=document.getElementById('deenAdminWardrobe');
  if(old&&old.dataset.on===key)return;
  old?.remove();
  const test=document.getElementById('deenAdminTestMode'),sec=buildWardrobe();
  if(test&&test.nextSibling)body.insertBefore(sec,test.nextSibling);else body.append(sec);
 }
 document.addEventListener('click',e=>{
  const b=e.target.closest?.('[data-adm2]');if(!b)return;
  e.preventDefault();e.stopPropagation();
  if(b.dataset.adm2==='toggle')set(!on());
  else if(b.dataset.adm2==='go')go(b.dataset.arg);
  else if(b.dataset.adm2==='sparkles')setSparkles(!sparklesOn());
  else if(b.dataset.adm2==='wardrobe')setWardrobe(!wardrobeOn());
  else if(b.dataset.adm2==='room')setRoom(!roomOn());
  else if(b.dataset.adm2==='season')cycleSeason();
  else if(b.dataset.adm2==='units')setUnits(!unitsOn());
  else if(b.dataset.adm2==='premoff')setPremOff(!premOff());
  else if(b.dataset.adm2==='perf')setPerf(!perfOn());
  else if(b.dataset.adm2==='music'){try{window.DEEN_MUSIC&&window.DEEN_MUSIC.start()}catch(_){}setTimeout(()=>{let m={};try{m=window.DEEN_MUSIC?window.DEEN_MUSIC.state():{}}catch(_){}const msg='Müzik · açık:'+(m.wanted?'evet':'hayır')+' · yüklendi:'+(m.loaded?'evet':'hayır')+' · çalıyor:'+(m.playing?'evet':'hayır')+' · ses motoru:'+(m.ctx||'-')+' · seviye:'+(m.gain??'-')+' · yol:'+(m.mode||'-')+(m.shared?' (ortak)':'')+(m.err?' · hata:'+m.err:'');alert(msg)},2000)}else if(b.dataset.adm2==='tour'){document.querySelectorAll('dialog[open]').forEach(d=>{try{d.close()}catch(_){}});try{closeSheet()}catch(_){}go('learn');setTimeout(()=>window.DEEN_TOUR&&window.DEEN_TOUR.start(),400)}
  else if(b.dataset.adm2==='manage'){try{window.DEEN_SUBSCRIBE?.manage?.()}catch(_){}}
 },true);
 // The panel draws itself again after most actions; put the section back each time.
 if(typeof MutationObserver!=='undefined')new MutationObserver(()=>{if(document.getElementById('deenAdminBody'))setTimeout(inject,0)}).observe(document.body,{childList:true,subtree:true});
 // A reload keeps the mode: lift the Learn path's locks again after each run of the production guard (100 ... 6500 ms).
 // Re-apply only if something turned the mode's effects off; re-applying unchanged values re-rendered the whole home
 // screen each time (premium/energy flickered between ∞ and 30 after login).
 const drifted=()=>{try{return !state.premium||!previewMode}catch(_){return false}};
 if(on())[1800,3800,5300,6800,8000].forEach(ms=>setTimeout(()=>{if(on()&&drifted()){legacy(true);refresh()}},ms));
 // Keep the unlimited balance topped up (spending in the store or wardrobe lowers it).
 if(typeof setInterval!=='undefined')setInterval(topUp,1200);
 window.DEEN_ADMIN_TEST=Object.freeze({on,set,go,inject,wardrobeOn,sparklesOn,roomOn,setWardrobe,setSparkles,setRoom,unitsOn,setUnits});
})();

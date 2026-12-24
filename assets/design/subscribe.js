/* Ilnura Premium: real subscriptions through Apple (StoreKit 2, the DeenStore native plugin).
   - Two plans in one subscription group: yearly (7-day free trial) and monthly. Prices are the App Store's, shown in the
     learner's own currency (TRY, EUR, GBP, USD, SAR, ...); the yearly card also shows its price per month.
   - A parental gate (a small sum) comes before every purchase, as Apple asks of apps used by children.
   - The paywall carries what Apple requires: price and period, trial and renewal terms, how to cancel, Terms of Use and
     Privacy Policy links, and Restore purchases.
   - Premium (state.premium) follows the App Store entitlement: checked at start, after a purchase or restore, and when
     StoreKit reports a renewal or refund. The last answer is kept for offline use until its expiry date.
   - The old previews (premiumPanel, DEEN_PREMIUM_OFFER) open this paywall in the app. Outside the iPhone app the paywall
     says Premium is bought in the app. */
(()=>{
 'use strict';
 if(window.DEEN_SUBSCRIBE)return;
 const IDS={yearly:'com.ilgazfindik.ilnura.premium.yearly',monthly:'com.ilgazfindik.ilnura.premium.monthly'};
 const CACHE='deen_premium_entitlement_v1';
 const TERMS='https://ilgazfindik.github.io/DEEN-App/legal/terms.html',PRIVACY='https://ilgazfindik.github.io/DEEN-App/legal/privacy.html',EULA='https://www.apple.com/legal/internet-services/itunes/dev/stdeula/';
 const LANGS=['tr','en','de','fr','ar'];
 const lang=()=>{let l='tr';try{l=window.DEEN_APP_LOCALE?.get?.()||localStorage.getItem('deen_app_language_v1')||'tr'}catch(_){}return LANGS.includes(l)?l:'tr'};
 const T={
  tr:{member:'Premium üye',card:{head:'Öğrenmenin en rahat hâli.',sum:'Dinî dersler herkese açık; Premium konfor katar.',perks:'Sınırsız enerji · Haftalık seri kurtarma · Ilnura’ya destek',main:'Premium’u keşfet',trial:'7 gün ücretsiz dene',on:'Premium etkin',onMain:'Aboneliğim'},crown:'Premium',brand:'ILNURA PREMIUM',title:'Öğrenmenin en rahat hâli',perks:['Sınırsız enerji: dersler hiç durmaz','Kopan serini haftada bir ücretsiz kurtar','Ilnura’nın gelişmesine ve daha çok kişiye ulaşmasına destek'],
   yearly:'Yıllık',monthly:'Aylık',best:'EN AVANTAJLI',save:p=>'%'+p+' tasarruf',perMonth:p=>p+' / ay',trial:'7 gün ücretsiz',then:(p,per)=>'sonra '+p+' / '+per,year:'yıl',month:'ay',
   cta:'7 gün ücretsiz başla',ctaPlain:'Premium’a geç',restore:'Satın alımları geri yükle',terms:'Kullanım Şartları',privacy:'Gizlilik',later:'Şimdi değil',
   fine:'Ödeme, satın almayı onayladığında Apple hesabından alınır. Abonelik, dönem bitmeden en az 24 saat önce iptal edilmezse aynı fiyattan otomatik yenilenir. Ücretsiz deneme bitmeden iptal edersen ücret alınmaz. Aboneliğini iPhone Ayarları › Apple hesabın › Abonelikler’den yönetebilir ve iptal edebilirsin.',
   gateT:'Ebeveyn onayı',gateQ:(a,b)=>a+' + '+b+' kaç eder?',gateOk:'Devam',gateWrong:'Yanlış cevap. Lütfen bir yetişkinden yardım iste.',
   loading:'Fiyatlar yükleniyor…',noProducts:'Abonelikler şu an yüklenemedi. Biraz sonra tekrar dene.',active:'Premium etkin',activeUntil:d=>d+' tarihine kadar',inTrial:'Ücretsiz deneme sürüyor',manage:'Aboneliği yönet',
   done:'Premium etkin! Hayırlı olsun 🎉',pending:'Satın alma onay bekliyor.',restored:'Premium geri yüklendi.',nothing:'Geri yüklenecek bir abonelik bulunamadı.',err:'Bir sorun oluştu. Lütfen tekrar dene.',web:'Premium, iPhone uygulamasındaki App Store aboneliği ile alınır.',close:'Kapat'},
  en:{member:'Premium member',card:{head:'Learning at its most comfortable.',sum:'Religious lessons are open to all; Premium adds comfort.',perks:'Unlimited energy · Weekly streak repair · Support Ilnura',main:'Explore Premium',trial:'Try 7 days free',on:'Premium active',onMain:'My subscription'},crown:'Premium',brand:'ILNURA PREMIUM',title:'Learning at its most comfortable',perks:['Unlimited energy: lessons never stop','Repair a broken streak for free once a week','Support Ilnura as it grows and reaches more learners'],
   yearly:'Yearly',monthly:'Monthly',best:'BEST VALUE',save:p=>'Save '+p+'%',perMonth:p=>p+' / month',trial:'7 days free',then:(p,per)=>'then '+p+' / '+per,year:'year',month:'month',
   cta:'Start 7 days free',ctaPlain:'Get Premium',restore:'Restore purchases',terms:'Terms of Use',privacy:'Privacy',later:'Not now',
   fine:'Payment is charged to your Apple Account when you confirm the purchase. The subscription renews automatically at the same price unless cancelled at least 24 hours before the end of the period. Cancel before the free trial ends and you will not be charged. Manage or cancel in iPhone Settings › your Apple Account › Subscriptions.',
   gateT:'Ask a parent',gateQ:(a,b)=>'What is '+a+' + '+b+'?',gateOk:'Continue',gateWrong:'Wrong answer. Please ask an adult for help.',
   loading:'Loading prices…',noProducts:'Subscriptions could not be loaded right now. Please try again later.',active:'Premium is active',activeUntil:d=>'until '+d,inTrial:'Free trial in progress',manage:'Manage subscription',
   done:'Premium is active! 🎉',pending:'The purchase is waiting for approval.',restored:'Premium restored.',nothing:'No subscription to restore was found.',err:'Something went wrong. Please try again.',web:'Premium is bought with an App Store subscription in the iPhone app.',close:'Close'},
  de:{member:'Premium-Mitglied',card:{head:'Lernen in seiner bequemsten Form.',sum:'Religiöse Lektionen sind für alle offen; Premium bringt Komfort.',perks:'Unbegrenzte Energie · Wöchentliche Serien-Rettung · Ilnura unterstützen',main:'Premium entdecken',trial:'7 Tage gratis testen',on:'Premium aktiv',onMain:'Mein Abo'},crown:'Premium',brand:'ILNURA PREMIUM',title:'Lernen in seiner bequemsten Form',perks:['Unbegrenzte Energie: Lektionen ohne Pause','Einmal pro Woche eine verlorene Serie gratis retten','Unterstütze Ilnura dabei, mehr Lernende zu erreichen'],
   yearly:'Jährlich',monthly:'Monatlich',best:'BESTER PREIS',save:p=>p+' % sparen',perMonth:p=>p+' / Monat',trial:'7 Tage gratis',then:(p,per)=>'danach '+p+' / '+per,year:'Jahr',month:'Monat',
   cta:'7 Tage gratis starten',ctaPlain:'Premium holen',restore:'Käufe wiederherstellen',terms:'Nutzungsbedingungen',privacy:'Datenschutz',later:'Nicht jetzt',
   fine:'Die Zahlung wird bei Bestätigung des Kaufs deinem Apple Account belastet. Das Abo verlängert sich automatisch zum selben Preis, wenn es nicht mindestens 24 Stunden vor Ende des Zeitraums gekündigt wird. Kündigst du vor Ende der Testphase, wird nichts berechnet. Verwalten oder kündigen in den iPhone-Einstellungen › dein Apple Account › Abonnements.',
   gateT:'Frag deine Eltern',gateQ:(a,b)=>'Was ist '+a+' + '+b+'?',gateOk:'Weiter',gateWrong:'Falsche Antwort. Bitte frag einen Erwachsenen.',
   loading:'Preise werden geladen…',noProducts:'Abos konnten gerade nicht geladen werden. Bitte später erneut versuchen.',active:'Premium ist aktiv',activeUntil:d=>'bis '+d,inTrial:'Gratis-Testphase läuft',manage:'Abo verwalten',
   done:'Premium ist aktiv! 🎉',pending:'Der Kauf wartet auf Freigabe.',restored:'Premium wiederhergestellt.',nothing:'Kein Abo zum Wiederherstellen gefunden.',err:'Etwas ist schiefgelaufen. Bitte erneut versuchen.',web:'Premium gibt es als App-Store-Abo in der iPhone-App.',close:'Schließen'},
  fr:{member:'Membre Premium',card:{head:'Apprendre en toute sérénité.',sum:'Les leçons religieuses sont ouvertes à tous ; Premium ajoute du confort.',perks:'Énergie illimitée · Série réparée chaque semaine · Soutenir Ilnura',main:'Découvrir Premium',trial:'Essayer 7 jours gratuits',on:'Premium actif',onMain:'Mon abonnement'},crown:'Premium',brand:'ILNURA PREMIUM',title:'Apprendre en toute sérénité',perks:['Énergie illimitée : les leçons ne s’arrêtent jamais','Répare gratuitement une série perdue une fois par semaine','Soutiens Ilnura pour qu’il aide plus de personnes'],
   yearly:'Annuel',monthly:'Mensuel',best:'MEILLEURE OFFRE',save:p=>'−'+p+' %',perMonth:p=>p+' / mois',trial:'7 jours gratuits',then:(p,per)=>'puis '+p+' / '+per,year:'an',month:'mois',
   cta:'Essayer 7 jours gratuits',ctaPlain:'Passer à Premium',restore:'Restaurer les achats',terms:'Conditions d’utilisation',privacy:'Confidentialité',later:'Pas maintenant',
   fine:'Le paiement est débité de ton compte Apple à la confirmation de l’achat. L’abonnement se renouvelle automatiquement au même prix sauf s’il est annulé au moins 24 heures avant la fin de la période. Si tu annules avant la fin de l’essai gratuit, rien n’est facturé. Gère ou annule dans Réglages de l’iPhone › ton compte Apple › Abonnements.',
   gateT:'Demande à un parent',gateQ:(a,b)=>'Combien font '+a+' + '+b+' ?',gateOk:'Continuer',gateWrong:'Mauvaise réponse. Demande de l’aide à un adulte.',
   loading:'Chargement des prix…',noProducts:'Impossible de charger les abonnements pour le moment. Réessaie plus tard.',active:'Premium est actif',activeUntil:d=>'jusqu’au '+d,inTrial:'Essai gratuit en cours',manage:'Gérer l’abonnement',
   done:'Premium est actif ! 🎉',pending:'L’achat attend une validation.',restored:'Premium restauré.',nothing:'Aucun abonnement à restaurer.',err:'Un problème est survenu. Réessaie.',web:'Premium s’obtient avec un abonnement App Store dans l’app iPhone.',close:'Fermer'},
  ar:{member:'عضو بريميوم',card:{head:'التعلّم بأريح طريقة.',sum:'الدروس الدينية متاحة للجميع؛ Premium يضيف الراحة.',perks:'طاقة غير محدودة · إصلاح السلسلة أسبوعيًا · دعم Ilnura',main:'اكتشف Premium',trial:'جرّب ٧ أيام مجانًا',on:'Premium مفعّل',onMain:'اشتراكي'},crown:'Premium',brand:'ILNURA PREMIUM',title:'التعلّم بأريح طريقة',perks:['طاقة غير محدودة: الدروس لا تتوقف','أصلح سلسلتك المنقطعة مجانًا مرة كل أسبوع','ادعم Ilnura ليصل إلى مزيد من المتعلمين'],
   yearly:'سنوي',monthly:'شهري',best:'الأفضل قيمة',save:p=>'وفّر '+p+'٪',perMonth:p=>p+' / شهر',trial:'٧ أيام مجانًا',then:(p,per)=>'ثم '+p+' / '+per,year:'سنة',month:'شهر',
   cta:'ابدأ ٧ أيام مجانًا',ctaPlain:'احصل على Premium',restore:'استعادة المشتريات',terms:'شروط الاستخدام',privacy:'الخصوصية',later:'ليس الآن',
   fine:'يُخصم المبلغ من حساب Apple عند تأكيد الشراء. يتجدد الاشتراك تلقائيًا بالسعر نفسه ما لم يُلغَ قبل ٢٤ ساعة على الأقل من نهاية الفترة. إذا ألغيت قبل انتهاء التجربة المجانية فلن يُخصم شيء. يمكنك الإدارة أو الإلغاء من إعدادات iPhone › حساب Apple › الاشتراكات.',
   gateT:'اطلب من أحد الوالدين',gateQ:(a,b)=>'كم يساوي '+a+' + '+b+'؟',gateOk:'متابعة',gateWrong:'إجابة خاطئة. اطلب المساعدة من شخص بالغ.',
   loading:'جارٍ تحميل الأسعار…',noProducts:'تعذّر تحميل الاشتراكات الآن. حاول لاحقًا.',active:'Premium مفعّل',activeUntil:d=>'حتى '+d,inTrial:'التجربة المجانية جارية',manage:'إدارة الاشتراك',
   done:'تم تفعيل Premium! 🎉',pending:'الشراء بانتظار الموافقة.',restored:'تمت استعادة Premium.',nothing:'لم يُعثر على اشتراك للاستعادة.',err:'حدث خطأ. حاول مرة أخرى.',web:'يُشترى Premium باشتراك App Store في تطبيق iPhone.',close:'إغلاق'}
 };
 const L=()=>T[lang()];
 const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const app=()=>{try{return typeof state==='object'&&state?state:null}catch(_){return null}};
 const native=()=>{try{const C=window.Capacitor;return !!(C&&C.isNativePlatform&&C.isNativePlatform())}catch(_){return false}};
 const store=()=>{try{return native()&&window.DEEN_NATIVE_PLUGIN?window.DEEN_NATIVE_PLUGIN('DeenStore'):null}catch(_){return null}};
 // ---- Sales switch ----
 // SALES=false: Premium cannot be bought yet. The paywall becomes a "coming soon" sheet (what Premium will bring, no price,
 // no purchase button) with a "Tell me when it opens" button, the first sign-up offer is not shown, and the first
 // FREE_PER_DAY lessons of each day cost no energy. People who already have Premium keep it. Flip SALES to true to sell;
 // on a test device the admin preview (localStorage deen_sales_preview = '1') shows the real paywall.
 const SALES=false,FREE_PER_DAY=3,FREEKEY='deen_free_lessons_v1',NOTIFYKEY='deen_premium_notify_v1';
 const salesOn=()=>{if(SALES)return true;try{return localStorage.getItem('deen_sales_preview')==='1'}catch(_){return false}};
 // While nothing is sold, Premium is not mentioned anywhere (the App Store does not accept unfinished features): the class
 // deen-no-premium hides every entry point (subscribe.css), and open() does nothing. A learner who has Premium keeps seeing it.
 const shown=()=>salesOn()||cacheActive()||!!(app()&&app().premium);
 const markShown=()=>{try{document.documentElement.classList.toggle('deen-no-premium',!shown())}catch(_){}};
 const SOON={
  tr:{badge:'YAKINDA',title:'Premium çok yakında',note:'Premium henüz açılmadı. Açıldığında ilk sen haberdar ol. Bu arada her gün ilk 3 dersin enerji harcamaz.',notify:'Gelince haber ver',notified:'✓ Açılınca haber vereceğiz',thanks:'Teşekkürler! Premium açılınca haber vereceğiz.',ok:'Tamam',card:'Premium yakında',free:n=>'Bu ders enerji harcamadı · bugün '+n+' tane daha var',freeLast:'Bu ders de enerji harcamadı'},
  en:{badge:'COMING SOON',title:'Premium is coming soon',note:'Premium is not open yet. Be the first to know when it opens. Until then, your first 3 lessons each day cost no energy.',notify:'Tell me when it opens',notified:'✓ We will let you know',thanks:'Thank you! We will let you know when Premium opens.',ok:'OK',card:'Premium coming soon',free:n=>'No energy used · '+n+' more today',freeLast:'No energy used for this lesson either'},
  de:{badge:'BALD',title:'Premium kommt bald',note:'Premium ist noch nicht verfügbar. Erfahre als Erste·r, wenn es startet. Bis dahin kosten deine ersten 3 Lektionen am Tag keine Energie.',notify:'Benachrichtige mich',notified:'✓ Wir sagen dir Bescheid',thanks:'Danke! Wir sagen dir Bescheid, wenn Premium startet.',ok:'OK',card:'Premium kommt bald',free:n=>'Keine Energie verbraucht · heute noch '+n,freeLast:'Auch diese Lektion kostet keine Energie'},
  fr:{badge:'BIENTÔT',title:'Premium arrive bientôt',note:'Premium n’est pas encore ouvert. Sois le premier informé de son lancement. En attendant, tes 3 premières leçons de chaque jour ne coûtent pas d’énergie.',notify:'Préviens-moi',notified:'✓ Nous te préviendrons',thanks:'Merci ! Nous te préviendrons à l’ouverture de Premium.',ok:'OK',card:'Premium bientôt',free:n=>'Aucune énergie utilisée · encore '+n+' aujourd’hui',freeLast:'Cette leçon non plus n’utilise pas d’énergie'},
  ar:{badge:'قريبًا',title:'بريميوم قادم قريبًا',note:'لم يُفتح بريميوم بعد. كن أول من يعرف عند إطلاقه. وحتى ذلك الحين، أول 3 دروس كل يوم لا تستهلك طاقة.',notify:'أخبرني عند الإطلاق',notified:'✓ سنخبرك عند الإطلاق',thanks:'شكرًا! سنخبرك عند إطلاق بريميوم.',ok:'حسنًا',card:'بريميوم قريبًا',free:n=>'لم تُستهلك طاقة · بقي '+n+' اليوم',freeLast:'هذا الدرس أيضًا لا يستهلك طاقة'}
 };
 const S=()=>SOON[lang()]||SOON.tr;
 const notified=()=>{try{return !!localStorage.getItem(NOTIFYKEY)}catch(_){return false}};
 async function askNotify(){
  if(notified())return;try{localStorage.setItem(NOTIFYKEY,String(Date.now()))}catch(_){}
  try{const g=window.DEEN_AUTH_GATE;if(g&&g.configured&&g.configured()){const c=await g.sdk();await c.from('premium_interest').insert({lang:lang(),app_build:String(window.DEEN_BUILD||'').slice(0,40)||null})}}catch(_){}
 }
 // Free lessons: counted per local day.
 const today=()=>{const d=new Date();return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate()};
 const freeUsed=()=>{try{const v=JSON.parse(localStorage.getItem(FREEKEY)||'null');return v&&v.day===today()?Number(v.n)||0:0}catch(_){return 0}};
 const freeLeft=()=>salesOn()?0:Math.max(0,FREE_PER_DAY-freeUsed());
 // Lessons start in two ways: startStage (a single stage) and startMacroStage (the path and the home button). One may call
 // the other, so only the outer call counts the lesson.
 let freeDepth=0;
 function wrapStart(){wrapOne('startStage');wrapOne('startMacroStage')}
 function wrapOne(name){
  const orig=window[name];if(typeof orig!=='function'||orig.__deenFree)return;
  const w=function(id,...rest){
   const st=app();if(!st||st.premium||freeDepth>0||freeLeft()<=0)return orig.call(this,id,...rest);
   try{refillEnergy()}catch(_){}
   const e0=st.energy,t0=st.lastEnergyAt;let before=null;try{before=session}catch(_){}
   st.energy=30;let started=false;freeDepth++;
   try{return orig.call(this,id,...rest)}
   finally{
    freeDepth--;let now=null;try{now=session}catch(_){}
    started=!!now&&now!==before&&st.energy<30;
    st.energy=e0;st.lastEnergyAt=t0;
    if(started){const n=freeUsed()+1;try{localStorage.setItem(FREEKEY,JSON.stringify({day:today(),n}))}catch(_){}
     try{saveState()}catch(_){}try{updateUI()}catch(_){}
     // Not in the very first lesson: nobody has met energy yet.
     let first=false;try{first=!(st.history||[]).length&&!(Number(st.marketMeta?.lessonsDone)||0)}catch(_){}
     const left=FREE_PER_DAY-n;if(!first)setTimeout(()=>toastMsg(left>0?S().free(left):S().freeLast),400)}
    else{try{saveState()}catch(_){}}
   }
  };
  try{for(const k of Object.keys(orig))if(!(k in w))w[k]=orig[k]}catch(_){}
  w.__deenFree=true;w.__deenFreeOriginal=orig;window[name]=w;
 }
 const toastMsg=m=>{try{const t=document.getElementById('v5Toast');if(t&&t.parentElement!==document.body){document.body.appendChild(t);t.style.position='fixed'}toast(m)}catch(_){}};

 // ---- Entitlement ----
 const readCache=()=>{try{const c=JSON.parse(localStorage.getItem(CACHE)||'null');return c&&typeof c==='object'?c:null}catch(_){return null}};
 const writeCache=e=>{try{localStorage.setItem(CACHE,JSON.stringify({active:!!e.active,productId:e.productId||null,expires:Number(e.expires)||null,inTrial:!!e.inTrial,willRenew:e.willRenew!==false,checkedAt:Date.now()}))}catch(_){}};
 // Admin test switch (TestFlight / dev mode only): Premium is treated as off on this device, whatever the App Store says,
 // so the free experience and the paywall can be tried at once. The Apple subscription itself is not touched.
 const OFF='deen_admin_premium_off';
 // Buying or restoring Premium ends that test on its own: the tester plainly wants Premium again.
 const clearForcedOff=()=>{try{localStorage.removeItem(OFF)}catch(_){}};
 const forcedOff=()=>{try{return !!window.__DEEN_DEV_MODE__&&localStorage.getItem(OFF)==='1'}catch(_){return false}};
 // The cached answer is only a stand-in until the App Store answers again: one without an end date counts for 3 days
 // after it was checked (a hand-made {active:true} never counts), one with an end date until then.
 const cacheActive=()=>{if(forcedOff())return false;const c=readCache();if(!c||c.active!==true)return false;const now=Date.now(),at=Number(c.checkedAt)||0;
  if(Number(c.expires)>0)return c.expires>now;return at>0&&at<=now+60000&&now-at<3*864e5};
 const entitlement={source:'app-store',get active(){return native()&&cacheActive()},get info(){return readCache()}};
 // In the iPhone app the App Store decides; on the web the developer preview keeps its own local trial object.
 if(native()||!window.DEEN_PREMIUM_ENTITLEMENT)window.DEEN_PREMIUM_ENTITLEMENT=entitlement;
 function applyPremium(){
  const s=app();if(!s||!native())return;
  const on=cacheActive();
  // Lasting marks of Premium (profile name, badge, avatar crown) follow one class on the page.
  try{const d=document.documentElement;d.classList.toggle('deen-premium',on);d.style.setProperty('--sub-prem-label',JSON.stringify(L().member||'Premium'))}catch(_){}
  if(!!s.premium!==on){s.premium=on;try{saveState()}catch(_){}try{updateUI()}catch(_){}}
 }
 function takeEntitlement(e){if(!e)return;writeCache(e);applyPremium();if(sheet)paint();try{entries()}catch(_){}}
 async function refresh(){const p=store();if(!p)return null;try{const e=await p.entitlement();takeEntitlement(e);return e}catch(_){return null}}

 // ---- Products ----
 let products=null,loading=null;
 async function loadProducts(){
  const p=store();if(!p)return null;if(products)return products;
  if(!loading)loading=Promise.race([p.products({ids:[IDS.yearly,IDS.monthly]}),new Promise((_,rej)=>setTimeout(()=>rej(new Error('timeout')),12000))]).then(r=>{const m={};(r&&r.products||[]).forEach(x=>{m[x.id]=x});products=(m[IDS.yearly]||m[IDS.monthly])?m:null;if(products&&!products[IDS[plan]])plan=products[IDS.monthly]?'monthly':'yearly';return products}).catch(()=>null).finally(()=>{loading=null});
  return loading;
 }
 // A price written like the store writes it: the store's own text with the number replaced ("49,99 €" -> "4,17 €").
 function like(display,v){
  const m=String(display||'').match(/\d[\d.,\s\u00a0\u202f\u066b\u066c]*/);if(!m)return String(Math.round(v*100)/100);
  const num=m[0].trim(),dec=(num.match(/[.,\u066b](\d{1,2})$/)||[])[0];const sep=dec?dec[0]:'.';const digits=dec?dec.length-1:0;
  let out=v.toFixed(digits);if(sep!=='.')out=out.replace('.',sep);
  return display.replace(num,out);
 }

 // ---- Paywall ----
 let sheet=null,plan='yearly',busy=false;
 function paint(){
  if(!sheet)return;const t=L(),body=sheet.querySelector('.sub-body'),info=readCache(),on=native()&&cacheActive();
  sheet.dir=lang()==='ar'?'rtl':'ltr';
  if(!salesOn()&&!on){const z=S();sheet.classList.add('sub-soon');const lt=sheet.querySelector('.sub-later');if(lt)lt.textContent=z.ok;
   body.innerHTML='<div class="sub-hero"><span class="sub-brand">'+esc(t.brand)+'</span><span class="sub-soon-badge">'+esc(z.badge)+'</span><h2>'+esc(z.title)+'</h2></div><ul class="sub-perks">'+t.perks.map(x=>'<li><i aria-hidden="true">✦</i>'+esc(x)+'</li>').join('')+'</ul><p class="sub-note sub-soon-note">'+esc(z.note)+'</p>'+
    (notified()?'<p class="sub-soon-done">'+esc(z.notified)+'</p>':'<button type="button" class="sub-cta" data-sub="notify">🔔 '+esc(z.notify)+'</button>')+
    '<p class="sub-legal"><a href="'+TERMS+'" target="_blank" rel="noopener">'+esc(t.terms)+'</a> · <a href="'+PRIVACY+'" target="_blank" rel="noopener">'+esc(t.privacy)+'</a></p>';return}
  sheet.classList.remove('sub-soon');
  let h='<div class="sub-hero"><span class="sub-brand">'+esc(t.brand)+'</span><h2>'+esc(t.title)+'</h2></div><ul class="sub-perks">'+t.perks.map(x=>'<li><i aria-hidden="true">✦</i>'+esc(x)+'</li>').join('')+'</ul>';
  if(!native()){h+='<p class="sub-note">'+esc(t.web)+'</p>'}
  else if(on){
   let d='';try{d=info&&info.expires?new Date(info.expires).toLocaleDateString(lang()):''}catch(_){}
   h+='<div class="sub-active"><b>✓ '+esc(t.active)+'</b>'+(info&&info.inTrial?'<span>'+esc(t.inTrial)+'</span>':'')+(d?'<span>'+esc(t.activeUntil(d))+'</span>':'')+'</div><button type="button" class="sub-cta" data-sub="manage">'+esc(t.manage)+'</button>';
  }else if(!products){
   h+='<p class="sub-note" aria-live="polite">'+esc(loading?t.loading:t.noProducts)+'</p>';
  }else{
   const y=products[IDS.yearly],m=products[IDS.monthly];
   const save=y&&m&&m.price>0?Math.round((1-y.price/(m.price*12))*100):0;
   const trial=y&&y.trial&&y.eligibleForTrial;
   h+='<div class="sub-plans" role="radiogroup">';
   if(y)h+='<button type="button" role="radio" class="sub-plan'+(plan==='yearly'?' on':'')+'" aria-checked="'+(plan==='yearly')+'" data-sub="plan" data-id="yearly"><span class="sub-tag">'+esc(t.best)+'</span><b>'+esc(t.yearly)+'</b><strong>'+esc(y.displayPrice)+'<small> / '+esc(t.year)+'</small></strong><span class="sub-sub">'+esc(t.perMonth(like(y.displayPrice,Math.round(y.price/12*100)/100)))+(save>0?' · '+esc(t.save(save)):'')+'</span>'+(trial?'<em>'+esc(t.trial)+'</em>':'')+'</button>';
   if(m)h+='<button type="button" role="radio" class="sub-plan'+(plan==='monthly'?' on':'')+'" aria-checked="'+(plan==='monthly')+'" data-sub="plan" data-id="monthly"><b>'+esc(t.monthly)+'</b><strong>'+esc(m.displayPrice)+'<small> / '+esc(t.month)+'</small></strong></button>';
   h+='</div>';
   const sel=plan==='yearly'?y:m,isTrial=plan==='yearly'&&trial;
   h+='<button type="button" class="sub-cta" data-sub="buy"'+(busy?' disabled':'')+'>'+esc(isTrial?t.cta:t.ctaPlain)+'</button>';
   if(sel)h+='<p class="sub-price">'+esc(isTrial?t.trial+', '+t.then(sel.displayPrice,t.year):sel.displayPrice+' / '+(plan==='yearly'?t.year:t.month))+'</p>';
  }
  if(native())h+='<button type="button" class="sub-link" data-sub="restore">'+esc(t.restore)+'</button>';
  h+='<p class="sub-fine">'+esc(t.fine)+'</p><p class="sub-legal"><a href="'+EULA+'" target="_blank" rel="noopener">'+'Apple EULA</a> · <a href="'+TERMS+'" target="_blank" rel="noopener">'+esc(t.terms)+'</a> · <a href="'+PRIVACY+'" target="_blank" rel="noopener">'+esc(t.privacy)+'</a></p>';
  body.innerHTML=h;
 }
 function open(){
  if(sheet||!shown())return;const t=L();
  sheet=document.createElement('div');sheet.className='sub-sheet';sheet.setAttribute('role','dialog');sheet.setAttribute('aria-modal','true');sheet.setAttribute('aria-label',t.brand);
  sheet.innerHTML='<div class="sub-card"><button type="button" class="sub-x" data-sub="close" aria-label="'+esc(t.close)+'">×</button><div class="sub-body"></div><button type="button" class="sub-later" data-sub="close">'+esc(t.later)+'</button></div>';
  (document.getElementById('phone')||document.body).append(sheet);requestAnimationFrame(()=>sheet&&sheet.classList.add('in'));
  paint();
  if(native()){refresh();if(salesOn()&&!products){loadProducts().then(()=>paint());paint()}}
 }
 // The parent gate's number field brings up the iPhone keyboard, and the web view can stay scrolled after it goes
 // down: the page then sits too high and the tab bar is left out of place. Put the page back once the field is gone.
 function settle(){try{const a=document.activeElement;if(a&&/^(INPUT|TEXTAREA)$/.test(a.tagName))a.blur();if(window.scrollX||window.scrollY)window.scrollTo(0,0);const se=document.scrollingElement;if(se&&se.scrollTop)se.scrollTop=0}catch(_){}}
 function close(){if(!sheet)return;const s=sheet;sheet=null;s.classList.remove('in');settle();setTimeout(()=>{s.remove();settle()},250)}
 // A small sum a young child is unlikely to solve, asked before any purchase.
 function gate(){
  return new Promise(res=>{
   const t=L(),a=12+Math.floor(Math.random()*20),b=11+Math.floor(Math.random()*20);
   const g=document.createElement('div');g.className='sub-gate';g.setAttribute('role','dialog');g.setAttribute('aria-modal','true');g.dir=lang()==='ar'?'rtl':'ltr';
   g.innerHTML='<div class="sub-gate-card"><h3>'+esc(t.gateT)+'</h3><p>'+esc(t.gateQ(a,b))+'</p><input inputmode="numeric" pattern="[0-9]*" autocomplete="off" aria-label="'+esc(t.gateQ(a,b))+'"><p class="sub-gate-err" hidden>'+esc(t.gateWrong)+'</p><div><button type="button" class="sub-gate-no">'+esc(t.close)+'</button><button type="button" class="sub-gate-ok">'+esc(t.gateOk)+'</button></div></div>';
   (sheet||document.body).append(g);const inp=g.querySelector('input');setTimeout(()=>inp.focus(),60);
   const done=v=>{try{inp.blur()}catch(_){}g.remove();setTimeout(settle,60);res(v)};
   g.querySelector('.sub-gate-no').onclick=()=>done(false);
   g.querySelector('.sub-gate-ok').onclick=()=>{if(Number(inp.value)===a+b)done(true);else{g.querySelector('.sub-gate-err').hidden=false;inp.value=''}};
   inp.addEventListener('keydown',e=>{if(e.key==='Enter')g.querySelector('.sub-gate-ok').click()});
  });
 }
 async function buy(){
  const p=store(),t=L();if(!p||busy||!products)return;
  if(!products[IDS[plan]]){const alt=Object.keys(IDS).find(k=>products[IDS[k]]);if(!alt)return;plan=alt}
  const id=IDS[plan];
  if(!(await gate()))return;
  busy=true;paint();
  try{
   const r=await p.purchase({id});
   if(r&&r.status==='purchased'){
    // A store answer that still says "no Premium" right after a successful purchase is stale: the purchase counts.
    const e=r.entitlement&&r.entitlement.active===true?r.entitlement:{active:true,productId:id};
    clearForcedOff();takeEntitlement(e);close();setTimeout(welcome,320)}
   else if(r&&r.status==='pending')toastMsg(t.pending);
   else if(r&&r.status!=='cancelled'&&r.status!=='canceled')toastMsg(t.err);
  }catch(_){toastMsg(t.err)}
  finally{busy=false;paint()}
 }

 // ---- Welcome (once, right after a purchase) ----
 // A golden crown drops in with turning rays and gold sparks, the learner's companion puts on a crown, then what
 // Premium gives appears line by line. Tapping the button (or outside it after the show) closes it.
 const W={
  tr:{title:'Ilnura Premium’a hoş geldin',pet:'Artık enerjimiz sınırsız!',perks:['Sınırsız enerji','Tüm ders yolları açık','Özel kıyafetler'],go:'Başlayalım'},
  en:{title:'Welcome to Ilnura Premium',pet:'Our energy is unlimited now!',perks:['Unlimited energy','Every learning path open','Special outfits'],go:'Let’s go'},
  de:{title:'Willkommen bei Ilnura Premium',pet:'Unsere Energie ist jetzt unbegrenzt!',perks:['Unbegrenzte Energie','Alle Lernpfade offen','Besondere Outfits'],go:'Los geht’s'},
  fr:{title:'Bienvenue dans Ilnura Premium',pet:'Notre énergie est illimitée !',perks:['Énergie illimitée','Tous les parcours ouverts','Tenues spéciales'],go:'C’est parti'},
  ar:{title:'مرحبًا بك في إلنورا بريميوم',pet:'طاقتنا الآن غير محدودة!',perks:['طاقة غير محدودة','كل مسارات التعلم مفتوحة','ملابس خاصة'],go:'لنبدأ'}};
 const CROWN_SVG='<svg viewBox="0 0 24 24" aria-hidden="true"><defs><linearGradient id="subWg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fbe5ae"/><stop offset="1" stop-color="#d9a94a"/></linearGradient></defs><path d="M3.5 8.5 8 12l4-6.5 4 6.5 4.5-3.5-1.8 9.5H5.3L3.5 8.5Z" fill="url(#subWg)"/><rect x="5.3" y="19" width="13.4" height="2.2" rx="1.1" fill="url(#subWg)"/></svg>';
 function welcome(){
  if(document.querySelector('.sub-welcome'))return;
  const l=lang(),w=W[l]||W.tr,st=app();
  const pet=String(st&&st.profile&&st.profile.companion||'owl').replace(/[^a-z]/g,'')||'owl';
  const o=document.createElement('div');o.className='sub-welcome';o.dir=l==='ar'?'rtl':'ltr';o.setAttribute('role','dialog');o.setAttribute('aria-modal','true');o.setAttribute('aria-label',w.title);
  const cols=['#f2cf84','#e2b95f','#fff2cc','#ffffff','#c9b8ff'];let bits='';
  for(let k=0;k<30;k++){const a=k/30*Math.PI*2+(k%3)*.3,d=90+(k*37%110);bits+='<i style="background:'+cols[k%5]+';--x:'+Math.round(Math.cos(a)*d)+'px;--y:'+Math.round(Math.sin(a)*d+70)+'px;--r:'+(k*97%720)+'deg;animation-delay:'+(0.75+(k%4)*.08).toFixed(2)+'s"></i>'}
  o.innerHTML='<div class="sw-rays" aria-hidden="true"></div><div class="sw-burst" aria-hidden="true">'+bits+'</div>'+
   '<div class="sw-body"><div class="sw-crown">'+CROWN_SVG+'</div><h2 class="sw-title sw-in" style="--d:.8s">'+esc(w.title)+'</h2>'+
   '<div class="sw-pet sw-in" style="--d:1.2s"><span class="sw-bubble">'+esc(w.pet)+'</span><span class="sw-petbox"><img alt="" src="assets/companions/'+pet+'/'+pet+'_celebrate.png"><span class="sw-petcrown">'+CROWN_SVG+'</span></span></div>'+
   '<ul class="sw-perks">'+w.perks.map((x,i)=>'<li class="sw-in" style="--d:'+(1.9+i*.25).toFixed(2)+'s"><b>'+['∞','✦','♛'][i]+'</b>'+esc(x)+'</li>').join('')+'</ul>'+
   '<button type="button" class="sw-go sw-in" style="--d:2.7s">'+esc(w.go)+'</button></div>';
  const img=o.querySelector('img');img.onerror=()=>{img.onerror=null;img.src='assets/companions/owl/owl_celebrate.png'};
  const shut=()=>{o.classList.add('out');setTimeout(()=>o.remove(),280);try{updateUI()}catch(_){}};
  o.querySelector('.sw-go').addEventListener('click',shut);
  document.body.appendChild(o);requestAnimationFrame(()=>o.classList.add('on'));
  setTimeout(()=>{o.addEventListener('click',e=>{if(e.target===o)shut()})},2700);
  try{sound&&sound('levelup')}catch(_){}try{navigator.vibrate&&navigator.vibrate(30)}catch(_){}
  setTimeout(()=>{try{o.querySelector('.sw-go').focus({preventScroll:true})}catch(_){}},2800);
 }
 async function restore(){
  const p=store(),t=L();if(!p||busy)return;busy=true;paint();
  try{const e=await p.restore();if(e&&e.active)clearForcedOff();takeEntitlement(e);toastMsg(e&&e.active?t.restored:t.nothing);if(e&&e.active)close()}catch(_){toastMsg(t.err)}
  finally{busy=false;paint()}
 }
 async function manage(){const p=store();if(!p)return;try{await p.manage()}catch(_){}setTimeout(refresh,1500)}
 document.addEventListener('click',e=>{
  const b=e.target.closest&&e.target.closest('.sub-sheet [data-sub]');if(!b)return;
  const a=b.dataset.sub;
  if(a==='close')close();else if(a==='plan'){plan=b.dataset.id;paint()}else if(a==='buy')buy();else if(a==='restore')restore();else if(a==='manage')manage();else if(a==='notify'){askNotify();paint();toastMsg(S().thanks)}
 });
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&sheet&&!document.querySelector('.sub-gate'))close()});

 // ---- Entry points (iPhone app) ----
 const CROWN='<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M3.5 8.5 8 12l4-6.5 4 6.5 4.5-3.5-1.8 9.5H5.3L3.5 8.5Z" fill="currentColor"/><rect x="5.3" y="19" width="13.4" height="2.2" rx="1.1" fill="currentColor"/></svg>';
 // Profile: a Premium card right under the learner's identity (the profile design places and styles .deen-hub-profile).
 function profileCard(){
  const body=document.getElementById('profileScreenBody');if(!body||!body.querySelector(':scope>.v5-profilehead'))return;
  const c=L().card,on=cacheActive(),soon=salesOn()?'':'s',noTrial=!!(products&&products[IDS.yearly]&&!(products[IDS.yearly].trial&&products[IDS.yearly].eligibleForTrial)),sig=lang()+'|'+on+'|'+noTrial+soon;
  let card=body.querySelector(':scope>.deen-hub-profile');
  if(!shown()){if(card)card.remove();return}
  if(card&&card.dataset.sub===sig)return;
  if(card)card.remove();
  card=document.createElement('section');card.className='deen-hub-profile sub-pcard';card.dataset.sub=sig;card.dir=lang()==='ar'?'rtl':'ltr';
  card.innerHTML='<div class="dh-topline"><span class="dh-crown" aria-hidden="true"></span><span class="dh-brand"></span><span class="dh-status"></span></div><h2 class="dh-headline"></h2><p class="dh-summary"></p><p class="dh-perks"></p><div class="dh-profile-actions"><button type="button" class="dh-main" data-sub-open="1"><span class="dh-main-label"></span><span aria-hidden="true">→</span></button>'+(on?'':'<button type="button" class="dh-compare" data-sub-open="1"></button>')+'</div>';
  card.querySelector('.dh-brand').textContent='ILNURA PREMIUM';card.querySelector('.dh-status').textContent=on?c.on:'ILNURA PREMIUM';
  card.querySelector('.dh-headline').textContent=c.head;card.querySelector('.dh-summary').textContent=c.sum;card.querySelector('.dh-perks').textContent=c.perks;
  card.querySelector('.dh-main-label').textContent=on?c.onMain:(salesOn()?c.main:S().card);const tr=card.querySelector('.dh-compare');if(tr){if(noTrial||!salesOn())tr.remove();else tr.textContent=c.trial}
  const head=body.querySelector(':scope>.v5-profilehead');head.after(card);
 }
 // Top bar: a crown next to the stats; gold when Premium is on.
 function crown(){
  markShown();if(!shown()){document.querySelectorAll('.sub-crown').forEach(b=>b.remove());return}
  for(const stats of document.querySelectorAll('header.app-header .stats')){
   let b=stats.querySelector('.sub-crown');
   if(!b){b=document.createElement('button');b.type='button';b.className='stat sub-crown';b.dataset.subOpen='1';b.innerHTML=CROWN;stats.append(b)}
   const on=cacheActive();b.classList.toggle('on',on);b.setAttribute('aria-label',L().crown+(on?' ✓':''));
  }
 }
 // Right after sign-up (a learner who has not finished a lesson yet), the paywall is offered once.
 const ONBOARD='deen_paywall_onboard_v1';
 function onboardOffer(){
  if(!salesOn())return;
  const s=app();let seen=null;try{seen=localStorage.getItem(ONBOARD)}catch(_){}
  if(seen||!s||!s.onboarded||cacheActive()||(Array.isArray(s.history)&&s.history.length)||document.getElementById('v998Onboarding'))return;
  if(sheet||document.querySelector('dialog[open],.mko,.ds-ntf-ask,.sub-sheet,#deenLanguageGate,#deenAccountGate,#lesson.active,.v998-onboarding'))return;
  // Only once the store has the plans (before the App Store setup there is nothing to offer).
  loadProducts().then(pr=>{
   if(!pr||sheet)return;try{if(localStorage.getItem(ONBOARD))return;localStorage.setItem(ONBOARD,String(Date.now()))}catch(_){}
   open();
  });
 }
 let entryQueued=false;
 let ready=false,offerTimer=0;
 const entries=()=>{if(entryQueued)return;entryQueued=true;requestAnimationFrame(()=>{entryQueued=false;try{profileCard();crown()}catch(_){}
  if(ready&&!offerTimer){offerTimer=setTimeout(()=>{offerTimer=0;onboardOffer()},1500)}})};
 document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-sub-open]');if(b){e.preventDefault();e.stopPropagation();open()}},true);

 // ---- Wiring ----
 function install(){
  // Every Premium entry point opens the real paywall.
  window.premiumPanel=open;try{premiumPanel=open}catch(_){}
  // Free lessons wrap the final lesson starter (installed after every older layer).
  markShown();setInterval(markShown,3000);
  wrapStart();setTimeout(wrapStart,1500);setTimeout(wrapStart,4000);
  if(!native())return;
  applyPremium();
  new MutationObserver(entries).observe(document.getElementById('phone')||document.body,{childList:true,subtree:true});entries();
  // The first offer waits for the start screens to settle; it also follows the end of onboarding.
  setTimeout(()=>{ready=true;onboardOffer()},2600);
  const p=store();
  try{p&&p.addListener&&p.addListener('entitlement',takeEntitlement)}catch(_){}
  setTimeout(refresh,1200);
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)refresh()});
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',install,{once:true});else install();
 function setForcedOff(v){
  try{v?localStorage.setItem(OFF,'1'):localStorage.removeItem(OFF)}catch(_){}
  const st=app();if(st&&v&&st.premium){st.premium=false;try{saveState()}catch(_){}try{updateUI()}catch(_){}}
  applyPremium();if(sheet)paint();try{entries()}catch(_){}
  if(!v)refresh();
 }
 window.DEEN_SUBSCRIBE=Object.freeze({version:'subscribe-3',salesOn,shown,freeLeft,freePerDay:FREE_PER_DAY,notified,askNotify,ids:Object.assign({},IDS),open,close,refresh,manage,isActive:()=>native()&&cacheActive(),entitlement:()=>readCache(),forcedOff,setForcedOff,welcome});
})();

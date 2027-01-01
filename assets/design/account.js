/* DEEN account + cloud progress sync.
   Guests never load the Supabase SDK and never contact the server: the SDK is only loaded when a stored
   sign-in exists or the learner opens the sign-in screen. Progress = the learner's own `deen_*` local keys. */
(()=>{
 'use strict';
 if(window.DEEN_ACCOUNT)return;
 const TABLE='progress',META='deen_cloud_meta',BACKUP='deen_cloud_backup',AUTH_KEY='deen-auth-v2',MAX=2900000;
 const SKIP=/^(deen_cloud_meta|deen_cloud_backup|deen_cloud_dev\b|deen_cloud_apple|deen_cloud_native|deen_premium_entitlement_v1|deen_v57_last_good_state|deen_v5_migration_backup|deen_app_language_v1|deen_admin_|deen_dev|deen_v5_before_|deen_v57_before_|deen_corrupt_state_backup|deen_auth_recovery|deen_city_pub_v1|deen_storage_probe|deen_family_pin)/;
 const S={
  tr:{cHere:'Bu cihaz',cCloud:'Hesabın',undo:'Önceki kopyayı geri getir',undoNote:'Değiştirilen ilerlemenin saklanan kopyası:',appleNote:'Apple ile giriş yaptıysan bağlantıyı iPhone Ayarları › Apple hesabın › Apple ile Giriş bölümünden de kaldırabilirsin.',remDeniedApp:'Bildirim izni verilmedi. Cihazının ayarlarından izin verebilirsin.',saveT:'İlerlemeni kaybetme',saveB:'Ücretsiz hesap aç: ilerlemen yedeklensin, başka cihazda da devam edebil.',saveBtn:'Hesap aç',saveLater:'Şimdi değil',remind:'Günlük hatırlatma',remindSub:'O gün çalışmadıysan seni nazikçe hatırlatırız.',remOn:'Hatırlatmayı aç',remOff:'Hatırlatmayı kapat',remAt:'Saat',remDenied:'Bildirim izni verilmedi. Tarayıcı ayarlarından izin verebilirsin.',remUnsup:'Bu tarayıcı bildirimi desteklemiyor. iPhone’da önce uygulamayı ana ekrana ekle.',remDone:'Hatırlatma açık.',label:'Hesap ve yedek',title:'Hesap',intro:'Hesap açarsan ilerlemen güvenle yedeklenir ve başka bir cihazda da devam edebilirsin. Hesap açmak zorunlu değil.',signin:'Giriş yap veya kayıt ol',as:'Giriş yapıldı:',sync:'Şimdi eşitle',syncing:'Eşitleniyor…',synced:'Yedeklendi',last:'Son eşitleme:',never:'henüz yok',out:'Çıkış yap',exp:'Verilerimi indir',del:'Hesabımı sil',sure:'Hesabın ve buluttaki ilerlemen kalıcı olarak silinecek. Bu cihazdaki ilerleme kalır. Emin misin?',yes:'Evet, kalıcı olarak sil',no:'Vazgeç',deleted:'Hesabın silindi.',err:'Bağlantı kurulamadı. Biraz sonra tekrar dene.',cTitle:'İlerleme bulundu',cBody:'Bu cihazdaki ilerleme ile hesabındaki ilerleme farklı. Hangisiyle devam edelim? Seçmediğin taraf silinmez: bu cihazın kopyası yedek olarak saklanır.',cloud:'Hesaptakini kullan',local:'Bu cihazdakini kullan'},
  en:{cHere:'This device',cCloud:'Your account',undo:'Bring back the earlier copy',undoNote:'Saved copy of the progress that was replaced:',appleNote:'If you signed in with Apple, you can also remove the link in iPhone Settings › your Apple Account › Sign in with Apple.',remDeniedApp:'Notification permission was not granted. You can allow it in your device settings.',saveT:'Don’t lose your progress',saveB:'Create a free account to back up your progress and continue on any device.',saveBtn:'Create account',saveLater:'Not now',remind:'Daily reminder',remindSub:'If you have not studied that day, we will give you a gentle nudge.',remOn:'Turn reminder on',remOff:'Turn reminder off',remAt:'Time',remDenied:'Notification permission was not granted. You can allow it in your browser settings.',remUnsup:'This browser does not support notifications. On iPhone, add the app to your Home Screen first.',remDone:'Reminder is on.',label:'Account & backup',title:'Account',intro:'With an account your progress is backed up safely and you can continue on another device. An account is optional.',signin:'Sign in or create account',as:'Signed in as',sync:'Sync now',syncing:'Syncing…',synced:'Backed up',last:'Last sync:',never:'not yet',out:'Sign out',exp:'Download my data',del:'Delete my account',sure:'Your account and the progress stored online will be deleted permanently. Progress on this device stays. Are you sure?',yes:'Yes, delete permanently',no:'Cancel',deleted:'Your account was deleted.',err:'Could not connect. Please try again later.',cTitle:'Progress found',cBody:'The progress on this device differs from the progress in your account. Which one should we continue with? Nothing is thrown away: this device\'s copy is kept as a backup.',cloud:'Use my account\'s progress',local:'Use this device\'s progress'},
  de:{cHere:'Dieses Gerät',cCloud:'Dein Konto',undo:'Frühere Kopie zurückholen',undoNote:'Gespeicherte Kopie des ersetzten Fortschritts:',appleNote:'Wenn du dich mit Apple angemeldet hast, kannst du die Verknüpfung auch in den iPhone-Einstellungen › dein Apple Account › „Mit Apple anmelden“ entfernen.',remDeniedApp:'Benachrichtigungen wurden nicht erlaubt. Du kannst sie in den Geräteeinstellungen erlauben.',saveT:'Verliere deinen Fortschritt nicht',saveB:'Erstelle ein kostenloses Konto, sichere deinen Fortschritt und mach auf jedem Gerät weiter.',saveBtn:'Konto erstellen',saveLater:'Nicht jetzt',remind:'Tägliche Erinnerung',remindSub:'Wenn du an dem Tag nicht gelernt hast, erinnern wir dich sanft.',remOn:'Erinnerung einschalten',remOff:'Erinnerung ausschalten',remAt:'Uhrzeit',remDenied:'Benachrichtigungen wurden nicht erlaubt. Du kannst sie in den Browsereinstellungen erlauben.',remUnsup:'Dieser Browser unterstützt keine Benachrichtigungen. Füge die App auf dem iPhone zuerst zum Home-Bildschirm hinzu.',remDone:'Erinnerung ist an.',label:'Konto & Sicherung',title:'Konto',intro:'Mit einem Konto wird dein Fortschritt sicher gesichert und du kannst auf einem anderen Gerät weitermachen. Ein Konto ist freiwillig.',signin:'Anmelden oder Konto erstellen',as:'Angemeldet als',sync:'Jetzt abgleichen',syncing:'Wird abgeglichen…',synced:'Gesichert',last:'Letzter Abgleich:',never:'noch nicht',out:'Abmelden',exp:'Meine Daten herunterladen',del:'Mein Konto löschen',sure:'Dein Konto und der online gespeicherte Fortschritt werden endgültig gelöscht. Der Fortschritt auf diesem Gerät bleibt. Bist du sicher?',yes:'Ja, endgültig löschen',no:'Abbrechen',deleted:'Dein Konto wurde gelöscht.',err:'Verbindung fehlgeschlagen. Bitte versuche es später erneut.',cTitle:'Fortschritt gefunden',cBody:'Der Fortschritt auf diesem Gerät unterscheidet sich vom Fortschritt in deinem Konto. Womit sollen wir weitermachen? Nichts geht verloren: Die Kopie dieses Geräts wird als Sicherung aufbewahrt.',cloud:'Fortschritt aus dem Konto nutzen',local:'Fortschritt dieses Geräts nutzen'},
  fr:{cHere:'Cet appareil',cCloud:'Ton compte',undo:'Récupérer la copie précédente',undoNote:'Copie conservée de la progression remplacée :',appleNote:'Si tu t’es connecté avec Apple, tu peux aussi supprimer le lien dans Réglages de l’iPhone › ton compte Apple › Se connecter avec Apple.',remDeniedApp:'L’autorisation de notification n’a pas été accordée. Tu peux l’autoriser dans les réglages de l’appareil.',saveT:'Ne perds pas ta progression',saveB:'Crée un compte gratuit pour sauvegarder ta progression et continuer sur n’importe quel appareil.',saveBtn:'Créer un compte',saveLater:'Pas maintenant',remind:'Rappel quotidien',remindSub:'Si tu n’as pas étudié ce jour-là, nous te le rappellerons doucement.',remOn:'Activer le rappel',remOff:'Désactiver le rappel',remAt:'Heure',remDenied:'L’autorisation de notification n’a pas été accordée. Tu peux l’autoriser dans les réglages du navigateur.',remUnsup:'Ce navigateur ne gère pas les notifications. Sur iPhone, ajoute d’abord l’application à l’écran d’accueil.',remDone:'Le rappel est activé.',label:'Compte et sauvegarde',title:'Compte',intro:'Avec un compte, ta progression est sauvegardée en sécurité et tu peux continuer sur un autre appareil. Le compte est facultatif.',signin:'Se connecter ou créer un compte',as:'Connecté en tant que',sync:'Synchroniser',syncing:'Synchronisation…',synced:'Sauvegardé',last:'Dernière synchronisation :',never:'pas encore',out:'Se déconnecter',exp:'Télécharger mes données',del:'Supprimer mon compte',sure:'Ton compte et la progression stockée en ligne seront supprimés définitivement. La progression de cet appareil reste. Es-tu sûr ?',yes:'Oui, supprimer définitivement',no:'Annuler',deleted:'Ton compte a été supprimé.',err:'Connexion impossible. Réessaie plus tard.',cTitle:'Progression trouvée',cBody:'La progression de cet appareil diffère de celle de ton compte. Avec laquelle continuer ? Rien n\'est perdu : la copie de cet appareil est conservée comme sauvegarde.',cloud:'Utiliser la progression du compte',local:'Utiliser celle de cet appareil'},
  ar:{cHere:'هذا الجهاز',cCloud:'حسابك',undo:'استعادة النسخة السابقة',undoNote:'نسخة محفوظة من التقدّم الذي استُبدل:',appleNote:'إذا سجّلت الدخول عبر Apple فيمكنك أيضًا إزالة الربط من إعدادات جهازك › حساب Apple › تسجيل الدخول باستخدام Apple.',remDeniedApp:'لم يتم منح إذن الإشعارات. يمكنك السماح به من إعدادات جهازك.',saveT:'لا تفقد تقدّمك',saveB:'أنشئ حسابًا مجانيًا لحفظ تقدّمك والمتابعة على أي جهاز.',saveBtn:'إنشاء حساب',saveLater:'ليس الآن',remind:'تذكير يومي',remindSub:'إن لم تدرس في ذلك اليوم فسنذكّرك بلطف.',remOn:'تفعيل التذكير',remOff:'إيقاف التذكير',remAt:'الوقت',remDenied:'لم يتم منح إذن الإشعارات. يمكنك السماح به من إعدادات المتصفح.',remUnsup:'هذا المتصفح لا يدعم الإشعارات. على iPhone أضف التطبيق إلى الشاشة الرئيسية أولًا.',remDone:'التذكير مفعّل.',label:'الحساب والنسخ الاحتياطي',title:'الحساب',intro:'بإنشاء حساب يُحفظ تقدّمك بأمان ويمكنك المتابعة على جهاز آخر. إنشاء الحساب اختياري.',signin:'تسجيل الدخول أو إنشاء حساب',as:'تم تسجيل الدخول باسم',sync:'مزامنة الآن',syncing:'جارٍ المزامنة…',synced:'تم الحفظ',last:'آخر مزامنة:',never:'لم تتم بعد',out:'تسجيل الخروج',exp:'تنزيل بياناتي',del:'حذف حسابي',sure:'سيتم حذف حسابك والتقدّم المخزّن عبر الإنترنت نهائيًا. يبقى التقدّم على هذا الجهاز. هل أنت متأكد؟',yes:'نعم، احذف نهائيًا',no:'إلغاء',deleted:'تم حذف حسابك.',err:'تعذّر الاتصال. حاول لاحقًا.',cTitle:'تم العثور على تقدّم',cBody:'التقدّم على هذا الجهاز يختلف عن التقدّم في حسابك. بأيّهما نتابع؟ لن يُفقد شيء: تُحفظ نسخة هذا الجهاز احتياطيًا.',cloud:'استخدام تقدّم الحساب',local:'استخدام تقدّم هذا الجهاز'}
 };
 const lang=()=>window.DEEN_APP_LOCALE?.get?.()||'tr';
 const T=()=>S[lang()]||S.en;
 const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const ls={get(k){try{return localStorage.getItem(k)}catch(_){return null}},set(k,v){try{localStorage.setItem(k,v);return true}catch(_){return false}},del(k){try{localStorage.removeItem(k)}catch(_){}}};
 const APPLE='deen_cloud_apple';
 const isApple=()=>user?.app_metadata?.provider==='apple'||(user?.app_metadata?.providers||[]).includes('apple');
 let rem={on:false,hour:19,msg:'',busy:false};
 let client=null,user=null,busy=false,timer=null,lastHash='',conflictOpen=false,status='',pending=false,dismissedAt=0,forceAsk=false;

 function keys(){const out=[];try{for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k&&/^deen_/.test(k)&&!SKIP.test(k))out.push(k)}}catch(_){}return out.sort()}
 function snapshot(){const o={};for(const k of keys()){const v=ls.get(k);if(v!=null)o[k]=v}return o}
 // The server returns the keys in its own order, so they are sorted before comparing.
 const hashOf=o=>{const s=JSON.stringify(Object.keys(o||{}).sort().map(k=>[k,o[k]]));let h=5381;for(let i=0;i<s.length;i++)h=((h<<5)+h+s.charCodeAt(i))|0;return s.length+':'+h};
 function xpOf(o){try{const st=JSON.parse(o?.deen_v4_1_state||'{}');return {xp:Number(st.xp)||0,onboarded:!!st.onboarded}}catch(_){return {xp:0,onboarded:false}}}
 // What the learner achieved, without the values that change by themselves (energy, clocks, daily counters). Two copies with
 // the same signature hold the same progress.
 // (Copies signed by an older build carry the short signature: they are compared with that one.)
 const DATA=['deen_quran_path_v1','deen_side_lessons_done_v1','deen_season_v1','deen_daily_q_v1','deen_arabic_unit_reviews_v1','deen_arabic_reading_marks_v1','deen_arabic_makharij_v1','deen_arabic_letter_forms_v1'];
 function sigOf(o){try{const st=JSON.parse(o?.deen_v4_1_state||'{}'),c={...(st.marketMeta?.city||{})};delete c.at;
  return 'v2'+hashOf({a:sig1(o),b:JSON.stringify([c,st.tesbihMeta||0,st.mistakes||0,st.reviewSchedule||0]),...Object.fromEntries(DATA.map(k=>[k,o?.[k]||'']))})}catch(_){return ''}}
 const sameSig=(sig,o)=>!!sig&&sig!=='-'&&(String(sig).startsWith('v2')?sigOf(o):sig1(o))===sig;
 function sig1(o){try{const st=JSON.parse(o?.deen_v4_1_state||'{}'),done=[...(Array.isArray(st.completed)?st.completed:[])].sort();
  return JSON.stringify([Number(st.xp)||0,Number(st.currency)||0,done,!!st.onboarded,st.profile?.name||'',st.profile?.companion||''])}catch(_){return ''}}
 const inLesson=()=>{try{return !!session}catch(_){return false}};
 const meta=()=>{try{return JSON.parse(ls.get(META)||'{}')||{}}catch(_){return {}}};
 const setMeta=m=>ls.set(META,JSON.stringify(m));
 function applyCloud(data){
  const cur=snapshot();
  // No copy, no replacement: with a full storage the learner keeps what is here.
  const kept=JSON.stringify({at:Date.now(),data:cur});if(xpOf(cur).xp>0&&!ls.set(BACKUP,kept)){ls.del(BACKUP);if(!ls.set(BACKUP,kept))return false}
  for(const k of keys())ls.del(k);
  for(const [k,v] of Object.entries(data||{}))if(/^deen_/.test(k)&&!SKIP.test(k)&&typeof v==='string')ls.set(k,v);
  // The engine keeps a 'last good' mirror of its state and restores from it if the main copy looks off: keep both aligned.
  if(data&&typeof data.deen_v4_1_state==='string')ls.set('deen_v57_last_good_state',data.deen_v4_1_state);
  return true;
 }
 // The running engine keeps its state in memory and saves it again on its own; after the cloud copy is written,
 // freeze its writes to deen_* keys so that stale in-memory state cannot overwrite it before the reload.
 function freezeWrites(){
  try{const st=Storage.prototype,keep=st.setItem,keepRm=st.removeItem;
   st.setItem=function(k,v){if(this===localStorage&&/^deen_/.test(String(k))&&!SKIP.test(String(k)))return;return keep.call(this,k,v)};
   st.removeItem=function(k){if(this===localStorage&&/^deen_/.test(String(k))&&!SKIP.test(String(k)))return;return keepRm.call(this,k)};}catch(_){}
 }
 function reloadSoon(){status='reload';freezeWrites();setTimeout(()=>{try{location.reload()}catch(_){}},150);
  // The iPhone app does not always reload on location.reload(); load the page again in that case, so the frozen
  // writes never outlive the switch.
  setTimeout(()=>{try{location.replace(location.href.split('#')[0])}catch(_){}},2500)}

 async function ensureClient(){
  if(client)return client;
  const gate=window.DEEN_AUTH_GATE;if(!gate?.configured?.())throw Error('AUTH_NOT_CONFIGURED');
  client=await gate.sdk();
  client.auth.onAuthStateChange((ev,session)=>{
   user=session?.user||null;
   if(session?.provider_refresh_token&&isApple())ls.set(APPLE,session.provider_refresh_token);
   if(ev==='SIGNED_OUT'){stopTimer();lastHash='';render()}
   else if(session&&(ev==='SIGNED_IN'||ev==='INITIAL_SESSION'))setTimeout(()=>reconcile().catch(()=>{}),0);
  });
  return client;
 }
 function stopTimer(){if(timer){clearInterval(timer);timer=null}}
 function startTimer(){stopTimer();timer=setInterval(()=>{if(!document.hidden)push().catch(()=>{})},20000);}

 async function fetchRow(){
  const {data,error}=await client.from(TABLE).select('data,revision,updated_at,device_id').eq('user_id',user.id).maybeSingle();
  if(error)throw error;return data;
 }
 // This install's own id. Never synced (the older deen_cloud_device key travelled inside the progress copy, so
 // devices could end up sharing it); a fresh key per install, kept out of the copy by SKIP.
 function deviceId(){let d=ls.get('deen_cloud_dev');if(!d){d=(crypto.randomUUID?.()||String(Date.now())+Math.random().toString(36).slice(2)).slice(0,36);ls.set('deen_cloud_dev',d)}return d}
 async function upload(row){
  const snap=snapshot();const size=JSON.stringify(snap).length;if(size>MAX)throw Error('TOO_LARGE');
  const device=deviceId();
  let res;
  if(!row)res=await client.from(TABLE).insert({user_id:user.id,data:snap,device_id:device}).select('revision,updated_at').single();
  else{
   res=await client.from(TABLE).update({data:snap,device_id:device}).eq('user_id',user.id).eq('revision',row.revision).select('revision,updated_at').maybeSingle();
   if(!res.error&&!res.data)return 'conflict';
  }
  if(res.error)throw res.error;
  setMeta({uid:user.id,revision:res.data.revision,at:Date.now(),sig:sigOf(snap),hash:hashOf(snap)});lastHash=hashOf(snap);return 'ok';
 }
 // Progress never shrinks by itself: a copy with fewer points replaces a richer one only when the learner says so.
 const less=(a,b)=>xpOf(a).xp<xpOf(b).xp;
 // First contact on a device, or another device changed the cloud copy.
 async function reconcile(){
  if(busy||!user)return;busy=true;status='syncing';render();
  try{
   pending=false;
   const row=await fetchRow(),m=meta(),local=snapshot(),lx=xpOf(local);
   if(!row){if(lx.onboarded||lx.xp>0)await upload(null);else setMeta({uid:user.id,revision:0,at:Date.now()});}
   else if(m.uid===user.id&&m.revision===row.revision){
    if(m.hash&&m.hash===hashOf(local)){lastHash=m.hash}else{
    if(less(local,row.data)){ask(row)}else{const res=await upload(row);if(res==='conflict')await ask(row)}}
   }else{
    const cx=xpOf(row.data),cs=sigOf(row.data),ls0=sigOf(local),known=m.uid===user.id&&!!m.sig;const quiet=known&&(sameSig(m.sig,local)||(!!m.hash&&m.hash===hashOf(local)));
    const take=()=>{if(less(row.data,local)){ask(row);return}if(!applyCloud(row.data)){status='err';return}setMeta({uid:user.id,revision:row.revision,at:Date.now(),sig:cs,hash:hashOf(row.data)});reloadSoon()};
    // A new device, or one that has only finished the first set-up: the account's own progress comes in without a question.
    if(lx.xp===0&&(!lx.onboarded||!known&&cx.onboarded&&cx.xp>0)){take();return}
    if(cs&&cs===ls0){setMeta({uid:user.id,revision:row.revision,at:Date.now(),sig:cs,hash:hashOf(row.data)})}
    // Nothing was learned here since the last sync: the newer cloud copy is simply this learner's own work elsewhere.
    // (Not in the middle of a lesson: the page is loaded again. It is tried again at the next sync.)
    else if(quiet){if(inLesson()){pending=true}else{take();return}}
    // The other device only opened the app: the progress made here is the newer one.
    else if(known&&sameSig(m.sig,row.data)&&!less(local,row.data)){await upload(row)}
    // This device wrote the cloud copy last: only its own note of the revision was lost, there is nothing to choose.
    else if(m.uid===user.id&&row.device_id&&row.device_id===deviceId()&&!less(local,row.data)){await upload(row)}
    else if(!cx.onboarded&&cx.xp===0){await upload(row)}
    else await ask(row);
   }
   lastHash=hashOf(snapshot());status=pending?'wait':'ok';startTimer();
  }catch(e){status='err'}
  finally{busy=false;render()}
 }
 function ask(row){
  pending=true;
  if(conflictOpen)return;
  // Closed without a choice a moment ago: do not open it again on every background sync, only when asked.
  if(!forceAsk&&Date.now()-dismissedAt<10*60*1000)return;
  forceAsk=false;conflictOpen=true;const t=T();
  const lx=xpOf(snapshot()),cx=xpOf(row.data),line=(l,x,at)=>'<li><b>'+esc(l)+'</b><span dir="ltr">'+esc(x.xp+' XP')+'</span><small>'+esc(at?fmt(at):'')+'</small></li>';
  const html='<p>'+esc(t.cBody)+'</p><ul class="dacc-two">'+line(t.cHere,lx,Date.now())+line(t.cCloud,cx,row.updated_at)+'</ul><div class="dacc-actions"><button type="button" class="dacc-btn" data-acc="useCloud">'+esc(t.cloud)+'</button><button type="button" class="dacc-btn dacc-alt" data-acc="useLocal">'+esc(t.local)+'</button></div>';
  window.__deenAccRow=row;
  try{window.sheet?.(t.cTitle,html)}catch(_){}
  const dlg=document.getElementById('v5Sheet');
  if(dlg)dlg.addEventListener('close',()=>{if(conflictOpen){conflictOpen=false;dismissedAt=Date.now();status='wait';render()}},{once:true});
 }
 async function push(){
  if(busy||!user||!client||conflictOpen)return;
  const snap=snapshot();if(hashOf(snap)===lastHash)return;
  busy=true;
  try{const row=await fetchRow();const m=meta();
   if(row&&(m.uid!==user.id||m.revision!==row.revision)){busy=false;await reconcile();return}
   if(row&&less(snap,row.data)){ask(row);return}
   const r=await upload(row);if(r==='conflict'){busy=false;await reconcile();return}
   status='ok'}
  catch(_){status='err'}
  finally{busy=false}
 }
 async function chooseCloud(){const row=window.__deenAccRow;conflictOpen=false;pending=false;if(!row)return;if(!applyCloud(row.data)){status='err';render();return}setMeta({uid:user.id,revision:row.revision,at:Date.now(),sig:sigOf(row.data),hash:hashOf(row.data)});reloadSoon()}
 // Swaps today's progress with the copy kept when it was last replaced; pressing it again swaps back.
 async function restoreBackup(){
  const b=backup();if(!b)return;
  if(user&&client){try{const row=await fetchRow();if(row)setMeta({uid:user.id,revision:row.revision,at:Date.now(),sig:'-'})}catch(_){status='err';render();return}}
  const d=b.data;if(!applyCloud(d)){status='err';render();return}reloadSoon();
 }
 const backup=()=>{try{const b=JSON.parse(ls.get(BACKUP)||'null');return b&&b.data&&typeof b.data.deen_v4_1_state==='string'?b:null}catch(_){return null}};
 const undoBlock=()=>{const b=backup();return b?'<div class="dacc-undo"><p class="dacc-small">'+esc(T().undoNote)+' <span dir="ltr">'+esc(xpOf(b.data).xp+' XP')+'</span> · '+esc(fmt(b.at))+'</p><button type="button" class="dacc-btn dacc-alt" data-acc="undo">'+esc(T().undo)+'</button></div>':''};
 async function chooseLocal(){
  const row=window.__deenAccRow;conflictOpen=false;pending=false;if(!row)return;
  try{if(!ls.set(BACKUP,JSON.stringify({at:Date.now(),data:row.data}))&&xpOf(row.data).xp>0)throw Error('full');const r=await upload(row);if(r==='conflict')throw Error('conflict');status='ok';lastHash=hashOf(snapshot());try{window.closeSheet?.()}catch(_){}}catch(_){status='err';window.__deenAccRow=row;try{toast(T().err)}catch(__){}}
  render();
 }

 /* ---------- Daily reminder, native app ----------
    The native reminders (daily, streak rescue, gift, energy, weekly) are planned by notify.js (DEEN_NOTIFY); this block
    only shows its main switch and hour in the account sheet. */
 const nat=()=>{try{return !!(window.Capacitor&&window.Capacitor.isNativePlatform&&window.Capacitor.isNativePlatform())}catch(_){return false}};
 const NT=()=>window.DEEN_NOTIFY||null;
 let nrem={on:false,hour:19};
 try{if(nat()){const j=JSON.parse(ls.get('deen_native_reminder')||'{}');nrem={on:j.on===true,hour:Number.isInteger(j.hour)&&j.hour>=0&&j.hour<24?j.hour:19}}}catch(_){}
 async function nativeSchedule(){const n=NT();if(n)await n.reschedule()}
 async function nativeEnable(){
  const t=T();rem.busy=true;rem.msg='';render();
  try{
   const n=NT();if(!n)throw Error('no notifications');
   const r=await n.enable(rem.hour);
   if(!r.ok){rem.msg=t.remDeniedApp||t.remDenied;return}
   nrem.on=true;nrem.hour=rem.hour;rem.on=true;rem.msg=t.remDone;
  }catch(_){rem.msg=t.err}
  finally{rem.busy=false;render()}
 }
 async function nativeDisable(){
  rem.busy=true;render();
  try{const n=NT();if(n)await n.disable();nrem.on=false;rem.on=false;rem.msg=''}catch(_){rem.msg=T().err}
  finally{rem.busy=false;render()}
 }
 async function nativeHour(h){rem.hour=h;nrem.hour=h;const n=NT();if(n)await n.setHour(h)}

 /* ---------- Daily reminder (Web Push) ---------- */
 const pushSupported=()=>'serviceWorker' in navigator&&'PushManager' in window&&'Notification' in window;
 const b64ToBytes=b=>{const p='='.repeat((4-b.length%4)%4),r=(b+p).replace(/-/g,'+').replace(/_/g,'/'),raw=atob(r);return Uint8Array.from(raw,c=>c.charCodeAt(0))};
 const tzName=()=>{try{return Intl.DateTimeFormat().resolvedOptions().timeZone||'UTC'}catch(_){return 'UTC'}};
 async function pushReg(){try{return await navigator.serviceWorker.ready}catch(_){return null}}
 async function pushLoad(){
  if(!pushSupported()||!user||!client)return;
  try{
   const reg=await pushReg(),sub=reg&&await reg.pushManager.getSubscription();
   if(!sub){rem.on=false;render();return}
   const {data}=await client.from('push_subscriptions').select('hour').eq('user_id',user.id).eq('endpoint',sub.endpoint).maybeSingle();
   rem.on=!!data;if(data)rem.hour=data.hour;
   if(data)client.from('push_subscriptions').update({tz:tzName(),lang:lang()}).eq('user_id',user.id).eq('endpoint',sub.endpoint).then(()=>{});
  }catch(_){}
  render();
 }
 async function pushEnable(){
  const t=T();rem.busy=true;rem.msg='';render();
  try{
   const perm=await Notification.requestPermission();
   if(perm!=='granted'){rem.msg=t.remDenied;return}
   const res=await fetch(window.DEEN_AUTH_GATE.url.replace(/\/$/,'')+'/functions/v1/send-reminders?action=key'),{publicKey}=await res.json();
   if(!publicKey)throw Error('no key');
   const reg=await pushReg();
   const sub=(await reg.pushManager.getSubscription())||await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:b64ToBytes(publicKey)});
   const j=sub.toJSON();
   const {error}=await client.from('push_subscriptions').upsert({user_id:user.id,endpoint:sub.endpoint,p256dh:j.keys.p256dh,auth:j.keys.auth,tz:tzName(),hour:rem.hour,lang:lang()},{onConflict:'user_id,endpoint'});
   if(error)throw error;
   rem.on=true;rem.msg=t.remDone;
  }catch(_){rem.msg=t.err}
  finally{rem.busy=false;render()}
 }
 async function pushDisable(){
  rem.busy=true;render();
  try{
   const reg=await pushReg(),sub=reg&&await reg.pushManager.getSubscription();
   if(sub){await client.from('push_subscriptions').delete().eq('user_id',user.id).eq('endpoint',sub.endpoint);await sub.unsubscribe()}
   rem.on=false;rem.msg='';
  }catch(_){rem.msg=T().err}
  finally{rem.busy=false;render()}
 }
 async function pushHour(h){
  rem.hour=h;
  try{const reg=await pushReg(),sub=reg&&await reg.pushManager.getSubscription();if(sub)await client.from('push_subscriptions').update({hour:h}).eq('user_id',user.id).eq('endpoint',sub.endpoint)}catch(_){}
 }
 function pushBlock(){
  const t=T();
  if(nat()&&NT()&&!rem.busy){const c=NT().cfg();rem.on=c.on;rem.hour=c.hour}
  if(!nat()&&!pushSupported())return '<hr class="dacc-hr"><h4 class="dacc-h">'+esc(t.remind)+'</h4><p class="dacc-small">'+esc(t.remUnsup)+'</p>';
  const opts=Array.from({length:24},(_,h)=>h).map(h=>'<option value="'+h+'"'+(h===rem.hour?' selected':'')+'>'+pad2(h)+':00</option>').join('');
  return '<hr class="dacc-hr"><h4 class="dacc-h">'+esc(t.remind)+'</h4><p class="dacc-small">'+esc(t.remindSub)+'</p>'+
   '<label class="dacc-row">'+esc(t.remAt)+' <select data-acc-hour dir="ltr"'+(rem.busy?' disabled':'')+'>'+opts+'</select></label>'+
   (rem.msg?'<p class="dacc-status" role="status" aria-live="polite">'+esc(rem.msg)+'</p>':'')+
   '<div class="dacc-actions"><button type="button" class="dacc-btn'+(rem.on?' dacc-alt':'')+'" data-acc="'+(rem.on?'remOff':'remOn')+'"'+(rem.busy?' disabled':'')+'>'+esc(rem.on?t.remOff:t.remOn)+'</button></div>';
 }
 const pad2=n=>String(n).padStart(2,'0');

 /* ---------- "Don't lose your progress" card (after the first lesson, never before) ---------- */
 const SAVE_KEY='deen_save_card';
 const saveMeta=()=>{try{return JSON.parse(ls.get(SAVE_KEY)||'{}')||{}}catch(_){return {}}};
 function saveCard(){
  const host=document.getElementById('v5Return');let el=document.getElementById('dsSaveCard');
  let st=null;try{st=typeof state!=='undefined'?state:null}catch(_){}
  const m=saveMeta(),played=st&&((st.history&&st.history.length>0)||(st.completed&&st.completed.length>0));
  // After the first lesson the way to the city comes first; the account can wait for the second one.
  const early=navigator.webdriver!==true&&(Number(st?.marketMeta?.lessonsDone)||0)<2&&(Number(st?.xp)||0)<320;
  const waited=!m.at||Date.now()-m.at>3*864e5;
  const show=!!(!early&&!window.DEEN_PLACEMENT?.child?.()&&host&&st&&st.onboarded&&played&&!user&&!hasStoredSession()&&window.DEEN_AUTH_GATE?.configured?.()&&(m.n||0)<3&&waited&&!document.getElementById('dsStreakGuard'));
  if(!show){el?.remove();return}
  const t=T(),html='<b>'+esc(t.saveT)+'</b><span>'+esc(t.saveB)+'</span><div class="dsc-actions"><button type="button" class="dsc-btn" data-acc="signin">'+esc(t.saveBtn)+'</button><button type="button" class="dsc-alt" data-acc="saveLater">'+esc(t.saveLater)+'</button></div>';
  if(!el){el=document.createElement('div');el.id='dsSaveCard';el.setAttribute('role','region');innerHeight<760?host.after(el):host.before(el)}
  else if(innerHeight<760){if(el.previousElementSibling!==host)host.after(el)}else if(el.nextElementSibling!==host)host.before(el);
  if(el.dataset.sig!==html+lang()){el.dataset.sig=html+lang();el.innerHTML=html}
  el.dir=lang()==='ar'?'rtl':'ltr';
 }

 /* ---------- UI ---------- */
 function fmt(ts){try{return new Date(ts).toLocaleString(lang())}catch(_){return ''}}
 function body(){
  const t=T(),m=meta();
  if(!user)return '<p>'+esc(t.intro)+'</p><div class="dacc-actions"><button type="button" class="dacc-btn" data-acc="signin">'+esc(t.signin)+'</button></div>'+undoBlock()+(nat()?pushBlock():'');
  const msg=status==='syncing'?t.syncing:status==='err'?t.err:status==='wait'?t.cTitle:status==='ok'?t.synced:'';
  return '<p>'+esc(t.as)+' <b dir="ltr">'+esc(user.email||'')+'</b></p><p class="dacc-small">'+esc(t.last)+' '+esc(m.at?fmt(m.at):t.never)+'</p><p class="dacc-status" role="status" aria-live="polite">'+esc(msg)+'</p>'+
   '<div class="dacc-actions"><button type="button" class="dacc-btn" data-acc="sync">'+esc(t.sync)+'</button><button type="button" class="dacc-btn dacc-alt" data-acc="export">'+esc(t.exp)+'</button><button type="button" class="dacc-btn dacc-alt" data-acc="out">'+esc(t.out)+'</button><button type="button" class="dacc-btn dacc-danger" data-acc="del">'+esc(t.del)+'</button></div>'+undoBlock()+pushBlock();
 }
 function open(){
  const t=T();
  try{window.sheet?.(t.title,'<div id="daccBody">'+body()+'</div>')}catch(_){}
  hydrate();
 }
 function render(){const n=document.getElementById('daccBody');if(n)n.innerHTML=body();window.dispatchEvent(new Event('deen-account-changed'))}
 async function hydrate(){
  if(!window.DEEN_AUTH_GATE?.configured?.())return;
  if(!client&&!hasStoredSession())return;
  try{await ensureClient();const {data}=await client.auth.getSession();user=data?.session?.user||null;render();pushLoad()}catch(_){}
 }
 const hasStoredSession=()=>!!ls.get(AUTH_KEY)||/[?&#](code|access_token)=/.test(location.search+location.hash);
 // iPhone web views cannot download a file: the app's own plugin opens the share sheet (Files, Mail, AirDrop).
 const files=()=>{try{return nat()&&window.DEEN_NATIVE_PLUGIN?window.DEEN_NATIVE_PLUGIN('DeenFiles'):null}catch(_){return null}};
 async function saveFile(name,text){
  const f=files();if(f){try{await f.share({name,text});return true}catch(e){if(/cancel/i.test(String(e?.code||e?.message||'')))return true}}
  const blob=new Blob([text],{type:'application/json'}),a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),5000);return true;
 }
 window.DEEN_SAVE_FILE=saveFile;
 function download(){
  return saveFile('ilnura-data.json',JSON.stringify({exportedAt:new Date().toISOString(),email:user?.email||null,progress:snapshot()},null,1));
 }
 document.addEventListener('click',async ev=>{
  const b=ev.target.closest?.('[data-acc]');if(!b)return;const a=b.dataset.acc,t=T();
  if(a==='signin'){try{closeSheet()}catch(_){}window.DEEN_AUTH_GATE?.show?.({explicit:true});ensureClient().catch(()=>{})}
  else if(a==='saveLater'){const m=saveMeta();ls.set(SAVE_KEY,JSON.stringify({at:Date.now(),n:(m.n||0)+1}));document.getElementById('dsSaveCard')?.remove()}
  else if(a==='sync'){status='syncing';render();try{await ensureClient();if(!user){const {data}=await client.auth.getSession();user=data?.session?.user||null}lastHash='';forceAsk=true;pending=false;await reconcile()}catch(_){status='err';render()}}
  else if(a==='export')download();
  else if(a==='undo')restoreBackup();
  else if(a==='out'){/* this device only; without a connection the stored sign-in is removed here */let bad=true;try{bad=!!(await client.auth.signOut({scope:'local'}))?.error}catch(_){}if(bad){ls.del(AUTH_KEY);ls.del(AUTH_KEY+'-code-verifier');client=null}ls.del(APPLE);user=null;stopTimer();status='';render()}
  else if(a==='del'){const n=document.getElementById('daccBody');if(n)n.innerHTML='<p>'+esc(t.sure)+'</p><div class="dacc-actions"><button type="button" class="dacc-btn dacc-danger" data-acc="delYes">'+esc(t.yes)+'</button><button type="button" class="dacc-btn dacc-alt" data-acc="delNo">'+esc(t.no)+'</button></div>'}
  else if(a==='delNo')render();
  else if(a==='delYes'){
   const apple=isApple();let revoked=false;
   try{
    // Apple asks apps to end the "Sign in with Apple" link too. If that fails the account is still deleted, and the learner is told how to do it.
    const tok=ls.get(APPLE);if(apple&&tok){try{const r=await Promise.race([client.functions.invoke('revoke-apple',{body:{token:tok}}),new Promise(z=>setTimeout(()=>z(null),8000))]);revoked=r?.data?.revoked===true}catch(_){}}
    const {error}=await client.rpc('delete_my_account');if(error)throw error;
    try{await client.auth.signOut()}catch(_){}
    user=null;stopTimer();ls.del(META);ls.del(APPLE);status='';const n=document.getElementById('daccBody');if(n)n.innerHTML='<p>'+esc(t.deleted)+'</p>'+(apple&&!revoked?'<p class="dacc-small">'+esc(t.appleNote)+'</p>':'');}
   catch(_){status='err';render()}
  }
  else if(a==='remOn')(nat()?nativeEnable():pushEnable());
  else if(a==='remOff')(nat()?nativeDisable():pushDisable());
  else if(a==='useCloud')chooseCloud();
  else if(a==='useLocal')chooseLocal();
 });
 document.addEventListener('change',ev=>{const sel=ev.target.closest?.('[data-acc-hour]');if(sel)(nat()?nativeHour:pushHour)(Number(sel.value))});
 document.addEventListener('visibilitychange',()=>{if(document.hidden)push().catch(()=>{})});
 window.addEventListener('pagehide',()=>{push().catch(()=>{})});
 if(nat()){rem.on=nrem.on;rem.hour=nrem.hour}

 // Returning learner with a stored sign-in (or coming back from Google/Apple): resume quietly.
 function boot(){if(window.DEEN_AUTH_GATE?.configured?.()&&hasStoredSession())ensureClient().then(()=>client.auth.getSession()).then(({data})=>{user=data?.session?.user||null;if(user)reconcile()}).catch(()=>{})}
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',()=>setTimeout(boot,1500));else setTimeout(boot,1500);

 // ---- Second copy on the iPhone ----
 // iOS may clear a web view's storage when the phone runs out of space. The app keeps a copy of the progress in its own
 // folder; it is used only when the web storage is empty and carries no mark of an earlier start (so a reset stays a reset).
 const NATIVE='deen_cloud_native';
 async function nativeRestore(){
  const f=files();if(!f)return;
  if(ls.get(NATIVE)){return}
  try{
   const local=xpOf(snapshot());
   if(!local.onboarded&&local.xp===0){const r=await f.loadBackup();const b=r?.data?JSON.parse(r.data):null;
    if(b&&b.data&&xpOf(b.data).onboarded&&!xpOf(snapshot()).onboarded){ls.set(NATIVE,'1');if(b.lang)ls.set('deen_app_language_v1',b.lang);applyCloud(b.data);ls.del(BACKUP);reloadSoon();return}}
   ls.set(NATIVE,'1');
  }catch(_){}
 }
 let nativeSig='';
 async function nativeSave(){
  const f=files();if(!f||!ls.get(NATIVE)||status==='reload')return;const snap=snapshot();if(!xpOf(snap).onboarded)return;
  const s=sigOf(snap);if(s===nativeSig)return;
  try{await f.saveBackup({data:JSON.stringify({at:Date.now(),lang:ls.get('deen_app_language_v1'),data:snap})});nativeSig=s}catch(_){}
 }
 nativeRestore();setInterval(nativeSave,60000);document.addEventListener('visibilitychange',()=>{if(document.hidden)nativeSave()});

 // ---- Error log ----
 // Unexpected script errors are reported without any personal data (message, place, app version, language, iPhone or web):
 // at most 5 a day per device, each message once.
 const ERR='deen_dev_errlog';
 function logError(msg,place){
  try{
   if(!nat()&&/^(localhost|127\.|\[::1\]|app\.test)/.test(location.hostname)&&!window.__DEEN_TEST_ERRLOG__)return;
   msg=String(msg||'').replace(/https?:\/\/\S+|capacitor:\/\/\S+/g,'<url>').replace(/[\w.+-]+@[\w.-]+/g,'<mail>').slice(0,300);if(!msg||/ResizeObserver|Script error|AbortError|Load failed|Failed to fetch|NetworkError/i.test(msg))return;
   const day=new Date().toDateString();let q={};try{q=JSON.parse(ls.get(ERR)||'{}')}catch(_){}if(q.day!==day)q={day,seen:[]};
   if(q.seen.length>=5||q.seen.includes(msg))return;q.seen.push(msg);ls.set(ERR,JSON.stringify(q));
   const g=window.DEEN_AUTH_GATE;if(!g?.configured?.()||!navigator.onLine)return;
   g.sdk().then(c=>c.from('app_errors').insert({message:msg,place:String(place||'').replace(/^.*\/\/[^/]*/,'').slice(0,200)||null,app_build:String(window.DEEN_BUILD||'').slice(0,40)||null,lang:lang(),platform:nat()?'ios':'web'})).catch(()=>{});
  }catch(_){}
 }
 window.addEventListener('error',e=>{if(e?.message)logError(e.message,(e.filename||'')+':'+(e.lineno||0)+':'+(e.colno||0))});
 window.addEventListener('unhandledrejection',e=>{const x=e?.reason;logError(x?.message||x,String(x?.stack||'').split('\n')[1]||'')});

 setInterval(()=>{try{saveCard()}catch(_){}},2000);
 window.DEEN_ACCOUNT=Object.freeze({
  open,label:()=>T().label,signedIn:()=>!!user,working:()=>busy||!user&&hasStoredSession(),offered:()=>{const m=saveMeta();ls.set(SAVE_KEY,JSON.stringify({n:(m.n||0)+1,at:Date.now()}))},email:()=>user?.email||'',
  onSignedIn:()=>{ensureClient().then(()=>client.auth.getSession()).then(({data})=>{user=data?.session?.user||null;if(user)reconcile()}).catch(()=>{})},
  // For the resets of the developer panel. wipe: the copy in the account is deleted and nothing is sent any more (the page is
  // loaded again after it); force: the progress on this device replaces the copy, although it is smaller.
  wipe:async()=>{if(!user||!client)return false;stopTimer();const was=busy;busy=true;const {error}=await client.from(TABLE).delete().eq('user_id',user.id);if(error){busy=was;startTimer();return false}return true},
  force:async()=>{if(!user||!client)return false;for(let i=0;i<20&&busy;i++)await new Promise(r=>setTimeout(r,250));if(busy)return false;busy=true;try{return await upload(await fetchRow())==='ok'}catch(_){return false}finally{busy=false}},
  _keys:keys,_snapshot:snapshot,version:'account-v1'
 });
 // Small, self-contained styling for the sheet content.
 const st=document.createElement('style');st.textContent='#dsSaveCard{display:grid;gap:6px;margin:10px 14px;padding:14px;border-radius:16px;background:rgba(226,185,95,.08);border:1.5px solid rgba(226,185,95,.38)}#dsSaveCard b{font-size:1rem}#dsSaveCard span{opacity:.85;font-size:.88rem;line-height:1.4}#dsSaveCard .dsc-actions{display:flex;gap:10px;align-items:center;margin-top:6px}#dsSaveCard .dsc-btn{min-height:40px;border-radius:12px;border:0;padding:0 16px;font:inherit;font-weight:800;background:linear-gradient(180deg,#f2cf84,#e2b95f);color:#16122f;cursor:pointer}#dsSaveCard .dsc-alt{background:none;border:0;color:inherit;opacity:.7;font:inherit;text-decoration:underline;cursor:pointer;min-height:40px}.dacc-actions{display:grid;gap:10px;margin-top:14px}.dacc-btn{min-height:48px;border-radius:14px;border:0;padding:0 16px;font:inherit;font-weight:800;background:linear-gradient(180deg,#f2cf84,#e2b95f);color:#16122f;box-shadow:0 3px 0 #a9823a;cursor:pointer}.dacc-alt{background:transparent;border:2px solid rgba(226,185,95,.6);color:#f2cf84;box-shadow:none;opacity:1}.dacc-danger{background:#d93f3f}.dacc-small{opacity:.7;font-size:.9em}.dacc-status{min-height:1.2em;font-weight:700}.dacc-hr{border:0;border-top:1px solid currentColor;opacity:.2;margin:18px 0 12px}.dacc-h{margin:0 0 4px}.dacc-row{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-top:10px;font-weight:700}.dacc-row select{min-height:40px;border-radius:10px;padding:0 10px;font:inherit}';
 document.head.appendChild(st);
})();

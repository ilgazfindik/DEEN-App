/* DEEN auth entry. Only a PUBLIC Supabase URL and publishable key belong here.
   Never add a service_role key or OAuth client secret to browser code. */
(()=>{
 'use strict';
 if(window.DEEN_AUTH_GATE)return;
 const CONFIG={url:'https://swlipzpxlyzemqxyhdho.supabase.co',publishableKey:'sb_publishable_c2wpZMs3K6Rw37OWMdSOiA_RMLneSln'}; // Public values only (project URL + publishable key). Never put a service_role key here.
 const SDK_FILE='./assets/vendor/supabase-js-2.81.1.js',SDK_SRI='sha384-qmLe2vls59SnfpN2OJ/tjAASSNP+R7nmj+MyytoaCmVRjJbVGsUaFkxJW4jGpaqh';
 const strings={
  tr:['Hesabınla öğrenmeye devam et','Kayıt ol veya hesabına giriş yap.','Google ile devam et','Apple ile devam et','E-posta ile devam et','Kayıt ol','Giriş yap','Şifremi unuttum','E-posta adresi','Şifre (en az 8 karakter)','E-posta ile kayıt ol','Giriş yap','Şifre yenileme bağlantısı gönder','Misafir olarak devam et','Misafir olarak devam edersen ilerlemen yalnızca bu cihazda saklanır.','Hesap sistemi henüz etkinleştirilmedi. Misafir olarak devam edebilirsin.','Doğrulama bağlantısı için e-postanı kontrol et.','Varsa şifre yenileme bağlantısı e-postana gönderildi.','Geçerli bir e-posta ve en az 8 karakterli şifre gir.','İşlem tamamlanamadı. Tekrar dene.','Bağlanılıyor…','Geri','13 yaşından küçüksen hesabı ebeveynin veya yasal vasin açmalıdır.','{email} adresine bir onay e-postası gönderdik. E-postadaki bağlantıya dokun; uygulama açılır ve girişin tamamlanır. E-postada kod varsa buraya da yazabilirsin.','Doğrulama kodu','Doğrula ve devam et','Kodu tekrar gönder','Kod yanlış ya da süresi dolmuş. Tekrar dene.','Yeni kod gönderildi.','Yeni şifre (en az 8 karakter)','Şifreyi değiştir ve giriş yap','Giriş iptal edildi.','Hesabın onaylandı, giriş yapıldı.','Bağlantının süresi dolmuş ya da geçersiz. Yeniden dene.','Yeni şifreni belirle.','Bu şifre daha önce bir veri sızıntısında görülmüş. Güvenliğin için başka bir şifre seç.','E-posta veya şifre yanlış.','{email} adresine şifre yenileme e-postası gönderdik. E-postadaki kodu ve yeni şifreni yaz ya da bağlantıya dokun.'],
  ar:['تابع التعلّم بحسابك','أنشئ حسابًا أو سجّل الدخول.','المتابعة باستخدام Google','المتابعة باستخدام Apple','المتابعة بالبريد الإلكتروني','إنشاء حساب','تسجيل الدخول','نسيت كلمة المرور','البريد الإلكتروني','كلمة المرور (8 أحرف على الأقل)','التسجيل بالبريد الإلكتروني','تسجيل الدخول','إرسال رابط إعادة التعيين','المتابعة كضيف','إن تابعت كضيف فسيبقى تقدّمك على هذا الجهاز فقط.','خدمة الحسابات غير مفعّلة بعد. يمكنك المتابعة كضيف.','تحقق من بريدك الإلكتروني وأكّد التسجيل.','تحقق من بريدك الإلكتروني للحصول على رابط إعادة التعيين.','أدخل بريدًا صحيحًا وكلمة مرور من 8 أحرف على الأقل.','تعذّر إكمال العملية. حاول مجددًا.','جارٍ الاتصال…','رجوع','إذا كان عمرك أقل من 13 عامًا، يجب على أحد والديك أو وصيك إنشاء الحساب.','أرسلنا رسالة تأكيد إلى {email}. اضغط الرابط في الرسالة ليُفتح التطبيق ويكتمل دخولك. وإن كان في الرسالة رمز فيمكنك كتابته هنا.','رمز التحقق','تحقّق وتابع','إعادة إرسال الرمز','الرمز غير صحيح أو انتهت صلاحيته. حاول مجددًا.','تم إرسال رمز جديد.','كلمة مرور جديدة (8 أحرف على الأقل)','غيّر كلمة المرور وسجّل الدخول','تم إلغاء تسجيل الدخول.','تم تأكيد حسابك وتسجيل دخولك.','انتهت صلاحية الرابط أو أنه غير صالح. حاول مجددًا.','عيّن كلمة مرور جديدة.','ظهرت كلمة المرور هذه في تسريب بيانات سابق. اختر كلمة مرور أخرى لحمايتك.','البريد الإلكتروني أو كلمة المرور غير صحيحة.','أرسلنا رسالة إعادة تعيين كلمة المرور إلى {email}. اكتب الرمز وكلمة المرور الجديدة، أو اضغط الرابط في الرسالة.'],
  en:['Continue learning with an account','Create an account or sign in to Ilnura.','Continue with Google','Continue with Apple','Continue with email','Create account','Sign in','Forgot password?','Email address','Password (at least 8 characters)','Sign up with email','Sign in','Send password reset link','Continue as guest','If you continue as a guest, your progress stays on this device only.','Account sign-in is not configured yet. You can continue as a guest.','Check your inbox and confirm your email to finish signing up.','Check your inbox for a reset link, if one was sent.','Enter a valid email and password of at least 8 characters.','Could not complete the request. Please try again.','Connecting…','Back','If you are under 13, a parent or legal guardian must create the account.','We sent a confirmation email to {email}. Tap the link in it: the app opens and finishes signing you in. If the email has a code, you can also type it here.','Verification code','Verify and continue','Send the code again','The code is wrong or has expired. Try again.','A new code was sent.','New password (at least 8 characters)','Change password and sign in','Sign-in was cancelled.','Your account is confirmed and you are signed in.','The link has expired or is invalid. Try again.','Choose your new password.','This password has appeared in a data breach. Choose a different one to stay safe.','The email or password is wrong.','We sent a password reset email to {email}. Type the code from it with your new password, or tap the link.'],
  de:['Lerne mit deinem Konto weiter','Erstelle ein Konto oder melde dich an.','Mit Google fortfahren','Mit Apple fortfahren','Mit E-Mail fortfahren','Konto erstellen','Anmelden','Passwort vergessen?','E-Mail-Adresse','Passwort (mindestens 8 Zeichen)','Mit E-Mail registrieren','Anmelden','Link zum Zurücksetzen senden','Als Gast fortfahren','Wenn du als Gast weitermachst, bleibt dein Fortschritt nur auf diesem Gerät.','Die Kontoanmeldung ist noch nicht eingerichtet. Du kannst als Gast fortfahren.','Bitte bestätige deine E-Mail-Adresse, um die Registrierung abzuschließen.','Prüfe dein E-Mail-Postfach auf einen Link zum Zurücksetzen.','Gib eine gültige E-Mail-Adresse und ein Passwort mit mindestens 8 Zeichen ein.','Der Vorgang konnte nicht abgeschlossen werden. Versuche es erneut.','Verbindung wird hergestellt…','Zurück','Unter 13 Jahren muss ein Elternteil oder Erziehungsberechtigter das Konto erstellen.','Wir haben eine Bestätigungs-E-Mail an {email} gesendet. Tippe auf den Link darin: Die App öffnet sich und meldet dich an. Enthält die E-Mail einen Code, kannst du ihn auch hier eingeben.','Bestätigungscode','Bestätigen und weiter','Code erneut senden','Der Code ist falsch oder abgelaufen. Versuche es erneut.','Ein neuer Code wurde gesendet.','Neues Passwort (mindestens 8 Zeichen)','Passwort ändern und anmelden','Die Anmeldung wurde abgebrochen.','Dein Konto ist bestätigt und du bist angemeldet.','Der Link ist abgelaufen oder ungültig. Versuche es erneut.','Lege dein neues Passwort fest.','Dieses Passwort tauchte bereits in einem Datenleck auf. Wähle zu deiner Sicherheit ein anderes.','E-Mail-Adresse oder Passwort ist falsch.','Wir haben eine E-Mail zum Zurücksetzen an {email} gesendet. Gib den Code und dein neues Passwort ein oder tippe auf den Link.'],
  fr:['Apprends avec ton compte','Crée un compte ou connecte-toi à Ilnura.','Continuer avec Google','Continuer avec Apple','Continuer avec une adresse e-mail','Créer un compte','Se connecter','Mot de passe oublié ?','Adresse e-mail','Mot de passe (8 caractères minimum)','Créer un compte par e-mail','Se connecter','Envoyer un lien de réinitialisation','Continuer en tant qu’invité','Si tu continues en invité, ta progression reste uniquement sur cet appareil.','La connexion aux comptes n’est pas encore configurée. Tu peux continuer en tant qu’invité.','Consulte ta boîte mail et confirme ton adresse pour terminer ton inscription.','Consulte tes e-mails pour un lien de réinitialisation, s’il a été envoyé.','Saisis une adresse valide et un mot de passe de 8 caractères minimum.','Impossible de terminer la demande. Réessaie.','Connexion en cours…','Retour','Si tu as moins de 13 ans, un parent ou responsable légal doit créer le compte.','Nous avons envoyé un e-mail de confirmation à {email}. Touche le lien qu’il contient : l’app s’ouvre et termine ta connexion. Si l’e-mail contient un code, tu peux aussi le saisir ici.','Code de vérification','Vérifier et continuer','Renvoyer le code','Le code est incorrect ou a expiré. Réessaie.','Un nouveau code a été envoyé.','Nouveau mot de passe (8 caractères minimum)','Changer le mot de passe et se connecter','La connexion a été annulée.','Ton compte est confirmé et tu es connecté.','Le lien a expiré ou n’est pas valide. Réessaie.','Choisis ton nouveau mot de passe.','Ce mot de passe est apparu dans une fuite de données. Choisis-en un autre pour ta sécurité.','L’adresse e-mail ou le mot de passe est incorrect.','Nous avons envoyé un e-mail de réinitialisation à {email}. Saisis le code et ton nouveau mot de passe, ou touche le lien.']
 };
 const lang=()=>window.DEEN_APP_LOCALE?.get?.()||'tr';
 // Heading of the one-time offer right after the first set-up ({explicit:true,first:true}, opened by placement.js).
 const FIRST={tr:['İlerlemeni kaydet','Hesabınla gir, derslerin yedeklensin ve her cihazda devam et. Zaten hesabın varsa kaldığın yerden sürer.'],en:['Save your progress','Sign in to back up your lessons and continue on any device. Already have an account? You carry on where you left off.'],de:['Sichere deinen Fortschritt','Melde dich an, damit deine Lektionen gesichert sind und du auf jedem Gerät weiterlernen kannst. Hast du schon ein Konto, geht es dort weiter, wo du aufgehört hast.'],fr:['Sauvegarde ta progression','Connecte-toi pour sauvegarder tes leçons et continuer sur tous tes appareils. Tu as déjà un compte ? Tu reprends là où tu t’étais arrêté.'],ar:['احفظ تقدّمك','سجّل الدخول لحفظ دروسك ومتابعتها على أي جهاز. إن كان لديك حساب فستكمل من حيث توقفت.']};
 // Consent line with links to the public pages (they open in a new tab, so they also work over this full-screen gate).
 function legalNote(){
  const L=window.DEEN_LEGAL;if(!L)return '';
  const l=lang(),u=L.ui[l]||L.ui.tr,q='?lang='+encodeURIComponent(l),
   // The iPhone app hands new-tab links to Safari, which cannot open the app's own files.
   base=inApp()?'https://ilgazfindik.github.io/DEEN-App/legal/':'./legal/';
  return '<p class="da-note">'+escape(u.consent)+'<br><a href="'+base+'terms.html'+q+'" target="_blank" rel="noopener">'+escape(u.terms)+'</a> · <a href="'+base+'privacy.html'+q+'" target="_blank" rel="noopener">'+escape(u.privacy)+'</a></p>';
 }
 const T=i=>(strings[lang()]||strings.en)[i];
 // Leaked-password check (Have I Been Pwned range API, k-anonymity): only the first 5 hex characters of the
 // password's SHA-1 leave the device. Network trouble never blocks sign-up: it then answers "not found".
 async function pwned(password){
  try{
   if(!window.crypto?.subtle||!password)return false;
   const buf=await crypto.subtle.digest('SHA-1',new TextEncoder().encode(password));
   const hex=[...new Uint8Array(buf)].map(b=>b.toString(16).padStart(2,'0')).join('').toUpperCase();
   const ctl=new AbortController(),timer=setTimeout(()=>ctl.abort(),4000);
   const res=await fetch('https://api.pwnedpasswords.com/range/'+hex.slice(0,5),{headers:{'Add-Padding':'true'},signal:ctl.signal,cache:'no-store'}).finally(()=>clearTimeout(timer));
   if(!res.ok)return false;
   const rest=hex.slice(5);
   return (await res.text()).split('\n').some(line=>{const [h,c]=line.trim().split(':');return h===rest&&Number(c)>0});
  }catch(_){return false}
 }
 window.DEEN_AUTH_PWNED=pwned;
 const escape=s=>String(s||'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const configured=()=>/^https:\/\/[a-z0-9.-]+\.supabase\.co\/?$/.test(CONFIG.url)&&/^(sb_publishable_|eyJ)/.test(CONFIG.publishableKey);
 // Inline vectors keep provider marks crisp without external assets or SDK dependencies.
 // Decorative to assistive technology: button labels already announce the action.
 const authIcons=Object.freeze({
  google:'<svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false"><path fill="#4285F4" d="M21.35 12.25c0-.76-.07-1.48-.19-2.18H12v4.12h5.23a4.47 4.47 0 0 1-1.95 2.93v2.43h3.16c1.85-1.7 2.91-4.21 2.91-7.3z"/><path fill="#34A853" d="M12 21.5c2.64 0 4.86-.88 6.48-2.38l-3.16-2.44a5.89 5.89 0 0 1-8.77-3.09H3.29v2.5A9.79 9.79 0 0 0 12 21.5z"/><path fill="#FBBC05" d="M6.55 13.59A5.84 5.84 0 0 1 6.25 12c0-.55.1-1.09.3-1.59v-2.5H3.29a9.55 9.55 0 0 0 0 8.18l3.26-2.5z"/><path fill="#EA4335" d="M12 6.11c1.44 0 2.73.49 3.74 1.46l2.8-2.8A9.36 9.36 0 0 0 12 2.5a9.79 9.79 0 0 0-8.71 5.41l3.26 2.5a5.82 5.82 0 0 1 5.45-4.3z"/></svg>',
  apple:'<svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false"><path fill="currentColor" d="M17.6 12.6c0-2.1 1.7-3.1 1.8-3.2-1-1.5-2.6-1.7-3.1-1.7-1.3-.1-2.6.8-3.2.8s-1.6-.8-2.6-.8c-1.4 0-2.7.8-3.4 2-1.5 2.5-.4 6.2 1 8.2.7 1 1.5 2.1 2.5 2.1s1.3-.7 2.6-.7 1.6.7 2.7.7 1.8-1 2.5-2.1a9.1 9.1 0 0 0 1.1-2.1c-.1 0-2.8-1.1-2.8-4.2zM15.7 6.3c.6-.7 1.1-1.8 1-2.8-.9 0-2 .6-2.7 1.4-.6.7-1.1 1.7-1 2.7 1 .1 2.1-.5 2.7-1.3z"/></svg>',
  email:'<svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m4 7 8 6 8-6"/></svg>'
 });
 const socialButton=(provider,label)=>'<button type="button" class="da-provider da-'+provider+'" data-social="'+provider+'"><span class="da-provider-icon">'+authIcons[provider]+'</span><span class="da-provider-label">'+escape(label)+'</span><span class="da-provider-spacer" aria-hidden="true"></span></button>';
 let root=null,client=null,loading=null,busy=false;
 // In the iPhone app the page runs at capacitor://localhost, which Supabase cannot send anyone back to: links and provider
 // sign-ins used to land on the public website. There, providers open in Apple's in-app sign-in sheet (DeenAuth plugin,
 // ios/App/App/AuthSession.swift) and come back on ilnura://auth-callback; email uses a code typed into the app.
 const NATIVE_CALLBACK='ilnura://auth-callback';
 const nativeAuth=()=>{try{return window.DEEN_NATIVE_PLUGIN?.('DeenAuth')||null}catch(_){return null}};
 const inApp=()=>{try{const C=window.Capacitor;return !!(C&&(C.isNativePlatform?C.isNativePlatform():C.getPlatform&&C.getPlatform()!=='web'))}catch(_){return false}};
 const webReturn=()=>/^https?:$/.test(location.protocol)?location.origin+location.pathname:undefined;
 // Where Supabase's email links (confirm, reset) send the learner: back into the app when signing up in the app.
 const emailReturn=()=>inApp()&&nativeAuth()?NATIVE_CALLBACK:webReturn();
 const RECOVERY='deen_auth_recovery';
 async function sdk(){
  if(!configured())throw Error('AUTH_NOT_CONFIGURED');
  if(client)return client;
  if(loading)return loading;
  loading=new Promise((resolve,reject)=>{
   const init=()=>{
    try{client=window.supabase.createClient(CONFIG.url,CONFIG.publishableKey,{auth:{flowType:'pkce',detectSessionInUrl:true,persistSession:true,autoRefreshToken:true,storageKey:'deen-auth-v2'}});resolve(client);}
    catch(e){reject(e)}
   };
   if(window.supabase?.createClient)return init();
   const script=document.createElement('script');
   // Served from this site (hash-pinned), so no third-party CDN ever sees the learner.
   script.src=SDK_FILE;script.integrity=SDK_SRI;script.crossOrigin='anonymous';script.onload=init;script.onerror=()=>reject(Error('AUTH_SDK_LOAD_FAILED'));
   document.head.appendChild(script);
  }).catch(e=>{loading=null;throw e});
  return loading;
 }
 let provCache=null;
 // Which sign-in methods the project really has enabled (so the screen never offers a dead button).
 function providers(){
  if(provCache)return provCache;
  provCache=fetch(CONFIG.url.replace(/\/$/,'')+'/auth/v1/settings',{headers:{apikey:CONFIG.publishableKey}}).then(r=>r.ok?r.json():Promise.reject(Error('settings '+r.status))).then(j=>{
   const e=j?.external||{};return {google:!!e.google,apple:!!e.apple,email:e.email!==false};
  }).catch(()=>{provCache=null;return {google:false,apple:false,email:true,unknown:true}});
  return provCache;
 }
 function close(){root?.remove();root=null;busy=false;const phone=document.querySelector('.phone');if(phone)phone.inert=!!document.getElementById('v998Onboarding');}
 // First run goes straight into the game (no sign-in wall before the learner has tried a lesson); the account offer comes later.
 // The sign-in screen only opens when asked for explicitly ({explicit:true}) or in the ?previewAccount=1 preview.
 function show(opts){
  // No account in the child (8-12) profile; whoever asks for one is told why.
  if(opts?.explicit&&window.DEEN_PLACEMENT?.child?.()){try{toast(window.DEEN_PLACEMENT.childNote())}catch(_){}return false}
  if(!(opts&&opts.explicit)&&new URLSearchParams(location.search).get('previewAccount')!=='1'){
   // Accounts are not live yet: no screen of disabled buttons; onboarding starts at the name step
   // (the welcome screen has already greeted the learner).
   // The engine may still draw its own welcome step after this; the design layer moves past it once.
   window.__DEEN_SKIP_ONBOARDING_INTRO__=true;
   const onboarding=window.DEEN_PREMIUM_ONBOARDING;
   if(!state.onboarded&&onboarding?.render){document.getElementById('v998Onboarding')?.remove();onboarding.render(1);}
   return null;
  }
  close();let mode=opts&&opts.mode==='newpass'?'newpass':'choice',completed=false,prov=null,email='';
  const pane=document.createElement('section');root=pane;
  pane.id='deenAccountGate';pane.setAttribute('role','dialog');pane.setAttribute('aria-modal','true');pane.lang=lang();pane.dir=lang()==='ar'?'rtl':'ltr';pane.setAttribute('aria-label',T(0));
  const phone=document.querySelector('.phone');if(phone)phone.inert=true;
  const onward=()=>{
   if(completed)return;completed=true;close();
   const onboarding=window.DEEN_PREMIUM_ONBOARDING;
   if(!state.onboarded&&onboarding?.render){document.getElementById('v998Onboarding')?.remove();onboarding.render(0);}
  };
  const say=message=>{const node=pane.querySelector('.da-status');if(node)node.textContent=message||''};
  const lock=value=>{busy=value;pane.querySelectorAll('button,input').forEach(el=>{if(!el.classList.contains('da-guest'))el.disabled=value})};
  function render(){
   const F=opts?.first&&mode==='choice'?FIRST[lang()]||FIRST.en:null;
   pane.innerHTML='<div class="da-panel"><div class="da-brand">ilnura</div><h1>'+escape(F?F[0]:T(0))+'</h1><p>'+escape(F?F[1]:T(1))+'</p>'+
    (mode==='newpass'?'<p class="da-code-note">'+escape(T(34))+'</p><form novalidate class="da-newpass-form"><label>'+escape(T(29))+'<input type="password" name="password" minlength="8" autocomplete="new-password" required></label><button type="submit" class="da-submit">'+escape(T(30))+'</button></form>':
     mode==='verify'||mode==='recover'?'<button class="da-back" type="button">'+escape(T(21))+'</button><p class="da-code-note">'+escape(T(mode==='recover'?37:23).replace('{email}',email))+'</p><form novalidate class="da-code-form"><label>'+escape(T(24))+'<input type="text" name="code" inputmode="numeric" autocomplete="one-time-code" pattern="[0-9]*" maxlength="10" required></label>'+
     (mode==='recover'?'<label>'+escape(T(29))+'<input type="password" name="password" minlength="8" autocomplete="new-password" required></label>':'')+
     '<button type="submit" class="da-submit">'+escape(T(mode==='recover'?30:25))+'</button></form><button type="button" class="da-resend">'+escape(T(26))+'</button>':
     mode==='choice'?'<div class="da-actions">'+(prov?.google?socialButton('google',T(2)):'')+(prov?.apple?socialButton('apple',T(3)):'')+(prov&&prov.email===false?'':'<button type="button" class="da-provider da-email"><span class="da-provider-icon">'+authIcons.email+'</span><span class="da-provider-label">'+escape(T(4))+'</span><span class="da-provider-spacer" aria-hidden="true"></span></button>')+'</div>':
     '<button class="da-back" type="button">'+escape(T(21))+'</button><div class="da-tabs"><button type="button" data-mode="signup" aria-pressed="'+(mode==='signup')+'">'+escape(T(5))+'</button><button type="button" data-mode="signin" aria-pressed="'+(mode==='signin')+'">'+escape(T(6))+'</button></div><form novalidate><label>'+escape(T(8))+'<input type="email" name="email" inputmode="email" autocomplete="email" maxlength="254" required></label>'+
     (mode==='reset'?'':'<label>'+escape(T(9))+'<input type="password" name="password" minlength="8" autocomplete="'+(mode==='signup'?'new-password':'current-password')+'" required></label>')+
     '<button type="submit" class="da-submit">'+escape(T(mode==='signup'?10:mode==='reset'?12:11))+'</button></form>'+(mode==='reset'?'':'<button type="button" class="da-reset">'+escape(T(7))+'</button>'))+
     '<div class="da-status" role="status" aria-live="polite"></div><button class="da-guest" type="button">'+escape(T(13))+'</button><p class="da-note">'+escape(T(14))+'</p><p class="da-note">'+escape(T(22))+'</p>'+legalNote()+'</div>';
   pane.querySelector('.da-guest').onclick=onward;
   pane.querySelector('.da-email')?.addEventListener('click',()=>{mode='signup';render()});
   pane.querySelector('.da-back')?.addEventListener('click',()=>{mode=mode==='verify'?'signup':mode==='recover'?'reset':'choice';render()});
   pane.querySelector('.da-resend')?.addEventListener('click',async()=>{
    if(busy||!email)return;lock(true);say(T(20));
    try{const api=await sdk();const r=mode==='recover'?await api.auth.resetPasswordForEmail(email,{redirectTo:emailReturn()}):await api.auth.resend({type:'signup',email,options:{emailRedirectTo:emailReturn()}});if(r.error)throw r.error;say(T(28))}
    catch(_){say(T(19))}finally{if(pane.isConnected)lock(false)}
   });
   pane.querySelector('.da-reset')?.addEventListener('click',()=>{mode='reset';render()});
   pane.querySelectorAll('[data-mode]').forEach(b=>b.onclick=()=>{mode=b.dataset.mode;render()});
   pane.querySelectorAll('[data-social]').forEach(b=>b.onclick=async()=>{
    if(busy)return;
    if(!configured()){say(T(15));return}
    lock(true);say(T(20));
    try{
     const api=await sdk(),provider=b.dataset.social,plugin=inApp()?nativeAuth():null;
     if(plugin){
      const {data,error}=await api.auth.signInWithOAuth({provider,options:{redirectTo:NATIVE_CALLBACK,skipBrowserRedirect:true}});
      if(error||!data?.url)throw error||Error('NO_URL');
      let back;
      try{back=await plugin.webAuth({url:data.url,scheme:'ilnura'})}
      catch(e){if(String(e?.code||e?.message||'').includes('cancel')){say(T(31));lock(false);return}
       // An older app build without the plugin: fall back to the old full-page redirect.
       if(/not implemented|unimplemented/i.test(String(e?.message||e))){location.href=data.url;return}throw e}
      const u=new URL(back.url),q=new URLSearchParams(u.search),h=new URLSearchParams(u.hash.replace(/^#/,''));
      const code=q.get('code');
      if(code){const r=await api.auth.exchangeCodeForSession(code);if(r.error)throw r.error}
      else if(h.get('access_token')){const r=await api.auth.setSession({access_token:h.get('access_token'),refresh_token:h.get('refresh_token')||''});if(r.error)throw r.error}
      else throw Error(q.get('error_description')||h.get('error_description')||'NO_CODE');
      window.DEEN_ACCOUNT?.onSignedIn?.();onward();return;
     }
     const {error}=await api.auth.signInWithOAuth({provider,options:{redirectTo:webReturn()}});if(error)throw error;
    }
    catch(_){say(T(19));lock(false)}
   });
   const signedIn=()=>{window.DEEN_ACCOUNT?.onSignedIn?.();onward()};
   pane.querySelector('form.da-code-form')?.addEventListener('submit',async event=>{
    event.preventDefault();if(busy)return;
    const form=event.currentTarget,code=form.querySelector('[name="code"]').value.replace(/\s+/g,''),password=form.querySelector('[name="password"]')?.value||'';
    if(!/^\d{6,10}$/.test(code)||(mode==='recover'&&password.length<8)){say(T(mode==='recover'&&password.length<8?18:27));return}
    lock(true);say(T(20));
    try{
     if(mode==='recover'&&await pwned(password)){say(T(35));return}
     const api=await sdk();
     const r=await api.auth.verifyOtp({email,token:code,type:mode==='recover'?'recovery':'signup'});
     if(r.error||!r.data?.session){say(T(27));return}
     if(mode==='recover'){const u=await api.auth.updateUser({password});if(u.error)throw u.error;try{localStorage.removeItem(RECOVERY)}catch(_){}}
     signedIn();
    }catch(_){say(T(19))}finally{if(pane.isConnected)lock(false)}
   });
   pane.querySelector('form.da-newpass-form')?.addEventListener('submit',async event=>{
    event.preventDefault();if(busy)return;
    const password=event.currentTarget.querySelector('[name="password"]').value;
    if(password.length<8){say(T(18));return}
    lock(true);say(T(20));
    try{if(await pwned(password)){say(T(35));return}const api=await sdk();const u=await api.auth.updateUser({password});if(u.error)throw u.error;try{localStorage.removeItem(RECOVERY)}catch(_){}signedIn()}
    catch(_){say(T(19))}finally{if(pane.isConnected)lock(false)}
   });
   pane.querySelector('form:not(.da-code-form):not(.da-newpass-form)')?.addEventListener('submit',async event=>{
    event.preventDefault();if(busy)return;
    if(!configured()){say(T(15));return}
    const form=event.currentTarget;
    email=form.querySelector('[name="email"]').value.trim();const password=form.querySelector('[name="password"]')?.value||'';
    if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)||(mode!=='reset'&&password.length<8)){say(T(18));return}
    lock(true);say(T(20));
    try{
     if(mode==='signup'&&await pwned(password)){say(T(35));return}
     const api=await sdk(),returnTo=emailReturn();
     try{mode==='reset'?localStorage.setItem(RECOVERY,String(Date.now())):localStorage.removeItem(RECOVERY)}catch(_){}
     const result=mode==='signup'?await api.auth.signUp({email,password,options:{emailRedirectTo:returnTo}}):mode==='reset'?await api.auth.resetPasswordForEmail(email,{redirectTo:returnTo}):await api.auth.signInWithPassword({email,password});
     if(result.error){
      // Signed up earlier but never confirmed: send a fresh code and ask for it here.
      if(mode==='signin'&&/not confirmed/i.test(result.error.message||'')){await api.auth.resend({type:'signup',email,options:{emailRedirectTo:returnTo}});mode='verify';render();return}
      throw result.error;
     }
     if(mode==='reset'){mode='recover';render();return}
     if(result.data?.session){signedIn();return}
     mode='verify';render();
    }catch(e){say(T(/invalid login credentials/i.test(e?.message||'')?36:19))}finally{if(pane.isConnected)lock(false)}
   });
   if(!configured())say(T(15));
  }
  document.body.appendChild(pane);render();pane.tabIndex=-1;pane.focus();
  if(configured())providers().then(p=>{prov=p;if(pane.isConnected&&mode==='choice')render()});
  // Already signed in: go on — except on the new-password step after a reset link, which needs that session.
  if(configured()&&mode!=='newpass')sdk().then(api=>api.auth.getSession()).then(({data})=>{if(data?.session&&pane.isConnected)onward()}).catch(()=>{});
  return pane;
 }
 // An email link (sign-up confirmation or password reset) opened the app on ilnura://auth-callback?code=...: finish it here.
 const handled=new Set();
 function note(text){try{if(root){const n=root.querySelector('.da-status');if(n){n.textContent=text;return}}toast(text)}catch(_){}}
 async function openLink(raw){
  if(!raw||handled.has(raw)||!/^ilnura:\/\/auth-callback/.test(raw))return false;handled.add(raw);
  if(!configured())return false;
  const u=new URL(raw),q=new URLSearchParams(u.search),h=new URLSearchParams(u.hash.replace(/^#/,''));
  try{
   const api=await sdk();let r;
   // Only a PKCE code: it can be exchanged only with the verifier this app stored when it started the flow. Bare tokens in
   // the link (#access_token=...) are refused, otherwise any link could silently sign the learner into someone else's account.
   if(q.get('code'))r=await api.auth.exchangeCodeForSession(q.get('code'));
   else{note(T(33));return false}
   if(r.error)throw r.error;
   let recovering=false;try{const at=Number(localStorage.getItem(RECOVERY)||0);recovering=h.get('type')==='recovery'||q.get('type')==='recovery'||(at&&Date.now()-at<3600e3)}catch(_){}
   window.DEEN_ACCOUNT?.onSignedIn?.();
   if(recovering){show({explicit:true,mode:'newpass'});return true}
   close();try{toast(T(32))}catch(_){}
   return true;
  }catch(_){note(T(33));return false}
 }
 function listenLinks(){
  if(!inApp())return;const plugin=nativeAuth();if(!plugin)return;
  try{plugin.addListener('url',e=>openLink(e&&e.url))}catch(_){}
  try{Promise.resolve(plugin.pendingURL()).then(r=>openLink(r&&r.url)).catch(()=>{})}catch(_){}
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',listenLinks,{once:true});else setTimeout(listenLinks,0);
 window.DEEN_AUTH_GATE=Object.freeze({show,close,configured,sdk,providers,openLink,url:CONFIG.url,version:'auth-gate-v3'});
})();

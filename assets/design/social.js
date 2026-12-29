/* Social and daily layer: Daily Question (same 5 questions for everyone, shareable grid), weekly League (Supabase),
   Halka (small group with a shared weekly goal), monthly Season path (Hijri month), companion growth stages and the
   companion's end-of-lesson note. Everything works offline except the League and Halka, which only sync one number
   (this week's XP) when the player is signed in. Uses only the engine's public globals. */
(()=>{
 'use strict';
 if(window.DEEN_SOCIAL)return;

 const L={
  tr:{sure:'Emin misin? Ayrılmak için tekrar dokun',lgName:x=>x+' Ligi',place:n=>n+'. sıra',left:n=>n+' gün kaldı',tapHint:'Bir kişiye dokun: adını bildir ya da gizle.',rep:'Adı bildir',hide:'Bu kişiyi gizle',show:'Yeniden göster',kick:'Halkadan çıkar',repHk:'Halka adını bildir',repOk:'Teşekkürler, bildirimin alındı.',anon:'Gizlenen kişi',opts:'Seçenekler',back:'Geri',badName:'Bu ad kullanılamıyor. Lütfen başka bir ad seç.',today:'Bugün',dq:'Günün Soruları',dqSub:'5 soru · herkese aynı',dqDone:n=>n+'/5 · Paylaş',league:'Lig',season:'Sezon',
   start:'Başla',next:'Devam',finish:'Bitir',correct:'Doğru!',wrong:'Doğru cevap:',share:'Paylaş',copied:'Kopyalandı',close:'Kapat',
   dqTitle:'Günün Soruları',dqEnd:n=>n+'/5 doğru',dqStreak:n=>'☀ '+n+' gündür günün sorusunu çözüyorsun',dqXp:n=>'+'+n+' XP',dqTomorrow:'Yarın yeni sorular gelecek.',
   tiers:['Fidan','Gonca','Gül','Çınar','Nur'],week:'Bu hafta',endsIn:d=>'Lig '+d+' gün sonra kapanıyor',endsToday:'Lig bu gece kapanıyor',
   up:'İlk 5 üst lige çıkar',down:'Son 5 bir alt lige iner',you:'Sen',signIn:'Lige katılmak için hesabınla giriş yap. Sadece takma adın ve haftalık XP’n görünür.',signBtn:'Giriş yap',
   nick:'Takma adın',nickHint:'Gerçek adını yazma. 2-20 harf.',join:'Lige katıl',save:'Kaydet',offline:'Bağlanınca güncellenecek',loading:'Yükleniyor…',
   alone:'Bu hafta grubunda henüz kimse yok. Ders çözdükçe yeni yolcular katılacak.',badNick:'Bu takma ad kullanılamaz, başka bir ad seç.',
   promo:t=>t+' ligine yükseldin!',stay:t=>t+' liginde kaldın',demo:t=>t+' ligine indin. Bu hafta yeniden yüksel!',rank:(r,n)=>n+' kişi içinde '+r+'. oldun',
   halka:'Halka',halkaSub:'Ailen ya da arkadaşlarınla ortak haftalık hedef. Sohbet yok, sadece birlikte ilerleme.',halkaNew:'Halka kur',halkaName:'Halkanın adı',
   halkaJoin:'Koda katıl',halkaCode:'6 haneli kod',halkaGoal:(a,b)=>a+' / '+b+' XP',halkaDone:'Hedef tamam! Herkese +30 Pırıltı',halkaClaim:'Ödülü al',
   halkaShare:c=>'Ilnura’da halkama katıl! Kod: '+c,halkaLeave:'Halkadan ayrıl',halkaInvite:'Davet et',notFound:'Bu kodla halka bulunamadı.',full:'Bu halka dolu (20 kişi).',
   sTitle:m=>m+' Sezonu',sSub:(d)=>'Sezon '+d+' gün sonra bitiyor',sStep:n=>n+'. basamak',sClaim:'Al',sGot:'Alındı',sNeed:n=>n+' XP kaldı',
   sFree:'Ücretsiz yol',sPrem:'Premium yol · Yakında',freeze:'Seri koruma',spark:n=>n+' Pırıltı',sBadge:'Sezon rozeti',
   stages:['Yavru','Genç','Bilge'],grew:(a,s)=>a+' büyüdü: artık '+s+'!',stageNext:(n,s)=>s+' olmasına '+n+' XP kaldı',
   notes:[s=>'Bugün “'+s+'” çalıştık. Yarın da birlikte devam edelim!',s=>'“'+s+'” güzeldi. Öğrendiğini bugün bir kişiye anlat.',s=>'Bir adım daha attık: “'+s+'”. Seninle gurur duyuyorum!',s=>'“'+s+'” bitti. Az ama düzenli, en güzeli bu.'],
   repairQuest:'Ücretsiz: bugün 2 ders çöz',repairQuestOn:(d,n)=>'Serini geri getirmek için bugün '+(n-d)+' ders daha çöz',repairQuestDone:v=>v+' günlük serin geri geldi!'},
  en:{sure:'Are you sure? Tap again to leave',lgName:x=>x+' League',place:n=>'Place '+n,left:n=>n+' days left',tapHint:'Tap a person to report or hide their name.',rep:'Report name',hide:'Hide this person',show:'Show again',kick:'Remove from circle',repHk:'Report circle name',repOk:'Thank you, we received your report.',anon:'Hidden person',opts:'Options',back:'Back',badName:'This name cannot be used. Please choose another one.',today:'Today',dq:'Daily Questions',dqSub:'5 questions · same for all',dqDone:n=>n+'/5 · Share',league:'League',season:'Season',
   start:'Start',next:'Next',finish:'Finish',correct:'Correct!',wrong:'Right answer:',share:'Share',copied:'Copied',close:'Close',
   dqTitle:'Daily Questions',dqEnd:n=>n+'/5 correct',dqStreak:n=>'☀ '+n+' days of daily questions in a row',dqXp:n=>'+'+n+' XP',dqTomorrow:'New questions tomorrow.',
   tiers:['Sapling','Bud','Rose','Plane Tree','Light'],week:'This week',endsIn:d=>'League closes in '+d+' days',endsToday:'League closes tonight',
   up:'Top 5 move up',down:'Bottom 5 move down',you:'You',signIn:'Sign in to join the league. Only your nickname and weekly XP are shown.',signBtn:'Sign in',
   nick:'Your nickname',nickHint:'Not your real name. 2-20 letters.',join:'Join the league',save:'Save',offline:'Updates when you are online',loading:'Loading…',
   alone:'Nobody else in your group yet this week. New learners join as they study.',badNick:'This nickname cannot be used, pick another.',
   promo:t=>'You moved up to '+t+'!',stay:t=>'You stayed in '+t,demo:t=>'You moved down to '+t+'. Climb back this week!',rank:(r,n)=>'You finished '+r+' of '+n,
   halka:'Circle',halkaSub:'A shared weekly goal with family or friends. No chat, just progress together.',halkaNew:'Create a circle',halkaName:'Circle name',
   halkaJoin:'Join with code',halkaCode:'6-character code',halkaGoal:(a,b)=>a+' / '+b+' XP',halkaDone:'Goal reached! +30 Sparkles for everyone',halkaClaim:'Claim',
   halkaShare:c=>'Join my circle on Ilnura! Code: '+c,halkaLeave:'Leave circle',halkaInvite:'Invite',notFound:'No circle with this code.',full:'This circle is full (20).',
   sTitle:m=>m+' Season',sSub:d=>'Season ends in '+d+' days',sStep:n=>'Step '+n,sClaim:'Claim',sGot:'Claimed',sNeed:n=>n+' XP to go',
   sFree:'Free path',sPrem:'Premium path · Coming soon',freeze:'Streak freeze',spark:n=>n+' Sparkles',sBadge:'Season badge',
   stages:['Cub','Young','Wise'],grew:(a,s)=>a+' grew: now '+s+'!',stageNext:(n,s)=>n+' XP until '+s,
   notes:[s=>'Today we studied “'+s+'”. Let’s keep going tomorrow!',s=>'“'+s+'” was lovely. Tell one person what you learned today.',s=>'One more step: “'+s+'”. I’m proud of you!',s=>'“'+s+'” done. Little and steady is best.'],
   repairQuest:'Free: do 2 lessons today',repairQuestOn:(d,n)=>'Do '+(n-d)+' more lesson(s) today to restore your streak',repairQuestDone:v=>'Your '+v+'-day streak is back!'},
  de:{sure:'Sicher? Zum Verlassen noch einmal tippen',lgName:x=>'Liga '+x,place:n=>'Platz '+n,left:n=>'noch '+n+' Tage',tapHint:'Tippe auf eine Person, um den Namen zu melden oder auszublenden.',rep:'Namen melden',hide:'Diese Person ausblenden',show:'Wieder anzeigen',kick:'Aus dem Kreis entfernen',repHk:'Kreisnamen melden',repOk:'Danke, deine Meldung ist angekommen.',anon:'Ausgeblendete Person',opts:'Optionen',back:'Zurück',badName:'Dieser Name kann nicht verwendet werden. Bitte wähle einen anderen.',today:'Heute',dq:'Tagesfragen',dqSub:'5 Fragen · für alle gleich',dqDone:n=>n+'/5 · Teilen',league:'Liga',season:'Saison',
   start:'Start',next:'Weiter',finish:'Fertig',correct:'Richtig!',wrong:'Richtige Antwort:',share:'Teilen',copied:'Kopiert',close:'Schließen',
   dqTitle:'Tagesfragen',dqEnd:n=>n+'/5 richtig',dqStreak:n=>'☀ '+n+' Tage Tagesfrage in Folge',dqXp:n=>'+'+n+' XP',dqTomorrow:'Morgen gibt es neue Fragen.',
   tiers:['Setzling','Knospe','Rose','Platane','Licht'],week:'Diese Woche',endsIn:d=>'Liga endet in '+d+' Tagen',endsToday:'Liga endet heute Nacht',
   up:'Top 5 steigen auf',down:'Letzte 5 steigen ab',you:'Du',signIn:'Melde dich an, um der Liga beizutreten. Nur Spitzname und Wochen-XP sind sichtbar.',signBtn:'Anmelden',
   nick:'Dein Spitzname',nickHint:'Nicht dein echter Name. 2-20 Zeichen.',join:'Liga beitreten',save:'Speichern',offline:'Wird aktualisiert, sobald du online bist',loading:'Lädt…',
   alone:'Diese Woche ist noch niemand in deiner Gruppe. Neue Lernende kommen dazu.',badNick:'Dieser Spitzname geht nicht, wähle einen anderen.',
   promo:t=>'Aufgestiegen in '+t+'!',stay:t=>'Du bleibst in '+t,demo:t=>'Abgestiegen in '+t+'. Steig diese Woche wieder auf!',rank:(r,n)=>'Platz '+r+' von '+n,
   halka:'Kreis',halkaSub:'Ein gemeinsames Wochenziel mit Familie oder Freunden. Kein Chat, nur gemeinsamer Fortschritt.',halkaNew:'Kreis gründen',halkaName:'Name des Kreises',
   halkaJoin:'Mit Code beitreten',halkaCode:'6-stelliger Code',halkaGoal:(a,b)=>a+' / '+b+' XP',halkaDone:'Ziel erreicht! +30 Funkeln für alle',halkaClaim:'Abholen',
   halkaShare:c=>'Tritt meinem Kreis in Ilnura bei! Code: '+c,halkaLeave:'Kreis verlassen',halkaInvite:'Einladen',notFound:'Kein Kreis mit diesem Code.',full:'Dieser Kreis ist voll (20).',
   sTitle:m=>'Saison '+m,sSub:d=>'Saison endet in '+d+' Tagen',sStep:n=>'Stufe '+n,sClaim:'Holen',sGot:'Erhalten',sNeed:n=>'noch '+n+' XP',
   sFree:'Freier Weg',sPrem:'Premium-Weg · Bald',freeze:'Serienschutz',spark:n=>n+' Funkeln',sBadge:'Saison-Abzeichen',
   stages:['Junges','Jugend','Weise'],grew:(a,s)=>a+' ist gewachsen: jetzt '+s+'!',stageNext:(n,s)=>'noch '+n+' XP bis '+s,
   notes:[s=>'Heute haben wir „'+s+'“ gelernt. Morgen geht’s weiter!',s=>'„'+s+'“ war schön. Erzähl heute jemandem davon.',s=>'Ein Schritt mehr: „'+s+'“. Ich bin stolz auf dich!',s=>'„'+s+'“ geschafft. Wenig, aber regelmäßig ist das Beste.'],
   repairQuest:'Gratis: heute 2 Lektionen',repairQuestOn:(d,n)=>'Noch '+(n-d)+' Lektion(en) heute, um die Serie zurückzuholen',repairQuestDone:v=>'Deine '+v+'-Tage-Serie ist zurück!'},
  fr:{sure:'Tu es sûr ? Touche encore pour quitter',lgName:x=>'Ligue '+x,place:n=>n+'ᵉ place',left:n=>'encore '+n+' jours',tapHint:'Touche une personne pour signaler ou masquer son nom.',rep:'Signaler le nom',hide:'Masquer cette personne',show:'Afficher à nouveau',kick:'Retirer du cercle',repHk:'Signaler le nom du cercle',repOk:'Merci, ton signalement est bien reçu.',anon:'Personne masquée',opts:'Options',back:'Retour',badName:'Ce nom ne peut pas être utilisé. Choisis-en un autre.',today:'Aujourd’hui',dq:'Questions du jour',dqSub:'5 questions · les mêmes pour tous',dqDone:n=>n+'/5 · Partager',league:'Ligue',season:'Saison',
   start:'Commencer',next:'Suivant',finish:'Terminer',correct:'Correct !',wrong:'Bonne réponse :',share:'Partager',copied:'Copié',close:'Fermer',
   dqTitle:'Questions du jour',dqEnd:n=>n+'/5 correctes',dqStreak:n=>'☀ '+n+' jours de question du jour d’affilée',dqXp:n=>'+'+n+' XP',dqTomorrow:'De nouvelles questions demain.',
   tiers:['Pousse','Bouton','Rose','Platane','Lumière'],week:'Cette semaine',endsIn:d=>'La ligue se termine dans '+d+' jours',endsToday:'La ligue se termine ce soir',
   up:'Les 5 premiers montent',down:'Les 5 derniers descendent',you:'Toi',signIn:'Connecte-toi pour rejoindre la ligue. Seuls ton pseudo et tes XP de la semaine sont visibles.',signBtn:'Se connecter',
   nick:'Ton pseudo',nickHint:'Pas ton vrai nom. 2 à 20 lettres.',join:'Rejoindre la ligue',save:'Enregistrer',offline:'Mise à jour dès que tu es en ligne',loading:'Chargement…',
   alone:'Personne d’autre dans ton groupe cette semaine. De nouveaux joueurs arrivent.',badNick:'Ce pseudo n’est pas possible, choisis-en un autre.',
   promo:t=>'Tu montes en '+t+' !',stay:t=>'Tu restes en '+t,demo:t=>'Tu descends en '+t+'. Remonte cette semaine !',rank:(r,n)=>'Tu finis '+r+'e sur '+n,
   halka:'Cercle',halkaSub:'Un objectif hebdo commun avec ta famille ou tes amis. Pas de chat, juste avancer ensemble.',halkaNew:'Créer un cercle',halkaName:'Nom du cercle',
   halkaJoin:'Rejoindre avec un code',halkaCode:'Code à 6 caractères',halkaGoal:(a,b)=>a+' / '+b+' XP',halkaDone:'Objectif atteint ! +30 Éclats pour tous',halkaClaim:'Récupérer',
   halkaShare:c=>'Rejoins mon cercle sur Ilnura ! Code : '+c,halkaLeave:'Quitter le cercle',halkaInvite:'Inviter',notFound:'Aucun cercle avec ce code.',full:'Ce cercle est complet (20).',
   sTitle:m=>'Saison '+m,sSub:d=>'La saison se termine dans '+d+' jours',sStep:n=>'Étape '+n,sClaim:'Prendre',sGot:'Reçu',sNeed:n=>'encore '+n+' XP',
   sFree:'Voie gratuite',sPrem:'Voie Premium · Bientôt',freeze:'Protection de série',spark:n=>n+' Éclats',sBadge:'Badge de saison',
   stages:['Petit','Jeune','Sage'],grew:(a,s)=>a+' a grandi : maintenant '+s+' !',stageNext:(n,s)=>'encore '+n+' XP avant '+s,
   notes:[s=>'Aujourd’hui on a étudié « '+s+' ». On continue demain !',s=>'« '+s+' » était beau. Raconte-le à quelqu’un aujourd’hui.',s=>'Un pas de plus : « '+s+' ». Je suis fier de toi !',s=>'« '+s+' » terminé. Peu mais régulier, c’est le mieux.'],
   repairQuest:'Gratuit : 2 leçons aujourd’hui',repairQuestOn:(d,n)=>'Encore '+(n-d)+' leçon(s) aujourd’hui pour rétablir ta série',repairQuestDone:v=>'Ta série de '+v+' jours est de retour !'},
  ar:{sure:'هل أنت متأكد؟ المس مرة أخرى للمغادرة',lgName:x=>'دوري '+x,place:n=>'المركز '+n,left:n=>'بقي '+DEEN_AR(n,'يوم'),tapHint:'المس شخصًا للإبلاغ عن اسمه أو إخفائه.',rep:'الإبلاغ عن الاسم',hide:'إخفاء هذا الشخص',show:'إظهار مجددًا',kick:'إزالة من الحلقة',repHk:'الإبلاغ عن اسم الحلقة',repOk:'شكرًا، وصلنا بلاغك.',anon:'شخص مخفي',opts:'خيارات',back:'رجوع',badName:'لا يمكن استخدام هذا الاسم. اختر اسمًا آخر.',today:'اليوم',dq:'أسئلة اليوم',dqSub:'5 أسئلة · نفسها للجميع',dqDone:n=>n+'/5 · مشاركة',league:'الدوري',season:'الموسم',
   start:'ابدأ',next:'التالي',finish:'إنهاء',correct:'صحيح!',wrong:'الإجابة الصحيحة:',share:'مشاركة',copied:'تم النسخ',close:'إغلاق',
   dqTitle:'أسئلة اليوم',dqEnd:n=>n+'/5 صحيحة',dqStreak:n=>'☀ '+n+' أيام متتالية من سؤال اليوم',dqXp:n=>'+'+n+' XP',dqTomorrow:'أسئلة جديدة غدًا.',
   tiers:['غرسة','برعم','وردة','دلب','نور'],week:'هذا الأسبوع',endsIn:d=>'ينتهي الدوري بعد '+d+' أيام',endsToday:'ينتهي الدوري الليلة',
   up:'أول 5 يصعدون',down:'آخر 5 ينزلون',you:'أنت',signIn:'سجّل الدخول للانضمام إلى الدوري. يظهر لقبك ونقاط الأسبوع فقط.',signBtn:'تسجيل الدخول',
   nick:'لقبك',nickHint:'لا تكتب اسمك الحقيقي. من 2 إلى 20 حرفًا.',join:'انضم إلى الدوري',save:'حفظ',offline:'يتحدّث عند الاتصال',loading:'جارٍ التحميل…',
   alone:'لا أحد غيرك في مجموعتك هذا الأسبوع بعد. سينضم متعلمون جدد.',badNick:'لا يمكن استخدام هذا اللقب، اختر غيره.',
   promo:t=>'صعدت إلى دوري '+t+'!',stay:t=>'بقيت في دوري '+t,demo:t=>'نزلت إلى دوري '+t+'. اصعد من جديد هذا الأسبوع!',rank:(r,n)=>'المركز '+r+' من '+n,
   halka:'الحلقة',halkaSub:'هدف أسبوعي مشترك مع العائلة أو الأصدقاء. بلا دردشة، تقدّم معًا فقط.',halkaNew:'أنشئ حلقة',halkaName:'اسم الحلقة',
   halkaJoin:'انضم برمز',halkaCode:'رمز من 6 خانات',halkaGoal:(a,b)=>a+' / '+b+' XP',halkaDone:'تحقق الهدف! +30 بريق للجميع',halkaClaim:'استلم',
   halkaShare:c=>'انضم إلى حلقتي في Ilnura! الرمز: '+c,halkaLeave:'غادر الحلقة',halkaInvite:'ادعُ',notFound:'لا توجد حلقة بهذا الرمز.',full:'هذه الحلقة ممتلئة (20).',
   sTitle:m=>'موسم '+m,sSub:d=>'ينتهي الموسم بعد '+d+' أيام',sStep:n=>'الدرجة '+n,sClaim:'استلم',sGot:'تم',sNeed:n=>'بقي '+n+' XP',
   sFree:'المسار المجاني',sPrem:'مسار بريميوم · قريبًا',freeze:'حماية السلسلة',spark:n=>n+' بريق',sBadge:'شارة الموسم',
   stages:['صغير','يافع','حكيم'],grew:(a,s)=>a+' كبر: أصبح '+s+'!',stageNext:(n,s)=>'بقي '+n+' XP ليصبح '+s,
   notes:[s=>'درسنا اليوم «'+s+'». لنكمل غدًا معًا!',s=>'«'+s+'» كان جميلًا. أخبر شخصًا بما تعلمته اليوم.',s=>'خطوة أخرى: «'+s+'». أنا فخور بك!',s=>'انتهى «'+s+'». القليل الدائم هو الأفضل.'],
   repairQuest:'مجانًا: حُلّ درسين اليوم',repairQuestOn:(d,n)=>'حُلّ '+(n-d)+' درسًا آخر اليوم لاستعادة سلسلتك',repairQuestDone:v=>'عادت سلسلتك من '+v+' يومًا!'}
 };
 const ANIMAL={tr:{lion:'Aslan',cat:'Kedi',wolf:'Kurt',owl:'Baykuş',turtle:'Kaplumbağa',eagle:'Kartal'},en:{lion:'Lion',cat:'Cat',wolf:'Wolf',owl:'Owl',turtle:'Turtle',eagle:'Eagle'},
  de:{lion:'Löwe',cat:'Katze',wolf:'Wolf',owl:'Eule',turtle:'Schildkröte',eagle:'Adler'},fr:{lion:'Lion',cat:'Chat',wolf:'Loup',owl:'Hibou',turtle:'Tortue',eagle:'Aigle'},
  ar:{lion:'الأسد',cat:'القطة',wolf:'الذئب',owl:'البومة',turtle:'السلحفاة',eagle:'النسر'}};
 const lang=()=>{const l=window.DEEN_APP_LOCALE?.get?.()||String(document.documentElement.lang||'tr').slice(0,2);return L[l]?l:'tr'};
 const T=()=>L[lang()];
 const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const read=(k,d)=>{try{const v=JSON.parse(localStorage.getItem(k));return v==null?d:v}catch(_){return d}};
 const write=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(_){}};
 const pad=n=>String(n).padStart(2,'0');
 const dayKey=(d=new Date())=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
 const dn=s=>Math.floor(Date.parse(s+'T12:00:00Z')/864e5);
 const app=()=>{try{return typeof state!=='undefined'&&state&&state.profile?state:null}catch(_){return null}};
 const say=m=>{try{toast(m)}catch(_){}};
 const save=()=>{try{saveState()}catch(_){}try{updateUI()}catch(_){}};
 const haptic=k=>{try{const h=window.DEEN_DS_HAPTIC;(k==='error'?h?.select:h?.tap)?.()}catch(_){}};
 const sound=k=>{try{window.DEEN_DS_SOUND?.play?.(k)}catch(_){}};
 const pet=()=>{const a=app()?.profile?.companion;return ANIMAL.tr[a]?a:'owl'};
 const petName=a=>(ANIMAL[lang()]||ANIMAL.tr)[a||pet()];
 const avatar=a=>'assets/companions/'+(a||pet())+'/'+(a||pet())+'_avatar.png';
 const SITE='ilgazfindik.github.io/DEEN-App';
 const inLesson=()=>!!document.querySelector('#lesson.active');
 const blocked=()=>inLesson()||!!document.getElementById('v998Onboarding')||!!document.getElementById('deenAccountGate');
 const share=async text=>{try{if(navigator.share){await navigator.share({text});return}}catch(e){if(e&&e.name==='AbortError')return}
  try{await navigator.clipboard.writeText(text);say(T().copied)}catch(_){say(text)}};

 /* ---------- Overlay shell ---------- */
 let ov=null;
 function overlay(cls,html){
  closeOv();ov=document.createElement('div');ov.className='soc-ov '+cls;ov.dir=lang()==='ar'?'rtl':'ltr';
  ov.innerHTML='<div class="soc-panel" role="dialog" aria-modal="true"><button type="button" class="soc-x" data-soc="close" aria-label="'+esc(T().close)+'">×</button><div class="soc-body">'+html+'</div></div>';
  document.body.appendChild(ov);requestAnimationFrame(()=>ov&&ov.classList.add('on'));return ov;
 }
 function body(html){if(ov){const b=ov.querySelector('.soc-body');b.innerHTML=html;b.scrollTop=0}}
 function closeOv(){if(!ov)return;const o=ov;ov=null;o.classList.remove('on');setTimeout(()=>o.remove(),220)}

 /* ---------- Daily Question ---------- */
 const DQ='deen_daily_q_v1';
 const hash=s=>{let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return h>>>0};
 const retired=q=>{try{return !!window.DEEN_RETIRED_IDS?.has(q.id)}catch(_){return false}};
 function pool(){
  let src=[];try{src=window.DEEN_BASE_QUESTIONS||(typeof QUESTIONS!=='undefined'?QUESTIONS:[])}catch(_){}
  // Everyone gets the same questions, beginners included: easy ones only, understandable without having seen a unit, and
  // not about chapter and verse numbers.
  const plain=q=>q.difficulty==='easy'&&!/tedbir|ünite|bu derste|Ilnura|Temel kavram:|Mâtür|Eş'ar|mezhep|\d+[:.]\s?\d|\d+\.\s?[âa]yet/i.test(q.question_tr+' '+q.options_tr.join(' '));
  return src.filter(q=>q&&(q.activity_type==='multiple_choice'||q.activity_type==='true_false')&&Array.isArray(q.options_tr)&&q.options_tr.includes(q.correct_answer)&&!retired(q)&&!window.deenSensitive?.(q)&&plain(q))
   .sort((a,b)=>a.id<b.id?-1:1);
 }
 async function todays(off=0){
  const p=pool(),l=lang(),day=dayKey();if(!p.length)return [];
  if(l!=='tr'){try{await window.DEEN_CONTENT_LOCALE?.preload?.(l)}catch(_){}}
  // The whole pool is dealt into days of five questions from five units, so a question returns only after all the others.
  const by=new Map();for(const q of p){const u=String(q.stage_id||'').slice(0,3);if(!by.has(u))by.set(u,[]);by.get(u).push(q)}
  for(const [u,l] of by)by.set(u,l.map(q=>[hash('ilnura:'+q.id),q]).sort((a,b)=>a[0]-b[0]).map(x=>x[1]));
  const days=[];for(let d=0;;d++){const top=[...by].filter(x=>x[1].length).sort((a,b)=>b[1].length-a[1].length||hash(d+a[0])-hash(d+b[0])).slice(0,5);if(!top.length||(top.length<5&&days.length))break;days.push(top.map(x=>x[1].pop()))}
  const out=[],units=new Set(),from=(((dn(day)+off)%days.length)+days.length)%days.length,mixed=days.slice(from).concat(days.slice(0,from)).flat();
  for(const q of mixed){
   if(out.length>=5)break;const u=String(q.stage_id||'').slice(0,3);if(units.has(u))continue;
   let v={id:q.id,text:q.question_tr,options:q.options_tr.slice(),answer:q.correct_answer,note:q.explanation_tr||'',tf:q.activity_type==='true_false'};
   if(l!=='tr'){let tq=null;try{tq=window.DEEN_CONTENT_LOCALE?.translateQuestion?.(q)}catch(_){}
    if(!tq||!Array.isArray(tq.options_tr)||!tq.options_tr.includes(tq.correct_answer)||tq.question_tr===q.question_tr)continue;
    v={id:q.id,text:tq.question_tr,options:tq.options_tr.slice(),answer:tq.correct_answer,note:(tq.explanation_tr&&tq.explanation_tr!==q.explanation_tr)?tq.explanation_tr:'',tf:v.tf}}
   if(!v.tf){let s=hash(day+q.id);v.options=v.options.map(o=>[o,(s=(Math.imul(s,1103515245)+12345)>>>0)]).sort((a,b)=>a[1]-b[1]).map(x=>x[0])}
   units.add(u);out.push(v);
  }
  return out;
 }
 const dqState=()=>{const s=read(DQ,{});return s&&typeof s==='object'?s:{}};
 const dqToday=()=>{const s=dqState();return s.day===dayKey()?s:null};
 const dqStreak=()=>{const s=dqState();if(!s.day)return 0;const gap=dn(dayKey())-dn(s.day);return gap<=1?(s.streak||0):0};
 const grid=marks=>marks.map(m=>m?'🟩':'🟥').join('');
 const shareText=s=>{const d=new Date();const date=d.toLocaleDateString(lang()==='ar'?'ar':lang(),{day:'numeric',month:'long'});
  return 'Ilnura · '+T().dq+' · '+date+'\n'+grid(s.marks)+'  '+s.score+'/5\n'+SITE};
 let run=null;
 async function openDaily(){
  const done=dqToday();if(done&&done.complete)return showDailyEnd(done);
  overlay('soc-dq','<p class="soc-load">'+esc(T().loading)+'</p>');
  const mine=ov,qs=await todays();if(ov!==mine)return;if(!qs.length){closeOv();return}
  const sig=qs.map(q=>q.id).join(),old=read(DQ+'_run',null),go=old&&old.sig===sig&&Array.isArray(old.marks)?old.marks.slice(0,qs.length):[];
  run={qs,sig,i:Math.min(go.length,qs.length-1),marks:go,answered:false};if(go.length>=qs.length)return dqEnd();paintQ();
 }
 function paintQ(){
  const t=T(),q=run.qs[run.i];
  body('<div class="soc-dq-top"><span class="soc-dq-tag">'+(window.DEEN_MARKET?.pics||String)('☀')+' '+esc(t.dqTitle)+'</span><span class="soc-dq-dots">'+run.qs.map((_,k)=>'<i class="'+(k<run.marks.length?(run.marks[k]?'ok':'no'):k===run.i?'cur':'')+'"></i>').join('')+'</span></div>'+
   '<h2 class="soc-dq-q">'+esc(q.text)+'</h2><div class="soc-dq-opts">'+q.options.map((o,k)=>'<button type="button" class="soc-opt" data-soc="pick" data-k="'+k+'">'+esc(o)+'</button>').join('')+'</div><div class="soc-dq-fb"></div>');
 }
 function pick(k){
  if(!run||run.answered)return;run.answered=true;const t=T(),q=run.qs[run.i],ok=q.options[k]===q.answer;run.marks.push(ok);write(DQ+'_run',{sig:run.sig,marks:run.marks});
  ov.querySelectorAll('.soc-opt').forEach((b,j)=>{b.disabled=true;if(q.options[j]===q.answer)b.classList.add('ok');else if(j===k)b.classList.add('no')});
  haptic(ok?'success':'error');sound(ok?'correct':'wrong');
  const last=run.i===run.qs.length-1;
  ov.querySelector('.soc-dq-fb').innerHTML='<div class="soc-fb '+(ok?'ok':'no')+'"><b>'+esc(ok?t.correct:t.wrong+' '+q.answer)+'</b>'+(q.note?'<p>'+esc(q.note)+'</p>':'')+'</div><button type="button" class="soc-btn" data-soc="'+(last?'dqend':'dqnext')+'">'+esc(last?t.finish:t.next)+'</button>';
  const fb=ov.querySelector('.soc-dq-fb');fb.scrollIntoView({block:'nearest',behavior:'smooth'});
 }
 function dqNext(){run.i++;run.answered=false;paintQ()}
 function dqEnd(){
  const prev=dqState(),day=dayKey(),score=run.marks.filter(Boolean).length;
  const streak=prev.day&&dn(day)-dn(prev.day)===1?(prev.streak||0)+1:(prev.day===day?(prev.streak||1):1);
  const xp=score*4+2;let got=xp;try{got=award(xp)}catch(_){}
  const s={day,complete:true,marks:run.marks,score,streak,xp:got};write(DQ,s);save();run=null;
  if(score>=4){haptic('success');sound('complete')}
  showDailyEnd(s,true);renderRow();
 }
 function showDailyEnd(s,fresh){
  const t=T();const html='<div class="soc-dq-end"><div class="soc-dq-sun">'+(window.DEEN_MARKET?.pics||String)('☀')+'</div><h2>'+esc(t.dqEnd(s.score))+'</h2><div class="soc-grid">'+grid(s.marks)+'</div>'+
   (fresh?'<p class="soc-xp">'+esc(t.dqXp(s.xp||0))+'</p>':'')+'<p class="soc-muted">'+esc(t.dqStreak(s.streak||1))+'</p>'+
   '<button type="button" class="soc-btn" data-soc="dqshare">'+esc(t.share)+'</button><p class="soc-muted small">'+esc(t.dqTomorrow)+'</p></div>';
  if(ov&&ov.classList.contains('soc-dq'))body(html);else overlay('soc-dq',html);
 }

 /* ---------- Companion growth ---------- */
 const STAGE_XP=[0,1500,5000];
 const stageOf=xp=>xp>=STAGE_XP[2]?2:xp>=STAGE_XP[1]?1:0;
 const STAGEKEY='deen_pet_stage_v1';
 function stageInfo(){const xp=Number(app()?.xp)||0,s=stageOf(xp);return {stage:s,name:T().stages[s],next:s<2?STAGE_XP[s+1]-xp:0,nextName:s<2?T().stages[s+1]:''}}
 function checkGrowth(){
  const st=app();if(!st||!st.onboarded||blocked())return;const s=stageOf(Number(st.xp)||0),mem=read(STAGEKEY,null);
  if(mem==null){write(STAGEKEY,s);return}
  if(s>mem){write(STAGEKEY,s);const t=T();bubble(t.grew(petName(),t.stages[s]),true)}
 }

 /* ---------- Companion note after a lesson ---------- */
 let bubbleEl=null,lastLessons=null,lastStage='';
 // It never lies over an open page or a lesson: it waits (up to a minute) until the player is back.
 const COVER='#lesson.active,dialog[open],.cty,.cty-inv,.kl,.tes,.ib-page,.ib-stop,.soc-ov.on,.mko,.mk-sheet,.lv-sheet,.lv-up,.dcz,.ds-streak-moment,.dtour';
 function bubble(text,big,tries=0){
  if(document.querySelector(COVER)){if(tries<60)setTimeout(()=>bubble(text,big,tries+1),1000);return}
  bubbleEl?.remove();const st=stageInfo();
  bubbleEl=document.createElement('div');bubbleEl.className='soc-bubble'+(big?' big':'');bubbleEl.dir=lang()==='ar'?'rtl':'ltr';
  bubbleEl.innerHTML='<img class="soc-pet s'+st.stage+'" src="'+avatar()+'" alt=""><div class="soc-say"><b>'+esc(petName())+' · '+esc(st.name)+'</b><span>'+esc(text)+'</span></div>';
  bubbleEl.addEventListener('click',()=>{bubbleEl?.remove();bubbleEl=null});
  document.body.appendChild(bubbleEl);requestAnimationFrame(()=>bubbleEl&&bubbleEl.classList.add('on'));
  const el=bubbleEl;setTimeout(()=>{el.classList.remove('on');setTimeout(()=>el.remove(),300)},big?6500:5200);
 }
 function watchLessons(){
  try{if(typeof session!=='undefined'&&session?.stage?.title)lastStage=String(session.stage.title)}catch(_){}
  let n=null;try{n=daily().lessons}catch(_){return}
  const rq=read(QUEST,null);if(rq&&n-rq.base>=rq.need)questProgress();
  if(lastLessons==null||n<lastLessons){lastLessons=n;return}
  if(n>lastLessons&&!inLesson()){
   lastLessons=n;questProgress();
   if(lastStage&&!document.getElementById('v5Result')){const t=T(),notes=t.notes;bubble(notes[(n+dayKey().length)%notes.length](lastStage))}
   lastStage='';sync();
  }
 }

 /* ---------- Streak repair quest (free: do 2 lessons today) ---------- */
 const QUEST='deen_streak_quest_v1';
 function startQuest(){
  const info=window.DEEN_STREAK?.lost?.();if(!info)return false;
  let base=0;try{base=daily().lessons||0}catch(_){}
  write(QUEST,{value:info.value,last:info.last,day:dayKey(),base,need:2});try{closeSheet()}catch(_){}
  say(T().repairQuestOn(0,2));renderQuest();return true;
 }
 function questProgress(){
  const q=read(QUEST,null),st=app();if(!q||!st)return;
  if(q.day!==dayKey()){localStorage.removeItem(QUEST);renderQuest();return}
  let n=0;try{n=(daily().lessons||0)-q.base}catch(_){}
  if(n<q.need){renderQuest();return}
  const m=st.streakMeta;if(!m)return;const today=dayKey();
  const shift=(s,k)=>{const d=new Date(s+'T12:00:00');d.setDate(d.getDate()+k);return dayKey(d)};
  for(let d=shift(q.last,1);dn(d)<dn(today);d=shift(d,1))if(!m.freezeDates.includes(d))m.freezeDates.push(d);
  m.freezeDates=m.freezeDates.slice(-30);m.currentStreak=q.value+1;m.lastStudyDate=today;st.streak=m.currentStreak;
  try{localStorage.setItem('deen_streak_guard',JSON.stringify({v:m.currentStreak,last:today}))}catch(_){}
  localStorage.removeItem(QUEST);save();haptic('success');say(T().repairQuestDone(m.currentStreak));renderQuest();
 }
 function renderQuest(){
  const q=read(QUEST,null);let el=document.getElementById('socQuest');
  if(!q||q.day!==dayKey()||blocked()){el?.remove();return}
  let d=0;try{d=Math.max(0,(daily().lessons||0)-q.base)}catch(_){}
  const row=document.getElementById('socRow');if(!row)return;
  if(!el){el=document.createElement('div');el.id='socQuest';row.before(el)}
  el.innerHTML='<b>🔥 '+esc(T().repairQuestOn(d,q.need))+'</b><span class="soc-qbar"><i style="width:'+Math.round(d/q.need*100)+'%"></i></span>';
 }
 // Add the free option to the existing streak-repair sheet.
 new MutationObserver(()=>{
  const fix=document.querySelector('[data-dsg="repair"]');if(!fix||fix.parentElement.querySelector('[data-soc="quest"]'))return;
  const b=document.createElement('button');b.type='button';b.className='dsg-btn';b.dataset.soc='quest';b.textContent='🔥 '+T().repairQuest;fix.after(b);
 }).observe(document.documentElement,{childList:true,subtree:true});

 /* ---------- Season (Hijri month) ---------- */
 const SEASON='deen_season_v1',STEPS=30;
 // The steps grow: ten easy ones for everybody, the last ones for somebody who studies through the month (4,500 XP in all).
 const needAt=n=>n<=10?60*n:n<=20?600+150*(n-10):2100+240*(n-20);
 function hijri(d=new Date()){
  try{const f=new Intl.DateTimeFormat('en-u-ca-islamic-umalqura-nu-latn',{year:'numeric',month:'numeric',day:'numeric'}).formatToParts(d);
   const g=k=>Number(f.find(p=>p.type===k)?.value);const y=g('year'),m=g('month');if(!y||!m)throw 0;
   const nm=new Intl.DateTimeFormat((lang()==='ar'?'ar':lang())+'-u-ca-islamic-umalqura',{month:'long'}).format(d);
   let left=0;for(let k=1;k<32;k++){const x=new Date(d);x.setDate(x.getDate()+k);const mm=Number(new Intl.DateTimeFormat('en-u-ca-islamic-umalqura-nu-latn',{month:'numeric'}).format(x));if(mm!==m){left=k;break}}
   return {key:y+'-'+m,name:nm,left:left||1};
  }catch(_){const n=new Date(d.getFullYear(),d.getMonth()+1,1);return {key:'g'+d.getFullYear()+'-'+(d.getMonth()+1),name:d.toLocaleDateString(lang(),{month:'long'}),left:Math.max(1,Math.round((n-d)/864e5))}}
 }
 // Worked out once a day and language: it needs dozens of date formatters, and the home page asks every second and a half.
 let hj=null;const month=()=>{const k=new Date().toDateString()+lang();if(!hj||hj.k!==k)hj={k,v:hijri()};return hj.v};
 function season(){
  const h=month(),st=app(),xp=Number(st?.xp)||0;let s=read(SEASON,null);
  if(!s||s.key!==h.key){s={key:h.key,base:xp,claimed:[]};write(SEASON,s)}
  const got=Math.max(0,xp-s.base);const claimed=s.claimed||[];let step=Math.max(0,...claimed.map(Number));while(step<STEPS&&got>=needAt(step+1))step++;return {...h,xp:got,step,claimed};
 }
 const reward=n=>n===STEPS?{t:'spark',v:100,badge:true}:n%10===0?{t:'freeze',v:1}:n%5===0?{t:'spark',v:20}:{t:'spark',v:5};
 function pay1(n,st){
  const r=reward(n),m=st.streakMeta;
  if(r.t==='freeze'&&m&&(Number(m.streakFreeze)||0)<2)m.streakFreeze=(Number(m.streakFreeze)||0)+1;
  else st.currency=(Number(st.currency)||0)+(r.t==='freeze'?20:r.v);
  const raw=read(SEASON,{});raw.claimed=[...(raw.claimed||[]),n];write(SEASON,raw);
 }
 // One step, or everything that waits (n = 0).
 function claim(n){
  const s=season(),st=app();if(!st)return;const l=[];for(let k=1;k<=s.step;k++)if(!s.claimed.includes(k)&&(!n||k===n))l.push(k);
  if(!l.length)return;l.forEach(k=>pay1(k,st));save();haptic('success');sound('reward');openSeason(true);renderRow();
 }
 const ALL={tr:'Hepsini al',en:'Claim all',de:'Alle holen',fr:'Tout prendre',ar:'استلم الكل'};
 // The circle gets a new code with every removal (supabase/migrations/20261229_halka_remove_new_code.sql).
 const KICKED={tr:'Halkadan çıkarıldı. Halkanın kodu yenilendi.',en:'Removed from the circle. The circle has a new code.',de:'Aus dem Kreis entfernt. Der Kreis hat einen neuen Code.',fr:'Retiré du cercle. Le cercle a un nouveau code.',ar:'أُخرج من الحلقة. صار للحلقة رمز جديد.'};
 const STEP_H=104,pathX=n=>50+27*Math.sin((n-1)*Math.PI/3.2);
 function openSeason(keep){
  const t=T(),s=season(),sp=ov&&keep?ov.querySelector('.soc-body').scrollTop:0;
  const steps=[];for(let n=1;n<=STEPS;n++){const r=reward(n),can=n<=s.step,got=s.claimed.includes(n);
   const label=r.badge?t.sBadge+' + '+t.spark(r.v):r.t==='freeze'?t.freeze:t.spark(r.v);
   const x=pathX(n),art=r.badge?'<img src="assets/badges/hd/streak30.webp?v=1" alt="">':r.t==='freeze'?'❄':r.v>5?'<i class="gem3">◆</i><i class="gem3">◆</i><i class="gem3">◆</i>':'◆';
   steps.push((window.DEEN_MARKET?.pics||String)('<div class="soc-step'+(can?' can':'')+(got?' got':'')+(n%5===0?' big':'')+(n===STEPS?' last':'')+(can&&!got?' ready':'')+(n===s.step+1?' next':'')+(x>50?' r':' l')+'" style="top:'+(n-1)*STEP_H+'px;--x:'+x+'%"><span class="soc-disc"><span class="soc-art">'+art+'</span><span class="soc-sn">'+n+'</span></span><span class="soc-gift"><span class="soc-sr">'+esc(label)+'</span>'+
    (got?'<span class="soc-sg">✓ '+esc(t.sGot)+'</span>':can?'<button type="button" class="soc-mini" data-soc="claim" data-n="'+n+'">'+esc(t.sClaim)+'</button>':'<span class="soc-lock">🔒</span>')+'</span></div>'))}
  // The road behind the prizes: gold as far as the learner has come.
  const line=to=>{let d='';for(let y=0;y<=(to-1)*STEP_H;y+=STEP_H/8){const n=1+y/STEP_H;d+=(d?'L':'M')+pathX(n).toFixed(2)+' '+(y+STEP_H*.5).toFixed(1)}return d},H=STEPS*STEP_H,road='<svg class="soc-road" viewBox="0 0 100 '+H+'" preserveAspectRatio="none" aria-hidden="true"><path d="'+line(STEPS)+'"/>'+(s.step>1?'<path class="on" d="'+line(s.step)+'"/>':'')+'</svg>';
  const toNext=s.step<STEPS?Math.max(1,needAt(s.step+1)-s.xp):0,wait=s.step-s.claimed.length;
  const html='<div class="soc-season"><div class="soc-sh"><img class="soc-sky" src="assets/design/mosque-arch.webp?v=2" alt=""><div><h2>'+esc(t.sTitle(s.name))+'</h2><p class="soc-muted">'+esc(t.sSub(s.left))+'</p></div></div>'+
   '<div class="soc-sbar"><i style="width:'+Math.round(s.step/STEPS*100)+'%"></i><span>'+s.step+' / '+STEPS+(toNext?' · '+esc(t.sNeed(toNext)):'')+'</span></div>'+(wait>1?'<button type="button" class="soc-btn soc-all" data-soc="claim" data-n="0">'+esc((ALL[lang()]||ALL.tr)+' ('+wait+')')+'</button>':'')+
   '<div class="soc-steps" style="height:'+H+'px">'+road+steps.join('')+'</div></div>';
  if(ov&&keep){body(html);ov.querySelector('.soc-body').scrollTop=sp}else{overlay('soc-sea',html);/* the path opens where the learner stands */const b=ov.querySelector('.soc-body'),n=ov.querySelector('.soc-step.ready,.soc-step.next');if(b&&n&&s.step>2)b.scrollTop=Math.max(0,n.offsetTop+n.offsetParent.offsetTop-b.clientHeight*.45)}
 }

 /* ---------- League + Halka (Supabase) ---------- */
 const LG='deen_league_v1',HK='deen_halka_claim_v1';
 let client=null,lastSync=0,board=null,hboard=null,lgTab='league';
 async function sb(){if(client)return client;const g=window.DEEN_AUTH_GATE;if(!g||!g.configured||!g.configured())return null;try{client=await g.sdk()}catch(_){client=null}return client}
 async function signedIn(){const c=await sb();if(!c)return null;try{const {data}=await c.auth.getSession();return data?.session?c:null}catch(_){return null}}
 // ISO week of the local date: the server counts points only for its own current week.
 const isoWeek=()=>{const d=new Date(),x=new Date(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate()));x.setUTCDate(x.getUTCDate()+4-(x.getUTCDay()||7));const y=x.getUTCFullYear();return y+'-W'+String(Math.ceil(((x-Date.UTC(y,0,1))/864e5+1)/7)).padStart(2,'0')};
 // Developer mode on the public web page can hand out points, so it never writes to the League.
 const webDev=()=>{try{const C=window.Capacitor;return !(C&&C.isNativePlatform&&C.isNativePlatform())&&localStorage.getItem('deen_dev_mode')==='1'}catch(_){return false}};
 const weekXp=()=>{try{rollWeek()}catch(_){}return Math.max(0,Math.round(Number(app()?.league?.xp)||0))};
 const leagueOn=()=>{try{return window.DEEN_PLACEMENT?.leagueOn?.()!==false}catch(_){return true}};
 async function sync(force){
  if(!leagueOn())return false;
  const me=read(LG,null);if(!me||!me.nick||!navigator.onLine||webDev())return false;
  if(!force&&Date.now()-lastSync<60000)return false;lastSync=Date.now();
  const c=await signedIn();if(!c)return false;
  try{const {data,error}=await c.rpc('league_submit',{p_xp:weekXp(),p_nickname:me.nick,p_companion:pet(),p_week:isoWeek()});if(error)return false;
   if(data&&data.nickname_ok===false){me.bad=true;write(LG,me)}else if(me.bad){delete me.bad;write(LG,me)}return true}catch(_){return false}
 }
 async function fetchBoards(){const c=await signedIn();if(!c)return false;
  try{const a=await c.rpc('league_board');if(!a.error)board=a.data;const b=await c.rpc('halka_board');if(!b.error)hboard=b.data;return true}catch(_){return false}}
 const tierName=i=>T().tiers[Math.max(0,Math.min(4,i|0))];
 const TIER_ICON=['🌱','🌷','🌹','🌳','✨'];
 function weekLeft(){const d=new Date(),dow=(d.getUTCDay()+6)%7;return 6-dow}
 async function openLeague(tab){
  if(!leagueOn())return;
  lgTab=tab||lgTab;const t=T();overlay('soc-lg','<p class="soc-load">'+esc(t.loading)+'</p>');
  const mine=ov;
  const c=await signedIn();if(ov!==mine)return; // closed, or another sheet was opened, while waiting
  if(!c){body('<div class="soc-lg-in">'+CUP.replaceAll('socCup','socCup3')+'<h2>'+esc(t.league)+'</h2><p>'+esc(t.signIn)+'</p><button type="button" class="soc-btn" data-soc="signin">'+esc(t.signBtn)+'</button></div>');return}
  const me=read(LG,null);
  if(!me||!me.nick){paintNick();return}
  if(!navigator.onLine){body('<p class="soc-load">'+esc(t.offline)+'</p>');return}
  await sync(true);if(ov!==mine)return;if(read(LG,{}).bad){paintNick(t.badName);return}
  await fetchBoards();if(ov===mine)paintLeague();
 }
 function paintNick(err){
  const t=T(),me=read(LG,{}),nm=me.nick||'';
  body('<div class="soc-lg-in">'+CUP.replaceAll('socCup','socCup3')+'<h2>'+esc(t.league)+'</h2><p class="soc-muted">'+esc(t.up)+' · '+esc(t.down)+'</p>'+
   '<label class="soc-lbl">'+esc(t.nick)+'<input id="socNick" maxlength="20" autocomplete="off" value="'+esc(nm)+'"></label><p class="soc-muted small">'+esc(t.nickHint)+'</p>'+
   (err?'<p class="soc-err">'+esc(err)+'</p>':'')+'<button type="button" class="soc-btn" data-soc="nick">'+esc(me.nick?t.save:t.join)+'</button></div>');
 }
 async function saveNick(){
  const t=T(),v=String(document.getElementById('socNick')?.value||'').trim().replace(/\s+/g,' ');
  if(v.length<2||v.length>20)return paintNick(t.badNick);
  const mine=ov;write(LG,{nick:v});const ok=await sync(true);if(ov!==mine)return;const me=read(LG,{});
  if(me.bad){write(LG,{});return paintNick(t.badName)}
  if(!ok)return paintNick(t.offline);
  await fetchBoards();if(ov===mine)paintLeague();
 }
 function lastResult(){
  const r=board?.last;if(!r||r.seen)return '';const t=T(),nt=tierName(r.new_tier);
  const msg=r.new_tier>r.old_tier?t.promo(nt):r.new_tier<r.old_tier?t.demo(nt):t.stay(nt);
  if(r.new_tier>r.old_tier){setTimeout(()=>{haptic('success');sound('complete')},300)}
  signedIn().then(c=>c&&c.rpc('league_seen',{p_week:r.week})).catch(()=>{});r.seen=true;
  return '<div class="soc-res'+(r.new_tier>r.old_tier?' up':'')+'"><span class="soc-res-i">'+TIER_ICON[r.new_tier]+'</span><div><b>'+esc(msg)+'</b><span>'+esc(t.rank(r.rank,r.group_size))+'</span></div></div>';
 }
 // Every other learner's row has a "…" button: report the name, hide the person; the founder can also remove someone.
 const more=r=>r.me||!r.pid?'<i></i>':'<button type="button" class="soc-more" data-soc="who" data-p="'+esc(r.pid)+'" aria-label="'+esc(T().opts+': '+(r.hidden?T().anon:r.nickname))+'"></button>';
 function paintWho(pid){
  const t=T(),halkaTab=lgTab==='halka',r=((halkaTab?hboard:board)?.rows||[]).find(x=>x.pid===pid);if(!r)return paintLeague();
  const b=(a,l,c)=>'<button type="button" class="soc-btn'+(c?' '+c:' alt')+'" data-soc="'+a+'" data-p="'+esc(pid)+'">'+esc(l)+'</button>';
  body('<div class="soc-lg-in"><img class="soc-who" src="'+avatar(ANIMAL.tr[r.companion]?r.companion:'owl')+'" alt=""><h2>'+esc(r.hidden?t.anon:r.nickname)+'</h2>'+
   (halkaTab&&!r.hidden&&window.DEEN_CITY?.visit?b('visit',window.DEEN_CITY.visitText(),'go'):'')+(r.hidden?b('unhide',t.show):b('report',t.rep)+b('hide',t.hide))+(halkaTab&&hboard?.halka?.owner?b('kick',t.kick):'')+
   '<button type="button" class="soc-link" data-soc="tab" data-t="'+lgTab+'">'+esc(t.back)+'</button></div>');
 }
 async function person(fn,args,thanks){
  const mine=ov,c=await signedIn(),t=T();if(!c)return openLeague();let error=null;try{({error}=await c.rpc(fn,args||{}))}catch(e){error=e}
  if(error){try{toast(t.offline)}catch(_){}return}
  if(thanks){try{toast(typeof thanks==='string'?thanks:t.repOk)}catch(_){}}
  await fetchBoards();if(ov===mine)paintLeague();
 }
 function paintLeague(){
  const t=T(),b=board||{rows:[],tier:0},rows=b.rows||[],n=rows.length,wl=weekLeft();
  const tabs='<div class="soc-tabs"><button type="button" class="'+(lgTab==='league'?'on':'')+'" data-soc="tab" data-t="league">'+esc(t.league)+'</button><button type="button" class="'+(lgTab==='halka'?'on':'')+'" data-soc="tab" data-t="halka">'+esc(t.halka)+'</button></div>';
  if(lgTab==='halka')return paintHalka(tabs);
  const pod=n>=3;
  const list=rows.map((r,i)=>{const k=i+1,zone=n>=2&&k<=5&&r.xp>0?' up':n>=10&&k>n-5?' down':'',top=pod&&k<=3,who=ANIMAL.tr[r.companion]?r.companion:'owl';
   return '<li class="soc-li'+zone+(r.me?' me':'')+(top?' pod p'+k:'')+'">'+(top?'<img src="'+(k===1?'assets/companions/'+who+'/'+who+'_celebrate.png':avatar(who))+'" alt="">':'')+'<span class="soc-rk">'+k+'</span>'+(top?'':'<img src="'+avatar(who)+'" alt="">')+'<span class="soc-nm">'+esc(r.me?r.nickname+' ('+t.you+')':r.hidden?t.anon:r.nickname)+'</span><span class="soc-xpv">'+r.xp+' XP</span>'+more(r)+'</li>'+(k===5&&n>5?'<li class="soc-cut up">▲ '+esc(t.up)+'</li>':'')+(n>=10&&k===n-5?'<li class="soc-cut down">▼ '+esc(t.down)+'</li>':'')}).join('');
  body(tabs+lastResult()+'<div class="soc-lg-head">'+CUP.replaceAll('socCup','socCup2')+'<div><h2>'+esc(t.lgName(tierName(b.tier)))+'</h2><p class="soc-muted">'+esc(wl>0?t.left(wl):t.endsToday)+' · '+esc(t.up)+'</p></div></div>'+
   (n<=1?'<p class="soc-muted soc-alone">'+esc(t.alone)+'</p>':'')+'<ol class="soc-list'+(pod?' has-pod':'')+'">'+list+'</ol>'+(n>1?'<p class="soc-muted small soc-tip">'+esc(t.tapHint)+'</p>':'')+
   '<button type="button" class="soc-link" data-soc="editnick">✎ '+esc(t.nick)+': '+esc(read(LG,{}).nick||'')+'</button>');
 }
 function paintHalka(tabs){
  const t=T(),h=hboard;
  if(!h||!h.halka){body(tabs+'<div class="soc-hk-in"><div class="soc-trophy">◎</div><p>'+esc(t.halkaSub)+'</p>'+
   '<label class="soc-lbl">'+esc(t.halkaName)+'<input id="socHkName" maxlength="24" autocomplete="off"></label><button type="button" class="soc-btn" data-soc="hknew">'+esc(t.halkaNew)+'</button>'+
   '<div class="soc-or"></div><label class="soc-lbl">'+esc(t.halkaCode)+'<input id="socHkCode" maxlength="6" autocomplete="off" autocapitalize="characters" class="soc-code"></label><button type="button" class="soc-btn alt" data-soc="hkjoin">'+esc(t.halkaJoin)+'</button><p class="soc-err" id="socHkErr"></p></div>');return}
  const pct=Math.min(100,Math.round(h.total/h.goal*100)),done=h.total>=h.goal,claimed=read(HK,'')===h.week+':'+h.halka.code;
  body(tabs+'<div class="soc-hk"><h2>◎ '+esc(h.halka.name)+'</h2><p class="soc-muted">'+esc(t.week)+'</p><div class="soc-hbar'+(done?' done':'')+'"><i style="width:'+pct+'%"></i><span>'+esc(t.halkaGoal(h.total,h.goal))+'</span></div>'+
   (done?'<div class="soc-res up"><span class="soc-res-i">🎁</span><div><b>'+esc(t.halkaDone)+'</b></div>'+(claimed?'':'<button type="button" class="soc-mini" data-soc="hkclaim">'+esc(t.halkaClaim)+'</button>')+'</div>':'')+
   '<ol class="soc-list">'+(h.rows||[]).map(r=>'<li class="soc-li'+(r.me?' me':'')+'"><img src="'+avatar(ANIMAL.tr[r.companion]?r.companion:'owl')+'" alt=""><span class="soc-nm">'+esc(r.hidden?t.anon:r.nickname)+'</span><span class="soc-xpv">'+r.xp+' XP</span>'+more(r)+'</li>').join('')+'</ol>'+
   '<div class="soc-hk-code">'+esc(t.halkaCode)+': <b>'+esc(h.halka.code)+'</b></div><button type="button" class="soc-btn" data-soc="hkinvite">'+esc(t.halkaInvite)+'</button><button type="button" class="soc-link" data-soc="hkleave">'+esc(t.halkaLeave)+'</button>'+(h.halka.owner?'':'<button type="button" class="soc-link" data-soc="hkreport">'+esc(t.repHk)+'</button>')+'</div>');
 }
 async function halka(fn,args){
  const mine=ov,c=await signedIn();if(!c)return openLeague();const t=T();let error=null;
  try{({error}=await c.rpc(fn,args||{}))}catch(e){error=e}
  if(error){const m=String(error.message||''),msg=/not_found/.test(m)?t.notFound:/full/.test(m)?t.full:/bad_name/.test(m)?t.badName:t.offline,err=document.getElementById('socHkErr');
   if(err)err.textContent=msg;else try{toast(msg)}catch(_){}return}
  await fetchBoards();if(ov===mine)paintLeague();
 }


 /* ---------- Home row ---------- */
 const CUP='<svg class="soc-ic" viewBox="0 0 48 48" aria-hidden="true"><defs><linearGradient id="socCup" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff2b8"/><stop offset=".5" stop-color="#f3c04c"/><stop offset="1" stop-color="#c17f1c"/></linearGradient></defs><path d="M11 10H4c0 9 3 14 10 15M37 10h7c0 9-3 14-10 15" fill="none" stroke="#e0a637" stroke-width="3.4" stroke-linecap="round"/><path d="M11 5h26c0 15-4 24-13 24S11 20 11 5z" fill="url(#socCup)" stroke="#9a620f" stroke-width="1.4"/><path d="M21 28h6v7h-6z" fill="#d6962a"/><path d="M14 41c0-4 4-6 10-6s10 2 10 6v2H14z" fill="url(#socCup)" stroke="#9a620f" stroke-width="1.4"/><path d="M27.5 10.5a6.2 6.2 0 1 0 0 11 7.5 7.5 0 0 1 0-11z" fill="#7a4a08"/></svg>',SUN='<svg class="soc-ic" viewBox="0 0 48 48" aria-hidden="true"><path d="M24 4v5M24 39v5M4 24h5M39 24h5M10 10l3.5 3.5M34.5 34.5 38 38M38 10l-3.5 3.5M13.5 34.5 10 38" stroke="#ffd978" stroke-width="3.6" stroke-linecap="round"/><circle cx="24" cy="24" r="11" fill="#ffc84a" stroke="#c98612" stroke-width="1.5"/><path d="M20.5 21.5a3.6 3.6 0 1 1 4.8 3.4c-1 .4-1.300 1-1.300 2M24 30.2v.1" stroke="#6b3f05" stroke-width="2.6" fill="none" stroke-linecap="round"/></svg>',MOON='<svg class="soc-ic" viewBox="0 0 48 48" aria-hidden="true"><path d="M33 34.5A17 17 0 1 1 26 6a14 14 0 1 0 14 19 17 17 0 0 1-7 9.5z" fill="#c9b4ff" stroke="#6d49d6" stroke-width="1.6"/><path d="m35 8 1.900 4.600 4.600 1.900-4.600 1.900L35 21l-1.900-4.600-4.600-1.900 4.600-1.900z" fill="#ffd978"/></svg>';
 // On the first day the home page shows the lesson and nothing that needs explaining; the questions of the day come after two
 // lessons, the league and the season after four. Somebody who already plays sees everything.
 const early=n=>{try{if(navigator.webdriver===true&&localStorage.getItem('deen_first_test')!=='1')return false;const st=app();return (Number(st?.marketMeta?.lessonsDone)||0)<n&&(Number(st?.xp)||0)<n*160}catch(_){return false}};
 function renderRow(){
  if(document.querySelector('#lesson.active,.cty'))return;
  const st=app(),anchor=document.getElementById('v5Return');let row=document.getElementById('socRow');
  if(!st||!st.onboarded||!anchor||early(2)){row?.remove();return}
  const all=!early(4),t=T(),d=dqToday(),s=season(),b=board,tier=b?b.tier:(read(LG,null)?.tier||0);
  const rows=b?.rows||[],me=rows.findIndex(r=>r.me),wl=weekLeft();
  const sub=me>=0?'<em>'+esc(t.place(me+1))+'</em> · '+esc(wl>0?t.left(wl):t.endsToday):esc(read(LG,null)?.nick?(wl>0?t.endsIn(wl):t.endsToday):t.join);
  const faces=(rows.length>2?rows.slice(0,3).map(r=>ANIMAL.tr[r.companion]?r.companion:'owl'):['lion','owl','wolf']).map(a=>'<i><img src="'+avatar(a)+'" alt="" loading="lazy" decoding="async"></i>').join('');
  const marks=Array.isArray(d?.marks)?d.marks:[],pips=Array.from({length:5},(_,k)=>'<i class="'+(k<marks.length?(marks[k]?'ok':'no'):'')+'"></i>').join('');
  const html=(!leagueOn()||!all?'':'<button type="button" class="soc-tile lg" data-soc="league">'+CUP+'<span class="soc-tx"><b>'+esc(t.lgName(tierName(tier)))+'</b><small>'+sub+'</small></span><span class="soc-faces" aria-hidden="true">'+faces+'</span></button>')+
   '<button type="button" class="soc-tile dq'+(d&&d.complete?' done':'')+'" data-soc="daily">'+SUN+'<span class="soc-tx"><b>'+esc(t.dq)+'</b><span class="soc-pips">'+pips+'</span></span></button>'+
   (!all?'':'<button type="button" class="soc-tile se" data-soc="season">'+MOON+'<span class="soc-tx"><b>'+esc(t.season)+(s.step>s.claimed.length?'<i class="soc-new"></i>':'')+'</b><span class="soc-pbar"><i style="width:'+Math.round(100*s.step/STEPS)+'%"></i></span></span></button>');
  if(!row){row=document.createElement('div');row.id='socRow';row.className='soc-row'}
  // Below the city card when it is there: that one hangs on the day card too, and the two must not push each other away.
  const after=document.getElementById('cityCard')||document.getElementById('dayCard')||document.getElementById('v622StreakPanel')||anchor;if(row.previousElementSibling!==after)after.after(row);
  row.classList.toggle('one',!all);if(row.dataset.sig!==html){row.dataset.sig=html;row.innerHTML=html}
  row.dir=lang()==='ar'?'rtl':'ltr';renderQuest();
 }

 let backAt=0;
 window.addEventListener('deen-account-changed',()=>{
  if(!backAt||!window.DEEN_ACCOUNT?.signedIn?.())return;const fresh=Date.now()-backAt<15*60000;backAt=0;if(!fresh)return;
  // Only from a free screen: not over the "which progress" question, a lesson or the gate itself.
  setTimeout(()=>{let busy=false;try{busy=!!session}catch(_){}if(!busy&&!ov&&!document.querySelector('dialog[open]')&&!document.getElementById('deenAccountGate'))openLeague('league')},900);
 });
 document.addEventListener('click',ev=>{
  const b=ev.target.closest?.('[data-soc]');if(!b||b.disabled)return;const a=b.dataset.soc;
  if(a==='close'){closeOv();run=null;renderRow()}
  else if(a==='daily')openDaily();
  else if(a==='pick')pick(Number(b.dataset.k));
  else if(a==='dqnext')dqNext();
  else if(a==='dqend')dqEnd();
  else if(a==='dqshare'){const s=dqToday();if(s)share(shareText(s))}
  else if(a==='season')openSeason();
  else if(a==='claim')claim(Number(b.dataset.n));
  else if(a==='league')openLeague('league');
  // The gate opens only when it is asked for explicitly; after signing in the learner comes back to the League.
  else if(a==='signin'){closeOv();backAt=Date.now();try{window.DEEN_AUTH_GATE?.show?.({explicit:true})}catch(_){}}
  else if(a==='nick')saveNick();
  else if(a==='editnick')paintNick();
  else if(a==='tab'){lgTab=b.dataset.t;paintLeague()}
  else if(a==='hknew')halka('halka_create',{p_name:document.getElementById('socHkName')?.value||''});
  else if(a==='hkjoin')halka('halka_join',{p_code:document.getElementById('socHkCode')?.value||''});
  else if(a==='who')paintWho(b.dataset.p);
  else if(a==='visit'){const id=b.dataset.p;b.disabled=true;window.DEEN_CITY.visit(id).then(ok=>{if(ok)closeOv();else b.disabled=false})}
  else if(a==='report')person('league_report',{p_pid:b.dataset.p},true);
  else if(a==='hide')person('league_hide',{p_pid:b.dataset.p,p_on:true});
  else if(a==='unhide')person('league_hide',{p_pid:b.dataset.p,p_on:false});
  else if(a==='kick')person('halka_remove',{p_pid:b.dataset.p},KICKED[lang()]||KICKED.tr);
  else if(a==='hkreport')person('halka_report',{},true);
  else if(a==='hkleave'){const calm=()=>{delete b.dataset.sure;b.textContent=T().halkaLeave};if(b.dataset.sure){calm();halka('halka_leave')}else{b.dataset.sure='1';b.textContent=T().sure;haptic('select');setTimeout(()=>{if(b.isConnected&&b.dataset.sure)calm()},5000)}}
  else if(a==='hkinvite'){const c=hboard?.halka?.code;if(c)share(T().halkaShare(c)+'\n'+SITE)}
  else if(a==='hkclaim'){const h=hboard,st=app();if(!h||!st)return;const k=h.week+':'+h.halka.code;if(read(HK,'')===k)return;write(HK,k);st.currency=(Number(st.currency)||0)+30;save();haptic('success');sound('reward');paintLeague()}
  else if(a==='quest')startQuest();
 });
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&ov){closeOv();run=null}});
 document.addEventListener('deen:return-card-rendered',()=>setTimeout(renderRow,0));

 // The engine's old offline league ranks the player against generated names. The real League replaces it, so its weekly
 // "you moved up" celebration (which would contradict the real result) is no longer shown.
 function muteOldLeague(){try{const c=window.celebrate;if(typeof c!=='function'||c.__socMute)return;const w=function(e){if(e&&e.type==='league_promotion')return false;return c.apply(this,arguments)};
  for(const k of Object.keys(c))w[k]=c[k];w.__socMute=true;window.celebrate=w}catch(_){}}
 muteOldLeague();
 function tick(){try{renderRow()}catch(_){}try{watchLessons()}catch(_){}try{checkGrowth()}catch(_){}}
 const start=()=>{muteOldLeague();setInterval(tick,1500);tick();setTimeout(()=>sync().then(()=>read(LG,null)?.nick&&!board?fetchBoards():0).then(()=>renderRow()).catch(()=>{}),4000);window.addEventListener('online',()=>sync(true));
  document.addEventListener('visibilitychange',()=>{if(!document.hidden){tick();sync()}})};
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();

 window.DEEN_SOCIAL=Object.freeze({petName:a=>petName(a),version:'social-v1',openDaily,openLeague,openSeason,todays:()=>todays(),extra:()=>todays(61),rpc:async(fn,args)=>{if(webDev()||!navigator.onLine)return null;const c=await signedIn();if(!c)return null;try{const{data,error}=await c.rpc(fn,args||{});return error?null:data??true}catch(_){return null}},season,stageInfo,sync,shareText:()=>{const s=dqToday();return s?shareText(s):''},
  bubble,startQuest,questProgress,refresh:renderRow,close:closeOv,_setBoards:(a,b)=>{board=a;hboard=b},_paintLeague:paintLeague});
})();

/* Tesbih (tesbih-1): a digital prayer-bead counter. Tap anywhere on the beads: one bead slides along the cord, the count
   goes up and the phone gives a light tick; a finished round (33, 99, 100…) gives a strong pulse, so it works without
   looking. Ready dhikr come with Arabic, reading and meaning; the after-prayer tesbihat runs 33 + 33 + 33 in order; the
   learner can add their own. The place is kept when the app closes. Dhikr is never scored: no XP, Sparkles, league or
   profile count. A private count of today is shown only here.
   Looks (skins) change only colour and material, never the counter: wood is free, others are bought in the Market with
   Sparkles, and two are earned by learning. The texts are to be checked by an expert before release. */
(()=>{
 'use strict';
 if(window.DEEN_TESBIH)return;
 const LANGS=['tr','en','de','fr','ar'];
 const lang=()=>{try{const l=localStorage.getItem('deen_app_language_v1');return LANGS.includes(l)?l:'tr'}catch(_){return'tr'}};
 const app=()=>{try{return state}catch(_){return {}}};
 const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const today=()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
 // ---- Dhikr ----
 const Z={
  subhan:{ar:'سُبْحَانَ اللّٰهِ',rd:{tr:'Sübhânallah',x:'Subhanallah'},mn:{tr:'Allah her türlü eksiklikten uzaktır.',en:'Glory be to Allah.',de:'Gepriesen sei Allah.',fr:'Gloire à Allah.'},t:33},
  hamd:{ar:'الْحَمْدُ لِلّٰهِ',rd:{tr:'Elhamdülillâh',x:'Alhamdulillah'},mn:{tr:'Hamd Allah’a mahsustur.',en:'All praise is due to Allah.',de:'Alles Lob gebührt Allah.',fr:'Louange à Allah.'},t:33},
  akbar:{ar:'اللّٰهُ أَكْبَرُ',rd:{tr:'Allâhu ekber',x:'Allahu akbar'},mn:{tr:'Allah en büyüktür.',en:'Allah is the Greatest.',de:'Allah ist der Größte.',fr:'Allah est le plus grand.'},t:33},
  tevhid:{ar:'لَا إِلٰهَ إِلَّا اللّٰهُ',rd:{tr:'Lâ ilâhe illallah',x:'La ilaha illallah'},mn:{tr:'Allah’tan başka ilah yoktur.',en:'There is no god but Allah.',de:'Es gibt keinen Gott außer Allah.',fr:'Il n’y a de dieu qu’Allah.'},t:100},
  istigfar:{ar:'أَسْتَغْفِرُ اللّٰهَ',rd:{tr:'Estağfirullah',x:'Astaghfirullah'},mn:{tr:'Allah’tan bağışlanma dilerim.',en:'I seek Allah’s forgiveness.',de:'Ich bitte Allah um Vergebung.',fr:'Je demande pardon à Allah.'},t:100},
  salavat:{ar:'اللّٰهُمَّ صَلِّ عَلَى مُحَمَّدٍ',rd:{tr:'Allâhümme salli alâ Muhammed',x:'Allahumma salli ala Muhammad'},mn:{tr:'Allah’ım, Muhammed’e salât eyle.',en:'O Allah, send blessings upon Muhammad.',de:'O Allah, segne Muhammad.',fr:'Ô Allah, prie sur Muhammad.'},t:100}
 };
 const PRESETS=['tesbihat','subhan','hamd','akbar','tevhid','istigfar','salavat'];
 const SEQ=['subhan','hamd','akbar'];
 // ---- Looks ----
 // r: rarity (as in the Market), p: price in Sparkles (0 = free), earn: how an earn-only look is won.
 const SKINS=[
  {id:'wood',r:'common',p:0,c:['#b9783a','#f1c58a','#6b3f17'],cord:'#d8b26a',tas:'#c98a3c'},
  {id:'walnut',r:'common',p:40,c:['#6e4325','#b98a5e','#3a210f'],cord:'#c9a26a',tas:'#8a5a2e'},
  {id:'olive',r:'common',p:50,c:['#9a8a4a','#e3d79a','#5a4f22'],cord:'#d9c98a',tas:'#8a7a3a'},
  {id:'ebony',r:'common',p:60,c:['#2a2422','#7d736b','#0e0b0a'],cord:'#bfa36a',tas:'#3a3230'},
  {id:'amber',r:'rare',p:100,c:['#e09a1c','#ffe08a','#9a5a08'],cord:'#f3d38a',tas:'#e8a83a',glass:1},
  {id:'jade',r:'rare',p:120,c:['#2f8f6a','#9ff0cf','#14533c'],cord:'#d9f2e6',tas:'#2f8f6a'},
  {id:'agate',r:'rare',p:150,c:['#a2362a','#f2a08f','#5a160f'],cord:'#f0c9a0',tas:'#a2362a'},
  {id:'pearl',r:'epic',p:220,c:['#d9dbe8','#ffffff','#9aa0bf'],cord:'#e8e2f2',tas:'#c8c2e6',shine:1},
  {id:'lapis',r:'epic',p:260,c:['#2446a8','#8fb2ff','#0f2160'],cord:'#ffd76a',tas:'#ffd76a',fleck:1},
  {id:'silver',r:'epic',p:300,c:['#8d97a6','#ffffff','#4a5260'],cord:'#dfe6ee',tas:'#e9eef5',shine:1},
  {id:'gold',r:'legendary',p:0,earn:{k:'level',n:20},c:['#1b2d6b','#8fb2ff','#0a1640'],cord:'#ffd76a',tas:'#ffd76a',inlay:1},
  {id:'nur',r:'legendary',p:0,earn:{k:'streak',n:30},c:['#fff3c4','#ffffff','#e0a12b'],cord:'#fff1bf',tas:'#ffd76a',glow:1}
 ];
 const T={
  tr:{title:'Tesbih',list:'Zikirler',skins:'Tesbihim',tesbihat:'Namaz sonrası tesbihat',tesbihatD:'33 Sübhânallah · 33 Elhamdülillâh · 33 Allâhu ekber',
   tap:'Dokun · basılı tut: sıfırla',round:n=>'Tur '+n,today:n=>'Bugün '+n,done:n=>n+' tamam',next:z=>'Sıradaki: '+z,allDone:'Tesbihat tamamlandı',again:'Baştan başla',cont:'Devam et',
   reset:'Sayaç sıfırlandı',add:'Kendi zikrini ekle',addName:'Zikrin adı',addCount:'Kaç kez?',save:'Kaydet',cancel:'Vazgeç',del:'Sil',mine:'Benim zikirlerim',
   vib:'Titreşim',on:'Açık',off:'Kapalı',close:'Kapat',back:'Geri',free:'Ücretsiz',owned:'Sende',use:'Kullan',inUse:'Seçili',buy:'Satın al',
   earnLv:n=>n+'. seviyede açılır',earnSt:n=>n+' günlük seriyle açılır',need:'Biraz daha Pırıltı gerekiyor. Ders bitirerek kazanabilirsin.',bought:'Tesbih senin! Kullanmaya başladın.',
   only:'Sadece görünüm: zikir ve sayaç her tesbihte aynıdır.',privateNote:'Zikir puanlanmaz; bu sayıyı sadece sen görürsün.',
   entry:'Tesbih',entryD:'Zikirlerini dokunarak say. Kaldığın yer saklanır.',entryGo:'Tesbihi aç',where:(z,n,t)=>z+' '+n+' / '+t,
   rar:{common:'Sıradan',rare:'Ender',epic:'Nadir',legendary:'Efsanevi'},
   names:{wood:'Ahşap',walnut:'Ceviz',olive:'Zeytin ağacı',ebony:'Abanoz',amber:'Kehribar',jade:'Yeşim',agate:'Akik',pearl:'Sedef',lapis:'Lacivert taş',silver:'Gümüş püsküllü',gold:'Altın işlemeli',nur:'Nur'}},
  en:{title:'Prayer beads',list:'Dhikr',skins:'My beads',tesbihat:'After-prayer tasbih',tesbihatD:'33 Subhanallah · 33 Alhamdulillah · 33 Allahu akbar',
   tap:'Tap · hold to reset',round:n=>'Round '+n,today:n=>'Today '+n,done:n=>n+' done',next:z=>'Next: '+z,allDone:'Tasbih complete',again:'Start again',cont:'Continue',
   reset:'Counter reset',add:'Add your own dhikr',addName:'Name of the dhikr',addCount:'How many times?',save:'Save',cancel:'Cancel',del:'Delete',mine:'My dhikr',
   vib:'Vibration',on:'On',off:'Off',close:'Close',back:'Back',free:'Free',owned:'Owned',use:'Use',inUse:'In use',buy:'Buy',
   earnLv:n=>'Unlocks at level '+n,earnSt:n=>'Unlocks with a '+n+'-day streak',need:'You need a few more Sparkles. Finish lessons to earn them.',bought:'The beads are yours and in use.',
   only:'Looks only: the dhikr and the counter are the same with every set of beads.',privateNote:'Dhikr is never scored; only you see this count.',
   entry:'Prayer beads',entryD:'Count your dhikr with a tap. Your place is kept.',entryGo:'Open the beads',where:(z,n,t)=>z+' '+n+' / '+t,
   rar:{common:'Common',rare:'Rare',epic:'Epic',legendary:'Legendary'},
   names:{wood:'Wood',walnut:'Walnut',olive:'Olive wood',ebony:'Ebony',amber:'Amber',jade:'Jade',agate:'Agate',pearl:'Mother-of-pearl',lapis:'Lapis',silver:'Silver tassel',gold:'Gold inlay',nur:'Nur'}},
  de:{title:'Gebetskette',list:'Dhikr',skins:'Meine Kette',tesbihat:'Tasbih nach dem Gebet',tesbihatD:'33 Subhanallah · 33 Alhamdulillah · 33 Allahu akbar',
   tap:'Tippen · halten zum Zurücksetzen',round:n=>'Runde '+n,today:n=>'Heute '+n,done:n=>n+' fertig',next:z=>'Als Nächstes: '+z,allDone:'Tasbih fertig',again:'Neu beginnen',cont:'Weiter',
   reset:'Zähler zurückgesetzt',add:'Eigenen Dhikr hinzufügen',addName:'Name des Dhikr',addCount:'Wie oft?',save:'Speichern',cancel:'Abbrechen',del:'Löschen',mine:'Meine Dhikr',
   vib:'Vibration',on:'An',off:'Aus',close:'Schließen',back:'Zurück',free:'Kostenlos',owned:'Im Besitz',use:'Benutzen',inUse:'Aktiv',buy:'Kaufen',
   earnLv:n=>'Ab Level '+n,earnSt:n=>'Mit einer '+n+'-Tage-Serie',need:'Dir fehlen noch Funkeln. Schließe Lektionen ab.',bought:'Die Kette gehört dir und ist aktiv.',
   only:'Nur das Aussehen: Dhikr und Zähler sind bei jeder Kette gleich.',privateNote:'Dhikr wird nie bewertet; nur du siehst diese Zahl.',
   entry:'Gebetskette',entryD:'Zähle deinen Dhikr mit einem Tippen. Deine Stelle bleibt gespeichert.',entryGo:'Kette öffnen',where:(z,n,t)=>z+' '+n+' / '+t,
   rar:{common:'Gewöhnlich',rare:'Selten',epic:'Episch',legendary:'Legendär'},
   names:{wood:'Holz',walnut:'Nussbaum',olive:'Olivenholz',ebony:'Ebenholz',amber:'Bernstein',jade:'Jade',agate:'Achat',pearl:'Perlmutt',lapis:'Lapislazuli',silver:'Silberquaste',gold:'Goldintarsie',nur:'Nur'}},
  fr:{title:'Chapelet',list:'Dhikr',skins:'Mon chapelet',tesbihat:'Tasbih après la prière',tesbihatD:'33 Subhanallah · 33 Alhamdulillah · 33 Allahu akbar',
   tap:'Touche · maintiens pour remettre à zéro',round:n=>'Tour '+n,today:n=>'Aujourd’hui '+n,done:n=>n+' terminé',next:z=>'Ensuite : '+z,allDone:'Tasbih terminé',again:'Recommencer',cont:'Continuer',
   reset:'Compteur remis à zéro',add:'Ajouter ton dhikr',addName:'Nom du dhikr',addCount:'Combien de fois ?',save:'Enregistrer',cancel:'Annuler',del:'Supprimer',mine:'Mes dhikr',
   vib:'Vibration',on:'Activée',off:'Désactivée',close:'Fermer',back:'Retour',free:'Gratuit',owned:'Possédé',use:'Utiliser',inUse:'Utilisé',buy:'Acheter',
   earnLv:n=>'Débloqué au niveau '+n,earnSt:n=>'Débloqué avec une série de '+n+' jours',need:'Il te manque quelques Éclats. Termine des leçons.',bought:'Le chapelet est à toi et utilisé.',
   only:'Apparence seulement : le dhikr et le compteur sont les mêmes avec chaque chapelet.',privateNote:'Le dhikr n’est jamais noté ; toi seul vois ce nombre.',
   entry:'Chapelet',entryD:'Compte ton dhikr d’une touche. Ta place est gardée.',entryGo:'Ouvrir le chapelet',where:(z,n,t)=>z+' '+n+' / '+t,
   rar:{common:'Commun',rare:'Rare',epic:'Épique',legendary:'Légendaire'},
   names:{wood:'Bois',walnut:'Noyer',olive:'Olivier',ebony:'Ébène',amber:'Ambre',jade:'Jade',agate:'Agate',pearl:'Nacre',lapis:'Lapis-lazuli',silver:'Gland d’argent',gold:'Incrusté d’or',nur:'Nur'}},
  ar:{title:'المسبحة',list:'الأذكار',skins:'مسبحتي',tesbihat:'تسبيح ما بعد الصلاة',tesbihatD:'٣٣ سبحان الله · ٣٣ الحمد لله · ٣٣ الله أكبر',
   tap:'انقر · اضغط مطولًا للتصفير',round:n=>'الدورة '+n,today:n=>'اليوم '+n,done:n=>'تمّ '+n,next:z=>'التالي: '+z,allDone:'اكتمل التسبيح',again:'ابدأ من جديد',cont:'متابعة',
   reset:'تم تصفير العداد',add:'أضف ذكرك',addName:'اسم الذكر',addCount:'كم مرة؟',save:'حفظ',cancel:'إلغاء',del:'حذف',mine:'أذكاري',
   vib:'الاهتزاز',on:'مفعّل',off:'متوقف',close:'إغلاق',back:'رجوع',free:'مجاني',owned:'لديك',use:'استخدم',inUse:'مستخدمة',buy:'شراء',
   earnLv:n=>'تُفتح في المستوى '+n,earnSt:n=>'تُفتح بسلسلة '+n+' يومًا',need:'تحتاج إلى بعض اللمعات. أنهِ دروسًا لتكسبها.',bought:'المسبحة لك وهي مستخدمة الآن.',
   only:'المظهر فقط: الذكر والعداد واحد مع كل مسبحة.',privateNote:'لا يُحتسب الذكر بالنقاط؛ هذا العدد لا يراه غيرك.',
   entry:'المسبحة',entryD:'عُدّ أذكارك بنقرة. يُحفظ موضعك.',entryGo:'افتح المسبحة',where:(z,n,t)=>z+' '+n+' / '+t,
   rar:{common:'عادي',rare:'نادر',epic:'ملحمي',legendary:'أسطوري'},
   names:{wood:'خشب',walnut:'جوز',olive:'زيتون',ebony:'أبنوس',amber:'كهرمان',jade:'يشم',agate:'عقيق',pearl:'صدف',lapis:'لازورد',silver:'شرابة فضية',gold:'مطعّمة بالذهب',nur:'نور'}}
 };
 const t=()=>T[lang()];
 const zName=id=>{const L=lang();if(id==='tesbihat')return t().tesbihat;const c=custom().find(x=>x.id===id);if(c)return c.name;const z=Z[id];return !z?id:L==='ar'?z.ar:L==='tr'?z.rd.tr:z.rd.x};
 const zMean=id=>{const z=Z[id];if(!z||lang()==='ar')return'';return z.mn[lang()]||z.mn.en};
 // ---- State ----
 function meta(){const st=app();const m=st.tesbihMeta=st.tesbihMeta&&typeof st.tesbihMeta==='object'?st.tesbihMeta:{};
  if(!PRESETS.includes(m.z)&&!custom(m).some(c=>c.id===m.z))m.z='tesbihat';
  if(!Number.isFinite(m.n))m.n=0;if(!Number.isFinite(m.step))m.step=0;if(!Number.isFinite(m.round))m.round=1;
  if(!Array.isArray(m.owned))m.owned=['wood'];if(!m.owned.includes('wood'))m.owned.unshift('wood');
  if(!SKINS.some(s=>s.id===m.skin))m.skin='wood';if(typeof m.vib!=='boolean')m.vib=true;
  if(!m.day||m.day.date!==today())m.day={date:today(),n:0};return m}
 function custom(m){const x=(m||app().tesbihMeta||{}).custom;return Array.isArray(x)?x:[]}
 let saveT=0;const save=(now)=>{clearTimeout(saveT);const f=()=>{try{saveState()}catch(_){}};if(now)f();else saveT=setTimeout(f,700)};
 // The current step: its dhikr id and target.
 function cur(){const m=meta();if(m.z==='tesbihat'){const s=SEQ[Math.min(m.step,2)];return{id:s,target:33}}
  const c=custom().find(x=>x.id===m.z);if(c)return{id:c.id,target:Math.max(1,Number(c.target)||33)};return{id:m.z,target:Z[m.z].t}}
 // ---- Looks: owned, earned, bought ----
 const skin=id=>SKINS.find(s=>s.id===id)||SKINS[0];
 function earnNow(s){const st=app();if(!s.earn)return 0;
  if(s.earn.k==='level'){try{return window.DEEN_LEVEL?DEEN_LEVEL.level().n:1}catch(_){return 1}}
  return Math.max(Number(st.streak)||0,Number(st.bestStreak)||0,Number(st.longestStreak)||0,Number(st.streakMeta&&st.streakMeta.best)||0)}
 function owned(id){const m=meta(),s=skin(id);if(m.owned.includes(id))return true;if(s.earn&&earnNow(s)>=s.earn.n){m.owned.push(id);save();return true}return false}
 function buy(id){const s=skin(id),L=t(),st=app();if(!s||s.earn||owned(id))return{error:L.owned};
  if((Number(st.currency)||0)<s.p)return{error:L.need};
  st.currency=Math.max(0,(Number(st.currency)||0)-s.p);const m=meta();m.owned.push(id);m.skin=id;
  try{const mm=st.marketMeta;if(mm&&Array.isArray(mm.history)){mm.history.push({at:Date.now(),tesbih:id,price:s.p});mm.history=mm.history.slice(-60)}}catch(_){}
  save(true);try{updateUI()}catch(_){}refresh();return{ok:true,msg:L.bought}}
 function use(id){if(!owned(id))return false;meta().skin=id;save(true);refresh();return true}
 // ---- Haptics: a tick per bead, a strong pulse per round ----
 let H=null;
 function hap(kind){const m=meta();if(!m.vib)return;try{if(window.DEEN_DS_HAPTIC&&DEEN_DS_HAPTIC.enabled&&!DEEN_DS_HAPTIC.enabled())return}catch(_){}
  try{if(H===null){const C=window.Capacitor;const nat=!!(C&&(C.isNativePlatform?C.isNativePlatform():C.getPlatform&&C.getPlatform()!=='web'));H=nat&&window.DEEN_NATIVE_PLUGIN?DEEN_NATIVE_PLUGIN('Haptics'):false}}catch(_){H=false}
  const call=(fn,a)=>{try{const p=H&&H[fn]&&H[fn](a);p&&p.catch&&p.catch(()=>{})}catch(_){}};
  if(H){if(kind==='tick')call('impact',{style:'LIGHT'});else if(kind==='round')call('impact',{style:'HEAVY'});else call('notification',{type:'SUCCESS'});return}
  try{navigator.vibrate&&navigator.vibrate(kind==='tick'?8:kind==='round'?[40]:[40,80,40])}catch(_){}}
 // ---- Drawing ----
 const NB=17;
 function defs(s,p){const c=s.c;return '<defs><radialGradient id="'+p+'g" cx="35%" cy="30%" r="75%"><stop offset="0" stop-color="'+c[1]+'"/><stop offset=".45" stop-color="'+c[0]+'"/><stop offset="1" stop-color="'+c[2]+'"/></radialGradient>'+
  (s.glow?'<filter id="'+p+'f" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="3"/></filter>':'')+'</defs>'}
 function bead(s,p,x,y,r){x=+x;y=+y;const f=v=>(+v).toFixed(1);let h='';
  if(s.glow)h+='<circle cx="'+x+'" cy="'+y+'" r="'+(r+5)+'" fill="#ffd76a" opacity=".45" filter="url(#'+p+'f)"/>';
  h+='<circle cx="'+x+'" cy="'+(y+r*.22)+'" r="'+r+'" fill="rgba(0,0,0,.28)"/><circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="url(#'+p+'g)"'+(s.glass?' fill-opacity=".92"':'')+'/>';
  if(s.inlay)h+='<circle cx="'+x+'" cy="'+y+'" r="'+(r*.62)+'" fill="none" stroke="#ffd76a" stroke-width="'+(r*.16)+'" stroke-dasharray="'+(r*.5)+' '+(r*.3)+'"/>';
  if(s.fleck)h+='<circle cx="'+(x+r*.3)+'" cy="'+(y+r*.25)+'" r="'+(r*.12)+'" fill="#ffd76a"/><circle cx="'+(x-r*.25)+'" cy="'+(y+r*.4)+'" r="'+(r*.09)+'" fill="#ffd76a"/>';
  h+='<ellipse cx="'+(x-r*.32)+'" cy="'+(y-r*.36)+'" rx="'+(r*.34)+'" ry="'+(r*.24)+'" fill="#fff" opacity="'+(s.shine?'.9':'.55')+'"/>';
  return h}
 // The big strand: an oval loop of beads, the long "imame" bead and the tassel at the bottom. off: beads moved so far.
 const W=300,HH=380,CX=150,CY=180,RX=112,RY=150;
 const G=.34;function loopPos(u){const a=Math.PI/2+G+u*(Math.PI*2-2*G);return[CX+RX*Math.cos(a),CY+RY*Math.sin(a)]} // u=0 just beside the imame, u=1 on its other side
 function strand(s,off,p){p=p||'tb';let h=defs(s,p)+'<ellipse cx="'+CX+'" cy="'+CY+'" rx="'+RX+'" ry="'+RY+'" fill="none" stroke="'+s.cord+'" stroke-opacity=".55" stroke-width="2"/>';
  for(let i=0;i<NB;i++){let u=((i+off)%NB+NB)%NB/NB;const [x,y]=loopPos(u);h+=bead(s,p,x.toFixed(1),y.toFixed(1),15)}
  const iy=CY+RY;
  h+='<rect x="'+(CX-9)+'" y="'+(iy-14)+'" width="18" height="38" rx="9" fill="url(#'+p+'g)"/><path d="M'+CX+' '+(iy+24)+' l-14 44 h28 z" fill="'+s.tas+'"/><path d="M'+(CX-10)+' '+(iy+50)+' h20" stroke="rgba(0,0,0,.25)" stroke-width="2"/>';
  return h}
 // A small preview for cards: a curved row of beads.
 function art(id){const s=skin(id),p='ta'+id;let h='<svg class="tes-art" viewBox="0 0 124 80" aria-hidden="true">'+defs(s,p)+'<path d="M8 22 Q62 92 116 22" fill="none" stroke="'+s.cord+'" stroke-width="1.6" opacity=".7"/>';
  for(let i=0;i<7;i++){const tt=i/6;h+=bead(s,p,(8+108*tt).toFixed(1),(22+112*tt*(1-tt)).toFixed(1),8.5)}
  h+='<rect x="57" y="62" width="10" height="14" rx="5" fill="url(#'+p+'g)"/></svg>';return h}
 // ---- Screen ----
 let el=null,off=0,shown=0,anim=0;
 function counterHtml(){const m=meta(),c=cur(),L=t();
  const seg=m.z==='tesbihat'?SEQ.map((_,i)=>'<i class="'+(i<m.step?'on':i===m.step?'now':'')+'"></i>').join(''):'';
  return {n:m.n,target:c.target,seg,round:m.z==='tesbihat'?'':L.round(m.round)}}
 function zkHtml(){const c=cur(),z=Z[c.id],L=t(),lg=lang();
  if(!z)return '<div class="tes-zk"><div class="tes-ok big">'+esc(zName(c.id))+'</div></div>';
  return '<div class="tes-zk"><div class="tes-ar" lang="ar" dir="rtl">'+z.ar+'</div>'+(lg==='ar'?'':'<div class="tes-ok">'+esc(zName(c.id))+'</div><div class="tes-mn">'+esc(zMean(c.id))+'</div>')+'</div>'}
 function draw(){if(!el)return;const s=skin(meta().skin);el.querySelector('.tes-svg').innerHTML=strand(s,shown)}
 function paint(){if(!el)return;const m=meta(),L=t(),c=counterHtml();
  el.dataset.skin=m.skin;
  el.querySelector('.tes-title').textContent=m.z==='tesbihat'?L.tesbihat:L.title;
  el.querySelector('.tes-zkw').innerHTML=zkHtml();
  el.querySelector('.tes-n').textContent=String(c.n);el.querySelector('.tes-t').textContent='/ '+c.target;
  el.querySelector('.tes-seg').innerHTML=c.seg;el.querySelector('.tes-round').textContent=c.round;
  el.querySelector('.tes-today').textContent=L.today(m.day.n);
  el.querySelector('.tes-vib').setAttribute('aria-pressed',String(m.vib));el.querySelector('.tes-vib').classList.toggle('off',!m.vib);
  draw()}
 const reduced=()=>document.documentElement.classList.contains('v5-reduce')||matchMedia('(prefers-reduced-motion: reduce)').matches;
 function slide(){off++;if(reduced()){shown=off;draw();return}
  const from=shown,to=off,t0=performance.now(),d=170;cancelAnimationFrame(anim);
  const step=now=>{const k=Math.min(1,(now-t0)/d),e=1-Math.pow(1-k,3);shown=from+(to-from)*e;draw();if(k<1)anim=requestAnimationFrame(step);else shown=to};anim=requestAnimationFrame(step)}
 function count(){
  const m=meta(),c=cur(),L=t();if(el&&el.querySelector('.tes-done:not([hidden])'))return;
  m.n++;m.day.n++;slide();
  const nEl=el&&el.querySelector('.tes-n');if(nEl){nEl.classList.remove('pop');void nEl.offsetWidth;nEl.classList.add('pop')}
  if(m.n>=c.target){
   if(m.z==='tesbihat'){hap(m.step>=2?'done':'round');m.n=c.target;paint();showDone();save(true);return}
   hap('round');m.n=0;m.round++;flash()}
  else hap('tick');
  paint();save()}
 function flash(){if(!el)return;const f=el.querySelector('.tes-flash');f.classList.remove('go');void f.offsetWidth;f.classList.add('go')}
 function showDone(){const m=meta(),L=t(),d=el.querySelector('.tes-done');const last=m.step>=2;
  d.querySelector('.tes-done-n').textContent=String(cur().target);
  d.querySelector('h3').textContent=last?L.allDone:L.done(zName(SEQ[m.step]));
  d.querySelector('p').textContent=last?'':L.next(zName(SEQ[m.step+1]));
  d.querySelector('.tes-steps').innerHTML=SEQ.map((s,i)=>'<span class="'+(i<=m.step?'ok':i===m.step+1?'now':'')+'">'+(i<=m.step?'✓ ':'')+esc(zName(s))+'</span>').join('');
  d.querySelector('.tes-go').textContent=last?L.again:L.cont;d.hidden=false;flash();
  setTimeout(()=>{try{d.querySelector('.tes-go').focus({preventScroll:true})}catch(_){}},300)}
 function nextStep(){const m=meta(),d=el.querySelector('.tes-done');d.hidden=true;if(m.step>=2){m.step=0}else m.step++;m.n=0;paint();save(true)}
 function resetCount(){const m=meta();m.n=0;if(m.z==='tesbihat')m.step=0;m.round=1;paint();save(true);hap('round');toast(t().reset)}
 function toast(msg){try{if(typeof window.toast==='function'){window.toast(msg);return}}catch(_){}}
 function open(){
  if(el){return}
  const L=t();meta();shown=off=0;
  el=document.createElement('div');el.className='tes';el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');el.setAttribute('aria-label',L.title);if(lang()==='ar')el.dir='rtl';
  el.innerHTML='<div class="tes-top"><button type="button" class="tes-ic tes-back" aria-label="'+esc(L.back)+'">‹</button><b class="tes-title"></b>'+
   '<span class="tes-acts"><button type="button" class="tes-ic tes-vib" aria-label="'+esc(L.vib)+'"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="8" y="3" width="8" height="18" rx="2" fill="none" stroke="currentColor" stroke-width="2"/><path d="M4 8v8M20 8v8" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg></button>'+
   '<button type="button" class="tes-ic tes-skin" aria-label="'+esc(L.skins)+'"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="5" r="2.6" fill="currentColor"/><circle cx="18" cy="9.5" r="2.6" fill="currentColor"/><circle cx="16.5" cy="16.5" r="2.6" fill="currentColor"/><circle cx="7.5" cy="16.5" r="2.6" fill="currentColor"/><circle cx="6" cy="9.5" r="2.6" fill="currentColor"/></svg></button>'+
   '<button type="button" class="tes-ic tes-list" aria-label="'+esc(L.list)+'"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 7h14M5 12h14M5 17h9" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg></button></span></div>'+
   '<div class="tes-zkw"></div>'+
   '<div class="tes-pad" role="button" tabindex="0" aria-label="'+esc(L.tap)+'"><span class="tes-flash"></span><svg class="tes-svg" viewBox="0 0 '+W+' '+HH+'" aria-hidden="true"></svg>'+
   '<div class="tes-cnt"><b class="tes-n"></b><span class="tes-t"></span><em class="tes-round"></em></div></div>'+
   '<div class="tes-seg"></div><p class="tes-hint">'+esc(L.tap)+'</p><p class="tes-today" title="'+esc(L.privateNote)+'"></p>'+
   '<div class="tes-done" hidden><span class="tes-done-glow"></span><span class="tes-done-ring"><b class="tes-done-n"></b></span><h3></h3><p></p><div class="tes-steps"></div><button type="button" class="tes-go"></button></div>';
  (document.getElementById('phone')||document.body).append(el);
  requestAnimationFrame(()=>el&&el.classList.add('in'));
  paint();
  const pad=el.querySelector('.tes-pad');let hold=0,held=false;
  pad.addEventListener('pointerdown',e=>{held=false;clearTimeout(hold);hold=setTimeout(()=>{held=true;resetCount()},800)});
  const up=()=>{clearTimeout(hold);if(held){held=false;return}count()};
  pad.addEventListener('pointerup',up);pad.addEventListener('pointercancel',()=>clearTimeout(hold));pad.addEventListener('pointerleave',()=>clearTimeout(hold));
  pad.addEventListener('keydown',e=>{if(e.key===' '||e.key==='Enter'){e.preventDefault();count()}});
  el.querySelector('.tes-back').addEventListener('click',close);
  el.querySelector('.tes-go').addEventListener('click',nextStep);
  el.querySelector('.tes-vib').addEventListener('click',()=>{const m=meta();m.vib=!m.vib;paint();save(true);toast(t().vib+': '+(m.vib?t().on:t().off));if(m.vib)hap('tick')});
  el.querySelector('.tes-list').addEventListener('click',openList);
  el.querySelector('.tes-skin').addEventListener('click',openSkins);
  el.addEventListener('keydown',e=>{if(e.key==='Escape'){if(sheet)closeSheet();else close()}});
  setTimeout(()=>{try{pad.focus({preventScroll:true})}catch(_){}},200);
 }
 function close(){if(!el)return;closeSheet();save(true);const e=el;el=null;e.classList.remove('in');setTimeout(()=>e.remove(),reduced()?0:240);refreshEntries()}
 function refresh(){if(el)paint();refreshEntries()}
 // ---- Sheets: dhikr list, looks ----
 let sheet=null;
 function closeSheet(){if(!sheet)return;const s=sheet;sheet=null;s.classList.remove('in');setTimeout(()=>s.remove(),220)}
 function mkSheet(title,body){closeSheet();const L=t();const s=document.createElement('div');s.className='tes-sheet';s.setAttribute('role','dialog');s.setAttribute('aria-modal','true');s.setAttribute('aria-label',title);if(lang()==='ar')s.dir='rtl';
  s.innerHTML='<div class="tes-sheet-back"></div><div class="tes-sheet-card"><div class="tes-sheet-h"><b>'+esc(title)+'</b><button type="button" class="tes-ic tes-sheet-x" aria-label="'+esc(L.close)+'">×</button></div><div class="tes-sheet-body">'+body+'</div></div>';
  (el||document.getElementById('phone')||document.body).append(s);sheet=s;requestAnimationFrame(()=>requestAnimationFrame(()=>s.classList.add('in')));
  s.querySelector('.tes-sheet-back').addEventListener('click',closeSheet);s.querySelector('.tes-sheet-x').addEventListener('click',closeSheet);return s}
 function openList(){const L=t(),m=meta();
  const row=(id,ar,name,sub,n,mine)=>'<button type="button" class="tes-it'+(m.z===id?' sel':'')+'" data-z="'+esc(id)+'"><span class="tes-it-ar" lang="ar" dir="rtl">'+ar+'</span><span class="tes-it-tx"><b>'+esc(name)+'</b>'+(sub?'<small>'+esc(sub)+'</small>':'')+'</span><em>'+n+'</em>'+(mine?'<span class="tes-del" data-del="'+esc(id)+'" role="button" aria-label="'+esc(L.del)+'">×</span>':'')+'</button>';
  let b=row('tesbihat','تسبيحات',L.tesbihat,L.tesbihatD,99);
  for(const id of PRESETS.slice(1)){const z=Z[id];b+=row(id,z.ar.replace(/[ً-ٰٟ]/g,''),zName(id),zMean(id),z.t)}
  const cs=custom();if(cs.length){b+='<h4>'+esc(L.mine)+'</h4>'+cs.map(c=>row(c.id,'ذكر',c.name,'',c.target,true)).join('')}
  b+='<form class="tes-add"><b>'+esc(L.add)+'</b><input id="tesAddName" maxlength="40" placeholder="'+esc(L.addName)+'" required><label>'+esc(L.addCount)+' <select id="tesAddCount"><option>33</option><option>99</option><option selected>100</option><option>1000</option></select></label><button type="submit">'+esc(L.save)+'</button></form>';
  const s=mkSheet(L.list,b);
  s.addEventListener('click',e=>{const d=e.target.closest('[data-del]');if(d){e.stopPropagation();const m=meta();m.custom=custom().filter(c=>c.id!==d.dataset.del);if(m.z===d.dataset.del){m.z='tesbihat';m.n=0;m.step=0}save(true);openList();refresh();return}
   const z=e.target.closest('[data-z]');if(!z)return;const m=meta();if(m.z!==z.dataset.z){m.z=z.dataset.z;m.n=0;m.step=0;m.round=1;save(true)}closeSheet();refresh();try{DEEN_DS_HAPTIC.select()}catch(_){}});
  s.querySelector('.tes-add').addEventListener('submit',e=>{e.preventDefault();const name=String(s.querySelector('#tesAddName').value||'').trim().slice(0,40);if(!name)return;
   const m=meta();m.custom=custom().slice(-19);const id='c'+Date.now().toString(36);m.custom.push({id,name,target:Number(s.querySelector('#tesAddCount').value)||100});m.z=id;m.n=0;m.round=1;save(true);closeSheet();refresh()})}
 function skinCard(s,L){const m=meta(),own=owned(s.id),inUse=m.skin===s.id;
  const st=inUse?L.inUse:own?L.use:s.earn?(s.earn.k==='level'?L.earnLv(s.earn.n):L.earnSt(s.earn.n)):s.p?'':L.free;
  return '<button type="button" class="tes-sk'+(inUse?' sel':'')+(own?'':' locked')+'" data-sk="'+s.id+'" data-r="'+s.r+'">'+art(s.id)+'<b>'+esc(L.names[s.id])+'</b><small class="tes-rar" data-r="'+s.r+'">'+esc(L.rar[s.r])+'</small>'+
   (own||s.earn||!s.p?'<em>'+esc(st)+'</em>':'<em class="tes-price"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.5l7.5 6-7.5 13-7.5-13z" fill="#ffd978" stroke="#a8711c" stroke-width="1.2"/></svg>'+s.p+'</em>')+'</button>'}
 function openSkins(){const L=t();const s=mkSheet(L.skins,'<p class="tes-only">'+esc(L.only)+'</p><div class="tes-skins">'+SKINS.map(x=>skinCard(x,L)).join('')+'</div>');
  s.addEventListener('click',e=>{const b=e.target.closest('[data-sk]');if(!b)return;const id=b.dataset.sk,x=skin(id);
   if(owned(id)){use(id);openSkins();try{DEEN_DS_HAPTIC.select()}catch(_){}return}
   if(x.earn){toast(x.earn.k==='level'?L.earnLv(x.earn.n):L.earnSt(x.earn.n));return}
   const r=buy(id);toast(r.ok?r.msg:r.error);if(r.ok){hap('done');openSkins()}})}
 // ---- Entry cards: in the Qur'an hub and on the home screen ----
 function entryHtml(cls){const m=meta(),L=t(),c=cur();
  return '<button type="button" class="tes-entry '+cls+'" data-tes-open="1"><span class="tes-entry-art">'+art(m.skin)+'</span><span class="tes-entry-tx"><b>'+esc(L.entry)+'</b><small>'+esc(m.n?L.where(zName(c.id),m.n,c.target):L.entryD)+'</small></span><span class="tes-entry-go" aria-hidden="true">›</span></button>'}
 function refreshEntries(){
  try{const q=document.querySelector('#deenQuranPathView .deen-path-home');if(q){let e=q.querySelector('.tes-entry');const h=entryHtml('tes-entry-quran');if(!e){q.insertAdjacentHTML('beforeend',h)}else if(e.outerHTML!==h)e.outerHTML=h}}catch(_){}
  try{const ls=document.getElementById('learnScroll'),p=document.getElementById('v5Paths');if(ls&&p){let e=ls.querySelector(':scope>.tes-entry');const h=entryHtml('tes-entry-home');if(!e)p.insertAdjacentHTML('beforebegin',h);else if(e.outerHTML!==h)e.outerHTML=h}}catch(_){}}
 document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-tes-open]');if(!b)return;try{DEEN_DS_HAPTIC.tap()}catch(_){}open()});
 function install(){
  if(!document.body){setTimeout(install,50);return}
  refreshEntries();let q=0;
  new MutationObserver(()=>{if(q)return;q=requestAnimationFrame(()=>{q=0;if(!document.querySelector('.tes-entry-quran')&&document.querySelector('#deenQuranPathView .deen-path-home')||!document.querySelector('.tes-entry-home')&&document.getElementById('v5Paths'))refreshEntries()})}).observe(document.body,{childList:true,subtree:true});
  document.addEventListener('visibilitychange',()=>{if(document.hidden)save(true)});
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',install,{once:true});else install();
 window.DEEN_TESBIH=Object.freeze({version:'tesbih-1',open,close,count:()=>count(),state:()=>{const m=meta(),c=cur();return{z:m.z,n:m.n,step:m.step,round:m.round,target:c.target,skin:m.skin,owned:m.owned.slice(),today:m.day.n}},
  earnText:id=>{const s=skin(id),L=t();return !s.earn?'':s.earn.k==='level'?L.earnLv(s.earn.n):L.earnSt(s.earn.n)},skins:()=>SKINS.map(s=>({id:s.id,r:s.r,price:s.p,earn:s.earn?Object.assign({},s.earn):null,name:t().names[s.id],owned:owned(s.id),inUse:meta().skin===s.id})),buy,use,art,only:()=>t().only,presets:PRESETS.slice()});
})();

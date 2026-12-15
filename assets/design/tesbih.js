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
 // r: rarity, p: price in Sparkles (0 = free or not sold), earn: how an earn-only look is won. c: light, mid, dark colours;
 // the other keys pick the material texture (wood grain, marble, agate bands, amber light, pearl sheen, metal, inlay…).
 const SKINS=[
  {id:'wood',r:'common',p:0,c:['#e9b97a','#b9783a','#5c3312'],grain:{col:'#6b3a14',f:'0.015 0.22',k:7,o:-3.2},gloss:.45,cord:'#d8b26a',tas:'#c98a3c'},
  {id:'sandal',r:'common',p:50,c:['#f6e2bf','#d2ad78','#8a6434'],grain:{col:'#9a6a32',f:'0.012 0.35',k:5,o:-2.7},gloss:.35,cord:'#e9d2a6',tas:'#c49a5e'},
  {id:'walnut',r:'common',p:40,c:['#a8774c','#6e4325','#2c170a'],grain:{col:'#24120a',f:'0.02 0.16',k:6,o:-2.6},knot:1,gloss:.5,cord:'#c9a26a',tas:'#7a4a24'},
  {id:'olive',r:'common',p:50,c:['#efdca0','#c4a95e','#6e5a26'],grain:{col:'#4a3812',f:'0.03 0.1',k:8,o:-4.2,oct:3},gloss:.45,cord:'#e3d49a',tas:'#9a8440'},
  {id:'ebony',r:'common',p:60,c:['#5a5048','#221c19','#060403'],grain:{col:'#8a7a6c',f:'0.01 0.3',k:5,o:-3.3},gloss:.85,cord:'#bfa36a',tas:'#2e2622'},
  {id:'rosewood',r:'common',p:60,c:['#d98a6a','#8e3d25','#3a120a'],grain:{col:'#2a0a04',f:'0.018 0.2',k:7,o:-3.4},gloss:.6,cord:'#e0b48a',tas:'#8e3d25'},
  {id:'amber',r:'rare',p:100,c:['#ffcf4a','#c96a06','#4a1c00'],amber:1,gloss:.9,cord:'#f3d38a',tas:'#e8a83a'},
  {id:'kuka',r:'rare',p:110,c:['#8a5a38','#4a2a16','#170a03'],grain:{col:'#0e0502',f:'0.06 0.5',k:5,o:-2.4,oct:3},flecks:'#e9eef5',fl:8,gloss:.55,cord:'#d9c2a0',tas:'#5a3a22'},
  {id:'jade',r:'rare',p:120,c:['#8fe0b8','#2f8f6a','#0f4a33'],marble:{col:'#d8ffe9',col2:'#0b3a27',f:'0.035'},gloss:.55,cord:'#d9f2e6',tas:'#2f8f6a'},
  {id:'meer',r:'rare',p:130,c:['#fffaf0','#efdcb8','#b58e52'],marble:{col:'#c9964c',col2:'#fff8e8',f:'0.025'},gloss:.3,cord:'#e8d9bd',tas:'#c9a26a'},
  {id:'turq',r:'rare',p:140,c:['#9cf1ea','#2bb5b0','#0d5a5c'],marble:{col:'#c9fff8',col2:'#0b4b50',f:'0.04'},net:'#3a2a1a',gloss:.5,cord:'#e6f4ef',tas:'#2bb5b0'},
  {id:'agate',r:'rare',p:150,c:['#f2a08f','#b23a28','#4e120a'],bands:['#f7d2b8','#c4452f','#8a1f12','#e98a6a','#5e150b'],gloss:.75,cord:'#f0c9a0',tas:'#a2362a'},
  {id:'pearl',r:'epic',p:220,c:['#ffffff','#dcdcea','#9a9cb8'],irid:1,gloss:.95,cord:'#e8e2f2',tas:'#c8c2e6'},
  {id:'tiger',r:'epic',p:240,c:['#f3c35a','#a8641a','#3a1a04'],tiger:1,gloss:.75,cord:'#f0d090',tas:'#a8641a'},
  {id:'oltu',r:'epic',p:250,c:['#4a4a52','#15151a','#020203'],grain:{col:'#3a3a44',f:'0.02 0.05',k:3,o:-1.6},gloss:.7,cord:'#c9ced8',tas:'#20202a'},
  {id:'lapis',r:'epic',p:260,c:['#5c82e6','#1f3fa0','#08164f'],marble:{col:'#7aa0ff',col2:'#050d33',f:'0.05'},flecks:'#ffd76a',veins:1,gloss:.7,cord:'#ffd76a',tas:'#ffd76a'},
  {id:'coral',r:'epic',p:270,c:['#ffa58a','#e0452e','#7a140a'],pores:1,gloss:.6,cord:'#ffd2c2',tas:'#e0452e'},
  {id:'amethyst',r:'epic',p:280,c:['#e2b8ff','#8a3ad0','#2e0a52'],amber:1,glow:'#f3dcff',glow2:'#b46cf0',inc:'#ffffff',marble:{col:'#f0d6ff',col2:'#3a0a66',f:'0.04'},gloss:.9,cord:'#e8d6ff',tas:'#8a3ad0'},
  {id:'silver',r:'epic',p:300,c:['#ffffff','#a7b0bf','#3b4250'],metal:1,gloss:1,cord:'#dfe6ee',tas:'#e9eef5'},
  {id:'crystal',r:'epic',p:300,c:['#ffffff','#cfe4ff','#6a86b8'],crystal:1,gloss:1,cord:'#e8f0ff',tas:'#cfe4ff'},
  {id:'gold',r:'legendary',p:0,earn:{k:'level',n:20},c:['#3a56b0','#172a72','#050c30'],filigree:1,gloss:.75,cord:'#ffd76a',tas:'#ffd76a'},
  {id:'nur',r:'legendary',p:0,earn:{k:'streak',n:30},c:['#ffffff','#ffe9a8','#d99a22'],nur:1,irid:1,gloss:1,cord:'#fff1bf',tas:'#ffd76a'},
  {id:'obsidian',r:'legendary',p:0,earn:{k:'level',n:40},c:['#3a3f4a','#0c0d12','#000000'],irid:1,iridSoft:1,gloss:1,cord:'#b8bfd0',tas:'#1a1c24'},
  {id:'telkari',r:'legendary',p:0,earn:{k:'lessons',n:100},c:['#4a5262','#232a38','#0a0e18'],filigree:1,fcol:'#e9eef5',metal2:1,gloss:.85,cord:'#e9eef5',tas:'#e9eef5'},
  {id:'ramazan',r:'event',p:0,earn:{k:'event',n:1},c:['#3150a8','#14246a','#040a2a'],crescent:1,flecks:'#fff3c4',fl:6,gloss:.7,cord:'#ffd76a',tas:'#ffd76a'},
  {id:'bayram',r:'event',p:0,earn:{k:'event',n:1},c:['#5fd19a','#167a4e','#043a22'],tile:1,gloss:.7,cord:'#ffd76a',tas:'#ffd76a'}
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
 const T2={
  tr:{sandal:'Sandal ağacı',rosewood:'Gül ağacı',kuka:'Kuka',meer:'Lületaşı',turq:'Firuze',tiger:'Kaplan gözü',oltu:'Oltu taşı',coral:'Mercan',amethyst:'Ametist',crystal:'Kristal',obsidian:'Obsidyen',telkari:'Gümüş telkari',ramazan:'Ramazan',bayram:'Bayram',
   _:{event:'Etkinlik',earnLs:n=>n+' dersle açılır',earnEv:'Etkinlik döneminde gelir',view:'Görünüm',ring:'Halka',line:'Dikey ip',pull:'Taneyi aşağı çek ya da dokun · basılı tut: sıfırla'}},
  en:{sandal:'Sandalwood',rosewood:'Rosewood',kuka:'Kuka',meer:'Meerschaum',turq:'Turquoise',tiger:'Tiger’s eye',oltu:'Oltu stone',coral:'Coral',amethyst:'Amethyst',crystal:'Crystal',obsidian:'Obsidian',telkari:'Silver filigree',ramazan:'Ramadan',bayram:'Eid',
   _:{event:'Event',earnLs:n=>'Unlocks after '+n+' lessons',earnEv:'Comes with a special event',view:'View',ring:'Ring',line:'Hanging strand',pull:'Pull a bead down or tap · hold to reset'}},
  de:{sandal:'Sandelholz',rosewood:'Rosenholz',kuka:'Kuka',meer:'Meerschaum',turq:'Türkis',tiger:'Tigerauge',oltu:'Oltu-Stein',coral:'Koralle',amethyst:'Amethyst',crystal:'Kristall',obsidian:'Obsidian',telkari:'Silberfiligran',ramazan:'Ramadan',bayram:'Bayram',
   _:{event:'Ereignis',earnLs:n=>'Nach '+n+' Lektionen',earnEv:'Kommt zu einem besonderen Anlass',view:'Ansicht',ring:'Ring',line:'Hängende Kette',pull:'Perle nach unten ziehen oder tippen · halten zum Zurücksetzen'}},
  fr:{sandal:'Santal',rosewood:'Bois de rose',kuka:'Kuka',meer:'Écume de mer',turq:'Turquoise',tiger:'Œil-de-tigre',oltu:'Pierre d’Oltu',coral:'Corail',amethyst:'Améthyste',crystal:'Cristal',obsidian:'Obsidienne',telkari:'Filigrane d’argent',ramazan:'Ramadan',bayram:'Aïd',
   _:{event:'Événement',earnLs:n=>'Débloqué après '+n+' leçons',earnEv:'Arrive avec un événement spécial',view:'Vue',ring:'Anneau',line:'Chapelet suspendu',pull:'Tire une perle vers le bas ou touche · maintiens pour remettre à zéro'}},
  ar:{sandal:'صندل',rosewood:'خشب الورد',kuka:'كوكا',meer:'حجر المرشوم',turq:'فيروز',tiger:'عين النمر',oltu:'حجر أولتو',coral:'مرجان',amethyst:'جمشت',crystal:'كريستال',obsidian:'سبج',telkari:'تخريم فضي',ramazan:'رمضان',bayram:'العيد',
   _:{event:'مناسبة',earnLs:n=>'تُفتح بعد '+n+' درسًا',earnEv:'تأتي مع مناسبة خاصة',view:'العرض',ring:'حلقة',line:'مسبحة معلّقة',pull:'اسحب حبة إلى الأسفل أو انقر · اضغط مطولًا للتصفير'}}
 };
 for(const k in T2){const x=T2[k];Object.assign(T[k],x._);delete x._;Object.assign(T[k].names,x);T[k].rar.event=T[k].event}
 const t=()=>T[lang()];
 const zName=id=>{const L=lang();if(id==='tesbihat')return t().tesbihat;const c=custom().find(x=>x.id===id);if(c)return c.name;const z=Z[id];return !z?id:L==='ar'?z.ar:L==='tr'?z.rd.tr:z.rd.x};
 const zMean=id=>{const z=Z[id];if(!z||lang()==='ar')return'';return z.mn[lang()]||z.mn.en};
 // ---- State ----
 function meta(){const st=app();const m=st.tesbihMeta=st.tesbihMeta&&typeof st.tesbihMeta==='object'?st.tesbihMeta:{};
  if(!PRESETS.includes(m.z)&&!custom(m).some(c=>c.id===m.z))m.z='tesbihat';
  if(!Number.isFinite(m.n))m.n=0;if(!Number.isFinite(m.step))m.step=0;if(!Number.isFinite(m.round))m.round=1;
  if(!Array.isArray(m.owned))m.owned=['wood'];if(!m.owned.includes('wood'))m.owned.unshift('wood');
  if(!SKINS.some(s=>s.id===m.skin))m.skin='wood';if(typeof m.vib!=='boolean')m.vib=true;if(m.view!=='ring'&&m.view!=='line')m.view='line';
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
  if(s.earn.k==='event')return 0;
  if(s.earn.k==='lessons')return Array.isArray(st.history)?st.history.length:0;
  return Math.max(Number(st.streak)||0,Number(st.bestStreak)||0,Number(st.longestStreak)||0,Number(st.streakMeta&&st.streakMeta.best)||0)}
 function owned(id){const m=meta(),s=skin(id);if(m.owned.includes(id))return true;if(s.earn&&earnNow(s)>=s.earn.n){m.owned.push(id);save();return true}return false}
 function buy(id){const s=skin(id),L=t(),st=app();if(!s||s.earn||owned(id))return{error:L.owned};
  if((Number(st.currency)||0)<s.p)return{error:L.need};
  st.currency=Math.max(0,(Number(st.currency)||0)-s.p);const m=meta();m.owned.push(id);m.skin=id;
  try{const mm=st.marketMeta;if(mm&&Array.isArray(mm.history)){mm.history.push({at:Date.now(),tesbih:id,price:s.p});mm.history=mm.history.slice(-60)}}catch(_){}
  save(true);try{updateUI()}catch(_){}refresh();return{ok:true,msg:L.bought}}
 function earnLabel(s){const L=t();return !s.earn?'':s.earn.k==='level'?L.earnLv(s.earn.n):s.earn.k==='lessons'?L.earnLs(s.earn.n):s.earn.k==='event'?L.earnEv:L.earnSt(s.earn.n)}
 function use(id){if(!owned(id))return false;meta().skin=id;sprite(id);save(true);refresh();return true}
 // ---- Haptics: a tick per bead, a strong pulse per round ----
 let H=null;
 function hap(kind){const m=meta();if(!m.vib)return;try{if(window.DEEN_DS_HAPTIC&&DEEN_DS_HAPTIC.enabled&&!DEEN_DS_HAPTIC.enabled())return}catch(_){}
  try{if(H===null){const C=window.Capacitor;const nat=!!(C&&(C.isNativePlatform?C.isNativePlatform():C.getPlatform&&C.getPlatform()!=='web'));H=nat&&window.DEEN_NATIVE_PLUGIN?DEEN_NATIVE_PLUGIN('Haptics'):false}}catch(_){H=false}
  const call=(fn,a)=>{try{const p=H&&H[fn]&&H[fn](a);p&&p.catch&&p.catch(()=>{})}catch(_){}};
  if(H){if(kind==='tick')call('impact',{style:'LIGHT'});else if(kind==='round')call('impact',{style:'HEAVY'});else call('notification',{type:'SUCCESS'});return}
  try{navigator.vibrate&&navigator.vibrate(kind==='tick'?8:kind==='round'?[40]:[40,80,40])}catch(_){}}
 // ---- Drawing: textured beads, drawn once per look ----
let uid=0;
 // Textured bead (100x100 box) as SVG: base colour, material texture, sphere light. Drawn once per look into a sprite.
// Draws one bead in a 100x100 box (centre 50,50, radius 46).
function bead(s,seed,flat){
 const p='b'+(uid++),c=s.c;let d='',g='';
 d+=`<clipPath id="${p}k"><circle cx="50" cy="50" r="46"/></clipPath>`;
 d+=`<radialGradient id="${p}g" cx="38%" cy="32%" r="78%"><stop offset="0" stop-color="${c[0]}"/><stop offset=".5" stop-color="${c[1]}"/><stop offset="1" stop-color="${c[2]}"/></radialGradient>`;
 g+=`<circle cx="50" cy="50" r="46" fill="url(#${p}g)"/>`;
 if(!flat){
  const rot=(seed*47)%180,noise=(id,f,oct,col,k,o)=>{d+=`<filter id="${p}${id}" x="0" y="0" width="100" height="100" filterUnits="userSpaceOnUse"><feTurbulence type="fractalNoise" baseFrequency="${f}" numOctaves="${oct}" seed="${seed}"/><feColorMatrix type="matrix" values="0 0 0 0 ${hex(col)[0]} 0 0 0 0 ${hex(col)[1]} 0 0 0 0 ${hex(col)[2]} ${k} 0 0 0 ${o}"/></filter>`;return `<rect x="-30" y="-30" width="160" height="160" filter="url(#${p}${id})" transform="rotate(${rot} 50 50)"/>`};
  let tex='';
  if(s.grain){const G=s.grain;tex+=noise('n',G.f,G.oct||2,G.col,G.k,G.o);tex+=noise('m',G.f.replace(/[\d.]+$/,v=>(v*2.2).toFixed(2)),1,G.col,4,-2.4)}
  if(s.knot)tex+=`<ellipse cx="${30+seed%40}" cy="${40+seed%25}" rx="7" ry="4" fill="none" stroke="#1a0c05" stroke-width="2" opacity=".55" transform="rotate(${rot} 50 50)"/><ellipse cx="${30+seed%40}" cy="${40+seed%25}" rx="2.5" ry="1.5" fill="#1a0c05" opacity=".7" transform="rotate(${rot} 50 50)"/>`;
  if(s.marble){const M=s.marble;tex+=noise('a',M.f,4,M.col,3.2,-1.5);tex+=noise('b',(M.f*1.6).toFixed(3),3,M.col2,3.6,-1.9)}
  if(s.bands){const B=s.bands;d+=`<filter id="${p}w" x="0" y="0" width="100" height="100" filterUnits="userSpaceOnUse"><feTurbulence type="fractalNoise" baseFrequency="0.03" numOctaves="2" seed="${seed}"/><feDisplacementMap in="SourceGraphic" scale="16"/></filter>`;
   let b='';const cx=35+seed%30,cy=30+seed%35;for(let i=22;i>0;i--)b+=`<ellipse cx="${cx}" cy="${cy}" rx="${i*5}" ry="${i*3.6}" fill="${B[i%B.length]}" transform="rotate(${rot} ${cx} ${cy})"/>`;tex+=`<g filter="url(#${p}w)" opacity=".9">${b}</g>`}
  if(s.amber){const gl=s.glow||'#fff6c0',g2=s.glow2||'#ffc23a';d+=`<radialGradient id="${p}t" cx="58%" cy="64%" r="55%"><stop offset="0" stop-color="${gl}" stop-opacity="1"/><stop offset=".4" stop-color="${g2}" stop-opacity=".75"/><stop offset="1" stop-color="${g2}" stop-opacity="0"/></radialGradient>`;
   tex+=(s.marble?'':noise('q','0.06',3,'#8a3c02',2.4,-1.35))+`<circle cx="50" cy="50" r="46" fill="url(#${p}t)"/>`;for(let i=0;i<6;i++){const a=(seed*13+i*61)%360*Math.PI/180,rr=10+(seed*7+i*11)%26;tex+=`<circle cx="${(50+rr*Math.cos(a)).toFixed(1)}" cy="${(52+rr*Math.sin(a)).toFixed(1)}" r="${1+i%3*.7}" fill="${s.inc||'#fff7d0'}" opacity=".55"/>`}}
  if(s.irid){d+=`<linearGradient id="${p}i" x1="0" y1="0" x2="1" y2="1" gradientTransform="rotate(${rot/4} .5 .5)"><stop offset="0" stop-color="#ffb3d9" stop-opacity=".55"/><stop offset=".35" stop-color="#b3ffe6" stop-opacity=".45"/><stop offset=".65" stop-color="#b3c8ff" stop-opacity=".55"/><stop offset="1" stop-color="#ffd9a8" stop-opacity=".5"/></linearGradient>`;
   tex+=`<circle cx="50" cy="50" r="46" fill="url(#${p}i)" style="mix-blend-mode:${s.nur||s.iridSoft?'soft-light':'multiply'}" opacity="${s.iridSoft?1:1}"/>`+noise('s','0.02 0.09',2,'#ffffff',s.iridSoft?4:3,s.iridSoft?-2.6:-1.6)}
  if(s.net)tex+=noise('t','0.09',3,s.net,14,-7.2);
  if(s.tiger){d+=`<filter id="${p}y" x="0" y="0" width="100" height="100" filterUnits="userSpaceOnUse"><feTurbulence type="fractalNoise" baseFrequency="0.05 0.01" numOctaves="2" seed="${seed}"/><feDisplacementMap in="SourceGraphic" scale="10"/></filter><linearGradient id="${p}z" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff3c0" stop-opacity=".75"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>`;
   let b='';for(let i=0;i<18;i++)b+=`<rect x="-20" y="${-20+i*8}" width="140" height="${3+(i*7+seed)%5}" fill="${i%3?'#3a1a04':'#f3c35a'}" opacity="${i%3?.55:.7}"/>`;tex+=`<g filter="url(#${p}y)" transform="rotate(${-30+seed%20} 50 50)">${b}</g><rect x="${20+seed%30}" y="-10" width="22" height="120" fill="url(#${p}z)" transform="rotate(${-30+seed%20} 50 50)"/>`}
  if(s.pores){for(let i=0;i<22;i++){const x=10+((seed*31+i*43)%80),y=10+((seed*17+i*59)%80);tex+=`<circle cx="${x}" cy="${y}" r="${.6+(i%3)*.35}" fill="#7a140a" opacity=".55"/>`}tex+=noise('c','0.05',2,'#ffd2c2',3,-1.8)}
  if(s.crystal){tex+=`<circle cx="56" cy="60" r="30" fill="#ffffff" opacity=".35"/><path d="M14 58 Q50 40 86 58" stroke="#6a86b8" stroke-width="4" fill="none" opacity=".35"/><path d="M20 70 Q52 88 82 66" stroke="#fff" stroke-width="2" fill="none" opacity=".7"/>`;for(let i=0;i<4;i++){const x=25+((seed*19+i*23)%50),y=35+((seed*11+i*29)%40),r=2.5+i%2*1.5;tex+=`<path d="M${x} ${y-r*2} L${x+r*.4} ${y-r*.4} L${x+r*2} ${y} L${x+r*.4} ${y+r*.4} L${x} ${y+r*2} L${x-r*.4} ${y+r*.4} L${x-r*2} ${y} L${x-r*.4} ${y-r*.4}Z" fill="#fff" opacity=".9"/>`}}
  if(s.crescent){tex+=`<g transform="rotate(${-15+seed%30} 50 50)"><path d="M58 26 A24 24 0 1 0 58 74 A19 19 0 1 1 58 26Z" fill="#ffd76a"/><path d="M68 44 l2.4 5 5.4.6-4 3.7 1.1 5.4-4.9-2.7-4.9 2.7 1.1-5.4-4-3.7 5.4-.6z" fill="#ffd76a"/></g>`}
  if(s.tile){const t='#ffd76a',w='#e9fff4';tex+=`<g transform="rotate(${rot} 50 50)" fill="none" stroke-linecap="round"><path d="M50 20 C62 34 62 42 50 50 C38 42 38 34 50 20Z M50 80 C62 66 62 58 50 50 C38 58 38 66 50 80Z M20 50 C34 38 42 38 50 50 C42 62 34 62 20 50Z M80 50 C66 38 58 38 50 50 C58 62 66 62 80 50Z" fill="${w}" opacity=".85"/><circle cx="50" cy="50" r="6" fill="${t}"/><circle cx="50" cy="50" r="34" stroke="${t}" stroke-width="2.4"/></g>`}
  if(s.veins)tex+=noise('v','0.08 0.02',2,'#e8efff',9,-6.2);
  if(s.flecks){for(let i=0;i<(s.fl||14);i++){const x=12+((seed*37+i*53)%76),y=12+((seed*29+i*41)%76),r=.7+((seed+i)%4)*.45;tex+=`<circle cx="${x}" cy="${y}" r="${r}" fill="${s.flecks}"/><circle cx="${x-r*.3}" cy="${y-r*.3}" r="${r*.4}" fill="#fff8d0"/>`}}
  if(s.metal){d+=`<linearGradient id="${p}r" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset=".38" stop-color="#cfd6e0"/><stop offset=".5" stop-color="#5a6474"/><stop offset=".62" stop-color="#dfe5ee"/><stop offset="1" stop-color="#7d8696"/></linearGradient>`;
   tex+=`<circle cx="50" cy="50" r="46" fill="url(#${p}r)" opacity=".85" transform="rotate(${-20+seed%10} 50 50)"/>`;for(let i=0;i<5;i++)tex+=`<path d="M${8+i*3} ${30+i*10} Q50 ${22+i*10+(i-2)*6} ${92-i*3} ${30+i*10}" fill="none" stroke="#3b4250" stroke-width=".9" opacity=".45"/>`}
  if(s.metal2){tex+=`<circle cx="50" cy="50" r="46" fill="#8a94a6" opacity=".25"/>`}
  if(s.filigree){const fl=s.fcol||'#ffd76a';tex+=`<g fill="none" stroke="${fl}" stroke-width="2.2" stroke-linecap="round" opacity=".95" transform="rotate(${rot} 50 50)"><circle cx="50" cy="50" r="20"/><path d="M50 30 C58 38 58 44 50 50 C42 44 42 38 50 30Z M50 70 C58 62 58 56 50 50 C42 56 42 62 50 70Z M30 50 C38 42 44 42 50 50 C44 58 38 58 30 50Z M70 50 C62 42 56 42 50 50 C56 58 62 58 70 50Z"/><circle cx="50" cy="50" r="31" stroke-dasharray="3 4"/></g><g fill="${fl}" transform="rotate(${rot} 50 50)">${[0,1,2,3,4,5,6,7].map(i=>{const a=i*Math.PI/4;return `<circle cx="${(50+38*Math.cos(a)).toFixed(1)}" cy="${(50+38*Math.sin(a)).toFixed(1)}" r="2.2"/>`}).join('')}</g>`}
  if(s.nur){d+=`<radialGradient id="${p}u" cx="50%" cy="55%" r="50%"><stop offset="0" stop-color="#fffbe8"/><stop offset=".6" stop-color="#ffe9a8" stop-opacity=".4"/><stop offset="1" stop-color="#ffe9a8" stop-opacity="0"/></radialGradient>`;tex+=`<circle cx="50" cy="54" r="34" fill="url(#${p}u)"/>`}
  g+=`<g clip-path="url(#${p}k)">${tex}</g>`;
 }
 // Sphere shading, rim light and the bright spot.
 d+=`<radialGradient id="${p}h" cx="40%" cy="34%" r="70%"><stop offset=".45" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity="${flat?.25:.55}"/></radialGradient><filter id="${p}f"><feGaussianBlur stdDeviation="${flat?0:2.2}"/></filter>`;
 g+=`<circle cx="50" cy="50" r="46" fill="url(#${p}h)"/>`;
 if(!flat)g+=`<path d="M78 66 A34 34 0 0 1 54 86" fill="none" stroke="#fff" stroke-opacity=".28" stroke-width="3" stroke-linecap="round" filter="url(#${p}f)"/>`;
 g+=`<ellipse cx="35" cy="30" rx="${flat?14:13}" ry="${flat?9:8}" fill="#fff" opacity="${flat?.55:s.gloss}" filter="url(#${p}f)" transform="rotate(-25 35 30)"/>`;
 if(!flat)g+=`<circle cx="31" cy="27" r="2.6" fill="#fff" opacity="${Math.min(1,s.gloss+.1)}"/>`;
 return {d,g};
}
function hex(h){const n=parseInt(h.slice(1),16);return[((n>>16)&255)/255,((n>>8)&255)/255,(n&255)/255].map(v=>v.toFixed(3))}

 const placeB=(sk,seed,x,y,r)=>{const b=bead(sk,seed,false),k=r/46;return {d:b.d,g:`<g transform="translate(${(x-50*k).toFixed(1)} ${(y-50*k).toFixed(1)}) scale(${k.toFixed(3)})">${b.g}</g>`}};
 const svgUrl=x=>'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(x);
 // A small preview for cards: five beads on a curved cord, as one image (cheap to show many at once).
 const ARTS={};
 function art(id){if(ARTS[id])return ARTS[id];const sk=skin(id);let d='',g=`<path d="M10 20 Q62 86 114 20" fill="none" stroke="${sk.cord}" stroke-width="1.6" opacity=".7"/>`;
  for(let i=0;i<5;i++){const tt=i/4,b=placeB(sk,i+11,10+104*tt,20+88*tt*(1-tt)*1.05,10.5);d+=b.d;g+=b.g}
  const im=placeB(sk,99,62,64,6.5);d+=im.d;g+=im.g;
  return ARTS[id]='<img class="tes-art" alt="" aria-hidden="true" src="'+svgUrl(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 124 80" width="248" height="160"><defs>${d}</defs>${g}</svg>`)+'">'}
 // Two sprites per look: the texture (it rolls) and the light on top (it stays still).
 const SPR={};
 function sprite(id){if(SPR[id])return SPR[id];const o=SPR[id]={};const sk=skin(id),b=bead(sk,5,false);
  const m=b.g.match(/<circle cx="50" cy="50" r="46" fill="url\(#b\d+h\)"\/>/),i=m?b.g.indexOf(m[0]):b.g.length;
  const wrap=g=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="192" height="192"><defs>${b.d}</defs>${g}</svg>`;
  const load=(g,k)=>{const im=new Image();im.onload=()=>{try{const c=document.createElement('canvas');c.width=c.height=192;c.getContext('2d').drawImage(im,0,0,192,192);o[k]=c}catch(_){}};im.src=svgUrl(wrap(g))};
  load(b.g.slice(0,i),'tex');load(b.g.slice(i),'light');return o}
 const reduced=()=>document.documentElement.classList.contains('v5-reduce')||matchMedia('(prefers-reduced-motion: reduce)').matches;
 function drawBead(g,sk,x,y,r,rot){const o=sprite(sk.id);
  const sh=g.createRadialGradient(x+r*.15,y+r*.9,0,x+r*.15,y+r*.9,r*1.1);sh.addColorStop(0,'rgba(0,0,0,.35)');sh.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=sh;g.beginPath();g.ellipse(x+r*.15,y+r*.85,r*1.05,r*.5,0,0,7);g.fill();
  if(o.tex){g.save();g.translate(x,y);g.rotate(rot||0);g.drawImage(o.tex,-r,-r,r*2,r*2);g.restore()}else{g.fillStyle=sk.c[1];g.beginPath();g.arc(x,y,r,0,7);g.fill()}
  if(o.light)g.drawImage(o.light,x-r,y-r,r*2,r*2)}
 function glowAt(g,x,y,R,a){if(a<=0)return;const gr=g.createRadialGradient(x,y,0,x,y,R);gr.addColorStop(0,`rgba(255,217,120,${.55*a})`);gr.addColorStop(1,'rgba(255,217,120,0)');g.fillStyle=gr;g.beginPath();g.arc(x,y,R,0,7);g.fill()}
 function imame(g,sk,x,y,r,ang,t){g.save();g.translate(x,y);g.rotate(ang);drawBead(g,sk,0,0,r*.82,0);drawBead(g,sk,0,r*1.25,r*.66,0);
  g.strokeStyle=sk.tas;g.lineWidth=Math.max(1.5,r*.08);g.lineCap='round';
  for(let i=-6;i<=6;i++){const lag=ang*(.4+.08*Math.abs(i))+Math.sin(t*1.7+i)*.02;g.beginPath();g.moveTo(0,r*1.9);g.quadraticCurveTo(i*r*.045+lag*r,r*3.1,i*r*.11+lag*r*2.2,r*4.6);g.stroke()}
  g.fillStyle=sk.tas;g.beginPath();g.ellipse(0,r*1.9,r*.5,r*.32,0,0,7);g.fill();g.restore()}
 // ---- Views: a physics strand drawn on a canvas. onHit(strength) fires when a bead lands (haptics follow the landing). ----
 // Hanging strand: beads held at the top; one is pulled or dropped, falls, hits the stack and passes the knock on.
 function LineView(cv,onHit){const g=cv.getContext('2d'),N=11,E=.32;let W,H,X,TOP,BOT,R,GR,t=0,fl=0;const sway={a:0,v:0},pend={a:0,v:0},flashes=[];let lastHit=0;
  const B=[...Array(N)].map((_,i)=>({y:0,v:0,rot:i*1.7,held:true,delay:0}));
  function size(){W=cv.width;H=cv.height;X=W*.3;TOP=H*.03;BOT=H*.8;R=Math.min((BOT-TOP)/26,W*.085);GR=H*3.6;B.forEach(b=>{if(b.held)b.y=target(b)})}
  const held=()=>B.filter(b=>b.held),free=()=>B.filter(b=>!b.held),target=b=>TOP+R+held().indexOf(b)*2*R,lowest=()=>{const h=held();return h[h.length-1]};
  function hit(sp){const s=Math.min(1,sp/(H*1.6));if(s>.08){const now=performance.now();if(now-lastHit>45){lastHit=now;onHit(s)}sway.v+=(Math.random()<.5?-1:1)*(W*.008+W*.03*s);pend.v+=.3+1.1*s}}
  function restore(){B.forEach((b,i)=>{b.held=true;b.v=-H*.4;b.delay=(N-1-i)*.04})}
  function drop(b,v){b.held=false;b.v=v;if(!held().length)setTimeout(restore,450)}
  let drag=null;size();
  return{size,
   pull(v){const b=lowest();if(b)drop(b,v||H*.3)},
   canDrag(x,y){const b=lowest();return !!b&&Math.abs(x-X)<R*2.6&&Math.abs(y-b.y)<R*2.4},
   dragStart(x,y){const b=lowest();drag={b,off:y-b.y,lt:performance.now(),v:0,y0:b.y}},
   dragMove(x,y){if(!drag)return;const b=drag.b,now=performance.now(),F=free();const top=target(b),stack=(F.length?Math.min(...F.map(f=>f.y)):BOT-R+2*R)-2*R;const ny=Math.max(top,Math.min(stack,y-drag.off));const dt=Math.max(1,now-drag.lt)/1000;drag.v=(ny-b.y)/dt*.6+drag.v*.4;b.rot+=(ny-b.y)/R;b.y=ny;drag.lt=now},
   dragEnd(){if(!drag)return false;const d=drag;drag=null;if(d.b.y-target(d.b)>R*1.1||d.v>H*.25){drop(d.b,Math.max(d.v,H*.18));return true}return false},
   dragging:()=>!!drag,
   reset(){restore()},celebrate(){fl=1;sway.v+=W*.04;pend.v+=2},
   step(dt){t+=dt;fl=Math.max(0,fl-dt);const rm=reduced();
    for(const b of B){if(!b.held||(drag&&drag.b===b))continue;if(b.delay>0){b.delay-=dt;continue}const tg=target(b);if(rm){b.y=tg;b.v=0;continue}const a=-320*(b.y-tg)-24*b.v;b.v+=a*dt;b.y+=b.v*dt;b.rot+=b.v*dt/R}
    const F=free().sort((p,q)=>q.y-p.y);
    for(const b of F){if(rm){b.y=BOT-R-2*R*F.indexOf(b);b.v=0;continue}b.v+=GR*dt;b.y+=b.v*dt;b.rot+=b.v*dt/R}
    for(let it=0;it<4;it++){if(F[0]&&F[0].y>BOT-R){if(F[0].v>0){if(it===0)hit(F[0].v);F[0].v=-F[0].v*E;if(F[0].v>-H*.02)F[0].v=0}F[0].y=BOT-R}
     for(let i=1;i<F.length;i++){const lo=F[i-1],up=F[i];if(lo.y-up.y<2*R){const vr=up.v-lo.v;if(vr>0){if(it===0){hit(vr);if(vr>H*.4)flashes.push({y:lo.y-R,a:.12+.2*Math.min(1,vr/(H*1.6))})}const m=(up.v+lo.v)/2;up.v=m-E*vr/2;lo.v=m+E*vr/2}up.y=lo.y-2*R}}}
    sway.v+=(-45*sway.a-3.6*sway.v)*dt;sway.a=Math.max(-W*.04,Math.min(W*.04,sway.a+sway.v*dt));pend.v+=(-28*pend.a-2.6*pend.v)*dt;pend.a=Math.max(-2.2,Math.min(2.2,pend.a+pend.v*dt));if(rm){sway.a=0;pend.a=0}
    const idle=rm?0:Math.sin(t*1.2)*W*.005,L=BOT-TOP+R,sx=y=>X+(sway.a+idle)*Math.sin(Math.PI*Math.min(1,Math.max(0,y/L)));
    const sk=skin(meta().skin);g.clearRect(0,0,W,H);glowAt(g,W/2,H*.45,W*.6,fl);
    g.strokeStyle=sk.cord;g.globalAlpha=.6;g.lineWidth=Math.max(1.5,W*.005);g.beginPath();for(let y=0;y<=BOT+R;y+=8){const x=sx(y);y===0?g.moveTo(x,y):g.lineTo(x,y)}g.stroke();g.globalAlpha=1;
    for(let i=flashes.length-1;i>=0;i--){flashes[i].a-=dt*2.4;if(flashes[i].a<=0)flashes.splice(i,1)}
    for(const b of B)drawBead(g,sk,sx(b.y),b.y,R,b.rot);
    for(const f of flashes)glowAt(g,sx(f.y),f.y,R*1.3,f.a);
    imame(g,sk,sx(BOT+R),BOT+R*.9,R,pend.a*.18,t)}}}
 // Ring: the bead under the thumb moves first and the pull reaches the others a moment later.
 function RingView(cv,onHit){const g=cv.getContext('2d'),N=17,G=.34;let W,H,CX,CY,RX,RY,R,t=0,T=0,fl=0;const pend={a:0,v:0};
  const O=[...Array(N)].map((_,i)=>({o:0,v:0,rot:i*1.3}));
  function size(){W=cv.width;H=cv.height;CX=W/2;CY=H*.44;RY=Math.min(H*.36,W*.52);RX=RY*.74;R=RX*.14}size();
  const stepRot=()=>(Math.PI*2-2*G)/(N-1)*((RX+RY)/2)/R;
  return{size,pull(){T+=1;pend.v+=1.1;setTimeout(()=>onHit(.6),reduced()?0:130)},canDrag:()=>false,dragging:()=>false,reset(){},celebrate(){fl=1;pend.v+=1.5},
   step(dt){t+=dt;fl=Math.max(0,fl-dt);const rm=reduced(),sr=stepRot();
    for(let i=0;i<N;i++){const b=O[i];if(rm){b.o=T;b.v=0;continue}const u=((i+b.o)%N+N)%N/N,d=Math.abs(u-.5)*2,k=360-d*250,c=26-d*12;b.v+=(-k*(b.o-T)-c*b.v)*dt;const dO=b.v*dt;b.o+=dO;b.rot+=dO*sr}
    pend.v+=(-26*pend.a-2.4*pend.v)*dt;pend.a=Math.max(-2,Math.min(2,pend.a+pend.v*dt));if(rm)pend.a=0;
    const idle=rm?0:Math.sin(t*1.1)*.012,sk=skin(meta().skin);
    g.clearRect(0,0,W,H);glowAt(g,CX,CY,W*.62,fl);
    g.strokeStyle=sk.cord;g.globalAlpha=.55;g.lineWidth=Math.max(1.5,W*.005);g.beginPath();g.ellipse(CX,CY,RX,RY,idle,0,7);g.stroke();g.globalAlpha=1;
    for(let i=0;i<N;i++){const b=O[i],u=((i+b.o)%N+N)%N/N,a=Math.PI/2+G+u*(Math.PI*2-2*G)+idle;drawBead(g,sk,CX+RX*Math.cos(a),CY+RY*Math.sin(a),R,b.rot)}
    imame(g,sk,CX,CY+RY+R*.2,R,pend.a*.2+idle*3,t)}}}
 // ---- Screen ----
 let el=null,view=null,raf=0,lastT=0;
 function counterHtml(){const m=meta(),c=cur(),L=t();
  const seg=m.z==='tesbihat'?SEQ.map((_,i)=>'<i class="'+(i<m.step?'on':i===m.step?'now':'')+'"></i>').join(''):'';
  return {n:m.n,target:c.target,seg,round:m.z==='tesbihat'?'':L.round(m.round)}}
 function zkHtml(){const c=cur(),z=Z[c.id],L=t(),lg=lang();
  if(!z)return '<div class="tes-zk"><div class="tes-ok big">'+esc(zName(c.id))+'</div></div>';
  return '<div class="tes-zk"><div class="tes-ar" lang="ar" dir="rtl">'+z.ar+'</div>'+(lg==='ar'?'':'<div class="tes-ok">'+esc(zName(c.id))+'</div><div class="tes-mn">'+esc(zMean(c.id))+'</div>')+'</div>'}
 function paint(){if(!el)return;const m=meta(),L=t(),c=counterHtml();
  el.dataset.skin=m.skin;el.dataset.view=m.view;
  el.querySelector('.tes-title').textContent=m.z==='tesbihat'?L.tesbihat:L.title;
  el.querySelector('.tes-zkw').innerHTML=zkHtml();
  el.querySelector('.tes-n').textContent=String(c.n);el.querySelector('.tes-t').textContent='/ '+c.target;
  el.querySelector('.tes-seg').innerHTML=c.seg;el.querySelector('.tes-round').textContent=c.round;
  el.querySelector('.tes-today').textContent=L.today(m.day.n);
  el.querySelector('.tes-vib').setAttribute('aria-pressed',String(m.vib));el.querySelector('.tes-vib').classList.toggle('off',!m.vib);
  el.querySelector('.tes-hint').textContent=m.view==='line'?L.pull:L.tap}
 const blocked=()=>!!(el&&el.querySelector('.tes-done:not([hidden])'));
 // A count: the view drops a bead (unless the finger already pulled it) and the light tick comes when it lands.
 function count(o){
  const m=meta(),c=cur(),L=t();if(blocked())return;
  m.n++;m.day.n++;if(view){if(!(o&&o.dragged))view.pull()}
  const nEl=el&&el.querySelector('.tes-n');if(nEl){nEl.classList.remove('pop');void nEl.offsetWidth;nEl.classList.add('pop')}
  if(m.n>=c.target){
   if(m.z==='tesbihat'){hap(m.step>=2?'done':'round');m.n=c.target;paint();showDone();save(true);return}
   hap('round');m.n=0;m.round++;flash()}
  else if(!view)hap('tick');
  paint();save()}
 function flash(){if(view)view.celebrate();if(!el)return;const f=el.querySelector('.tes-flash');f.classList.remove('go');void f.offsetWidth;f.classList.add('go')}
 function showDone(){const m=meta(),L=t(),d=el.querySelector('.tes-done');const last=m.step>=2;
  d.querySelector('.tes-done-n').textContent=String(cur().target);
  d.querySelector('h3').textContent=last?L.allDone:L.done(zName(SEQ[m.step]));
  d.querySelector('p').textContent=last?'':L.next(zName(SEQ[m.step+1]));
  d.querySelector('.tes-steps').innerHTML=SEQ.map((s,i)=>'<span class="'+(i<=m.step?'ok':i===m.step+1?'now':'')+'">'+(i<=m.step?'✓ ':'')+esc(zName(s))+'</span>').join('');
  d.querySelector('.tes-go').textContent=last?L.again:L.cont;d.hidden=false;flash();
  setTimeout(()=>{try{d.querySelector('.tes-go').focus({preventScroll:true})}catch(_){}},300)}
 function nextStep(){const m=meta(),d=el.querySelector('.tes-done');d.hidden=true;if(m.step>=2){m.step=0}else m.step++;m.n=0;paint();save(true)}
 function resetCount(){if(view)view.reset();const m=meta();m.n=0;if(m.z==='tesbihat')m.step=0;m.round=1;paint();save(true);hap('round');toast(t().reset)}
 function toast(msg){try{if(typeof window.toast==='function'){window.toast(msg);return}}catch(_){}}
 function open(){
  if(el){return}
  const L=t();meta();
  el=document.createElement('div');el.className='tes';el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');el.setAttribute('aria-label',L.title);if(lang()==='ar')el.dir='rtl';
  el.innerHTML='<div class="tes-top"><button type="button" class="tes-ic tes-back" aria-label="'+esc(L.back)+'">‹</button><b class="tes-title"></b>'+
   '<span class="tes-acts"><button type="button" class="tes-ic tes-vib" aria-label="'+esc(L.vib)+'"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="8" y="3" width="8" height="18" rx="2" fill="none" stroke="currentColor" stroke-width="2"/><path d="M4 8v8M20 8v8" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg></button>'+
   '<button type="button" class="tes-ic tes-view" aria-label="'+esc(L.view)+'"><svg viewBox="0 0 24 24" aria-hidden="true"><ellipse cx="12" cy="11" rx="6.5" ry="8" fill="none" stroke="currentColor" stroke-width="2"/><path d="M12 19v3" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg></button>'+
   '<button type="button" class="tes-ic tes-skin" aria-label="'+esc(L.skins)+'"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="5" r="2.6" fill="currentColor"/><circle cx="18" cy="9.5" r="2.6" fill="currentColor"/><circle cx="16.5" cy="16.5" r="2.6" fill="currentColor"/><circle cx="7.5" cy="16.5" r="2.6" fill="currentColor"/><circle cx="6" cy="9.5" r="2.6" fill="currentColor"/></svg></button>'+
   '<button type="button" class="tes-ic tes-list" aria-label="'+esc(L.list)+'"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 7h14M5 12h14M5 17h9" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg></button></span></div>'+
   '<div class="tes-zkw"></div>'+
   '<div class="tes-pad" role="button" tabindex="0" aria-label="'+esc(L.tap)+'"><span class="tes-flash"></span><canvas class="tes-cv" aria-hidden="true"></canvas>'+
   '<div class="tes-cnt"><b class="tes-n"></b><span class="tes-t"></span><em class="tes-round"></em></div></div>'+
   '<div class="tes-seg"></div><p class="tes-hint">'+esc(L.tap)+'</p><p class="tes-today" title="'+esc(L.privateNote)+'"></p>'+
   '<div class="tes-done" hidden><span class="tes-done-glow"></span><span class="tes-done-ring"><b class="tes-done-n"></b></span><h3></h3><p></p><div class="tes-steps"></div><button type="button" class="tes-go"></button></div>';
  (document.getElementById('phone')||document.body).append(el);
  requestAnimationFrame(()=>el&&el.classList.add('in'));
  paint();
  // iOS scrolls the page (and #phone) to show the keyboard and does not always scroll it back,
  // which left the whole tesbih screen shifted up after typing a custom dhikr. Snap every
  // scrolled ancestor back once no field is focused any more.
  const unshift=()=>{const f=document.activeElement;if(f&&/^(INPUT|TEXTAREA|SELECT)$/.test(f.tagName))return;
   try{window.scrollTo(0,0)}catch(_){}
   for(let n=el;n;n=n.parentElement){if(n.scrollTop)n.scrollTop=0;if(n.scrollLeft)n.scrollLeft=0}
   const se=document.scrollingElement;if(se&&se.scrollTop)se.scrollTop=0};
  const settle=()=>[0,80,250,500,900].forEach(ms=>setTimeout(()=>{if(el)unshift()},ms));
  el.addEventListener('focusout',settle);
  const vv=window.visualViewport,onVV=()=>{if(el)settle()};
  if(vv)vv.addEventListener('resize',onVV);
  el._unshift=()=>{if(vv)vv.removeEventListener('resize',onVV)};
  const pad=el.querySelector('.tes-pad');let hold=0,held=false,sx=0,sy=0;
  makeView();
  const at=e=>{const cv=el.querySelector('.tes-cv'),r=cv.getBoundingClientRect();return[(e.clientX-r.left)*cv.width/r.width,(e.clientY-r.top)*cv.height/r.height]};
  pad.addEventListener('pointerdown',e=>{held=false;clearTimeout(hold);sx=e.clientX;sy=e.clientY;try{pad.setPointerCapture(e.pointerId)}catch(_){}
   const p=at(e);if(view&&!blocked()&&view.canDrag(p[0],p[1])){view.dragStart(p[0],p[1]);return}
   hold=setTimeout(()=>{held=true;resetCount()},800)});
  pad.addEventListener('pointermove',e=>{if(view&&view.dragging()){const p=at(e);view.dragMove(p[0],p[1]);return}if(Math.abs(e.clientX-sx)+Math.abs(e.clientY-sy)>14)clearTimeout(hold)});
  const up=()=>{clearTimeout(hold);if(view&&view.dragging()){if(view.dragEnd())count({dragged:true});return}if(held){held=false;return}count()};
  pad.addEventListener('pointerup',up);pad.addEventListener('pointercancel',()=>{clearTimeout(hold);if(view&&view.dragging())view.dragEnd()});
  pad.addEventListener('keydown',e=>{if(e.key===' '||e.key==='Enter'){e.preventDefault();count()}});
  el.querySelector('.tes-back').addEventListener('click',close);
  el.querySelector('.tes-go').addEventListener('click',nextStep);
  el.querySelector('.tes-vib').addEventListener('click',()=>{const m=meta();m.vib=!m.vib;paint();save(true);toast(t().vib+': '+(m.vib?t().on:t().off));if(m.vib)hap('tick')});
  el.querySelector('.tes-view').addEventListener('click',()=>{const m=meta();m.view=m.view==='line'?'ring':'line';save(true);makeView();paint();toast(t().view+': '+(m.view==='line'?t().line:t().ring));try{DEEN_DS_HAPTIC.select()}catch(_){}});
  el.querySelector('.tes-list').addEventListener('click',openList);
  el.querySelector('.tes-skin').addEventListener('click',openSkins);
  el.addEventListener('keydown',e=>{if(e.key==='Escape'){if(sheet)closeSheet();else close()}});
 }
 function close(){if(!el)return;closeSheet();save(true);cancelAnimationFrame(raf);view=null;window.removeEventListener('resize',fit);try{el._unshift&&el._unshift()}catch(_){}const e=el;el=null;e.classList.remove('in');setTimeout(()=>e.remove(),reduced()?0:240);refreshEntries()}
 // The canvas follows the pad's size; the view runs only while the screen is open and visible.
 function fit(){if(!el||!view)return;const cv=el.querySelector('.tes-cv'),r=cv.getBoundingClientRect(),d=Math.min(2,window.devicePixelRatio||1);const w=Math.max(10,Math.round(r.width*d)),h=Math.max(10,Math.round(r.height*d));if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h;view.size()}}
 function makeView(){if(!el)return;const cv=el.querySelector('.tes-cv'),m=meta();const hit=s=>hap('tick');view=m.view==='ring'?RingView(cv,hit):LineView(cv,hit);sprite(m.skin);fit();
  window.removeEventListener('resize',fit);window.addEventListener('resize',fit);cancelAnimationFrame(raf);lastT=performance.now();
  const loop=now=>{if(!view||!el)return;const dt=Math.min(.033,(now-lastT)/1000);lastT=now;if(!document.hidden){fit();for(let k=0;k<3;k++)view.step(dt/3)}raf=requestAnimationFrame(loop)};raf=requestAnimationFrame(loop)}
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
  b+='<form class="tes-add"><b>'+esc(L.add)+'</b><input id="tesAddName" maxlength="40" placeholder="'+esc(L.addName)+'" required><label>'+esc(L.addCount)+' <input id="tesAddCount" type="number" inputmode="numeric" pattern="[0-9]*" min="1" max="9999" value="33" required></label><span class="tes-add-q">'+[33,99,100,500,1000].map(n=>'<button type="button" data-n="'+n+'">'+n+'</button>').join('')+'</span><button type="submit">'+esc(L.save)+'</button></form>';
  const s=mkSheet(L.list,b);
  s.addEventListener('click',e=>{const d=e.target.closest('[data-del]');if(d){e.stopPropagation();const m=meta();m.custom=custom().filter(c=>c.id!==d.dataset.del);if(m.z===d.dataset.del){m.z='tesbihat';m.n=0;m.step=0}save(true);openList();refresh();return}
   const z=e.target.closest('[data-z]');if(!z)return;const m=meta();if(m.z!==z.dataset.z){m.z=z.dataset.z;m.n=0;m.step=0;m.round=1;save(true)}closeSheet();refresh();try{DEEN_DS_HAPTIC.select()}catch(_){}});
  s.querySelectorAll('.tes-add-q button').forEach(q=>q.addEventListener('click',()=>{const i=s.querySelector('#tesAddCount');i.value=q.dataset.n;s.querySelectorAll('.tes-add-q button').forEach(x=>x.classList.toggle('on',x===q))}));
  s.querySelector('.tes-add').addEventListener('submit',e=>{e.preventDefault();try{const f=document.activeElement;if(f&&f.blur)f.blur()}catch(_){}const name=String(s.querySelector('#tesAddName').value||'').trim().slice(0,40);if(!name)return;
   const m=meta();m.custom=custom().slice(-19);const id='c'+Date.now().toString(36);m.custom.push({id,name,target:Math.max(1,Math.min(9999,Math.round(Number(s.querySelector('#tesAddCount').value)||33)))});m.z=id;m.n=0;m.round=1;save(true);closeSheet();refresh()})}
 function skinCard(s,L){const m=meta(),own=owned(s.id),inUse=m.skin===s.id;
  const st=inUse?L.inUse:own?L.use:s.earn?earnLabel(s):s.p?'':L.free;
  return '<button type="button" class="tes-sk'+(inUse?' sel':'')+(own?'':' locked')+'" data-sk="'+s.id+'" data-r="'+s.r+'">'+art(s.id)+'<b>'+esc(L.names[s.id])+'</b><small class="tes-rar" data-r="'+s.r+'">'+esc(L.rar[s.r])+'</small>'+
   (own||s.earn||!s.p?'<em>'+esc(st)+'</em>':'<em class="tes-price"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.5l7.5 6-7.5 13-7.5-13z" fill="#ffd978" stroke="#a8711c" stroke-width="1.2"/></svg>'+s.p+'</em>')+'</button>'}
 function openSkins(){const L=t();const s=mkSheet(L.skins,'<p class="tes-only">'+esc(L.only)+'</p><div class="tes-skins">'+SKINS.map(x=>skinCard(x,L)).join('')+'</div>');
  s.addEventListener('click',e=>{const b=e.target.closest('[data-sk]');if(!b)return;const id=b.dataset.sk,x=skin(id);
   if(owned(id)){use(id);openSkins();try{DEEN_DS_HAPTIC.select()}catch(_){}return}
   if(x.earn){toast(earnLabel(x));return}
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
 window.DEEN_TESBIH=Object.freeze({version:'tesbih-2',open,close,count:()=>count(),state:()=>{const m=meta(),c=cur();return{z:m.z,n:m.n,step:m.step,round:m.round,target:c.target,skin:m.skin,owned:m.owned.slice(),today:m.day.n}},
  earnText:id=>earnLabel(skin(id)),skins:()=>SKINS.map(s=>({id:s.id,r:s.r,price:s.p,earn:s.earn?Object.assign({},s.earn):null,name:t().names[s.id],owned:owned(s.id),inUse:meta().skin===s.id})),buy,use,art,only:()=>t().only,presets:PRESETS.slice()});
})();

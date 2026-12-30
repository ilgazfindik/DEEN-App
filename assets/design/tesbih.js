/* Tesbih (tesbih-1): a digital prayer-bead counter. Tap anywhere on the beads: one bead slides along the cord, the count
   goes up and the phone gives a light tick; a finished round (33, 99, 100…) gives a strong pulse, so it works without
   looking. Ready dhikr come with Arabic, reading and meaning; the after-prayer tesbihat runs 33 + 33 + 33 + 1 in order; the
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
  // Completes the hundred after the three 33s; said once (Muslim 597). Only a step of the tesbihat, not a dhikr of its own.
  tahlil:{ar:'لَا إِلٰهَ إِلَّا اللّٰهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ',rd:{tr:'Lâ ilâhe illallâhü vahdehû lâ şerîke leh, lehü’l-mülkü ve lehü’l-hamdü ve hüve alâ külli şey’in kadîr',x:'La ilaha illallahu wahdahu la sharika lah, lahul-mulku wa lahul-hamdu wa huwa ala kulli shay’in qadir'},sh:{tr:'Lâ ilâhe illallâhü vahdeh',ar:'لَا إِلٰهَ إِلَّا اللّٰهُ وَحْدَهُ',x:'La ilaha illallahu wahdah'},mn:{tr:'Allah’tan başka ilâh yoktur. O tektir, ortağı yoktur. Mülk O’nundur, hamd O’nadır ve O’nun her şeye gücü yeter.',en:'There is no god but Allah alone, without partner. His is the dominion, His is the praise, and He has power over all things.',de:'Es gibt keinen Gott außer Allah allein, Er hat keinen Partner. Sein ist die Herrschaft, Sein ist das Lob, und Er hat Macht über alle Dinge.',fr:'Il n’y a de dieu qu’Allah, seul, sans associé. À Lui la royauté, à Lui la louange, et Il est capable de toute chose.'},t:1},
  tevhid:{ar:'لَا إِلٰهَ إِلَّا اللّٰهُ',rd:{tr:'Lâ ilâhe illallah',x:'La ilaha illallah'},mn:{tr:'Allah’tan başka ilah yoktur.',en:'There is no god but Allah.',de:'Es gibt keinen Gott außer Allah.',fr:'Il n’y a de dieu qu’Allah.'},t:100},
  istigfar:{ar:'أَسْتَغْفِرُ اللّٰهَ',rd:{tr:'Estağfirullah',x:'Astaghfirullah'},mn:{tr:'Allah’tan bağışlanma dilerim.',en:'I seek Allah’s forgiveness.',de:'Ich bitte Allah um Vergebung.',fr:'Je demande pardon à Allah.'},t:100},
  salavat:{ar:'اللّٰهُمَّ صَلِّ عَلَى مُحَمَّدٍ',rd:{tr:'Allâhümme salli alâ Muhammed',x:'Allahumma salli ala Muhammad'},mn:{tr:'Allah’ım, Hz. Muhammed’e rahmet ve esenlik ver.',en:'O Allah, send blessings upon Muhammad.',de:'O Allah, segne Muhammad.',fr:'Ô Allah, prie sur Muhammad.'},t:100}
 };
 const PRESETS=['tesbihat','subhan','hamd','akbar','tevhid','istigfar','salavat'];
 const SEQ=['subhan','hamd','akbar','tahlil'],LAST=SEQ.length-1;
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
  tr:{title:'Tesbih',list:'Zikirler',skins:'Tesbihim',tesbihat:'Namaz sonrası tesbihat',tesbihatD:'33 Sübhânallah · 33 Elhamdülillâh · 33 Allâhu ekber · 1 Lâ ilâhe illallâhü vahdeh…',
   tap:'Dokun · basılı tut: sıfırla',round:n=>'Tur '+n,today:n=>'Bugün '+n,done:n=>n+' tamam',next:z=>'Sıradaki: '+z,allDone:'Tesbihat tamamlandı',again:'Baştan başla',cont:'Devam et',
   reset:'Sayaç sıfırlandı',add:'Kendi zikrini ekle',addName:'Zikrin adı',addCount:'Kaç kez?',save:'Kaydet',cancel:'Vazgeç',del:'Sil',mine:'Benim zikirlerim',
   vib:'Titreşim',on:'Açık',off:'Kapalı',close:'Kapat',back:'Geri',free:'Ücretsiz',owned:'Sende',use:'Kullan',inUse:'Seçili',buy:'Satın al',
   earnLv:n=>n+'. seviyede açılır',earnSt:n=>n+' günlük seriyle açılır',need:'Biraz daha Pırıltı gerekiyor. Ders bitirerek kazanabilirsin.',bought:'Tesbih senin! Kullanmaya başladın.',
   only:'Sadece görünüm: zikir ve sayaç her tesbihte aynıdır.',privateNote:'Zikir puanlanmaz; bu sayıyı sadece sen görürsün.',
   entry:'Tesbih',entryD:'Zikirlerini dokunarak say. Kaldığın yer saklanır.',entryGo:'Tesbihi aç',where:(z,n,t)=>z+' '+n+' / '+t,
   rar:{common:'Sıradan',rare:'Nadir',epic:'Destansı',legendary:'Efsanevi'},
   names:{wood:'Ahşap',walnut:'Ceviz',olive:'Zeytin ağacı',ebony:'Abanoz',amber:'Kehribar',jade:'Yeşim',agate:'Akik',pearl:'Sedef',lapis:'Lacivert taş',silver:'Gümüş püsküllü',gold:'Altın işlemeli',nur:'Nur'}},
  en:{title:'Prayer beads',list:'Dhikr',skins:'My beads',tesbihat:'After-prayer tasbih',tesbihatD:'33 Subhanallah · 33 Alhamdulillah · 33 Allahu akbar · 1 La ilaha illallahu wahdah…',
   tap:'Tap · hold to reset',round:n=>'Round '+n,today:n=>'Today '+n,done:n=>n+' done',next:z=>'Next: '+z,allDone:'Tasbih complete',again:'Start again',cont:'Continue',
   reset:'Counter reset',add:'Add your own dhikr',addName:'Name of the dhikr',addCount:'How many times?',save:'Save',cancel:'Cancel',del:'Delete',mine:'My dhikr',
   vib:'Vibration',on:'On',off:'Off',close:'Close',back:'Back',free:'Free',owned:'Owned',use:'Use',inUse:'In use',buy:'Buy',
   earnLv:n=>'Unlocks at level '+n,earnSt:n=>'Unlocks with a '+n+'-day streak',need:'You need a few more Sparkles. Finish lessons to earn them.',bought:'The beads are yours and in use.',
   only:'Looks only: the dhikr and the counter are the same with every set of beads.',privateNote:'Dhikr is never scored; only you see this count.',
   entry:'Prayer beads',entryD:'Count your dhikr with a tap. Your place is kept.',entryGo:'Open the beads',where:(z,n,t)=>z+' '+n+' / '+t,
   rar:{common:'Common',rare:'Rare',epic:'Epic',legendary:'Legendary'},
   names:{wood:'Wood',walnut:'Walnut',olive:'Olive wood',ebony:'Ebony',amber:'Amber',jade:'Jade',agate:'Agate',pearl:'Mother-of-pearl',lapis:'Lapis',silver:'Silver tassel',gold:'Gold inlay',nur:'Nur'}},
  de:{title:'Gebetskette',list:'Dhikr',skins:'Meine Kette',tesbihat:'Tasbih nach dem Gebet',tesbihatD:'33 Subhanallah · 33 Alhamdulillah · 33 Allahu akbar · 1 La ilaha illallahu wahdah…',
   tap:'Tippen · halten zum Zurücksetzen',round:n=>'Runde '+n,today:n=>'Heute '+n,done:n=>n+' fertig',next:z=>'Als Nächstes: '+z,allDone:'Tasbih fertig',again:'Neu beginnen',cont:'Weiter',
   reset:'Zähler zurückgesetzt',add:'Eigenen Dhikr hinzufügen',addName:'Name des Dhikr',addCount:'Wie oft?',save:'Speichern',cancel:'Abbrechen',del:'Löschen',mine:'Meine Dhikr',
   vib:'Vibration',on:'An',off:'Aus',close:'Schließen',back:'Zurück',free:'Kostenlos',owned:'Im Besitz',use:'Benutzen',inUse:'Aktiv',buy:'Kaufen',
   earnLv:n=>'Ab Level '+n,earnSt:n=>'Mit einer '+n+'-Tage-Serie',need:'Dir fehlen noch Funkeln. Schließe Lektionen ab.',bought:'Die Kette gehört dir und ist aktiv.',
   only:'Nur das Aussehen: Dhikr und Zähler sind bei jeder Kette gleich.',privateNote:'Dhikr wird nie bewertet; nur du siehst diese Zahl.',
   entry:'Gebetskette',entryD:'Zähle deinen Dhikr mit einem Tippen. Deine Stelle bleibt gespeichert.',entryGo:'Kette öffnen',where:(z,n,t)=>z+' '+n+' / '+t,
   rar:{common:'Gewöhnlich',rare:'Selten',epic:'Episch',legendary:'Legendär'},
   names:{wood:'Holz',walnut:'Nussbaum',olive:'Olivenholz',ebony:'Ebenholz',amber:'Bernstein',jade:'Jade',agate:'Achat',pearl:'Perlmutt',lapis:'Lapislazuli',silver:'Silberquaste',gold:'Goldintarsie',nur:'Nur'}},
  fr:{title:'Chapelet',list:'Dhikr',skins:'Mon chapelet',tesbihat:'Tasbih après la prière',tesbihatD:'33 Subhanallah · 33 Alhamdulillah · 33 Allahu akbar · 1 La ilaha illallahu wahdah…',
   tap:'Touche · maintiens pour remettre à zéro',round:n=>'Tour '+n,today:n=>'Aujourd’hui '+n,done:n=>n+' terminé',next:z=>'Ensuite : '+z,allDone:'Tasbih terminé',again:'Recommencer',cont:'Continuer',
   reset:'Compteur remis à zéro',add:'Ajouter ton dhikr',addName:'Nom du dhikr',addCount:'Combien de fois ?',save:'Enregistrer',cancel:'Annuler',del:'Supprimer',mine:'Mes dhikr',
   vib:'Vibration',on:'Activée',off:'Désactivée',close:'Fermer',back:'Retour',free:'Gratuit',owned:'Possédé',use:'Utiliser',inUse:'Utilisé',buy:'Acheter',
   earnLv:n=>'Débloqué au niveau '+n,earnSt:n=>'Débloqué avec une série de '+n+' jours',need:'Il te manque quelques Éclats. Termine des leçons.',bought:'Le chapelet est à toi et utilisé.',
   only:'Apparence seulement : le dhikr et le compteur sont les mêmes avec chaque chapelet.',privateNote:'Le dhikr n’est jamais noté ; toi seul vois ce nombre.',
   entry:'Chapelet',entryD:'Compte ton dhikr d’une touche. Ta place est gardée.',entryGo:'Ouvrir le chapelet',where:(z,n,t)=>z+' '+n+' / '+t,
   rar:{common:'Commun',rare:'Rare',epic:'Épique',legendary:'Légendaire'},
   names:{wood:'Bois',walnut:'Noyer',olive:'Olivier',ebony:'Ébène',amber:'Ambre',jade:'Jade',agate:'Agate',pearl:'Nacre',lapis:'Lapis-lazuli',silver:'Gland d’argent',gold:'Incrusté d’or',nur:'Nur'}},
  ar:{title:'المسبحة',list:'الأذكار',skins:'مسبحتي',tesbihat:'تسبيح ما بعد الصلاة',tesbihatD:'٣٣ سبحان الله · ٣٣ الحمد لله · ٣٣ الله أكبر · ١ لا إله إلا الله وحده…',
   tap:'انقر · اضغط مطولًا للتصفير',round:n=>'الدورة '+n,today:n=>'اليوم '+n,done:n=>'تمّ '+n,next:z=>'التالي: '+z,allDone:'اكتمل التسبيح',again:'ابدأ من جديد',cont:'متابعة',
   reset:'تم تصفير العداد',add:'أضف ذكرك',addName:'اسم الذكر',addCount:'كم مرة؟',save:'حفظ',cancel:'إلغاء',del:'حذف',mine:'أذكاري',
   vib:'الاهتزاز',on:'مفعّل',off:'متوقف',close:'إغلاق',back:'رجوع',free:'مجاني',owned:'لديك',use:'استخدم',inUse:'مستخدمة',buy:'شراء',
   earnLv:n=>'تُفتح في المستوى '+n,earnSt:n=>'تُفتح بسلسلة '+DEEN_AR(n,'يوم',1),need:'تحتاج إلى بعض البريق. أنهِ دروسًا لتكسبه.',bought:'المسبحة لك وهي مستخدمة الآن.',
   only:'المظهر فقط: الذكر والعداد واحد مع كل مسبحة.',privateNote:'لا يُحتسب الذكر بالنقاط؛ هذا العدد لا يراه غيرك.',
   entry:'المسبحة',entryD:'عُدّ أذكارك بنقرة. يُحفظ موضعك.',entryGo:'افتح المسبحة',where:(z,n,t)=>z+' '+n+' / '+t,
   rar:{common:'عادي',rare:'نادر',epic:'ملحمي',legendary:'أسطوري'},
   names:{wood:'خشب',walnut:'جوز',olive:'زيتون',ebony:'أبنوس',amber:'كهرمان',jade:'يشم',agate:'عقيق',pearl:'صدف',lapis:'لازورد',silver:'شرابة فضية',gold:'مطعّمة بالذهب',nur:'نور'}}
 };
 const T2={
  tr:{sandal:'Sandal ağacı',rosewood:'Gül ağacı',kuka:'Kuka',meer:'Lületaşı',turq:'Firuze',tiger:'Kaplan gözü',oltu:'Oltu taşı',coral:'Mercan',amethyst:'Ametist',crystal:'Kristal',obsidian:'Obsidyen',telkari:'Gümüş telkari',ramazan:'Ramazan',bayram:'Bayram',
   _:{event:'Etkinlik',earnLs:n=>n+' dersle açılır',earnEv:'Etkinlik döneminde gelir',view:'Görünüm',ring:'Halka',col:'Dikey',row:'Yatay',pullV:'Tesbihi aşağı çek ya da dokun · basılı tut: sıfırla',pullH:'Tesbihi yana kaydır ya da dokun · basılı tut: sıfırla',tabBeads:'Tesbih',tabBg:'Arka plan',tabFlag:'Bayrak',noFlag:'Bayraksız',flagOnly:'Bayrak sadece imamede ve sayacın yanında görünür; ücretsizdir.',bgOnly:'Arka plan zikir ilerledikçe değişir. Sayaç ve zikir her arka planda aynıdır.'}},
  en:{sandal:'Sandalwood',rosewood:'Rosewood',kuka:'Kuka',meer:'Meerschaum',turq:'Turquoise',tiger:'Tiger’s eye',oltu:'Oltu stone',coral:'Coral',amethyst:'Amethyst',crystal:'Crystal',obsidian:'Obsidian',telkari:'Silver filigree',ramazan:'Ramadan',bayram:'Eid',
   _:{event:'Event',earnLs:n=>'Unlocks after '+n+' lessons',earnEv:'Comes with a special event',view:'View',ring:'Ring',col:'Vertical',row:'Horizontal',pullV:'Pull the beads down or tap · hold to reset',pullH:'Slide the beads sideways or tap · hold to reset',tabBeads:'Beads',tabBg:'Background',tabFlag:'Flag',noFlag:'No flag',flagOnly:'The flag only shows on the imame and next to the counter; it is free.',bgOnly:'The background changes as your dhikr goes on. The counter and the dhikr are the same with every background.'}},
  de:{sandal:'Sandelholz',rosewood:'Rosenholz',kuka:'Kuka',meer:'Meerschaum',turq:'Türkis',tiger:'Tigerauge',oltu:'Oltu-Stein',coral:'Koralle',amethyst:'Amethyst',crystal:'Kristall',obsidian:'Obsidian',telkari:'Silberfiligran',ramazan:'Ramadan',bayram:'Bayram',
   _:{event:'Ereignis',earnLs:n=>'Nach '+n+' Lektionen',earnEv:'Kommt zu einem besonderen Anlass',view:'Ansicht',ring:'Ring',col:'Senkrecht',row:'Waagerecht',pullV:'Kette nach unten ziehen oder tippen · halten zum Zurücksetzen',pullH:'Kette zur Seite schieben oder tippen · halten zum Zurücksetzen',tabBeads:'Kette',tabBg:'Hintergrund',tabFlag:'Flagge',noFlag:'Keine Flagge',flagOnly:'Die Flagge erscheint nur an der Imame und neben dem Zähler; sie ist kostenlos.',bgOnly:'Der Hintergrund verändert sich mit deinem Dhikr. Zähler und Dhikr bleiben bei jedem Hintergrund gleich.'}},
  fr:{sandal:'Santal',rosewood:'Bois de rose',kuka:'Kuka',meer:'Écume de mer',turq:'Turquoise',tiger:'Œil-de-tigre',oltu:'Pierre d’Oltu',coral:'Corail',amethyst:'Améthyste',crystal:'Cristal',obsidian:'Obsidienne',telkari:'Filigrane d’argent',ramazan:'Ramadan',bayram:'Aïd',
   _:{event:'Événement',earnLs:n=>'Débloqué après '+n+' leçons',earnEv:'Arrive avec un événement spécial',view:'Vue',ring:'Anneau',col:'Vertical',row:'Horizontal',pullV:'Tire le chapelet vers le bas ou touche · maintiens pour remettre à zéro',pullH:'Fais glisser le chapelet sur le côté ou touche · maintiens pour remettre à zéro',tabBeads:'Chapelet',tabBg:'Fond',tabFlag:'Drapeau',noFlag:'Sans drapeau',flagOnly:'Le drapeau n’apparaît que sur l’imame et près du compteur ; il est gratuit.',bgOnly:'Le fond change au fil de ton dhikr. Le compteur et le dhikr sont les mêmes avec chaque fond.'}},
  ar:{sandal:'صندل',rosewood:'خشب الورد',kuka:'كوكا',meer:'حجر المرشوم',turq:'فيروز',tiger:'عين النمر',oltu:'حجر أولتو',coral:'مرجان',amethyst:'جمشت',crystal:'كريستال',obsidian:'سبج',telkari:'تخريم فضي',ramazan:'رمضان',bayram:'العيد',
   _:{event:'مناسبة',earnLs:n=>'تُفتح بعد '+DEEN_AR(n,'درس',1),earnEv:'تأتي مع مناسبة خاصة',view:'العرض',ring:'حلقة',col:'عمودي',row:'أفقي',pullV:'اسحب المسبحة إلى الأسفل أو انقر · اضغط مطولًا للتصفير',pullH:'حرّك المسبحة إلى الجانب أو انقر · اضغط مطولًا للتصفير',tabBeads:'المسبحة',tabBg:'الخلفية',tabFlag:'العلم',noFlag:'بدون علم',flagOnly:'يظهر العلم على الإمامة وبجانب العدّاد فقط، وهو مجاني.',bgOnly:'تتغير الخلفية مع تقدّم ذكرك. العدّاد والذكر واحد مع كل خلفية.'}}
 };
 for(const k in T2){const x=T2[k];Object.assign(T[k],x._);delete x._;Object.assign(T[k].names,x);T[k].rar.event=T[k].event}
 const t=()=>T[lang()];

// Background catalogue: 'plain' and three scenes are free, the rest are sold for Sparkles.
const BGS=[['plain','common',0,1],['bahce','common',0,1],['safak','common',0,1],['hilal','common',0,1],
 ['col','common',60],['kus','common',60],['gokkusagi','common',70],['kar','common',70],['yildiz','common',80],['sonbahar','common',70],['lale','common',80],
 ['deniz','rare',120],['orman','rare',130],['nilufer','rare',130],['bahar','rare',140],['resif','rare',140],['bulut','rare',120],['zeytin','rare',130],['vaha','rare',150],['fener','rare',140],['kelebek','rare',120],
 ['pencere','epic',220],['gunbatimi','epic',230],['kandil','epic',250],['avlu','epic',240],['kutup','epic',260],['galaksi','epic',250],['cini','epic',240],['ucanfener','epic',230],['selale','epic',230],['ayevre','epic',260]]
 .map(([id,r,p,free])=>({id,r,p,free:!!free}));
const BG_LIGHT=new Set(['kus','gokkusagi','kar','sonbahar','lale','zeytin','kelebek','bahar']);
const BGN={
 tr:['Sade','Bahçe','Şafak','Hilal gecesi','Çöl','Kuşlar','Yağmurdan gökkuşağı','Karlı çamlar','Yıldız yağmuru','Sonbahar','Lale bahçesi','Ay ışığında deniz','Ateşböcekli orman','Nilüfer gölü','Bahar ağacı','Mercan resifi','Bulutların üstü','Zeytinlik','Vaha','Deniz feneri','Kelebekler','Yağmurlu pencere','Gün batımı','Kandiller','Cami avlusu','Kutup ışıkları','Galaksi','Çini yıldızları','Uçan fenerler','Şelale','Ay evreleri'],
 en:['Plain','Garden','Dawn','Crescent night','Desert','Birds','Rainbow after rain','Snowy pines','Shooting stars','Autumn','Tulip garden','Moonlit sea','Firefly forest','Lotus pond','Blossom tree','Coral reef','Above the clouds','Olive grove','Oasis','Lighthouse','Butterflies','Rainy window','Sunset','Lanterns','Mosque courtyard','Northern lights','Galaxy','Tile stars','Sky lanterns','Waterfall','Moon phases'],
 de:['Schlicht','Garten','Morgendämmerung','Mondsichelnacht','Wüste','Vögel','Regenbogen','Verschneite Kiefern','Sternschnuppen','Herbst','Tulpengarten','Meer im Mondlicht','Glühwürmchenwald','Lotusteich','Blütenbaum','Korallenriff','Über den Wolken','Olivenhain','Oase','Leuchtturm','Schmetterlinge','Regenfenster','Sonnenuntergang','Laternen','Moscheehof','Polarlicht','Galaxie','Fliesensterne','Himmelslaternen','Wasserfall','Mondphasen'],
 fr:['Uni','Jardin','Aube','Nuit du croissant','Désert','Oiseaux','Arc-en-ciel','Pins enneigés','Étoiles filantes','Automne','Jardin de tulipes','Mer au clair de lune','Forêt de lucioles','Étang aux lotus','Arbre en fleurs','Récif de corail','Au-dessus des nuages','Oliveraie','Oasis','Phare','Papillons','Fenêtre sous la pluie','Coucher de soleil','Lanternes','Cour de mosquée','Aurores boréales','Galaxie','Étoiles de faïence','Lanternes célestes','Cascade','Phases de la lune'],
 ar:['سادة','حديقة','فجر','ليلة الهلال','صحراء','طيور','قوس قزح','صنوبر مثلج','شهب','خريف','حديقة التوليب','بحر في ضوء القمر','غابة اليراعات','بركة اللوتس','شجرة مزهرة','شعاب مرجانية','فوق السحاب','بستان زيتون','واحة','منارة','فراشات','نافذة ممطرة','غروب','فوانيس','صحن المسجد','الشفق القطبي','مجرة','نجوم القيشاني','فوانيس طائرة','شلال','أطوار القمر']};
const bgName=id=>{const i=BGS.findIndex(b=>b.id===id);return (BGN[lang()]||BGN.tr)[i<0?0:i]};
// ---- Backgrounds: scenes that grow with the count (p = share of the target done) ----
const SC0=function(kind,W,H,p,n){
 const R=i=>{const x=Math.sin(i*12.9898+78.233)*43758.5453;return x-Math.floor(x)};
 const g=(id,stops,v)=>`<linearGradient id="${id}" x1="0" y1="0" x2="${v?0:1}" y2="${v?1:0}">${stops.map(([o,c,a])=>`<stop offset="${o}" stop-color="${c}" stop-opacity="${a??1}"/>`).join('')}</linearGradient>`;
 const rg=(id,stops)=>`<radialGradient id="${id}" cx=".5" cy=".5" r=".5">${stops.map(([o,c,a])=>`<stop offset="${o}" stop-color="${c}" stop-opacity="${a??1}"/>`).join('')}</radialGradient>`;
 const stars=(k,maxY,op)=>{let s='';for(let i=0;i<k;i++){const y=R(i+50)*maxY;s+=`<circle cx="${R(i)*W}" cy="${y}" r="${.5+R(i+9)*1.3}" fill="#fff" opacity="${op*(0.4+R(i+3)*.6)}"/>`}return s};
 const flower=(x,y,r,c)=>{let s=`<line x1="${x}" y1="${y}" x2="${x}" y2="${y+r*2.4}" stroke="#3f7a4a" stroke-width="1.6"/>`;for(let k=0;k<5;k++){const a=k*1.2566;s+=`<circle cx="${x+Math.cos(a)*r*.7}" cy="${y+Math.sin(a)*r*.7}" r="${r*.55}" fill="${c}"/>`}return s+`<circle cx="${x}" cy="${y}" r="${r*.35}" fill="#ffcf4a"/>`};
 let d='',b='';
 switch(kind){
 case 'bahce':{
  d=g('a',[[0,'#1b2a63'],[.45,'#5b4a86'],[.72,'#e7a46a'],[1,'#f6d28e']],1)+g('gr',[[0,'#2c5a3a'],[1,'#0d2a1c']],1)+rg('gl',[[0,'#fff2c4',.9],[1,'#fff2c4',0]]);
  b=`<rect width="${W}" height="${H}" fill="url(#a)"/><circle cx="${W*.5}" cy="${H*.7}" r="${W*.42}" fill="url(#gl)" opacity=".55"/>
  <path d="M0 ${H*.7} L${W*.18} ${H*.62} L${W*.34} ${H*.68} L${W*.55} ${H*.58} L${W*.75} ${H*.66} L${W} ${H*.6} V${H} H0Z" fill="#6e6a9a" opacity=".75"/>
  <path d="M0 ${H*.76} Q${W*.3} ${H*.71} ${W*.55} ${H*.75} T${W} ${H*.73} V${H} H0Z" fill="url(#gr)"/>`;
  const cols=['#ff8fb1','#ffd166','#f78c6b','#c3a6ff','#8ecae6','#ffffff','#ef476f'];
  for(let i=0;i<n;i++)b+=flower(R(i)*W,H*.79+R(i+300)*H*.12,5+R(i+600)*5,cols[i%7]);break}
 case 'safak':{
  const sy=H*(.92-p*.12);
  d=g('a',[[0,'#0b1440'],[.5,'#2a2d6e'],[.78,'#b8607a'],[1,'#ffb46b']],1)+rg('sun',[[0,'#fff1c2'],[.35,'#ffcf6b',.9],[1,'#ff9a5a',0]]);
  b=`<rect width="${W}" height="${H}" fill="url(#a)"/>`+stars(70,H*.55,1-p*.8)+`<circle cx="${W*.5}" cy="${sy}" r="${W*.34}" fill="url(#sun)"/><circle cx="${W*.5}" cy="${sy}" r="${W*.07}" fill="#fff4d0"/>`;
  b+=`<path d="M0 ${H} V${H*.86} H${W*.22} V${H*.7} L${W*.235} ${H*.67} L${W*.25} ${H*.7} V${H*.86} H${W*.32} Q${W*.32} ${H*.78} ${W*.42} ${H*.765} Q${W*.52} ${H*.78} ${W*.52} ${H*.86} H${W*.58} Q${W*.58} ${H*.81} ${W*.64} ${H*.805} Q${W*.7} ${H*.81} ${W*.7} ${H*.86} H${W*.75} V${H*.68} L${W*.765} ${H*.65} L${W*.78} ${H*.68} V${H*.86} H${W} V${H}Z" fill="#0a0f2a"/>`;break}
 case 'hilal':{
  d=g('a',[[0,'#050a24'],[.6,'#101a4a'],[1,'#1c2760']],1)+rg('mg',[[0,'#fff6d8',.55],[1,'#fff6d8',0]]);
  b=`<rect width="${W}" height="${H}" fill="url(#a)"/>`;
  for(let i=0;i<120;i++){const on=i<n*1.2;b+=`<circle cx="${R(i)*W}" cy="${R(i+50)*H*.8}" r="${.6+R(i+9)*1.5}" fill="#fff" opacity="${on?.5+R(i+3)*.5:.06}"/>`}
  const mx=W*.74,my=H*.2,mr=W*.11;b+=`<circle cx="${mx}" cy="${my}" r="${mr*3}" fill="url(#mg)"/><circle cx="${mx}" cy="${my}" r="${mr}" fill="#fff1c9"/><circle cx="${mx+mr*(.45+p*.4)}" cy="${my-mr*.12}" r="${mr*.95}" fill="#081030"/>`;
  b+=`<path d="M0 ${H*.88} Q${W*.5} ${H*.83} ${W} ${H*.87} V${H} H0Z" fill="#070b20"/>`;break}
 case 'col':{
  d=g('a',[[0,'#1d1347'],[.45,'#6a3c6e'],[.75,'#e0875a'],[1,'#f6c27a']],1)+g('du',[[0,'#c27a45'],[1,'#7a3f22']],1)+g('du2',[[0,'#9a5a33'],[1,'#4a2414']],1);
  b=`<rect width="${W}" height="${H}" fill="url(#a)"/>`+stars(50,H*.4,.7-p*.5);
  b+=`<circle cx="${W*.28}" cy="${H*.66}" r="${W*.09}" fill="#ffd79a" opacity=".9"/>`;
  b+=`<path d="M0 ${H*.74} Q${W*.3} ${H*.66} ${W*.6} ${H*.74} T${W} ${H*.71} V${H} H0Z" fill="url(#du)"/><path d="M0 ${H*.84} Q${W*.4} ${H*.76} ${W} ${H*.86} V${H} H0Z" fill="url(#du2)"/>`;
  // palms
  [[.12,.84],[.86,.82]].forEach(([x,y],k)=>{const X=W*x,Y=H*y;b+=`<path d="M${X} ${Y} Q${X+6} ${Y-50} ${X+2} ${Y-95}" stroke="#2a160c" stroke-width="5" fill="none"/>`;for(let j=0;j<6;j++){const a=-Math.PI/2+(j-2.5)*.55;b+=`<path d="M${X+2} ${Y-95} q${Math.cos(a)*22} ${Math.sin(a)*12} ${Math.cos(a)*40} ${Math.sin(a)*14+18}" stroke="#2a160c" stroke-width="4" fill="none"/>`}});
  // caravan of lanterns (one per 10 counts)
  for(let i=0;i<Math.floor(n/10);i++){b+=`<circle cx="${W*(.2+i*.07)}" cy="${H*(.78-.01*Math.sin(i))}" r="3" fill="#ffd36b"/>`}break}
 case 'deniz':{
  d=g('a',[[0,'#0a1a3f'],[.5,'#1f3f74'],[1,'#3f6fa0']],1)+g('sea',[[0,'#13325e'],[1,'#061530']],1)+rg('mg',[[0,'#e8f3ff',.6],[1,'#e8f3ff',0]]);
  b=`<rect width="${W}" height="${H}" fill="url(#a)"/>`+stars(60,H*.5,.8);
  b+=`<circle cx="${W*.5}" cy="${H*.3}" r="${W*.3}" fill="url(#mg)"/><circle cx="${W*.5}" cy="${H*.3}" r="${W*.08}" fill="#f2f7ff"/>`;
  b+=`<rect y="${H*.62}" width="${W}" height="${H*.38}" fill="url(#sea)"/>`;
  for(let i=0;i<18;i++){const y=H*(.64+i*.02);b+=`<rect x="${W*.5-(10+i*4)}" y="${y}" width="${20+i*8}" height="2" fill="#dfeaff" opacity="${.5-i*.02}"/>`}
  for(let i=0;i<Math.min(n,40);i++){const x=R(i+7)*W,y=H*(.7+R(i+11)*.25);b+=`<circle cx="${x}" cy="${y}" r="3.2" fill="#ffcf6b"/><circle cx="${x}" cy="${y}" r="9" fill="#ffcf6b" opacity=".18"/>`}break}
 case 'orman':{
  d=g('a',[[0,'#071a1a'],[.6,'#0e2e2a'],[1,'#143a2c']],1);
  b=`<rect width="${W}" height="${H}" fill="url(#a)"/>`;
  for(let l=0;l<3;l++){let s=`M0 ${H}`;for(let i=0;i<=12;i++){const x=i*W/12,h=H*(.5+l*.12)+R(i+l*20)*40;s+=` L${x-W/24} ${h+40} L${x} ${h-30-R(i+l)*50}`}s+=` L${W} ${H}Z`;b+=`<path d="${s}" fill="${['#0f3a32','#0b2b25','#061b17'][l]}"/>`}
  for(let i=0;i<n;i++){const x=R(i+3)*W,y=H*(.3+R(i+17)*.6);b+=`<circle cx="${x}" cy="${y}" r="9" fill="#d6ff7a" opacity=".16"/><circle cx="${x}" cy="${y}" r="2.4" fill="#eaff9e"/>`}break}
 case 'kandil':{
  d=g('a',[[0,'#1a0f2e'],[.6,'#2c1b45'],[1,'#3a2350']],1)+rg('lg',[[0,'#ffd36b',.7],[1,'#ffd36b',0]]);
  b=`<rect width="${W}" height="${H}" fill="url(#a)"/>`;
  // arches
  for(let i=0;i<4;i++){const x=W*(i/4),w=W/4;b+=`<path d="M${x+6} ${H} V${H*.62} Q${x+w/2} ${H*.48} ${x+w-6} ${H*.62} V${H}" fill="none" stroke="#5a3d73" stroke-width="5"/>`}
  for(let i=0;i<12;i++){const x=W*(.08+(i%6)*.168),y=H*(.36+Math.floor(i/6)*.09),on=i<Math.round(p*12);b+=`<line x1="${x}" y1="0" x2="${x}" y2="${y-14}" stroke="#7a5c8f" stroke-width="1"/>`;
   if(on)b+=`<circle cx="${x}" cy="${y}" r="34" fill="url(#lg)"/>`;
   b+=`<path d="M${x-9} ${y-10} H${x+9} L${x+12} ${y+8} Q${x} ${y+20} ${x-12} ${y+8}Z" fill="${on?'#ffcf5a':'#4a3560'}" stroke="#c9a04a" stroke-width="1.5"/>`}break}
 case 'kar':{
  d=g('a',[[0,'#1a2a4f'],[.6,'#3a5480'],[1,'#7f9cc4']],1);
  b=`<rect width="${W}" height="${H}" fill="url(#a)"/>`;
  for(let i=0;i<5;i++){const x=W*(.05+i*.23),y=H*(.8+R(i)*.04),h=110+R(i+4)*60;b+=`<path d="M${x} ${y-h} L${x-38} ${y} H${x+38}Z" fill="#12304a"/><path d="M${x} ${y-h} L${x-14} ${y-h*.6} H${x+14}Z" fill="#eef4ff"/>`}
  b+=`<path d="M0 ${H*.82} Q${W*.5} ${H*.78} ${W} ${H*.83} V${H} H0Z" fill="#eef4ff"/>`;
  b+=`<path d="M0 ${H*(.92-p*.06)} Q${W*.5} ${H*(.88-p*.06)} ${W} ${H*(.92-p*.06)} V${H} H0Z" fill="#ffffff"/>`;
  for(let i=0;i<90;i++)b+=`<circle cx="${R(i+2)*W}" cy="${R(i+40)*H*.85}" r="${1+R(i+8)*2.2}" fill="#fff" opacity=".85"/>`;break}
 case 'kus':{
  d=g('a',[[0,'#7fb3e0'],[.6,'#c6e0f3'],[1,'#fbe3c4']],1);
  b=`<rect width="${W}" height="${H}" fill="url(#a)"/>`;
  for(let i=0;i<4;i++)b+=`<ellipse cx="${R(i+1)*W}" cy="${H*(.15+i*.12)}" rx="${70+R(i)*50}" ry="18" fill="#fff" opacity=".7"/>`;
  b+=`<path d="M0 ${H*.86} Q${W*.5} ${H*.8} ${W} ${H*.86} V${H} H0Z" fill="#8fb48a"/>`;
  for(let i=0;i<n;i++){const t=i/Math.max(n,1),x=W*(.15+.7*R(i+5)),y=H*(.2+.45*R(i+9));const s=5+R(i)*4;b+=`<path d="M${x-s} ${y} q${s/2} ${-s/1.6} ${s} 0 q${s/2} ${-s/1.6} ${s} 0" stroke="#2b3550" stroke-width="1.8" fill="none"/>`}break}
 case 'gokkusagi':{
  d=g('a',[[0,'#4d6b8f'],[.6,'#8fb0cc'],[1,'#d9e7ef']],1);
  b=`<rect width="${W}" height="${H}" fill="url(#a)"/>`;
  const cols=['#ff595e','#ff924c','#ffca3a','#8ac926','#52a675','#1982c4','#6a4c93'];
  cols.forEach((c,k)=>{const r=W*(.62-k*.035);b+=`<path d="M${W*.5-r} ${H*.78} A${r} ${r} 0 0 1 ${W*.5+r} ${H*.78}" stroke="${c}" stroke-width="${W*.035}" fill="none" opacity="${Math.max(0,Math.min(1,p*1.6-k*.08))*.85}"/>`});
  for(let i=0;i<Math.round((1-p)*80);i++){const x=R(i)*W,y=R(i+30)*H*.7;b+=`<line x1="${x}" y1="${y}" x2="${x-4}" y2="${y+14}" stroke="#e8f2ff" stroke-width="1.2" opacity=".6"/>`}
  b+=`<ellipse cx="${W*.2}" cy="${H*.12}" rx="110" ry="30" fill="#e9eff5" opacity=".9"/><ellipse cx="${W*.8}" cy="${H*.16}" rx="90" ry="26" fill="#e9eff5" opacity=".9"/>`;
  b+=`<path d="M0 ${H*.84} Q${W*.5} ${H*.79} ${W} ${H*.85} V${H} H0Z" fill="#5f8f5a"/>`;break}
 case 'avlu':{
  d=g('a',[[0,'#13284d'],[1,'#22447a']],1)+g('fl',[[0,'#e9dcc2'],[1,'#b8a582']],1);
  b=`<rect width="${W}" height="${H}" fill="url(#a)"/>`+stars(40,H*.3,.7);
  for(let i=0;i<5;i++){const x=i*W/5,w=W/5;b+=`<path d="M${x} ${H*.7} V${H*.42} Q${x+w/2} ${H*.3} ${x+w} ${H*.42} V${H*.7}" fill="#0c1c3a" stroke="#d8b46a" stroke-width="2"/>`}
  b+=`<rect y="${H*.7}" width="${W}" height="${H*.3}" fill="url(#fl)"/>`;
  for(let i=0;i<10;i++)for(let j=0;j<4;j++)b+=`<rect x="${i*W/10+3}" y="${H*(.72+j*.07)}" width="${W/10-6}" height="${H*.06}" fill="none" stroke="#2f6aa0" stroke-width="1" opacity=".35"/>`;
  const fx=W*.5,fy=H*.84;b+=`<ellipse cx="${fx}" cy="${fy}" rx="70" ry="16" fill="#2f6aa0"/><rect x="${fx-6}" y="${fy-44}" width="12" height="44" fill="#d8cdb4"/>`;
  for(let i=0;i<Math.round(p*10);i++){const a=-Math.PI*(i/10);b+=`<path d="M${fx} ${fy-44} q${Math.cos(a)*30} -20 ${Math.cos(a)*60} 30" stroke="#a8d8ff" stroke-width="2" fill="none" opacity=".7"/>`}break}
 case 'bahar':{
  d=g('a',[[0,'#f4cfe0'],[.6,'#f9e6ee'],[1,'#fff6ee']],1);
  b=`<rect width="${W}" height="${H}" fill="url(#a)"/>`;
  const tx=W*.62,ty=H*.88;b+=`<path d="M${tx} ${ty} Q${tx-10} ${H*.7} ${tx+20} ${H*.55} M${tx+8} ${H*.68} Q${tx+60} ${H*.62} ${tx+90} ${H*.5} M${tx+2} ${H*.74} Q${tx-60} ${H*.66} ${tx-110} ${H*.55}" stroke="#5a3a2a" stroke-width="9" fill="none" stroke-linecap="round"/>`;
  for(let i=0;i<n*2;i++){const a=R(i)*Math.PI*2,r=R(i+1)*W*.32;const x=tx+Math.cos(a)*r,y=H*.52+Math.sin(a)*r*.55;b+=`<circle cx="${x}" cy="${y}" r="${4+R(i+2)*4}" fill="${R(i+3)>.5?'#ff9ec0':'#ffc4d8'}" opacity=".95"/>`}
  for(let i=0;i<Math.round(n/3);i++)b+=`<ellipse cx="${R(i+70)*W}" cy="${H*(.6+R(i+80)*.35)}" rx="4" ry="2.5" fill="#ff9ec0" opacity=".8"/>`;
  b+=`<path d="M0 ${H*.9} Q${W*.5} ${H*.87} ${W} ${H*.9} V${H} H0Z" fill="#a8cf8e"/>`;break}
 case 'kutup':{
  d=g('a',[[0,'#020818'],[1,'#0b1a3a']],1);
  b=`<rect width="${W}" height="${H}" fill="url(#a)"/>`+stars(100,H*.8,.9);
  for(let k=0;k<4;k++){let s=`M0 ${H*(.3+k*.06)}`;for(let i=1;i<=8;i++)s+=` Q${(i-.5)*W/8} ${H*(.22+k*.06+R(i+k*9)*.1)} ${i*W/8} ${H*(.3+k*.06+R(i+k)*.05)}`;b+=`<path d="${s}" stroke="${['#5dffb0','#38e8c8','#7a9cff','#b37aff'][k]}" stroke-width="${30+k*6}" fill="none" opacity="${p*.32}" stroke-linecap="round" filter="url(#bl)"/>`}
  d+=`<filter id="bl" x="-20%" y="-100%" width="140%" height="300%"><feGaussianBlur stdDeviation="14"/></filter>`;
  b+=`<path d="M0 ${H*.84} L${W*.2} ${H*.74} L${W*.35} ${H*.8} L${W*.6} ${H*.7} L${W*.8} ${H*.79} L${W} ${H*.75} V${H} H0Z" fill="#0d1830"/><path d="M0 ${H*.9} Q${W*.5} ${H*.86} ${W} ${H*.9} V${H} H0Z" fill="#dfe8f5"/>`;break}
 case 'nilufer':{
  d=g('a',[[0,'#0f2a3a'],[.5,'#1f4a5a'],[1,'#2f6a6a']],1)+g('w',[[0,'#1a4a5a'],[1,'#0a2430']],1);
  b=`<rect width="${W}" height="${H}" fill="url(#a)"/>`+stars(40,H*.35,.6);
  b+=`<rect y="${H*.55}" width="${W}" height="${H*.45}" fill="url(#w)"/>`;
  for(let i=0;i<14;i++){const x=R(i+5)*W,y=H*(.6+R(i+9)*.36),r=14+R(i)*10;b+=`<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r*.35}" fill="#2f7a4a"/>`;
   if(i<Math.round(p*14)){for(let k=0;k<6;k++){const a=-Math.PI*(k+.5)/6;b+=`<ellipse cx="${x+Math.cos(a)*7}" cy="${y-6+Math.sin(a)*5}" rx="5" ry="10" transform="rotate(${a*57.3+90} ${x+Math.cos(a)*7} ${y-6+Math.sin(a)*5})" fill="#ffc7dc"/>`}b+=`<circle cx="${x}" cy="${y-6}" r="3" fill="#ffd36b"/>`}}break}
 }
 return `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg"><defs>${d}</defs>${b}</svg>`;
};

const SCENE=(function(){const base=SC0;
return function(kind,W,H,p,n){
 const R=i=>{const x=Math.sin(i*12.9898+78.233)*43758.5453;return x-Math.floor(x)};
 const g=(id,st)=>`<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1">${st.map(([o,c,a])=>`<stop offset="${o}" stop-color="${c}" stop-opacity="${a??1}"/>`).join('')}</linearGradient>`;
 const rg=(id,st)=>`<radialGradient id="${id}" cx=".5" cy=".5" r=".5">${st.map(([o,c,a])=>`<stop offset="${o}" stop-color="${c}" stop-opacity="${a??1}"/>`).join('')}</radialGradient>`;
 const stars=(k,maxY,op)=>{let s='';for(let i=0;i<k;i++){const y=R(i+50)*maxY;s+=`<circle cx="${R(i)*W}" cy="${y}" r="${.5+R(i+9)*1.3}" fill="#fff" opacity="${op*(0.4+R(i+3)*.6)}"/>`}return s};
 let d='',b='';
 switch(kind){
 case 'yildiz':{d=g('a',[[0,'#030818'],[1,'#162a5a']]);b=`<rect width="${W}" height="${H}" fill="url(#a)"/>`+stars(110,H*.9,.8);
  for(let i=0;i<Math.round(n/4);i++){const x=R(i+3)*W,y=R(i+8)*H*.6,l=40+R(i)*50;d+=g('t'+i,[[0,'#fff',0],[1,'#fff',.9]]);b+=`<line x1="${x}" y1="${y}" x2="${x+l}" y2="${y+l*.45}" stroke="#fff" stroke-width="1.6" opacity=".75" stroke-linecap="round"/><circle cx="${x+l}" cy="${y+l*.45}" r="2" fill="#fff"/>`}
  b+=`<path d="M0 ${H*.9} Q${W*.5} ${H*.86} ${W} ${H*.9} V${H} H0Z" fill="#050916"/>`;break}
 case 'sonbahar':{d=g('a',[[0,'#f2b56b'],[.6,'#f6d4a0'],[1,'#fbe8c8']]);b=`<rect width="${W}" height="${H}" fill="url(#a)"/>`;
  [[.25,.86,1],[.78,.84,.8]].forEach(([x,y,s])=>{const X=W*x,Y=H*y;b+=`<path d="M${X} ${Y} V${Y-150*s}" stroke="#5a3520" stroke-width="${10*s}"/>`;for(let i=0;i<70;i++){const a=R(i+X)*Math.PI*2,r=R(i+1+X)*70*s;const c=i<n*.7?['#d2491e','#e88a1a','#b8321a','#f2b630'][i%4]:'#6f8f3a';b+=`<circle cx="${X+Math.cos(a)*r}" cy="${Y-170*s+Math.sin(a)*r*.7}" r="${7*s}" fill="${c}"/>`}});
  for(let i=0;i<Math.round(n/2);i++)b+=`<ellipse cx="${R(i+90)*W}" cy="${H*(.55+R(i+91)*.42)}" rx="5" ry="3" fill="${['#d2491e','#e88a1a','#f2b630'][i%3]}" transform="rotate(${R(i)*180} ${R(i+90)*W} ${H*(.55+R(i+91)*.42)})"/>`;
  b+=`<path d="M0 ${H*.9} Q${W*.5} ${H*.87} ${W} ${H*.9} V${H} H0Z" fill="#b8742e"/>`;break}
 case 'resif':{d=g('a',[[0,'#0e5a8a'],[.6,'#0a3a66'],[1,'#062244']]);b=`<rect width="${W}" height="${H}" fill="url(#a)"/>`;
  for(let i=0;i<6;i++)b+=`<path d="M${W*(.1+i*.17)} 0 L${W*(.05+i*.17)} ${H*.7} L${W*(.15+i*.17)} ${H*.7}Z" fill="#7fd0ff" opacity=".06"/>`;
  for(let i=0;i<9;i++){const x=W*(.05+i*.11),c=['#ff7a8a','#ffb347','#c38bff','#ff5d8f'][i%4];b+=`<path d="M${x} ${H} q-10 -60 0 -110 q10 50 18 0 q6 60 -4 110Z" fill="${c}" opacity=".9"/>`}
  for(let i=0;i<Math.round(n/3);i++){const x=R(i+4)*W,y=H*(.25+R(i+6)*.5),c=['#ffd23f','#ff8c42','#3bceac','#ee4266'][i%4];b+=`<path d="M${x} ${y} q12 -8 24 0 q-12 8 -24 0Z M${x+24} ${y} l8 -6 v12Z" fill="${c}"/>`}
  for(let i=0;i<n;i++)b+=`<circle cx="${R(i+30)*W}" cy="${R(i+31)*H*.9}" r="${1.5+R(i)*3}" fill="none" stroke="#bfe9ff" stroke-width="1" opacity=".6"/>`;break}
 case 'bulut':{d=g('a',[[0,'#1f3c78'],[.45,'#e98c6a'],[.7,'#ffd08a'],[1,'#fff0d0']]);b=`<rect width="${W}" height="${H}" fill="url(#a)"/>`;
  b+=`<circle cx="${W*.5}" cy="${H*(.64-p*.12)}" r="${W*.09}" fill="#fff3c8"/>`;
  b+=`<path d="M0 ${H*.62} L${W*.25} ${H*.44} L${W*.38} ${H*.55} L${W*.55} ${H*.38} L${W*.78} ${H*.56} L${W} ${H*.48} V${H} H0Z" fill="#3a3460"/>`;
  for(let i=0;i<14;i++)b+=`<ellipse cx="${R(i)*W}" cy="${H*(.66+R(i+2)*.08)}" rx="${80+R(i+5)*60}" ry="26" fill="#fff" opacity=".92"/>`;
  b+=`<rect y="${H*.72}" width="${W}" height="${H*.28}" fill="#f4f1f7"/>`;break}
 case 'lale':{d=g('a',[[0,'#9fd3f2'],[.7,'#dff1fb'],[1,'#f5fbff']]);b=`<rect width="${W}" height="${H}" fill="url(#a)"/>`;
  b+=`<path d="M0 ${H*.72} Q${W*.5} ${H*.66} ${W} ${H*.72} V${H} H0Z" fill="#6fae5a"/>`;
  for(let i=0;i<70;i++){const x=(i%14)/14*W+12,y=H*(.74+Math.floor(i/14)*.05),on=i<n*.7,c=['#e63946','#ff7aa2','#ffbe0b','#f15bb5','#ffffff'][Math.floor(i/14)];b+=`<line x1="${x}" y1="${y}" x2="${x}" y2="${y+24}" stroke="#2f6b3a" stroke-width="2"/>`;b+=on?`<path d="M${x-7} ${y} q0 -14 7 -16 q7 2 7 16 q-7 6 -14 0Z" fill="${c}"/>`:`<ellipse cx="${x}" cy="${y-4}" rx="3.5" ry="7" fill="#4f8f4a"/>`}break}
 case 'zeytin':{d=g('a',[[0,'#7aa7c7'],[.6,'#d7e3cf'],[1,'#efe6c8']]);b=`<rect width="${W}" height="${H}" fill="url(#a)"/>`;
  b+=`<path d="M0 ${H*.74} Q${W*.5} ${H*.68} ${W} ${H*.74} V${H} H0Z" fill="#b7a46a"/>`;
  for(let t=0;t<3;t++){const X=W*(.18+t*.32),Y=H*(.82+t%2*.04);b+=`<path d="M${X} ${Y} q-8 -40 4 -70" stroke="#6a5038" stroke-width="9" fill="none"/>`;for(let i=0;i<40;i++){const a=R(i+t*7)*Math.PI*2,r=R(i+1+t)*55;b+=`<ellipse cx="${X+4+Math.cos(a)*r}" cy="${Y-95+Math.sin(a)*r*.6}" rx="9" ry="4" fill="#6f8a4a" transform="rotate(${a*57} ${X+4+Math.cos(a)*r} ${Y-95+Math.sin(a)*r*.6})"/>`}
   for(let i=0;i<Math.round(n/6);i++){const a=R(i+t*13)*Math.PI*2,r=R(i+2+t)*45;b+=`<circle cx="${X+4+Math.cos(a)*r}" cy="${Y-95+Math.sin(a)*r*.6}" r="3.2" fill="#3a2f4a"/>`}}break}
 case 'vaha':{d=g('a',[[0,'#0c1238'],[.6,'#2b2a5e'],[1,'#5a4470']])+g('w',[[0,'#1f3a6a'],[1,'#0c1a38']]);b=`<rect width="${W}" height="${H}" fill="url(#a)"/>`+stars(70,H*.55,.9);
  b+=`<circle cx="${W*.7}" cy="${H*.22}" r="${W*.06}" fill="#fff3d0"/>`;
  b+=`<path d="M0 ${H*.74} Q${W*.3} ${H*.68} ${W*.6} ${H*.73} T${W} ${H*.72} V${H} H0Z" fill="#c9915a"/><ellipse cx="${W*.5}" cy="${H*.82}" rx="${W*.36}" ry="${H*.05}" fill="url(#w)"/>`;
  b+=`<ellipse cx="${W*.7}" cy="${H*.82}" rx="18" ry="3" fill="#fff3d0" opacity="${.3+p*.5}"/>`;
  [[.15,.8],[.3,.78],[.82,.79]].forEach(([x,y])=>{const X=W*x,Y=H*y;b+=`<path d="M${X} ${Y} Q${X+5} ${Y-45} ${X} ${Y-90}" stroke="#2a1a14" stroke-width="5" fill="none"/>`;for(let j=0;j<6;j++){const a=-Math.PI/2+(j-2.5)*.55;b+=`<path d="M${X} ${Y-90} q${Math.cos(a)*22} ${Math.sin(a)*12} ${Math.cos(a)*40} ${Math.sin(a)*14+18}" stroke="#1f3a24" stroke-width="5" fill="none"/>`}});
  for(let i=0;i<Math.round(n/5);i++)b+=`<circle cx="${W*(.2+R(i)*.6)}" cy="${H*(.7+R(i+1)*.06)}" r="2.6" fill="#ffd36b"/>`;break}
 case 'fener':{d=g('a',[[0,'#0a1430'],[1,'#22385e']])+g('sea',[[0,'#13284a'],[1,'#060f22']]);b=`<rect width="${W}" height="${H}" fill="url(#a)"/>`+stars(60,H*.5,.7);
  const lx=W*.78,ly=H*.55;const a=(p*720)%360;b+=`<path d="M${lx} ${ly} L${lx-Math.cos(a/57)*W} ${ly-40} L${lx-Math.cos(a/57)*W} ${ly+40}Z" fill="#fff6c8" opacity=".22"/>`;
  b+=`<rect y="${H*.66}" width="${W}" height="${H*.34}" fill="url(#sea)"/><path d="M${W*.68} ${H*.7} L${W*.88} ${H*.7} L${W*.92} ${H*.76} L${W*.64} ${H*.76}Z" fill="#20283c"/>`;
  b+=`<path d="M${lx-14} ${H*.7} L${lx-9} ${ly+6} H${lx+9} L${lx+14} ${H*.7}Z" fill="#e9e4da"/><rect x="${lx-9}" y="${ly-12}" width="18" height="14" fill="#ffe08a"/><path d="M${lx-12} ${ly-12} L${lx} ${ly-24} L${lx+12} ${ly-12}Z" fill="#b23a3a"/>`;
  for(let i=0;i<4;i++)b+=`<rect x="${lx-14}" y="${H*(.6+i*.025)}" width="28" height="5" fill="#b23a3a" opacity=".85"/>`;
  for(let i=0;i<Math.round(n/8);i++)b+=`<path d="M${W*(.08+i*.07)} ${H*(.8+R(i)*.1)} l14 0 l-3 6 h-8Z M${W*(.08+i*.07)+7} ${H*(.8+R(i)*.1)} v-12 l7 10Z" fill="#e9e4da" opacity=".85"/>`;break}
 case 'galaksi':{d=rg('c',[[0,'#ffe9c4'],[.25,'#c38bff',.6],[1,'#0a0620',0]])+g('a',[[0,'#05031a'],[1,'#120a33']]);b=`<rect width="${W}" height="${H}" fill="url(#a)"/>`+stars(90,H,.7);
  const cx=W*.5,cy=H*.45;b+=`<ellipse cx="${cx}" cy="${cy}" rx="${W*.5}" ry="${W*.28}" fill="url(#c)" opacity=".7"/>`;
  for(let i=0;i<n*4;i++){const t=i/(n*4)*Math.PI*4,arm=i%2*Math.PI,r=8+t*W*.035;b+=`<circle cx="${cx+Math.cos(t+arm)*r}" cy="${cy+Math.sin(t+arm)*r*.55}" r="${1+R(i)*1.4}" fill="${R(i+2)>.5?'#e8d8ff':'#ffe2b8'}" opacity=".85"/>`}break}
 case 'kelebek':{d=g('a',[[0,'#bfe6d6'],[.6,'#e8f6ee'],[1,'#fff8e8']]);b=`<rect width="${W}" height="${H}" fill="url(#a)"/>`;
  b+=`<path d="M0 ${H*.82} Q${W*.5} ${H*.77} ${W} ${H*.82} V${H} H0Z" fill="#7fbf6a"/>`;
  for(let i=0;i<30;i++)b+=`<line x1="${R(i)*W}" y1="${H*.84}" x2="${R(i)*W+4}" y2="${H*.78}" stroke="#4f8f4a" stroke-width="2"/>`;
  for(let i=0;i<Math.round(n/2);i++){const x=R(i+5)*W,y=H*(.2+R(i+9)*.6),c=['#ff8a5b','#6c8cff','#ffcf33','#ff6fb5','#8a5cff'][i%5],s=.6+R(i)*.6;b+=`<g transform="translate(${x} ${y}) scale(${s}) rotate(${R(i+1)*40-20})"><ellipse cx="-7" cy="-4" rx="8" ry="6" fill="${c}"/><ellipse cx="7" cy="-4" rx="8" ry="6" fill="${c}"/><ellipse cx="-5" cy="5" rx="5" ry="4" fill="${c}" opacity=".8"/><ellipse cx="5" cy="5" rx="5" ry="4" fill="${c}" opacity=".8"/><rect x="-1" y="-8" width="2" height="16" fill="#2a2a2a"/></g>`}break}
 case 'pencere':{d=g('a',[[0,'#1d2a3f'],[1,'#2e4260']])+rg('lamp',[[0,'#ffcf7a',.6],[1,'#ffcf7a',0]]);b=`<rect width="${W}" height="${H}" fill="url(#a)"/>`;
  for(let i=0;i<10;i++)b+=`<circle cx="${R(i)*W}" cy="${R(i+1)*H*.7}" r="${30+R(i+2)*40}" fill="#ffd28a" opacity=".06"/>`;
  b+=`<circle cx="${W*.2}" cy="${H*.85}" r="${W*.35}" fill="url(#lamp)"/>`;
  for(let i=0;i<n*1.5;i++){const x=R(i+3)*W,y=R(i+4)*H,r=2+R(i+5)*5;b+=`<ellipse cx="${x}" cy="${y}" rx="${r*.8}" ry="${r}" fill="#cfe3ff" opacity=".35"/><ellipse cx="${x-r*.25}" cy="${y-r*.3}" rx="${r*.2}" ry="${r*.25}" fill="#fff" opacity=".6"/>`}
  for(let i=0;i<10;i++){const x=R(i+40)*W;b+=`<path d="M${x} ${R(i+41)*H*.5} q4 ${H*.2} 0 ${H*.4}" stroke="#cfe3ff" stroke-width="2" opacity=".25" fill="none"/>`}
  b+=`<rect x="${W*.5-3}" y="0" width="6" height="${H}" fill="#121a2a"/><rect x="0" y="${H*.5-3}" width="${W}" height="6" fill="#121a2a"/>`;break}
 case 'cini':{d=g('a',[[0,'#0b2a5a'],[1,'#0a1c3e']]);b=`<rect width="${W}" height="${H}" fill="url(#a)"/>`;
  const S=72,cols=Math.ceil(W/S)+1,rows=Math.ceil(H/S)+1,tot=cols*rows,on=Math.round(p*tot);let k=0;
  for(let r=0;r<rows;r++)for(let c=0;c<cols;c++){const x=c*S,y=r*S,lit=k++<on;const st=[];for(let j=0;j<16;j++){const a=j*Math.PI/8,rr=j%2?S*.18:S*.42;st.push((x+Math.cos(a)*rr).toFixed(1)+','+(y+Math.sin(a)*rr).toFixed(1))}
   b+=`<polygon points="${st.join(' ')}" fill="${lit?'#1f6fb5':'none'}" stroke="${lit?'#ffd978':'#2a4a7a'}" stroke-width="1.4" opacity="${lit?.85:.6}"/><circle cx="${x}" cy="${y}" r="${S*.08}" fill="${lit?'#ffd978':'#2a4a7a'}"/>`}break}
 case 'ucanfener':{d=g('a',[[0,'#0e0a2e'],[.6,'#2a1a4a'],[1,'#4a2a50']])+rg('lg',[[0,'#ffb347',.6],[1,'#ffb347',0]]);b=`<rect width="${W}" height="${H}" fill="url(#a)"/>`+stars(50,H*.6,.6);
  b+=`<path d="M0 ${H*.86} Q${W*.5} ${H*.82} ${W} ${H*.86} V${H} H0Z" fill="#120c24"/>`;
  for(let i=0;i<Math.round(n/2);i++){const x=R(i+2)*W,y=H*(.1+R(i+3)*.7),s=.6+(1-y/H)*.2+R(i)*.5;b+=`<circle cx="${x}" cy="${y}" r="${18*s}" fill="url(#lg)"/><path d="M${x-6*s} ${y-9*s} H${x+6*s} L${x+8*s} ${y+8*s} H${x-8*s}Z" fill="#ffb347"/><rect x="${x-3*s}" y="${y+5*s}" width="${6*s}" height="${3*s}" fill="#fff2c4"/>`}break}
 case 'selale':{d=g('a',[[0,'#2f5a4a'],[1,'#173a30']])+g('wf',[[0,'#dff4ff'],[1,'#8fd0f0']]);b=`<rect width="${W}" height="${H}" fill="url(#a)"/>`;
  b+=`<path d="M0 ${H*.3} L${W*.38} ${H*.28} L${W*.38} ${H*.8} L0 ${H*.82}Z" fill="#3e4a40"/><path d="M${W} ${H*.26} L${W*.62} ${H*.28} L${W*.62} ${H*.8} L${W} ${H*.82}Z" fill="#3e4a40"/>`;
  b+=`<rect x="${W*.38}" y="${H*.28}" width="${W*.24}" height="${H*.54}" fill="url(#wf)" opacity="${.35+p*.6}"/>`;
  for(let i=0;i<18;i++)b+=`<line x1="${W*(.4+i*.012)}" y1="${H*.3}" x2="${W*(.4+i*.012)}" y2="${H*.8}" stroke="#fff" stroke-width="1" opacity="${.15+R(i)*.3}"/>`;
  b+=`<ellipse cx="${W*.5}" cy="${H*.84}" rx="${W*.5}" ry="${H*.06}" fill="#4a9ac0"/>`;
  for(let i=0;i<n;i++)b+=`<circle cx="${W*(.36+R(i)*.28)}" cy="${H*(.8+R(i+1)*.05)}" r="${2+R(i+2)*4}" fill="#fff" opacity=".6"/>`;
  for(let i=0;i<20;i++)b+=`<circle cx="${R(i+60)*W*.36}" cy="${H*(.25+R(i+61)*.1)}" r="${10+R(i)*12}" fill="#2f7a4a"/>`;break}
 case 'ayevre':{d=g('a',[[0,'#060b24'],[1,'#141e4a']]);b=`<rect width="${W}" height="${H}" fill="url(#a)"/>`+stars(80,H,.6);
  const k=8,on=Math.round(p*k);for(let i=0;i<k;i++){const ang=Math.PI*(1.05+i*.9/(k-1)),x=W*.5+Math.cos(ang)*W*.42,y=H*.6+Math.sin(ang)*H*.3,r=W*.05,ph=i/(k-1);
   b+=`<circle cx="${x}" cy="${y}" r="${r}" fill="${i<on?'#fff1c9':'#2a345e'}"/>`+(i<on&&ph<.99?`<circle cx="${x+r*2*ph-r*1.0}" cy="${y}" r="${r}" fill="#0a1230" opacity="${1-ph}"/>`:'')}
  b+=`<path d="M0 ${H*.9} Q${W*.5} ${H*.86} ${W} ${H*.9} V${H} H0Z" fill="#070b20"/>`;break}
 case 'gunbatimi':{const sy=H*(.5+p*.16);d=g('a',[[0,'#2b1a4a'],[.45,'#c2456a'],[.7,'#ff8a4a'],[1,'#ffc26a']])+g('sea',[[0,'#6a2f5a'],[1,'#1a1030']]);b=`<rect width="${W}" height="${H}" fill="url(#a)"/><circle cx="${W*.5}" cy="${sy}" r="${W*.13}" fill="#ffe2a0"/><rect y="${H*.66}" width="${W}" height="${H*.34}" fill="url(#sea)"/>`;
  for(let i=0;i<16;i++)b+=`<rect x="${W*.5-(18+i*5)}" y="${H*(.675+i*.018)}" width="${36+i*10}" height="2.4" fill="#ffd28a" opacity="${.7-i*.04}"/>`;
  for(let i=0;i<Math.round(n/7);i++)b+=`<path d="M${W*(.1+R(i)*.8)} ${H*(.2+R(i+1)*.3)} q5 -4 10 0 q5 -4 10 0" stroke="#2a1430" stroke-width="1.8" fill="none"/>`;
  b+=`<path d="M${W*.12} ${H*.74} l40 0 l-6 8 h-28Z M${W*.12+20} ${H*.74} v-30 l18 26Z" fill="#1a0f22"/>`;break}
 default:return base(kind,W,H,p,n)}
 return `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg"><defs>${d}</defs>${b}</svg>`;
};})();

 const zName=id=>{const L=lang();if(id==='tesbihat')return t().tesbihat;const c=custom().find(x=>x.id===id);if(c)return c.name;const z=Z[id];if(!z)return id;if(z.sh)return z.sh[L]||z.sh.x;return L==='ar'?z.ar:L==='tr'?z.rd.tr:z.rd.x};
 const zRead=id=>{const z=Z[id];return lang()==='tr'?z.rd.tr:z.rd.x}; // the whole reading, also where the name is shortened
 const zMean=id=>{const z=Z[id];if(!z||lang()==='ar')return'';return z.mn[lang()]||z.mn.en};
 // ---- State ----
 function meta(){const st=app();const m=st.tesbihMeta=st.tesbihMeta&&typeof st.tesbihMeta==='object'?st.tesbihMeta:{};
  if(!PRESETS.includes(m.z)&&!custom(m).some(c=>c.id===m.z))m.z='tesbihat';
  if(!Number.isFinite(m.n))m.n=0;if(!Number.isFinite(m.step))m.step=0;if(!Number.isFinite(m.round))m.round=1;
  if(!Array.isArray(m.owned))m.owned=['wood'];if(!m.owned.includes('wood'))m.owned.unshift('wood');
  if(!SKINS.some(s=>s.id===m.skin))m.skin='wood';if(typeof m.vib!=='boolean')m.vib=true;if(m.view==='line')m.view='col';if(!['col','row','ring'].includes(m.view))m.view='col';
  if(!Array.isArray(m.bgs))m.bgs=[];if(typeof m.flag!=='string'||(m.flag&&!FLAGS[m.flag]))m.flag='';if(!BGS.some(b=>b.id===m.bg))m.bg='plain';
  if(!m.day||m.day.date!==today())m.day={date:today(),n:0};return m}
 function custom(m){const x=(m||app().tesbihMeta||{}).custom;return Array.isArray(x)?x:[]}
 let saveT=0;const save=(now)=>{clearTimeout(saveT);const f=()=>{try{saveState()}catch(_){}};if(now)f();else saveT=setTimeout(f,700)};
 // The current step: its dhikr id and target.
 function cur(){const m=meta();if(m.z==='tesbihat'){const s=SEQ[Math.min(m.step,LAST)];return{id:s,target:Z[s].t}}
  const c=custom().find(x=>x.id===m.z);if(c)return{id:c.id,target:Math.max(1,Number(c.target)||33)};return{id:m.z,target:Z[m.z].t}}
 // ---- Looks: owned, earned, bought ----
 // In every shop window from cheap to dear: free ones first, then by price, what is only earned at the end.
 const byPrice=l=>l.map((x,i)=>[x.earn?1e6:x.p,i,x]).sort((a,b)=>a[0]-b[0]||a[1]-b[1]).map(x=>x[2]);
 const skin=id=>SKINS.find(s=>s.id===id)||SKINS[0];
 function earnNow(s){const st=app();if(!s.earn)return 0;
  if(s.earn.k==='level'){try{return window.DEEN_LEVEL?DEEN_LEVEL.level().n:1}catch(_){return 1}}
  if(s.earn.k==='event'){try{const v=window.DEEN_COMPANIONS_SEASON?.();return v&&v.id===(s.id==='ramazan'?'ramadan':'eid')?1:0}catch(_){return 0}}
  if(s.earn.k==='lessons')return Array.isArray(st.history)?st.history.filter(window.deenLessonPassed).length:0;
  return Math.max(Number(st.streak)||0,Number(st.bestStreak)||0,Number(st.longestStreak)||0,Number(st.streakMeta&&st.streakMeta.longestStreak)||0,Number(st.streakMeta&&st.streakMeta.best)||0)}
 function owned(id){const m=meta(),s=skin(id);if(m.owned.includes(id))return true;if(s.earn&&earnNow(s)>=s.earn.n){m.owned.push(id);save();return true}return false}
 function buy(id){const s=skin(id),L=t(),st=app();if(!s||s.earn||owned(id))return{error:L.owned};
  if((Number(st.currency)||0)<s.p)return{error:L.need};
  st.currency=Math.max(0,(Number(st.currency)||0)-s.p);const m=meta();m.owned.push(id);m.skin=id;
  try{const mm=st.marketMeta;if(mm&&Array.isArray(mm.history)){mm.history.push({at:Date.now(),tesbih:id,price:s.p});mm.history=mm.history.slice(-60)}}catch(_){}
  save(true);try{updateUI()}catch(_){}refresh();return{ok:true,msg:L.bought}}
 const EVW={tr:{ramazan:'Ramazan ayında açılır',bayram:'Bayramda açılır'},en:{ramazan:'Opens in Ramadan',bayram:'Opens at Eid'},de:{ramazan:'Öffnet sich im Ramadan',bayram:'Öffnet sich zum Eid-Fest'},fr:{ramazan:'S’ouvre pendant le Ramadan',bayram:'S’ouvre à l’Aïd'},ar:{ramazan:'تُفتح في رمضان',bayram:'تُفتح في العيد'}};
 function earnLabel(s){const L=t();return !s.earn?'':s.earn.k==='level'?L.earnLv(s.earn.n):s.earn.k==='lessons'?L.earnLs(s.earn.n):s.earn.k==='event'?((EVW[lang()]||EVW.tr)[s.id]||L.earnEv):L.earnSt(s.earn.n)}
 function use(id){if(!owned(id))return false;meta().skin=id;sprite(id);save(true);refresh();return true}
// Country flags for the imame (free). Simplified 30x30 drawings, clipped to a circle.
const STAR=(cx,cy,r,f)=>{let p='';for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,q=i%2?r*.4:r;p+=(i?'L':'M')+(cx+q*Math.cos(a)).toFixed(2)+' '+(cy+q*Math.sin(a)).toFixed(2)}return '<path d="'+p+'Z" fill="'+f+'"/>'};
const CRES=(cx,cy,r,f,bg,dx)=>'<circle cx="'+cx+'" cy="'+cy+'" r="'+r+'" fill="'+f+'"/><circle cx="'+(cx+dx)+'" cy="'+cy+'" r="'+(r*.8)+'" fill="'+bg+'"/>';
const FLAGS={
 tr:'<rect width="30" height="30" fill="#e30a17"/>'+CRES(12,15,6.5,'#fff','#e30a17',1.7)+STAR(19.6,15,3,'#fff'),
 az:'<rect width="30" height="10" fill="#00b5e2"/><rect y="10" width="30" height="10" fill="#ef3340"/><rect y="20" width="30" height="10" fill="#509e2f"/>'+CRES(14,15,3.6,'#fff','#ef3340',1)+STAR(18.2,15,1.6,'#fff'),
 ba:'<rect width="30" height="30" fill="#002395"/><path d="M8 0H25V30Z" fill="#fecb00"/>'+[0,1,2,3,4,5,6].map(i=>STAR(6+i*2.9,-1+i*4.6,1.3,'#fff')).join(''),
 pk:'<rect width="30" height="30" fill="#01411c"/><rect width="8" height="30" fill="#fff"/>'+CRES(19.5,15,6,'#fff','#01411c',2)+STAR(22,11.5,2.2,'#fff'),
 id:'<rect width="30" height="15" fill="#ce1126"/><rect y="15" width="30" height="15" fill="#fff"/>',
 my:Array.from({length:14},(_,i)=>'<rect y="'+(i*30/14).toFixed(2)+'" width="30" height="2.2" fill="'+(i%2?'#fff':'#cc0001')+'"/>').join('')+'<rect width="16" height="17" fill="#010066"/>'+CRES(7,8.5,4.4,'#fc0','#010066',1.4)+STAR(12,8.5,2.4,'#fc0'),
 kz:'<rect width="30" height="30" fill="#00afca"/><circle cx="15" cy="13" r="4.2" fill="#fec50c"/>'+Array.from({length:16},(_,i)=>{const a=i*Math.PI/8;return '<line x1="'+(15+5.2*Math.cos(a)).toFixed(2)+'" y1="'+(13+5.2*Math.sin(a)).toFixed(2)+'" x2="'+(15+7*Math.cos(a)).toFixed(2)+'" y2="'+(13+7*Math.sin(a)).toFixed(2)+'" stroke="#fec50c" stroke-width="1.1"/>'}).join('')+'<path d="M7 22Q15 18 23 22Q15 20.5 7 22Z" fill="#fec50c"/><rect x="2" width="2.2" height="30" fill="#fec50c" opacity=".85"/>',
 uz:'<rect width="30" height="10" fill="#0099b5"/><rect y="10" width="30" height="10" fill="#fff"/><rect y="20" width="30" height="10" fill="#1eb53a"/><rect y="9.4" width="30" height="1.2" fill="#ce1126"/><rect y="19.4" width="30" height="1.2" fill="#ce1126"/>'+CRES(7,5,3,'#fff','#0099b5',1)+[0,1,2].map(i=>STAR(11+i*2.4,3,.8,'#fff')+STAR(11+i*2.4,6.4,.8,'#fff')).join(''),
 eg:'<rect width="30" height="10" fill="#ce1126"/><rect y="10" width="30" height="10" fill="#fff"/><rect y="20" width="30" height="10" fill="#000"/><path d="M15 11.2L17.6 13.2V17.4L15 18.8L12.4 17.4V13.2Z" fill="#c09300"/><circle cx="15" cy="12" r="1.1" fill="#c09300"/>',
 ma:'<rect width="30" height="30" fill="#c1272d"/>'+(()=>{let p='';for(let i=0;i<5;i++){const a=-Math.PI/2+i*4*Math.PI/5;p+=(i?'L':'M')+(15+7*Math.cos(a)).toFixed(2)+' '+(15+7*Math.sin(a)).toFixed(2)}return '<path d="'+p+'Z" fill="none" stroke="#006233" stroke-width="1.4" stroke-linejoin="round"/>'})(),
 dz:'<rect width="15" height="30" fill="#006233"/><rect x="15" width="15" height="30" fill="#fff"/>'+CRES(15,15,6.4,'#d21034','#fff',1.8)+STAR(18.4,15,2.6,'#d21034'),
 tn:'<rect width="30" height="30" fill="#e70013"/><circle cx="15" cy="15" r="7.4" fill="#fff"/>'+CRES(14,15,5,'#e70013','#fff',1.4)+STAR(16.6,15,2.6,'#e70013'),
 ps:'<rect width="30" height="10" fill="#000"/><rect y="10" width="30" height="10" fill="#fff"/><rect y="20" width="30" height="10" fill="#007a3d"/><path d="M0 0L13 15L0 30Z" fill="#ce1126"/>',
 bd:'<rect width="30" height="30" fill="#006a4e"/><circle cx="13.5" cy="15" r="7.2" fill="#f42a41"/>'
};
const FLAG_IDS=['tr','az','ba','pk','id','my','kz','uz','eg','ma','dz','tn','ps','bd'];
const FLAGN={
 tr:{tr:'Türkiye',en:'Türkiye',de:'Türkei',fr:'Turquie',ar:'تركيا'},
 az:{tr:'Azerbaycan',en:'Azerbaijan',de:'Aserbaidschan',fr:'Azerbaïdjan',ar:'أذربيجان'},
 ba:{tr:'Bosna-Hersek',en:'Bosnia and Herzegovina',de:'Bosnien und Herzegowina',fr:'Bosnie-Herzégovine',ar:'البوسنة والهرسك'},
 pk:{tr:'Pakistan',en:'Pakistan',de:'Pakistan',fr:'Pakistan',ar:'باكستان'},
 id:{tr:'Endonezya',en:'Indonesia',de:'Indonesien',fr:'Indonésie',ar:'إندونيسيا'},
 my:{tr:'Malezya',en:'Malaysia',de:'Malaysia',fr:'Malaisie',ar:'ماليزيا'},
 kz:{tr:'Kazakistan',en:'Kazakhstan',de:'Kasachstan',fr:'Kazakhstan',ar:'كازاخستان'},
 uz:{tr:'Özbekistan',en:'Uzbekistan',de:'Usbekistan',fr:'Ouzbékistan',ar:'أوزبكستان'},
 eg:{tr:'Mısır',en:'Egypt',de:'Ägypten',fr:'Égypte',ar:'مصر'},
 ma:{tr:'Fas',en:'Morocco',de:'Marokko',fr:'Maroc',ar:'المغرب'},
 dz:{tr:'Cezayir',en:'Algeria',de:'Algerien',fr:'Algérie',ar:'الجزائر'},
 tn:{tr:'Tunus',en:'Tunisia',de:'Tunesien',fr:'Tunisie',ar:'تونس'},
 ps:{tr:'Filistin',en:'Palestine',de:'Palästina',fr:'Palestine',ar:'فلسطين'},
 bd:{tr:'Bangladeş',en:'Bangladesh',de:'Bangladesch',fr:'Bangladesh',ar:'بنغلاديش'}
};
const flagName=id=>{const n=FLAGN[id];return n?(n[lang()]||n.en):''};
let _flagUid=0;
const flagSvg=id=>{if(!FLAGS[id])return '';const u='tfc'+(++_flagUid);return '<svg class="tes-flag" viewBox="0 0 30 30" aria-hidden="true"><defs><clipPath id="'+u+'"><circle cx="15" cy="15" r="15"/></clipPath></defs><g clip-path="url(#'+u+')">'+FLAGS[id]+'</g></svg>'};
const _flagImgs={};
const flagImg=id=>{if(!FLAGS[id])return null;if(_flagImgs[id])return _flagImgs[id].ok?_flagImgs[id].c:null;
 const c=document.createElement('canvas');c.width=c.height=96;const rec={c,ok:false};_flagImgs[id]=rec;
 const im=new Image();im.onload=()=>{try{c.getContext('2d').drawImage(im,0,0,96,96);rec.ok=true}catch(_){}};
 im.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="96" height="96" viewBox="0 0 30 30">'+FLAGS[id]+'</svg>');return null};
function useFlag(id){id=String(id||'');if(id&&!FLAGS[id])return false;const m=meta();m.flag=id;if(id)flagImg(id);save(true);refresh();return true}
const bgOf=id=>BGS.find(b=>b.id===id)||BGS[0];
const bgOwned=id=>bgOf(id).free||meta().bgs.includes(id);
function buyBg(id){const b=bgOf(id),L=t(),st=app();if(!b||bgOwned(id))return{error:L.owned};
 if((Number(st.currency)||0)<b.p)return{error:L.need};
 st.currency=Math.max(0,(Number(st.currency)||0)-b.p);const m=meta();m.bgs.push(id);m.bg=id;const said={tr:'Arka plan senin!',en:'The background is yours!',de:'Der Hintergrund gehört dir!',fr:'Le fond est à toi !',ar:'الخلفية لك!'}[lang()]||L.bought;
 try{const mm=st.marketMeta;if(mm&&Array.isArray(mm.history)){mm.history.push({at:Date.now(),tesbihBg:id,price:b.p});mm.history=mm.history.slice(-60)}}catch(_){}
 save(true);try{updateUI()}catch(_){}refresh();return{ok:true,msg:said}}
function useBg(id){if(!bgOwned(id))return false;meta().bg=id;save(true);bgKey='';refresh();return true}
// Scene SVG with ids made unique, so several scenes can live in one page (thumbnails, Market).
let bgUid=0;
function sceneSvg(id,W,H,p,fit){if(id==='plain')return '';const pre='s'+(bgUid++)+'_';
 let x=SCENE(id,W,H,Math.max(0,Math.min(1,p)),Math.round(Math.max(0,Math.min(1,p))*100));
 x=x.replace(/id="([^"]+)"/g,'id="'+pre+'$1"').replace(/url\(#([^)]+)\)/g,'url(#'+pre+'$1)');
 if(fit)x=x.replace('width="'+W+'" height="'+H+'"','width="100%" height="100%" preserveAspectRatio="xMidYMid slice"');
 return x}
function bgArt(id){return '<span class="tes-bgart" data-bg="'+id+'">'+sceneSvg(id,390,760,.65,true)+'</span>'}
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
 const RM=window.matchMedia?matchMedia('(prefers-reduced-motion: reduce)'):null;const reduced=()=>document.documentElement.classList.contains('v5-reduce')||!!(RM&&RM.matches);
 let SHD=null;function shadowSprite(){if(SHD)return SHD;const c=document.createElement('canvas');c.width=128;c.height=64;const q=c.getContext('2d');
  const gr=q.createRadialGradient(64,32,0,64,32,60);gr.addColorStop(0,'rgba(0,0,0,.35)');gr.addColorStop(1,'rgba(0,0,0,0)');q.fillStyle=gr;q.beginPath();q.ellipse(64,32,62,30,0,0,7);q.fill();return SHD=c}
 function drawBead(g,sk,x,y,r,rot){const o=sprite(sk.id);
  g.drawImage(shadowSprite(),x+r*.15-r*1.05,y+r*.85-r*.5,r*2.1,r);
  if(o.tex){g.save();g.translate(x,y);g.rotate(rot||0);g.drawImage(o.tex,-r,-r,r*2,r*2);g.restore()}else{g.fillStyle=sk.c[1];g.beginPath();g.arc(x,y,r,0,7);g.fill()}
  if(o.light)g.drawImage(o.light,x-r,y-r,r*2,r*2)}
 function glowAt(g,x,y,R,a){if(a<=0)return;const gr=g.createRadialGradient(x,y,0,x,y,R);gr.addColorStop(0,`rgba(255,217,120,${.55*a})`);gr.addColorStop(1,'rgba(255,217,120,0)');g.fillStyle=gr;g.beginPath();g.arc(x,y,R,0,7);g.fill()}
 function imame(g,sk,x,y,r,ang,t){g.save();g.translate(x,y);g.rotate(ang);drawBead(g,sk,0,0,r*.82,0);
  {const fi=meta().flag&&flagImg(meta().flag);if(fi){const fr=r*.62;g.save();g.beginPath();g.arc(0,0,fr,0,7);g.clip();g.drawImage(fi,-fr,-fr,fr*2,fr*2);
   const sh=g.createRadialGradient(-fr*.35,-fr*.4,0,0,0,fr);sh.addColorStop(0,'rgba(255,255,255,.45)');sh.addColorStop(.45,'rgba(255,255,255,0)');sh.addColorStop(1,'rgba(0,0,0,.3)');g.fillStyle=sh;g.fillRect(-fr,-fr,fr*2,fr*2);g.restore();
   g.strokeStyle='#e6b84a';g.lineWidth=Math.max(1.2,r*.09);g.beginPath();g.arc(0,0,fr,0,7);g.stroke()}}drawBead(g,sk,0,r*1.25,r*.66,0);
  g.strokeStyle=sk.tas;g.lineWidth=Math.max(1.5,r*.08);g.lineCap='round';
  for(let i=-6;i<=6;i++){const lag=ang*(.4+.08*Math.abs(i))+Math.sin(t*1.7+i)*.02;g.beginPath();g.moveTo(0,r*1.9);g.quadraticCurveTo(i*r*.045+lag*r,r*3.1,i*r*.11+lag*r*2.2,r*4.6);g.stroke()}
  g.fillStyle=sk.tas;g.beginPath();g.ellipse(0,r*1.9,r*.5,r*.32,0,0,7);g.fill();g.restore()}
 // ---- Views drawn on a canvas. onHit(strength) fires as a bead reaches its place (haptics follow it). ----
 // Full strand: the whole tesbih runs through the screen (top to bottom, or left to right). An arrow marks the
// middle bead; a pull or a tap moves the strand one bead on, and the tick comes as the next bead reaches the arrow.
function StrandView(cv,onHit,axis){let g=cv.getContext('2d');const V=axis==='v';let W,H,R,GAP,CX,CY,t=0,fl=0,o=0,v=0,T=0,last=0,drag=null,mv=null,pl=0;
 function size(){W=cv.width;H=cv.height;CX=W/2;CY=V?H*.5:H*.4;R=V?Math.min(W*.06,H*.03):Math.min(W*.058,H*.046);GAP=2*R*1.22}
 size();
 const arrowTail=()=>V?{x:CX+R*1.3+6+R*1.9,y:CY}:{x:CX,y:CY+R*1.3+6+R*1.9};
 // The arrow has a blurred shadow; drawn once per size and then copied, since canvas blur is slow on iPhone.
 let arC=null,arK='';
 function arrow(){const k=W+'x'+H;if(arK!==k||!arC){arK=k;arC=document.createElement('canvas');arC.width=W;arC.height=H;const keep=g;g=arC.getContext('2d');arrowDraw();g=keep}g.drawImage(arC,0,0)}
 function arrowDraw(){const d=Math.max(1,R*.06);g.save();g.fillStyle='#ffd978';g.strokeStyle='#7a4f10';g.lineWidth=d*1.4;g.lineJoin='round';
  const L=R*1.9,h=R*.62,w=R*.2;g.beginPath();
  if(V){const x0=CX+R*1.3+6;g.moveTo(x0,CY);g.lineTo(x0+h*1.2,CY-h);g.lineTo(x0+h*1.2,CY-w);g.lineTo(x0+L,CY-w);g.lineTo(x0+L,CY+w);g.lineTo(x0+h*1.2,CY+w);g.lineTo(x0+h*1.2,CY+h)}
  else{const y0=CY+R*1.3+6;g.moveTo(CX,y0);g.lineTo(CX-h,y0+h*1.2);g.lineTo(CX-w,y0+h*1.2);g.lineTo(CX-w,y0+L);g.lineTo(CX+w,y0+L);g.lineTo(CX+w,y0+h*1.2);g.lineTo(CX+h,y0+h*1.2)}
  g.closePath();g.shadowColor='rgba(0,0,0,.45)';g.shadowBlur=R*.3;g.fill();g.shadowBlur=0;g.stroke();g.restore()}
 return{size,
  anchor(){const a=arrowTail(),d=Math.min(2,window.devicePixelRatio||1);return{x:a.x/d,y:a.y/d,axis}},
  pull(){T+=1},
  // Counting is by tap only; pulling the strand with a finger is turned off.
  canDrag:()=>false,
  dragStart(x,y){mv=null;drag={p0:V?y:x,o0:o,moved:false,lp:V?y:x,lt:performance.now(),vel:0};v=0},
  dragMove(x,y){if(!drag)return;const p=V?y:x,now=performance.now(),dt=Math.max(1,now-drag.lt);drag.vel=.7*drag.vel+.3*((p-drag.lp)/GAP)/(dt/1000);drag.lp=p;drag.lt=now;
   if(Math.abs(p-drag.p0)>8)drag.moved=true;o=Math.max(T-.35,drag.o0+(p-drag.p0)/GAP)},
  dragEnd(){if(!drag)return 0;const d=drag;drag=null;if(!d.moved){o=d.o0;return 'tap'}
   const to=Math.max(T,Math.min(T+12,Math.round(o+Math.max(0,Math.min(4,d.vel*.12)))));const n=to-T;T=to;v=d.vel*.2;return n},
  dragging:()=>!!drag,
  reset(){},celebrate(){fl=1},
  step(dt,draw){t+=dt;fl=Math.max(0,fl-dt);const rm=reduced();
   // One bead at a time: each pull moves exactly one bead; a backlog of fast taps only shortens each step.
   pl=Math.max(0,pl-dt*2.2);
   if(!drag){if(rm){if(o!==T)pl=1;o=T;mv=null}
    else{if(!mv&&o<T-1e-4){const b=Math.min(T,Math.floor(o+1e-4)+1);mv={a:o,b,p:0}}
     if(mv){const back=T-mv.b,dur=Math.max(.075,.2/(1+back*.6));mv.p=Math.min(1,mv.p+dt/dur);const e=1-Math.pow(1-mv.p,3);o=mv.a+(mv.b-mv.a)*e;
      if(mv.p>=1){o=mv.b;mv=null;pl=1}}
     else if(o>T)o=T}}
   const c=Math.floor(o+.5);if(c!==last){if(c>last)onHit(.6);last=c}
   if(draw===false)return;
   const sk=skin(meta().skin),k=Math.floor(o),f=o-k,M=Math.ceil((V?H:W)/GAP/2)+2,idle=rm?0:Math.sin(t*1.1)*R*.05;
   g.clearRect(0,0,W,H);glowAt(g,CX,CY,R*4,fl);
   // Warm light behind the counting bead; it brightens each time a bead lands there.
   {const rr=R*(3+pl*.6),pu=rm?0:Math.sin(t*2.2)*.06;const gr=g.createRadialGradient(CX,CY,R*.3,CX,CY,rr);gr.addColorStop(0,'rgba(255,224,130,'+(.85+.15*pl)+')');gr.addColorStop(.35,'rgba(255,196,80,'+(.45+pu+.25*pl)+')');gr.addColorStop(1,'rgba(255,180,60,0)');g.fillStyle=gr;g.beginPath();g.arc(CX,CY,rr,0,7);g.fill()}
   g.strokeStyle=sk.cord;g.globalAlpha=.7;g.lineWidth=Math.max(1.5,R*.07);g.beginPath();
   if(V){g.moveTo(CX+idle,0);g.lineTo(CX+idle,H)}else{g.moveTo(0,CY+idle);g.lineTo(W,CY+idle)}g.stroke();g.globalAlpha=1;
   const list=[];for(let i=-M;i<=M;i++){const u=i+f,dd=Math.abs(u),sc=1+.12*Math.max(0,1-dd);list.push({u,sc,id:i-k})}
   list.sort((p,q)=>p.sc-q.sc);
   for(const b of list){const pos=b.u*GAP,r=R*b.sc,wob=Math.sin(b.id*.9)*R*.04+idle;drawBead(g,sk,V?CX+wob:CX+pos,V?CY+pos:CY+wob,r,b.id*1.7+o*.6)}
   // soft fade at both ends so the strand runs on beyond the screen
   // The soft fade at both ends is a CSS mask on the canvas (tesbih.css), not a full-canvas pass per frame.
   g.strokeStyle='rgba(255,217,120,.6)';g.lineWidth=Math.max(1.5,R*.07);g.beginPath();g.arc(CX,CY,R*1.3,0,7);g.stroke();
   arrow()}}}
// Ring: the bead under the thumb moves first and the pull reaches the others a moment later.
 function RingView(cv,onHit){const g=cv.getContext('2d'),N=17,G=.34;let W,H,CX,CY,RX,RY,R,t=0,T=0,fl=0;const pend={a:0,v:0};let q=0,qt=0;
  const O=[...Array(N)].map((_,i)=>({o:0,v:0,rot:i*1.3}));
  function size(){W=cv.width;H=cv.height;CX=W/2;CY=H*.44;RY=Math.min(H*.36,W*.52);RX=RY*.74;R=RX*.14}size();
  const stepRot=()=>(Math.PI*2-2*G)/(N-1)*((RX+RY)/2)/R;
  return{size,pull(){if(reduced()){T+=1;onHit(.6);return}q+=1},canDrag:()=>false,dragging:()=>false,reset(){},celebrate(){fl=1;pend.v+=1.5},
   step(dt,draw){t+=dt;fl=Math.max(0,fl-dt);const rm=reduced(),sr=stepRot();
    qt-=dt;if(q>0&&qt<=0){q-=1;T+=1;pend.v+=1.1;qt=Math.max(.08,.2/(1+q*.6));setTimeout(()=>onHit(.6),110)}
    for(let i=0;i<N;i++){const b=O[i];if(rm){b.o=T;b.v=0;continue}const u=((i+b.o)%N+N)%N/N,d=Math.abs(u-.5)*2,k=360-d*250,c=26-d*12;b.v+=(-k*(b.o-T)-c*b.v)*dt;const dO=b.v*dt;b.o+=dO;b.rot+=dO*sr}
    pend.v+=(-26*pend.a-2.4*pend.v)*dt;pend.a=Math.max(-2,Math.min(2,pend.a+pend.v*dt));if(rm)pend.a=0;
    if(draw===false)return;
    const idle=rm?0:Math.sin(t*1.1)*.012,sk=skin(meta().skin);
    g.clearRect(0,0,W,H);glowAt(g,CX,CY,W*.62,fl);
    g.strokeStyle=sk.cord;g.globalAlpha=.55;g.lineWidth=Math.max(1.5,W*.005);g.beginPath();g.ellipse(CX,CY,RX,RY,idle,0,7);g.stroke();g.globalAlpha=1;
    for(let i=0;i<N;i++){const b=O[i],u=((i+b.o)%N+N)%N/N,a=Math.PI/2+G+u*(Math.PI*2-2*G)+idle;drawBead(g,sk,CX+RX*Math.cos(a),CY+RY*Math.sin(a),R,b.rot)}
    imame(g,sk,CX,CY+RY+R*.2,R,pend.a*.2+idle*3,t)}}}
 // ---- Screen ----
 let el=null,view=null,raf=0,lastT=0,wake=0;
 function counterHtml(){const m=meta(),c=cur(),L=t();
  const seg=m.z==='tesbihat'?SEQ.map((_,i)=>'<i class="'+(i<m.step?'on':i===m.step?'now':'')+'"></i>').join(''):'';
  return {n:m.n,target:c.target,seg,round:m.z==='tesbihat'?'':L.round(m.round)}}
 function zkHtml(){const c=cur(),z=Z[c.id],L=t(),lg=lang();
  if(!z)return '<div class="tes-zk"><div class="tes-ok big">'+esc(zName(c.id))+'</div></div>';
  return '<div class="tes-zk'+(z.sh?' long':'')+'"><div class="tes-ar" lang="ar" dir="rtl">'+z.ar+'</div>'+(lg==='ar'?'':'<div class="tes-ok">'+esc(zRead(c.id))+'</div><div class="tes-mn">'+esc(zMean(c.id))+'</div>')+'</div>'}
 function paint(){if(!el)return;const m=meta(),L=t(),c=counterHtml();
  setData('skin',m.skin);setData('view',m.view);
  setText('.tes-title',m.z==='tesbihat'?L.tesbihat:L.title);
  setHtml('.tes-zkw',zkHtml());
  setText('.tes-n',String(c.n));setText('.tes-t','/ '+c.target);
  setHtml('.tes-seg',c.seg);setText('.tes-round',c.round);
  setText('.tes-today',L.today(m.day.n));
  el.querySelector('.tes-vib').setAttribute('aria-pressed',String(m.vib));el.querySelector('.tes-vib').classList.toggle('off',!m.vib);
  setText('.tes-hint',L.tap);
  {const fc=el.querySelector('.tes-flagchip');if(fc){const on=!!m.flag&&m.view!=='ring';if(fc.hidden===on)fc.hidden=!on;setHtml('.tes-flagchip',on?flagSvg(m.flag)+'<span>'+esc(flagName(m.flag))+'</span>':'')}}
  const pr=progress();const on=el.querySelector('.tes-prog-on');if(on)on.style.strokeDashoffset=String(276.5*(1-pr));
  paintBg(pr)}
 // Rewriting unchanged markup costs a layout on every tap; only touch what changed.
 function setText(sel,v){const n=el.querySelector(sel);if(n&&n.textContent!==v)n.textContent=v}
 function setData(k,v){if(el&&el.dataset[k]!==v)el.dataset[k]=v}
 function setHtml(sel,h){const n=el.querySelector(sel);if(n&&n._h!==h){n._h=h;n.innerHTML=h}}
// Share of the current target done; the tesbihat counts its steps together (100).
function progress(){const m=meta(),c=cur();if(m.z==='tesbihat')return Math.min(1,(SEQ.slice(0,Math.min(m.step,LAST)).reduce((n,k)=>n+Z[k].t,0)+m.n)/SEQ.reduce((n,k)=>n+Z[k].t,0));return Math.min(1,m.n/Math.max(1,c.target))}
let bgKey='',bgT=0,bgLast=0;
// The scene is a large SVG; rebuilding it on every fast tap made the beads stutter on iPhone.
// It now follows the count once the taps pause, or about every 3 s while they go on.
function paintBg(pr,now){clearTimeout(bgT);if(!el)return;const t0=performance.now();
 if(!now&&bgKey&&meta().bg!=='plain'&&bgKey.split('|')[0]===meta().bg){const wait=t0-bgLast>3000?120:380;bgT=setTimeout(()=>paintBg(progress(),true),wait);return}
 bgLast=t0;paintBgNow(pr)}
function paintBgNow(pr){if(!el)return;const m=meta(),box=el.querySelector('.tes-bg');if(!box)return;
 if(el.dataset.bg!==m.bg)el.dataset.bg=m.bg;const lt=BG_LIGHT.has(m.bg);if(el.hasAttribute('data-light')!==lt)el.toggleAttribute('data-light',lt);
 if(m.bg==='plain'){if(box._h){box._h='';box.replaceChildren();if(box._url){URL.revokeObjectURL(box._url);box._url=''}}bgKey='plain';return}
 // Size comes from the last fit(); reading clientWidth here forced a layout on every tap.
 if(!el._w){el._w=el.clientWidth||390;el._h=el.clientHeight||760}const W=el._w,H=el._h,key=m.bg+'|'+Math.round(pr*100)+'|'+W+'x'+H;if(key===bgKey)return;bgKey=key;
 const h=sceneSvg(m.bg,W,H,pr,false);if(box._h===h)return;box._h=h;
 // An image, not live SVG nodes: the scene is rasterised once off the tap path and swapped in when decoded.
 let url='';try{url=URL.createObjectURL(new Blob([h],{type:'image/svg+xml'}))}catch(_){box.innerHTML=h;return}
 const im=new Image();im.alt='';im.decoding='async';im.className='tes-bgimg';im.width=W;im.height=H;
 const swap=()=>{if(!el||box._h!==h){URL.revokeObjectURL(url);return}const old=box._url;box.replaceChildren(im);box._url=url;if(old)setTimeout(()=>URL.revokeObjectURL(old),0)};
 im.src=url;(im.decode?im.decode():Promise.reject()).then(swap,()=>{im.onload=swap;if(im.complete)swap()})}
 const blocked=()=>!!(el&&el.querySelector('.tes-done:not([hidden])'));
 // A count: the view drops a bead (unless the finger already pulled it) and the light tick comes when it lands.
 function count(o){wake=performance.now();
  const m=meta(),c=cur(),L=t();if(blocked())return;
  m.n++;m.day.n++;if(view){if(!(o&&o.dragged))view.pull()}
  const nEl=el&&el.querySelector('.tes-n');if(nEl&&nEl.animate&&!reduced()){try{nEl.animate([{transform:'scale(1.14)'},{transform:'scale(1)'}],{duration:180,easing:'ease-out'})}catch(_){}}
  if(m.n>=c.target){
   if(m.z==='tesbihat'){hap(m.step>=LAST?'done':'round');m.n=c.target;paint();showDone();save(true);return}
   hap('round');m.n=0;m.round++;flash()}
  else if(!view)hap('tick');
  paint();save()}
 function flash(){if(view)view.celebrate();if(!el)return;const f=el.querySelector('.tes-flash');f.classList.remove('go');void f.offsetWidth;f.classList.add('go')}
 function showDone(){const m=meta(),L=t(),d=el.querySelector('.tes-done');const last=m.step>=LAST;
  d.querySelector('.tes-done-n').textContent=last?'100':String(cur().target);
  d.querySelector('h3').textContent=last?L.allDone:L.done(zName(SEQ[m.step]));
  d.querySelector('p').textContent=last?'':L.next(zName(SEQ[m.step+1]));
  d.querySelector('.tes-steps').innerHTML=SEQ.map((s,i)=>'<span class="'+(i<=m.step?'ok':i===m.step+1?'now':'')+'">'+(i<=m.step?'✓ ':'')+esc(zName(s))+'</span>').join('');
  d.querySelector('.tes-go').textContent=last?L.again:L.cont;d.hidden=false;flash();
  setTimeout(()=>{try{d.querySelector('.tes-go').focus({preventScroll:true})}catch(_){}},300)}
 function nextStep(){const m=meta(),d=el.querySelector('.tes-done');d.hidden=true;if(m.step>=LAST){m.step=0}else m.step++;m.n=0;paint();save(true)}
 function resetCount(){if(view)view.reset();const m=meta();m.n=0;if(m.z==='tesbihat')m.step=0;m.round=1;paint();save(true);hap('round');toast(t().reset)}
 function toast(msg){try{if(typeof window.toast==='function'){window.toast(msg);return}}catch(_){}}
 function open(){
  if(el){return}
  const L=t();meta();
  el=document.createElement('div');el.className='tes';el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');el.setAttribute('aria-label',L.title);if(lang()==='ar')el.dir='rtl';
  el.innerHTML='<div class="tes-bg" aria-hidden="true"></div><div class="tes-top"><button type="button" class="tes-ic tes-back" aria-label="'+esc(L.back)+'">‹</button><b class="tes-title"></b>'+
   '<span class="tes-acts"><button type="button" class="tes-ic tes-vib" aria-label="'+esc(L.vib)+'"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="8" y="3" width="8" height="18" rx="2" fill="none" stroke="currentColor" stroke-width="2"/><path d="M4 8v8M20 8v8" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg></button>'+
   '<button type="button" class="tes-ic tes-view" aria-label="'+esc(L.view)+'"><svg viewBox="0 0 24 24" aria-hidden="true"><ellipse cx="12" cy="11" rx="6.5" ry="8" fill="none" stroke="currentColor" stroke-width="2"/><path d="M12 19v3" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg></button>'+
   '<button type="button" class="tes-ic tes-skin" aria-label="'+esc(L.skins)+'"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="5" r="2.6" fill="currentColor"/><circle cx="18" cy="9.5" r="2.6" fill="currentColor"/><circle cx="16.5" cy="16.5" r="2.6" fill="currentColor"/><circle cx="7.5" cy="16.5" r="2.6" fill="currentColor"/><circle cx="6" cy="9.5" r="2.6" fill="currentColor"/></svg></button>'+
   '<button type="button" class="tes-ic tes-list" aria-label="'+esc(L.list)+'"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 7h14M5 12h14M5 17h9" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg></button></span></div>'+
   '<div class="tes-zkw"></div>'+
   '<div class="tes-pad" role="button" tabindex="0" aria-label="'+esc(L.tap)+'"><span class="tes-flash"></span><canvas class="tes-cv" aria-hidden="true"></canvas>'+
   '<div class="tes-cnt"><svg class="tes-prog" viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="44"/><circle class="tes-prog-on" cx="50" cy="50" r="44"/></svg><b class="tes-n"></b><span class="tes-t"></span><em class="tes-round"></em><span class="tes-flagchip" hidden></span></div></div>'+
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
  pad.addEventListener('pointerdown',e=>{wake=performance.now();held=false;clearTimeout(hold);sx=e.clientX;sy=e.clientY;try{pad.setPointerCapture(e.pointerId)}catch(_){}
   hold=setTimeout(()=>{held=true;if(view&&view.dragging())view.dragEnd();resetCount()},800);
   const p=at(e);if(view&&!blocked()&&view.canDrag(p[0],p[1]))view.dragStart(p[0],p[1])});
  pad.addEventListener('pointermove',e=>{wake=performance.now();if(Math.abs(e.clientX-sx)+Math.abs(e.clientY-sy)>14)clearTimeout(hold);if(view&&view.dragging()){const p=at(e);view.dragMove(p[0],p[1])}});
  // A drag that moved counts every bead it passed; a still touch counts one.
  const up=()=>{clearTimeout(hold);if(held){held=false;return}if(view&&view.dragging()){const r=view.dragEnd();if(r==='tap'){count();return}const n=Number(r)||0;for(let i=0;i<n;i++)count({dragged:true});return}count()};
  pad.addEventListener('pointerup',up);pad.addEventListener('pointercancel',()=>{clearTimeout(hold);if(view&&view.dragging())view.dragEnd()});
  pad.addEventListener('keydown',e=>{if(e.key===' '||e.key==='Enter'){e.preventDefault();count()}});
  el.querySelector('.tes-back').addEventListener('click',close);
  el.querySelector('.tes-go').addEventListener('click',nextStep);
  el.querySelector('.tes-vib').addEventListener('click',()=>{const m=meta();m.vib=!m.vib;paint();save(true);toast(t().vib+': '+(m.vib?t().on:t().off));if(m.vib)hap('tick')});
  el.querySelector('.tes-view').addEventListener('click',()=>{const m=meta();m.view=m.view==='col'?'row':m.view==='row'?'ring':'col';save(true);makeView();paint();toast(t().view+': '+t()[m.view]);try{DEEN_DS_HAPTIC.select()}catch(_){}});
  el.querySelector('.tes-list').addEventListener('click',openList);
  el.querySelector('.tes-skin').addEventListener('click',openSkins);
  const mineEl=el;document.addEventListener('keydown',function esc2(e){if(el!==mineEl){document.removeEventListener('keydown',esc2);return}if(e.key==='Escape'){if(sheet)closeSheet();else close()}});
 }
 function close(){if(!el)return;closeSheet();save(true);cancelAnimationFrame(raf);view=null;window.removeEventListener('resize',fit);try{el._unshift&&el._unshift()}catch(_){}const e=el;el=null;document.dispatchEvent(new CustomEvent('deen:tesbih-closed'));e.classList.remove('in');setTimeout(()=>e.remove(),reduced()?0:240);refreshEntries()}
 // The canvas follows the pad's size; the view runs only while the screen is open and visible.
 function fit(){if(!el||!view)return;const cv=el.querySelector('.tes-cv'),r=cv.getBoundingClientRect(),d=Math.min(2,window.devicePixelRatio||1);const w=Math.max(10,Math.round(r.width*d)),h=Math.max(10,Math.round(r.height*d));const ew=el.clientWidth,eh=el.clientHeight;if(ew&&(ew!==el._w||eh!==el._h)){el._w=ew;el._h=eh;bgKey='';paintBg(progress(),true)}
  if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h;view.size();place();paintBg(progress(),true)}}
 // The counter sits at the tail of the arrow (strand views) or in the middle of the ring.
function place(){const c=el&&el.querySelector('.tes-cnt');if(!c||!view)return;const a=view.anchor&&view.anchor();
 const L=a?(a.axis==='v'?a.x+10:a.x)+'px':'',Tp=a?(a.axis==='v'?a.y:a.y+8)+'px':'';if(c.style.left!==L)c.style.left=L;if(c.style.top!==Tp)c.style.top=Tp}
function makeView(){if(!el)return;const cv=el.querySelector('.tes-cv'),m=meta();const hit=s=>hap('tick');view=m.view==='ring'?RingView(cv,hit):StrandView(cv,hit,m.view==='row'?'h':'v');sprite(m.skin);fit();place();
  window.removeEventListener('resize',fit);window.addEventListener('resize',fit);cancelAnimationFrame(raf);lastT=wake=performance.now();
  let fitAt=0;const loop=now=>{if(!view||!el)return;/* nobody touches the beads: twenty frames a second are enough */if(now-wake>5000&&now-lastT<48){raf=requestAnimationFrame(loop);return}const dt=Math.min(.033,(now-lastT)/1000);lastT=now;if(!document.hidden){if(now-fitAt>700){fitAt=now;fit()}for(let k=0;k<3;k++)view.step(dt/3,k===2)}raf=requestAnimationFrame(loop)};raf=requestAnimationFrame(loop)}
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
  let b=row('tesbihat','تسبيحات',L.tesbihat,L.tesbihatD,100);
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
 function bgCard(b,L){const m=meta(),own=bgOwned(b.id),inUse=m.bg===b.id;
 return '<button type="button" class="tes-sk tes-bgc'+(inUse?' sel':'')+(own?'':' locked')+'" data-bgid="'+b.id+'" data-r="'+b.r+'">'+bgArt(b.id)+'<b>'+esc(bgName(b.id))+'</b>'+(b.free?'<small class="tes-rar" data-r="free">'+esc(L.free)+'</small>':'<small class="tes-rar" data-r="'+b.r+'">'+esc(L.rar[b.r])+'</small>')+
  (own?'<em>'+esc(inUse?L.inUse:L.use)+'</em>':'<em class="tes-price"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.5l7.5 6-7.5 13-7.5-13z" fill="#ffd978" stroke="#a8711c" stroke-width="1.2"/></svg>'+b.p+'</em>')+'</button>'}
function openSkins(tab){const L=t();tab=tab==='bg'||tab==='flag'?tab:'beads';
 const tabs='<div class="tes-tabs" role="tablist"><button type="button" role="tab" data-tab="beads" aria-selected="'+(tab==='beads')+'">'+esc(L.tabBeads)+'</button><button type="button" role="tab" data-tab="bg" aria-selected="'+(tab==='bg')+'">'+esc(L.tabBg)+'</button><button type="button" role="tab" data-tab="flag" aria-selected="'+(tab==='flag')+'">'+esc(L.tabFlag)+'</button></div>';
 const fm=meta().flag;
 const flagBody='<p class="tes-only">'+esc(L.flagOnly)+'</p><div class="tes-skins tes-flags"><button type="button" class="tes-sk tes-flc'+(fm?'':' sel')+'" data-flag=""><span class="tes-flag tes-flag-none" aria-hidden="true"></span><b>'+esc(L.noFlag)+'</b></button>'+
  FLAG_IDS.map(id=>'<button type="button" class="tes-sk tes-flc'+(fm===id?' sel':'')+'" data-flag="'+id+'" aria-pressed="'+(fm===id)+'">'+flagSvg(id)+'<b>'+esc(flagName(id))+'</b></button>').join('')+'</div>';
 const body=tab==='flag'?flagBody:tab==='bg'?'<p class="tes-only">'+esc(L.bgOnly)+'</p><div class="tes-skins tes-bgs">'+byPrice(BGS).map(x=>bgCard(x,L)).join('')+'</div>'
  :'<p class="tes-only">'+esc(L.only)+'</p><div class="tes-skins">'+byPrice(SKINS).map(x=>skinCard(x,L)).join('')+'</div>';
 const s=mkSheet(L.skins,tabs+body);
 s.addEventListener('click',e=>{const tb=e.target.closest('[data-tab]');if(tb){if(tb.dataset.tab!==tab)openSkins(tb.dataset.tab);return}
  const fl=e.target.closest('[data-flag]');if(fl){useFlag(fl.dataset.flag);openSkins('flag');try{DEEN_DS_HAPTIC.select()}catch(_){}return}
  const g=e.target.closest('[data-bgid]');if(g){const id=g.dataset.bgid;
   if(bgOwned(id)){useBg(id);openSkins('bg');try{DEEN_DS_HAPTIC.select()}catch(_){}return}
   const r=buyBg(id);toast(r.ok?r.msg:r.error);if(r.ok){hap('done');openSkins('bg')}return}
  const b=e.target.closest('[data-sk]');if(!b)return;const id=b.dataset.sk,x=skin(id);
  if(owned(id)){use(id);openSkins();try{DEEN_DS_HAPTIC.select()}catch(_){}return}
  if(x.earn){toast(earnLabel(x));return}
  const r=buy(id);toast(r.ok?r.msg:r.error);if(r.ok){hap('done');openSkins()}})}
// ---- Entry card: in the Qur'an hub ----
 function entryHtml(cls){const m=meta(),L=t(),c=cur();
  return '<button type="button" class="tes-entry '+cls+'" data-tes-open="1"><span class="tes-entry-art">'+art(m.skin)+'</span><span class="tes-entry-tx"><b>'+esc(L.entry)+'</b><small>'+esc(m.n?L.where(zName(c.id),m.n,c.target):L.entryD)+'</small></span><span class="tes-entry-go" aria-hidden="true">›</span></button>'}
 function refreshEntries(){
  try{const q=document.querySelector('#deenQuranPathView .deen-path-home');if(q){let e=q.querySelector('.tes-entry');const h=entryHtml('tes-entry-quran');if(!e){q.insertAdjacentHTML('beforeend',h)}else if(e.outerHTML!==h)e.outerHTML=h}}catch(_){}
  // Only in the Qur'an section; an older home-screen card is removed.
  try{document.querySelectorAll('.tes-entry-home').forEach(e=>e.remove())}catch(_){}}
 document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-tes-open]');if(!b)return;try{DEEN_DS_HAPTIC.tap()}catch(_){}open()});
 function install(){
  if(!document.body){setTimeout(install,50);return}
  refreshEntries();let q=0;
  new MutationObserver(()=>{if(q)return;q=requestAnimationFrame(()=>{q=0;if(!document.querySelector('.tes-entry-quran')&&document.querySelector('#deenQuranPathView .deen-path-home')||document.querySelector('.tes-entry-home'))refreshEntries()})}).observe(document.body,{childList:true,subtree:true});
  document.addEventListener('visibilitychange',()=>{if(document.hidden)save(true)});
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',install,{once:true});else install();
 window.DEEN_TESBIH=Object.freeze({version:'tesbih-3',owned,open,close,count:()=>count(),state:()=>{const m=meta(),c=cur();return{flag:m.flag,z:m.z,n:m.n,step:m.step,round:m.round,target:c.target,skin:m.skin,owned:m.owned.slice(),today:m.day.n,view:m.view,bg:m.bg,bgs:m.bgs.slice()}},
  earnText:id=>earnLabel(skin(id)),skins:()=>byPrice(SKINS).map(s=>({id:s.id,r:s.r,price:s.p,earn:s.earn?Object.assign({},s.earn):null,name:t().names[s.id],owned:owned(s.id),inUse:meta().skin===s.id})),buy,use,art,only:()=>t().only,presets:PRESETS.slice(),
  bgs:()=>byPrice(BGS).map(b=>({id:b.id,r:b.r,price:b.p,free:b.free,name:bgName(b.id),owned:bgOwned(b.id),inUse:meta().bg===b.id})),buyBg,useBg,bgArt,bgOnly:()=>t().bgOnly,flags:()=>FLAG_IDS.map(id=>({id,name:flagName(id),inUse:meta().flag===id})),useFlag,openLooks:tab=>{open();openSkins(tab)}});
})();

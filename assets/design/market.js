/* Market (bottom tab "Market"): a shop in the style of mobile card games — daily deals, chests by rarity, companions and
   companion outfits, a rarity guide. For now it is the shop window only: prices show, a tap opens a large preview, and
   buying says "coming soon". Rarities (common, rare, epic, legendary) live in one place below so the later drop tables,
   companion rarities and chest contents can be set there. Prices are in Sparkles (◇), which are earned by learning only. */
(()=>{
 'use strict';
 if(window.DEEN_MARKET)return;
 const LANGS=['tr','en','de','fr','ar'];
 const lang=()=>{try{const l=localStorage.getItem('deen_app_language_v1');return LANGS.includes(l)?l:'tr'}catch(_){return'tr'}};
 const app=()=>{try{return state||{}}catch(_){return{}}};
 const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const haptic=k=>{try{window.DEEN_DS_HAPTIC&&DEEN_DS_HAPTIC[k]&&DEEN_DS_HAPTIC[k]()}catch(_){}};

 // ---- Rarities (one place to change) ----
 const RARITY=['common','rare','epic','legendary'];
 // Companion rarities are a draft until the companions move into chests.
 const ANIMAL_RARITY={lion:'common',cat:'common',wolf:'rare',owl:'rare',turtle:'epic',eagle:'legendary'};
 const outfitRarity=cost=>cost<=60?'common':cost<=110?'rare':cost<=160?'epic':'legendary';
 // ---- Drop rules (one place) ----
 // Chests: price in Sparkles, number of items, the chance (%) of each rarity per item, Sparkles first (sp: min–max),
 // the chance per chest that one item is a companion the learner does not have yet, and a guarantee (at least one item
 // of that rarity or better). Tuned so that a learner doing 3–4 lessons a day opens a common chest about every 2 days,
 // a rare one about every 5, an epic one about every 10 and a legendary one about every 3 weeks. As in collection games,
 // a chest's name says how much it holds, not that it holds an item of that rarity: a legendary item comes from about
 // one legendary chest in ten (2% per item, 5 items). There is no bad-luck counter.
 const CHESTS=[
  {r:'common',price:40,items:2,odds:[82,16,1.8,0.2],sp:[6,12],animal:0},
  {r:'rare',price:100,items:3,odds:[60,34,5.6,0.4],sp:[15,30],animal:.01},
  {r:'epic',price:220,items:4,odds:[40,45,14,1],sp:[35,60],animal:.05,guarantee:'rare'},
  {r:'legendary',price:450,items:5,odds:[20,50,28,2],sp:[80,140],animal:.15,guarantee:'epic'}
 ];
 // The daily gift is a small free chest, once a day.
 const GIFT={r:'common',price:0,items:1,odds:[90,9.5,0.5,0],sp:[3,6],animal:0,gift:true};
 // A reward the learner already has turns into Sparkles by its rarity (it stays that rarity on the card).
 const DUPE={common:10,rare:20,epic:40,legendary:80},DUPE_ANIMAL=100;
 // Sparkles for learning: each finished lesson (5+ questions) gives LESSON_SP, a lesson without mistakes PERFECT_SP more,
 // up to DAILY_SP_CAP a day.
 // A review session ("Hızlı tekrar" and the other reviews) pays like a lesson only REVIEW_PAID times a day, so Sparkles come
 // mostly from new lessons; more reviews still give XP and keep the streak.
 const LESSON_SP=3,PERFECT_SP=2,DAILY_SP_CAP=30,REVIEW_PAID=3;
 const ANIMALS=['lion','cat','wolf','owl','turtle','eagle'];

 const T={
  tr:{guaranteeL:r=>'En az 1 '+({rare:'Nadir',epic:'Destansı',legendary:'Efsanevi'}[r])+' eşya garanti',earnL:n=>'+'+n+' Pırıltı',earnWhy:'Dersi bitirdin',earnPerfect:'Hatasız!',earnCap:'Bugünkü ders Pırıltı’sının hepsini topladın.',open:'AÇ',need:'Yeterli Pırıltı yok',newL:'YENİ!',dupe:n=>'Zaten sende · +'+n+' Pırıltı',left:n=>n+' kaldı',spName:'Pırıltı',done:'Tamam',got:'Kazandıkların',wardrobeSoon:'Kıyafetler Hayvan Odası’na eklendi; oda açılınca giyebilirsin.',wardrobeAdded:'Kıyafetler gardırobuna eklendi.',newAnimal:'Yeni yol arkadaşı!',animalChance:'Yol arkadaşı şansı',giftDone:'Bugünkü hediyeni aldın. Yarın yine gel!',tomorrow:'YARIN',tapNext:'Devam etmek için dokun',tab:'Market',title:'Market',deals:'Günlük Hediye',refresh:'Yenilenme',chests:'Sandıklar',animals:'Yol Arkadaşları',outfits:'Kıyafetler',guide:'Nadirlik',
   free:'ÜCRETSİZ',gift:'Günlük hediye',chest:r=>({common:'Sıradan',rare:'Nadir',epic:'Destansı',legendary:'Efsanevi'}[r])+' Sandık',
   rar:{common:'Sıradan',rare:'Nadir',epic:'Destansı',legendary:'Efsanevi'},items:n=>n+' eşya',fromChest:'Sandıktan',soon:'Yakında',
   soonToast:'Market çok yakında açılıyor. Pırıltılarını biriktirmeye devam et!',owned:'Sende',
   animalsNote:'Yol arkadaşları seviye atlayınca açılır. Nadir ve üstü sandıklardan daha erken de çıkabilir.',lvl:n=>'Seviye '+n,chances:'Bir eşyanın nadirlik olasılığı',inside:'İçinden önce Pırıltı, sonra kıyafetler çıkar; Nadir ve üstü sandıklarda yol arkadaşı da çıkabilir.',
   outfitFor:'Kimin için?',outfitDesc:'Yol arkadaşının giyebileceği kıyafet.',animalDesc:'Yeni bir yol arkadaşı.',giftDesc:'Her gün bir küçük hediye.',
   guideTx:{common:'Kolayca bulunur.',rare:'Daha az çıkar.',epic:'Az bulunur, özel parçalar.',legendary:'En değerli ve en zor bulunan.'},
   honest:'Pırıltı derslerden ve günlük ödüllerden kazanılır; gerçek parayla satılmaz. Sandıkların olasılıkları açıkça gösterilir.',
   balance:'Pırıltın',close:'Kapat',buy:'Satın al',discount:'İNDİRİM',animal:{lion:'Aslan',cat:'Kedi',wolf:'Kurt',owl:'Baykuş',turtle:'Kaplumbağa',eagle:'Kartal'}},
  en:{guaranteeL:r=>'At least 1 '+({rare:'Rare',epic:'Epic',legendary:'Legendary'}[r])+' item guaranteed',earnL:n=>'+'+n+' Sparkles',earnWhy:'Lesson finished',earnPerfect:'No mistakes!',earnCap:'You collected all of today’s lesson Sparkles.',open:'OPEN',need:'Not enough Sparkles',newL:'NEW!',dupe:n=>'Already yours · +'+n+' Sparkles',left:n=>n+' left',spName:'Sparkles',done:'Done',got:'Your rewards',wardrobeSoon:'Outfits were added to the Animal Room; wear them once it opens.',wardrobeAdded:'Outfits were added to your wardrobe.',newAnimal:'New companion!',animalChance:'Companion chance',giftDone:'You took today’s gift. Come back tomorrow!',tomorrow:'TOMORROW',tapNext:'Tap to continue',tab:'Shop',title:'Shop',deals:'Daily Gift',refresh:'Refreshes in',chests:'Chests',animals:'Companions',outfits:'Outfits',guide:'Rarity',
   free:'FREE',gift:'Daily gift',chest:r=>({common:'Common',rare:'Rare',epic:'Epic',legendary:'Legendary'}[r])+' Chest',
   rar:{common:'Common',rare:'Rare',epic:'Epic',legendary:'Legendary'},items:n=>n+' items',fromChest:'From chests',soon:'Soon',
   soonToast:'The shop opens very soon. Keep collecting Sparkles!',owned:'Owned',
   animalsNote:'Companions unlock as you level up. They can also come out of Rare chests and up, sooner.',lvl:n=>'Level '+n,chances:'Rarity chance per item',inside:'Sparkles come first, then outfits; from Rare chests up, a companion can come out too.',
   outfitFor:'For whom?',outfitDesc:'An outfit your companion can wear.',animalDesc:'A new companion.',giftDesc:'A small gift every day.',
   guideTx:{common:'Easy to find.',rare:'Turns up less often.',epic:'Hard to find, special pieces.',legendary:'The rarest and most precious.'},
   honest:'Sparkles are earned by learning only and are never sold for real money. Chest chances are shown openly.',
   balance:'Your Sparkles',close:'Close',buy:'Buy',discount:'SALE',animal:{lion:'Lion',cat:'Cat',wolf:'Wolf',owl:'Owl',turtle:'Turtle',eagle:'Eagle'}},
  de:{guaranteeL:r=>'Mindestens 1 '+({rare:'seltenes',epic:'episches',legendary:'legendäres'}[r])+' Teil garantiert',earnL:n=>'+'+n+' Funkeln',earnWhy:'Lektion geschafft',earnPerfect:'Fehlerfrei!',earnCap:'Du hast alle Lektions-Funkeln für heute.',open:'ÖFFNEN',need:'Nicht genug Funkeln',newL:'NEU!',dupe:n=>'Schon deins · +'+n+' Funkeln',left:n=>'noch '+n,spName:'Funkeln',done:'Fertig',got:'Deine Belohnungen',wardrobeSoon:'Die Outfits liegen im Tierzimmer; sobald es öffnet, kannst du sie tragen.',wardrobeAdded:'Die Outfits sind in deiner Garderobe.',newAnimal:'Neuer Begleiter!',animalChance:'Begleiter-Chance',giftDone:'Dein Geschenk für heute hast du. Komm morgen wieder!',tomorrow:'MORGEN',tapNext:'Tippen zum Weitermachen',tab:'Shop',title:'Shop',deals:'Tagesgeschenk',refresh:'Neu in',chests:'Truhen',animals:'Begleiter',outfits:'Outfits',guide:'Seltenheit',
   free:'GRATIS',gift:'Tagesgeschenk',chest:r=>({common:'Gewöhnliche',rare:'Seltene',epic:'Epische',legendary:'Legendäre'}[r])+' Truhe',
   rar:{common:'Gewöhnlich',rare:'Selten',epic:'Episch',legendary:'Legendär'},items:n=>n+' Teile',fromChest:'Aus Truhen',soon:'Bald',
   soonToast:'Der Shop öffnet sehr bald. Sammle weiter Funkeln!',owned:'Im Besitz',
   animalsNote:'Begleiter werden mit neuen Stufen freigeschaltet. Aus seltenen Truhen und besser können sie auch früher kommen.',lvl:n=>'Stufe '+n,chances:'Seltenheit pro Teil',inside:'Zuerst Funkeln, dann Outfits; ab seltenen Truhen kann auch ein Begleiter kommen.',
   outfitFor:'Für wen?',outfitDesc:'Ein Outfit für deinen Begleiter.',animalDesc:'Ein neuer Begleiter.',giftDesc:'Jeden Tag ein kleines Geschenk.',
   guideTx:{common:'Leicht zu finden.',rare:'Seltener zu finden.',epic:'Schwer zu finden, besondere Teile.',legendary:'Das Seltenste und Wertvollste.'},
   honest:'Funkeln gibt es nur fürs Lernen, nie für echtes Geld. Die Chancen der Truhen werden offen gezeigt.',
   balance:'Deine Funkeln',close:'Schließen',buy:'Kaufen',discount:'RABATT',animal:{lion:'Löwe',cat:'Katze',wolf:'Wolf',owl:'Eule',turtle:'Schildkröte',eagle:'Adler'}},
  fr:{guaranteeL:r=>'Au moins 1 objet '+({rare:'rare',epic:'épique',legendary:'légendaire'}[r])+' garanti',earnL:n=>'+'+n+' Éclats',earnWhy:'Leçon terminée',earnPerfect:'Sans faute !',earnCap:'Tu as pris tous les Éclats de leçon du jour.',open:'OUVRIR',need:'Pas assez d’Éclats',newL:'NOUVEAU !',dupe:n=>'Déjà à toi · +'+n+' Éclats',left:n=>'encore '+n,spName:'Éclats',done:'OK',got:'Tes récompenses',wardrobeSoon:'Les tenues sont dans la salle des animaux ; tu pourras les porter à son ouverture.',wardrobeAdded:'Les tenues sont dans ta garde-robe.',newAnimal:'Nouveau compagnon !',animalChance:'Chance de compagnon',giftDone:'Tu as pris le cadeau du jour. Reviens demain !',tomorrow:'DEMAIN',tapNext:'Touche pour continuer',tab:'Boutique',title:'Boutique',deals:'Cadeau du jour',refresh:'Nouveau dans',chests:'Coffres',animals:'Compagnons',outfits:'Tenues',guide:'Rareté',
   free:'GRATUIT',gift:'Cadeau du jour',chest:r=>'Coffre '+({common:'commun',rare:'rare',epic:'épique',legendary:'légendaire'}[r]),
   rar:{common:'Commun',rare:'Rare',epic:'Épique',legendary:'Légendaire'},items:n=>n+' objets',fromChest:'Dans les coffres',soon:'Bientôt',
   soonToast:'La boutique ouvre très bientôt. Continue à gagner des Éclats !',owned:'Possédé',
   animalsNote:'Les compagnons se débloquent en montant de niveau. Ils peuvent aussi sortir plus tôt des coffres rares et au-dessus.',lvl:n=>'Niveau '+n,chances:'Chance de rareté par objet',inside:'D’abord des Éclats, puis des tenues ; dès les coffres rares, un compagnon peut aussi sortir.',
   outfitFor:'Pour qui ?',outfitDesc:'Une tenue pour ton compagnon.',animalDesc:'Un nouveau compagnon.',giftDesc:'Un petit cadeau chaque jour.',
   guideTx:{common:'Facile à trouver.',rare:'Plus rare.',epic:'Difficile à trouver, pièces spéciales.',legendary:'Le plus rare et le plus précieux.'},
   honest:'Les Éclats se gagnent uniquement en apprenant et ne sont jamais vendus contre de l’argent. Les chances des coffres sont affichées.',
   balance:'Tes Éclats',close:'Fermer',buy:'Acheter',discount:'PROMO',animal:{lion:'Lion',cat:'Chat',wolf:'Loup',owl:'Hibou',turtle:'Tortue',eagle:'Aigle'}},
  ar:{guaranteeL:r=>'قطعة '+({rare:'نادرة',epic:'ملحمية',legendary:'أسطورية'}[r])+' واحدة على الأقل مضمونة',earnL:n=>'+'+n+' بريق',earnWhy:'أنهيت الدرس',earnPerfect:'بلا أخطاء!',earnCap:'جمعت كل بريق الدروس لهذا اليوم.',open:'افتح',need:'لا يكفي البريق',newL:'جديد!',dupe:n=>'لديك بالفعل · +'+n+' بريق',left:n=>'باقٍ '+n,spName:'بريق',done:'تم',got:'مكافآتك',wardrobeSoon:'أُضيفت الملابس إلى غرفة الحيوانات؛ يمكنك ارتداؤها عند افتتاحها.',wardrobeAdded:'أُضيفت الملابس إلى خزانتك.',newAnimal:'رفيق جديد!',animalChance:'فرصة الرفيق',giftDone:'أخذت هدية اليوم. عد غدًا!',tomorrow:'غدًا',tapNext:'اضغط للمتابعة',tab:'المتجر',title:'المتجر',deals:'هدية اليوم',refresh:'يتجدد بعد',chests:'الصناديق',animals:'الرفاق',outfits:'الملابس',guide:'الندرة',
   free:'مجاني',gift:'هدية اليوم',chest:r=>'صندوق '+({common:'عادي',rare:'نادر',epic:'ملحمي',legendary:'أسطوري'}[r]),
   rar:{common:'عادي',rare:'نادر',epic:'ملحمي',legendary:'أسطوري'},items:n=>n+' قطع',fromChest:'من الصناديق',soon:'قريبًا',
   soonToast:'المتجر يفتح قريبًا جدًا. واصل جمع البريق!',owned:'لديك',
   animalsNote:'يُفتح الرفاق مع ارتفاع المستوى، وقد يخرجون أبكر من الصناديق النادرة وما فوقها.',lvl:n=>'المستوى '+n,chances:'احتمال الندرة لكل قطعة',inside:'أولًا بريق ثم ملابس؛ ومن الصناديق النادرة فأعلى قد يخرج رفيق أيضًا.',
   outfitFor:'لمن؟',outfitDesc:'ملابس يرتديها رفيقك.',animalDesc:'رفيق جديد.',giftDesc:'هدية صغيرة كل يوم.',
   guideTx:{common:'سهل الإيجاد.',rare:'يظهر أقل.',epic:'صعب الإيجاد، قطع مميزة.',legendary:'الأندر والأثمن.'},
   honest:'يُكسب البريق بالتعلّم فقط ولا يُباع بمال حقيقي. احتمالات الصناديق معروضة بوضوح.',
   balance:'بريقك',close:'إغلاق',buy:'شراء',discount:'خصم',animal:{lion:'أسد',cat:'قطة',wolf:'ذئب',owl:'بومة',turtle:'سلحفاة',eagle:'نسر'}}
 };
 const t=()=>T[lang()];
 const pct=n=>{const l=lang(),v=new Intl.NumberFormat(l==='ar'?'ar-u-nu-latn':l,{maximumFractionDigits:1}).format(n);return l==='tr'?'%'+v:v+'%'};

 const GEM='<svg class="mk-gem" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.5l7.5 6-7.5 13-7.5-13z" fill="#ffd978"/><path d="M12 2.5l7.5 6H4.5z" fill="#fff1bf"/><path d="M12 21.5l-3-13h6z" fill="#f1b844"/><path d="M12 2.5l7.5 6-7.5 13-7.5-13z" fill="none" stroke="#a8711c" stroke-width="1.2" stroke-linejoin="round"/></svg>';
 const BAG='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 8h14l-1.1 11.6a1.6 1.6 0 0 1-1.6 1.4H7.7a1.6 1.6 0 0 1-1.6-1.4z"/><path d="M9 8V6.6a3 3 0 0 1 6 0V8"/></svg>';
 const CLOCK='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/></svg>';

 // ---- Outfits (same list as the wardrobe) ----
 let OUTFITS=[];let outfitsLoading=null;
 function loadOutfits(){
  if(outfitsLoading)return outfitsLoading;
  outfitsLoading=fetch('assets/companions/outfits.json').then(r=>r.ok?r.json():null).then(j=>{OUTFITS=(j&&Array.isArray(j.items)?j.items:[]).filter(o=>o&&o.art&&Number(o.cost)>0&&!o.season&&!o.reward);if(isActive())render()}).catch(()=>{});
  return outfitsLoading;
 }
 const outName=o=>(o.name&&(o.name[lang()]||o.name.tr))||o.id;
 const body=a=>'assets/companions/'+a+'/'+a+'_body.webp';
 const curAnimal=()=>{const c=String(app().profile?.companion||'');return ANIMALS.includes(c)?c:'lion'};
 let outfitAnimal=null;
 const LVL=a=>{try{return (window.DEEN_COMPANIONS&&DEEN_COMPANIONS.levels&&DEEN_COMPANIONS.levels[a])||1}catch(_){return 1}};
 const unlocked=a=>{try{return !!(window.DEEN_COMPANIONS&&DEEN_COMPANIONS.isUnlocked&&DEEN_COMPANIONS.isUnlocked(a))}catch(_){return false}};

 function countdown(){const n=new Date(),m=new Date(n);m.setHours(24,0,0,0);let s=Math.max(0,Math.floor((m-n)/1000));const h=Math.floor(s/3600);s-=h*3600;const mm=Math.floor(s/60);s-=mm*60;return [h,mm,s].map(x=>String(x).padStart(2,'0')).join(':')}

 // ---- Markup ----
 const art=it=>{
  // A full-body outfit already holds the companion; the bare body under it would show at its edges.
  if(it.kind==='outfit')return '<span class="mk-art mk-skin">'+(it.o.full?'':'<img src="'+body(it.a)+'" alt="" loading="lazy" decoding="async">')+'<img src="'+esc(it.o.art[it.a])+'" alt="" loading="lazy" decoding="async"></span>';
  // The companions row scrolls sideways, where lazy images can stay unloaded (RTL): they load at once.
  if(it.kind==='animal')return '<span class="mk-art mk-skin"><img src="assets/companions/outfits/'+it.a+'/ot_thobe.webp" alt="" decoding="async"></span>';
  return '<span class="mk-art mk-chestart"><img src="assets/design/market/chest-'+it.r+'.webp" alt="" loading="lazy" decoding="async"></span>';
 };
 const priceBtn=(it)=>{
  const L=t();
  if(it.kind==='gift')return '<span class="mk-price free'+(giftClaimed()?' done':'')+'">'+esc(giftClaimed()?L.tomorrow:L.free)+'</span>';
  if(it.kind==='animal')return '<span class="mk-price chestonly">'+esc(unlocked(it.a)?L.owned:L.lvl(LVL(it.a)))+'</span>';
  const p=priceOf(it),old=it.sale?Math.round(p/(1-it.sale/100)/5)*5:0;
  return '<span class="mk-price">'+(old?'<s>'+old+'</s>':'')+GEM+'<b>'+p+'</b></span>';
 };
 const priceOf=it=>it.kind==='chest'?it.price:it.kind==='outfit'?Math.round(Number(it.o.cost)*(1-(it.sale||0)/100)):0;
 const rarOf=it=>it.kind==='outfit'?outfitRarity(Number(it.o.cost)):it.kind==='animal'?ANIMAL_RARITY[it.a]:it.r;
 const nameOf=it=>{const L=t();return it.kind==='outfit'?outName(it.o):it.kind==='animal'?L.animal[it.a]:it.kind==='gift'?L.gift:L.chest(it.r)};
 let ITEMS=[];
 const card=(it,extra)=>{const i=ITEMS.push(it)-1,r=rarOf(it),L=t();
  return '<button type="button" class="mk-card'+(extra||'')+'" data-r="'+r+'" data-i="'+i+'" aria-label="'+esc(nameOf(it)+' · '+L.rar[r])+'">'+
   (it.sale?'<span class="mk-sale">-'+pct(it.sale)+'</span>':'')+
   (it.kind==='animal'&&unlocked(it.a)?'<span class="mk-owned">✓ '+esc(L.owned)+'</span>':'')+
   '<span class="mk-card-in">'+art(it)+'<span class="mk-rar">'+esc(L.rar[r])+'</span></span>'+
   '<span class="mk-name">'+esc(nameOf(it))+'</span>'+priceBtn(it)+'</button>'};
 const banner=(title,side)=>'<div class="mk-banner"><h2>'+esc(title)+'</h2>'+(side||'')+'</div>';

 // Three tabs (market-6): deals to spend on, quests to earn from, the collection to build. All three panels are drawn; only
 // the chosen one shows. The shop opens on the deals, and the bar with the balance stays in view while a panel scrolls.
 // One page ('deals') with everything on it; the others are pages behind it with a back button. 'col' is the old name of
 // the collection tab and still opens the animals page.
 const TABS=['deals','quests','animals','tesbih','bg'],VIEW_ALIAS={col:'animals'};
 const V_T={tr:{gift:'Bugünün hediyesi',open:'Aç',tomorrow:'Yarın',inside:'İçinden kıyafet çıkar',help:'Derste yardım',freeze:'Seri koruması',energy:'Enerji doldur',xp:'Çift XP',col:'Koleksiyonum',animals:'Hayvanlar',tesbih:'Tesbihler',bg:'Arka planlar',back:'Geri',today:'Bugün',won:'Kazandığın sandıklar',quests:'Görevler ve takvim',market:'Market'},
  en:{gift:'Today’s gift',open:'Open',tomorrow:'Tomorrow',inside:'Outfits inside',help:'Lesson help',freeze:'Streak freeze',energy:'Energy refill',xp:'Double XP',col:'My collection',animals:'Animals',tesbih:'Tasbihs',bg:'Backgrounds',back:'Back',today:'Today',won:'Chests you won',quests:'Quests and calendar',market:'Market'},
  de:{gift:'Geschenk des Tages',open:'Öffnen',tomorrow:'Morgen',inside:'Mit Kleidung darin',help:'Lernhilfe',freeze:'Serienschutz',energy:'Energie füllen',xp:'Doppel-XP',col:'Meine Sammlung',animals:'Tiere',tesbih:'Tasbihs',bg:'Hintergründe',back:'Zurück',today:'Heute',won:'Gewonnene Truhen',quests:'Aufgaben und Kalender',market:'Markt'},
  fr:{gift:'Cadeau du jour',open:'Ouvrir',tomorrow:'Demain',inside:'Des tenues à l’intérieur',help:'Aide aux leçons',freeze:'Gel de série',energy:'Plein d’énergie',xp:'Double XP',col:'Ma collection',animals:'Animaux',tesbih:'Tasbihs',bg:'Fonds',back:'Retour',today:'Aujourd’hui',won:'Coffres gagnés',quests:'Missions et calendrier',market:'Marché'},
  ar:{gift:'هدية اليوم',open:'افتح',tomorrow:'غدًا',inside:'بداخلها ملابس',help:'مساعدة في الدرس',freeze:'حماية السلسلة',energy:'ملء الطاقة',xp:'ضعف XP',col:'مجموعتي',animals:'الحيوانات',tesbih:'المسابح',bg:'الخلفيات',back:'رجوع',today:'اليوم',won:'صناديقك المكتسبة',quests:'المهام والتقويم',market:'المتجر'}};
 const vt=()=>V_T[lang()]||V_T.tr;
 const TAB_T={tr:{deals:'Fırsatlar',quests:'Görevler',col:'Koleksiyon',slotsNote:'Görev ve takvimden kazandığın sandıklar burada birikir. Ders bitirdikçe açılır.',soon:'Yakında',giftNote:'Her gün bir sandık bedava'},
  en:{deals:'Deals',quests:'Quests',col:'Collection',slotsNote:'Chests you win from quests and the calendar wait here. They open as you finish lessons.',soon:'Coming soon',giftNote:'One free chest every day'},
  de:{deals:'Angebote',quests:'Aufgaben',col:'Sammlung',slotsNote:'Truhen aus Aufgaben und Kalender warten hier. Sie öffnen sich, wenn du Lektionen abschließt.',soon:'Demnächst',giftNote:'Jeden Tag eine Truhe gratis'},
  fr:{deals:'Offres',quests:'Missions',col:'Collection',slotsNote:'Les coffres gagnés par les missions et le calendrier attendent ici. Ils s’ouvrent au fil des leçons.',soon:'Bientôt',giftNote:'Un coffre gratuit chaque jour'},
  ar:{deals:'العروض',quests:'المهام',col:'المجموعة',slotsNote:'تتجمع هنا الصناديق التي تربحها من المهام والتقويم، وتُفتح كلما أنهيت دروسًا.',soon:'قريبًا',giftNote:'صندوق مجاني كل يوم'}};
 const tabT=()=>TAB_T[lang()]||TAB_T.tr;
 let tab='deals';
 // Everything on the quests page that waits to be collected.
 const waiting=()=>{const d=dayStats();return QUESTS.filter(q=>!d.q[q.id]&&(q.by==='perfect'?d.perfect:d.n)>=q.need).length+(calState().ready?1:0)+weekWaiting()+(mmeta().slots||[]).filter(s=>!slotLeft(s)).length};
 const weekWaiting=()=>{const w=weekStats(),s=weekSet(w.w);return s.filter(k=>!w.q[k]&&weekHave(k,w)>=WEEKLY[k].need).length+(!w.q.all&&s.every(k=>w.q[k])?1:0)};
 let mainTop=0;
 function setTab(k,focus){
  k=VIEW_ALIAS[k]||k;if(!TABS.includes(k))return;const host=document.getElementById('marketScreen');if(!host){tab=k;return}
  const sc=host.querySelector('.mk-scroll');if(tab==='deals'&&sc)mainTop=sc.scrollTop;
  tab=k;render();const s2=host.querySelector('.mk-scroll');if(s2)s2.scrollTo({top:k==='deals'?mainTop:0,behavior:'instant'});
  if(focus)host.querySelector(k==='deals'?'.mk-title':'.mk-back')?.focus?.();
 }
 const panel=(k,html)=>'<div class="mk-panel" id="mkPanel-'+k+'" data-panel="'+k+'"'+(k===tab?'':' hidden')+'>'+
  // An icon's gradient does not paint when the first copy of its id sits in a hidden panel: ids are per panel.
  html.replace(/(<(?:linear|radial)Gradient[^>]*? id="|url\(#)([\w-]+)/g,'$1$2-'+k)+'</div>';
 function giftHtml(){
  const it={kind:'gift',r:'common'},i=ITEMS.push(it)-1,L=t(),v=vt(),got=giftClaimed();
  return '<section class="mk-sec"><button type="button" class="mk-gift'+(got?' got':'')+'" data-r="common" data-i="'+i+'" aria-label="'+esc(L.gift)+'"><img src="assets/design/market/chest-common.webp" alt="">'+
   '<span class="mk-gift-tx"><b>'+esc(v.gift)+'</b>'+(got?'<span class="mk-timer">'+CLOCK+'<b id="mkTimer">'+countdown()+'</b></span>':'<small>'+esc(tabT().giftNote)+'</small>')+'</span><span class="mk-gift-go">'+esc(got?v.tomorrow:v.open)+'</span></button></section>';
 }
 const head=(a,side)=>'<div class="mk-h"><h2>'+esc(a)+'</h2>'+(side||'')+'</div>';
 function chestsHtml(){
  const L=t();
  return '<section class="mk-sec">'+head(L.chests,'<span>'+esc(vt().inside)+'</span><button type="button" class="mk-q" data-guide="1" aria-label="'+esc(L.guide)+'">?</button>')+'<div class="mk-chests">'+CHESTS.map(c=>{const it={kind:'chest',...c};const i=ITEMS.push(it)-1;
   return '<button type="button" class="mk-chest" data-r="'+c.r+'" data-i="'+i+'" aria-label="'+esc(L.chest(c.r))+'"><span class="mk-chest-glow"></span>'+
    '<img src="assets/design/market/chest-'+c.r+'.webp" alt="" loading="lazy" decoding="async"><span class="mk-chest-name">'+esc(L.rar[c.r])+'</span><span class="mk-price">'+GEM+'<b>'+c.price+'</b></span></button>'}).join('')+'</div></section>';
 }
 function render(){
  const host=document.getElementById('marketScreen');if(!host)return;
  const L=t(),l=lang(),TT=tabT();ITEMS=[];
  host.setAttribute('dir',l==='ar'?'rtl':'ltr');host.setAttribute('lang',l);
  const bal=Math.max(0,Math.round(Number(app().currency)||0));
  if(!outfitAnimal)outfitAnimal=curAnimal();
  const v=vt(),main=tab==='deals',name=main?L.title:v[tab];
  let h='<div class="mk-head"><header class="mk-top">'+(main?'<div class="mk-title">'+BAG+'<span>'+esc(name)+'</span></div>':
   '<button type="button" class="mk-back" data-back="1" aria-label="'+esc(v.back)+'"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg></button><div class="mk-title"><span>'+esc(name)+'</span></div>')+
   '<div class="mk-bal" aria-label="'+esc(L.balance+': '+bal)+'">'+GEM+'<b>'+bal+'</b></div></header></div><div class="scroll mk-scroll">';
  const body={/* The gift stands on top until it is taken; then the külliye takes its place. */
   deals:()=>(giftClaimed()?kulliyeHtml():giftHtml())+chestsHtml()+boostsHtml()+collectionHtml()+(giftClaimed()?giftHtml():kulliyeHtml())+wonHtml()+offerHtml()+premHtml()+'<p class="mk-honest">'+esc(L.honest)+'</p>',
   quests:()=>earnBarHtml()+questsHtml()+weekHtml()+calHtml()+slotsHtml()+earnHtml(),
   animals:()=>'<section class="mk-sec"><p class="mk-note">'+esc(L.animalsNote)+'</p><div class="mk-row mk-pets">'+ANIMALS.map(a=>card({kind:'animal',a},' mk-tall')).join('')+'</div></section>'+showcaseHtml(),
   tesbih:tesbihHtml,bg:tesbihBgHtml}[tab];
  h+=panel(tab,body())+'</div>';
  const keep=[...host.querySelectorAll('.mk-scroll,.mk-row,.mk-tes-row')].map(e=>[e.scrollTop,e.scrollLeft]);
  host.innerHTML=h;
  host.querySelectorAll('.mk-scroll,.mk-row,.mk-tes-row').forEach((e,i)=>{if(keep[i])e.scrollTo({top:keep[i][0],left:keep[i][1],behavior:'instant'})/* the page scrolls smoothly by itself, which lost the place after every reward */});
 }
 // The rarity guide opens from the "?" on the chests.
 function openGuide(){
  closeSheet();const L=t();
  const s=document.createElement('div');s.className='mk-sheet';s.setAttribute('role','dialog');s.setAttribute('aria-modal','true');s.setAttribute('aria-label',L.guide);if(lang()==='ar')s.dir='rtl';
  s.innerHTML='<div class="mk-sheet-back"></div><div class="mk-sheet-card" data-r="rare"><button type="button" class="mk-sheet-x" aria-label="'+esc(L.close)+'">×</button><h3>'+esc(L.guide)+'</h3><div class="mk-guide">'+
   RARITY.map(r=>'<div class="mk-guide-row" data-r="'+r+'"><span class="mk-dia"></span><b>'+esc(L.rar[r])+'</b><small>'+esc(L.guideTx[r])+'</small></div>').join('')+'</div></div>';
  (document.getElementById('phone')||document.body).append(s);sheet=s;
  requestAnimationFrame(()=>requestAnimationFrame(()=>s.classList.add('in')));
  s.querySelector('.mk-sheet-back').addEventListener('click',closeSheet);s.querySelector('.mk-sheet-x').addEventListener('click',closeSheet);

 }

 // ---- Preview sheet ----
 let sheet=null;
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&sheet){e.stopPropagation();closeSheet()}});
 // Sparkles spent in the tesbih screen that was opened from here show at once.
 document.addEventListener('deen:tesbih-closed',()=>{if(isActive())render()});
 function closeSheet(){if(!sheet)return;const s=sheet;sheet=null;s.classList.remove('in');setTimeout(()=>s.remove(),220)}
 // An animal is not bought: an owned one is chosen in the companion room, another one opens at its level.
 const PET={tr:['Hayvan Odası’nda seç',n=>'Bu hayvan '+n+'. seviyede açılır. Ders bitirerek seviye atla.'],en:['Choose in the companion room',n=>'This animal unlocks at level '+n+'. Finish lessons to level up.'],de:['Im Tierzimmer auswählen',n=>'Dieses Tier wird auf Level '+n+' frei. Schließe Lektionen ab.'],fr:['Choisir dans la salle des animaux',n=>'Cet animal se débloque au niveau '+n+'. Termine des leçons pour progresser.'],ar:['اختره من غرفة الحيوانات',n=>'يُفتح هذا الحيوان في المستوى '+n+'. أنهِ الدروس لترتقي.']};
 function openSheet(it){
  closeSheet();const L=t(),r=rarOf(it);
  const s=document.createElement('div');s.className='mk-sheet';s.setAttribute('role','dialog');s.setAttribute('aria-modal','true');s.setAttribute('aria-label',nameOf(it));if(lang()==='ar')s.dir='rtl';
  const big=it.kind==='chest'||it.kind==='gift'?'<img class="mk-sheet-chest" src="assets/design/market/chest-'+(it.r||'common')+'.webp" alt="">':art(it);
  const desc=it.kind==='outfit'?L.outfitDesc:it.kind==='animal'?L.animalDesc:it.kind==='gift'?L.giftDesc:L.inside;
  const odds=it.kind==='chest'?'<div class="mk-odds"><small>'+esc(L.chances)+'</small>'+RARITY.map((k,i)=>'<div class="mk-odd" data-r="'+k+'"><span>'+esc(L.rar[k])+'</span><i><em style="width:'+it.odds[i]+'%"></em></i><b>'+pct(it.odds[i])+'</b></div>').join('')+'@@PET@@</div>'+'@@GUAR@@':'';
  const opens=it.kind==='chest'||it.kind==='gift',giftTaken=it.kind==='gift'&&giftClaimed();
  const price=it.kind==='gift'?esc(giftTaken?L.tomorrow:L.free):it.kind==='animal'?esc(unlocked(it.a)?PET[lang()][0]:L.lvl(LVL(it.a))):GEM+'<b>'+priceOf(it)+'</b>';
  const guar=it.kind==='chest'&&it.guarantee?'<div class="mk-guar" data-r="'+it.guarantee+'">★ '+esc(L.guaranteeL(it.guarantee))+'</div>':'';
  const animalOdds=it.kind==='chest'&&it.animal&&ANIMALS.some(a=>!unlocked(a))?'<div class="mk-odd mk-odd-pet"><span>'+esc(L.animalChance)+'</span><i><em style="width:'+Math.round(it.animal*100)+'%"></em></i><b>'+pct(Math.round(it.animal*100))+'</b></div>':'';
  s.innerHTML=('<div class="mk-sheet-back"></div><div class="mk-sheet-card" data-r="'+r+'"><button type="button" class="mk-sheet-x" aria-label="'+esc(L.close)+'">×</button>'+
   '<div class="mk-sheet-art" data-r="'+r+'"><span class="mk-sheet-rays"></span>'+big+'</div><span class="mk-rar big" data-r="'+r+'">'+esc(L.rar[r])+'</span>'+
   '<h3>'+esc(nameOf(it))+'</h3><p>'+esc(desc)+'</p>'+odds+
   '<button type="button" class="mk-buy'+(opens?' live':'')+(giftTaken?' done':'')+'"><span class="mk-buy-in">'+price+'</span>'+(opens?'':it.kind==='animal'?'':'<span class="mk-soon">'+esc(L.soon)+'</span>')+'</button></div>').replace('@@PET@@',animalOdds).replace('@@GUAR@@',guar);
  (document.getElementById('phone')||document.body).append(s);sheet=s;
  requestAnimationFrame(()=>requestAnimationFrame(()=>s.classList.add('in')));
  s.querySelector('.mk-sheet-back').addEventListener('click',closeSheet);s.querySelector('.mk-sheet-x').addEventListener('click',closeSheet);
  s.querySelector('.mk-buy').addEventListener('click',()=>{
   haptic('tap');const b=s.querySelector('.mk-buy');const nope=msg=>{b.classList.remove('nope');void b.offsetWidth;b.classList.add('nope');toast(msg)};
   if(it.kind==='animal'){if(!unlocked(it.a))return nope(PET[lang()][1](LVL(it.a)));closeSheet();setTimeout(()=>{try{DEEN_COMPANIONS.open('animals')}catch(_){}},200);return}
   if(!opens)return nope(L.soonToast);
   if(giftTaken)return nope(L.giftDone);
   buyChest(it.kind==='gift'?GIFT:it).then(res=>{if(!res)return;if(res.error)return nope(res.error);closeSheet();setTimeout(()=>openChest(res),180)});
  });

 }
 // ---- Buying and opening chests ----
 const today=()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
 function mmeta(){const st=app();const m=st.marketMeta=st.marketMeta&&typeof st.marketMeta==='object'?st.marketMeta:{};if(!Array.isArray(m.history))m.history=[];return m}
 // Daily rewards look at "not before the last day it was claimed", so moving the device's date back and forth gives nothing
 // twice. A date far in the future (a wrong clock, put right later) is healed without a reward, a few times at most.
 const usedDay=d=>{if(!d)return false;const t=today();if(d<=t)return d===t;return true};
 function healDays(mm){const f=new Date();f.setDate(f.getDate()+2);const lim=f.getFullYear()+'-'+String(f.getMonth()+1).padStart(2,'0')+'-'+String(f.getDate()).padStart(2,'0'),t=today(),late=d=>typeof d==='string'&&d>lim;
  if(!(late(mm.gift)||late(mm.cal&&mm.cal.last)||late(mm.day&&mm.day.date)||late(mm.earn&&mm.earn.date))||(Number(mm.heals)||0)>=3)return;
  mm.heals=(Number(mm.heals)||0)+1;if(late(mm.gift))mm.gift=t;if(late(mm.cal&&mm.cal.last))mm.cal.last=t;if(late(mm.day&&mm.day.date))mm.day.date=t;if(late(mm.earn&&mm.earn.date))mm.earn.date=t;
  if(Number(mm.packWeek)>weekKey())mm.packWeek=weekKey();if(mm.premMonth>month())mm.premMonth=month()}
 const giftClaimed=()=>{try{const mm=mmeta();healDays(mm);return usedDay(mm.gift)}catch(_){return false}};
 function cmeta(){const st=app();const m=st.companionMeta=st.companionMeta&&typeof st.companionMeta==='object'?st.companionMeta:{};if(!Array.isArray(m.items))m.items=[];if(!Array.isArray(m.owned))m.owned=[];if(!Array.isArray(m.seen))m.seen=[];if(!m.eq||typeof m.eq!=='object')m.eq={};try{window.DEEN_OUTFIT_MIGRATE&&window.DEEN_OUTFIT_MIGRATE(m)}catch(_){}return m}
 const rand=(a,b)=>a+Math.floor(Math.random()*(b-a+1));
 const pick=l=>l[Math.floor(Math.random()*l.length)];
 function pickRarity(odds){let x=Math.random()*odds.reduce((a,b)=>a+b,0);for(let i=0;i<RARITY.length;i++){x-=odds[i];if(x<0)return RARITY[i]}return RARITY[0]}
 // The animal shown wearing an outfit: the learner's companion when the outfit is drawn for it, else the first one it is.
 const artAnimal=o=>o.art[curAnimal()]?curAnimal():ANIMALS.find(a=>o.art[a])||'lion';
 const tierOf=r=>RARITY.indexOf(r);
 function roll(c){
  const owned=new Set(cmeta().items),out=[{kind:'sp',n:rand(c.sp[0],c.sp[1]),r:c.r}];
  // Rarities first, then the chest's own guarantee, which lifts the lowest item. No bad-luck counter: chests are pure luck.
  const rs=Array.from({length:c.items},()=>pickRarity(c.odds));
  const need=[];
  if(c.guarantee)need.push(c.guarantee);
  for(const g of need){if(rs.some(r=>tierOf(r)>=tierOf(g)))continue;let lo=0;rs.forEach((r,k)=>{if(tierOf(r)<tierOf(rs[lo]))lo=k});rs[lo]=g}
  const petSlot=Math.random()<(c.animal||0)?Math.floor(Math.random()*c.items):-1;
  rs.forEach((r,k)=>{
   if(k===petSlot){const locked=ANIMALS.filter(a=>!unlocked(a)&&!out.some(x=>x.a===a&&x.kind==='animal'));
    if(locked.length){const same=locked.filter(a=>ANIMAL_RARITY[a]===r);const a=pick(same.length?same:locked);out.push({kind:'animal',a,r:ANIMAL_RARITY[a],fresh:true});return}}
   // A new outfit of that rarity; when the learner has them all, one of them again, turned into Sparkles.
   const ofR=OUTFITS.filter(o=>outfitRarity(Number(o.cost))===r);
   const pool=ofR.filter(o=>!owned.has(o.id)&&!out.some(x=>x.o&&x.o.id===o.id));
   if(pool.length){const o=pick(pool);out.push({kind:'outfit',o,a:artAnimal(o),r,fresh:true})}
   else{const o=pick(ofR.length?ofR:OUTFITS);out.push({kind:'outfit',o,a:artAnimal(o),r,fresh:false,dupe:DUPE[r]})}
  });
  return out;
 }
 // Pays, rolls and saves at once (before any animation), so leaving or reloading during the opening loses nothing.
 async function buyChest(c){
  const L=t(),st=app();
  if(!OUTFITS.length){await loadOutfits();if(!OUTFITS.length)return {error:L.soonToast}}
  if(c.gift){if(giftClaimed())return {error:L.giftDone}}
  else if(!c.free&&(Number(st.currency)||0)<c.price)return {error:L.need};
  let rewards=roll(c);const cm=cmeta();let gain=0;
  // The daily gift never brings something the learner has: its value comes as Sparkles.
  if(c.gift){const old=rewards.filter(x=>x.kind==='outfit'&&!x.fresh);if(old.length){rewards=rewards.filter(x=>!old.includes(x));const sp=rewards.find(x=>x.kind==='sp');for(const x of old)sp.n+=x.dupe}}
  for(const x of rewards){
   if(x.kind==='sp')gain+=x.n;
   else if(x.kind==='animal'){if(!cm.owned.includes(x.a))cm.owned.push(x.a);else{x.fresh=false;x.dupe=DUPE_ANIMAL;gain+=DUPE_ANIMAL}}
   else if(x.fresh)cm.items.push(x.o.id);else gain+=x.dupe;
  }
  st.currency=Math.max(0,Math.round((Number(st.currency)||0)-(c.gift||c.free?0:c.price)+gain));
  const mm=mmeta();if(c.gift)mm.gift=today();
  delete mm.pity;
  mm.history.push({at:Date.now(),chest:c.gift?'gift':c.r+(c.free?':free':''),price:c.gift||c.free?0:c.price,got:rewards.map(x=>x.kind==='sp'?'sp:'+x.n:x.kind==='animal'?'animal:'+x.a+(x.fresh?'':':dupe'):'outfit:'+x.o.id+(x.fresh?'':':dupe'))});mm.history=mm.history.slice(-60);
  try{saveState()}catch(_){}try{updateUI()}catch(_){}
  return {chest:c,rewards};
 }
 const snd=k=>{try{window.DEENSound&&DEENSound.play&&DEENSound.play(k)}catch(_){}};
 const reduced=()=>document.documentElement.classList.contains('v5-reduce')||matchMedia('(prefers-reduced-motion: reduce)').matches;
 function rewardCard(x,big){
  const L=t();
  if(x.kind==='sp')return '<div class="mko-card'+(big?' big':'')+' sp" data-r="'+x.r+'"><div class="mko-card-art sp">'+GEM+GEM+GEM+'</div><b class="mko-card-n">+'+x.n+'</b><span class="mko-card-name">'+esc(L.spName)+'</span></div>';
  const it={kind:x.kind,o:x.o,a:x.a},name=x.kind==='animal'?L.animal[x.a]:outName(x.o);
  return '<div class="mko-card'+(big?' big':'')+'" data-r="'+x.r+'">'+(x.fresh?'<span class="mko-new">'+esc(x.kind==='animal'?L.newAnimal:L.newL)+'</span>':'')+
   '<div class="mko-card-art">'+art(it)+'</div><span class="mk-rar big" data-r="'+x.r+'">'+esc(L.rar[x.r])+'</span><span class="mko-card-name">'+esc(name)+'</span>'+
   (x.fresh?'':'<span class="mko-dupe">'+esc(L.dupe(x.dupe))+'</span>')+'</div>';
 }
 let opening=null;
 function openChest(res){
  if(opening)return;const L=t(),c=res.chest,r=c.r;
  // Shown from the least to the most precious: Sparkles first, then items common → legendary (a companion at its rarity),
  // so the best comes last.
  const items=res.rewards.map((x,k)=>({x,k})).sort((p,q)=>(p.x.kind==='sp'?-1:tierOf(p.x.r))-(q.x.kind==='sp'?-1:tierOf(q.x.r))||p.k-q.k).map(e=>e.x);
  const o=document.createElement('div');o.className='mko';o.dataset.r=r;o.setAttribute('role','dialog');o.setAttribute('aria-modal','true');o.setAttribute('aria-label',c.gift?L.gift:L.chest(r));if(lang()==='ar')o.dir='rtl';
  let shards='';for(let k=0;k<18;k++){const a=(k/18)*Math.PI*2+(k%3)*.2,d=150+(k%5)*38;shards+='<i class="mko-shard" style="--dx:'+Math.round(Math.cos(a)*d)+'px;--dy:'+Math.round(Math.sin(a)*d*.85-60)+'px;--rx:'+(200+k*37)%540+'deg;--ry:'+(120+k*53)%540+'deg;--sz:'+(9+(k*7)%16)+'px;--d:'+(k%4)*25+'ms"></i>'}
  o.innerHTML='<div class="mko-flash"></div><div class="mko-stage"><span class="mko-rays"></span><span class="mko-beam"></span><span class="mko-shock"></span>'+shards+
   '<div class="mko-chest"><img class="mko-img closed" src="assets/design/market/chest-'+r+'.webp" alt=""><img class="mko-img lid" src="assets/design/market/chest-'+r+'.webp" alt=""><img class="mko-img open" src="assets/design/market/chest-open-'+r+'.webp" alt=""></div>'+
   '<span class="mko-count" hidden></span></div><div class="mko-show" aria-live="polite"></div><p class="mko-hint"></p>';
  (document.getElementById('phone')||document.body).append(o);opening=o;
  requestAnimationFrame(()=>o.classList.add('in'));
  const chest=o.querySelector('.mko-chest'),show=o.querySelector('.mko-show'),count=o.querySelector('.mko-count'),hint=o.querySelector('.mko-hint');
  let taps=0,phase='closed',idx=-1,busy=false;
  const later=(fn,ms)=>setTimeout(fn,reduced()?0:ms);
  function next(){
   idx++;
   if(idx>=items.length){return summary()}
   const x=items[idx],left=items.length-idx-1;count.hidden=left<=0;count.textContent=String(left);
   o.classList.remove('leg-burst');
   // A legendary item is announced: the screen dims, a golden light gathers and pulses (with growing taps of the
   // phone), then bursts into the card with gold rays, sparks and a banner.
   if(x.r==='legendary'&&!reduced()){
    busy=true;o.dataset.cr='legendary';o.classList.add('leg-charge');show.innerHTML='<div class="mko-orb" aria-hidden="true"><i></i><i></i><i></i></div>';
    hint.textContent='';snd('chest');haptic('select');
    setTimeout(()=>haptic('tap'),450);setTimeout(()=>haptic('tap'),800);setTimeout(()=>haptic('tap'),1050);
    setTimeout(()=>{o.classList.remove('leg-charge');reveal(x,true)},1250);
    return;
   }
   reveal(x,false);
  }
  function legendFx(){
   let sp='';for(let k=0;k<28;k++){const a=(k/28)*Math.PI*2,d=170+(k%4)*45;sp+='<i style="--dx:'+Math.round(Math.cos(a)*d)+'px;--dy:'+Math.round(Math.sin(a)*d)+'px;--d:'+(k%5)*40+'ms;--s:'+(6+(k*5)%9)+'px"></i>'}
   let cf='';for(let k=0;k<26;k++)cf+='<b style="--x:'+((k*37)%100)+'%;--d:'+((k*113)%900)+'ms;--t:'+(1600+(k*71)%900)+'ms;--r:'+((k*47)%360)+'deg"></b>';
   return '<div class="mko-legfx" aria-hidden="true"><span class="mko-legring"></span><span class="mko-legring two"></span><span class="mko-legsparks">'+sp+'</span><span class="mko-confetti">'+cf+'</span></div>';
  }
  function reveal(x,legend){
   show.innerHTML=(legend?legendFx():'')+rewardCard(x,true)+(legend?'<div class="mko-legbanner">'+esc(L.rar.legendary)+'!</div>':'');const card=show.querySelector('.mko-card');
   if(legend){o.classList.add('leg-burst');snd('level');setTimeout(()=>snd('reward'),350);haptic('tap');setTimeout(()=>haptic('tap'),120);setTimeout(()=>haptic('tap'),260)}
   o.dataset.cr=x.r;o.classList.remove('pop');void o.offsetWidth;o.classList.add('pop');
   if(!legend){snd(x.kind==='animal'||x.r==='legendary'?'reward':'pop');haptic(x.kind==='animal'||x.r==='legendary'||x.r==='epic'?'tap':'select')}
   hint.textContent=L.tapNext;busy=true;later(()=>{busy=false},legend?1400:420);
   card.focus?.();
  }
  function summary(){
   phase='summary';o.classList.remove('leg-burst');o.classList.add('summary');count.hidden=true;hint.textContent='';
   const outfits=items.some(x=>x.kind==='outfit'&&x.fresh);let soon=false;try{soon=!!(window.DEEN_COMPANIONS&&DEEN_COMPANIONS.soon&&DEEN_COMPANIONS.soon())}catch(_){}
   show.innerHTML='<div class="mko-sum"><h3>'+esc(L.got)+'</h3><div class="mko-grid">'+items.map(x=>rewardCard(x,false)).join('')+'</div>'+
    (outfits?'<p class="mko-note">'+esc(soon?L.wardrobeSoon:L.wardrobeAdded)+'</p>':'')+'<button type="button" class="mko-done">'+esc(L.done)+'</button></div>';
   show.querySelector('.mko-done').addEventListener('click',e=>{e.stopPropagation();close()});
   show.querySelector('.mko-done').focus?.();
  }
  function close(){if(!opening)return;opening=null;o.classList.remove('in');setTimeout(()=>o.remove(),260);if(isActive())render()}
  o.addEventListener('click',()=>{
   if(busy||phase==='summary')return;
   if(phase==='closed'){
    taps++;
    if(taps<3){chest.classList.remove('tl','tr');void chest.offsetWidth;chest.classList.add(taps===1?'tr':'tl','hop');later(()=>chest.classList.remove('hop'),460);snd('chestTap'+taps);haptic('select');return}
    phase='breaking';busy=true;chest.classList.remove('tl','tr');chest.classList.add('build');snd('chestTap3');haptic('tap');
    later(()=>{o.classList.add('opened');snd('reward');haptic('tap');later(()=>{phase='reveal';o.classList.add('reveal');busy=false;next()},900)},620);
    return;
   }
   if(phase==='reveal')next();
  });
  o.addEventListener('keydown',e=>{if(e.key==='Escape'&&phase==='summary')close()});
 }
 // ---- Sparkles for learning ----
 // When a lesson's result screen appears, each new finished lesson (5+ questions) in the history pays LESSON_SP, plus
 // PERFECT_SP without mistakes, up to DAILY_SP_CAP a day; a small chip on the result screen shows it.
 function payLessons(){
  const st=app();const hist=Array.isArray(st.history)?st.history:[];if(!hist.length)return;
  const mm=mmeta();
  if(!mm.paidAt){mm.paidAt=Number(hist[hist.length-1].at)||Date.now();return} // first run: older lessons are not paid
  // The clock was ahead for a while: the mark goes back, and lessons dated in the future are not paid twice.
  const now=Date.now();if(mm.paidAt>now+6e4)mm.paidAt=Math.min(now,(Number(hist[hist.length-1].at)||now)-1);
  const fresh=hist.filter(h=>Number(h.at)>mm.paidAt&&Number(h.at)<=now+6e4);if(!fresh.length)return;
  mm.paidAt=Math.max(...fresh.map(h=>Number(h.at)||0));
  try{countLessons(fresh)}catch(_){}
  const e=mm.earn=mm.earn&&usedDay(mm.earn.date)?mm.earn:{date:today(),n:0};
  let gain=0,perfect=false;
  e.r=Number(e.r)||0;
  for(const h of fresh){if((Number(h.total)||0)<5||failed(h))continue;const rev=!!h.review||h.stage==='SMART';if(rev&&e.r>=REVIEW_PAID)continue;let g=LESSON_SP;if(h.perfect){g+=PERFECT_SP;perfect=true}g=Math.min(g,DAILY_SP_CAP-e.n-gain);if(g>0){gain+=g;if(rev)e.r++}}
  const capped=e.n+gain>=DAILY_SP_CAP;
  if(gain>0){e.n+=gain;st.currency=Math.max(0,(Number(st.currency)||0)+gain)}
  try{saveState()}catch(_){}try{updateUI()}catch(_){}
  if(fresh.every(failed)){earnChip(0,false,false,fresh.some(h=>!h.review)?'lesson':'review');return}
  if(gain>0||fresh.some(h=>(Number(h.total)||0)>=5))earnChip(gain,perfect,capped&&gain===0);
 }
 const HALF={tr:'Soruların yarısını bilince Pırıltı kazanırsın',en:'Get half of the questions right to earn Sparkles',de:'Ab der Hälfte richtiger Antworten gibt es Funkeln',fr:'Avec la moitié de bonnes réponses, tu gagnes des Éclats',ar:'أجب عن نصف الأسئلة لتكسب اللمعات'};
 const RETRY={tr:'Yanlışlarını düzelttin, güzel! Dersi geçmek için ilk denemede soruların yarısını bilmen gerekiyor. Bir kez daha dene.',en:'You fixed your mistakes, well done! To pass, get half of the questions right on the first try. Give it one more go.',de:'Du hast deine Fehler verbessert, gut gemacht! Zum Bestehen brauchst du beim ersten Versuch die Hälfte der Antworten. Versuch es noch einmal.',fr:'Tu as corrigé tes erreurs, bravo ! Pour réussir, il faut la moitié de bonnes réponses du premier coup. Essaie encore une fois.',ar:'أحسنت، صحّحت أخطاءك! لاجتياز الدرس أجب عن نصف الأسئلة من المحاولة الأولى. حاول مرة أخرى.'};
 function earnChip(n,perfect,capped,low){
  const L=t(),host=document.getElementById('resultView')||document.getElementById('lesson');if(!host)return;
  host.querySelector('.mk-earn')?.remove();
  const el=document.createElement('div');el.className='mk-earn'+(capped||low?' capped':'')+(low==='lesson'?' retry':'');el.setAttribute('role','status');if(lang()==='ar')el.dir='rtl';
  el.innerHTML=low?'<span>'+esc((low==='lesson'?RETRY:HALF)[lang()]||HALF.tr)+'</span>':capped?'<span>'+esc(L.earnCap)+'</span>':GEM+'<b>'+esc(L.earnL(n))+'</b><small>'+esc(perfect?L.earnPerfect:L.earnWhy)+'</small>';
  // Under the result's numbers (in the page flow); it stays on the result screen.
  const grid=host.querySelector('.result-grid');if(grid)grid.after(el);else host.append(el);
 }
 function watchResults(){
  const rv=document.getElementById('resultView');if(!rv){setTimeout(watchResults,800);return}
  let was=rv.classList.contains('show');
  new MutationObserver(()=>{const on=rv.classList.contains('show');if(on&&!was)setTimeout(payLessons,250);was=on}).observe(rv,{attributes:true,attributeFilter:['class']});
  // A new player (no lessons yet) has every coming lesson counted.
  try{const mm=mmeta();const h=app().history;if(!mm.paidAt)mm.paidAt=Array.isArray(h)&&h.length?Number(h[h.length-1].at)||Date.now():Date.now()}catch(_){}
 }
 function toast(msg){try{if(typeof window.toast==='function'){window.toast(msg);return}}catch(_){}
  const el=document.createElement('div');el.className='mk-toast';el.textContent=msg;(document.getElementById('phone')||document.body).append(el);setTimeout(()=>el.remove(),2600)}

 // ---- Boosts, the weekly showcase and items earned by learning (market-4) ----
 // Boosts help learning: a streak freeze (the engine's own, max 2), a full energy bar (not for Premium: energy is endless)
 // and 15 minutes of double XP. The showcase sells 3 backgrounds, frames or badges a week, 20% off; items earned by
 // learning are shown with their progress and are never sold.
 const FREEZE_PRICE=20,ENERGY_PRICE=25,XP_PRICE=30,XP_MIN=15,SHOW_OFF=20,ENERGY_MAX=30;
 const X={
  tr:{boosts:'Güçlendiriciler',boostsNote:'Pırıltı’nı öğrenmene yardım eden şeylere harca.',freeze:'Seri koruması',freezeD:'Kaçırdığın bir günde serin kopmaz. En fazla 2 tane tutabilirsin.',freezeMax:'En fazla 2',freezeHave:n=>'Sende '+n,
   energy:'Enerji doldur',energyD:'Enerjin hemen 30’a dolar, derse devam edersin.',energyFull:'Enerjin dolu',energyPrem:'Premium: sınırsız',
   xp:'Çift XP',xpD:XP_MIN+' dakika boyunca derslerden iki kat XP kazanırsın.',xpOn:m=>'Açık · '+m+' dk',xpGo:'Çift XP açıldı! '+XP_MIN+' dakika boyunca iki kat XP.',
   showcase:'Haftalık Vitrin',showcaseNote:'Her hafta 3 yeni parça, %'+SHOW_OFF+' indirimli.',left:(d,h)=>(d?d+'g ':'')+h+'s',bg:'Arka plan',fr:'Çerçeve',ac:'Rozet',
   ownedAll:'Vitrindeki her şey sende. Gelecek hafta yenileri geliyor.',bought:'Kıyafet dolabına eklendi.',wear:'Dolapta aç',
   earn:'Öğrenerek kazan',earnNote:'Bunlar satılmaz; ancak öğrenerek kazanılır.',earned:'Kazandın',got:'Alındı',
   freezeGo:'Seri koruması hazır.',energyGo:'Enerjin doldu.',need:'Biraz daha Pırıltı gerekiyor. Ders bitirerek kazanabilirsin.',
   lockedHow:'Nasıl kazanılır?'},
  en:{boosts:'Boosts',boostsNote:'Spend Sparkles on things that help you learn.',freeze:'Streak freeze',freezeD:'A missed day won’t break your streak. You can hold up to 2.',freezeMax:'Max 2',freezeHave:n=>'You have '+n,
   energy:'Refill energy',energyD:'Your energy fills up to 30 at once, so you can keep learning.',energyFull:'Energy is full',energyPrem:'Premium: unlimited',
   xp:'Double XP',xpD:'Earn twice the XP from lessons for '+XP_MIN+' minutes.',xpOn:m=>'On · '+m+' min',xpGo:'Double XP is on! Twice the XP for '+XP_MIN+' minutes.',
   showcase:'Weekly Showcase',showcaseNote:'3 new pieces every week, '+SHOW_OFF+'% off.',left:(d,h)=>(d?d+'d ':'')+h+'h',bg:'Background',fr:'Frame',ac:'Badge',
   ownedAll:'You own everything in the showcase. New pieces arrive next week.',bought:'Added to your wardrobe.',wear:'Open wardrobe',
   earn:'Earn by learning',earnNote:'These are never sold; you earn them by learning.',earned:'Earned',got:'Owned',
   freezeGo:'Streak freeze ready.',energyGo:'Energy refilled.',need:'You need a few more Sparkles. Finish lessons to earn them.',lockedHow:'How to earn'},
  de:{boosts:'Booster',boostsNote:'Gib Funkeln für Dinge aus, die dir beim Lernen helfen.',freeze:'Serienschutz',freezeD:'Ein verpasster Tag bricht deine Serie nicht. Du kannst bis zu 2 haben.',freezeMax:'Max. 2',freezeHave:n=>'Du hast '+n,
   energy:'Energie auffüllen',energyD:'Deine Energie füllt sich sofort auf 30, du lernst weiter.',energyFull:'Energie ist voll',energyPrem:'Premium: unbegrenzt',
   xp:'Doppel-XP',xpD:XP_MIN+' Minuten lang doppelte XP aus Lektionen.',xpOn:m=>'Aktiv · '+m+' Min.',xpGo:'Doppel-XP ist an! '+XP_MIN+' Minuten doppelte XP.',
   showcase:'Wochenauslage',showcaseNote:'Jede Woche 3 neue Teile, '+SHOW_OFF+' % günstiger.',left:(d,h)=>(d?d+' T ':'')+h+' Std',bg:'Hintergrund',fr:'Rahmen',ac:'Abzeichen',
   ownedAll:'Du hast alles aus der Auslage. Nächste Woche kommt Neues.',bought:'Zur Garderobe hinzugefügt.',wear:'Garderobe öffnen',
   earn:'Durch Lernen verdienen',earnNote:'Diese werden nie verkauft; du verdienst sie durchs Lernen.',earned:'Verdient',got:'Im Besitz',
   freezeGo:'Serienschutz bereit.',energyGo:'Energie aufgefüllt.',need:'Dir fehlen noch Funkeln. Schließe Lektionen ab, um sie zu verdienen.',lockedHow:'So verdienst du es'},
  fr:{boosts:'Boosts',boostsNote:'Dépense tes Éclats pour ce qui t’aide à apprendre.',freeze:'Protection de série',freezeD:'Un jour manqué ne casse pas ta série. Tu peux en garder 2.',freezeMax:'Max 2',freezeHave:n=>'Tu en as '+n,
   energy:'Recharger l’énergie',energyD:'Ton énergie remonte à 30 tout de suite pour continuer.',energyFull:'Énergie pleine',energyPrem:'Premium : illimitée',
   xp:'XP double',xpD:'Deux fois plus d’XP en leçon pendant '+XP_MIN+' minutes.',xpOn:m=>'Actif · '+m+' min',xpGo:'XP double activé ! '+XP_MIN+' minutes d’XP double.',
   showcase:'Vitrine de la semaine',showcaseNote:'3 nouvelles pièces chaque semaine, −'+SHOW_OFF+' %.',left:(d,h)=>(d?d+' j ':'')+h+' h',bg:'Fond',fr:'Cadre',ac:'Badge',
   ownedAll:'Tu as tout ce qui est en vitrine. Du nouveau arrive la semaine prochaine.',bought:'Ajouté à ta garde-robe.',wear:'Ouvrir la garde-robe',
   earn:'À gagner en apprenant',earnNote:'Jamais en vente : ils se gagnent en apprenant.',earned:'Gagné',got:'Possédé',
   freezeGo:'Protection de série prête.',energyGo:'Énergie rechargée.',need:'Il te manque quelques Éclats. Termine des leçons pour en gagner.',lockedHow:'Comment le gagner'},
  ar:{boosts:'المعزِّزات',boostsNote:'أنفق بريقك على ما يساعدك على التعلّم.',freeze:'حماية السلسلة',freezeD:'لن ينقطع تتابعك إذا فاتك يوم. يمكنك الاحتفاظ باثنتين.',freezeMax:'الحد 2',freezeHave:n=>'لديك '+n,
   energy:'ملء الطاقة',energyD:'تمتلئ طاقتك إلى 30 فورًا لتواصل التعلّم.',energyFull:'الطاقة ممتلئة',energyPrem:'بريميوم: بلا حدود',
   xp:'نقاط خبرة مضاعفة',xpD:'ضعف نقاط الخبرة من الدروس لمدة '+XP_MIN+' دقيقة.',xpOn:m=>'مفعّل · '+m+' د',xpGo:'تم تفعيل المضاعفة! ضعف النقاط لمدة '+XP_MIN+' دقيقة.',
   showcase:'واجهة الأسبوع',showcaseNote:'3 قطع جديدة كل أسبوع بخصم '+SHOW_OFF+'٪.',left:(d,h)=>(d?d+' ي ':'')+h+' س',bg:'خلفية',fr:'إطار',ac:'شارة',
   ownedAll:'لديك كل ما في الواجهة. قطع جديدة الأسبوع القادم.',bought:'أُضيف إلى خزانتك.',wear:'افتح الخزانة',
   earn:'اكسبها بالتعلّم',earnNote:'هذه لا تُباع؛ تُكسب بالتعلّم فقط.',earned:'مكتسبة',got:'لديك',
   freezeGo:'حماية السلسلة جاهزة.',energyGo:'امتلأت طاقتك.',need:'تحتاج إلى بعض البريق. أنهِ دروسًا لتكسبه.',lockedHow:'كيف تُكسب'}
 };
 const x=()=>X[lang()]||X.tr;
 const SHIELD='<svg viewBox="0 0 48 48" aria-hidden="true"><defs><linearGradient id="mkSh" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#bfe8ff"/><stop offset="1" stop-color="#4aa3e8"/></linearGradient></defs><path d="M24 4l16 6v12c0 11-7 19-16 22C15 41 8 33 8 22V10z" fill="url(#mkSh)" stroke="#1d5f9c" stroke-width="2" stroke-linejoin="round"/><path d="M24 14v20M15.5 19l17 10M32.5 19l-17 10" stroke="#fff" stroke-width="2.6" stroke-linecap="round"/><circle cx="24" cy="24" r="2.6" fill="#fff"/></svg>';
 const BOLT='<svg viewBox="0 0 48 48" aria-hidden="true"><defs><linearGradient id="mkBo" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff1a6"/><stop offset="1" stop-color="#f5a623"/></linearGradient></defs><circle cx="24" cy="24" r="19" fill="#2a3f8f" stroke="#ffd978" stroke-width="2"/><path d="M27 7L13 27h10l-3 14 15-21H25z" fill="url(#mkBo)" stroke="#9a5a0c" stroke-width="1.6" stroke-linejoin="round"/></svg>';
 const XP2='<svg viewBox="0 0 48 48" aria-hidden="true"><defs><linearGradient id="mkXp" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d9c2ff"/><stop offset="1" stop-color="#8a5cf6"/></linearGradient></defs><path d="M24 3l5.6 11.6 12.6 1.8-9.1 8.9 2.2 12.6L24 32l-11.3 5.9 2.2-12.6-9.1-8.9 12.6-1.8z" fill="url(#mkXp)" stroke="#4b2a9c" stroke-width="1.8" stroke-linejoin="round"/><text x="24" y="27.5" text-anchor="middle" font-family="system-ui,sans-serif" font-weight="900" font-size="11" fill="#fff">2×</text></svg>';
 const boostLeft=()=>{const u=Number(mmeta().xpUntil)||0;return Math.max(0,Math.ceil((u-Date.now())/60000))};
 const isPrem=()=>{try{return !!(window.DEEN_SUBSCRIBE&&DEEN_SUBSCRIBE.isActive&&DEEN_SUBSCRIBE.isActive())||!!app().premium}catch(_){return !!app().premium}};
 function boostState(k){
  const st=app(),L=x();
  if(k==='freeze'){const n=Number(st.streakMeta&&st.streakMeta.streakFreeze)||0;return{off:n>=2,tag:n?L.freezeHave(n):'',why:L.freezeMax}}
  if(k==='energy'){if(isPrem())return{off:true,tag:L.energyPrem,why:L.energyPrem};const full=(Number(st.energy)||0)>=ENERGY_MAX;return{off:full,tag:Math.round(Number(st.energy)||0)+'/'+ENERGY_MAX,why:L.energyFull}}
  const m=boostLeft();return{off:m>0,tag:m?L.xpOn(m):'',why:L.xpOn(m),on:m>0};
 }
 const BOOSTS=[{k:'freeze',icon:SHIELD,price:FREEZE_PRICE,r:'rare'},{k:'energy',icon:BOLT,price:ENERGY_PRICE,r:'common'},{k:'xp',icon:XP2,price:XP_PRICE,r:'epic'}];
 function buyBoost(k){
  const st=app(),L=x(),b=BOOSTS.find(z=>z.k===k),s=boostState(k);
  if(!b)return{error:'?'};if(s.off)return{error:s.why};
  if((Number(st.currency)||0)<b.price)return{error:L.need};
  st.currency=Math.max(0,(Number(st.currency)||0)-b.price);
  if(k==='freeze'){st.streakMeta=st.streakMeta||{};st.streakMeta.streakFreeze=(Number(st.streakMeta.streakFreeze)||0)+1}
  else if(k==='energy')st.energy=ENERGY_MAX;
  else{const mm=mmeta();mm.xpUntil=Math.max(Date.now(),Number(mm.xpUntil)||0)+XP_MIN*60000}
  const mm=mmeta();mm.history.push({at:Date.now(),boost:k,price:b.price});mm.history=mm.history.slice(-60);
  try{saveState()}catch(_){}try{updateUI()}catch(_){}
  if(k==='xp')xpChip();
  return{ok:true,msg:k==='freeze'?L.freezeGo:k==='energy'?L.energyGo:L.xpGo};
 }
 // Double XP: lessons' XP goes through the engine's award(); while the boost runs, it counts twice.
 function wrapAward(){
  try{const a=window.award;if(typeof a!=='function'||a.__mkBoost)return!!(a&&a.__mkBoost);
   const w=function(v){const n=Math.max(0,Math.round(Number(v)||0));return a.call(this,(Number(mmeta().xpUntil)||0)>Date.now()?n*2:n)};
   w.__mkBoost=true;window.award=w;return true}catch(_){return false}
 }
 // While double XP runs, a small chip on every screen (home, lessons, review) shows it and the minutes left.
 let xpChipEl=null;
 function xpChip(){
  const m=boostLeft();
  if(!m){if(xpChipEl){xpChipEl.remove();xpChipEl=null}return}
  if(!xpChipEl||!xpChipEl.isConnected){xpChipEl=document.createElement('div');xpChipEl.className='mk-xpchip';xpChipEl.setAttribute('role','status');document.body.append(xpChipEl)}
  const L=x(),txt='2× XP · '+L.xpOn(m).split('·').pop().trim();
  if(xpChipEl.dataset.t!==txt){xpChipEl.dataset.t=txt;xpChipEl.innerHTML=XP2+'<b>'+esc(txt)+'</b>';xpChipEl.setAttribute('aria-label',L.xp+': '+txt);if(lang()==='ar')xpChipEl.dir='rtl'}
 }
 // Showcase: 3 pieces per ISO week, the same for everyone; owned or earn-only pieces are skipped.
 const weekKey=()=>{const d=new Date(),u=Date.UTC(d.getFullYear(),d.getMonth(),d.getDate()),wd=(new Date(u).getUTCDay()+6)%7;return Math.floor((u-wd*864e5)/(7*864e5))};
 const hash=s=>{let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return h>>>0};
 const cat=()=>{try{return (window.DEEN_COMPANIONS&&DEEN_COMPANIONS.catalog)?DEEN_COMPANIONS.catalog():[]}catch(_){return[]}};
 function showcase(){
  const w=weekKey(),all=cat().filter(i=>!i.reward&&Number(i.cost)>0);
  const pick=all.slice().sort((p,q)=>hash(p.id+':'+w)-hash(q.id+':'+w));
  const out=[],kinds=new Set();
  for(const i of pick){if(out.length>=3)break;if(kinds.has(i.kind)&&pick.some(j=>!kinds.has(j.kind)&&!out.includes(j)))continue;out.push(i);kinds.add(i.kind)}
  while(out.length<3&&out.length<pick.length){const n=pick.find(j=>!out.includes(j));if(!n)break;out.push(n)}
  return out.map(i=>({...i,price:Math.max(5,Math.round(i.cost*(1-(SHOW_OFF+(isPrem()?10:0))/100)/5)*5)})).sort((p,q)=>p.price-q.price);
 }
 const weekLeft=()=>{const n=new Date(),m=new Date(n);m.setHours(0,0,0,0);m.setDate(m.getDate()+((8-m.getDay())%7||7));const h=Math.max(0,Math.floor((m-n)/36e5));return x().left(Math.floor(h/24),h%24)};
 // Pieces are shown on the player's own companion: the animal stands on a background, wears a frame, or holds the badge.
 const petBody=()=>'<img class="mk-cos-body" src="assets/companions/outfits/'+curAnimal()+'/ot_thobe.webp" alt="" loading="lazy" decoding="async">';
 const cosArt=i=>i.kind==='bg'?'<span class="mk-cos mk-cos-bg" style="background:'+esc(i.css)+'">'+petBody()+'</span>':
  i.kind==='fr'?'<span class="mk-cos mk-cos-fr"><span class="mk-cos-ring" style="box-shadow:'+esc(i.css)+'"><img src="assets/companions/'+curAnimal()+'/'+curAnimal()+'_avatar.png" alt="" loading="lazy" decoding="async"></span></span>':
  '<span class="mk-cos mk-cos-ac">'+petBody()+'<span class="mk-cos-badge">'+i.icon+'</span></span>';
 const cosRar=i=>outfitRarity(Number(i.cost)+(i.kind==='fr'?20:0));
 function boostsHtml(){
  const L=x(),v=vt();
  return '<section class="mk-sec">'+head(v.help)+'<div class="mk-boosts">'+BOOSTS.map(b=>{const s=boostState(b.k);
   return '<button type="button" class="mk-boost'+(s.off?' off':'')+(s.on?' on':'')+'" data-boost="'+b.k+'" data-r="'+b.r+'" aria-label="'+esc(L[b.k])+'"><span class="mk-boost-ic">'+b.icon+'</span><b>'+esc(v[b.k])+'</b>'+
    (s.tag?'<em>'+esc(s.tag)+'</em>':'')+'<span class="mk-price">'+GEM+'<b>'+b.price+'</b></span></button>'}).join('')+'</div></section>';
 }
 // The city; the külliye stands in it as a quarter of its own.
 const kulliyeHtml=()=>{try{return window.DEEN_CITY?DEEN_CITY.card():''}catch(_){return ''}};
 document.addEventListener('deen:city-closed',()=>{if(isActive())render()});
 document.addEventListener('deen:kulliye-closed',()=>{if(isActive())render()});
 // Three doors to the pages with the things that are kept: animals and outfits, tesbihs, tesbih backgrounds.
 function collectionHtml(){
  const v=vt(),B=window.DEEN_TESBIH,own=(f)=>{try{const l=f();return (l.find(k=>k.inUse)||l[0]).id}catch(_){return ''}};
  const a=curAnimal(),b=ANIMALS.find(z=>z!==a)||a,img=z=>'<img src="assets/companions/'+z+'/'+z+'_avatar.png" alt="" loading="lazy" decoding="async">';
  const door=(k,art)=>'<button type="button" class="mk-door mk-door-'+k+'" data-go="'+k+'"><span>'+art+'</span><b>'+esc(v[k])+'</b></button>';
  let te='',bg='';if(B){try{te=B.art(own(()=>B.skins()))}catch(_){}try{const l=B.bgs().filter(k=>k.id!=='plain');bg=B.bgArt((l.find(k=>k.inUse)||l[1]||l[0]).id)}catch(_){}}
  return '<section class="mk-sec">'+head(v.col)+'<div class="mk-doors">'+door('animals',img(b)+img(a))+(te?door('tesbih',te):'')+(bg?door('bg',bg):'')+'</div></section>';
 }
 // Chests won in quests, the calendar and by levelling up: only shown when there is one.
 function wonHtml(){
  const sl=mmeta().slots||[],n=sl.filter(s=>!slotLeft(s)).length;if(!sl.length)return '';
  return '<section class="mk-sec"><button type="button" class="mk-won" data-go="quests">'+sl.slice(0,3).map(s=>chestImg(s.r)).join('')+'<b>'+esc(vt().won)+'</b>'+(n?'<i class="mk-dot">'+n+'</i>':'')+'<em aria-hidden="true">›</em></button></section>';
 }
 function showcaseHtml(){
  const L=x(),T0=t(),items=showcase();if(!items.length)return'';
  return '<section class="mk-sec">'+banner(L.showcase,'<span class="mk-timer">'+CLOCK+'<b>'+esc(weekLeft())+'</b></span>')+'<p class="mk-note">'+esc(L.showcaseNote)+'</p><div class="mk-grid mk-show">'+
   items.map(i=>{const r=cosRar(i);return '<button type="button" class="mk-card mk-cosc'+(i.owned?' got':'')+'" data-show="'+esc(i.id)+'" data-r="'+r+'" aria-label="'+esc(i.name)+'">'+
    (i.owned?'<span class="mk-owned">✓ '+esc(L.got)+'</span>':'<span class="mk-sale">-'+pct(SHOW_OFF)+'</span>')+
    '<span class="mk-card-in">'+cosArt(i)+'<span class="mk-rar">'+esc(L[i.kind])+'</span></span><span class="mk-name">'+esc(i.name)+'</span>'+
    (i.owned?'<span class="mk-price chestonly">'+esc(L.got)+'</span>':'<span class="mk-price"><s>'+i.cost+'</s>'+GEM+'<b>'+i.price+'</b></span>')+'</button>'}).join('')+'</div></section>';
 }
 // Prayer-bead looks (tesbih-1): colour and material only; the counter and the dhikr are the same with every set.
 const TES_T={tr:['Tesbihler','Sadece görünüm: zikir her tesbihte aynıdır.','Tesbihi aç'],en:['Prayer beads','Looks only: the dhikr is the same with every set.','Open the beads'],
  de:['Gebetsketten','Nur das Aussehen: der Dhikr ist bei jeder Kette gleich.','Kette öffnen'],fr:['Chapelets','Apparence seulement : le dhikr est le même avec chaque chapelet.','Ouvrir le chapelet'],
  ar:['المسابح','المظهر فقط: الذكر واحد مع كل مسبحة.','افتح المسبحة']};
 function tesbihHtml(){const B=window.DEEN_TESBIH;if(!B)return'';const L=x(),Tt=TES_T[lang()]||TES_T.tr;let list=[];try{list=B.skins()}catch(_){return''}
  return '<section class="mk-sec mk-grid3">'+head('','<button type="button" class="mk-tes-open" data-tesopen="1">'+esc(Tt[2])+'</button>')+'<p class="mk-note">'+esc(Tt[1])+'</p><div class="mk-tes-row">'+
   list.map(k=>{const st=k.inUse?'✓':k.owned?'':k.earn?'🔒':'';
    return '<button type="button" class="mk-card mk-tes'+(k.owned?' got':'')+'" data-tes="'+esc(k.id)+'" data-r="'+k.r+'" aria-label="'+esc(k.name)+'">'+(st?'<span class="mk-owned">'+pics(st)+'</span>':'')+
     '<span class="mk-card-in">'+B.art(k.id)+'<span class="mk-rar">'+esc(t().rar[k.r]||k.r)+'</span></span><span class="mk-name">'+esc(k.name)+'</span>'+
     (k.owned?'<span class="mk-price chestonly">'+esc(L.got)+'</span>':k.earn?'<span class="mk-price chestonly">'+esc(B.earnText?B.earnText(k.id):'')+'</span>':'<span class="mk-price">'+GEM+'<b>'+k.price+'</b></span>')+'</button>'}).join('')+'</div></section>'}
 function openTes(id){const B=window.DEEN_TESBIH,L=x();if(!B)return;const k=B.skins().find(z=>z.id===id);if(!k)return;
  if(k.owned){B.use(id);B.open();return}
  openBuy({kind:'tes',r:k.r,name:k.name,desc:B.only(),art:B.art(id),badge:t().rar[k.r]||'',price:k.price,off:!!k.earn,offText:B.earnText?B.earnText(id):'',buy:()=>{const r=B.buy(id);return r.ok?{ok:true,msg:r.msg}:{error:r.error}}})}
 // Tesbih backgrounds (tesbih-3): scenes that grow as the dhikr goes on; three are free, the rest cost Sparkles.
 const TBG_T={tr:['Tesbih arka planları','Zikir ilerledikçe manzara değişir.','Arka planı seç'],en:['Tesbih backgrounds','The scene changes as your dhikr goes on.','Choose a background'],
  de:['Tesbih-Hintergründe','Die Szene verändert sich mit deinem Dhikr.','Hintergrund wählen'],fr:['Fonds du chapelet','La scène change au fil de ton dhikr.','Choisir un fond'],
  ar:['خلفيات المسبحة','يتغير المشهد مع تقدّم ذكرك.','اختر خلفية']};
 function tesbihBgHtml(){const B=window.DEEN_TESBIH;if(!B||!B.bgs)return'';const L=x(),Tt=TBG_T[lang()]||TBG_T.tr;let list=[];try{list=B.bgs().filter(k=>k.id!=='plain')}catch(_){return''}
  return '<section class="mk-sec mk-grid3">'+head('','<button type="button" class="mk-tes-open" data-tesbgopen="1">'+esc(Tt[2])+'</button>')+'<p class="mk-note">'+esc(Tt[1])+'</p><div class="mk-tes-row">'+
   list.map(k=>{const st=k.inUse?'✓':'';
    return '<button type="button" class="mk-card mk-tes mk-tesbg'+(k.owned?' got':'')+'" data-tesbg="'+esc(k.id)+'" data-r="'+k.r+'" aria-label="'+esc(k.name)+'">'+(st?'<span class="mk-owned">'+pics(st)+'</span>':'')+
     '<span class="mk-card-in">'+B.bgArt(k.id)+'<span class="mk-rar"'+(k.free?' data-free="1"':'')+'>'+esc(k.free?t().free:(t().rar[k.r]||k.r))+'</span></span><span class="mk-name">'+esc(k.name)+'</span>'+
     (k.owned?'<span class="mk-price chestonly">'+esc(L.got)+'</span>':'<span class="mk-price">'+GEM+'<b>'+k.price+'</b></span>')+'</button>'}).join('')+'</div></section>'}
 function openTesBg(id){const B=window.DEEN_TESBIH;if(!B)return;const k=B.bgs().find(z=>z.id===id);if(!k)return;
  if(k.owned){B.useBg(id);B.open();return}
  openBuy({kind:'tes',r:k.r,name:k.name,desc:B.bgOnly(),art:B.bgArt(id),badge:t().rar[k.r]||'',price:k.price,off:false,offText:'',buy:()=>{const r=B.buyBg(id);return r.ok?{ok:true,msg:r.msg}:{error:r.error}}})}
 function earnHtml(){
  const L=x(),items=cat().filter(i=>i.reward&&i.id!=='fr_premium');if(!items.length)return'';
  return '<section class="mk-sec">'+banner(L.earn)+'<p class="mk-note">'+esc(L.earnNote)+'</p><div class="mk-earnlist">'+items.map(i=>{const done=i.earned||i.owned,p=Math.max(0,Math.min(100,Math.round(100*i.now/Math.max(1,i.need))));
   return '<div class="mk-earnrow'+(done?' done':'')+'"><span class="mk-earnart">'+cosArt(i)+'</span><span class="mk-earntx"><b>'+esc(i.name)+'</b><small>'+esc(i.req)+'</small>'+
    '<i class="mk-bar"><em style="width:'+(done?100:p)+'%"></em></i></span><span class="mk-earnst">'+(done?'✓ '+esc(L.earned):esc(Math.min(i.now,i.need)+'/'+i.need))+'</span></div>'}).join('')+'</div></section>';
 }
 // A small buy sheet for a boost or a showcase piece (the chest sheet stays as it is).
 function openBuy(o){
  closeSheet();const L=x(),T0=t();
  const s=document.createElement('div');s.className='mk-sheet';s.setAttribute('role','dialog');s.setAttribute('aria-modal','true');s.setAttribute('aria-label',o.name);if(lang()==='ar')s.dir='rtl';
  s.innerHTML='<div class="mk-sheet-back"></div><div class="mk-sheet-card" data-r="'+o.r+'"><button type="button" class="mk-sheet-x" aria-label="'+esc(T0.close)+'">×</button>'+
   '<div class="mk-sheet-art mk-sheet-art-'+o.kind+'" data-r="'+o.r+'"><span class="mk-sheet-rays"></span>'+o.art+'</div>'+
   (o.badge?'<span class="mk-rar big" data-r="'+o.r+'">'+esc(o.badge)+'</span>':'')+'<h3>'+esc(o.name)+'</h3><p>'+esc(o.desc)+'</p>'+
   '<button type="button" class="mk-buy live'+(o.off?' done':'')+'"><span class="mk-buy-in">'+(o.off?esc(o.offText):(o.old?'<s>'+o.old+'</s>':'')+GEM+'<b>'+o.price+'</b>')+'</span></button></div>';
  (document.getElementById('phone')||document.body).append(s);sheet=s;
  requestAnimationFrame(()=>requestAnimationFrame(()=>s.classList.add('in')));
  s.querySelector('.mk-sheet-back').addEventListener('click',closeSheet);s.querySelector('.mk-sheet-x').addEventListener('click',closeSheet);
  s.querySelector('.mk-buy').addEventListener('click',()=>{haptic('tap');const b=s.querySelector('.mk-buy');const nope=msg=>{b.classList.remove('nope');void b.offsetWidth;b.classList.add('nope');toast(msg)};
   if(o.off)return nope(o.offText);const res=o.buy();if(!res||res.error)return nope(res&&res.error||L.need);
   haptic('success');snd('success');closeSheet();toast(res.msg);setTimeout(()=>{if(isActive())render()},200)});

 }
 function openBoost(k){const L=x(),b=BOOSTS.find(z=>z.k===k),s=boostState(k);if(!b)return;
  openBuy({kind:'boost',r:b.r,name:L[k],desc:L[k+'D'],art:'<span class="mk-sheet-boost">'+b.icon+'</span>',badge:s.tag,price:b.price,off:s.off,offText:s.why,buy:()=>buyBoost(k)})}
 function openShow(id){const L=x(),i=showcase().find(z=>z.id===id);if(!i)return;
  openBuy({kind:'cos',r:cosRar(i),name:i.name,desc:L[i.kind],art:cosArt(i),badge:'-'+pct(SHOW_OFF),price:i.price,old:i.cost,off:i.owned,offText:L.got,
   buy:()=>{if((Number(app().currency)||0)<i.price)return{error:L.need};let ok=false;try{ok=DEEN_COMPANIONS.buyItem(i.id,i.price)}catch(_){}return ok?{ok:true,msg:L.bought}:{error:L.need}}})}

 // ---- market-5: weekly pack, today's earnings, daily quests, 7-day calendar, chest slots and the Premium shelf ----
 // Everything is paid with Sparkles earned in the game or by finishing lessons; nothing here is sold for real money.
 // Chest slots fill from quests, the calendar, levels and the Premium shelf; a chest opens after a few more lessons.
 const SLOT_MAX=4,SLOT_NEED={common:1,rare:2,epic:3,legendary:4},PACK_PRICE=120,PACK_XP_MIN=30;
 const CAL=[{k:'sp',n:5},{k:'sp',n:5},{k:'freeze'},{k:'sp',n:10},{k:'xp',n:PACK_XP_MIN},{k:'sp',n:15},{k:'chest',r:'epic'}];
 const QUESTS=[{id:'l1',need:1,by:'lessons',rw:{k:'sp',n:5}},{id:'pf',need:1,by:'perfect',rw:{k:'sp',n:10}},{id:'l3',need:3,by:'lessons',rw:{k:'chest',r:'common'}}];
 const Y={
  tr:{pack:'Haftalık Paket',packD:'Nadir sandık, 1 seri koruması ve '+PACK_XP_MIN+' dk Çift XP',packVal:n=>n+' Pırıltı değerinde',packOnce:'Haftada 1 kez',packGot:'Bu haftanın paketini aldın',packGo:'Paket açıldı!',
   earnT:'Bugünkü kazanç',earnLeft:n=>n>0?n+' Pırıltı daha kazanabilirsin':'Bugünkü ders Pırıltı’sının hepsini topladın',noSp:'Pırıltı’n yetmiyor. Bir ders bitir, Pırıltı kazan.',goLesson:'Derse git',
   quests:'Günlük görevler',q:{l1:'1 ders bitir',pf:'Bir dersi hatasız bitir',l3:'3 ders bitir'},claim:'AL',claimed:'Alındı',
   cal:'7 günlük takvim',calDay:n=>n+'. gün',dayTasks:'Günlük görevler',calToday:'Bugünün ödülü hazır',calDone:'Yarın yine gel',calNote:'Bir gün kaçırırsan takvim sıfırlanmaz, kaldığın yerden devam eder.',
   slots:'Sandık yuvaları',slotLeft:n=>n+' ders kaldı',slotOpen:'AÇ!',slotEmpty:'Görevle dolar',slotFull:'Yuvalar dolu; bu sandık Pırıltı olarak verildi.',slotAdded:'Sandığın Market’te seni bekliyor.',
   prem:'Premium rafı',premChest:'Aylık Destansı sandık',premOff:'Vitrinde ek %10',premFrame:'Premium çerçevesi',premGo:'Premium’a geç',premSoon:'Premium yakında',premTaken:'Bu ayın sandığını aldın',
   rwSp:n=>'+'+n+' Pırıltı',rwFreeze:'Seri koruması',rwXp:n=>n+' dk Çift XP',rwChest:r=>({common:'Sıradan',rare:'Nadir',epic:'Destansı',legendary:'Efsanevi'}[r])+' sandık'},
  en:{pack:'Weekly Pack',packD:'Rare chest, 1 streak freeze and '+PACK_XP_MIN+' min of double XP',packVal:n=>'Worth '+n+' Sparkles',packOnce:'Once a week',packGot:'You got this week’s pack',packGo:'Pack opened!',
   earnT:'Today’s earnings',earnLeft:n=>n>0?'You can earn '+n+' more Sparkles':'You collected all of today’s lesson Sparkles',noSp:'Not enough Sparkles. Finish a lesson to earn some.',goLesson:'Go to lesson',
   quests:'Daily quests',q:{l1:'Finish 1 lesson',pf:'Finish a lesson with no mistakes',l3:'Finish 3 lessons'},claim:'CLAIM',claimed:'Claimed',
   cal:'7-day calendar',calDay:n=>'Day '+n,dayTasks:'Daily tasks',calToday:'Today’s reward is ready',calDone:'Come back tomorrow',calNote:'Miss a day and the calendar doesn’t reset; you carry on where you left off.',
   slots:'Chest slots',slotLeft:n=>n+(n===1?' lesson left':' lessons left'),slotOpen:'OPEN!',slotEmpty:'Filled by quests',slotFull:'Slots are full; this chest was given as Sparkles.',slotAdded:'Added to your chest slots.',
   prem:'Premium shelf',premChest:'Monthly Epic chest',premOff:'Extra 10% in the showcase',premFrame:'Premium frame',premGo:'Go Premium',premSoon:'Premium coming soon',premTaken:'You took this month’s chest',
   rwSp:n=>'+'+n+' Sparkles',rwFreeze:'Streak freeze',rwXp:n=>n+' min double XP',rwChest:r=>({common:'Common',rare:'Rare',epic:'Epic',legendary:'Legendary'}[r])+' chest'},
  de:{pack:'Wochenpaket',packD:'Seltene Truhe, 1 Serienschutz und '+PACK_XP_MIN+' Min. Doppel-XP',packVal:n=>n+' Funkeln wert',packOnce:'1× pro Woche',packGot:'Du hast das Paket dieser Woche',packGo:'Paket geöffnet!',
   earnT:'Heutige Funkeln',earnLeft:n=>n>0?'Du kannst noch '+n+' Funkeln verdienen':'Du hast alle Lektions-Funkeln von heute',noSp:'Nicht genug Funkeln. Schließe eine Lektion ab.',goLesson:'Zur Lektion',
   quests:'Tagesaufgaben',q:{l1:'1 Lektion abschließen',pf:'Eine Lektion fehlerfrei abschließen',l3:'3 Lektionen abschließen'},claim:'HOLEN',claimed:'Abgeholt',
   cal:'7-Tage-Kalender',calDay:n=>'Tag '+n,dayTasks:'Tagesaufgaben',calToday:'Die Belohnung von heute ist bereit',calDone:'Komm morgen wieder',calNote:'Verpasst du einen Tag, beginnt der Kalender nicht von vorn.',
   slots:'Truhenplätze',slotLeft:n=>'Noch '+n+(n===1?' Lektion':' Lektionen'),slotOpen:'ÖFFNEN!',slotEmpty:'Füllt sich durch Aufgaben',slotFull:'Alle Plätze belegt; die Truhe wurde als Funkeln gegeben.',slotAdded:'Zu deinen Truhenplätzen hinzugefügt.',
   prem:'Premium-Regal',premChest:'Monatliche epische Truhe',premOff:'Extra 10 % in der Auslage',premFrame:'Premium-Rahmen',premGo:'Premium holen',premSoon:'Premium kommt bald',premTaken:'Truhe dieses Monats abgeholt',
   rwSp:n=>'+'+n+' Funkeln',rwFreeze:'Serienschutz',rwXp:n=>n+' Min. Doppel-XP',rwChest:r=>({common:'Gewöhnliche',rare:'Seltene',epic:'Epische',legendary:'Legendäre'}[r])+' Truhe'},
  fr:{pack:'Pack de la semaine',packD:'Coffre rare, 1 protection de série et '+PACK_XP_MIN+' min d’XP double',packVal:n=>'Vaut '+n+' Éclats',packOnce:'1× par semaine',packGot:'Tu as pris le pack de la semaine',packGo:'Pack ouvert !',
   earnT:'Gains du jour',earnLeft:n=>n>0?'Tu peux encore gagner '+n+' Éclats':'Tu as tous les Éclats de leçon du jour',noSp:'Pas assez d’Éclats. Termine une leçon pour en gagner.',goLesson:'Aller à la leçon',
   quests:'Quêtes du jour',q:{l1:'Termine 1 leçon',pf:'Termine une leçon sans faute',l3:'Termine 3 leçons'},claim:'PRENDRE',claimed:'Pris',
   cal:'Calendrier de 7 jours',calDay:n=>'Jour '+n,dayTasks:'Tâches du jour',calToday:'La récompense du jour est prête',calDone:'Reviens demain',calNote:'Un jour manqué ne remet pas le calendrier à zéro.',
   slots:'Emplacements de coffre',slotLeft:n=>'Encore '+n+(n===1?' leçon':' leçons'),slotOpen:'OUVRIR !',slotEmpty:'Rempli par les quêtes',slotFull:'Emplacements pleins ; ce coffre est donné en Éclats.',slotAdded:'Ajouté à tes emplacements.',
   prem:'Rayon Premium',premChest:'Coffre épique du mois',premOff:'−10 % de plus en vitrine',premFrame:'Cadre Premium',premGo:'Passer à Premium',premSoon:'Premium bientôt',premTaken:'Coffre du mois déjà pris',
   rwSp:n=>'+'+n+' Éclats',rwFreeze:'Protection de série',rwXp:n=>n+' min d’XP double',rwChest:r=>'Coffre '+({common:'commun',rare:'rare',epic:'épique',legendary:'légendaire'}[r])},
  ar:{pack:'حزمة الأسبوع',packD:'صندوق نادر وحماية سلسلة و'+PACK_XP_MIN+' دقيقة نقاط مضاعفة',packVal:n=>'بقيمة '+n+' بريق',packOnce:'مرة في الأسبوع',packGot:'حصلت على حزمة هذا الأسبوع',packGo:'فُتحت الحزمة!',
   earnT:'مكاسب اليوم',earnLeft:n=>n>0?'يمكنك كسب '+n+' بريقًا إضافيًا':'جمعت كل بريق دروس اليوم',noSp:'بريقك لا يكفي. أنهِ درسًا لتكسب.',goLesson:'إلى الدرس',
   quests:'مهام اليوم',q:{l1:'أنهِ درسًا واحدًا',pf:'أنهِ درسًا بلا أخطاء',l3:'أنهِ 3 دروس'},claim:'خذ',claimed:'أُخذت',
   cal:'تقويم 7 أيام',calDay:n=>'اليوم '+n,dayTasks:'مهام اليوم',calToday:'مكافأة اليوم جاهزة',calDone:'عُد غدًا',calNote:'إذا فاتك يوم لا يبدأ التقويم من جديد.',
   slots:'خانات الصناديق',slotLeft:n=>'بقي '+DEEN_AR(n,'درس'),slotOpen:'افتح!',slotEmpty:'تمتلئ بالمهام',slotFull:'الخانات ممتلئة؛ أُعطي الصندوق بريقًا.',slotAdded:'أُضيف إلى خاناتك.',
   prem:'رف بريميوم',premChest:'صندوق ملحمي شهري',premOff:'خصم إضافي 10٪ في الواجهة',premFrame:'إطار بريميوم',premGo:'اشترك في بريميوم',premSoon:'بريميوم قريبًا',premTaken:'أخذت صندوق هذا الشهر',
   rwSp:n=>'+'+n+' بريق',rwFreeze:'حماية السلسلة',rwXp:n=>n+' دقيقة نقاط مضاعفة',rwChest:r=>'صندوق '+({common:'عادي',rare:'نادر',epic:'ملحمي',legendary:'أسطوري'}[r])}
 };
 const y=()=>Y[lang()]||Y.tr;
 const chestOf=r=>CHESTS.find(c=>c.r===r)||CHESTS[0];
 const chestImg=r=>'<img src="assets/design/market/chest-'+r+'.webp" alt="" loading="lazy" decoding="async">';
 const month=()=>today().slice(0,7);
 function dayStats(){const mm=mmeta();healDays(mm);if(mm.day&&usedDay(mm.day.date))return mm.day;const old=mm.day;mm.day={date:today(),n:0,perfect:0,q:{}};if(old)leftOver(old);return mm.day}
 // What was earned yesterday and never collected is not lost: it is handed over in the morning.
 const LEFT={tr:'Dünkü ödüllerin eklendi',en:'Yesterday’s rewards were added',de:'Deine Belohnungen von gestern sind da',fr:'Tes récompenses d’hier ont été ajoutées',ar:'أُضيفت مكافآت الأمس'};
 function leftOver(o){let n=0;for(const q of QUESTS){if(o.q?.[q.id])continue;if((q.by==='perfect'?Number(o.perfect)||0:Number(o.n)||0)>=q.need){(o.q=o.q||{})[q.id]=1;try{give(q.rw,'quest');n++}catch(_){}}}if(n){saveAll();setTimeout(()=>{try{toast(LEFT[lang()]||LEFT.tr);dayCard();gemPill()}catch(_){}},2500)}}
 const lessonsDone=()=>Number(mmeta().lessonsDone)||0;
 // Half of the answers right is a pass; below it a lesson gives no Sparkles and does not count for quests.
 const failed=h=>{const n=Number(h.total)||0;return n>0&&Number.isFinite(Number(h.correct))&&Number(h.correct)/n<.5};
 // Surah and Arabic lessons keep no question history: the first time each is finished counts like a lesson.
 function sideLesson(first){if(!first)return 0;const st=app(),mm=mmeta();countLessons([{total:5,correct:5,perfect:false,side:true}]);
  const e=mm.earn=mm.earn&&usedDay(mm.earn.date)?mm.earn:{date:today(),n:0},g=Math.max(0,Math.min(LESSON_SP,DAILY_SP_CAP-(Number(e.n)||0)));
  if(g){e.n=(Number(e.n)||0)+g;st.currency=Math.max(0,(Number(st.currency)||0)+g)}return g}
 // Counts finished lessons (5+ questions) for quests and chest slots; called with the lessons payLessons just found.
 function countLessons(fresh){const mm=mmeta(),d=dayStats();for(const h of fresh){if((Number(h.total)||0)<5||failed(h))continue;mm.lessonsDone=lessonsDone()+1;d.n++;if(h.perfect)d.perfect++;
  const w=weekStats(),rev=!!h.review||h.stage==='SMART',k=today();if(h.side)w.sd++;else if(rev)w.rv++;else w.n++;if(h.perfect&&!rev)w.pf++;if(!w.days.includes(k))w.days=w.days.concat(k).slice(-7)}}
 // ---- Weekly goals: three of them, another set each week (the same for everyone), and a chest for all three ----
 const WEEKLY={l12:{need:12,of:w=>w.n,sp:25},l10:{need:10,of:w=>w.n,sp:25},pf4:{need:4,of:w=>w.pf,sp:20},rv5:{need:5,of:w=>w.rv,sp:20},sd3:{need:3,of:w=>w.sd,sp:20},d5:{need:5,of:w=>w.days.length,sp:20}},
  SETS=[['l12','pf4','d5'],['l10','rv5','sd3'],['l10','pf4','rv5'],['l12','sd3','d5']],WEEK_CHEST='rare';
 const weekSet=(w=weekKey())=>SETS[((w%SETS.length)+SETS.length)%SETS.length];
 function weekStats(){const mm=mmeta(),k=weekKey();if(mm.wk&&Number(mm.wk.w)>k+1)mm.wk.w=k; /* a wrong clock put right */if(!(mm.wk&&typeof mm.wk==='object'&&Number(mm.wk.w)>=k))mm.wk={w:k,n:0,pf:0,sd:0,rv:0,days:[],q:{}};return mm.wk}
 const weekHave=(id,w=weekStats())=>Math.min(WEEKLY[id].need,WEEKLY[id].of(w));
 function claimWeek(id){const w=weekStats(),set=weekSet(w.w);
  if(id==='all'){if(w.q.all||!set.every(k=>w.q[k]))return null;w.q.all=1;const m=give({k:'chest',r:WEEK_CHEST},'week');saveAll();return m}
  if(!set.includes(id)||w.q[id]||weekHave(id,w)<WEEKLY[id].need)return null;w.q[id]=1;const m=give({k:'sp',n:WEEKLY[id].sp},'week');saveAll();return m}
 const W_T={tr:{t:'Haftanın hedefleri',all:'Üçünü de topla',l12:'12 ders bitir',l10:'10 ders bitir',pf4:'4 dersi hatasız bitir',rv5:'5 tekrar yap',sd3:'3 Kur’an ya da Arapça dersi bitir',d5:'5 ayrı gün çalış'},
  en:{t:'This week’s goals',all:'Collect all three',l12:'Finish 12 lessons',l10:'Finish 10 lessons',pf4:'Finish 4 lessons without mistakes',rv5:'Do 5 reviews',sd3:'Finish 3 Quran or Arabic lessons',d5:'Study on 5 different days'},
  de:{t:'Ziele der Woche',all:'Alle drei einsammeln',l12:'12 Lektionen abschließen',l10:'10 Lektionen abschließen',pf4:'4 Lektionen fehlerfrei abschließen',rv5:'5 Wiederholungen machen',sd3:'3 Koran- oder Arabisch-Lektionen abschließen',d5:'An 5 verschiedenen Tagen lernen'},
  fr:{t:'Objectifs de la semaine',all:'Récupère les trois',l12:'Termine 12 leçons',l10:'Termine 10 leçons',pf4:'Termine 4 leçons sans faute',rv5:'Fais 5 révisions',sd3:'Termine 3 leçons de Coran ou d’arabe',d5:'Étudie 5 jours différents'},
  ar:{t:'أهداف الأسبوع',all:'اجمع الثلاثة',l12:'أنهِ 12 درسًا',l10:'أنهِ 10 دروس',pf4:'أنهِ 4 دروس بلا أخطاء',rv5:'أنجز 5 مراجعات',sd3:'أنهِ 3 دروس قرآن أو عربية',d5:'ادرس في 5 أيام مختلفة'}};
 function weekHtml(){const L=y(),W=W_T[lang()]||W_T.tr,w=weekStats(),set=weekSet(w.w),got=set.filter(k=>w.q[k]).length;
  const row=(id,tx,have,need,rw,done)=>{const ready=!done&&have>=need;return '<div class="mk-quest'+(done?' done':ready?' ready':'')+'"><span class="mk-q-tx"><b>'+esc(tx)+'</b><i class="mk-bar"><em style="width:'+Math.round(100*have/need)+'%"></em></i></span><span class="mk-q-rw">'+rwArt(rw)+'</span>'+(ready?'<button type="button" class="mk-q-btn" data-week="'+id+'">'+esc(L.claim)+'</button>':'<span class="mk-q-n">'+(done?'✓':have+'/'+need)+'</span>')+'</div>'};
  return '<section class="mk-sec mk-week">'+banner(W.t,'<span class="mk-timer">'+CLOCK+'<b>'+esc(weekLeft())+'</b></span>')+'<div class="mk-quests">'+set.map(id=>row(id,W[id],weekHave(id,w),WEEKLY[id].need,{k:'sp',n:WEEKLY[id].sp},!!w.q[id])).join('')+row('all',W.all,got,3,{k:'chest',r:WEEK_CHEST},!!w.q.all)+'</div></section>'}
 // A reward from quests, the calendar, levels or the Premium shelf.
 function give(rw,src){
  const st=app(),L=y(),mm=mmeta();
  if(rw.k==='sp'){st.currency=Math.max(0,(Number(st.currency)||0)+rw.n);return L.rwSp(rw.n)}
  if(rw.k==='freeze'){st.streakMeta=st.streakMeta||{};const n=Number(st.streakMeta.streakFreeze)||0;if(n>=2){st.currency=(Number(st.currency)||0)+FREEZE_PRICE;return L.rwSp(FREEZE_PRICE)}st.streakMeta.streakFreeze=n+1;return L.rwFreeze}
  if(rw.k==='xp'){mm.xpUntil=Math.max(Date.now(),Number(mm.xpUntil)||0)+rw.n*60000;try{xpChip()}catch(_){}return L.rwXp(rw.n)}
  if(rw.k==='chest'){
   const sl=mm.slots=Array.isArray(mm.slots)?mm.slots:[];
   if(sl.length>=SLOT_MAX){const n=Math.round(chestOf(rw.r).price/2);st.currency=(Number(st.currency)||0)+n;return L.slotFull}
   sl.push({r:rw.r,base:lessonsDone(),at:Date.now(),src:src||''});return L.rwChest(rw.r)+' · '+L.slotAdded}
  return '';
 }
 const rwLabel=rw=>{const L=y();return rw.k==='sp'?L.rwSp(rw.n):rw.k==='freeze'?L.rwFreeze:rw.k==='xp'?L.rwXp(rw.n):L.rwChest(rw.r)};
 const rwArt=rw=>rw.k==='chest'?chestImg(rw.r):rw.k==='sp'?GEM+'<b>'+rw.n+'</b>':rw.k==='freeze'?SHIELD:XP2;
 const saveAll=()=>{try{saveState()}catch(_){}try{updateUI()}catch(_){}};
 // Weekly pack: once per ISO week.
 const packValue=()=>chestOf('rare').price+FREEZE_PRICE+XP_PRICE*2;
 function buyPack(){
  const st=app(),L=y(),mm=mmeta(),w=weekKey();
  if(Number(mm.packWeek)>=w)return{error:L.packGot};
  if((Number(st.currency)||0)<PACK_PRICE)return{error:x().need};
  st.currency=Math.max(0,(Number(st.currency)||0)-PACK_PRICE);mm.packWeek=w;
  give({k:'freeze'});give({k:'xp',n:PACK_XP_MIN});
  mm.history.push({at:Date.now(),pack:w,price:PACK_PRICE});mm.history=mm.history.slice(-60);
  saveAll();return{ok:true,msg:L.packGo,chest:'rare'};
 }
 function claimQuest(id){
  const q=QUESTS.find(z=>z.id===id),d=dayStats();if(!q||d.q[id])return null;
  const have=q.by==='perfect'?d.perfect:d.n;if(have<q.need)return null;
  d.q[id]=1;const msg=give(q.rw,'quest');saveAll();return msg;
 }
 function calState(){const mm=mmeta(),c=mm.cal=mm.cal&&typeof mm.cal==='object'?mm.cal:{n:0,last:''};healDays(mm);return{n:Number(c.n)||0,ready:!usedDay(c.last),c}}
 function claimCal(){const s=calState();if(!s.ready)return null;const rw=CAL[s.n%7];s.c.n=s.n+1;s.c.last=today();const msg=give(rw,'calendar');saveAll();return msg}
 function premChestTaken(){return String(mmeta().premMonth||'')>=month()}
 function claimPrem(){if(!isPrem()||premChestTaken())return null;mmeta().premMonth=month();const msg=give({k:'chest',r:'epic'},'premium');saveAll();return msg}
 const slotLeft=s=>Math.max(0,(SLOT_NEED[s.r]||1)-(lessonsDone()-(Number(s.base)||0)));
 async function openSlot(i){
  const mm=mmeta(),s=(mm.slots||[])[i];if(!s||slotLeft(s)>0||opening)return;
  const res=await buyChest({...chestOf(s.r),free:true});if(!res||res.error){toast(res&&res.error||'');return}
  mm.slots.splice(i,1);saveAll();openChest(res);
 }
 async function openFreeChest(r){const res=await buyChest({...chestOf(r),free:true});if(res&&!res.error)return openChest(res);
  // The chest could not be opened (its contents did not load): its value is given in Sparkles instead of being lost.
  const st=app();st.currency=(Number(st.currency)||0)+(chestOf(r).price||0);saveAll();render();toast(y().rwSp(chestOf(r).price||0))}
 function earnToday(){const mm=mmeta();return mm.earn&&usedDay(mm.earn.date)?Number(mm.earn.n)||0:0}
 function offerHtml(){
  const L=y(),got=Number(mmeta().packWeek)>=weekKey();
  return '<section class="mk-sec"><div class="mk-offer'+(got?' got':'')+'"><span class="mk-offer-c">'+chestImg('rare')+SHIELD+XP2+'</span><span class="mk-offer-tx"><b>'+esc(L.pack)+'</b><small>'+esc(got?L.packGot:L.packD)+(got?'':'<br>'+esc(L.packOnce+' · '+weekLeft()))+'</small></span>'+
   (got?'<span class="mk-offer-ok">✓</span>':'<button type="button" class="mk-price" data-pack="1" aria-label="'+esc(L.pack+': '+L.packD+', '+PACK_PRICE)+'"><s>'+packValue()+'</s>'+GEM+'<b>'+PACK_PRICE+'</b></button>')+'</div></section>';
 }
 function earnBarHtml(){
  const L=y(),n=earnToday(),p=Math.round(100*n/DAILY_SP_CAP),bal=Number(app().currency)||0;
  return '<section class="mk-sec mk-earnbar"><div class="mk-eb-top"><b>'+esc(L.earnT)+'</b><span>'+GEM+'<b>'+n+' / '+DAILY_SP_CAP+'</b></span></div><i class="mk-bar"><em style="width:'+p+'%"></em></i><small>'+esc(L.earnLeft(DAILY_SP_CAP-n))+'</small>'+
   (bal<FREEZE_PRICE?'<div class="mk-nosp"><span>'+esc(L.noSp)+'</span><button type="button" data-golesson="1">'+esc(L.goLesson)+'</button></div>':'')+'</section>';
 }
 function questsHtml(){
  const L=y(),d=dayStats();
  return '<section class="mk-sec">'+banner(L.quests,'<span class="mk-timer">'+CLOCK+'<b id="mkTimer2">'+countdown()+'</b></span>')+'<div class="mk-quests">'+QUESTS.map(q=>{
   const have=Math.min(q.need,q.by==='perfect'?d.perfect:d.n),done=!!d.q[q.id],ready=!done&&have>=q.need;
   return '<div class="mk-quest'+(done?' done':ready?' ready':'')+'"><span class="mk-q-tx"><b>'+esc(L.q[q.id])+'</b><i class="mk-bar"><em style="width:'+Math.round(100*have/q.need)+'%"></em></i></span>'+
    '<span class="mk-q-rw">'+rwArt(q.rw)+'</span>'+(ready?'<button type="button" class="mk-q-btn" data-quest="'+q.id+'">'+esc(L.claim)+'</button>':'<span class="mk-q-n">'+(done?'✓':have+'/'+q.need)+'</span>')+'</div>'}).join('')+'</div></section>';
 }
 function calHtml(){
  const L=y(),s=calState(),cur=s.n%7;
  return '<section class="mk-sec">'+banner(L.cal,'<span class="mk-timer"><b>'+esc(L.calDay(cur+1))+'</b></span>')+'<div class="mk-cal">'+CAL.map((rw,i)=>{
   const st=i<cur?'got':i===cur?(s.ready?'today':'wait'):'';
   return '<button type="button" class="mk-day '+st+(rw.k==='chest'?' big':'')+'" data-cal="'+i+'" aria-label="'+esc(L.calDay(i+1)+': '+rwLabel(rw))+'"><span>'+esc(L.calDay(i+1))+'</span><span class="mk-day-art">'+rwArt(rw)+'</span></button>'}).join('')+
   '</div><p class="mk-note">'+esc(s.ready?L.calToday:L.calDone)+' · '+esc(L.calNote)+'</p></section>';
 }
 function slotsHtml(){
  const L=y(),sl=mmeta().slots||[];
  return '<section class="mk-sec">'+banner(L.slots,'<span class="mk-timer"><b>'+sl.length+' / '+SLOT_MAX+'</b></span>')+'<p class="mk-note">'+esc(tabT().slotsNote)+'</p><div class="mk-slots">'+Array.from({length:SLOT_MAX},(_,i)=>{const s=sl[i];if(!s)return '<div class="mk-slot empty" role="img" aria-label="'+esc(L.slotEmpty)+'"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" aria-hidden="true"><path d="M3.5 11V9a4 4 0 0 1 4-4h9a4 4 0 0 1 4 4v2M3.5 11h6.7M13.8 11h6.7v7a1.2 1.2 0 0 1-1.2 1.2H4.7A1.2 1.2 0 0 1 3.5 18z"/><rect x="10.2" y="9.4" width="3.6" height="4.4" rx="1"/></svg></div>';
   const left=slotLeft(s);return '<button type="button" class="mk-slot'+(left?'':' ready')+'" data-slot="'+i+'" data-r="'+s.r+'"><span>'+esc(left?L.slotLeft(left):L.slotOpen)+'</span>'+chestImg(s.r)+'<small>'+esc(t().rar[s.r])+'</small></button>'}).join('')+'</div></section>';
 }
 function premHtml(){
  const L=y(),on=isPrem(),taken=premChestTaken();
  // Until sales open there is no shelf.
  if(!on&&window.DEEN_SUBSCRIBE&&DEEN_SUBSCRIBE.salesOn&&!DEEN_SUBSCRIBE.salesOn())return '';
  return '<section class="mk-sec"><div class="mk-prem'+(on?'':' locked')+'"><b class="mk-prem-t">👑 '+esc(L.prem)+'</b><div class="mk-prem-row">'+
   '<button type="button" class="mk-prem-c" data-prem="chest"'+(on&&!taken?'':' disabled')+'>'+chestImg('epic')+'<span>'+esc(L.premChest)+'</span>'+(on?'<em>'+esc(taken?L.premTaken:L.claim)+'</em>':'')+'</button>'+
   '<div class="mk-prem-c"><b class="mk-prem-pct">%10</b><span>'+esc(L.premOff)+'</span></div>'+
   '<div class="mk-prem-c"><span class="mk-cos mk-cos-fr"><span class="mk-cos-ring" style="box-shadow:0 0 0 3px #fff1b8,0 0 0 6px #e0981f,0 0 20px rgba(255,200,80,.75)"><img src="assets/companions/'+curAnimal()+'/'+curAnimal()+'_avatar.png" alt="" loading="lazy" decoding="async"></span></span><span>'+esc(L.premFrame)+'</span></div></div>'+
   (on?'':'<button type="button" class="mk-prem-go" data-prem="go">👑 '+esc(L.premGo)+'</button>')+'</div></section>';
 }

 // ---- Home: today's three quests with the 7-day calendar, and the Sparkle balance in the header ----
 function dayCard(){
  const anchor=document.getElementById('v5Return'),st=app();let el=document.getElementById('dayCard');
  if(!anchor||!st.onboarded){el?.remove();return}
  const L=y(),d=dayStats(),s=calState(),cur=s.n%7,n=QUESTS.filter(q=>d.q[q.id]).length;
  const html='<button type="button" class="dc-top" data-dc="all"><b>'+esc(L.dayTasks)+'</b><span>'+n+' / '+QUESTS.length+'</span><i aria-hidden="true">›</i></button>'+QUESTS.map(q=>{
    const have=Math.min(q.need,q.by==='perfect'?d.perfect:d.n),done=!!d.q[q.id],ready=!done&&have>=q.need;
    return '<div class="dc-q'+(done?' done':ready?' ready':'')+'"><i aria-hidden="true">'+(done?'✓':q.need>1?have+'/'+q.need:'')+'</i><b>'+esc(L.q[q.id])+'</b>'+(ready?'<button type="button" data-dc-quest="'+q.id+'">'+esc(L.claim)+'</button>':'<u>'+(q.rw.k==='sp'?'+'+q.rw.n+GEM:rwArt(q.rw))+'</u>')+'</div>'}).join('')+
   '<div class="dc-cal" role="group" aria-label="'+esc(L.cal)+'">'+CAL.map((rw,i)=>{const got=i<cur,now=i===cur&&s.ready;
    return '<button type="button" class="'+(got?'got':now?'now':'')+'" data-dc-cal="'+i+'" aria-label="'+esc(L.calDay(i+1)+': '+rwLabel(rw))+'">'+(got?'✓':now?rwArt(rw)+'<u>'+esc(L.claim)+'</u>':i===6?chestImg(rw.r||'rare'):i+1)+'</button>'}).join('')+'</div>';
  if(!el){el=document.createElement('section');el.id='dayCard';
   el.addEventListener('click',e=>{
    const q=e.target.closest('[data-dc-quest]'),c=e.target.closest('[data-dc-cal]');let m=null;
    if(q)m=claimQuest(q.dataset.dcQuest);
    else if(c){const z=calState(),i=+c.dataset.dcCal;if(i===z.n%7&&z.ready)m=claimCal();else{haptic('select');toast(L_day(i));return}}
    else if(e.target.closest('[data-dc]')){haptic('tap');window.DEEN_MARKET.open('quests');return}
    if(m){haptic('success');snd('success');toast(m);dayCard();gemPill()}});}
  const after=document.getElementById('v622StreakPanel')||anchor;if(el.previousElementSibling!==after)after.after(el);
  el.dir=lang()==='ar'?'rtl':'ltr';
  // Own gradient ids: the same icon may already be on the (hidden) Market page.
  const safe=html.replace(/(<(?:linear|radial)Gradient[^>]*? id="|url\(#)([\w-]+)/g,'$1$2-dc');
  if(el.dataset.sig!==safe){el.dataset.sig=safe;el.innerHTML=safe}
 }
 const L_day=i=>y().calDay(i+1)+': '+rwLabel(CAL[i]);
 function gemPill(){
  const box=document.querySelector('.app-header .stats');if(!box)return;let b=box.querySelector('.gem-pill');
  if(!b){b=document.createElement('button');b.type='button';b.className='stat gem-pill';b.innerHTML=GEM.replace(/(<(?:linear|radial)Gradient[^>]*? id="|url\(#)([\w-]+)/g,'$1$2-hd')+'<strong></strong>';b.addEventListener('click',()=>{haptic('tap');window.DEEN_MARKET.open('deals')});box.append(b)}
  const v=Math.max(0,Math.round(Number(app().currency)||0)),tx=v>9999?Math.floor(v/1000)+'k':String(v),s=b.querySelector('strong');
  if(s.textContent!==tx)s.textContent=tx;const al=t().balance+': '+v;if(b.getAttribute('aria-label')!==al)b.setAttribute('aria-label',al);
 }
 const homeBits=()=>{try{dayCard()}catch(_){}try{gemPill()}catch(_){}};
 document.addEventListener('deen:return-card-rendered',()=>setTimeout(homeBits,0));

 // ---- Screen, tab and events ----
 const isActive=()=>!!document.getElementById('marketScreen')?.classList.contains('active');
 function ensure(){
  const nav=document.querySelector('nav.bottomnav');if(!nav)return false;
  if(!document.getElementById('marketScreen')){
   const sec=document.createElement('section');sec.className='screen';sec.id='marketScreen';nav.before(sec);
   sec.addEventListener('click',e=>{
    if(e.target.closest('[data-back]')){haptic('select');setTab('deals',true);return}
    const go=e.target.closest('[data-go]');if(go){haptic('select');setTab(go.dataset.go,true);return}
    if(e.target.closest('[data-city]')){haptic('tap');DEEN_CITY.open();return}
    if(e.target.closest('[data-guide]')){haptic('tap');openGuide();return}
    const pet=e.target.closest('.mk-pet');if(pet){outfitAnimal=pet.dataset.pet;haptic('select');render();return}
    const pk=e.target.closest('[data-pack]');if(pk){haptic('tap');if(pk.disabled)return;if(!pk.dataset.sure){pk.dataset.sure='1';pk.classList.add('sure');const was=pk.innerHTML;pk.innerHTML='<b>'+deenL("Al","Buy","Kaufen","Acheter","اشترِ")+'?</b> '+GEM+'<b>'+PACK_PRICE+'</b>';setTimeout(()=>{if(pk.isConnected){delete pk.dataset.sure;pk.classList.remove('sure');pk.innerHTML=was}},4000);return}const r=buyPack();if(r.error){toast(r.error);return}haptic('success');toast(r.msg);render();openFreeChest(r.chest);return}
    if(e.target.closest('[data-golesson]')){haptic('tap');try{navigate('learnScreen')}catch(_){}return}
    const qu=e.target.closest('[data-quest]');if(qu){const m=claimQuest(qu.dataset.quest);if(m){haptic('success');snd('success');toast(m);render()}return}
    const we=e.target.closest('[data-week]');if(we){const m=claimWeek(we.dataset.week);if(m){haptic('success');snd('success');toast(m);render()}return}
    const ca=e.target.closest('[data-cal]');if(ca){const s=calState();if(+ca.dataset.cal===s.n%7&&s.ready){const m=claimCal();if(m){haptic('success');snd('success');toast(m);render()}}else{haptic('select');toast(y().calDay(+ca.dataset.cal+1)+': '+rwLabel(CAL[+ca.dataset.cal]))}return}
    const so=e.target.closest('[data-slot]');if(so){const i=+so.dataset.slot,sl=(mmeta().slots||[])[i];if(!sl)return;const left=slotLeft(sl);if(left){haptic('select');toast(y().slotLeft(left))}else{haptic('tap');openSlot(i).then(()=>render())}return}
    const pr=e.target.closest('[data-prem]');if(pr){haptic('tap');if(pr.dataset.prem==='go'){try{window.DEEN_SUBSCRIBE&&DEEN_SUBSCRIBE.open&&DEEN_SUBSCRIBE.open()}catch(_){}return}if(pr.disabled)return;const m=claimPrem();if(m){const sl=mmeta().slots||[];toast(m);render()}return}
    const bo=e.target.closest('[data-boost]');if(bo){haptic('tap');openBoost(bo.dataset.boost);return}
    const tg=e.target.closest('[data-tesbg]');if(tg){haptic('tap');openTesBg(tg.dataset.tesbg);return}
    if(e.target.closest('[data-tesbgopen]')){haptic('tap');try{DEEN_TESBIH.openLooks('bg')}catch(_){}return}
    const te=e.target.closest('[data-tes]');if(te){haptic('tap');openTes(te.dataset.tes);return}
    if(e.target.closest('[data-tesopen]')){haptic('tap');try{DEEN_TESBIH.open()}catch(_){}return}
    const sh=e.target.closest('[data-show]');if(sh){haptic('tap');openShow(sh.dataset.show);return}
    const c=e.target.closest('[data-i]');if(c){haptic('tap');openSheet(ITEMS[+c.dataset.i])}
   });
  }
  let btn=nav.querySelector('button.navbtn[data-screen="marketScreen"]');
  if(!btn){btn=document.createElement('button');btn.type='button';btn.className='navbtn';btn.dataset.screen='marketScreen';btn.innerHTML=BAG+'<span></span>';
   btn.addEventListener('click',()=>{try{navigate('marketScreen')}catch(_){}});
   const prof=nav.querySelector('button.navbtn[data-screen="profileScreen"]');prof?nav.insertBefore(btn,prof):nav.append(btn)}
  const label=t().tab,span=btn.querySelector('span');if(span&&span.textContent!==label)span.textContent=label;
  if(btn.getAttribute('aria-label')!==label)btn.setAttribute('aria-label',label);
  return true;
 }
 let timer=0,lastLang='',wantTab=false;
 function tick(){
  if(!ensure())return;
  const on=isActive();
  if(on&&!timer){loadOutfits();if(!wantTab)tab='deals';wantTab=false;mainTop=0;const sc0=document.querySelector('#marketScreen .mk-scroll');if(sc0)sc0.scrollTop=0;render();lastLang=lang();timer=setInterval(()=>{if(!isActive()){clearInterval(timer);timer=0;closeSheet();return}
   const el=document.getElementById('mkTimer');if(el)el.textContent=countdown();const e2=document.getElementById('mkTimer2');if(e2)e2.textContent=countdown();if(!sheet){const xb=document.querySelector('.mk-boost.on');if(xb&&!boostLeft())render()}if(lang()!==lastLang){lastLang=lang();render()}},1000)}
 }
 function install(){
  if(!document.body){setTimeout(install,50);return}
  tick();loadOutfits();watchResults();wrapAward();setTimeout(wrapAward,1500);xpChip();setInterval(xpChip,5000);
  new MutationObserver(()=>tick()).observe(document.body,{subtree:true,attributes:true,attributeFilter:['class','lang'],childList:true});
  setInterval(()=>{ensure();homeBits()},1500);homeBits();
 }
 // The tab goes into the bar at once (the bar is already in the page when this script runs), before the native iOS tab
 // bar is first drawn, so it is drawn once with all five tabs.
 try{ensure()}catch(_){}
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',install,{once:true});else install();
 // Small drawings for other pages in place of system emoji (which look different on every phone).
 const LOCK='<svg class="ds-pic" viewBox="0 0 24 24" aria-hidden="true"><path d="M7.5 11V8a4.500 4.500 0 0 1 9 0v3" fill="none" stroke="#c9d4f5" stroke-width="2.400" stroke-linecap="round"/><rect x="4.500" y="10.500" width="15" height="11" rx="3" fill="#f0bd52"/><path d="M4.500 13.500a3 3 0 0 1 3-3h9a3 3 0 0 1 3 3v1h-15z" fill="#ffe3a0"/><circle cx="12" cy="15.600" r="1.700" fill="#6b4510"/><path d="M12 16v2.600" stroke="#6b4510" stroke-width="1.700" stroke-linecap="round"/></svg>',
  MEDAL='<svg class="ds-pic" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 2l5 8 5-8" fill="none" stroke="#6f9bff" stroke-width="4"/><circle cx="12" cy="15" r="7" fill="#f0bd52"/><circle cx="12" cy="15" r="5" fill="#ffe3a0"/><path d="M12 11.300l1.100 2.300 2.500.3-1.800 1.700.5 2.500-2.300-1.200-2.300 1.200.5-2.500-1.800-1.700 2.500-.3z" fill="#c98f2d"/></svg>',
  SUNP='<svg class="ds-pic" viewBox="0 0 24 24" aria-hidden="true"><g stroke="#ffd978" stroke-width="2.200" stroke-linecap="round"><path d="M12 1.800v2.600M12 19.600v2.600M1.800 12h2.600M19.600 12h2.600M4.800 4.800l1.800 1.800M17.400 17.400l1.800 1.800M4.800 19.200l1.800-1.800M17.400 6.600l1.800-1.800"/></g><circle cx="12" cy="12" r="5.200" fill="#ffcf5a"/></svg>',
  PIC={lock:LOCK,medal:MEDAL,sun:SUNP,gem:GEM.replace('class="mk-gem"','class="ds-pic"'),shield:SHIELD.replace('<svg ','<svg class="ds-pic" ')};
 let picN=0;const pic=k=>{const n=++picN;return (PIC[k]||'').replace(/(<(?:linear|radial)Gradient[^>]*? id="|url\(#)([\w-]+)/g,'$1$2-p'+n)};
 // System emoji inside a text that was already escaped.
 const pics=s=>String(s).replace(/🔒/g,()=>pic('lock')).replace(/❄\uFE0F?/g,()=>pic('shield')).replace(/◆/g,()=>pic('gem')).replace(/☀\uFE0F?/g,()=>pic('sun')).replace(/🏅/g,()=>pic('medal'));
 window.DEEN_MARKET=Object.freeze({pic,pics,version:'market-8',gem:()=>GEM.replace(/(<(?:linear|radial)Gradient[^>]*? id="|url\(#)([\w-]+)/g,'$1$2-kl'),tabs:TABS.slice(),tab:()=>tab,setTab,quests:QUESTS.map(q=>q.id),claimQuest,calendar:CAL.slice(),claimCal,sideLesson,weekly:()=>{const w=weekStats(),s=weekSet(w.w);return s.map(id=>({id,have:weekHave(id,w),need:WEEKLY[id].need,got:!!w.q[id]}))},claimWeek,calState:()=>{const c=calState();return{n:c.n,ready:c.ready}},slots:()=>(mmeta().slots||[]).map(s=>({r:s.r,left:slotLeft(s)})),openSlot,giveReward:(rw,src)=>{const m=give(rw,src);saveAll();return m},buyPack,packPrice:PACK_PRICE,claimPrem,lessonsDone,dayStats:()=>Object.assign({},dayStats()),boosts:BOOSTS.map(b=>({k:b.k,price:b.price})),buyBoost,boostLeft,showcase:()=>showcase(),payLessons,earning:{lesson:LESSON_SP,perfect:PERFECT_SP,cap:DAILY_SP_CAP},gift:Object.assign({},GIFT),roll:c=>roll(c),buyChest,openChest,isOpening:()=>!!opening,rarities:RARITY.slice(),animalRarity:Object.assign({},ANIMAL_RARITY),chests:CHESTS.map(c=>({...c,odds:c.odds.slice()})),outfitRarity,render,waiting,open:k=>{k=VIEW_ALIAS[k]||k;if(!k||typeof k!=='string')k='deals';if(TABS.includes(k)){if(isActive()&&timer)setTab(k);else{tab=k;wantTab=true}}try{navigate('marketScreen')}catch(_){}}});
})();

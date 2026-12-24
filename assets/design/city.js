/* Ilnura city (city-1): a small town that grows with what the learner has learned. Districts open with finished units, the
   buildings in them are built with Sparkles from lessons, and the külliye (kulliye.js) stands in it as its first quarter.
   The map is one canvas: a ground picture painted once, then the buildings and everybody who walks, sorted by depth. It can
   be dragged and zoomed; a tap on the ground sends the companion there. It only draws while it is open and on screen.
   State: marketMeta.city = {b:{id:time}, at:[x,y]}. Drawings are made here as SVG and turned into pictures once. */
(()=>{
 'use strict';
 if(window.DEEN_CITY)return;
 const LANGS=['tr','en','de','fr','ar'];
 const lang=()=>{try{const l=localStorage.getItem('deen_app_language_v1');return LANGS.includes(l)?l:'tr'}catch(_){return'tr'}};
 const app=()=>{try{return state||null}catch(_){return null}};
 const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const hap=k=>{try{window.DEEN_DS_HAPTIC?.[k]?.()}catch(_){}},snd=k=>{try{window.DEENSound?.play?.(k)}catch(_){}};
 const reduced=()=>{try{return matchMedia('(prefers-reduced-motion: reduce)').matches}catch(_){return false}};

 // ---- Texts ----
 const T={
  tr:{t:'Ilnura Şehri',back:'Geri',build:'Yap',more:n=>n+' Pırıltı daha gerekiyor',lesson:'Derse git',built:x=>x+' yapıldı!',tip:'Haritayı kaydır, iki parmakla yakınlaştır. Boş bir arsaya dokun.',open:n=>n===1?'1 ünite daha bitirince açılır':n+' ünite daha bitirince açılır',soon:'Bu mahalle yakında geliyor',enter:'Külliyeye gir',count:(a,b)=>a+' / '+b+' yapı',here:'Mahalleye git',
   d:{meydan:'Meydan',kulliye:'Külliye',carsi:'Çarşı',medrese:'Medrese',liman:'Liman',bahce:'Has Bahçe'},
   b:{ev:['Cumbalı ev','Üst katın sokağa taşan pencereli çıkmasına cumba denir.'],cesme:['Sokak çeşmesi','Herkes içsin diye hayrına yaptırılırdı. Çeşme yaptırmak bir sadakadır.'],ev2:['Mavi ev','Komşusu açken tok yatmamak, güzel ahlaktandır.'],firin:['Fırın','Mahallenin ekmeği burada pişer. Ekmek israf edilmez.'],kiraat:['Kıraathane','Kıraat “okumak” demektir. Burada kitap okunur, sohbet edilir.'],saat:['Saat kulesi','Eskiden namaz vakitlerini muvakkit denen kişiler hesaplardı.'],sadaka:['Sadaka taşı','İhtiyacı olan utanmadan alsın diye içine para bırakılırdı.'],tezgah:['Pazar yeri','Ölçü ve tartıda dürüst olmak Kur’an’ın emridir.'],aktar:['Aktar','Baharat ve şifalı otların satıldığı dükkândır.'],sahaf:['Sahaf','Eski ve değerli kitapların satıldığı dükkândır.'],han:['Han','Yolcuların ve kervanların konakladığı yapıdır.'],bedesten:['Bedesten','Değerli kumaş ve eşyaların satıldığı kubbeli, kapalı çarşıdır.']}},
  en:{t:'Ilnura City',back:'Back',build:'Build',more:n=>n+' more Sparkles needed',lesson:'Go to a lesson',built:x=>x+' built!',tip:'Drag the map, pinch to zoom. Tap an empty plot.',open:n=>n===1?'Opens after 1 more unit':'Opens after '+n+' more units',soon:'This quarter is coming soon',enter:'Enter the mosque complex',count:(a,b)=>a+' / '+b+' buildings',here:'Go to the quarter',
   d:{meydan:'Town square',kulliye:'Mosque complex',carsi:'Bazaar',medrese:'Madrasa',liman:'Harbour',bahce:'Royal garden'},
   b:{ev:['House with a bay','The windowed bay of the upper floor reaches out over the street.'],cesme:['Street fountain','It was built as charity so that everybody could drink.'],ev2:['Blue house','A good neighbour does not sleep full while the one next door is hungry.'],firin:['Bakery','The bread of the quarter is baked here. Bread is not wasted.'],kiraat:['Reading house','Its Turkish name comes from qiraah, “reading”. People read and talk here.'],saat:['Clock tower','In the past, timekeepers worked out the prayer times.'],sadaka:['Charity stone','Coins were left in it so that people in need could take them without shame.'],tezgah:['Market stalls','To be honest in weight and measure is a command of the Quran.'],aktar:['Herbalist','A shop for spices and healing herbs.'],sahaf:['Antique bookshop','A shop for old and precious books.'],han:['Caravanserai','Travellers and caravans stayed here.'],bedesten:['Covered bazaar','A domed hall where precious cloth and goods were sold.']}},
  de:{t:'Ilnura-Stadt',back:'Zurück',build:'Bauen',more:n=>'Noch '+n+' Funkeln nötig',lesson:'Zur Lektion',built:x=>x+' gebaut!',tip:'Verschiebe die Karte, zoome mit zwei Fingern. Tippe auf ein leeres Grundstück.',open:n=>n===1?'Öffnet sich nach 1 weiteren Einheit':'Öffnet sich nach '+n+' weiteren Einheiten',soon:'Dieses Viertel kommt bald',enter:'Zur Külliye',count:(a,b)=>a+' / '+b+' Gebäude',here:'Zum Viertel',
   d:{meydan:'Marktplatz',kulliye:'Külliye',carsi:'Basar',medrese:'Medrese',liman:'Hafen',bahce:'Schlossgarten'},
   b:{ev:['Erkerhaus','Der Erker im oberen Stock ragt über die Straße.'],cesme:['Straßenbrunnen','Er wurde als Spende gebaut, damit alle trinken können.'],ev2:['Blaues Haus','Ein guter Nachbar schläft nicht satt, wenn der andere hungert.'],firin:['Bäckerei','Hier wird das Brot des Viertels gebacken. Brot wird nicht verschwendet.'],kiraat:['Lesehaus','Der türkische Name kommt von Qiraa, „Lesen“. Hier liest und redet man.'],saat:['Uhrturm','Früher berechneten Zeitmesser die Gebetszeiten.'],sadaka:['Spendenstein','Hier lagen Münzen, damit Bedürftige sie ohne Scham nehmen konnten.'],tezgah:['Marktstände','Ehrlich zu wiegen und zu messen ist ein Gebot des Korans.'],aktar:['Kräuterladen','Ein Laden für Gewürze und Heilkräuter.'],sahaf:['Antiquariat','Ein Laden für alte und wertvolle Bücher.'],han:['Karawanserei','Hier übernachteten Reisende und Karawanen.'],bedesten:['Gedeckter Basar','Eine Kuppelhalle, in der kostbare Stoffe und Waren verkauft wurden.']}},
  fr:{t:'Ville d’Ilnura',back:'Retour',build:'Bâtir',more:n=>'Il manque '+n+' Éclats',lesson:'Aller à une leçon',built:x=>x+' : c’est bâti !',tip:'Fais glisser la carte, zoome avec deux doigts. Touche un terrain vide.',open:n=>n===1?'S’ouvre après 1 unité de plus':'S’ouvre après '+n+' unités de plus',soon:'Ce quartier arrive bientôt',enter:'Entrer dans la külliye',count:(a,b)=>a+' / '+b+' bâtiments',here:'Aller au quartier',
   d:{meydan:'Place',kulliye:'Külliye',carsi:'Bazar',medrese:'Médersa',liman:'Port',bahce:'Jardin royal'},
   b:{ev:['Maison à encorbellement','À l’étage, une avancée à fenêtres dépasse sur la rue.'],cesme:['Fontaine de rue','On l’offrait en aumône pour que tout le monde puisse boire.'],ev2:['Maison bleue','Un bon voisin ne dort pas rassasié quand l’autre a faim.'],firin:['Boulangerie','Ici cuit le pain du quartier. On ne gaspille pas le pain.'],kiraat:['Maison de lecture','Son nom turc vient de qiraa, « lecture ». On y lit et on y parle.'],saat:['Tour de l’horloge','Autrefois, des astronomes calculaient les heures de prière.'],sadaka:['Pierre d’aumône','On y laissait des pièces pour que les pauvres les prennent sans honte.'],tezgah:['Étals du marché','Être honnête dans le poids et la mesure est un ordre du Coran.'],aktar:['Herboriste','Une boutique d’épices et d’herbes qui soignent.'],sahaf:['Bouquiniste','Une boutique de livres anciens et précieux.'],han:['Caravansérail','Les voyageurs et les caravanes y passaient la nuit.'],bedesten:['Bazar couvert','Une halle à coupoles où l’on vendait des tissus et des objets précieux.']}},
  ar:{t:'مدينة إلنورا',back:'رجوع',build:'ابنِ',more:n=>'تحتاج إلى '+n+' بريق إضافي',lesson:'إلى الدرس',built:x=>'تم بناء '+x+'!',tip:'حرّك الخريطة وكبّرها بإصبعين. المس أرضًا خالية.',open:n=>'تُفتح بعد إنهاء '+n+' من الوحدات',soon:'هذا الحي قادم قريبًا',enter:'ادخل المجمّع',count:(a,b)=>a+' / '+b+' مبنى',here:'إلى الحي',
   d:{meydan:'الساحة',kulliye:'المجمّع',carsi:'السوق',medrese:'المدرسة',liman:'الميناء',bahce:'الحديقة'},
   b:{ev:['بيت ذو مشربية','نافذة الطابق العلوي البارزة فوق الشارع.'],cesme:['سبيل ماء','بُني صدقةً ليشرب منه الجميع.'],ev2:['البيت الأزرق','الجار الطيب لا يبيت شبعان وجاره جائع.'],firin:['المخبز','هنا يُخبز خبز الحي، والخبز لا يُهدر.'],kiraat:['دار القراءة','اسمها من «القراءة»، وفيها يقرأ الناس ويتحدثون.'],saat:['برج الساعة','قديمًا كان المؤقّتون يحسبون أوقات الصلاة.'],sadaka:['حجر الصدقة','تُترك فيه النقود ليأخذها المحتاج دون حرج.'],tezgah:['أكشاك السوق','الأمانة في الكيل والميزان أمر من القرآن.'],aktar:['العطّار','دكان التوابل والأعشاب النافعة.'],sahaf:['بائع الكتب القديمة','دكان الكتب القديمة الثمينة.'],han:['الخان','كان المسافرون والقوافل يبيتون فيه.'],bedesten:['السوق المسقوف','قاعة ذات قباب تُباع فيها الأقمشة والسلع الثمينة.']}}
 };
 const t=()=>T[lang()];

 // ---- Projection: x runs down-right, y runs down-left, z up; one tile is 52 x 26 px ----
 const U=26,Z=26,P=(x,y,z=0)=>[(x-y)*U,(x+y)*U/2-z*Z];
 const f=n=>Math.round(n*10)/10,pts=a=>a.map(p=>f(p[0])+' '+f(p[1])).join('L');
 const poly=(a,c,x='')=>'<path d="M'+pts(a)+'Z" fill="'+c+'" '+x+'/>';
 // A box; the light comes from the left, so the left face is the brighter one.
 const box=(x,y,w,d,h,c,z=0)=>poly([P(x,y+d,z),P(x+w,y+d,z),P(x+w,y+d,z+h),P(x,y+d,z+h)],c[0])+poly([P(x+w,y+d,z),P(x+w,y,z),P(x+w,y,z+h),P(x+w,y+d,z+h)],c[1])+poly([P(x,y,z+h),P(x+w,y,z+h),P(x+w,y+d,z+h),P(x,y+d,z+h)],c[2]);
 // Points on the two visible faces: u runs from the left end of the face, v up.
 const FL=(x,y,w,d)=>(u,v)=>P(x+u,y+d,v),FR=(x,y,w,d)=>(u,v)=>P(x+w,y+d-u,v);
 const arched=(F,u,v,w,h)=>{const a=[F(u,v),F(u,v+h-w*.6)];for(let k=1;k<8;k++){const r=Math.PI*(1-k/8);a.push(F(u+w/2+Math.cos(r)*w/2,v+h-w*.6+Math.sin(r)*w*.62))}a.push(F(u+w,v+h-w*.6),F(u+w,v));return a};
 const win=(F,u,v,w,h,frame='#fff6dc')=>poly(arched(F,u-.05,v-.05,w+.1,h+.1),frame)+poly(arched(F,u,v,w,h),'url(#cG)');
 const door=(F,u,v,w,h,c='#7a4e2a')=>poly(arched(F,u-.07,v,w+.14,h+.08),'#f6e8c4')+poly(arched(F,u,v,w,h),c);
 const rect=(F,u,v,w,h,c,x)=>poly([F(u,v),F(u+w,v),F(u+w,v+h),F(u,v+h)],c,x);
 const WALL=['#fbeccb','#dcc292','#fff7e0'],STONE=['#eadfc6','#c3b38f','#f7efda'],LEAD='url(#cD)',TILE=['#d9694a','#a84631','#e98a67'];
 // Roofs with a small overhang.
 const hip=(x,y,w,d,z,h,c=TILE,o=.22)=>{x-=o;y-=o;w+=2*o;d+=2*o;const m=Math.min(w,d)/2,a=w>=d?P(x+m,y+d/2,z+h):P(x+w/2,y+m,z+h),b=w>=d?P(x+w-m,y+d/2,z+h):P(x+w/2,y+d-m,z+h),A=P(x,y,z),B=P(x+w,y,z),C=P(x+w,y+d,z),D=P(x,y+d,z);
  return w>=d?poly([A,B,b,a],c[2])+poly([A,D,a],c[2])+poly([D,C,b,a],c[0])+poly([B,C,b],c[1]):poly([A,D,b,a],c[2])+poly([A,B,a],c[2])+poly([D,C,b],c[0])+poly([B,C,b,a],c[1])};
 const ridge=(x,y,w,d,z,h,n=5)=>{let o='';for(let i=1;i<n;i++){const k=i/n;o+='M'+pts([P(x+w*k,y+d+.2,z),P(x+w*(.5+(k-.5)*.35),y+d/2,z+h*.96)])}return '<path d="'+o+'" stroke="#8f3a28" stroke-opacity=".28" stroke-width="1.200" fill="none"/>'};
 const alem=(p,s=1)=>'<g transform="translate('+f(p[0])+' '+f(p[1])+') scale('+s+')"><path d="M0 1v-9" stroke="#ffd76a" stroke-width="2.200"/><circle cy="-5" r="2.200" fill="#ffd76a"/><path d="M2.800-16.500a4.500 4.500 0 1 0 0 7 5.400 5.400 0 0 1 0-7z" fill="#ffd76a"/></g>';
 const dome=(x,y,z,r,al=0,fill=LEAD)=>{const [cx,cy]=P(x,y,z),a=r*U*1.36,b=a/2;return '<path d="M'+f(cx-a)+' '+f(cy)+'C'+f(cx-a)+' '+f(cy-a*.72)+' '+f(cx-a*.5)+' '+f(cy-a*.98)+' '+f(cx)+' '+f(cy-a*1.08)+'C'+f(cx+a*.5)+' '+f(cy-a*.98)+' '+f(cx+a)+' '+f(cy-a*.72)+' '+f(cx+a)+' '+f(cy)+'A'+f(a)+' '+f(b)+' 0 0 1 '+f(cx-a)+' '+f(cy)+'Z" fill="'+fill+'"/>'+
  '<path d="M'+f(cx)+' '+f(cy-a*1.06)+'Q'+f(cx-a*.62)+' '+f(cy-a*.7)+' '+f(cx-a*.5)+' '+f(cy+b*.8)+'M'+f(cx)+' '+f(cy-a*1.06)+'Q'+f(cx+a*.62)+' '+f(cy-a*.7)+' '+f(cx+a*.5)+' '+f(cy+b*.8)+'M'+f(cx)+' '+f(cy-a*1.06)+'V'+f(cy+b*.95)+'" stroke="#1f3a68" stroke-opacity=".22" stroke-width="1.100" fill="none"/>'+
  '<path d="M'+f(cx-a*.74)+' '+f(cy-a*.2)+'Q'+f(cx-a*.68)+' '+f(cy-a*.68)+' '+f(cx-a*.26)+' '+f(cy-a*.9)+'" stroke="#fff" stroke-opacity=".5" stroke-width="'+f(Math.max(1.400,a*.07))+'" fill="none" stroke-linecap="round"/>'+(al?alem([cx,cy-a*1.05],al):'')};
 const drum=(x,y,z,r,h,c='url(#cC)')=>{const [cx,cy]=P(x,y,z),a=r*U*1.4,b=a/2,H=h*Z;return '<path d="M'+f(cx-a)+' '+f(cy-H)+'V'+f(cy)+'A'+f(a)+' '+f(b)+' 0 0 0 '+f(cx+a)+' '+f(cy)+'V'+f(cy-H)+'Z" fill="'+c+'"/><ellipse cx="'+f(cx)+'" cy="'+f(cy-H)+'" rx="'+f(a)+'" ry="'+f(b)+'" fill="#fff3d3"/>'};
 const cone=(x,y,z,r,h,c='url(#cL)')=>{const [cx,cy]=P(x,y,z),a=r*U*1.4;return '<path d="M'+f(cx-a)+' '+f(cy)+'L'+f(cx)+' '+f(cy-h*Z)+'L'+f(cx+a)+' '+f(cy)+'A'+f(a)+' '+f(a/2)+' 0 0 1 '+f(cx-a)+' '+f(cy)+'Z" fill="'+c+'"/>'};
 const shadow=(x,y,w,d,k=.5)=>poly([P(x,y+d),P(x+w,y+d),P(x+w+k*2,y+d-k*.2),P(x+w+k*2,y+k),P(x+w,y)],'#0b2a3a','opacity=".16"');
 const shade=(x,y,r)=>{const [a,b]=P(x,y);return '<ellipse cx="'+f(a+r*8)+'" cy="'+f(b+2)+'" rx="'+f(r*U*1.500)+'" ry="'+f(r*U*.7)+'" fill="#0b2a3a" opacity=".18"/>'};
 const tree=(x,y,s=1,c=['#2c7a4b','#3b9a5f','#5cc07e'])=>{const [a,b]=P(x,y);return shade(x,y,.55*s)+'<g transform="translate('+f(a)+' '+f(b)+') scale('+s+')"><path d="M-3 1l1.500-18h3L3 1z" fill="#7b5836"/><circle cx="-10" cy="-24" r="11" fill="'+c[0]+'"/><circle cx="10" cy="-23" r="11.500" fill="'+c[0]+'"/><circle cx="0" cy="-34" r="14" fill="'+c[1]+'"/><circle cx="-5" cy="-29" r="9" fill="'+c[1]+'"/><circle cx="-5" cy="-39" r="6.500" fill="'+c[2]+'"/><circle cx="7" cy="-31" r="4" fill="'+c[2]+'" opacity=".7"/></g>'};
 const cypress=(x,y,s=1)=>{const [a,b]=P(x,y);return shade(x,y,.32*s)+'<g transform="translate('+f(a)+' '+f(b)+') scale('+s+')"><path d="M-2 1v-6h4v6z" fill="#6e4d2e"/><path d="M0-56C9-38 11-16 6-4Q0 0-6-4C-11-16-9-38 0-56z" fill="#23684a"/><path d="M-1-52C-8-36-9-16-5-5Q-2-3-1-3z" fill="#35895f"/></g>'};
 const blossom=(x,y,s=1)=>tree(x,y,s,['#e88fae','#f6abc4','#ffd6e3']);
 const flowers=(x,y,n=7,seed=1)=>{let o='';for(let i=0;i<n;i++){const r=(i*37+seed*17)%100/100,q=(i*61+seed*29)%100/100,[a,b]=P(x+r*1.600,y+q*1.600);o+='<path d="M'+f(a)+' '+f(b)+'v-6" stroke="#3f9a58" stroke-width="1.300"/><circle cx="'+f(a)+'" cy="'+f(b-7)+'" r="2.300" fill="'+['#ff6b7c','#ffd257','#fff','#c58bff','#ff9a4d'][(i+seed)%5]+'"/>'}return o};
 const lamp=(x,y)=>{const [a,b]=P(x,y);return '<g transform="translate('+f(a)+' '+f(b)+')"><path d="M0 0v-24" stroke="#38456f" stroke-width="2.400"/><path d="M-4-24h8l2 6-3 6h-6l-3-6z" fill="#ffe7a0" stroke="#38456f" stroke-width="1.300"/><path d="M-5-24h10l-5-5z" fill="#38456f"/></g>'};
 const smokeAt={};

 // ---- Buildings: footprint in tiles, drawing around the origin (its back corner) ----
 const awn=(F,u,v,w,c1,c2,dep=.55)=>{let o='';const n=6;for(let i=0;i<n;i++){const a=F(u+w*i/n,v+.42),b=F(u+w*(i+1)/n,v+.42),q=[F===F?0:0];const down=(p,k)=>[p[0]+dep*k[0],p[1]+dep*k[1]+.4*Z*.75];const dir=F.dir;o+=poly([a,b,down(b,dir),down(a,dir)],i%2?c2:c1)}return o};
 const L=(x,y,w,d)=>Object.assign(FL(x,y,w,d),{dir:[-U,U/2]}),R=(x,y,w,d)=>Object.assign(FR(x,y,w,d),{dir:[U,U/2]});
 const houseArt=(c,roof,bay)=>{const w=2.600,d=2.400,FLm=L(0,0,w,d),FRm=R(0,0,w,d);let o=shadow(0,0,w,d)+box(0,0,w,d,1.150,STONE)+box(0,0,w,d,1.250,c,1.150);
  o+=door(FLm,1.550,0,.55,.9)+win(FLm,.4,.35,.5,.6)+win(FRm,.35,.35,.45,.6)+win(FRm,1.450,.35,.45,.6);
  // the cumba: the upper bay that reaches out over the street
  o+=box(.35,d,1.500,.5,1.050,[bay,c[1],c[2]],1.250);const B=L(.35,d,1.500,.5);o+=[.12,.58,1.040].map(u=>rect(B,u,1.500,.34,.62,'#fff6dc')+rect(B,u+.05,1.550,.24,.52,'url(#cG)')).join('');
  o+=win(FRm,.35,1.550,.45,.6)+win(FRm,1.450,1.550,.45,.6)+hip(0,0,w,d,2.400,.95,roof)+ridge(0,0,w,d,2.400,.95);
  const [a,b]=P(.8,.7,3.250);return o+'<path d="M'+f(a-4)+' '+f(b+12)+'v-16h8v18z" fill="#c9a77c"/><path d="M'+f(a-5.500)+' '+f(b-4)+'h11v-3h-11z" fill="#8c6a48"/>'};
 const shopArt=(c,a1,a2,roof,goods)=>{const w=2.600,d=2.200,A=L(0,0,w,d),B=R(0,0,w,d);return shadow(0,0,w,d)+box(0,0,w,d,1.900,c)+rect(A,.25,.1,1.350,1.050,'#5c3a22')+goods(A)+door(A,1.800,0,.52,1)+win(B,.35,.5,.5,.75)+win(B,1.300,.5,.5,.75)+hip(0,0,w,d,1.900,.75,roof)+ridge(0,0,w,d,1.900,.75)+awn(A,.12,1,1.600,a1,a2)};
 const shelf=(A,l)=>l.map(([u,v,c,r=2.600])=>{const [a,b]=A(u,v);return '<circle cx="'+f(a)+'" cy="'+f(b)+'" r="'+r+'" fill="'+c+'"/>'}).join('');
 const books=A=>[0,1,2].flatMap(r=>[0,1,2,3,4,5,6].map(i=>rect(A,.34+i*.17,.2+r*.32,.12,.25,['#c94f4f','#3f7fbf','#e0a63c','#4c9a63','#8a5cc0'][(i+r*2)%5]))).join('');
 const ART={
  ev:()=>houseArt(['#f7c98d','#d59a5c','#ffdca8'],TILE,'#ffd9a0'),
  ev2:()=>houseArt(['#a9cdea','#7ea6cc','#cfe5f6'],['#c9654a','#9c452f','#dc8464'],'#c3def3'),
  cesme:()=>{const w=1.700,d=.9,A=L(0,0,w,d);return shadow(0,0,w,d,.3)+box(-.15,-.1,2,1.500,.14,STONE)+box(0,0,w,d,1.900,WALL)+poly(arched(A,.32,.3,1.060,1.350),'#2f7fa3')+poly(arched(A,.42,.3,.86,1.180),'#8fd0e6')+rect(A,.1,1.680,1.500,.12,'#d9a33c')+box(.35,d,1,.42,.42,STONE)+poly([P(.42,d+.05,.42),P(1.280,d+.05,.42),P(1.280,d+.37,.42),P(.42,d+.37,.42)],'#6cc7ea')+(()=>{const [a,b]=A(.85,.95);return '<circle cx="'+f(a)+'" cy="'+f(b)+'" r="3" fill="#d9a33c"/><path d="M'+f(a)+' '+f(b+2)+'q-3 6-4 12" stroke="#e4f7ff" stroke-width="2" fill="none"/>'})()+hip(0,0,w,d,1.900,.5,['#7f9fc9','#45659a','#a5c0e0'],.3)+alem(P(w/2,d/2,2.400),.6)},
  firin:()=>shopArt(['#f3dcae','#cfae74','#fff0cb'],'#e2574c','#fff3da',TILE,A=>shelf(A,[[.45,.35,'#d9973f',3.400],[.8,.35,'#e6ab55',3.400],[1.150,.35,'#c98634',3.400],[.5,.75,'#e6ab55',3],[.85,.75,'#d9973f',3],[1.200,.75,'#eab964',3]]))+(()=>{const [a,b]=P(2,.5,2.500);return '<path d="M'+f(a-6)+' '+f(b+10)+'v-24h12v26z" fill="#b5694a"/><path d="M'+f(a-7.500)+' '+f(b-14)+'h15v-4h-15z" fill="#8a4a33"/>'})(),
  kiraat:()=>{const w=3,d=2.600,A=L(0,0,w,d),B=R(0,0,w,d);let o=shadow(0,0,w,d)+box(0,0,w,d,1.700,['#cfe3c4','#9dbb92','#e7f2df'])+door(A,1.250,0,.55,1)+win(A,.35,.4,.55,.8)+win(A,2.050,.4,.55,.8)+win(B,.4,.4,.55,.8)+win(B,1.550,.4,.55,.8)+hip(0,0,w,d,1.700,.85,['#5f86b8','#3a5c8c','#88a9d2'])+ridge(0,0,w,d,1.700,.85);
   for(const[x,y]of[[.4,3.500],[2,3.700]]){const [a,b]=P(x,y);o+='<ellipse cx="'+f(a)+'" cy="'+f(b)+'" rx="11" ry="5.500" fill="#8a5a34"/><ellipse cx="'+f(a)+'" cy="'+f(b-3)+'" rx="11" ry="5.500" fill="#c58b55"/><path d="M'+f(a-5)+' '+f(b-4)+'l5-2 5 2-5 2.500z" fill="#fff8e4"/><circle cx="'+f(a-15)+'" cy="'+f(b+2)+'" r="4" fill="#d1493f"/><circle cx="'+f(a+15)+'" cy="'+f(b+2)+'" r="4" fill="#d1493f"/>'}return o},
  saat:()=>{const A=L(0,0,1.300,1.300),B=R(0,0,1.300,1.300),face=F=>{const a=[];for(let k=0;k<16;k++){const r=k/16*6.283;a.push(F(.65+Math.cos(r)*.4,4.150+Math.sin(r)*.4))}return poly(a,'#fffdf2','stroke="#d9a33c" stroke-width="1.800"')+'<path d="M'+pts([F(.65,4.150),F(.65,4.420)])+'M'+pts([F(.65,4.150),F(.85,4.080)])+'" stroke="#2a3566" stroke-width="1.600" stroke-linecap="round"/>'};return shadow(-.2,-.2,1.700,1.700,.8)+box(-.25,-.25,1.800,1.800,.35,STONE)+box(0,0,1.300,1.300,3.300,WALL,.35)+box(-.12,-.12,1.540,1.540,.16,['#e8bf62','#b98a34','#ffdf94'],3.400)+box(.0,.0,1.300,1.300,1.100,WALL,3.560)+face(A)+face(B)+door(A,.4,.35,.5,.95)+win(A,.42,1.900,.46,.85)+win(B,.42,1.900,.46,.85)+box(-.12,-.12,1.540,1.540,.16,['#e8bf62','#b98a34','#ffdf94'],4.660)+dome(.65,.65,4.820,.6,.7)},
  sadaka:()=>{const [a,b]=P(.5,.5);return shade(.5,.5,.35)+box(-.1,-.1,1.200,1.200,.16,STONE)+drum(.5,.5,.16,.24,1.450)+drum(.5,.5,1.600,.33,.2)+'<ellipse cx="'+f(a)+'" cy="'+f(b-46.800)+'" rx="7" ry="3.500" fill="#6e5a34"/><circle cx="'+f(a-2)+'" cy="'+f(b-48)+'" r="2.600" fill="#ffd257"/><circle cx="'+f(a+3)+'" cy="'+f(b-47)+'" r="2.600" fill="#f0b23c"/>'},
  tezgah:()=>{let o='';for(const[x,y,c,g]of[[.2,0,['#e2574c','#fff3da'],['#ff6b4d','#ffb03b','#6cc04a']],[2.300,.1,['#3f7fbf','#fff3da'],['#f2d14b','#ef6f8d','#8ed15c']],[.1,2.200,['#3f9a63','#fff3da'],['#a05cc0','#ff8f3f','#ffd257']]]){o+=shadow(x,y,1.500,1,.3)+box(x,y,1.500,1,.6,['#b9824f','#8f5f36','#d8a673']);for(let i=0;i<6;i++){const [a,b]=P(x+.25+(i%3)*.5,y+.3+(i/3|0)*.45,.62);o+='<circle cx="'+f(a)+'" cy="'+f(b-2)+'" r="4" fill="'+g[i%3]+'"/>'}
   const c1=P(x,y,1.900),c2=P(x+1.500,y,1.900),c3=P(x+1.500,y+1,1.550),c4=P(x,y+1,1.550);o+='<path d="M'+pts([P(x,y+1),c4])+'M'+pts([P(x+1.500,y+1),c3])+'M'+pts([P(x+1.500,y),c2])+'" stroke="#7a5433" stroke-width="2.200"/>';for(let i=0;i<6;i++){const k=i/6,q=(i+1)/6,lerp=(m,n,s)=>[m[0]+(n[0]-m[0])*s,m[1]+(n[1]-m[1])*s];o+=poly([lerp(c1,c2,k),lerp(c1,c2,q),lerp(c4,c3,q),lerp(c4,c3,k)],c[i%2])}}return o},
  aktar:()=>shopArt(['#f0b9a0','#c98a6e','#ffd6c4'],'#e0a63c','#fff3da',['#4f9a86','#2f6f60','#74b9a6'],A=>shelf(A,[[.42,.3,'#e8772e'],[.7,.3,'#d8b12e'],[.98,.3,'#9c3f2a'],[1.260,.3,'#6f9a3a'],[.5,.72,'#c9462f'],[.8,.72,'#f0d060'],[1.100,.72,'#7a4a2a'],[1.380,.72,'#b86bd0']])),
  sahaf:()=>shopArt(['#cdbfe6','#9f8cc4','#e6dcf6'],'#5a6fc0','#fff3da',['#8a5c9e','#623d74','#ab7dc0'],books),
  han:()=>{const w=5,d=4.400,A=L(0,0,w,d),B=R(0,0,w,d);let o=shadow(0,0,w,d)+box(0,0,w,d,2.300,['#f0dcb2','#cdb07a','#e2cfa2']);// the inner yard
   o+=poly([P(.9,.9,2.300),P(w-.9,.9,2.300),P(w-.9,d-.9,2.300),P(.9,d-.9,2.300)],'#a8905c')+poly([P(.9,.9,2.300),P(w-.9,.9,2.300),P(w-.9,.9,1.500),P(.9,.9,1.500)],'#e9d4a6')+poly([P(.9,.9,2.300),P(.9,d-.9,2.300),P(.9,d-.9,1.500),P(.9,.9,1.500)],'#d8c08c')+poly([P(1.200,1.200,1.450),P(w-1,1.200,1.450),P(w-1,d-1,1.450),P(1.200,d-1,1.450)],'#c9b27e');
   for(let i=0;i<6;i++)o+=dome(.45+i*.82,.45,2.300,.3);for(let i=1;i<5;i++)o+=dome(.45,.45+i*.86,2.300,.3);o+=[.35,1.050,3.250,3.950].map(u=>win(A,u,1.300,.42,.6)+win(A,u,.35,.42,.6)).join('')+[.4,1.300,2.200,3.100].map(u=>win(B,u,1.300,.42,.6)+win(B,u,.35,.42,.6)).join('');
   o+=box(1.800,d,1.300,.25,2.750,WALL)+door(L(1.800,d,1.300,.25),.28,0,.74,1.650,'#6b4326')+rect(L(1.800,d,1.300,.25),.1,2.250,1.100,.14,'#2f7fa3');for(let i=1;i<5;i++)o+=dome(w-.45,.45+i*.86,2.300,.3);for(const i of[0,1,4,5])o+=dome(.45+i*.82,d-.45,2.300,.3);return o},
  bedesten:()=>{const w=4.600,d=3.400,A=L(0,0,w,d),B=R(0,0,w,d);let o=shadow(0,0,w,d)+box(0,0,w,d,2.100,['#f6e3bb','#d2b680','#fff2d2'])+rect(A,0,1.850,w,.14,'#c98f2d')+rect(B,0,1.850,d,.14,'#a3721f');for(const u of[.35,1.100,3.050,3.800])o+=win(A,u,.6,.45,.85);for(const u of[.45,1.450,2.450])o+=win(B,u,.6,.45,.85);o+=door(A,1.950,0,.75,1.450,'#5f3a20');for(let j=0;j<2;j++)for(let i=0;i<3;i++)o+=dome(.8+i*1.500,.9+j*1.600,2.100,.62,j&&i===1?.7:.45);return o},
  // the külliye, by what has been built in it
  k_mescit:s=>{const w=5,d=5,A=L(0,0,w,d),B=R(0,0,w,d);let o=shadow(0,0,w,d,.9)+box(0,0,w,d,2.700,WALL)+rect(A,0,2.450,w,.14,'#d9a33c')+rect(B,0,2.450,d,.14,'#b07f27');for(const u of[.4,1.250,3.300,4.150])o+=win(A,u,1.350,.45,.8)+win(B,u,1.350,.45,.8);for(const u of[2.250])o+=win(B,u,1.350,.45,.8);if(!s.revak)for(const u of[.4,1.250,3.300,4.150])o+=win(A,u,.35,.45,.7);for(const u of[.4,1.250,2.250,3.300,4.150])o+=win(B,u,.35,.45,.7);
   if(s.kubbe){o+=dome(.95,.95,2.700,.62)+dome(w-.95,.95,2.700,.62)+dome(.95,d-.95,2.700,.62);o+=drum(w/2,d/2,2.700,1.720,.75);const [cx,cy]=P(w/2,d/2,3.060);for(let i=-4;i<=4;i++){const k=i/4.600,x=cx+Math.sin(k*1.500)*1.720*U*1.4,y=cy+Math.cos(k*1.500)*1.720*U*.7;o+='<path d="M'+f(x-3)+' '+f(y+5)+'v-7a3 3.500 0 0 1 6 0v7z" fill="url(#cG)" stroke="#fff6dc"/>'}o+=dome(w/2,d/2,3.450,1.700,1.200)+dome(w-.95,d-.95,2.700,.62)}
   if(s.revak){o+=box(0,d,w,1.100,.12,STONE);for(let i=0;i<=5;i++){if(s.tackapi&&(i===2||i===3))continue;const F=L(0,d,w,1.100);o+=rect(F,i*.98,.12,.12,1.100,'#fff6dc')}o+=box(0,d,w,1.100,.32,WALL,1.200);for(let i=0;i<5;i++)if(!(s.tackapi&&i===2))o+=dome(.5+i,d+.55,1.520,.36)}
   if(s.tackapi){const y=d+(s.revak?1.100:0);o+=box(1.900,y,1.200,.3,2.350,WALL)+poly(arched(L(1.900,y,1.200,.3),.18,0,.84,1.850),'#1f7f9f')+door(L(1.900,y,1.200,.3),.32,0,.56,1.300,'#6b4326')+rect(L(1.900,y,1.200,.3),.08,2.050,1.040,.14,'#d9a33c')}else o+=door(A,2.200,0,.6,1.150);return o},
  k_minare:()=>{const h=6.600;return shade(0,0,.4)+box(-.42,-.42,.84,.84,1.100,WALL)+drum(0,0,1.100,.24,h-1.100)+drum(0,0,3.700,.36,.2)+drum(0,0,5.200,.34,.2)+drum(0,0,5.400,.2,1.200)+cone(0,0,h,.27,1.500)+alem(P(0,0,h+1.450),.8)},
  k_sadirvan:()=>{const [a,b]=P(0,0);let o=shade(0,0,1.100)+drum(0,0,0,1.050,.32)+'<ellipse cx="'+f(a)+'" cy="'+f(b-8.300)+'" rx="32" ry="16" fill="#64c4e8"/>';for(let i=0;i<8;i++){const r=i/8*6.283,x=Math.cos(r)*.9,y=Math.sin(r)*.9,[p,q]=P(x,y,.3);o+='<path d="M'+f(p-1.800)+' '+f(q)+'v-26h3.600v26z" fill="#fff3d3"/>'}return o+drum(0,0,1.300,1,.16)+dome(0,0,1.460,.98,.8)},
  k_mektep:()=>{const w=2.800,d=2.400,A=L(0,0,w,d),B=R(0,0,w,d);return shadow(0,0,w,d)+box(0,0,w,d,1.700,WALL)+door(A,1.150,0,.55,1.050)+win(A,.35,.5,.45,.75)+win(A,2,.5,.45,.75)+win(B,.4,.5,.45,.75)+win(B,1.450,.5,.45,.75)+dome(.75,1.200,1.700,.58,.5)+dome(2.050,1.200,1.700,.58,.5)},
  k_kutuphane:()=>{const w=3,d=2.600,A=L(0,0,w,d),B=R(0,0,w,d);return shadow(0,0,w,d)+box(-.15,-.15,w+.3,d+.3,.3,STONE)+box(0,0,w,d,1.900,WALL,.3)+door(A,1.250,.3,.55,1.100)+win(A,.4,.8,.5,.85)+win(A,2.100,.8,.5,.85)+win(B,.45,.8,.5,.85)+win(B,1.550,.8,.5,.85)+drum(w/2,d/2,2.200,.95,.35)+dome(w/2,d/2,2.550,.93,.7)},
  k_imaret:()=>{const w=3.400,d=2.200,A=L(0,0,w,d),B=R(0,0,w,d);let o=shadow(0,0,w,d)+box(0,0,w,d,1.500,WALL)+door(A,1.400,0,.6,1)+win(A,.4,.45,.45,.7)+win(A,2.450,.45,.45,.7)+win(B,.35,.45,.45,.7)+win(B,1.300,.45,.45,.7)+hip(0,0,w,d,1.500,.55,['#7f9fc9','#45659a','#a5c0e0']);for(const x of[.7,1.700,2.700]){const [a,b]=P(x,1,2);o+='<path d="M'+f(a-3.500)+' '+f(b+4)+'v-14h7v16z" fill="#eadfc6"/><path d="M'+f(a-4.500)+' '+f(b-10)+'h9l-4.500-5z" fill="#5f7fb0"/>'}return o},
  k_kusevi:()=>{const [a,b]=P(0,0);return shade(0,0,.2)+'<g transform="translate('+f(a)+' '+f(b)+')"><path d="M-1.500 0v-22h3v22z" fill="#8a6b45"/><path d="M-9-22h18v-13h-18z" fill="#fbeccb"/><path d="M-12-35L0-45l12 10z" fill="#5f86b8"/><circle cx="-4" cy="-28" r="2.400" fill="#3a2a18"/><circle cx="4" cy="-28" r="2.400" fill="#3a2a18"/></g>'},
  k_lale:()=>{let o=poly([P(0,0,.06),P(3.200,0,.06),P(3.200,1,.06),P(0,1,.06)],'#4a8f55');for(let i=0;i<20;i++){const [a,b]=P(.2+(i%10)*.31,.25+(i/10|0)*.5,.06);o+='<path d="M'+f(a)+' '+f(b)+'v-8" stroke="#2f7a45" stroke-width="1.300"/><path d="M'+f(a-3)+' '+f(b-13)+'l1.500 1.500 1.500-2.500 1.500 2.500 1.500-1.500q.5 6-3 6t-3-6z" fill="'+['#ff5d6c','#ffd257','#ff8ac0','#b86bff'][i%4]+'"/>'}return o},
  tree:()=>tree(0,0,1.150),tree2:()=>tree(0,0,.85,['#4b8a3a','#69a94d','#93cc6d']),cinar:()=>tree(0,0,1.500),cypress:()=>cypress(0,0,1),blossom:()=>blossom(0,0,.95),lamp:()=>lamp(0,0),flowers:()=>flowers(-.8,-.8,8,1),flowers2:()=>flowers(-.8,-.8,8,3),
  boat:()=>'<ellipse cx="0" cy="3" rx="24" ry="7" fill="#0b3a5a" opacity=".22"/><path d="M-22-4h44q-4 12-13 12h-18q-9 0-13-12z" fill="#a8653a"/><path d="M-22-4h44l-1.500 3.500h-41z" fill="#e0a063"/><path d="M0-4v-38" stroke="#6b4326" stroke-width="2.200"/><path d="M2-40q18 14 16 32H2z" fill="#fff8e4"/><path d="M-2-34q-12 12-12 26h12z" fill="#f0dcb2"/>',
  rock:()=>'<ellipse cx="0" cy="2" rx="13" ry="5" fill="#0b2a3a" opacity=".18"/><path d="M-11 1q-2-10 6-12 11-3 15 6 3 6-3 7-10 3-18-1z" fill="#b9bcc4"/><path d="M-6-9q7-4 12 0-6 1-8 5-4-1-4-5z" fill="#dfe2e8"/>',
  plot:()=>poly([P(0,0),P(2.400,0),P(2.400,2.200),P(0,2.200)],'#e8d3a0','opacity=".85"')+'<path d="M'+pts([P(.12,.12),P(2.280,.12),P(2.280,2.080),P(.12,2.080)])+'Z" fill="none" stroke="#fff" stroke-width="2" stroke-dasharray="6 5"/>'
 };
 const DEFS='<defs><linearGradient id="cD" x1="0" x2="1" y1="0" y2=".4"><stop stop-color="#b8d2ee"/><stop offset=".45" stop-color="#6f97cb"/><stop offset="1" stop-color="#34578f"/></linearGradient><linearGradient id="cC" x1="0" x2="1"><stop stop-color="#fff5da"/><stop offset=".5" stop-color="#f3e0b4"/><stop offset="1" stop-color="#c4a873"/></linearGradient><linearGradient id="cL" x1="0" x2="1"><stop stop-color="#9dbbe0"/><stop offset="1" stop-color="#3a5c92"/></linearGradient><linearGradient id="cG" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#8fc4e6"/><stop offset="1" stop-color="#3f74a8"/></linearGradient></defs>';
 // People and birds, drawn small and simple.
 const folk=(robe,skin,head,f2)=>'<ellipse cx="0" cy="1" rx="7" ry="2.800" fill="#0b2a3a" opacity=".22"/><path d="M-5.500 0q-1-13 2-17h7q3 4 2 17z" fill="'+robe+'"/><path d="M-1 0v-13" stroke="#000" stroke-opacity=".12" stroke-width="1.200"/>'+(f2?'<path d="M-6-14q-1-13 6-13t6 13q-6 4-12 0z" fill="'+head+'"/><circle cy="-20" r="4" fill="'+skin+'"/>':'<circle cy="-21" r="4.600" fill="'+skin+'"/><path d="M-4.600-22q0-5.500 4.600-5.500t4.600 5.500z" fill="'+head+'"/>');
 const FOLK=[folk('#3f7fbf','#e8b98d','#fff'),folk('#c25a7c','#f0c9a0','#f6d9e4',1),folk('#4c9a63','#c98f63','#f4f0e2'),folk('#e0a63c','#f0c9a0','#7a5cc0',1),folk('#8a6bc0','#e8b98d','#2f4a80'),folk('#2f8f9c','#d9a878','#ffe3a0',1)];

 // ---- The plan of the town (tiles) ----
 const KX=8,KY=7; // back corner of the külliye
 const PLOTS=[
  {id:'ev',q:'meydan',x:17.200,y:23,p:40},{id:'cesme',q:'meydan',x:23.600,y:18.700,p:60},{id:'ev2',q:'meydan',x:12.800,y:22.800,p:80},{id:'firin',q:'meydan',x:25.200,y:24.900,p:100},{id:'kiraat',q:'meydan',x:18.200,y:27.400,p:120},{id:'saat',q:'meydan',x:19.400,y:18.300,p:150},
  {id:'sadaka',q:'carsi',x:33.200,y:13.800,p:100},{id:'tezgah',q:'carsi',x:35.200,y:15.600,p:120},{id:'aktar',q:'carsi',x:31.400,y:9.400,p:150},{id:'sahaf',q:'carsi',x:35.400,y:9.600,p:190},{id:'han',q:'carsi',x:31.200,y:17.400,p:240},{id:'bedesten',q:'carsi',x:39,y:11.400,p:300}];
 const QUARTERS={meydan:{c:[22.300,22.600],units:0},kulliye:{c:[13,12.500],units:0},carsi:{c:[35.500,13.800],units:2},medrese:{c:[12,31],units:4,soon:1},liman:{c:[31,30],units:6,soon:1},bahce:{c:[24,3],units:9,soon:1}};
 // Roads: nodes and the edges between them; walkers and the companion keep to them.
 const N=[[22.300,22.300],[22.300,17],[17,17.300],[16,16.200],[22.300,14],[26.600,14.600],[29.200,14.600],[34,13],[34.300,8],[38.300,13],[34.300,16.800],[27.800,22.300],[28,26.500],[22.300,29],[16.400,22],[16,27.500],[20,22.300],[24.500,22.300],[22.300,25.200],[13,17.800],[18.200,12.500],[24,9]];
 const EDGE=[[0,1],[1,2],[2,3],[1,4],[4,5],[5,6],[6,7],[7,8],[7,9],[7,10],[0,17],[17,11],[11,12],[0,18],[18,13],[0,16],[16,14],[14,15],[3,19],[4,20],[4,21]];
 const NEXT=N.map((_,i)=>EDGE.filter(e=>e.includes(i)).map(e=>e[0]===i?e[1]:e[0]));
 const river=[[48,-6],[41,0],[34.500,3],[29.500,6],[28,11],[28,17],[30.500,21.500],[30,26],[26,31],[23,36],[22,46]];
 const DECO=[['cypress',15.600,19.800],['cypress',15.600,21],['tree2',28.800,24.400],['blossom',20.900,30.200],['blossom',25.800,17.600],['tree',14,27.600],['tree2',11,22.500],['tree',10.500,26.500],['blossom',14.300,29.500],['tree',18.200,20.900],['blossom',26.600,20.600],['tree',18.500,31],['tree2',20,33],['cypress',24.600,30.500],['tree',5,14],['tree2',4.500,17.500],['tree',6,20.500],['cypress',7,18.800],['blossom',9,21],['tree',20,9],['tree2',21.500,7],['tree',25.500,11.500],['cypress',19.300,11.200],['tree',26,6.500],['tree',31.200,13],['cypress',40.800,18.600],['cypress',42,17.600],['tree2',44.600,15.500],['tree',45,11],['tree',42,7.500],['tree2',38.500,6.500],['blossom',33,6.300],['tree',35,21.500],['tree2',38,20.500],['tree',33.500,24.500],['blossom',36.500,24.500],['tree',5,28],['tree2',7,33],['tree',3,24],['tree',15,37],['tree',17,3],['tree2',12,3.500],['tree',8,3],['tree2',3,9],['tree',2,5],['rock',27,20.500],['rock',31.700,8],['rock',28.800,28.500],['flowers',18.500,16],['flowers2',24,20.200],['flowers',20.600,28],['flowers2',30.800,15.800],['flowers',36.800,14.600],['flowers2',11,19.300],['lamp',21.200,21.200],['lamp',23.500,23.600],['lamp',21.400,16.400],['lamp',26,13.600],['lamp',33,12.200],['lamp',35.200,14.200],['lamp',23.300,26.600]];

 // Woods and meadows around the town, always the same ones; nothing grows on a road, in the river or on a plot.
 (()=>{let r=11;const rnd=()=>(r=(r*16807)%2147483647)/2147483647,seg=(p,a,b)=>{const dx=b[0]-a[0],dy=b[1]-a[1],k=Math.max(0,Math.min(1,((p[0]-a[0])*dx+(p[1]-a[1])*dy)/(dx*dx+dy*dy||1)));return Math.hypot(p[0]-a[0]-dx*k,p[1]-a[1]-dy*k)};
  const put=[];for(let i=0;i<2600&&put.length<190;i++){const mx=-1280+rnd()*2560,my=-120+rnd()*1300,p=[mx/52+my/26,my/26-mx/52],dc=Math.hypot(p[0]-23,p[1]-18);
   if(dc<13+rnd()*7)continue;if(EDGE.some(([a,b])=>seg(p,N[a],N[b])<1.700)||river.some((q,j)=>j&&seg(p,river[j-1],q)<3.300))continue;if(p[0]>KX-6&&p[0]<KX+16&&p[1]>KY-6&&p[1]<KY+13)continue;if(p[0]>28.500&&p[0]<46&&p[1]>6&&p[1]<24)continue;if(put.some(q=>Math.hypot(q[1]-p[0],q[2]-p[1])<1.250))continue;
   put.push([['tree','tree2','cypress','tree','tree2','rock','flowers','tree','blossom'][rnd()*9|0],p[0],p[1]])}DECO.push(...put)})();

 // ---- State ----
 const meta=()=>{const st=app();if(!st)return{b:{}};const mm=st.marketMeta=st.marketMeta&&typeof st.marketMeta==='object'?st.marketMeta:{};const c=mm.city=mm.city&&typeof mm.city==='object'?mm.city:{b:{}};if(!c.b||typeof c.b!=='object')c.b={};return c};
 const bal=()=>Math.max(0,Math.round(Number(app()?.currency)||0));
 function unitsDone(){const F=window.DEEN_FIVE_STAGE;if(!F?.all)return 0;try{const by={};for(const d of F.all())(by[d.unit]=by[d.unit]||[]).push(F.done(d.id));return Object.values(by).filter(a=>a.length&&a.every(Boolean)).length}catch(_){return 0}}
 let units=0;const openQ=q=>!QUARTERS[q].soon&&units>=QUARTERS[q].units;
 const kset=()=>{const n=window.DEEN_KULLIYE?.built?.()||0,s={};(window.DEEN_KULLIYE?.pieces||[]).slice(0,n).forEach(p=>s[p[0]]=1);return s};

 // ---- Pictures: SVG text -> bitmap, once per drawing ----
 const cache=new Map();
 function sprite(key,svg,x0,y0,w,h,scale=3){
  let s=cache.get(key);if(s)return s;s={x:x0,y:y0,w,h,img:null};cache.set(key,s);
  const im=new Image();im.onload=()=>{const c=document.createElement('canvas');c.width=Math.ceil(w*scale);c.height=Math.ceil(h*scale);c.getContext('2d').drawImage(im,0,0,c.width,c.height);s.img=c;dirty=true;URL.revokeObjectURL(u)};
  const u=URL.createObjectURL(new Blob(['<svg xmlns="http://www.w3.org/2000/svg" width="'+w*scale+'" height="'+h*scale+'" viewBox="'+[x0,y0,w,h].join(' ')+'">'+DEFS+svg+'</svg>'],{type:'image/svg+xml'}));im.src=u;return s}
 const BOX={han:[-150,-110,330,280],bedesten:[-120,-110,280,250],k_mescit:[-190,-210,360,410],k_minare:[-34,-250,68,275],saat:[-60,-180,140,230],tezgah:[-90,-70,210,190],k_kutuphane:[-90,-120,190,210],k_mektep:[-85,-95,180,185],k_imaret:[-80,-90,200,190],k_lale:[-40,-30,140,80],k_sadirvan:[-60,-95,125,130]};
 const get=(id,s)=>{const b=BOX[id]||(/^(tree|cinar|blossom|cypress)/.test(id)?[-52,-92,110,110]:/^(lamp|flowers|rock|boat|k_kusevi|sadaka)/.test(id)?[-50,-70,100,110]:[-90,-125,190,235]);return sprite(id+(s?JSON.stringify(s):''),ART[id](s||{}),...b)};
 const pet=()=>{const a=String(app()?.profile?.companion||'owl');return ['lion','owl','wolf','cat','turtle','eagle'].includes(a)?a:'owl'};
 let petImg=null,petKey='';
 function petPic(){const a=pet(),k='assets/companions/outfits/'+a+'/ot_thobe.webp';if(petKey!==k){petKey=k;petImg=new Image();petImg.src=k}return petImg.complete&&petImg.naturalWidth?petImg:null}

 // ---- Ground: painted once ----
 const GW={x:-1330,y:-190,w:2660,h:1420},GS=1.250;let ground=null,groundKey='';
 function paintGround(){
  const key=[units,JSON.stringify(kset())].join('|');if(ground&&groundKey===key)return;groundKey=key;
  const c=ground||document.createElement('canvas');c.width=GW.w*GS;c.height=GW.h*GS;const g=c.getContext('2d');g.setTransform(GS,0,0,GS,-GW.x*GS,-GW.y*GS);
  const lg=g.createLinearGradient(0,GW.y,0,GW.y+GW.h);lg.addColorStop(0,'#8fcf7a');lg.addColorStop(1,'#5fb067');g.fillStyle=lg;g.fillRect(GW.x,GW.y,GW.w,GW.h);
  let r=7;const rnd=()=>(r=(r*16807)%2147483647)/2147483647;
  for(let i=0;i<150;i++){const x=GW.x+rnd()*GW.w,y=GW.y+rnd()*GW.h,s=30+rnd()*90;g.fillStyle=i%2?'rgba(255,255,190,.10)':'rgba(20,110,70,.09)';g.beginPath();g.ellipse(x,y,s,s*.45,0,0,7);g.fill()}
  g.strokeStyle='rgba(40,120,70,.35)';g.lineWidth=1.300;for(let i=0;i<900;i++){const x=GW.x+rnd()*GW.w,y=GW.y+rnd()*GW.h;g.beginPath();g.moveTo(x-2,y);g.lineTo(x-3,y-4);g.moveTo(x,y);g.lineTo(x,y-5);g.moveTo(x+2,y);g.lineTo(x+3,y-4);g.stroke()}
  const curve=a=>{const q=a.map(p=>P(...p));g.beginPath();g.moveTo(...q[0]);for(let i=1;i<q.length-1;i++)g.quadraticCurveTo(...q[i],(q[i][0]+q[i+1][0])/2,(q[i][1]+q[i+1][1])/2);g.lineTo(...q[q.length-1])};
  g.lineCap=g.lineJoin='round';const stroke=(w,s)=>{g.lineWidth=w;g.strokeStyle=s;g.stroke()};
  curve(river);stroke(104,'#d9c58f');stroke(92,'#4f9fcf');stroke(78,'#63b6e2');stroke(46,'#7ac8ee');
  // a quay in the south for the harbour to come
  // roads
  for(const[w,s]of[[34,'#c9b078'],[28,'#ead6a4']])for(const[a,b]of EDGE){if(!openQ('carsi')&&(a>=7||b>=7)&&a>=6&&b<=10&&b>=7)continue;g.beginPath();g.moveTo(...P(...N[a]));g.lineTo(...P(...N[b]));stroke(w,s)}
  g.fillStyle='rgba(150,120,60,.35)';for(const[a,b]of EDGE){const A=P(...N[a]),B=P(...N[b]),n=Math.hypot(B[0]-A[0],B[1]-A[1])/13|0;for(let i=1;i<n;i++){const k=i/n,x=A[0]+(B[0]-A[0])*k+(rnd()-.5)*18,y=A[1]+(B[1]-A[1])*k+(rnd()-.5)*10;g.beginPath();g.ellipse(x,y,3.200,1.700,0,0,7);g.fill()}}
  const plate=(x,y,w,d,fill,line)=>{g.beginPath();[[x,y],[x+w,y],[x+w,y+d],[x,y+d]].forEach((p,i)=>i?g.lineTo(...P(...p)):g.moveTo(...P(...p)));g.closePath();g.fillStyle=fill;g.fill();if(line){g.save();g.clip();g.strokeStyle=line;g.lineWidth=1;for(let i=0;i<=w;i++){g.beginPath();g.moveTo(...P(x+i,y));g.lineTo(...P(x+i,y+d));g.stroke()}for(let i=0;i<=d;i++){g.beginPath();g.moveTo(...P(x,y+i));g.lineTo(...P(x+w,y+i));g.stroke()}g.restore()}};
  // the round square with an eight-pointed star
  {const [cx,cy]=P(22.300,22.300);g.fillStyle='#c9b078';g.beginPath();g.ellipse(cx,cy+2,118,60,0,0,7);g.fill();g.fillStyle='#f0dfb4';g.beginPath();g.ellipse(cx,cy,112,56,0,0,7);g.fill();for(const[R1,R2,col]of[[88,62,'#d9b56a'],[78,55,'#f7ebc9'],[46,32,'#5fa3c9'],[36,25,'#e9f4fb']]){g.fillStyle=col;g.beginPath();for(let i=0;i<16;i++){const a=i*Math.PI/8,q=i%2?R2:R1;g[i?'lineTo':'moveTo'](cx+Math.cos(a)*q,cy+Math.sin(a)*q/2)}g.closePath();g.fill()}}
  const k=kset();if(k.avlu)plate(KX-.6,KY-.6,11.200,11.200,'#eedfb6','rgba(150,120,60,.28)');else plate(KX-.6,KY-.6,11.200,11.200,'rgba(232,211,160,.55)');
  if(openQ('carsi'))plate(30.700,8.800,13.200,13.400,'rgba(236,216,170,.75)','rgba(150,120,60,.12)');
  ground=c;
 }

 // ---- Things on the map, sorted by depth ----
 let things=[];
 function layout(){
  const k=kset(),m=meta();things=[];const put=(id,x,y,o={})=>things.push({id,x,y,z:x+y,...o});
  for(const p of PLOTS){if(m.b[p.id]){const w={han:[5,4.400],bedesten:[4.600,3.400],tezgah:[3.800,3.200],kiraat:[3,2.600],saat:[1.300,1.300],cesme:[1.700,.9],sadaka:[1,1]}[p.id]||[2.600,2.300];put(p.id,p.x,p.y,{z:p.x+p.y+(w[0]+w[1])/2,plot:p,fresh:p.id===freshId})}else if(openQ(p.q))put('plot',p.x,p.y,{z:-1e3,plot:p,empty:1})}
  if(k.mescit)put('k_mescit',KX+1.200,KY+1.200,{z:KX+KY+7.400,arg:{kubbe:!!k.kubbe,revak:!!k.revak,tackapi:!!k.tackapi},k:1});
  if(k.minare)put('k_minare',KX+.6,KY+7,{k:1});if(k.minare2)put('k_minare',KX+7,KY+.6,{k:1});
  if(k.sadirvan)put('k_sadirvan',KX+8.300,KY+8.300,{k:1});if(k.cinar){put('cinar',KX+4.500,KY+9.600,{k:1});put('cinar',KX+9.700,KY+4.300,{k:1})}
  if(k.mektep)put('k_mektep',KX-3.600,KY+4.800,{z:KX+KY+3.800,k:1});if(k.kutuphane)put('k_kutuphane',KX+4.600,KY-4,{z:KX+KY+3.400,k:1});if(k.imaret)put('k_imaret',KX+11.300,KY+.4,{z:KX+KY+14.500,k:1});
  if(k.lale){put('k_lale',KX+5.800,KY+10.800,{k:1});put('k_lale',KX-.2,KY+10.800,{k:1})}if(k.kusevi)put('k_kusevi',KX+10.300,KY+8.600,{k:1});if(k.kandil)for(const[a,b]of[[6.900,9.800],[9.800,6.900],[2.500,9.900],[9.900,2.500]])put('lamp',KX+a,KY+b,{k:1});
  for(const[id,x,y]of DECO)if(!(openQ('carsi')===false&&0))put(id,x,y);
  things.sort((a,b)=>a.z-b.z)}

 // ---- Walkers ----
 let walkers=[],hero=null;const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
 const allowed=i=>openQ('carsi')||!(i>=7&&i<=10);
 function people(){const n=Math.min(9,2+Object.keys(meta().b).length+Math.floor((window.DEEN_KULLIYE?.built?.()||0)/4));while(walkers.length<n){const a=[0,1,2,4,11,14,18,13][walkers.length%8];walkers.push({pic:walkers.length%FOLK.length,at:N[a].slice(),from:a,to:NEXT[a][0],sp:.7+Math.random()*.5,off:(Math.random()-.5)*.5,ph:Math.random()*6,wait:Math.random()*3})}}
 function route(from,to){const Q=[from],prev={[from]:-1};while(Q.length){const c=Q.shift();if(c===to)break;for(const n of NEXT[c])if(!(n in prev)&&allowed(n)){prev[n]=c;Q.push(n)}}if(!(to in prev))return[];const out=[];for(let c=to;c!==-1;c=prev[c])out.unshift(c);return out}
 const nearest=p=>{let b=0,d=1e9;N.forEach((n,i)=>{if(!allowed(i))return;const q=dist(n,p);if(q<d){d=q;b=i}});return b};
 function go(p){if(!hero)return;const a=nearest(hero.at),b=nearest(p);hero.path=route(a,b).map(i=>N[i].slice());if(hero.path.length>1&&dist(hero.at,N[a])<.2)hero.path.shift();if(dist(N[b],p)<2.200)hero.path.push(p)}
 function step(w,dt){if(w.wait>0){w.wait-=dt;return}const B=N[w.to],d=dist(w.at,B);if(d<.08){const o=NEXT[w.to].filter(i=>i!==w.from&&allowed(i)),n=o.length?o[Math.random()*o.length|0]:w.from;w.from=w.to;w.to=n;if(Math.random()<.25)w.wait=1+Math.random()*3;return}const s=Math.min(d,w.sp*dt);w.dx=(B[0]-w.at[0])-(B[1]-w.at[1]);w.at[0]+=(B[0]-w.at[0])/d*s;w.at[1]+=(B[1]-w.at[1])/d*s}

 // ---- Screen ----
 let el=null,cv=null,g=null,from=null,raf=0,last=0,dirty=true,time=0,sel=null,freshId='',freshAt=0,cam={x:0,y:560,s:1},vw=0,vh=0,dpr=1,birds=[],hour=null;
 const phase=()=>{const h=hour??new Date().getHours();return h>=5&&h<8?'dawn':h>=8&&h<17?'day':h>=17&&h<20?'dusk':'night'};
 const clamp=()=>{const mn=Math.max(vw/(GW.w-80),vh/(GW.h-80),.42);cam.s=Math.max(mn,Math.min(2.400,cam.s));const hx=vw/2/cam.s,hy=vh/2/cam.s;cam.x=Math.max(GW.x+hx+20,Math.min(GW.x+GW.w-hx-20,cam.x));cam.y=Math.max(GW.y+hy+20,Math.min(GW.y+GW.h-hy-20,cam.y))};
 const toMap=(px,py)=>[(px-vw/2)/cam.s+cam.x,(py-vh/2)/cam.s+cam.y],toTile=(mx,my)=>[mx/U/2+my/U,my/U-mx/U/2];
 const drawS=(s,x,y,k=1,a=1)=>{if(!s.img)return;if(a!==1)g.globalAlpha=a;g.drawImage(s.img,x+s.x*k,y+s.y*k,s.w*k,s.h*k);if(a!==1)g.globalAlpha=1};
 function frame(now){
  raf=el?requestAnimationFrame(frame):0;if(!el||document.hidden)return;const dt=Math.min(.05,(now-last)/1000||0);if(now-last<30)return;last=now;const calm=reduced();if(!calm)time+=dt;
  if(glide){const k=Math.min(1,(now-glide.t)/glide.d),e=1-Math.pow(1-k,3);cam.x=glide.a[0]+(glide.b[0]-glide.a[0])*e;cam.y=glide.a[1]+(glide.b[1]-glide.a[1])*e;cam.s=glide.a[2]+(glide.b[2]-glide.a[2])*e;clamp();if(k>=1)glide=null}
  else if(!ptr.size&&(Math.abs(vel[0])>.05||Math.abs(vel[1])>.05)){cam.x-=vel[0]/cam.s;cam.y-=vel[1]/cam.s;vel[0]*=.9;vel[1]*=.9;clamp()}
  if(!calm){walkers.forEach(w=>step(w,dt))}
  if(hero&&hero.path?.length){const B=hero.path[0],d=dist(hero.at,B),s=Math.min(d,2.600*dt);if(d<.06)hero.path.shift();else{hero.dx=(B[0]-hero.at[0])-(B[1]-hero.at[1]);hero.at[0]+=(B[0]-hero.at[0])/d*s;hero.at[1]+=(B[1]-hero.at[1])/d*s;hero.walk=(hero.walk||0)+dt}if(!hero.path.length)meta().at=hero.at.map(v=>Math.round(v*10)/10)}
  draw(now)}
 function draw(now){
  g.setTransform(dpr,0,0,dpr,0,0);g.clearRect(0,0,vw,vh);g.setTransform(dpr*cam.s,0,0,dpr*cam.s,dpr*(vw/2-cam.x*cam.s),dpr*(vh/2-cam.y*cam.s));
  const x0=cam.x-vw/2/cam.s,x1=cam.x+vw/2/cam.s,y0=cam.y-vh/2/cam.s,y1=cam.y+vh/2/cam.s,seen=(x,y,m=230)=>x>x0-m&&x<x1+m&&y>y0-60&&y<y1+m+60;
  g.imageSmoothingQuality='high';g.drawImage(ground,GW.x,GW.y,GW.w,GW.h);
  // glints on the river and a boat
  g.strokeStyle='rgba(255,255,255,.55)';g.lineWidth=2;g.lineCap='round';for(let i=0;i<26;i++){const k=((i/26+time*.012)%1)*(river.length-1),a=Math.floor(k),q=k-a,A=river[a],B=river[Math.min(river.length-1,a+1)],[x,y]=P(A[0]+(B[0]-A[0])*q,A[1]+(B[1]-A[1])*q),o=((i*37)%50)-25;if(!seen(x,y,20))continue;g.globalAlpha=.35+.35*Math.sin(time*2+i);g.beginPath();g.moveTo(x+o-6,y+o*.3);g.quadraticCurveTo(x+o,y+o*.3-3,x+o+6,y+o*.3);g.stroke()}g.globalAlpha=1;
  bridge();
  const items=things.map(o=>o),act=[];for(const w of walkers)act.push({z:w.at[0]+w.at[1]+.2,w});if(hero)act.push({z:hero.at[0]+hero.at[1]+.3,hero});
  {const k=(time*.02+.35)%1*4+4,a=Math.floor(k),q=k-a,A=river[a],B=river[a+1];if(B)act.push({z:A[0]+A[1]+(B[0]+B[1]-A[0]-A[1])*q-3,boat:[A[0]+(B[0]-A[0])*q,A[1]+(B[1]-A[1])*q]})}
  const all=items.concat(act).sort((a,b)=>a.z-b.z);
  for(const o of all){
   if(o.id){const [x,y]=P(o.x,o.y);if(!seen(x,y))continue;let k=1,dy=0,al=1;if(o.empty){const on=sel&&sel.plot===o.plot;al=on?1:.8+.2*Math.sin(time*2.500)}
    if(o.fresh&&freshAt){const e=(now-freshAt)/620;if(e<1){k=.55+.45*(1-Math.pow(1-e,3))+Math.sin(e*Math.PI)*.1;dy=-(1-Math.min(1,e*1.300))*60;al=Math.min(1,e*2)}}
    if(/^(tree|cinar|blossom|cypress)/.test(o.id)){g.save();g.translate(x,y);g.transform(1,0,Math.sin(time*1.200+o.x)*.018,1,0,0);drawS(get(o.id),0,0);g.restore()}else drawS(get(o.id,o.arg),x,y+dy,k,al);
    if(o.empty)plus(o,x,y)}
   else if(o.w){const w=o.w,[x,y]=P(w.at[0]+w.off,w.at[1]-w.off),mv=w.wait>0?0:Math.abs(Math.sin(time*7+w.ph))*2.500;if(!seen(x,y,30))continue;const s=sprite('folk'+w.pic,FOLK[w.pic],-14,-34,28,40);g.save();g.translate(x,y-mv);if(w.dx<0)g.scale(-1,1);drawS(s,0,0,.92);g.restore()}
   else if(o.boat){const [x,y]=P(...o.boat);drawS(get('boat'),x,y+Math.sin(time*1.500)*1.500,.95)}
   else if(o.hero){const [x,y]=P(...hero.at),im=petPic(),mv=hero.path?.length?Math.abs(Math.sin(hero.walk*9))*5:Math.sin(time*2)*.8;g.fillStyle='rgba(11,42,58,.28)';g.beginPath();g.ellipse(x,y+1,17,7,0,0,7);g.fill();g.strokeStyle='rgba(255,217,120,.9)';g.lineWidth=2;g.beginPath();g.ellipse(x,y+1,20,9,0,0,7);g.stroke();if(im){const h=64,w=h*im.naturalWidth/im.naturalHeight;g.save();g.translate(x,y+4-mv);if(hero.dx<0)g.scale(-1,1);if(hero.path?.length)g.rotate(Math.sin(hero.walk*9)*.05);g.drawImage(im,-w/2,-h,w,h);g.restore()}}}
  if(meta().b.firin)smoke(27.200,25.400,70);if(kset().imaret)for(const a of[.7,1.700,2.700])smoke(KX+11.300+a,KY+1.400,54);
  // the mahya between the minarets
  const kk=kset();if(kk.mahya&&kk.minare2){const A=P(KX+.6,KY+7,5.300),B=P(KX+7,KY+.6,5.300);g.fillStyle='#ffe28a';g.shadowColor='#ffcf5a';g.shadowBlur=6*cam.s;for(let i=0;i<=22;i++){const u=i/22;g.beginPath();g.arc(A[0]+(B[0]-A[0])*u,A[1]+(B[1]-A[1])*u+34*u*(1-u)*2,1.900,0,7);g.fill()}g.shadowBlur=0}
  // birds
  g.strokeStyle='rgba(255,255,255,.95)';g.lineWidth=2;for(const b of birds){const x=GW.x+((b.x+time*b.v)%GW.w),y=b.y+Math.sin(time*.6+b.p)*20,s=5+Math.sin(time*7+b.p)*3;if(!seen(x,y,20))continue;g.beginPath();g.moveTo(x-9,y-s*.4);g.quadraticCurveTo(x-4,y-s,x,y);g.quadraticCurveTo(x+4,y-s,x+9,y-s*.4);g.stroke()}
  if(!sel?.k&&(window.DEEN_KULLIYE?.built?.()||0)<16){const [x,y]=P(KX+5,KY+5,kset().kubbe?8.600:kset().mescit?4.200:0),nx=window.DEEN_KULLIYE.pieces[window.DEEN_KULLIYE.built()];mark(x,y,nx&&bal()>=nx[1],Math.abs(Math.sin(time*2.200))*4)}
  light();fog();labels()}
 function bridge(){const [x,y]=P(28.050,14.600);g.save();g.translate(x,y);const Q=(a,b,z)=>P(a,b,z);const pl=(a,c)=>{g.fillStyle=c;g.beginPath();a.forEach((p,i)=>g[i?'lineTo':'moveTo'](...p));g.closePath();g.fill()};
  const arc=[];for(let i=0;i<=12;i++){const u=i/12;arc.push([-2.300+4.600*u,Math.sin(u*Math.PI)*.62])}
  pl([...arc.map(([a,z])=>Q(a,.62,z+.05)),Q(2.300,.62,-.3),...Array.from({length:9},(_,i)=>{const r=i/8*Math.PI;return Q(Math.cos(r)*1.250,.62,-.3+Math.sin(r)*.62)}),Q(-2.300,.62,-.3)],'#d8c08c');
  pl([...arc.map(([a,z])=>Q(a,-.62,z+.05)),...arc.slice().reverse().map(([a,z])=>Q(a,.62,z+.05))],'#f3e4bd');
  g.strokeStyle='#b99c62';g.lineWidth=1;for(let i=1;i<12;i++){g.beginPath();g.moveTo(...Q(arc[i][0],-.62,arc[i][1]+.05));g.lineTo(...Q(arc[i][0],.62,arc[i][1]+.05));g.stroke()}
  for(const s of[-.62,.62]){pl([...arc.map(([a,z])=>Q(a,s,z+.05)),...arc.slice().reverse().map(([a,z])=>Q(a,s,z+.38))],s<0?'#e4d0a0':'#efdfb6')}g.restore()}
 const smoke=(tx,ty,h)=>{const [x,y]=P(tx,ty);for(let i=0;i<4;i++){const u=(time*.22+i/4)%1;g.globalAlpha=.42*(1-u);g.fillStyle='#fff';g.beginPath();g.arc(x+u*16+Math.sin(time+i)*2,y-h-u*46,4+u*9,0,7);g.fill()}g.globalAlpha=1};
 function plus(o,x,y){const [a,b]=P(1.200,1.100),on=sel&&sel.plot===o.plot;mark(x+a,y+b-6,bal()>=o.plot.p,on?Math.abs(Math.sin(time*3))*5:0,on?17:14)}
 function mark(x,y,ok,up=0,r=14){g.save();g.translate(x,y-up);g.fillStyle=ok?'#ffd257':'#dfe6fb';g.strokeStyle='#fff';g.lineWidth=2.500;g.beginPath();g.arc(0,0,r,0,7);g.fill();g.stroke();g.strokeStyle=ok?'#6b4510':'#6b7aa8';g.lineWidth=3.500;g.beginPath();g.moveTo(-6,0);g.lineTo(6,0);g.moveTo(0,-6);g.lineTo(0,6);g.stroke();g.restore()}
 // Evening and night: a dark veil, then the lamps and windows shine through it.
 function light(){const p=phase();if(p==='day')return;g.save();g.setTransform(dpr,0,0,dpr,0,0);g.globalCompositeOperation='multiply';g.fillStyle=p==='night'?'#4a5fa8':p==='dusk'?'#eebfae':'#f8dccb';g.fillRect(0,0,vw,vh);g.restore();if(p==='dawn')return;
  g.save();g.globalCompositeOperation='lighter';const gl=(x,y,r,a)=>{const q=g.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,'rgba(255,196,96,'+a+')');q.addColorStop(1,'rgba(255,170,60,0)');g.fillStyle=q;g.fillRect(x-r,y-r,2*r,2*r)},n=p==='night'?1:.55;
  for(const o of things){const [x,y]=P(o.x,o.y);if(o.id==='lamp')gl(x,y-18,52,.8*n);else if(o.plot&&!o.empty)gl(x,y+22,74,.42*n);else if(o.id==='k_mescit'){gl(x,y+70,190,.42*n);gl(x-60,y+60,60,.4*n);gl(x+60,y+60,60,.4*n)}else if(/^k_(mek|kut|ima|sad)/.test(o.id))gl(x,y+16,70,.42*n)}g.restore()}
 // Quarters that are still closed lie under clouds.
 const fade={};
 function fog(){for(const q in QUARTERS){if(openQ(q)&&!fade[q])continue;const [x,y]=P(...QUARTERS[q].c);const part=fade[q]?Math.max(0,Math.min(1,(performance.now()-fade[q])/1800)):0;if(part>=1){delete fade[q];continue}cloudBank(x,y,part,QUARTERS[q].soon?1.150:1.300)}}
 const CLOUD='<g fill="#c9dcf2"><ellipse cx="0" cy="9" rx="70" ry="20"/><circle cx="-34" cy="0" r="24"/><circle cx="30" cy="0" r="27"/><circle cx="-3" cy="-10" r="32"/></g><g fill="#fff"><ellipse cx="0" cy="4" rx="66" ry="17"/><circle cx="-35" cy="-4" r="22"/><circle cx="29" cy="-5" r="25"/><circle cx="-4" cy="-14" r="30"/></g>';
 function cloudBank(x,y,part,size){const s=sprite('cloud',CLOUD,-76,-50,152,84,2),l=[];for(let i=0;i<13;i++){const a=i*2.399,r=22+i*9.500;l.push([x+Math.cos(a)*r*1.550*size+Math.sin(time*.25+i)*7+Math.cos(a)*part*300,y+Math.sin(a)*r*.7*size+Math.sin(a)*part*150,.85+(i%3)*.22])}l.sort((a,b)=>a[1]-b[1]);const al=(phase()==='night'?.55:.94)*(1-part);for(const c of l)drawS(s,c[0],c[1],c[2],al)}
 function labels(){g.save();g.setTransform(dpr,0,0,dpr,0,0);const L0=t();g.textAlign='center';g.textBaseline='middle';for(const q in QUARTERS){const Q=QUARTERS[q],[mx,my]=P(...Q.c),op=openQ(q);if(op&&cam.s>.88)continue;const x=(mx-cam.x)*cam.s+vw/2,y=(my-(op?({kulliye:215,meydan:-96,carsi:-150}[q]||120):0)-cam.y)*cam.s+vh/2;if(x<-80||x>vw+80||y<40||y>vh)continue;const s=(op?'':'🔒 ').replace('🔒 ','')+L0.d[q];g.font='900 14px Nunito,system-ui,sans-serif';const w=g.measureText(s).width+(op?22:42);g.fillStyle=op?'rgba(16,28,72,.86)':'rgba(16,28,72,.72)';g.strokeStyle=op?'#ffd76a':'rgba(200,212,245,.6)';g.lineWidth=1.500;g.beginPath();g.roundRect(x-w/2,y-14,w,28,14);g.fill();g.stroke();g.fillStyle=op?'#ffe7a8':'#dfe7ff';g.fillText(s,x+(op?0:9),y+1);if(!op){const lx=x-w/2+17;g.fillStyle='#f0bd52';g.beginPath();g.roundRect(lx-5.500,y-2,11,8.500,2.500);g.fill();g.strokeStyle='#c9d4f5';g.lineWidth=2;g.beginPath();g.arc(lx,y-2.500,3.500,Math.PI,0);g.stroke()}}g.restore()}

 // ---- Panel ----
 const GEM=()=>window.DEEN_MARKET?.pic?.('gem')||'◆';
 const total=()=>PLOTS.length+(window.DEEN_KULLIYE?.pieces?.length||0),have=()=>PLOTS.filter(p=>meta().b[p.id]).length+(window.DEEN_KULLIYE?.built?.()||0);
 function panel(msg){const L0=t(),box=el.querySelector('.cty-card');let h='';
  if(!sel)h='<p class="cty-tip">'+esc(L0.tip)+'</p>';
  else if(sel.q){const Q=QUARTERS[sel.q],n=Q.units-units;h='<div class="cty-tx"><b>'+esc(L0.d[sel.q])+'</b><p>'+esc(Q.soon?L0.soon+(n>0?' · '+L0.open(n):''):n>0?L0.open(n):'')+'</p></div>'+(n>0?'<button type="button" class="cty-go" data-c="lesson">'+esc(L0.lesson)+'</button>':'')}
  else if(sel.k)h='<div class="cty-tx"><b>'+esc(L0.d.kulliye)+'</b><p>'+esc((window.DEEN_KULLIYE?.built?.()||0)+' / '+(window.DEEN_KULLIYE?.pieces?.length||16))+'</p></div><button type="button" class="cty-build" data-c="kulliye">'+esc(L0.enter)+'</button>';
  else{const p=sel.plot,b=L0.b[p.id],got=!!meta().b[p.id],short=p.p-bal();h='<div class="cty-tx"><b>'+esc(msg||b[0])+'</b><p>'+esc(got?b[1]:short>0?L0.more(short):b[1])+'</p></div>'+(got?'':short>0?'<button type="button" class="cty-go" data-c="lesson">'+esc(L0.lesson)+'</button>':'<button type="button" class="cty-build" data-c="build">'+esc(L0.build)+'<span>'+GEM()+p.p+'</span></button>')}
  box.innerHTML=h;box.classList.toggle('new',!!msg);el.querySelector('.cty-bal b').textContent=bal();el.querySelector('.cty-n').textContent=L0.count(have(),total())}
 function build(id){const p=PLOTS.find(x=>x.id===id),st=app(),m=meta();if(!p||!st||m.b[p.id]||!openQ(p.q)||bal()<p.p)return false;st.currency=bal()-p.p;m.b[p.id]=Date.now();try{saveState()}catch(_){}try{updateUI()}catch(_){}
  if(el){freshId=p.id;freshAt=performance.now();get(p.id);layout();people();hap('success');snd('reward');sel={plot:p};panel(t().built(t().b[p.id][0]));try{if(!reduced())window.DEEN_DS_MOTION?.confetti?.(el)}catch(_){}go([p.x+1.200,p.y+3.200])}return true}
 const OPENED={tr:q=>q+' açıldı!',en:q=>q+' is open!',de:q=>q+' ist offen!',fr:q=>q+' : c’est ouvert !',ar:q=>'فُتح '+q+'!'};
 function greet(){const m=meta(),seen=m.q=Array.isArray(m.q)?m.q:[];const nu=Object.keys(QUARTERS).filter(q=>QUARTERS[q].units>0&&openQ(q)&&!seen.includes(q));if(!nu.length)return;const q=nu[0];seen.push(q);try{saveState()}catch(_){}
  fade[q]=performance.now()+1500;const [x,y]=QUARTERS[q].c;setTimeout(()=>{if(!el)return;fly(x,y,Math.max(cam.s,.8),1200);setTimeout(()=>{if(!el)return;snd('reward');hap('success');const c=el.querySelector('.cty-card');c.innerHTML='<div class="cty-tx"><b>'+esc(OPENED[lang()](t().d[q]))+'</b><p>'+esc(t().tip)+'</p></div>';c.classList.add('new');try{if(!reduced())window.DEEN_DS_MOTION?.confetti?.(el)}catch(_){}},1300)},400)}
 let glide=null,vel=[0,0];const ptr=new Map();
 const fly=(tx,ty,s=cam.s,d=520,dy=60)=>{const [x,y]=P(tx,ty);glide={t:performance.now(),d:reduced()?1:d,a:[cam.x,cam.y,cam.s],b:[x,y+dy/s,s]}};
 function tap(px,py){const [mx,my]=toMap(px,py),[tx,ty]=toTile(mx,my);
  for(const q in QUARTERS)if(!openQ(q)&&Math.hypot(mx-P(...QUARTERS[q].c)[0],(my-P(...QUARTERS[q].c)[1])*1.800)<150){sel={q};hap('select');panel();fly(...QUARTERS[q].c);return}
  // buildings: the frontmost whose picture holds the point
  const l=things.filter(o=>o.plot||o.k).slice().reverse();for(const o of l){const [x,y]=P(o.x,o.y);if(o.empty){if(tx>o.x-.3&&tx<o.x+2.700&&ty>o.y-.3&&ty<o.y+2.500){sel={plot:o.plot};hap('select');panel();fly(o.x+1.200,o.y+1.100,Math.max(cam.s,1.050));return}continue}
   const s=get(o.id,o.arg);if(!s.img)continue;const ix=(mx-x-s.x)/s.w,iy=(my-y-s.y)/s.h;if(ix<0||iy<0||ix>1||iy>1)continue;let a=0;try{a=s.img.getContext('2d',{willReadFrequently:true}).getImageData(ix*s.img.width|0,iy*s.img.height|0,1,1).data[3]}catch(_){}if(a>120){sel=o.k?{k:1}:{plot:o.plot};hap('select');panel();return}}
  if(tx>KX-.6&&tx<KX+10.600&&ty>KY-.6&&ty<KY+10.600){sel={k:1};hap('select');panel();return}
  sel=null;panel();hap('tap');go([tx,ty])}
 function size(){if(!el)return;dpr=Math.min(2,window.devicePixelRatio||1);vw=cv.clientWidth;vh=cv.clientHeight;cv.width=vw*dpr;cv.height=vh*dpr;clamp()}
 function open(o={}){if(el)return;units=o.units??unitsDone();hour=o.hour??null;from=document.activeElement;sel=null;freshId='';el=document.createElement('section');el.className='cty';el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');el.setAttribute('aria-label',t().t);el.dir=lang()==='ar'?'rtl':'ltr';
  el.innerHTML='<canvas class="cty-map" role="img" aria-label="'+esc(t().t)+'"></canvas><header class="cty-top"><button type="button" class="cty-back" data-c="close" aria-label="'+esc(t().back)+'"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg></button><div class="cty-ttl"><h1>'+esc(t().t)+'</h1><small class="cty-n"></small></div><span class="cty-bal">'+GEM()+'<b></b></span></header><div class="cty-card" role="status"></div>';
  (document.getElementById('phone')||document.body).append(el);cv=el.querySelector('canvas');g=cv.getContext('2d');paintGround();layout();walkers=[];people();const at=meta().at;hero={at:Array.isArray(at)&&at.length===2?at.map(Number):[22.300,23.400],path:[],dx:1,walk:0};
  birds=Array.from({length:7},(_,i)=>({x:i*380,y:60+(i*137)%900,v:22+(i%3)*8,p:i}));size();cam={x:P(22,20)[0],y:P(22,20)[1],s:Math.max(.62,vw/640)};if(o.cam)Object.assign(cam,o.cam);clamp();panel();greet();
  cv.addEventListener('pointerdown',down);cv.addEventListener('pointermove',move);for(const k of['pointerup','pointercancel'])cv.addEventListener(k,up);cv.addEventListener('wheel',e=>{e.preventDefault();zoom(Math.exp(-e.deltaY*.0015),e.offsetX,e.offsetY)},{passive:false});el.addEventListener('click',click);window.addEventListener('resize',size);
  last=0;raf=requestAnimationFrame(frame);requestAnimationFrame(()=>el&&el.classList.add('in'));try{el.querySelector('.cty-back').focus({preventScroll:true})}catch(_){}}
 function close(){if(!el)return;cancelAnimationFrame(raf);window.removeEventListener('resize',size);const e=el;el=null;ptr.clear();try{saveState()}catch(_){}e.classList.remove('in');setTimeout(()=>e.remove(),reduced()?0:220);try{from?.focus?.({preventScroll:true})}catch(_){}document.dispatchEvent(new CustomEvent('deen:city-closed'))}
 function zoom(k,px,py){const a=toMap(px,py);cam.s*=k;clamp();const b=toMap(px,py);cam.x+=a[0]-b[0];cam.y+=a[1]-b[1];clamp();glide=null}
 let moved=0,pinch=0;
 function down(e){try{cv.setPointerCapture(e.pointerId)}catch(_){}ptr.set(e.pointerId,[e.offsetX,e.offsetY]);vel=[0,0];glide=null;if(ptr.size===1)moved=0;if(ptr.size===2){const[a,b]=[...ptr.values()];pinch=Math.hypot(a[0]-b[0],a[1]-b[1]);moved=99}}
 function move(e){const p=ptr.get(e.pointerId);if(!p)return;const n=[e.offsetX,e.offsetY],dx=n[0]-p[0],dy=n[1]-p[1];ptr.set(e.pointerId,n);if(ptr.size===2){const[a,b]=[...ptr.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(pinch)zoom(d/pinch,(a[0]+b[0])/2,(a[1]+b[1])/2);pinch=d;cam.x-=dx/2/cam.s;cam.y-=dy/2/cam.s;clamp();return}moved+=Math.abs(dx)+Math.abs(dy);if(moved>8){cam.x-=dx/cam.s;cam.y-=dy/cam.s;vel=[dx,dy];clamp()}}
 function up(e){if(!ptr.has(e.pointerId))return;ptr.delete(e.pointerId);pinch=0;if(e.type==='pointerup'&&moved<=8&&!ptr.size)tap(e.offsetX,e.offsetY)}
 function click(e){const k=e.target.closest('[data-c]')?.dataset.c;if(!k)return;if(k==='close'){hap('tap');close()}else if(k==='build')build(sel?.plot?.id);else if(k==='lesson'){hap('tap');close();try{navigate('learnScreen')}catch(_){}}else if(k==='kulliye'){hap('tap');window.DEEN_KULLIYE?.open()}}
 // ---- The way in: a card on the home page and one in the Market ----
 const SUB={tr:'Öğrendikçe şehrini kur',en:'Learn and build your city',de:'Lerne und baue deine Stadt',fr:'Apprends et bâtis ta ville',ar:'تعلّم وابنِ مدينتك'};
 const cardIn=()=>'<img src="assets/design/city/card.webp" alt="" loading="lazy" decoding="async"><span class="cty-c-tx"><b>'+esc(t().t)+'</b><small>'+esc(SUB[lang()])+'</small></span><em dir="ltr">'+have()+'/'+total()+'</em>';
 const card=()=>'<section class="mk-sec"><button type="button" class="cty-c" data-city="1" aria-label="'+esc(t().t)+'">'+cardIn()+'</button></section>';
 function homeCard(){const st=app(),a=document.getElementById('dayCard')||document.getElementById('v5Return');let b=document.getElementById('cityCard');if(!st||!st.onboarded||!a){b?.remove();return}
  if(!b){b=document.createElement('button');b.type='button';b.id='cityCard';b.className='cty-c';b.addEventListener('click',()=>{hap('tap');open()})}
  if(b.previousElementSibling!==a)a.after(b);const h=cardIn();if(b.dataset.h!==h){b.dataset.h=h;b.innerHTML=h;b.setAttribute('aria-label',t().t);b.dir=lang()==='ar'?'rtl':'ltr'}}
 document.addEventListener('deen:return-card-rendered',()=>setTimeout(()=>{try{homeCard()}catch(_){}},30));setInterval(()=>{try{homeCard()}catch(_){}},1700);
 document.addEventListener('deen:kulliye-closed',()=>{if(el){paintGround();layout();people();panel()}});
 document.addEventListener('deen:navigated',()=>{if(el)close()});
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&el&&!document.querySelector('.kl')){e.stopPropagation();close()}});
 window.DEEN_CITY=Object.freeze({version:'city-1',card,open,close,build,plots:PLOTS.map(p=>({id:p.id,q:p.q,price:p.p})),built:()=>Object.keys(meta().b),units:unitsDone,go,fly,select:id=>{const p=PLOTS.find(x=>x.id===id);if(p&&el){sel={plot:p};panel()}},cam:c=>{Object.assign(cam,c||{});clamp();return{...cam}},ready:()=>[...cache.values()].every(s=>s.img),hero:()=>hero&&{at:hero.at.slice(),left:hero.path.length},isOpen:()=>!!el});
})();

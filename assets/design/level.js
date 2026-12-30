/* Level and XP (level-1). The engine already counts XP and levels (level(): 300 XP for level 1, then +100 per level).
   This shows them together: a gold ring badge with the level in the header's XP pill ("420 / 900"), a level path sheet
   (tap the pill) with each level's reward, and a full-screen level-up instead of the small modal. Level rewards: an
   animal at its level (already unlocked by level), the Nur frame at 10, a Rare chest on even levels, +15 Sparkles on odd
   levels and an Epic chest every 5 levels; chests go to the Market's chest slots. Rewards are paid once per level, and a
   player who already has levels when this ships starts from the current one (nothing is paid twice or back-dated). */
(()=>{
 const LANGS=['tr','en','de','fr','ar'];
 const lang=()=>{try{const l=localStorage.getItem('deen_app_language_v1');return LANGS.includes(l)?l:'tr'}catch(_){return'tr'}};
 const app=()=>{try{return state}catch(_){return {}}};
 const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const ODD_SP=15;
 const T={
  tr:{level:'Seviye',lv:n=>'Seviye '+n,toNext:(n,x)=>(n)+'. seviyeye '+x+' XP',path:'Seviye yolu',how:'XP nasıl kazanılır?',
   ways:['Ders bitir: 100 XP’ye kadar','Hatasız ders: ek XP','Tekrar yap: 40–45 XP','Günlük hedefini tamamla: ek XP'],note:'XP yalnızca öğrenmeyi ölçer. İbadetlere puan verilmez.',
   up:'SEVİYE ATLADIN',cont:'Devam et',next:(n,r)=>n+'. seviyede: '+r,now:'Şimdi',got:'Alındı',sp:n=>'+'+n+' Pırıltı',chest:r=>({rare:'Nadir',epic:'Destansı'}[r])+' sandık',
   animal:a=>({lion:'Aslan',cat:'Kedi',wolf:'Kurt',owl:'Baykuş',turtle:'Kaplumbağa',eagle:'Kartal'}[a])+' açıldı',frame:'Nur çerçevesi',close:'Kapat'},
  en:{level:'Level',lv:n=>'Level '+n,toNext:(n,x)=>x+' XP to level '+n,path:'Level path',how:'How to earn XP',
   ways:['Finish a lesson: up to 100 XP','No mistakes: bonus XP','Review: 40–45 XP','Reach your daily goal: bonus XP'],note:'XP only measures learning. Worship is never scored.',
   up:'LEVEL UP',cont:'Continue',next:(n,r)=>'Level '+n+': '+r,now:'Now',got:'Claimed',sp:n=>'+'+n+' Sparkles',chest:r=>({rare:'Rare',epic:'Epic'}[r])+' chest',
   animal:a=>({lion:'Lion',cat:'Cat',wolf:'Wolf',owl:'Owl',turtle:'Turtle',eagle:'Eagle'}[a])+' unlocked',frame:'Nur frame',close:'Close'},
  de:{level:'Level',lv:n=>'Level '+n,toNext:(n,x)=>'Noch '+x+' XP bis Level '+n,path:'Level-Weg',how:'So verdienst du XP',
   ways:['Lektion abschließen: bis zu 100 XP','Fehlerfrei: Extra-XP','Wiederholen: 40–45 XP','Tagesziel erreichen: Extra-XP'],note:'XP misst nur das Lernen. Gebete werden nie bewertet.',
   up:'NEUES LEVEL',cont:'Weiter',next:(n,r)=>'Level '+n+': '+r,now:'Jetzt',got:'Erhalten',sp:n=>'+'+n+' Funkeln',chest:r=>({rare:'Seltene',epic:'Epische'}[r])+' Truhe',
   animal:a=>({lion:'Löwe',cat:'Katze',wolf:'Wolf',owl:'Eule',turtle:'Schildkröte',eagle:'Adler'}[a])+' freigeschaltet',frame:'Nur-Rahmen',close:'Schließen'},
  fr:{level:'Niveau',lv:n=>'Niveau '+n,toNext:(n,x)=>'Encore '+x+' XP jusqu’au niveau '+n,path:'Chemin des niveaux',how:'Comment gagner de l’XP',
   ways:['Termine une leçon : jusqu’à 100 XP','Sans faute : XP bonus','Révision : 40–45 XP','Objectif du jour atteint : XP bonus'],note:'L’XP mesure seulement l’apprentissage. Les actes d’adoration ne sont jamais notés.',
   up:'NIVEAU SUPÉRIEUR',cont:'Continuer',next:(n,r)=>'Niveau '+n+' : '+r,now:'Maintenant',got:'Reçu',sp:n=>'+'+n+' Éclats',chest:r=>'Coffre '+({rare:'rare',epic:'épique'}[r]),
   animal:a=>({lion:'Lion',cat:'Chat',wolf:'Loup',owl:'Hibou',turtle:'Tortue',eagle:'Aigle'}[a])+' débloqué',frame:'Cadre Nur',close:'Fermer'},
  ar:{level:'المستوى',lv:n=>'المستوى '+n,toNext:(n,x)=>x+' نقطة للمستوى '+n,path:'طريق المستويات',how:'كيف تكسب النقاط؟',
   ways:['أنهِ درسًا: حتى 100 نقطة','بلا أخطاء: نقاط إضافية','المراجعة: 40–45 نقاط','حقق هدفك اليومي: نقاط إضافية'],note:'النقاط تقيس التعلّم فقط. لا تُحتسب العبادات بالنقاط.',
   up:'ارتقيت مستوى',cont:'متابعة',next:(n,r)=>'المستوى '+n+': '+r,now:'الآن',got:'أُخذت',sp:n=>'+'+n+' بريق',chest:r=>'صندوق '+({rare:'نادر',epic:'ملحمي'}[r]),
   animal:a=>({lion:'الأسد',cat:'القطة',wolf:'الذئب',owl:'البومة',turtle:'السلحفاة',eagle:'النسر'}[a])+' متاح',frame:'إطار النور',close:'إغلاق'}
 };
 const t=()=>T[lang()];
 const lvl=xp=>{try{return level(xp)}catch(_){let n=1,base=0,span=300;xp=Number(xp)||0;while(xp>=base+span){base+=span;n++;span=300+(n-1)*100}return{n,base,span,progress:(xp-base)/span*100,left:base+span-xp}}};
 const animalsAt=n=>{try{const L=DEEN_COMPANIONS.levels;return Object.keys(L).filter(a=>L[a]===n&&n>1)}catch(_){return[]}};
 // What a level gives (level 1 gives nothing; the player starts there).
 function rewards(n){
  const out=[];if(n<2)return out;
  for(const a of animalsAt(n))out.push({k:'animal',a});
  if(n===10)out.push({k:'frame'});
  if(n%5===0)out.push({k:'chest',r:'epic'});else if(n%2===0)out.push({k:'chest',r:'rare'});else out.push({k:'sp',n:ODD_SP});
  return out;
 }
 // On the level path a reward that is still ahead reads "unlocks", not "unlocked".
 const ahead=s=>s.replace(' açıldı',' açılır').replace(' unlocked',' unlocks').replace(' freigeschaltet',' wird frei').replace(' débloqué',' se débloque');
 const label=rw=>{const L=t();return rw.k==='sp'?L.sp(rw.n):rw.k==='chest'?L.chest(rw.r):rw.k==='animal'?L.animal(rw.a):L.frame};
 const GEM='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.5l7.5 6-7.5 13-7.5-13z" fill="#ffd978"/><path d="M12 2.5l7.5 6H4.5z" fill="#fff1bf"/><path d="M12 21.5l-3-13h6z" fill="#f1b844"/><path d="M12 2.5l7.5 6-7.5 13-7.5-13z" fill="none" stroke="#a8711c" stroke-width="1.2" stroke-linejoin="round"/></svg>';
 const artOf=rw=>rw.k==='sp'?GEM:rw.k==='chest'?'<img src="assets/design/market/chest-'+rw.r+'.webp" alt="">':rw.k==='animal'?'<img src="assets/companions/'+rw.a+'/'+rw.a+'_avatar.png" alt="">':'<span class="lv-frame"></span>';
 const meta=()=>{const st=app();const m=st.levelMeta=st.levelMeta&&typeof st.levelMeta==='object'?st.levelMeta:{};return m};
 // Pays every level above the last paid one. The first time, the current level counts as paid.
 function pay(){
  const st=app();if(typeof st.xp!=='number')return[];const m=meta(),n=lvl(st.xp).n;
  // A jump of several levels at once is a restored or synced account, not play: nothing is paid for it.
  if(!m.claimed||n-m.claimed>3){m.claimed=n;try{saveState()}catch(_){}return[]}
  const got=[];
  while(m.claimed<n){m.claimed++;for(const rw of rewards(m.claimed)){
   if(rw.k==='sp')st.currency=Math.max(0,(Number(st.currency)||0)+rw.n);
   else if(rw.k==='chest'){try{window.DEEN_MARKET&&DEEN_MARKET.giveReward&&DEEN_MARKET.giveReward({k:'chest',r:rw.r},'level')}catch(_){}}
   got.push({n:m.claimed,rw})}}
  if(got.length){try{saveState()}catch(_){}try{updateUI()}catch(_){}}
  return got;
 }
 // ---- Header pill: a ring with the level, then "XP in this level / span" ----
 const R=15,C=2*Math.PI*R;
 function pill(){
  const xpEl=document.getElementById('xpTop');if(!xpEl)return;const btn=xpEl.closest('.stat');if(!btn)return;
  const st=app(),l=lvl(st.xp),L=t();
  btn.classList.add('lv-pill');
  let ring=btn.querySelector('.lv-ring');
  if(!ring){ring=document.createElement('span');ring.className='lv-ring';ring.innerHTML='<svg viewBox="0 0 36 36" aria-hidden="true"><circle cx="18" cy="18" r="'+R+'" class="lv-ring-bg"/><circle cx="18" cy="18" r="'+R+'" class="lv-ring-fg" stroke-dasharray="'+C.toFixed(2)+'"/></svg><b></b>';
   const ic=btn.querySelector('.stat-icon');ic?ic.replaceWith(ring):btn.prepend(ring)}
  let tx=btn.querySelector('.lv-tx');if(!tx){tx=document.createElement('span');tx.className='lv-tx';xpEl.after(tx)}
  const into=Math.max(0,Math.round((Number(st.xp)||0)-l.base)),txt=into+' / '+l.span;
  ring.querySelector('b').textContent=String(l.n);
  ring.querySelector('.lv-ring-fg').setAttribute('stroke-dashoffset',(C*(1-Math.min(1,into/l.span))).toFixed(2));
  if(tx.textContent!==txt)tx.textContent=txt;
  const al=L.lv(l.n)+' · '+into+' / '+l.span+' XP';if(btn.getAttribute('aria-label')!==al)btn.setAttribute('aria-label',al);
 }
 // ---- Level path sheet ----
 let sheetEl=null;
 function closeSheet(){if(!sheetEl)return;const s=sheetEl;sheetEl=null;s.classList.remove('in');setTimeout(()=>s.remove(),260)}
 function openPath(){
  closeSheet();const st=app(),l=lvl(st.xp),L=t(),into=Math.max(0,Math.round((Number(st.xp)||0)-l.base));
  const from=Math.max(1,l.n-2),road=[];for(let n=from;n<=l.n+5;n++)road.push(n);
  const s=document.createElement('div');s.className='lv-sheet';s.setAttribute('role','dialog');s.setAttribute('aria-modal','true');s.setAttribute('aria-label',L.path);if(lang()==='ar')s.dir='rtl';
  s.innerHTML='<div class="lv-back"></div><div class="lv-card"><button type="button" class="lv-x" aria-label="'+esc(L.close)+'">×</button>'+
   '<div class="lv-head"><span class="lv-big">'+bigRing(l.n,into/l.span)+'</span><div><b>'+esc(L.lv(l.n))+'</b><span>'+into+' / '+l.span+' XP</span><small>'+esc(L.toNext(l.n+1,l.left))+'</small></div></div>'+
   '<i class="lv-bar"><em style="width:'+Math.round(100*into/l.span)+'%"></em></i><h3>'+esc(L.path)+'</h3><ol class="lv-road">'+road.map(n=>{
    const cls=n<l.n?'done':n===l.n?'now':n===l.n+1?'next':'';const rw=rewards(n);
    return '<li class="'+cls+'"><span class="lv-node">'+(n<=l.n?'✓':n)+'</span><span class="lv-rw">'+rw.map(r=>'<span class="lv-chip">'+artOf(r)+'<em>'+esc(n>l.n?ahead(label(r)):label(r))+'</em></span>').join('')+'</span><span class="lv-st">'+esc(n<l.n?L.got:n===l.n?L.now:L.lv(n))+'</span></li>'}).join('')+'</ol>'+
   '<h3>'+esc(L.how)+'</h3><ul class="lv-ways">'+L.ways.map(w=>'<li>'+esc(w)+'</li>').join('')+'</ul><p class="lv-note">'+esc(L.note)+'</p></div>';
  (document.getElementById('phone')||document.body).append(s);sheetEl=s;
  requestAnimationFrame(()=>requestAnimationFrame(()=>s.classList.add('in')));
  s.querySelector('.lv-back').addEventListener('click',closeSheet);s.querySelector('.lv-x').addEventListener('click',closeSheet);
  s.addEventListener('keydown',e=>{if(e.key==='Escape')closeSheet()});
  setTimeout(()=>{const now=s.querySelector('.lv-road .now');now&&now.scrollIntoView({block:'center'})},60);
 }
 const bigRing=(n,p)=>{const r=42,c=2*Math.PI*r;return '<svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="'+r+'" class="lv-ring-bg"/><circle cx="50" cy="50" r="'+r+'" class="lv-ring-fg" stroke-dasharray="'+c.toFixed(1)+'" stroke-dashoffset="'+(c*(1-Math.min(1,p))).toFixed(1)+'"/></svg><b>'+n+'</b>'};
 // ---- Full-screen level up ----
 const pet=()=>{const c=String(app().profile&&app().profile.companion||'');return ['lion','cat','wolf','owl','turtle','eagle'].includes(c)?c:'lion'};
 const reduced=()=>document.documentElement.classList.contains('v5-reduce')||matchMedia('(prefers-reduced-motion: reduce)').matches;
 function showUp(e,done){
  const L=t(),to=Number(e&&e.to)||lvl(app().xp).n,from=Number(e&&e.from)||to-1;
  pay();
  const got=[];for(let n=from+1;n<=to;n++)got.push(...rewards(n));
  const eng=Number(e&&e.amount)||0;if(eng)got.unshift({k:'sp',n:eng});
  const nx=rewards(to+1);
  const o=document.createElement('div');o.className='lv-up';o.setAttribute('role','dialog');o.setAttribute('aria-modal','true');o.setAttribute('aria-label',L.up+' · '+L.lv(to));if(lang()==='ar')o.dir='rtl';
  o.innerHTML='<span class="lv-up-rays"></span><div class="lv-up-in"><span class="lv-up-k">'+esc(L.up)+'</span><span class="lv-up-medal"><b>'+to+'</b></span>'+
   '<img class="lv-up-pet" src="assets/companions/outfits/'+pet()+'/ot_thobe.webp" alt="">'+
   '<div class="lv-up-rw">'+got.map((r,i)=>'<span class="lv-up-card" style="--d:'+(600+i*220)+'ms">'+artOf(r)+'<em>'+esc(label(r))+'</em></span>').join('')+'</div>'+
   (nx.length?'<p class="lv-up-next">'+esc(L.next(to+1,nx.map(label).join(' · ')))+'</p>':'')+
   '<button type="button" class="lv-up-go">'+esc(L.cont)+'</button></div>';
  (document.getElementById('phone')||document.body).append(o);
  try{typeof sound==='function'&&sound('level')}catch(_){}
  try{navigator.vibrate&&navigator.vibrate([30,60,30])}catch(_){}
  requestAnimationFrame(()=>o.classList.add('in'));
  let closed=false;const close=()=>{if(closed)return;closed=true;o.classList.remove('in');setTimeout(()=>{o.remove();pill();try{done&&done()}catch(_){}},reduced()?0:300)};
  o.querySelector('.lv-up-go').addEventListener('click',close);
  o.addEventListener('keydown',ev=>{if(ev.key==='Escape')close()});
  setTimeout(()=>{try{o.querySelector('.lv-up-go').focus({preventScroll:true})}catch(_){}},400);
 }
 // ---- Full-screen new badge ----
 // The badge on turning rays, its name on a gold ribbon, what it was earned for, the Sparkles, and the whole badge set.
 const BADGES=['first','streak7','lessons25','master','final','xp1000','perfect10','reviews10','lessons50','xp5000','streak30','streak100','lessons100','perfect25','xp10000','correct1000','reviews50','city5','city20','story1'];
 // ---- Ten more badges ----
 // Only learning, the city and its story: prayer and worship are never counted. Texts: tr, en, de, fr, ar.
 const MORE={"streak30":[["Bir Ay Yolda","30 günlük öğrenme serisi"],["A Month on the Way","A 30-day learning streak"],["Einen Monat dabei","30 Tage Lernserie"],["Un mois en chemin","Série de 30 jours"],["شهر على الطريق","سلسلة تعلّم من 30 يومًا"]],"streak100":[["Sönmeyen Işık","100 günlük öğrenme serisi"],["The Light That Stays","A 100-day learning streak"],["Licht, das bleibt","100 Tage Lernserie"],["La lumière qui dure","Série de 100 jours"],["نور لا ينطفئ","سلسلة تعلّم من 100 يوم"]],"lessons100":[["Yüz Ders","100 ders tamamla"],["A Hundred Lessons","Finish 100 lessons"],["Hundert Lektionen","Schließe 100 Lektionen ab"],["Cent leçons","Termine 100 leçons"],["مئة درس","أكمل 100 درس"]],"perfect25":[["Tam İsabet","25 kusursuz ders tamamla"],["Right on Target","Finish 25 lessons without a mistake"],["Volltreffer","25 Lektionen ohne Fehler"],["En plein centre","Termine 25 leçons sans faute"],["إصابة تامة","أكمل 25 درسًا دون خطأ"]],"xp10000":[["İlim Hazinesi","Öğrenerek 10000 XP kazan"],["Treasure of Knowledge","Earn 10,000 XP by learning"],["Schatz des Wissens","Sammle 10.000 XP beim Lernen"],["Trésor du savoir","Gagne 10 000 XP en apprenant"],["كنز العلم","اكسب 10000 نقطة بالتعلّم"]],"correct1000":[["Bin Doğru","1000 soruyu doğru cevapla"],["A Thousand Right","Answer 1,000 questions correctly"],["Tausend richtig","Beantworte 1.000 Fragen richtig"],["Mille bonnes réponses","Réponds juste à 1 000 questions"],["ألف إجابة صحيحة","أجب عن 1000 سؤال إجابة صحيحة"]],"reviews50":[["Güçlü Hafıza","50 tekrar dersi tamamla"],["Strong Memory","Finish 50 review lessons"],["Starkes Gedächtnis","Schließe 50 Wiederholungen ab"],["Mémoire solide","Termine 50 révisions"],["ذاكرة قوية","أكمل 50 درس مراجعة"]],"city5":[["İlk Mahalle","Şehrinde 5 yapı kur"],["First Neighbourhood","Build 5 buildings in your city"],["Erstes Viertel","Baue 5 Gebäude in deiner Stadt"],["Premier quartier","Construis 5 bâtiments dans ta ville"],["الحي الأول","ابنِ 5 مبانٍ في مدينتك"]],"city20":[["Şehrin Mimarı","Şehrinde 20 yapı kur"],["City Architect","Build 20 buildings in your city"],["Architekt der Stadt","Baue 20 Gebäude in deiner Stadt"],["Architecte de la ville","Construis 20 bâtiments dans ta ville"],["مهندس المدينة","ابنِ 20 مبنى في مدينتك"]],"story1":[["Defterin İzinde","Kayıp Vakıf Defteri hikâyesini bitir"],["On the Trail of the Ledger","Finish the story of the lost ledger"],["Auf der Spur des Buches","Beende die Geschichte des verlorenen Buches"],["Sur la piste du registre","Termine l’histoire du registre perdu"],["على أثر الدفتر","أكمل قصة الدفتر المفقود"]]};
 const EARNED={streak30:s=>s.streakMeta?.longestStreak>=30,streak100:s=>s.streakMeta?.longestStreak>=100,lessons100:s=>(s.history||[]).filter(window.deenLessonPassed).length+(Number(s.legacyCompletedCount)||0)>=100,perfect25:s=>(s.history||[]).filter(x=>x.perfect).length>=25,xp10000:s=>s.xp>=10000,correct1000:s=>(s.history||[]).reduce((n,x)=>n+(Number(x.correct)||0),0)>=1000,reviews50:s=>(s.history||[]).filter(x=>x.review).length>=50,
  city5:s=>Object.keys(s.marketMeta?.city?.b||{}).length>=5,city20:s=>Object.keys(s.marketMeta?.city?.b||{}).length>=20,story1:s=>Number(s.marketMeta?.city?.story?.c)>=4};
 function moreBadges(){const base=window.badges;if(typeof base!=='function'||base.__more)return;const w=function(){const l=['tr','en','de','fr','ar'].indexOf(lang()),s=app();return[...base(),...Object.keys(MORE).map(id=>{const x=MORE[id][l<0?0:l];let ok=false;try{ok=!!EARNED[id](s)}catch(_){}return{id,name:x[0],desc:x[1],ok}})]};w.__more=true;window.badges=w}
 // What was reached before these badges existed is given quietly, with its Sparkles, instead of ten screens in a row.
 function oldBadges(){const s=app();if(!s||!s.onboarded||s.badges20||!Array.isArray(s.achievements))return;s.badges20=1;for(const b of window.badges())if(MORE[b.id]&&b.ok&&!s.achievements.includes(b.id)){s.achievements.push(b.id);s.currency=(Number(s.currency)||0)+10}try{saveState()}catch(_){}}
 // The city's badges come when the city is closed, not only after the next lesson.
 function cityBadges(){const s=app();if(!s||!Array.isArray(s.achievements))return;let n=0;for(const b of window.badges())if(/^(city|story)/.test(b.id)&&b.ok&&!s.achievements.includes(b.id)){s.achievements.push(b.id);s.currency=(Number(s.currency)||0)+10;n++;try{celebrate({type:'achievement',id:b.id,name:b.name,amount:10,title:'Yeni rozet · '+b.name,detail:b.desc+' · +10 Pırıltı'})}catch(_){}}if(n){try{saveState();updateUI()}catch(_){}setTimeout(()=>{try{if(!session)runCelebrations()}catch(_){}},260)}}
 document.addEventListener('deen:city-closed',cityBadges);
 const BT={tr:{k:'YENİ ROZET',got:(n,m)=>n+' / '+m+' rozet sende',go:'Devam et'},en:{k:'NEW BADGE',got:(n,m)=>n+' of '+m+' badges earned',go:'Continue'},
  de:{k:'NEUES ABZEICHEN',got:(n,m)=>n+' von '+m+' Abzeichen',go:'Weiter'},fr:{k:'NOUVEAU BADGE',got:(n,m)=>n+' badges sur '+m,go:'Continuer'},ar:{k:'شارة جديدة',got:(n,m)=>'لديك '+n+' من '+m+' شارات',go:'متابعة'}};
 // The first lesson earns a badge and starts the streak: one screen says both (motion.js then keeps its own back).
 const SB={tr:'Serin de başladı! Yarın da gel.',en:'Your streak has started too! Come back tomorrow.',de:'Deine Serie hat auch begonnen! Komm morgen wieder.',fr:'Ta série commence aussi ! Reviens demain.',ar:'وبدأت سلسلتك أيضًا! عد غدًا.'};
 const badgeAt=id=>{const i=BADGES.indexOf(id),k=i%10;return (i>9?'background-image:url(assets/badges/deen-badges-atlas-2.webp?v=1);':'')+'background-position:'+(k%5)*25+'% '+(k>4?100:0)+'%'};
 function showBadge(e,done){
  const L=BT[lang()]||BT.tr,id=String(e.id||''),name=String(e.name||e.title||'').replace(/^Yeni rozet · /,''),why=String(e.detail||'').replace(/ · \+\d+ Pırıltı$/,''),sp=Number(e.amount)||0;
  const have=new Set([...(Array.isArray(app().achievements)?app().achievements:[]),id]),n=BADGES.filter(b=>have.has(b)).length;
  const d=document.createElement('dialog');d.className='bd-up';d.setAttribute('aria-labelledby','bdName');d.setAttribute('aria-describedby','bdWhy');if(lang()==='ar')d.dir='rtl';
  d.innerHTML='<span class="bd-rays" aria-hidden="true"></span><div class="bd-in" tabindex="-1"><span class="bd-k">'+esc(L.k)+'</span>'+
   '<div class="bd-stage"><span class="bd-glow"></span>'+[0,1,2,3,4,5].map(i=>'<i class="bd-star s'+i+'"></i>').join('')+'<span class="bd-art" style="background-image:url(assets/badges/hd/'+esc(id)+'.webp?v=1)"></span><span class="bd-rib"><b id="bdName">'+esc(name)+'</b></span></div>'+
   '<p class="bd-why" id="bdWhy"><i aria-hidden="true">✓</i><span>'+esc(why)+'</span></p>'+
   (id==='first'?'<p class="bd-why bd-fire"><i aria-hidden="true">🔥</i><span>'+esc(SB[lang()]||SB.tr)+'</span></p>':'')+
   (sp?'<span class="bd-sp">'+artOf({k:'sp',n:sp})+'<b>'+esc(label({k:'sp',n:sp}))+'</b></span>':'')+
   '<div class="bd-set"><small>'+esc(L.got(n,BADGES.length))+'</small><div aria-hidden="true">'+BADGES.map(b=>'<i class="'+(have.has(b)?'on':'')+(b===id?' now':'')+'" style="'+badgeAt(b)+'"></i>').join('')+'</div></div>'+
   '<button type="button" class="bd-go">'+esc(L.go)+'</button></div>';
  (document.getElementById('phone')||document.body).append(d);
  let closed=false;const close=()=>{if(closed)return;closed=true;d.classList.add('out');setTimeout(()=>{try{d.close()}catch(_){}d.remove();try{done&&done()}catch(_){}},reduced()?0:240)};
  d.querySelector('.bd-go').addEventListener('click',close);d.addEventListener('cancel',ev=>{ev.preventDefault();close()});
  try{d.showModal()}catch(_){closed=true;d.remove();done&&done();return}
  requestAnimationFrame(()=>d.classList.add('in'));
  try{typeof sound==='function'&&sound('level')}catch(_){}
  if(!reduced())setTimeout(()=>{if(!closed)try{DEEN_DS_MOTION.confetti(d)}catch(_){}},520);
  try{d.querySelector('.bd-in').focus({preventScroll:true})}catch(_){}
 }
 // One full-screen moment at a time: a badge or level waits until the streak moment is closed (motion.js waits for these).
 const calm=fn=>{const busy=()=>document.querySelector('dialog.ds-streak[open]');if(!busy())return fn();const i=setInterval(()=>{if(!busy()){clearInterval(i);setTimeout(fn,220)}},120)};
 // The engine shows a level up through showReward(e, finish); a level up or a badge gets the full screen instead.
 function hook(){
  try{
   const sr=window.showReward;
   if(typeof sr==='function'&&!sr.__lv){const w=function(e,finish){if(e&&e.type==='level_up')return calm(()=>showUp(e,finish));if(e&&e.type==='achievement'&&BADGES.includes(String(e.id||'')))return calm(()=>showBadge(e,finish));return sr.apply(this,arguments)};w.__lv=true;window.showReward=w}
   const xp=window.xpPanel;
   if(typeof xp==='function'&&!xp.__lv){const w=function(){openPath()};w.__lv=true;window.xpPanel=w}
  }catch(_){}
 }
 function install(){
  if(!document.body){setTimeout(install,50);return}
  hook();setTimeout(hook,1500);pill();pay();moreBadges();setTimeout(oldBadges,2500);
  const xpEl=()=>document.getElementById('xpTop');
  let obs=null;const watch=()=>{const el=xpEl();if(!el||obs&&obs.__el===el)return;obs&&obs.disconnect();obs=new MutationObserver(()=>{pill();pay()});obs.__el=el;obs.observe(el,{childList:true,characterData:true,subtree:true})};
  watch();setInterval(()=>{watch();pill()},2000);
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',install,{once:true});else install();
 window.DEEN_LEVEL=Object.freeze({version:'level-1',rewards,pay,openPath,close:closeSheet,showUp:(e)=>showUp(e||{},null),showBadge:(e)=>showBadge(e||{},null),level:xp=>lvl(xp==null?app().xp:xp)});
})();

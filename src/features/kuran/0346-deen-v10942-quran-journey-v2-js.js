
(()=>{
if(window.__deenV10942QuranJourneyV2)return;window.__deenV10942QuranJourneyV2=true;

const IDS=['fatiha','ikhlas','falaq','nas','kafirun','nasr','masad','fil','quraysh','maun','sharh','tin','bayyina','zilzal','kawthar','asr'];
const NAMES={fatiha:'Fâtiha',ikhlas:'İhlâs',falaq:'Felak',nas:'Nâs',kafirun:'Kâfirûn',nasr:'Nasr',masad:'Tebbet',fil:'Fîl',quraysh:'Kureyş',maun:'Mâûn',sharh:'İnşirah',tin:'Tîn',bayyina:'Beyyine',zilzal:'Zilzâl',kawthar:'Kevser',asr:'Asr'};
const COUNTS={fatiha:7,ikhlas:4,falaq:5,nas:6,kafirun:6,nasr:3,masad:5,fil:5,quraysh:4,maun:7,sharh:8,tin:8,bayyina:8,zilzal:8,kawthar:3,asr:3};
const PASS={ayah:80,meaning:80,final:75};
const GAME_BUILD='9307quranmilestones1';
const baseOpenSurah=DEEN_QURAN.openSurah?.bind(DEEN_QURAN);
const baseMemorize=DEEN_QURAN.memorize?.bind(DEEN_QURAN);

let currentSurah='ikhlas';
let quiz=null;
const I18N={
 tr:{verse:'Ayet',fill:'Eksik kelimeyi tamamla',next:'Bu ayetten sonra hangisi gelir?',listen:'Dinlediğin ayetin anlamını seç',listenNum:'Dinlediğin ayet kaçıncı ayet?',continuation:'Ayetin doğru devamını seç',toNumber:'Bu meal kaçıncı ayete ait?',toMeaning:'Bu ayetin anlamı hangisi?',number:'Bu sure içinde kaçıncı ayet?',lang:'Soru dili',warning:'Bu dil için doğrulanmış meal hazır değil. Anlam Testi ve Sure Finali kilitli.',play:'🔊 AYETİ DİNLE',hint:'Dinlediğin ayetin anlamını seç.',hintNum:'Dinlediğin ayetin numarasını seç.',fillHint:'Bir kelimeye dokun veya boşluğa sürükle.',filled:'Başka bir kelime seçebilirsin.',correct:'Doğru!',correctAnswer:'Doğru cevap: ',check:'KONTROL ET',continue:'SONRAKİ SORU →',result:'SONUCU GÖR'},
 en:{verse:'Ayah',fill:'Fill in the missing word',next:'Which ayah comes next?',listen:'Choose the meaning of the recited ayah',listenNum:'Which ayah number did you hear?',continuation:'Choose the correct continuation',toNumber:'Which ayah number matches this meaning?',toMeaning:'Choose the meaning of this ayah',number:'What number is this ayah?',lang:'Question language',warning:'Verified English meanings are unavailable. Ayah Test is available; Meaning Test and Surah Final are locked.',play:'🔊 PLAY AYAH',hint:'Choose the meaning of the recited ayah.',hintNum:'Choose the ayah number you hear.',fillHint:'Tap or drag a word into the blank.',filled:'Tap another word to change it.',correct:'Correct!',correctAnswer:'Correct answer: ',check:'CHECK',continue:'NEXT QUESTION →',result:'SEE RESULTS'}
};
const locale=()=>window.DEEN_APP_LOCALE?.get?.()||'tr';
function quizChrome(html){
 if(locale()==='tr')return html;
 // Keep original source text in nodes: the central DOM localizer handles Arabic and can restore Turkish.
 if(locale()==='ar')return html;
 const pairs=[
 ['Sure Yolculuğu','Surah Journey'],['Öğren → Ezberle → Test Et → Final → Ustalaş','Learn → Memorize → Test → Final → Master'],
 ['SEVİYE','LEVEL'],['USTALIK','MASTERY'],['Ayet Testi','Ayah Test'],['Anlam Testi','Meaning Test'],['Sure Finali','Surah Final'],
 ['ayet öğrenildi','ayahs learned'],['ayet 5/5 + Solid','ayahs memorized'],['Öğren','Learn'],['Ezberle','Memorize'],['Ustalık','Mastery'],
 ['Geçildi · en iyi','Passed · best'],['Tamamlandı · en iyi','Completed · best'],
 ['Bu sureye özel 5 soru','5 questions about this surah'],['Bu surenin mealinden 5 soru','5 questions about meanings'],
 ['Ayet + Anlam geçilince açılır · 8 soru','Pass Ayah + Meaning to unlock · 8 questions'],
 ['Finali geçince açılır','Unlock after final'],['SRS ile güçlenir','Spaced review'],
 ['KİLİTLİ','LOCKED'],['TESTE BAŞLA','START TEST'],['FİNALE GİR','TAKE FINAL'],
 ['GÜÇLENDİR','PRACTICE'],['DEVAM','CONTINUE'],['TEKRAR','REVIEW'],['BAŞLA','START'],['Seviye','Level'],
 ['Tekrar tamamlandı','Practice complete'],['Başardın!','Well done!'],['Biraz daha pratik yapalım','Keep practicing'],
 ['Yeni rekor','New best'],['Bu tekrar alıştırması ilerleme puanını değiştirmedi.','This practice did not change your progress.'],
 ['Bu aşamayı geçtin. Bir sonraki adım için sure yolculuğuna dönebilirsin.','You passed. Return to Surah Journey to continue.'],
 ['Bu aşamayı geçmek için en az','You need at least'],[' gerekiyor. Yanlışlarını çalışıp yeniden dene.',' to pass. Review your mistakes and retry.'],
 ['Soru analizi','Question breakdown'],['Seçtiğin cevap','Your answer'],['Doğru cevap','Correct answer'],
 ['Yanlış','Incorrect'],['Doğru','Correct'],['BAŞARI','SCORE'],['En iyi puan','Personal best'],['Kayıt değişmedi','Progress unchanged'],
 ['Tekrar edilecek ilgili ayetler:','Ayahs to review:'],['Hatalı Sorular · Tekrar','Mistakes · Practice'],
 ['YANLIŞLARI TEKRAR ET','REVIEW MISTAKES'],['TESTİ YENİDEN DENE','TRY AGAIN'],
 ['SURE YOLCULUĞUNA DÖN','BACK TO SURAH JOURNEY'],['soru · Ayet','question · Ayah'],[' doğru',' correct']
 ];
 for(const [before,after] of pairs)html=html.split(before).join(after);
 return html;
}
const EXTRA_I18N={"ar":{"verse":"الآية","fill":"أكمل الكلمة الناقصة","next":"ما الآية التالية؟","listenNum":"ما رقم الآية التي سمعتها؟","continuation":"اختر التكملة الصحيحة","number":"ما رقم هذه الآية؟","lang":"لغة الأسئلة","warning":"لا تتوفر ترجمة موثقة بهذه اللغة. اختبار الآيات متاح، أما اختبار المعاني والنهائي فمقفلان.","play":"🔊 استمع إلى الآية","hintNum":"اختر رقم الآية المسموعة.","fillHint":"المس كلمة أو اسحبها إلى الفراغ.","filled":"يمكن اختيار كلمة أخرى.","correct":"صحيح!","correctAnswer":"الإجابة الصحيحة: ","check":"تحقق","continue":"السؤال التالي ←","result":"عرض النتائج"},"de":{"verse":"Vers","fill":"Ergänze das fehlende Wort","next":"Welcher Vers kommt als Nächstes?","listenNum":"Welche Versnummer hast du gehört?","continuation":"Wähle die richtige Fortsetzung","number":"Welche Nummer hat dieser Vers?","lang":"Fragensprache","warning":"Noch keine geprüfte Übersetzung. Der Vers-Test ist verfügbar; Bedeutungstest und Finale sind gesperrt.","play":"🔊 VERS ANHÖREN","hintNum":"Wähle die gehörte Versnummer.","fillHint":"Tippe oder ziehe ein Wort in die Lücke.","filled":"Du kannst das Wort ändern.","correct":"Richtig!","correctAnswer":"Richtige Antwort: ","check":"PRÜFEN","continue":"NÄCHSTE FRAGE →","result":"ERGEBNISSE"},"es":{"verse":"Aleya","fill":"Completa la palabra que falta","next":"¿Qué aleya sigue?","listenNum":"¿Qué número de aleya escuchaste?","continuation":"Elige la continuación correcta","number":"¿Qué número tiene esta aleya?","lang":"Idioma de preguntas","warning":"Aún no hay traducción verificada. El test de aleyas está disponible; los de significado y final están bloqueados.","play":"🔊 ESCUCHAR ALEYA","hintNum":"Elige el número de aleya escuchado.","fillHint":"Toca o arrastra una palabra al espacio.","filled":"Puedes cambiar la palabra.","correct":"¡Correcto!","correctAnswer":"Respuesta correcta: ","check":"COMPROBAR","continue":"SIGUIENTE →","result":"RESULTADOS"},"fr":{"verse":"Verset","fill":"Complète le mot manquant","next":"Quel verset vient ensuite ?","listenNum":"Quel numéro de verset as-tu entendu ?","continuation":"Choisis la suite correcte","number":"Quel est le numéro de ce verset ?","lang":"Langue des questions","warning":"Traduction vérifiée indisponible. Le test des versets est accessible ; les tests de sens et final sont verrouillés.","play":"🔊 ÉCOUTER LE VERSET","hintNum":"Choisis le numéro du verset entendu.","fillHint":"Touche ou glisse un mot dans le blanc.","filled":"Tu peux choisir un autre mot.","correct":"Correct !","correctAnswer":"Bonne réponse : ","check":"VÉRIFIER","continue":"QUESTION SUIVANTE →","result":"RÉSULTATS"}};
// Arabic Quran quiz locale: no fall-through to English for any prompt or hint.
Object.assign(EXTRA_I18N.ar,{
 listen:'اختر معنى الآية التي سمعتها',
 toNumber:'إلى أي رقم آية ينتمي هذا المعنى؟',
 toMeaning:'ما معنى هذه الآية؟',
 hint:'اختر معنى الآية التي سمعتها.'
});
const T=k=>(I18N[locale()]||EXTRA_I18N[locale()]||I18N.en)[k]||I18N.en[k];
const verse=n=>T('verse')+' '+n;
function verifiedMeal(id,n){
 const r=rec(id,n);
 const m=locale()==='en'?r?.translations?.en:locale()==='tr'?r?.translation:null;
 return m&&String(m.language||'').split('-')[0]===locale()&&m.verification_status==='production_ready'&&m.source?.provider&&m.text?m.text:null;
}
function mealReady(id){return Array.from({length:COUNTS[id]},(_,i)=>verifiedMeal(id,i+1)).every(Boolean)}
async function setQuizLanguage(l){
 if(!await window.DEEN_APP_LOCALE?.set?.(l))return false;
 stopQuizAudio();ignoreClick=null;discardDrag();quiz=null;
 sheet(NAMES[currentSurah]+' · '+(locale()==='en'?'Surah Journey':'Sure Yolculuğu'),journeyHtml(currentSurah));return true;
}
function restoreLocale(){return window.DEEN_APP_LOCALE?.hydrate?.()||'tr'}
function languageUI(id){
 const ready=mealReady(id);
 return '<div class="deen-qj2-language"><label for="deen-qj2-lang">'+esc(T('lang'))+'</label><select id="deen-qj2-lang" onchange="DEEN_QURAN_JOURNEY_V2.setQuizLanguage(this.value)"><option value="tr"'+(locale()==='tr'?' selected':'')+'>Türkçe</option><option value="en"'+(locale()==='en'?' selected':'')+'>English</option><option value="ar"'+(locale()==='ar'?' selected':'')+'>العربية</option><option value="de"'+(locale()==='de'?' selected':'')+'>Deutsch</option><option value="es"'+(locale()==='es'?' selected':'')+'>Español</option><option value="fr"'+(locale()==='fr'?' selected':'')+'>Français</option></select></div>'+
 (!ready&&locale()==='tr'?'':!ready?'<div class="deen-qj2-locale-warning" role="status">'+esc(T('warning'))+'</div>':locale()==='en'?'<div class="deen-qj2-translation-source"><b>English meaning:</b> Marmaduke Pickthall (1930) · Public domain. Historical English; religious expert review pending. <a href="https://www.gutenberg.org/ebooks/16955" target="_blank" rel="noopener noreferrer">Source ↗</a></div>':'');
}

const qs=()=>DEEN_QURAN.ensureState();
const rec=(id,n)=>DEEN_QURAN_CONTENT?.getAyah?.(id,Number(n))||null;
const esc=v=>String(v??'').replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]));
const words=t=>String(t||'').trim().split(/\s+/).filter(Boolean);
const hash=s=>{let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return h>>>0};
function seededShuffle(a,seed){const out=[...a];let x=hash(String(seed))||1;for(let i=out.length-1;i>0;i--){x=(Math.imul(x,1664525)+1013904223)>>>0;const j=x%(i+1);[out[i],out[j]]=[out[j],out[i]]}return out}
function jroot(){const q=qs();q.journeyV2=q.journeyV2&&typeof q.journeyV2==='object'?q.journeyV2:{surahs:{}};q.journeyV2.surahs=q.journeyV2.surahs||{};return q.journeyV2}
function sstate(id){const root=jroot();root.surahs[id]=root.surahs[id]&&typeof root.surahs[id]==='object'?root.surahs[id]:{};const s=root.surahs[id];for(const k of ['ayah','meaning','final']){s[k]=s[k]&&typeof s[k]==='object'?s[k]:{};s[k].best=Math.max(0,Number(s[k].best)||0);s[k].attempts=Math.max(0,Number(s[k].attempts)||0);s[k].passed=s[k].passed===true;s[k].passedAt=s[k].passedAt||null}s.finalCompletedAt=s.finalCompletedAt||null;return s}
function ayahs(id){const s=qs().progress?.surahs?.[id];return Array.from({length:COUNTS[id]},(_,i)=>({n:i+1,a:s?.ayahs?.[i+1]||{}}))}
function stats(id){
 const rows=ayahs(id),s=sstate(id);
 const learned=rows.filter(x=>!!x.a.completedAt).length;
 const memorized=rows.filter(x=>x.a.completedAt&&Number(x.a.memorizationLevel)>=5&&x.a.state==='solid').length;
 const learnedReady=learned===COUNTS[id],memReady=memorized===COUNTS[id];
 // Surah-specific tests are available as soon as all source-checked ayahs and meals exist.
 const sourceReady=Array.from({length:COUNTS[id]},(_,i)=>rec(id,i+1)).every(r=>!!r?.arabic?.text);
 // Without a meal in this language the surah has no meaning test, and its final opens after the ayah test.
 const withMeal=mealReady(id);
 const ayahUnlocked=sourceReady;
 const meaningUnlocked=sourceReady&&withMeal;
 const finalUnlocked=sourceReady&&((s.ayah.passed&&(!withMeal||s.meaning.passed))||s.final.passed);
 const mastery=masteryLevel(id);
 const goals=[learnedReady,memReady,s.ayah.passed,...(withMeal?[s.meaning.passed]:[]),s.final.passed],complete=goals.filter(Boolean).length;
 return{learned,memorized,total:COUNTS[id],learnedReady,memReady,ayahUnlocked,meaningUnlocked,finalUnlocked,sourceReady,mastery,withMeal,progress:Math.round(complete/goals.length*100),state:s}
}
function masteryLevel(id){
 const s=sstate(id);if(!s.final.passed)return 0;
 const rows=ayahs(id).filter(x=>x.a.completedAt);if(!rows.length)return 1;
 const reviews=rows.reduce((a,x)=>a+(Number(x.a.srs?.reviewCount)||0),0)/rows.length;
 const stability=rows.reduce((a,x)=>a+(Number(x.a.srs?.stabilityDays)||0),0)/rows.length;
 const due=rows.some(x=>{const t=Date.parse(x.a.nextReviewAt||'');return Number.isFinite(t)&&t<=Date.now()});
 if(stability>=30&&!due)return 4;
 if(stability>=14)return 3;
 if(reviews>=2)return 2;
 return 1;
}
const MILESTONES=[
 {id:'first',icon:'✦',tr:'İlk Ayet',en:'First Ayah'},
 {id:'memorized',icon:'◆',tr:'Ezber Yolcusu',en:'Memorizer'},
 {id:'ayah',icon:'✧',tr:'Ayet Bilgisi',en:'Ayah Scholar'},
 {id:'meaning',icon:'◇',tr:'Anlam Ustası',en:'Meaning Explorer'},
 {id:'final',icon:'★',tr:'Sure Finali',en:'Surah Final'},
 {id:'mastery',icon:'♛',tr:'Usta Yolcu',en:'Master Learner'}
];
const GOAL_OPTIONS=[1,2,3,5];
const COMPANIONS={
 lion:{tr:'Aslan',en:'Lion',url:'./assets/companions/lion/lion_avatar.png'},
 wolf:{tr:'Kurt',en:'Wolf',url:'./assets/companions/wolf/wolf_avatar.png'},
 owl:{tr:'Baykuş',en:'Owl',url:'./assets/companions/owl/owl_avatar.png'},
 turtle:{tr:'Kaplumbağa',en:'Turtle',url:'./assets/companions/turtle/turtle_avatar.png'},
 eagle:{tr:'Kartal',en:'Eagle',url:'./assets/companions/eagle/eagle_avatar.png'},
 cat:{tr:'Kedi',en:'Cat',url:'./assets/companions/cat/cat_avatar.png'}
};
const bounded=(v,min,max)=>Math.min(max,Math.max(min,Number(v)||min));
function todayDate(){
 const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
}
function isToday(when){
 const d=new Date(when||0);
 return Number.isFinite(d.getTime())&&d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')===todayDate();
}
function dailyJourney(id){
 const q=qs(),goal=bounded(q.goals?.dailyAyahs??1,1,20);
 let finishedToday=0;
 for(const sid of IDS){
  const rows=q.progress?.surahs?.[sid]?.ayahs||{};
  for(const item of Object.values(rows))if(isToday(item?.completedAt))finishedToday++;
 }
 const count=Math.max(q.daily?.date===todayDate()?Number(q.daily.ayahs)||0:0,finishedToday);
 const due=q.review?.queue?.filter(x=>{const at=Date.parse(x.dueAt||'');return Number.isFinite(at)&&at<=Date.now()})||[];
 const dueCount=new Set(due.map(x=>x.surahId+':'+x.ayah)).size;
 let missions=null;try{missions=window.DEEN_QURAN_REWARDS?.missions?.()||null}catch(_){}
 return{goal,done:Math.max(0,count),due:dueCount,rewardDone:Number(missions?.done)||0,rewardClaimed:missions?.claimed===true};
}
function setDailyGoal(value){
 const n=Number(value);if(!GOAL_OPTIONS.includes(n))return false;
 const q=qs(),old=Number(q.goals?.dailyAyahs)||1;
 if(old===n)return true;
 DEEN_QURAN.setGoal?.('dailyAyahs',n);
 if(q.goals)q.goals.dailyAyahs=n;
 if(q.personalPlan&&typeof q.personalPlan==='object')q.personalPlan.newAyahs=n;
 DEEN_QURAN.persistState?.();
 refreshJourney();
 return true;
}
function milestoneModel(id){
 const m=stats(id);
 return{
  first:m.learned>=1,
  memorized:m.memReady,
  ayah:m.state.ayah.passed,
  meaning:m.state.meaning.passed,
  final:m.state.final.passed,
  mastery:m.mastery>=4
 };
}
function syncMilestones(id){
 const q=jroot(),newly=[],current=milestoneModel(id);
 q.medals=q.medals&&typeof q.medals==='object'&&!Array.isArray(q.medals)?q.medals:{};
 const saved=q.medals[id]=q.medals[id]&&typeof q.medals[id]==='object'?q.medals[id]:{};
 for(const badge of MILESTONES){
  if(current[badge.id]&&!saved[badge.id]){
   saved[badge.id]=new Date().toISOString();
   newly.push(badge.id);
  }
 }
 if(newly.length)DEEN_QURAN.persistState?.();
 return newly;
}
function selectedCompanion(){
 let chosen='';
 try{chosen=String(window.DEEN_PROFILE_AVATAR_ASSETS?.check?.()?.selected||'').toLowerCase()}catch(_){}
 if(!COMPANIONS[chosen])try{chosen=String(typeof state==='object'?state?.profile?.companion||'':'').toLowerCase()}catch(_){}
 return COMPANIONS[chosen]||null;
}
function mascotMessage(id,good,newBadges=[]){
 const c=selectedCompanion(),english=locale()==='en';
 const title=c?(english?c.en:c.tr):(english?'Your DEEN companion':'DEEN yol arkadaşın');
 const image='<div class="deen-qj2-buddy-avatar">'+(c?'<img alt="" aria-hidden="true" src="'+esc(c.url)+'">':'<span aria-hidden="true">✦</span>')+'</div>';
 const unlocks=newBadges.map(k=>MILESTONES.find(m=>m.id===k)).filter(Boolean);
 const sentence=unlocks.length?(english?'New milestone unlocked!':'Yeni madalya açıldı!'):good?
  (english?'Great work! Keep reviewing to grow your mastery.':'Harika ilerliyorsun! Tekrarlarla ustalığını büyüt.'):
  (english?'Review the missed ayahs and try again.':'Zorlandığın ayetleri tekrar edip yeniden dene.');
 return '<div class="deen-qj2-buddy'+(unlocks.length?' deen-qj2-companion-win':'')+'" role="status">'+image+
  '<div class="deen-qj2-buddy-message"><b>'+esc(title)+'</b><span>'+esc(sentence)+'</span>'+
  (unlocks.length?'<small class="deen-qj2-result-medal">'+esc(unlocks.map(k=>english?k.en:k.tr).join(' · '))+'</small>':'')+'</div></div>';
}
function experienceHtml(id){
 const s=dailyJourney(id),model=milestoneModel(id),english=locale()==='en';
 const achieved=MILESTONES.filter(x=>model[x.id]).length;
 const pct=Math.min(100,Math.round(s.done/s.goal*100));
 const goalButtons=GOAL_OPTIONS.map(n=>'<button type="button" aria-pressed="'+(s.goal===n?'true':'false')+'" onclick="DEEN_QURAN_JOURNEY_V2.setDailyGoal('+n+')">'+n+'</button>').join('');
 const dailyHeader=english?'Daily memorization goal':'Günlük ezber hedefi';
 const taskText=english?'New ayahs learned today':'Bugün öğrenilen yeni ayet';
 const note=english?
  'Existing daily missions: '+s.rewardDone+'/3 completed'+(s.rewardClaimed?' · Reward claimed':'')+' · '+s.due+' reviews due':
  'Mevcut günlük görevler: '+s.rewardDone+'/3 tamamlandı'+(s.rewardClaimed?' · Ödül alındı':'')+' · '+s.due+' tekrar bekliyor';
 const goalPanel='<section class="deen-qj2-habits" data-qj2-daily="1"><div class="deen-qj2-habits-head"><b>'+dailyHeader+'</b><span>'+s.done+'/'+s.goal+'</span></div>'+
  '<div class="deen-qj2-goal-bar" role="progressbar" aria-valuenow="'+Math.min(s.done,s.goal)+'" aria-valuemin="0" aria-valuemax="'+s.goal+'" aria-label="'+esc(dailyHeader)+'"><i style="width:'+pct+'%"></i></div>'+
  '<div class="deen-qj2-goal-note">'+esc(taskText)+'</div>'+
  '<div class="deen-qj2-goal-presets" role="group" aria-label="'+esc(dailyHeader)+'">'+goalButtons+'</div>'+
  '<div class="deen-qj2-goal-note">'+esc(note)+'</div>'+
  '<div class="deen-qj2-habits-actions"><button type="button" onclick="DEEN_QURAN_JOURNEY_V2.startStage(\'learn\')">'+(english?'LEARN':'ÖĞREN')+'</button><button type="button" onclick="DEEN_QURAN_JOURNEY_V2.reviewDue()">'+(english?'REVIEW':'TEKRARLA')+'</button></div></section>';
 const badges='<section class="deen-qj2-medals" data-qj2-medals="1"><div class="deen-qj2-medals-title"><span>✦ '+(english?'Surah milestones':'Sure madalyaları')+'</span><small>'+achieved+'/'+MILESTONES.length+'</small></div>'+
  '<div class="deen-qj2-medals-grid">'+MILESTONES.map(m=>'<div class="deen-qj2-medal'+(model[m.id]?' earned':'')+'" data-qj2-medal="'+m.id+'" aria-label="'+esc((english?m.en:m.tr)+(model[m.id]?' ✓':''))+'"><span class="deen-qj2-medal-icon" aria-hidden="true">'+m.icon+'</span><small>'+esc(english?m.en:m.tr)+'</small></div>').join('')+'</div>'+
  '<div class="deen-qj2-goal-note" style="margin-top:10px">'+(english?'Collectible progress medals. No extra XP is issued.':'Biriktirilebilir ilerleme madalyaları. Ek XP verilmez.')+'</div></section>';
 return goalPanel+badges+mascotMessage(id,achieved>0);
}
function reviewDue(){
 try{return window.DEEN_QURAN_SRS?.openReview?.()||false}catch(_){return false}
}
function stageRow(icon,title,sub,done,locked,action,label){
 return'<div class="deen-qj2-stage'+(done?' done':'')+(locked?' locked':'')+'"><span class="deen-qj2-icon">'+(done?'✓':icon)+'</span><span class="deen-qj2-copy"><b>'+esc(title)+'</b><small>'+esc(sub)+'</small></span><button class="deen-qj2-btn" '+(locked?'disabled':'')+' onclick="'+action+'">'+(locked?'KİLİTLİ':label)+'</button></div>';
}
function journeyHtml(id){
 syncMilestones(id);
 const m=stats(id),s=m.state;
 return quizChrome('<div class="deen-qj2">'+languageUI(id)+'<div class="deen-qj2-adaptive"><i>✦</i>'+esc((function(){
  const a=adaptiveSummary(id);return locale()==='en'?(a.seen?a.seen+'/'+a.total+' ayahs practiced · adaptive review enabled':'Balanced questions · adapts to your learning'):(a.seen?a.seen+'/'+a.total+' ayet çalışıldı · kişisel tekrar etkin':'Dengeli sorular · öğrendikçe uyarlanır');
 })())+'</div><section class="deen-qj2-hero"><div class="deen-qj2-hero-top"><span><h2>'+NAMES[id]+' · Sure Yolculuğu</h2><p>Öğren → Ezberle → Test Et → Final → Ustalaş</p></span><span class="deen-qj2-mastery">SEVİYE '+m.mastery+'<small>USTALIK</small></span></div><div class="deen-qj2-progress"><i style="width:'+m.progress+'%"></i></div></section><div class="deen-qj2-stages">'+
 stageRow('1','Öğren',m.learned+'/'+m.total+' ayet öğrenildi',m.learnedReady,false,"DEEN_QURAN_JOURNEY_V2.startStage('learn')",m.learnedReady?'TEKRAR':'BAŞLA')+
 stageRow('2','Ezberle',m.memorized+'/'+m.total+' ayet 5/5 + Solid',m.memReady,!m.learnedReady,"DEEN_QURAN_JOURNEY_V2.startStage('memorize')",m.memReady?'GÜÇLENDİR':'DEVAM')+
 stageRow('3','Ayet Testi',s.ayah.passed?'Geçildi · en iyi %'+s.ayah.best:'Bu sureye özel 5 soru',s.ayah.passed,!m.ayahUnlocked,"DEEN_QURAN_JOURNEY_V2.startStage('ayah')",s.ayah.passed?'TEKRAR':'TESTE BAŞLA')+
 (!m.withMeal?'':stageRow('4','Anlam Testi',s.meaning.passed?'Geçildi · en iyi %'+s.meaning.best:'Bu surenin mealinden 5 soru',s.meaning.passed,!m.meaningUnlocked,"DEEN_QURAN_JOURNEY_V2.startStage('meaning')",s.meaning.passed?'TEKRAR':'TESTE BAŞLA'))+
 stageRow(m.withMeal?'5':'4','Sure Finali',s.final.passed?'Tamamlandı · en iyi %'+s.final.best:m.withMeal?'Ayet + Anlam geçilince açılır · 8 soru':({tr:'Ayet Testi geçilince açılır · 8 soru',en:'Opens after the ayah test · 8 questions',de:'Öffnet nach dem Verstest · 8 Fragen',fr:'S’ouvre après le test des versets · 8 questions',ar:'يُفتح بعد اجتياز اختبار الآيات · 8 أسئلة'}[locale()]||'Opens after the ayah test · 8 questions'),s.final.passed,!m.finalUnlocked,"DEEN_QURAN_JOURNEY_V2.startStage('final')",s.final.passed?'TEKRAR':'FİNALE GİR')+
 stageRow('★','Ustalık',m.mastery?'Seviye '+m.mastery+'/4 · SRS ile güçlenir':'Finali geçince açılır',m.mastery>=4,!s.final.passed,"DEEN_QURAN_JOURNEY_V2.startStage('mastery')",m.mastery?'TEKRAR':'AÇ')+
 '</div>'+experienceHtml(id)+'</div>');
}
function open(id){
 stopQuizAudio();
 if(!IDS.includes(id))id=qs().profile?.currentSurah||'ikhlas';
 currentSurah=id;sheet(NAMES[id]+' Yolculuğu',journeyHtml(id));DEEN_QURAN_ANALYTICS?.track?.('learn_open',{surahId:id,mode:'journey'});return true;
}
function refreshJourney(){const x=document.querySelector?.('.deen-qj2');if(!x)return false;const h=document.createElement('div');h.innerHTML=journeyHtml(currentSurah);x.replaceWith(h.firstElementChild);return true}
function startStage(stage){
 const m=stats(currentSurah);
 if(stage==='learn')return baseOpenSurah?.(currentSurah);
 if(stage==='memorize'){if(!m.learnedReady)return false;return baseMemorize?.(currentSurah)}
 if(stage==='ayah'){if(!m.ayahUnlocked)return false;return startQuiz('ayah')}
 if(stage==='meaning'){if(!m.meaningUnlocked)return false;return startQuiz('meaning')}
 if(stage==='final'){if(!m.finalUnlocked)return false;return startQuiz('final')}
 if(stage==='mastery'){if(!m.state.final.passed)return false;return DEEN_QURAN_SRS?.openReview?.()||DEEN_QURAN_MEM_V2?.openWeak?.()}
 return false;
}
function allWords(id){const out=[];for(let n=1;n<=COUNTS[id];n++)out.push(...words(rec(id,n)?.arabic?.text));return[...new Set(out)]}
/* Some real surahs repeat an ayah verbatim or have matching meal entries.
   Asking for a unique ayah number when text is duplicated would mark valid
   answers wrong; select an unambiguous question type instead. */
function sameTextAyahs(id,n,field){
 const target=field==='arabic'?rec(id,n)?.arabic?.text:verifiedMeal(id,n);
 if(!target)return[];
 return Array.from({length:COUNTS[id]},(_,i)=>i+1).filter(i=>
  (field==='arabic'?rec(id,i)?.arabic?.text:verifiedMeal(id,i))===target);
}
function optionSet(correct,candidates,seed){
 const uniq=[correct,...candidates.filter(x=>x&&x!==correct)].filter((x,i,a)=>a.indexOf(x)===i).slice(0,4);
 return seededShuffle(uniq.map((text,i)=>({id:'o'+i,text})),seed);
}
function qFill(id,n,seed){
 const r=rec(id,n),w=words(r?.arabic?.text);if(w.length<2)return qNumber(id,n,seed);
 const bi=hash(seed)%w.length,answer=w[bi],pool=[...allWords(id),...w].filter(x=>x!==answer);
 const display=w.map((x,i)=>i===bi?'_____':x).join(' ');
 return{kind:'fill',ayah:n,title:T('fill'),display,type:'arabic',answer,options:optionSet(answer,pool,seed)};
}
function qNext(id,n,seed){
 const total=COUNTS[id],base=Math.min(Math.max(1,n),Math.max(1,total-1)),target=base+1;
 const a=rec(id,base),answer=rec(id,target)?.arabic?.text;
 const pool=Array.from({length:total},(_,i)=>rec(id,i+1)?.arabic?.text).filter(x=>x!==answer);
 return{kind:'next',ayah:base,focusAyah:target,title:T('next'),display:a?.arabic?.text,type:'arabic',answer,options:optionSet(answer,pool,seed)};
}
function qListen(id,n,seed){
 const audio=window.DEEN_QURAN_AYAH_AUDIO,cfg=audio?.config?.(id),withMeal=mealReady(id);
 if(!cfg?.files||typeof audio?.play!=='function')return qNext(id,n,seed);
 // Repeated recitations or repeated meals cannot serve as unique identification questions.
 let target=null;
 for(let offset=0;offset<COUNTS[id];offset++){
  const candidate=((n-1+offset)%COUNTS[id])+1;
  if(!cfg.files[candidate-1]||!rec(id,candidate)?.arabic?.text)continue;
  if(sameTextAyahs(id,candidate,'arabic').length!==1)continue;
  if(withMeal&&sameTextAyahs(id,candidate,'meal').length!==1)continue;
  target=candidate;break;
 }
 if(!target)return qNext(id,n,seed);
 const answer=withMeal?verifiedMeal(id,target):verse(target);
 const pool=Array.from({length:COUNTS[id]},(_,i)=>i+1).filter(i=>!withMeal||sameTextAyahs(id,i,'meal').length===1)
  .map(i=>withMeal?verifiedMeal(id,i):verse(i)).filter(x=>x&&x!==answer);
 return{kind:'listen',ayah:target,title:T(withMeal?'listen':'listenNum'),display:'',type:'audio',answer,options:optionSet(answer,pool,seed),optionsArabic:false};
}
function qContinuation(id,n,seed){
 const r=rec(id,n),w=words(r?.arabic?.text);if(w.length<3)return qFill(id,n,seed);
 const cut=Math.max(1,Math.floor(w.length/2)),display=w.slice(0,cut).join(' ')+' …',answer=w.slice(cut).join(' ');
 const pool=[];for(let x=1;x<=COUNTS[id];x++){if(x===n)continue;const z=words(rec(id,x)?.arabic?.text);pool.push(z.slice(Math.max(1,Math.floor(z.length/2))).join(' '))}
 return{kind:'continuation',ayah:n,title:T('continuation'),display,type:'arabic',answer,options:optionSet(answer,pool,seed)};
}
function qMealToAyah(id,n,seed){
 if(sameTextAyahs(id,n,'meal').length>1)return sameTextAyahs(id,n,'arabic').length>1?qFill(id,n,seed):qNumber(id,n,seed);
 const answer=verse(n),pool=Array.from({length:COUNTS[id]},(_,i)=>verse(i+1)).filter(x=>x!==answer);
 return{kind:'mealToAyah',ayah:n,title:T('toNumber'),display:verifiedMeal(id,n),type:'meal',answer,options:optionSet(answer,pool,seed)};
}
function qAyahToMeal(id,n,seed){
 // A repeated translation is quarantined from meaning assessment until reviewed.
 if(sameTextAyahs(id,n,'meal').length>1)return sameTextAyahs(id,n,'arabic').length>1?qFill(id,n,seed):qNumber(id,n,seed);
 if(sameTextAyahs(id,n,'arabic').length>1)return sameTextAyahs(id,n,'meal').length>1?qFill(id,n,seed):qMealToAyah(id,n,seed);
 const answer=verifiedMeal(id,n),pool=Array.from({length:COUNTS[id]},(_,i)=>i+1)
  .filter(i=>sameTextAyahs(id,i,'meal').length===1).map(i=>verifiedMeal(id,i)).filter(x=>x&&x!==answer);
 return{kind:'ayahToMeal',ayah:n,title:T('toMeaning'),display:rec(id,n)?.arabic?.text,type:'arabic',answer,options:optionSet(answer,pool,seed)};
}
function qNumber(id,n,seed){
 if(sameTextAyahs(id,n,'arabic').length>1)return mealReady(id)&&sameTextAyahs(id,n,'meal').length===1?qMealToAyah(id,n,seed):qFill(id,n,seed);
 const answer=verse(n),pool=Array.from({length:COUNTS[id]},(_,i)=>verse(i+1)).filter(x=>x!==answer);
 return{kind:'number',ayah:n,title:T('number'),display:rec(id,n)?.arabic?.text,type:'arabic',answer,options:optionSet(answer,pool,seed)};
}
/* Weak ayahs, due reviews and recent mistakes drive selection.
   History lives alongside Journey, never overwriting SRS or progress. */
const QKINDS=['fill','listen','continuation','next','number','mealToAyah','ayahToMeal'];
const safeCount=n=>Math.max(0,Math.min(10000,Number.isFinite(Number(n))?Math.floor(Number(n)):0));
const focusedAyah=q=>Number(q?.focusAyah||q?.ayah)||1;
function adaptiveRoot(id){
 const stage=sstate(id);
 if(!stage.adaptive||typeof stage.adaptive!=='object'||Array.isArray(stage.adaptive))stage.adaptive={};
 const d=stage.adaptive;
 if(!d.ayahs||typeof d.ayahs!=='object'||Array.isArray(d.ayahs))d.ayahs={};
 if(!d.recent||typeof d.recent!=='object'||Array.isArray(d.recent))d.recent={};
 for(const key of ['ayah','meaning','final'])if(!Array.isArray(d.recent[key]))d.recent[key]=[];
 return d;
}
function adaptiveMemory(id,n){
 const a=qs().progress?.surahs?.[id]?.ayahs?.[n]||{},due=Date.parse(a.nextReviewAt||'');
 const overdue=Number.isFinite(due)&&due<=Date.now()?Math.min(12,2+Math.floor((Date.now()-due)/86400000)):0;
 const wrong=Math.min(10,safeCount(a.wrongRecalls)),lapses=Math.min(6,safeCount(a.srs?.lapseCount));
 const right=Math.min(20,safeCount(a.correctRecalls)),level=Math.max(0,Math.min(5,Number(a.memorizationLevel)||0));
 return overdue*2+wrong*3+lapses*4+(a.completedAt?(5-level)*1.4:3)-Math.min(9,right*.7);
}
function adaptiveScore(id,stage,q,picked,recent,seed,memBonus){
 const n=focusedAyah(q),rec=adaptiveRoot(id).ayahs[n]||{},kind=rec.kinds?.[q.kind]||{};
 const asked=safeCount(picked[n]),same=recent.filter(x=>x.ayah===n).length,kindSame=recent.filter(x=>x.ayah===n&&x.kind===q.kind).length;
 const seen=safeCount(rec.seen),right=safeCount(rec.right),wrong=safeCount(rec.wrong);
 const key=q.kind+'|'+n+'|'+String(q.answer);
 const novelty=seen?Math.max(-8,8-Math.sqrt(seen)*4):9;
 const difficulty=Math.min(36,wrong*6)+Math.min(24,safeCount(kind.wrong)*8)+Math.min(10,Math.max(0,wrong-right)*3);
 const local=-asked*38-Math.min(18,same*4)-kindSame*7-(recent.some(x=>x.key===key)?14:0);
 const confidence=-Math.min(20,safeCount(rec.streak)*2)-Math.min(10,safeCount(kind.right))-Math.min(10,safeCount(kind.seen));
 return adaptiveMemory(id,n)+difficulty+novelty+local+confidence+(memBonus[n]||0)+(hash(seed+':'+key)%1000)/1000;
}
function adaptiveRecord(id,stage,q,correct){
 if(!QKINDS.includes(q.kind))return false;
 const n=focusedAyah(q);if(!Number.isInteger(n)||n<1||n>COUNTS[id])return false;
 const data=adaptiveRoot(id),prev=data.ayahs[n]||{},kinds=prev.kinds&&typeof prev.kinds==='object'&&!Array.isArray(prev.kinds)?prev.kinds:{},kind=kinds[q.kind]||{};
 kinds[q.kind]={seen:Math.min(10000,safeCount(kind.seen)+1),right:Math.min(10000,safeCount(kind.right)+(correct?1:0)),wrong:Math.min(10000,safeCount(kind.wrong)+(correct?0:1))};
 data.ayahs[n]={seen:Math.min(10000,safeCount(prev.seen)+1),right:Math.min(10000,safeCount(prev.right)+(correct?1:0)),wrong:Math.min(10000,safeCount(prev.wrong)+(correct?0:1)),streak:correct?Math.min(50,safeCount(prev.streak)+1):0,lastAt:new Date().toISOString(),kinds};
 data.recent[stage].push({ayah:n,kind:q.kind,key:q.kind+'|'+n+'|'+String(q.answer),correct:!!correct});
 if(data.recent[stage].length>12)data.recent[stage]=data.recent[stage].slice(-12);
 try{DEEN_QURAN.persistState?.()}catch(_){}
 return true;
}
function adaptiveSummary(id){
 const vals=Object.values(adaptiveRoot(id).ayahs);
 const seen=vals.filter(a=>safeCount(a?.seen)>0).length;
 const wrong=vals.filter(a=>safeCount(a?.wrong)>safeCount(a?.right)&&safeCount(a?.seen)>0).length;
 const due=Array.from({length:COUNTS[id]},(_,i)=>{const s=qs().progress?.surahs?.[id]?.ayahs?.[i+1]||{},t=Date.parse(s.nextReviewAt||'');return Number.isFinite(t)&&t<=Date.now()}).filter(Boolean).length;
 return{seen,wrong,due,total:COUNTS[id]};
}
function buildQuestions(stage,attempt){
 const id=currentSurah,total=COUNTS[id],seed=id+':'+stage+':'+attempt+':'+locale(),picked=Object.create(null),out=[];
 const plan={
  ayah:[qFill,qListen,qContinuation,qFill,qNext],
  meaning:[qMealToAyah,qAyahToMeal,qNumber,qMealToAyah,qAyahToMeal],
  final:mealReady(id)?[qFill,qMealToAyah,qNext,qAyahToMeal,qContinuation,qNumber,qFill,qListen]:[qFill,qNumber,qNext,qContinuation,qFill,qNumber,qFill,qListen]
 }[stage];
 if(!plan)return [];
 const recent=adaptiveRoot(id).recent[stage].slice(-12),memBonus=Object.create(null);
 try{
  for(const row of DEEN_QURAN_MEM_V2?.weak?.(99)||[]){
   if(row.id===id&&row.n>=1&&row.n<=total)memBonus[row.n]=Math.min(15,Math.max(0,Number(row.score)||0)*.3);
  }
 }catch(_){}
 for(let i=0;i<plan.length;i++){
  const candidates=[];
  for(let n=1;n<=total;n++){
   let q=null;try{q=plan[i](id,n,seed+':'+i+':'+n)}catch(_){}
   if(!q||!q.answer||!Array.isArray(q.options)||q.options.length<2||q.options.filter(o=>o.text===q.answer).length!==1)continue;
   candidates.push({q,score:adaptiveScore(id,stage,q,picked,recent,seed+':'+i,memBonus)});
  }
  candidates.sort((a,b)=>b.score-a.score||focusedAyah(a.q)-focusedAyah(b.q));
  const q=candidates[0]?.q;if(!q)return[];
  picked[focusedAyah(q)]=(picked[focusedAyah(q)]||0)+1;
  out.push(q);
 }
 return out;
}
function startQuiz(stage){
 ignoreClick=null;discardDrag();stopQuizAudio();
 const m=stats(currentSurah);
 if(!m.sourceReady){sheet('Test henüz hazır değil','<div class="deen-quran-pending">Bu surenin Arapça ayet veya meal verisi hazır değil. Eksik içerikten soru üretilmez.</div>');return false}
 if(stage==='meaning'&&!m.meaningUnlocked){
  sheet(locale()==='en'?'Translation pending':'Meal henüz hazır değil','<div class="deen-qj2-locale-warning">'+esc(T('warning'))+'</div>');return false;
 }
 if(stage==='final'&&!m.finalUnlocked)return false;
 if(!['ayah','meaning','final'].includes(stage))return false;
 const s=sstate(currentSurah),slot=s[stage],attempt=slot.attempts+1;
 const questions=buildQuestions(stage,attempt);
 if(questions.length<5||questions.some(q=>!q||!q.answer||!Array.isArray(q.options)||q.options.length<2||q.options.filter(o=>o.text===q.answer).length!==1)){
  sheet('Test henüz hazır değil','<div class="deen-quran-pending">Bu sure için doğrulanmış sorular hazırlanamadı.</div>');return false;
 }
 quiz={stage,questions,index:0,correct:0,answered:false,selected:null,result:null,answers:[],practice:false};
 sheet(locale()==='en'?(stage==='ayah'?'Ayah Test':stage==='meaning'?'Meaning Test':'Surah Final'):(stage==='ayah'?'Ayet Testi':stage==='meaning'?'Anlam Testi':'Sure Finali'),quizHtml());return true;
}
function quizHtml(){
 if(!quiz)return'';
 if(quiz.index>=quiz.questions.length)return resultHtml();
 const q=quiz.questions[quiz.index],pct=Math.round(quiz.index/quiz.questions.length*100);
 const choices=q.options.map(o=>{
  const selected=quiz.selected===o.id;
  const arabic=!!q.optionsArabic||['fill','next','continuation'].includes(q.kind);
  const klass=(arabic?' ar':'')+
   (quiz.answered&&o.text===q.answer?' correct':'')+
   (quiz.answered&&selected&&o.text!==q.answer?' wrong':'')+
   (!quiz.answered&&selected?' selected':'');
  const canDrag=q.kind==='fill'&&!quiz.answered;
  const dragAttrs=canDrag?' data-qj2-drag-word="1" onpointerdown="DEEN_QURAN_JOURNEY_V2.dragStart(event,\''+o.id+'\')"':'';
  return'<button type="button" class="deen-qj2-option'+klass+'" aria-pressed="'+(selected?'true':'false')+'" '+
   (quiz.answered?'disabled':'')+(arabic?' data-arabic-option="1" lang="ar" dir="rtl"':'')+dragAttrs+' onclick="DEEN_QURAN_JOURNEY_V2.choose(\''+o.id+'\')">'+esc(o.text)+'</button>';
 }).join('');
 // Only fill-in-the-blank questions mirror a selected word directly inside the Arabic ayah.
 // The registered ayah text itself is never mutated.
 const picked=q.kind==='fill'?q.options.find(o=>o.id===quiz.selected):null;
 const slotClass=picked?(quiz.answered?(quiz.lastCorrect?' correct':' incorrect'):' filled'):'';
 const slotLabel=picked?esc(picked.text):'ــــــ';
 const slot='<span class="deen-qj2-gap'+slotClass+'" data-qj2-fill-slot="1" aria-label="'+
  (picked?(locale()==='en'?'Selected word: ':locale()==='ar'?'الكلمة المختارة: ':'Seçilen kelime: ')+esc(picked.text):(locale()==='en'?'Missing word':locale()==='ar'?'الكلمة الناقصة':'Eksik kelime'))+'">'+slotLabel+'</span>';
 const arabicHtml=q.kind==='fill'?esc(q.display).replace('_____',slot):esc(q.display);
 const prompt=q.type==='audio'
  ?'<div class="deen-qj2-audio-prompt" role="group" aria-label="'+(locale()==='en'?'Audio ayah question':'Sesli ayet sorusu')+'"><span class="deen-qj2-audio-symbol" aria-hidden="true">♫</span><button type="button" class="deen-qj2-audio-play" '+(quiz.answered?'disabled':'')+' onclick="DEEN_QURAN_JOURNEY_V2.playQuizAudio()">'+esc(T('play'))+'</button><span class="deen-qj2-audio-status" role="status" aria-live="polite">'+esc(T(mealReady(currentSurah)?'hint':'hintNum'))+'</span></div>'
  :q.type==='arabic'?'<div class="deen-qj2-ar" lang="ar" aria-live="'+(q.kind==='fill'?'polite':'off')+'">'+arabicHtml+'</div>':
  '<div class="deen-qj2-meal">'+esc(q.display)+'</div>';
 const slotHint=q.kind==='fill'&&!quiz.answered?'<p class="deen-qj2-fill-hint">'+T(picked?'filled':'fillHint')+'</p>':'';
 const feedback=quiz.answered?'<div class="deen-qj2-feedback '+(quiz.lastCorrect?'good':'bad')+'" role="status">'+
  (quiz.lastCorrect?esc(T('correct')):esc(T('correctAnswer'))+esc(q.answer))+'</div>':'';
 const next=quiz.answered?
  '<button type="button" class="deen-qj2-next" onclick="DEEN_QURAN_JOURNEY_V2.nextQuestion()">'+esc(T(quiz.index===quiz.questions.length-1?'result':'continue'))+'</button>':
  '<button type="button" class="deen-qj2-next" '+(quiz.selected?'':'disabled')+' onclick="DEEN_QURAN_JOURNEY_V2.checkAnswer()">'+esc(T('check'))+'</button>';
 return'<div class="deen-qj2-quiz" data-surah-test="'+esc(currentSurah)+'" data-quiz-stage="'+esc(quiz.stage)+'">'+
  '<div class="deen-qj2-qhead"><span>'+esc(NAMES[currentSurah])+' · '+(quiz.index+1)+' / '+quiz.questions.length+'</span><span>✓ '+quiz.correct+' '+(locale()==='en'?'correct':'doğru')+'</span></div>'+
  '<div class="deen-qj2-progress" aria-label="Test ilerlemesi"><i style="width:'+pct+'%"></i></div>'+
  (quiz.practice?'':'<div class="deen-qj2-adaptive"><i>✦</i>'+esc(locale()==='en'?'Practice prioritizes your weaker ayahs':'Zorlandığın ayetler öncelik alır')+'</div>')+
  '<section class="deen-qj2-qcard"><h3>'+esc(q.title)+'</h3>'+prompt+slotHint+
  '<div class="deen-qj2-options" role="group" aria-label="Cevap seçenekleri">'+choices+'</div></section>'+
  feedback+next+'</div>';
}
function replaceQuiz(){const x=document.querySelector?.('.deen-qj2-quiz');if(!x)return false;const h=document.createElement('div');h.innerHTML=quizHtml();x.replaceWith(h.firstElementChild);return true}
// Pointer-based drag keeps the existing tap-to-select experience intact.
// Only word-fill questions opt into drag; other question types remain unchanged.
let drag=null,ignoreClick=null;
let audioRequestToken=0;
function stopQuizAudio(){
 audioRequestToken++;
 try{window.DEEN_QURAN_AYAH_AUDIO?.stop?.()}catch(_){}
}
async function playQuizAudio(){
 const q=quiz?.questions?.[quiz.index];
 if(!q||q.kind!=='listen'||quiz.answered||quiz.result)return false;
 const engine=window.DEEN_QURAN_AYAH_AUDIO;
 const statusNode=document.querySelector?.('.deen-qj2-quiz .deen-qj2-audio-status');
 if(!engine?.play){if(statusNode)statusNode.textContent='Bu ayetin ses kaydı kullanılamıyor.';return false}
 const token=++audioRequestToken;
 if(statusNode)statusNode.textContent=locale()==='en'?'Preparing ayah audio…':'Ayet sesi hazırlanıyor…';
 try{
  engine.stop?.(); // Reuse and rewind the global audio player.
  const ok=await engine.play(q.ayah,currentSurah,'journey-quiz');
  if(token!==audioRequestToken)return false;
  if(statusNode&&statusNode.isConnected!==false)statusNode.textContent=ok?(locale()==='en'?'Replay the audio if needed.':'Tekrar dinleyebilirsin.'):(locale()==='en'?'Audio could not play.':'Ses oynatılamadı.');
  return !!ok;
 }catch(_){
  if(token===audioRequestToken&&statusNode&&statusNode.isConnected!==false)statusNode.textContent='Ses oynatılamadı. Lütfen tekrar dene.';
  return false;
 }
}
function dropSlotAt(x,y){
 const slot=document.querySelector?.('.deen-qj2-quiz [data-qj2-fill-slot]');
 if(!slot?.getBoundingClientRect)return null;
 const r=slot.getBoundingClientRect(),pad=26;
 return x>=r.left-pad&&x<=r.right+pad&&y>=r.top-pad&&y<=r.bottom+pad?slot:null;
}
function discardDrag(){
 if(drag?.ghost){try{drag.ghost.remove()}catch(_){}}
 try{document.querySelector?.('.deen-qj2-quiz [data-qj2-fill-slot]')?.classList?.remove('drop-ready')}catch(_){}
 drag=null;
}
function dragStart(ev,id){
 const q=quiz?.questions?.[quiz.index];
 if(!q||q.kind!=='fill'||quiz.answered||quiz.result||ev?.isPrimary===false||ev?.button>0)return false;
 const option=q.options.find(o=>o.id===id);
 if(!option||!ev?.currentTarget)return false;
 discardDrag();
 drag={id,pointerId:ev.pointerId,x:ev.clientX,y:ev.clientY,moved:false,ghost:null,text:option.text};
 try{ev.currentTarget.setPointerCapture?.(ev.pointerId)}catch(_){}
 return true;
}
function dragMove(ev){
 if(!drag||ev.pointerId!==drag.pointerId)return;
 const dist=Math.hypot(ev.clientX-drag.x,ev.clientY-drag.y);
 if(!drag.moved&&dist<9)return;
 if(!drag.moved){
  drag.moved=true;
  const node=document.createElement('div');
  node.className='deen-qj2-drag-ghost';node.setAttribute('aria-hidden','true');
  node.textContent=drag.text;
  const host=document.getElementById?.('v5Sheet')||document.body;
  host?.appendChild?.(node);
  drag.ghost=node;
 }
 if(ev.cancelable)ev.preventDefault();
 if(drag.ghost){drag.ghost.style.left=ev.clientX+'px';drag.ghost.style.top=ev.clientY+'px'}
 const slot=document.querySelector?.('.deen-qj2-quiz [data-qj2-fill-slot]');
 slot?.classList?.toggle('drop-ready',!!dropSlotAt(ev.clientX,ev.clientY));
}
function dragEnd(ev){
 if(!drag||ev.pointerId!==drag.pointerId)return false;
 const {id,moved}=drag;
 const inSlot=moved&&!!dropSlotAt(ev.clientX,ev.clientY);
 if(moved){
  if(ev.cancelable)ev.preventDefault();
  // A compatibility click may fire after pointerup; do not undo this drop.
  ignoreClick={id,until:Date.now()+650,index:quiz?.index,stage:quiz?.stage,surah:currentSurah};
 }
 discardDrag();
 if(inSlot&&quiz&&!quiz.answered&&quiz.questions[quiz.index]?.kind==='fill'){
  quiz.selected=id;
  replaceQuiz();
  return true;
 }
 return false;
}
function dragCancel(ev){
 if(!drag||ev.pointerId!==drag.pointerId)return;
 if(drag.moved)ignoreClick={id:drag.id,until:Date.now()+650,index:quiz?.index,stage:quiz?.stage,surah:currentSurah};
 discardDrag();
}
document.addEventListener?.('pointermove',dragMove,{passive:false});
document.addEventListener?.('pointerup',dragEnd);
document.addEventListener?.('pointercancel',dragCancel);
function choose(id){
 if(ignoreClick&&Date.now()<=ignoreClick.until&&ignoreClick.id===id&&ignoreClick.index===quiz?.index&&ignoreClick.stage===quiz?.stage&&ignoreClick.surah===currentSurah){ignoreClick=null;return false}
 ignoreClick=null;
 if(!quiz||quiz.answered||quiz.result)return false;
 const q=quiz.questions[quiz.index],o=q?.options.find(x=>x.id===id);
 if(!o)return false;quiz.selected=quiz.selected===id?null:id;replaceQuiz();return true;
}
function checkAnswer(){
 if(!quiz||quiz.answered||quiz.result||!quiz.selected)return false;
 const q=quiz.questions[quiz.index],o=q?.options.find(x=>x.id===quiz.selected);
 if(!o)return false;
 quiz.answered=true;quiz.lastCorrect=o.text===q.answer;if(quiz.lastCorrect)quiz.correct++;
 quiz.answers.push({index:quiz.index,ayah:focusedAyah(q),kind:q.kind,title:q.title,selected:o.text,answer:q.answer,correct:quiz.lastCorrect});
 if(q.kind==='listen')stopQuizAudio();
 if(!quiz.practice){
  const outcome=quiz.lastCorrect?'good':(quiz.stage==='meaning'?'hard':'again');
  adaptiveRecord(currentSurah,quiz.stage,q,quiz.lastCorrect);
  try{window.DEEN_QURAN_REWARDS?.recordQuestion?.(quiz.lastCorrect)}catch(_){}
  try{DEEN_QURAN_SRS?.record?.(currentSurah,focusedAyah(q),outcome,'journey_'+quiz.stage)}catch(_){}
  try{DEEN_QURAN_ANALYTICS?.track?.(quiz.lastCorrect?'correct':'wrong',{surahId:currentSurah,type:'journey_'+quiz.stage,outcome:quiz.lastCorrect?'correct':'wrong'})}catch(_){}
 }
 if(quiz.lastCorrect)try{DEEN_QURAN_MASCOT?.react?.()}catch(_){}
 replaceQuiz();return quiz.lastCorrect;
}
function nextQuestion(){
 if(!quiz?.answered)return false;stopQuizAudio();ignoreClick=null;discardDrag();quiz.index++;quiz.answered=false;quiz.selected=null;quiz.lastCorrect=null;
 if(quiz.index>=quiz.questions.length){finishQuiz();replaceQuiz();return true}
 replaceQuiz();return true;
}
function finishQuiz(){
 if(quiz?.result)return quiz.result;
 if(!quiz||!quiz.questions?.length)return null;
 const score=Math.round(quiz.correct/quiz.questions.length*100),threshold=PASS[quiz.stage],passed=score>=threshold;
 // Review practice must not alter stage attempts, personal best, unlocks, or SRS.
 if(quiz.practice){
  quiz.result={score,passed,threshold,stage:quiz.stage,practice:true,newBest:false,best:null};
  return quiz.result;
 }
 const s=sstate(currentSurah),slot=s[quiz.stage],previousBest=slot.best,previousAttempts=slot.attempts;
 slot.attempts++;slot.best=Math.max(slot.best,score);slot.lastScore=score;slot.lastAt=new Date().toISOString();
 if(passed){slot.passed=true;slot.passedAt=slot.passedAt||slot.lastAt;if(quiz.stage==='final')s.finalCompletedAt=s.finalCompletedAt||slot.lastAt}
 DEEN_QURAN.persistState?.();
 const unlocked=syncMilestones(currentSurah);
 if(unlocked.length)try{window.DEEN_QURAN_MASCOT?.react?.('milestone')}catch(_){}
 quiz.result={score,passed,threshold,stage:quiz.stage,practice:false,newBest:score>previousBest&&score>0,best:slot.best,previousAttempts,milestones:unlocked};
 return quiz.result;
}
function reviewWrong(){
 if(!quiz?.result)return false;
 const bad=quiz.answers.filter(a=>!a.correct),questions=bad.map(a=>quiz.questions[a.index]).filter(Boolean);
 if(!questions.length)return false;
 stopQuizAudio();ignoreClick=null;discardDrag();
 const stage=quiz.stage;
 quiz={stage,questions,index:0,correct:0,answered:false,selected:null,result:null,answers:[],practice:true};
 sheet('Hatalı Sorular · Tekrar',quizHtml());
 return true;
}
function retryQuiz(){
 if(!quiz?.result)return false;
 return startQuiz(quiz.stage);
}
function answerIsArabic(a){
 return ['fill','next','continuation'].includes(a.kind);
}
function answerLine(kind,label,value,arabic){
 return'<small class="'+kind+'">'+esc(label)+'</small><div class="'+kind+'" '+(arabic?'lang="ar" dir="rtl"':'')+'>'+esc(value)+'</div>';
}
function resultHtml(){
 const r=quiz.result||finishQuiz();if(!r)return'';
 const label=r.stage==='ayah'?'Ayet Testi':r.stage==='meaning'?'Anlam Testi':'Sure Finali';
 const total=quiz.questions.length,wrong=quiz.answers.filter(a=>!a.correct),unique=[...new Set(wrong.map(a=>a.ayah))].sort((a,b)=>a-b);
 const description=r.practice?'Bu tekrar alıştırması ilerleme puanını değiştirmedi.'
  :r.passed?'Bu aşamayı geçtin. Bir sonraki adım için sure yolculuğuna dönebilirsin.'
  :'Bu aşamayı geçmek için en az %'+r.threshold+' gerekiyor. Yanlışlarını çalışıp yeniden dene.';
 const rows=quiz.answers.map((a,i)=>{
  const short='<b>'+esc((i+1)+'. soru · Ayet '+a.ayah)+'</b><small>'+esc(a.title)+'</small>';
  const answer=a.correct?'':answerLine('wrong-text','Seçtiğin cevap',a.selected,answerIsArabic(a))+
    answerLine('right-text','Doğru cevap',a.answer,answerIsArabic(a));
  return'<div class="deen-qj2-answer-row"><span class="deen-qj2-answer-icon'+(a.correct?'':' bad')+'" aria-label="'+(a.correct?'Doğru':'Yanlış')+'">'+(a.correct?'✓':'×')+'</span><div class="deen-qj2-answer-copy">'+short+answer+'</div></div>';
 }).join('');
 const review=wrong.length?'<button type="button" class="deen-qj2-next" onclick="DEEN_QURAN_JOURNEY_V2.reviewWrong()">YANLIŞLARI TEKRAR ET · '+wrong.length+'</button>':'';
 const bestValue=r.practice?'—':'%'+r.best;
 const companion=mascotMessage(currentSurah,r.passed,!r.practice?r.milestones||[]:[]);
 return quizChrome('<div class="deen-qj2-quiz" data-qj2-result-v2="1" data-practice="'+(r.practice?'1':'0')+'">'+
  '<section class="deen-qj2-summary" aria-label="Test sonuç özeti">'+
   '<div class="deen-qj2-summary-top">'+esc(NAMES[currentSurah])+' · '+esc(label)+(r.practice?' · Tekrar':'')+'</div>'+
   '<h3>'+(r.practice?'Tekrar tamamlandı':r.passed?'Başardın!':'Biraz daha pratik yapalım')+(r.newBest?' ✦ Yeni rekor':'')+'</h3>'+
   '<div class="deen-qj2-score-ring'+(r.passed?'':' missed')+'" style="--score:'+r.score+'%" role="img" aria-label="Başarı puanı yüzde '+r.score+'"><strong>%'+r.score+'</strong><small>BAŞARI</small></div>'+
   '<p class="deen-qj2-summary-sub">'+esc(description)+'</p>'+companion+
   '<div class="deen-qj2-metrics"><div class="deen-qj2-metric"><b>'+quiz.correct+'</b><small>Doğru</small></div><div class="deen-qj2-metric"><b>'+wrong.length+'</b><small>Yanlış</small></div><div class="deen-qj2-metric"><b>'+bestValue+'</b><small>'+(r.practice?'Kayıt değişmedi':'En iyi puan')+'</small></div></div>'+
   (unique.length?'<div class="deen-qj2-targets">Tekrar edilecek ilgili ayetler: '+unique.join(', ')+'</div>':'')+
  '</section>'+
  '<details class="deen-qj2-analysis" open><summary>Soru analizi <b>'+quiz.correct+'/'+total+' doğru</b></summary>'+rows+'</details>'+
  '<div class="deen-qj2-result-actions">'+review+
   '<button type="button" class="deen-qj2-result-secondary" onclick="DEEN_QURAN_JOURNEY_V2.retryQuiz()">TESTİ YENİDEN DENE</button>'+
   '<button type="button" class="deen-qj2-result-secondary" onclick="DEEN_QURAN_JOURNEY_V2.backToJourney()">SURE YOLCULUĞUNA DÖN</button></div>'+
  '</div>');
}
function backToJourney(){stopQuizAudio();ignoreClick=null;discardDrag();sheet(NAMES[currentSurah]+' · '+(locale()==='en'?'Surah Journey':'Sure Yolculuğu'),journeyHtml(currentSurah));return true}
function audit(id='ikhlas'){
 const m=stats(id),s=m.state,issues=[];
 if(s.meaning.passed&&!s.ayah.passed)issues.push('meaning_without_ayah');
 if(s.final.passed&&!s.meaning.passed)issues.push('final_without_meaning');
 if(s.final.passed&&m.mastery<1)issues.push('final_without_mastery');
 return{ok:!issues.length,id,stats:m,issues};
}
function injectDashboard(){
 const q=document.querySelector?.('.deen-quran-quick');if(!q||q.querySelector('[data-qjourney-v2]'))return false;
 const b=document.createElement('button');b.type='button';b.setAttribute('data-qjourney-v2','1');b.innerHTML='<i>▶</i><b>Sure Oyunu</b><small>Öğren · ezberle · test et · ustalaş</small>';b.onclick=()=>open(qs().profile?.currentSurah||'ikhlas');q.appendChild(b);return true;
}

restoreLocale();
DEEN_QURAN.openLearningFlow=baseOpenSurah;
DEEN_QURAN.openSurah=function(id){if(IDS.includes(id))return open(id);return baseOpenSurah?.(id)};
DEEN_QURAN.journeyV2=open;
window.DEEN_QURAN_JOURNEY_V2={open,startStage,stats,masteryLevel,startQuiz,choose,checkAnswer,nextQuestion,backToJourney,audit,buildQuestions,refreshJourney,dragStart,dragMove,dragEnd,dragCancel,playQuizAudio,reviewWrong,retryQuiz,setQuizLanguage,setDailyGoal,reviewDue,dailyJourney,milestoneModel,syncMilestones,locale,mealReady,adaptiveSummary,build:GAME_BUILD,quizSnapshot:()=>quiz?{surah:currentSurah,stage:quiz.stage,index:quiz.index,correct:quiz.correct,selected:quiz.selected,answered:quiz.answered,dragging:!!drag?.moved,practice:quiz.practice,answers:quiz.answers.length,wrong:quiz.answers.filter(a=>!a.correct).length,result:quiz.result}:null};
document.addEventListener?.('deen:navigated',()=>setTimeout(injectDashboard,0));
if(typeof MutationObserver!=='undefined')DEEN_DOM_WATCH.on(injectDashboard);
setTimeout(injectDashboard,0);
document.documentElement.dataset.deenQuranJourneyV2='v10942';
})();

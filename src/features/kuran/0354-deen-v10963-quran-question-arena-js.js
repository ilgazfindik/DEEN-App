
(()=>{
if(window.__deenV10963QuranQuestionArena)return;window.__deenV10963QuranQuestionArena=true;
const BUILD='9278quranarena1';
const META={
 fatiha:{name:'Fâtiha',count:7},ikhlas:{name:'İhlâs',count:4},falaq:{name:'Felak',count:5},nas:{name:'Nâs',count:6},
 kafirun:{name:'Kâfirûn',count:6},nasr:{name:'Nasr',count:3},masad:{name:'Tebbet',count:5},fil:{name:'Fîl',count:5},
 quraysh:{name:'Kureyş',count:4},maun:{name:'Mâûn',count:7},sharh:{name:'İnşirah',count:8},tin:{name:'Tîn',count:8},
 bayyina:{name:'Beyyine',count:8},zilzal:{name:'Zilzâl',count:8},kawthar:{name:'Kevser',count:3},asr:{name:'Asr',count:3}
};
const IDS=Object.keys(META);
// The surahs added later live in the surah path (assets/design/quran-path.js), text and progress alike. What the learner has
// studied or finds hard comes from all of them; they have no recording per ayah, so they are never asked by ear.
const extra=()=>{try{return window.DEEN_QURAN_PATH?.extra?.()||[]}catch(_){return[]}};
const infoOf=id=>META[id]||extra().find(x=>x.id===id)||null;
const locale=()=>{try{return String(window.DEEN_APP_LOCALE?.get?.()||'tr').slice(0,2)}catch(_){return'tr'}};
// ---- Words of the arena, the challenge and their rewards that carry a number or a name, written in each language here: the
// translation layers work on fixed Turkish sentences and left these half translated. Order: tr, en, de, fr, ar. ----
const LANGS=['tr','en','de','fr','ar'];
const NAMES={
 fatiha:['Fâtiha','Al-Fatihah','Al-Fātiha','Al-Fâtiha'],ikhlas:['İhlâs','Al-Ikhlas','Al-Ichlās','Al-Ikhlâs'],falaq:['Felak','Al-Falaq','Al-Falaq','Al-Falaq'],nas:['Nâs','An-Nas','An-Nās','An-Nâs'],
 kafirun:['Kâfirûn','Al-Kafirun','Al-Kāfirūn','Al-Kâfirûn'],nasr:['Nasr','An-Nasr','An-Nasr','An-Nasr'],masad:['Tebbet','Al-Masad','Al-Masad','Al-Masad'],fil:['Fîl','Al-Fil','Al-Fīl','Al-Fîl'],
 quraysh:['Kureyş','Quraysh','Quraisch','Quraysh'],maun:['Mâûn',"Al-Ma'un",'Al-Māʿūn','Al-Mâ‘ûn'],sharh:['İnşirah','Ash-Sharh','Asch-Scharh','Ash-Sharh'],tin:['Tîn','At-Tin','At-Tīn','At-Tîn'],
 bayyina:['Beyyine','Al-Bayyinah','Al-Bayyina','Al-Bayyina'],zilzal:['Zilzâl','Az-Zalzalah','Az-Zalzala','Az-Zalzala'],kawthar:['Kevser','Al-Kawthar','Al-Kauthar','Al-Kawthar'],asr:['Asr','Al-Asr','Al-ʿAsr','Al-‘Asr'],
 qadr:['Kadir','Al-Qadr','Al-Qadr','Al-Qadr'],takathur:['Tekâsür','At-Takathur','At-Takāthur','At-Takâthur'],humaza:['Hümeze','Al-Humazah','Al-Humaza','Al-Humaza'],duha:['Duhâ','Ad-Duha','Ad-Duhā','Ad-Duhâ'],
 adiyat:['Âdiyât',"Al-'Adiyat",'Al-ʿĀdiyāt','Al-‘Âdiyât'],qaria:['Kâria',"Al-Qari'ah",'Al-Qāriʿa','Al-Qâri‘a'],shams:['Şems','Ash-Shams','Asch-Schams','Ash-Shams'],tariq:['Târık','At-Tariq','At-Tāriq','At-Târiq'],
 ala:['A‘lâ',"Al-A'la",'Al-Aʿlā','Al-A‘lâ'],alaq:['Alak',"Al-'Alaq",'Al-ʿAlaq','Al-‘Alaq'],balad:['Beled','Al-Balad','Al-Balad','Al-Balad'],layl:['Leyl','Al-Layl','Al-Lail','Al-Layl']
};
const arn=(n,w)=>window.DEEN_AR?window.DEEN_AR(n,w):n+' '+w,pl=(n,a,b)=>n+' '+(n===1?a:b);
const WORDS={
 ayah:[n=>'Ayet '+n,n=>'Ayah '+n,n=>'Vers '+n,n=>'Verset '+n,n=>'الآية '+n],
 pool:[n=>n+' ayetlik havuz',n=>n+'-ayah pool',n=>'Auswahl aus '+pl(n,'Vers','Versen'),n=>'Sélection de '+pl(n,'verset','versets'),n=>'من بين '+arn(n,'آية')],
 good:['Doğru. Devam edebilirsin.','Correct. You can continue.','Richtig. Du kannst weitermachen.','Bonne réponse. Tu peux continuer.','إجابة صحيحة؛ يمكنك المتابعة.'],
 banner:[l=>'10 soruluk meydan okuma · '+l,l=>'10-question challenge · '+l,l=>'Challenge mit 10 Fragen · '+l,l=>'Défi en 10 questions · '+l,l=>'تحدّي 10 أسئلة · '+l],
 step:[(a,b)=>'Soru '+a+' / '+b,(a,b)=>'Question '+a+' / '+b,(a,b)=>'Frage '+a+' / '+b,(a,b)=>'Question '+a+' / '+b,(a,b)=>'السؤال \u2066'+a+' / '+b+'\u2069'],
 note:['Yorum ya da tefsir sorusu sorulmaz; yalnız kayıtlı metin, meal, sıra ve ses kullanılır.','No questions of interpretation; only the recorded text, translation, order and audio are used.','Keine Auslegungsfragen; genutzt werden nur Text, Übersetzung, Reihenfolge und Audio.','Aucune question d’exégèse ; seuls le texte, la traduction, l’ordre et l’audio enregistrés sont utilisés.','لا أسئلة في التفسير؛ يُستخدم فقط النص والمعنى والترتيب والصوت المسجّل.'],
 easy:['Kolay','Easy','Leicht','Facile','سهل'],medium:['Orta','Medium','Mittel','Moyen','متوسط'],hard:['Zor','Hard','Schwer','Difficile','صعب'],
 result:['Meydan Okuma Sonucu','Challenge Result','Ergebnis der Challenge','Résultat du défi','نتيجة التحدّي'],
 pct:[n=>'%'+n,n=>n+'%',n=>n+' %',n=>n+' %',n=>n+'٪'],
 accuracy:['Doğruluk','Accuracy','Genauigkeit','Précision','الدقة'],
 g3:['Çok güçlü','Very strong','Sehr stark','Très solide','ممتاز'],g2:['İyi gidiyor','Going well','Läuft gut','En bonne voie','أداء جيد'],g1:['Gelişiyor','Improving','Wird besser','En progrès','قيد التحسن'],g0:['Tekrar gerekli','Needs review','Wiederholung nötig','À réviser','تحتاج إلى مراجعة'],
 weak:['Zayıf Ayetler','Weaker Ayahs','Schwierige Verse','Versets à renforcer','الآيات الصعبة'],
 done:[l=>l+' meydan okuma tamamlandı. Sonuçlar sure bazlı ustalık puanına işlendi.',l=>'Challenge completed: '+l+'. The results count towards your mastery of each surah.',l=>'Challenge geschafft: '+l+'. Die Ergebnisse zählen für deinen Stand in jeder Sure.',l=>'Défi terminé : '+l+'. Les résultats comptent pour ta maîtrise de chaque sourate.',l=>'اكتمل التحدّي: '+l+'. أُضيفت النتائج إلى مستوى إتقانك لكل سورة.'],
 sparkles:[n=>'+'+n+' Pırıltı',n=>'+'+n+' Sparkles',n=>'+'+n+' Funkeln',n=>'+'+n+' Éclats',n=>'+'+n+' بريق'],
 again:[n=>'bugünkü tekrar: ödülün %'+n+' kadarı',n=>'repeated today: '+n+'% of the reward',n=>'heute wiederholt: '+n+' % der Belohnung',n=>'rejoué aujourd’hui : '+n+' % de la récompense',n=>'إعادة اليوم: '+n+'٪ من المكافأة'],
 right:['Doğru','Correct','Richtig','Correct','صحيح'],streak:['En iyi seri','Best streak','Beste Serie','Meilleure série','أفضل سلسلة'],
 replay:['Tekrar oyna','Play again','Noch einmal spielen','Rejouer','العب مرة أخرى'],mine:['Ustalıklarım','My mastery','Mein Stand','Ma maîtrise','إتقاني'],
 mastery:['Kur’an Ustalığı','Quran Mastery','Koran-Meisterschaft','Maîtrise du Coran','إتقان القرآن'],masteryK:['Sure bazlı ustalık','Mastery by surah','Stand je Sure','Maîtrise par sourate','إتقان كل سورة'],
 masteryP:['Seviye yalnız soru çözerek yükselir; yüksek puan kadar yeterli tekrar sayısı da gerekir.','Your level rises only by answering questions; it takes enough repetition as well as a high score.','Dein Level steigt nur, wenn du Fragen beantwortest; neben vielen Punkten zählt auch genug Wiederholung.','Ton niveau ne monte qu’en répondant aux questions ; il faut un bon score, mais aussi assez de répétitions.','يرتفع المستوى بحلّ الأسئلة فقط؛ ويلزم عدد كافٍ من المراجعات إلى جانب النتيجة العالية.'],
 level:[(n,x)=>'Seviye '+n+' '+x,(n,x)=>'Level '+n+' '+x,(n,x)=>'Level '+n+' '+x,(n,x)=>'Niveau '+n+' '+x,(n,x)=>'المستوى '+n+' '+x],
 l0:['Yeni','New','Neu','Nouveau','جديد'],l1:['Başlangıç','Beginner','Anfang','Début','مبتدئ'],l2:['Tanıma','Recognition','Erkennen','Reconnaissance','التعرّف'],l3:['Hatırlama','Recall','Erinnern','Rappel','التذكّر'],l4:['Sağlam','Solid','Sicher','Solide','راسخ'],l5:['Usta','Master','Meister','Maître','متقن'],
 counts:[(q,c,w)=>q+' soru · '+c+' doğru · '+w+' yanlış',(q,c,w)=>pl(q,'question','questions')+' · '+c+' correct · '+w+' incorrect',(q,c,w)=>pl(q,'Frage','Fragen')+' · '+c+' richtig · '+w+' falsch',(q,c,w)=>q+(q<2?' question':' questions')+' · '+c+(c<2?' correcte':' correctes')+' · '+w+(w<2?' fausse':' fausses'),(q,c,w)=>arn(q,'سؤال')+' · '+c+' صحيح · '+w+' خطأ'],
 noneT:['Zayıf Ayet Meydan Okuması','Weaker Ayah Challenge','Übung zu schwierigen Versen','Défi des versets à renforcer','تحدّي الآيات الصعبة'],noneK:['Henüz yeterli veri yok','Not enough data yet','Noch nicht genug Daten','Pas encore assez de données','لا توجد بيانات كافية بعد'],
 noneP:['Yanlış yaptığın, ezber seviyesi düşük veya tekrar zamanı geçmiş en az iki ayet oluştuğunda bu mod otomatik açılır.','This opens by itself once at least two ayahs need work: ones you missed, have not memorised well or are late to review.','Dies öffnet sich von selbst, sobald mindestens zwei Verse Übung brauchen: falsch beantwortet, noch unsicher gemerkt oder überfällig zur Wiederholung.','Ce mode s’ouvre tout seul dès qu’au moins deux versets sont à travailler : erreur, mémorisation fragile ou révision en retard.','يُفتح هذا الوضع تلقائيًا عند وجود آيتين على الأقل تحتاجان إلى تقوية بسبب خطأ سابق أو ضعف الحفظ أو تأخر المراجعة.'],
 prize:['Meydan okuma ödülü','Challenge reward','Challenge-Belohnung','Récompense du défi','مكافأة التحدّي'],
 daily:['Kur’an günlük görevleri tamamlandı','Daily Quran tasks completed','Tägliche Koran-Aufgaben geschafft','Tâches coraniques du jour terminées','اكتملت المهام القرآنية اليومية']
};
const at=()=>Math.max(0,LANGS.indexOf(locale()));
function say(key,...v){const w=WORDS[key]?.[at()];return typeof w==='function'?w(...v):String(w??key)}
function nameOf(id){const i=at();return i===4?(window.DEEN_SURAH_PACK?.arNames?.[id]||infoOf(id)?.name||id):NAMES[id]?.[i]||infoOf(id)?.name||id}
const caps=t=>String(t).toLocaleUpperCase(locale());
function extraRows(ids){const out=[],code=locale();for(const s of extra())if(!ids||ids.has(s.id))for(const i of window.DEEN_QURAN_PATH.items(s.id,code))out.push({id:s.id,ayah:i.num,name:nameOf(s.id),arabic:i.glyph,translation:i.name||'',ext:true});return out}
function extraStudied(){
 let p={};try{p=window.DEEN_QURAN_PATH?.extraProgress?.()||{}}catch(_){}
 const ids=new Set(Object.keys(p).map(k=>k.split(':')[0]));if(!ids.size)return[];
 return extraRows(ids).filter(r=>p[r.id+':'+r.ayah]).map(r=>({row:r,a:p[r.id+':'+r.ayah]}))
}
const everySurah=()=>A.scope==='weak'||A.scope==='learned';
const TYPES=['mixed','fill_blank','continuation','meaning','surah','audio','next_ayah','ayah_number'];
const LABEL={mixed:'Karışık',fill_blank:'Boşluk',continuation:'Devamı',meaning:'Meali Bul',surah:'Hangi Sure?',audio:'Sesi Bul',next_ayah:'Sonraki Ayet',ayah_number:'Ayet No'};
const SCOPES=['all','current','learned','weak'];
const SCOPE_LABEL={all:'Tüm 90 Ayet',current:'Bu Sure',learned:'Öğrendiklerim',weak:'Zayıf Ayetler'};
let A={scope:'all',type:'mixed',score:0,wrong:0,streak:0,total:0,q:null,answered:false,choice:null};
const esc=v=>String(v??'').replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]));
const shuffle=a=>{const o=[...a];for(let i=o.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[o[i],o[j]]=[o[j],o[i]]}return o};
const uniqBy=(a,key)=>{const s=new Set();return a.filter(x=>{const k=key(x);if(s.has(k))return false;s.add(k);return true})};
function qs(){try{return DEEN_QURAN?.ensureState?.()||state?.quranJourney||{}}catch(_){return state?.quranJourney||{}}}
function row(id,n){const r=DEEN_QURAN_CONTENT?.getAyah?.(id,Number(n));if(!r)return null;return{id,ayah:Number(n),name:nameOf(id),arabic:String(r.arabic?.text||''),translation:String(window.DEEN_QURAN_LEARNING_TRANSLATION?.get?.(r)?.text||''),record:r}}
function allRows(){const out=[];for(const id of IDS)for(let n=1;n<=META[id].count;n++){const r=row(id,n);if(r?.arabic)out.push(r)}return out}
function learnedRows(){const q=qs(),out=[];for(const id of IDS){const s=q.progress?.surahs?.[id];for(let n=1;n<=META[id].count;n++)if(s?.ayahs?.[n]?.completedAt){const r=row(id,n);if(r)out.push(r)}}for(const x of extraStudied())if(x.a.completedAt)out.push(x.row);return out}
function weakRows(){
 const q=qs(),now=Date.now(),rows=[];
 const weigh=(r,a)=>{
   const wrong=Math.max(0,Number(a.wrongRecalls)||0),correct=Math.max(0,Number(a.correctRecalls)||0);
   const due=Date.parse(a.nextReviewAt||'');const overdue=Number.isFinite(due)&&due<=now?2:0;
   const mem=Math.max(0,Math.min(5,Number(a.memorizationLevel)||0));
   const attempts=wrong+correct,accuracy=attempts?correct/attempts:1; if(!attempts&&!mem&&!a.completedAt&&!a.nextReviewAt)return; /* never studied: not weak yet */
   const risk=wrong*3+overdue+(5-mem)*.55+(attempts>=2?(1-accuracy)*5:0);
   if(risk>1.5)rows.push({...r,risk});
 };
 for(const id of IDS){
  const s=q.progress?.surahs?.[id];
  for(let n=1;n<=META[id].count;n++){
   const r=row(id,n);if(!r)continue;
   weigh(r,s?.ayahs?.[n]||{});
  }
 }
 for(const x of extraStudied())weigh(x.row,x.a);
 rows.sort((a,b)=>b.risk-a.risk);return rows.slice(0,24)
}
function scopeRows(){
 if(A.scope==='weak'){const x=weakRows();if(x.length>=2)return x}
 if(A.scope==='learned'){const x=learnedRows();if(x.length>=2)return x}
 if(A.scope==='current'){const id=IDS.includes(qs()?.profile?.currentSurah)?qs().profile.currentSurah:'fatiha';const x=[];for(let n=1;n<=META[id].count;n++){const r=row(id,n);if(r)x.push(r)}if(x.length)return x}
 return allRows();
}
function pick(a){return a[Math.floor(Math.random()*a.length)]||null}
function words(t){return String(t||'').trim().split(/\s+/).filter(Boolean)}
function option(id,text,value,kind){return{id,text:String(text||''),value,kind:kind||'text'}}
function makeFill(pool,target){
 const w=words(target.arabic);if(w.length<2)return makeSurah(pool,target);
 const bi=Math.min(w.length-1,Math.max(0,Math.floor(w.length/2)));
 const ans=w[bi];const candidates=[];
 for(const r of shuffle(pool))for(const x of words(r.arabic)){if(x!==ans&&!candidates.includes(x))candidates.push(x);if(candidates.length>=3)break}
 return{type:'fill_blank',target,prompt:w.map((x,i)=>i===bi?'__BLANK__':x),answer:ans,options:shuffle([option('c',ans,ans,'ar'),...candidates.slice(0,3).map((x,i)=>option('d'+i,x,x,'ar'))])};
}
function makeContinuation(pool,target){
 const w=words(target.arabic);if(w.length<3)return makeSurah(pool,target);
 const split=Math.max(1,Math.min(w.length-1,Math.floor(w.length/2)));
 const prompt=w.slice(0,split).join(' '),ans=w.slice(split).join(' ');const ds=[];
 for(const r of shuffle(pool)){if(r.id===target.id&&r.ayah===target.ayah)continue;const rw=words(r.arabic);const x=rw.slice(Math.max(1,Math.floor(rw.length/2))).join(' ');if(x&&x!==ans&&!ds.includes(x))ds.push(x);if(ds.length>=3)break}
 return{type:'continuation',target,prompt,answer:ans,options:shuffle([option('c',ans,ans,'ar'),...ds.map((x,i)=>option('d'+i,x,x,'ar'))])};
}
function makeMeaning(pool,target){
 if(!target.translation)return null;
 const others=uniqBy(shuffle(pool).filter(x=>x.translation&&x.translation!==target.translation),x=>x.translation).slice(0,3);
 return{type:'meaning',target,prompt:target.arabic,answer:target.translation,options:shuffle([option('c',target.translation,target.translation),...others.map((x,i)=>option('d'+i,x.translation,x.translation))])};
}
function makeSurah(pool,target){
 const names=shuffle([...IDS,...(everySurah()?extra().map(x=>x.id):[])].filter(x=>x!==target.id)).slice(0,3);
 return{type:'surah',target,prompt:target.arabic,answer:target.id,options:shuffle([option('c',target.name,target.id),...names.map((id,i)=>option('d'+i,nameOf(id),id))])};
}
function makeAudio(pool,target){
 const others=shuffle(pool.filter(x=>!(x.id===target.id&&x.ayah===target.ayah))).slice(0,3);
 return{type:'audio',target,prompt:'audio',answer:target.id+':'+target.ayah,options:shuffle([option('c',target.arabic,target.id+':'+target.ayah,'ar'),...others.map((x,i)=>option('d'+i,x.arabic,x.id+':'+x.ayah,'ar'))])};
}
function makeNext(pool,target){
 const next=target.ext?extraRows(new Set([target.id])).find(x=>x.ayah===target.ayah+1):row(target.id,target.ayah+1);if(!next)return makeSurah(pool,target);
 const others=shuffle(pool.filter(x=>x.arabic!==next.arabic&&!(x.id===target.id&&x.ayah===target.ayah))).slice(0,3);
 return{type:'next_ayah',target,prompt:target.arabic,answer:next.id+':'+next.ayah,options:shuffle([option('c',next.arabic,next.id+':'+next.ayah,'ar'),...others.map((x,i)=>option('d'+i,x.arabic,x.id+':'+x.ayah,'ar'))])};
}
function makeAyahNumber(pool,target){
 const count=infoOf(target.id).count,nums=[target.ayah];for(let i=1;nums.length<Math.min(4,count);i++){const n=((target.ayah-1+i)%count)+1;if(!nums.includes(n))nums.push(n)}
 return{type:'ayah_number',target,prompt:target.arabic,answer:String(target.ayah),options:shuffle(nums.map((n,i)=>option(i?'d'+i:'c',say('ayah',n),String(n))))};
}
function makeQuestion(){
 const pool=scopeRows();if(!pool.length)return null;
 // Two or three weak ayahs are not enough for wrong answers; those then come from the other surahs too.
 const wide=pool.length<8?uniqBy([...pool,...allRows()],x=>x.id+':'+x.ayah):pool;
 let target=pick(pool),type=A.type;
 // Meanings are withheld in some languages. A meaning question then takes an ayah that has one, and a challenge asks for the
 // surah instead when there are too few: it must never stand still without a question.
 if(type==='meaning'){const m=pool.filter(x=>x.translation);if(uniqBy(m,x=>x.translation).length>=4)target=pick(m);else if(window.DEEN_QURAN_CHALLENGE?.state?.()?.active)type='surah'}
 if(type==='mixed')type=pick(['fill_blank','continuation','surah','audio','next_ayah','ayah_number',...(pool.every(x=>x.translation)?['meaning']:[])]);
 if(type==='audio'&&target.ext){const heard=pool.filter(x=>!x.ext);if(heard.length)target=pick(heard);else type='continuation'}
 if(type==='next_ayah'&&target.ayah>=infoOf(target.id).count)target=pick(pool.filter(x=>x.ayah<infoOf(x.id).count))||target;
 const q=type==='fill_blank'?makeFill(wide,target):type==='continuation'?makeContinuation(wide,target):type==='meaning'?makeMeaning(wide,target):type==='surah'?makeSurah(wide,target):type==='audio'?makeAudio(wide,target):type==='next_ayah'?makeNext(wide,target):makeAyahNumber(wide,target);
 if(!q)return null; q.sourceCount=pool.length;return q;
}
function titleFor(q){return({fill_blank:'Eksik kelimeyi bul',continuation:'Ayetin devamını seç',meaning:'Doğru meali bul',surah:'Bu ayet hangi surede?',audio:'Dinlediğin ayeti bul',next_ayah:'Bundan sonra hangi ayet gelir?',ayah_number:'Bu kaçıncı ayet?'})[q.type]||'Kur’an sorusu'}
function kickerFor(q){return({fill_blank:'BOŞLUK DOLDURMA',continuation:'DEVAMINI BUL',meaning:'AYET · MEAL',surah:'SUREYİ BUL',audio:'SESİ BUL',next_ayah:'AYET SIRASI',ayah_number:'AYET NUMARASI'})[q.type]||'KUR’AN PRATİĞİ'}
function promptHtml(q){
 if(q.type==='audio')return'<button class="deen-qarena-audio" type="button" onclick="DEEN_QURAN_QUESTION_ARENA.play()">🔊 AYETİ DİNLE</button>';
 if(q.type==='fill_blank')return'<div class="deen-qarena-ar" lang="ar">'+q.prompt.map(x=>x==='__BLANK__'?'<span class="blank">_____</span>':esc(x)).join(' ')+'</div>';
 return'<div class="deen-qarena-ar" lang="ar">'+esc(q.prompt)+'</div>';
}
function optionsHtml(q){
 return'<div class="deen-qarena-options">'+q.options.map((o,i)=>{
  const cls=A.answered?(o.value===q.answer?' good':(A.choice===o.value?' bad':'')):'';
  return'<button class="deen-qarena-option'+(o.kind==='ar'?' ar':'')+cls+'" type="button" '+(A.answered?'disabled':'')+' data-qarena-choice-index="'+i+'">'+esc(o.text)+'</button>';
 }).join('')+'</div>';
}
// Which ayah this is stays unsaid until the answer: it is the answer to three of the question types.
const SECRET=['surah','ayah_number','audio'];
function sourceLine(q){return(A.answered||!SECRET.includes(q.type)?q.target.name+' · '+say('ayah',q.target.ayah)+' · ':'')+say('pool',q.sourceCount)}
function body(){
 const q=A.q;if(!q)return'<div class="deen-quran-pending">'+(A.type==='meaning'?'Seçilen dilde doğrulanmış meal henüz hazır değil.':'Soru havuzu hazırlanamadı.')+'</div>';
 const feedback=A.answered?'<div class="deen-qarena-feedback '+(A.choice===q.answer?'good':'bad')+'">'+(A.choice===q.answer?say('good'):'Doğru cevap işaretlendi. Bir sonraki soruda tekrar dene.')+'</div>':'';
 return'<div class="deen-qarena">'+
  '<div class="deen-qarena-top"><span><b>Soru Arenası</b><small>'+esc(sourceLine(q))+'</small></span><span class="deen-qarena-score">✓ '+A.score+' · 🔥 '+A.streak+'</span></div>'+
  // A challenge has its own fixed mix, so the filters are not offered during one.
  (window.DEEN_QURAN_CHALLENGE?.state?.()?.active?'':'<div class="deen-qarena-scroll">'+SCOPES.map(x=>'<button class="deen-qarena-pill'+(A.scope===x?' on':'')+'" onclick="DEEN_QURAN_QUESTION_ARENA.setScope(\''+x+'\')">'+SCOPE_LABEL[x]+'</button>').join('')+'</div>'+
  '<div class="deen-qarena-scroll">'+TYPES.map(x=>'<button class="deen-qarena-pill'+(A.type===x?' on':'')+'" onclick="DEEN_QURAN_QUESTION_ARENA.setType(\''+x+'\')">'+LABEL[x]+'</button>').join('')+'</div>')+
  '<div class="deen-qarena-card"><div class="deen-qarena-kicker">'+kickerFor(q)+'</div><h2>'+titleFor(q)+'</h2><p>Kaynaklı Arapça metin ve kayıtlı meal verisinden otomatik oluşturuldu.</p>'+
   promptHtml(q)+optionsHtml(q)+feedback+(A.answered?'<button class="deen-qarena-next" onclick="DEEN_QURAN_QUESTION_ARENA.next()">SONRAKİ SORU →</button>':'')+
  '</div><div class="deen-qarena-build">'+(everySurah()?say('note'):'16 sure · 90 ayet · yorum/tefsir sorusu üretmez; yalnız kayıtlı metin, meal, sıra ve ses eşleşmesini kullanır.')+'</div></div>';
}
function redraw(){const x=document.querySelector('.deen-qarena');if(!x)return false;const h=document.createElement('div');h.innerHTML=body();x.replaceWith(h.firstElementChild);return true}
function resetQuestion(){DEEN_QURAN_AYAH_AUDIO?.stop?.();A.q=makeQuestion();A.answered=false;A.choice=null;return A.q}
function open(type,scope){
 if(TYPES.includes(type))A.type=type;if(SCOPES.includes(scope))A.scope=scope;resetQuestion();DEEN_QURAN_ANALYTICS?.track?.('practice_open',{mode:'question_arena',type:A.type});sheet('Kur’an Soru Arenası',body());return true
}
function choose(value){
 if(A.answered||!A.q)return false;A.choice=String(value);A.answered=true;A.total++;
 const ok=A.choice===String(A.q.answer);if(ok){A.score++;A.streak++}else{A.wrong++;A.streak=0}
 const a=qs()?.progress?.surahs?.[A.q.target.id]?.ayahs?.[A.q.target.ayah];
 if(a&&typeof DEEN_QURAN?.updateAyah==='function')DEEN_QURAN.updateAyah(A.q.target.id,A.q.target.ayah,{correctRecalls:(Number(a.correctRecalls)||0)+(ok?1:0),wrongRecalls:(Number(a.wrongRecalls)||0)+(ok?0:1),repetitions:(Number(a.repetitions)||0)+1,lastStudiedAt:new Date().toISOString()});
 if(A.q.target.ext)window.DEEN_QURAN_PATH?.recall?.(A.q.target.id,A.q.target.ayah,ok);
 else DEEN_QURAN_SRS?.record?.(A.q.target.id,A.q.target.ayah,ok?'good':'again','question_arena');
 DEEN_QURAN_ANALYTICS?.track?.(ok?'correct':'wrong',{surahId:A.q.target.id,type:A.q.type,mode:'question_arena'});
 if(A.q.type==='audio')DEEN_QURAN_AYAH_AUDIO?.stop?.();redraw();return ok
}
function next(){resetQuestion();redraw();return true}
function setType(t){if(!TYPES.includes(t))return false;A.type=t;resetQuestion();redraw();return true}
function setScope(s){if(!SCOPES.includes(s))return false;A.scope=s;resetQuestion();redraw();return true}
function play(){if(!A.q||A.q.type!=='audio')return false;return DEEN_QURAN_AYAH_AUDIO?.play?.(A.q.target.ayah,A.q.target.id)}
function injectHub(){
 const shell=document.querySelector('#leagueScreenBody .deen-quran-dashboard');if(!shell)return false;
 shell.querySelector('[data-quran-practice]')?.remove();
 if(shell.querySelector('[data-qarena-hub]'))return true;
 const overview=shell.querySelector('.deen-quran-overview');if(!overview)return false;
 const sec=document.createElement('section');sec.className='deen-qarena-hub';sec.setAttribute('data-qarena-hub','1');
 sec.innerHTML='<div class="deen-qarena-hub-head"><h2>Soru & Oyunlar</h2><span>16 sure · 90 ayet</span></div><div class="deen-qarena-hub-grid">'+
  '<button class="deen-qarena-hub-card primary" onclick="DEEN_QURAN_QUESTION_ARENA.open(\'mixed\',\'all\')"><i>◇</i><b>Soru Arenası</b><small>7 soru türü · tüm surelerden karışık</small></button>'+
  '<button class="deen-qarena-hub-card" onclick="DEEN_QURAN_QUESTION_ARENA.open(\'audio\',\'all\')"><i>🔊</i><b>Sesi Bul</b><small>Dinlediğin ayeti seç</small></button>'+
  '<button class="deen-qarena-hub-card" onclick="DEEN_QURAN_QUESTION_ARENA.open(\'meaning\',\'all\')"><i>≋</i><b>Meali Bul</b><small>Ayet ile kayıtlı meali eşleştir</small></button>'+
  '<button class="deen-qarena-hub-card" onclick="DEEN_QURAN_QUESTION_ARENA.open(\'surah\',\'all\')"><i>؟</i><b>Hangi Sure?</b><small>Ayetin ait olduğu sureyi bul</small></button>'+
  '</div>';
 overview.insertAdjacentElement('afterend',sec);return true
}
const base=DEEN_QURAN.dashboardRender||DEEN_QURAN.render;
if(typeof base==='function'&&!base.__deenQuranArenaWrapped){const w=function(){const r=base.apply(this,arguments);setTimeout(injectHub,0);return r};w.__deenQuranArenaWrapped=true;DEEN_QURAN.dashboardRender=w;DEEN_QURAN.render=w;window.leagueView=w;try{leagueView=w}catch(_){}}
document.addEventListener('click',event=>{
 const button=event.target?.closest?.('.deen-qarena-option[data-qarena-choice-index]');
 if(!button||button.disabled||!button.closest('.deen-qarena')||!A.q||A.answered)return;
 const index=Number(button.dataset.qarenaChoiceIndex);
 if(!Number.isInteger(index)||index<0||index>=A.q.options.length)return;
 // Through the public function: the challenge counts its answers there.
 window.DEEN_QURAN_QUESTION_ARENA.choose(A.q.options[index].value);
});
document.addEventListener?.('deen:navigated',()=>setTimeout(injectHub,0));
window.DEEN_QURAN_QUESTION_ARENA={say,caps,nameOf,open,choose,next,setType,setScope,play,injectHub,state:()=>JSON.parse(JSON.stringify(A)),weakRows:()=>weakRows().map(x=>({id:x.id,ayah:x.ayah,risk:x.risk})),audit:()=>({build:BUILD,surahs:IDS.length,rows:allRows().length,learned:learnedRows().length,weak:weakRows().length,types:TYPES.length-1,scopes:[...SCOPES],audioReady:!!DEEN_QURAN_AYAH_AUDIO?.play})};
setTimeout(injectHub,0);document.documentElement.dataset.deenQuranQuestionArena='v10963';
})();

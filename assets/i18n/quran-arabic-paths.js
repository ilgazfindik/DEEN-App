/* DEEN Qur'an learning paths · phase 1.
   Existing surah lessons remain authoritative. Arabic starter is free and
   intentionally has no synthesized Quran recitation or unverified audio. */
(()=>{
 'use strict';
 if(window.DEEN_QURAN_PATHS)return;
 const STORE='deen_arabic_foundations_intro_v1';
 const CURRICULUM=window.DEEN_ARABIC_LETTERS;
 if(!CURRICULUM||CURRICULUM.count!==28||CURRICULUM.lessonCount!==7)throw Error('DEEN_ARABIC_LETTERS_MISSING');
 const LETTERS=CURRICULUM.all;
 const LESSONS=CURRICULUM.lessons;
 const PHONICS=window.DEEN_ARABIC_HARAKAT;
 if(!PHONICS||PHONICS.lessonCount!==3)throw Error('DEEN_ARABIC_HARAKAT_MISSING');
 const PHONIC_LESSONS=PHONICS.lessons;
 const READING=window.DEEN_ARABIC_READING;
 if(!READING||READING.lessonCount!==3)throw Error('DEEN_ARABIC_READING_MISSING');
 const READING_LESSONS=READING.lessons;
 const WORDS=window.DEEN_ARABIC_WORDS;
 if(!WORDS||WORDS.lessonCount!==3||WORDS.startIndex!==13)throw Error('DEEN_ARABIC_WORDS_MISSING');
 const WORD_LESSONS=WORDS.lessons;
 const LISTENING=window.DEEN_ARABIC_LISTENING;
 if(!LISTENING||LISTENING.startIndex!==16||LISTENING.lessonCount!==2)throw Error('DEEN_ARABIC_LISTENING_MISSING');
 const LISTENING_LESSONS=LISTENING.lessons;
 const MEANING=window.DEEN_ARABIC_MEANING;
 if(!MEANING||MEANING.startIndex!==18||MEANING.lessonCount!==3)throw Error('DEEN_ARABIC_MEANING_MISSING');
 const MEANING_LESSONS=MEANING.lessons;
 const PHRASES=window.DEEN_ARABIC_PHRASES;
 if(!PHRASES||PHRASES.startIndex!==21||PHRASES.lessonCount!==3)throw Error('DEEN_ARABIC_PHRASES_MISSING');
 const PHRASE_LESSONS=PHRASES.lessons;
 const PATTERNS=window.DEEN_ARABIC_PATTERNS;
 if(!PATTERNS||PATTERNS.startIndex!==24||PATTERNS.lessonCount!==3)throw Error('DEEN_ARABIC_PATTERNS_MISSING');
 const PATTERN_LESSONS=PATTERNS.lessons;
 const REMEDY=window.DEEN_ARABIC_REMEDIATION;
 if(!REMEDY||REMEDY.version!==1)throw Error('DEEN_ARABIC_REMEDIATION_MISSING');
 const REMEDY_STORE='deen_arabic_remediation_v1';
 const CHECKPOINT=window.DEEN_ARABIC_CHECKPOINT;
 if(!CHECKPOINT||CHECKPOINT.version!==1)throw Error('DEEN_ARABIC_CHECKPOINT_MISSING');
 const CHECKPOINT_STORE='deen_arabic_checkpoint_v1';
 const FOUNDATION=window.DEEN_ARABIC_FOUNDATION_REVIEW;
 if(!FOUNDATION||FOUNDATION.version!==1)throw Error('DEEN_ARABIC_FOUNDATION_REVIEW_MISSING');
 const FOUNDATION_REVIEW_STORE='deen_arabic_foundation_review_v1';
 const ADAPTIVE=window.DEEN_ARABIC_ADAPTIVE;
 if(!ADAPTIVE||ADAPTIVE.version!==1)throw Error('DEEN_ARABIC_ADAPTIVE_MISSING');
 const ADAPTIVE_STORE='deen_arabic_adaptive_v1';
 const GOALS=window.DEEN_ARABIC_WEEKLY_GOALS;
 if(!GOALS||GOALS.version!==1)throw Error('DEEN_WEEKLY_GOALS_MISSING');
 const WEEKLY_BADGE_STORE='deen_arabic_weekly_badges_v1';
 const WEEKLY=window.DEEN_ARABIC_WEEKLY;
 if(!WEEKLY||WEEKLY.version!==1)throw Error('DEEN_ARABIC_WEEKLY_MISSING');
 const WEEKLY_STORE='deen_arabic_weekly_activity_v1';
 const DAILY=window.DEEN_ARABIC_DAILY;
 if(!DAILY||DAILY.version!==1)throw Error('DEEN_ARABIC_DAILY_MISSING');
 const DAILY_ACTIVITY_STORE='deen_arabic_daily_activity_v1';
 const DAILY_SETTINGS_STORE='deen_arabic_daily_settings_v1';
 const MASTERY=window.DEEN_ARABIC_MASTERY;
 if(!MASTERY||MASTERY.version!==1)throw Error('DEEN_ARABIC_MASTERY_MISSING');

 // Stage21: first-ten-minute written learning milestones, strictly on-device.
 const FIRST10_KEY='deen_arabic_first10_v1',FIRST10_WINDOW=600000;
 const first10Copy={
  tr:['İlk 10 Dakikan','Bu cihazdaki ilk Arapça ziyaretinden itibaren yazılı öğrenme adımları.',
   'Arapçayı Açtın','İlk Dersi Başlattın','İlk Doğru Yazılı Cevap','İlk Dersi Bitirdin','Erken Ayrılma','Gözlem sona erdi.','Yalnız cihazında tutulur; sesli okuma ölçülmez.'],
  en:['Your First 10 Minutes','Written milestones from your first Arabic visit on this device.',
   'Opened Arabic','Started a Lesson','First Correct Written Answer','Finished a Lesson','Early Exits','Observation finished.','Stored on this device only; spoken reading is not assessed.'],
  ar:['أول عشر دقائق','خطوات التعلم الكتابي من أول زيارة للعربية على هذا الجهاز.',
   'فتحت العربية','بدأت درسًا','أول إجابة كتابية صحيحة','أكملت درسًا','خروج مبكر','انتهت الملاحظة.','على جهازك فقط؛ لا نقيس القراءة بصوت.'],
  de:['Deine ersten 10 Minuten','Schriftliche Meilensteine ab dem ersten Arabisch-Besuch auf diesem Gerät.',
   'Arabisch geöffnet','Lektion gestartet','Erste richtige schriftliche Antwort','Lektion beendet','Frühe Ausstiege','Beobachtung beendet.','Nur auf diesem Gerät; kein mündliches Lesen.'],
  fr:['Tes 10 premières minutes','Étapes écrites depuis la première visite d’arabe sur cet appareil.',
   'Arabe ouvert','Leçon commencée','Première bonne réponse écrite','Leçon terminée','Sorties anticipées','Observation terminée.','Sur cet appareil uniquement; lecture orale non évaluée.']
 };
 function first10Read(){
  let v=null;try{v=JSON.parse(localStorage.getItem(FIRST10_KEY)||'null')}catch(_){}
  const o=v&&typeof v==='object'&&!Array.isArray(v)?v:{};
  const at=Number.isSafeInteger(o.at)&&o.at>0?o.at:0;
  const moment=n=>at&&Number.isSafeInteger(n)&&n>=at&&n<=at+FIRST10_WINDOW?n:0;
  return {schema:1,at,lesson:moment(o.lesson),correct:moment(o.correct),
   finished:moment(o.finished),exits:Number.isInteger(o.exits)?Math.max(0,Math.min(20,o.exits)):0};
 }
 function first10Record(event){
  const old=first10Read(),now=Date.now(),start=old.at||now;
  if(!old.at&&event!=='enter'||now<start||now>start+FIRST10_WINDOW)return false;
  const next={...old,at:start};
  if(event==='lesson'&&!next.lesson)next.lesson=now;
  if(event==='correct'&&!next.correct)next.correct=now;
  if(event==='finished'&&!next.finished)next.finished=now;
  if(event==='exit')next.exits=Math.min(20,next.exits+1);
  if(JSON.stringify(old)===JSON.stringify(next))return false;
  try{localStorage.setItem(FIRST10_KEY,JSON.stringify(next))}catch(_){}
  return true;
 }
 function first10Panel(){
  const h=first10Read(),c=first10Copy[lang()]||first10Copy.tr;
  if(!h.at)return null;
  const box=elem('section','deen-path-first10');
  box.append(elem('h3','deen-path-shape-subtitle',c[0]),elem('p','deen-path-muted',c[1]));
  for(const [label,done] of [[c[2],h.at],[c[3],h.lesson],[c[4],h.correct],[c[5],h.finished]])
   box.append(elem('p','deen-path-progress-copy deen-path-first10-step',(done?'✓ ':'○ ')+label));
  if(h.exits)box.append(elem('p','deen-path-muted',c[6]+' · '+h.exits));
  if(Date.now()>=h.at+FIRST10_WINDOW)box.append(elem('p','deen-path-muted',c[7]));
  box.append(elem('p','deen-path-muted',c[8]));
  return box;
 }
 const V2=window.DEEN_ARABIC_QUESTIONS_V2||null;
 const ASSESSMENT=V2?.stats?.().questions===600?V2.assessment:null;
 const ASSESSMENT_STORE='deen_arabic_v2_assessment_v1';
 const assessmentRead=()=>{try{return ASSESSMENT?.read(JSON.parse(localStorage.getItem(ASSESSMENT_STORE)||'null'))}
  catch(_){return ASSESSMENT?.read(null)}};
 const assessmentSummary=()=>ASSESSMENT?.summary(assessmentRead());
 const assessmentCopy={
  tr:['Arapça Öğrenme Ölçümü','Ders öncesi ve sonrası 8 yazılı soru ile harf, hareke, kelime ve ifade becerilerini karşılaştır. Ses, XP ve can kullanılmaz.','Ön Teste Başla','Son Teste Başla','Ön test','Son test','Son test için ön testten sonra bir yazılı dersi bitir veya ertesi gün gel.','Puan farkı','Arapça Derslerine Dön','Sonuçlar yalnız cihazında saklanır; bu bir kıraat veya uzman onayı değildir.','Harfler','Harekeler','Kelimeler','İfadeler'],
  en:['Arabic Learning Check','Compare letters, vowels, words and expressions with 8 written questions before and after study. No audio, XP or hearts.','Start Pre-Test','Start Post-Test','Pre-test','Post-test','Complete a written lesson after the pre-test or return tomorrow.','Score change','Back to Arabic Lessons','Saved only on your device. Not recitation or expert certification.','Letters','Vowels','Words','Expressions'],
  ar:['قياس تعلّم العربية','قارن الحروف والحركات والكلمات والتعابير بثمانية أسئلة كتابية قبل الدراسة وبعدها. بلا صوت أو نقاط أو قلوب.','ابدأ الاختبار القبلي','ابدأ الاختبار البعدي','الاختبار القبلي','الاختبار البعدي','أكمل درسًا كتابيًا بعد الاختبار القبلي أو عُد غدًا.','تغيّر النتيجة','العودة إلى دروس العربية','تُحفظ النتائج على جهازك فقط. ليست شهادة تلاوة أو مراجعة خبير.','الحروف','الحركات','الكلمات','التعابير'],
  de:['Arabisch-Lernmessung','Vergleiche Buchstaben, Vokale, Wörter und Ausdrücke mit acht schriftlichen Fragen. Ohne Audio, XP oder Herzen.','Vortest starten','Nachtest starten','Vortest','Nachtest','Schließe danach eine schriftliche Lektion ab oder komm morgen zurück.','Punktedifferenz','Zurück zu Arabisch','Nur auf deinem Gerät gespeichert. Kein Rezitations- oder Expertenzertifikat.','Buchstaben','Vokale','Wörter','Ausdrücke'],
  fr:['Mesurer son apprentissage de l’arabe','Compare lettres, voyelles, mots et expressions avec huit questions écrites avant et après. Sans audio, XP ni cœurs.','Commencer le pré-test','Commencer le post-test','Pré-test','Post-test','Termine une leçon écrite après le pré-test ou reviens demain.','Écart de points','Retour aux leçons','Résultats conservés sur cet appareil. Ni certification de récitation ni validation experte.','Lettres','Voyelles','Mots','Expressions']
 };
 const assessmentText=()=>assessmentCopy[lang()]||assessmentCopy.tr;
 const V2_RECENT_STORE='deen_arabic_v2_recent_v1';
 const V2_PRACTICE_STORE='deen_arabic_v2_spaced_v1';
 const v2PracticeRead=()=>{try{return V2?.cleanPractice(JSON.parse(localStorage.getItem(V2_PRACTICE_STORE)||'null'))}
  catch(_){return V2?.cleanPractice(null)}};
 function v2SavePractice(){
  if(!V2||!state.v2Session||!state.v2Answers?.length)return;
  const next=V2.recordPractice(v2PracticeRead(),{stage:state.v2Session.stage,answers:state.v2Answers});
  try{localStorage.setItem(V2_PRACTICE_STORE,JSON.stringify(next))}catch(_){}
 }
 const v2Recent=stage=>{try{const d=JSON.parse(localStorage.getItem(V2_RECENT_STORE)||'{}');return Array.isArray(d?.[stage])?d[stage].filter(id=>typeof id==='string').slice(-12):[]}catch(_){return []}};
 function v2RecordRecent(session){try{const d=JSON.parse(localStorage.getItem(V2_RECENT_STORE)||'{}');const obj=d&&typeof d==='object'&&!Array.isArray(d)?d:{};obj[session.stage]=session.ids.slice(-12);localStorage.setItem(V2_RECENT_STORE,JSON.stringify(obj))}catch(_){}}
 const ALL_LESSONS=Object.freeze([...LESSONS,...PHONIC_LESSONS,...READING_LESSONS,...WORD_LESSONS,...LISTENING_LESSONS,...MEANING_LESSONS,...PHRASE_LESSONS,...PATTERN_LESSONS]);
 const PATTERN_STORE='deen_arabic_patterns_v1';
 const REVIEW_CARDS=Object.freeze([...PHRASES.reviewCards,...PATTERNS.reviewCards]);
 const REVIEW_IDS=Object.freeze(REVIEW_CARDS.map(x=>x.id));
 const PHRASE_STORE='deen_arabic_phrases_v1';
 const REVIEW_STORE='deen_arabic_written_review_v1';
 const MEANING_STORE='deen_arabic_meaning_v1';
 const LISTENING_STORE='deen_arabic_listening_v1';
 const WORD_STORE='deen_arabic_words_v1';
 const READING_STORE='deen_arabic_reading_v1';
 const PHONICS_STORE='deen_arabic_harakat_v1';
 const PROGRESS_STORE='deen_arabic_foundations_v2';
 const legacyStore=STORE;
 const extra={
  tr:{course:'28 Arapça harf · 7 mini ders',lesson:'Ders',openLesson:'Dersi İncele',locked:'Önceki dersi tamamla',done:'Tamamlandı',new:'Başlamaya hazır',allLetters:'28 Harf ve Yazılış Biçimleri',atlasHelp:'Başta, ortada ve sonda harflerin biçimleri değişebilir. Bazı harfler kendilerinden sonraki harfle birleşmez.',alone:'Tek',begin:'Başta',middle:'Ortada',end:'Sonda',noMiddle:'Birleşmez',noJoin:'Sonraki harfle birleşmez',goLesson:'Alıştırmaya Başla',nextLesson:'Sonraki Derse Geç',courseProgress:'Harf öğrenme ilerlemen',courseComplete:'Tüm 7 ders tamamlandı!',courseCompleteDesc:'28 harfin adlarını tanıma alıştırmalarını bitirdin. Sonraki aşamada harekeler ve telaffuz çalışacağız.',groupTitle:'Harfleri tanıma',courseInfo:'8 harfte sesli önizleme var. Sesler telaffuz kontrolü bekliyor.',shape:'Yazılış biçimleri',letters:'harf'},
  en:{course:'28 Arabic letters · 7 mini lessons',lesson:'Lesson',openLesson:'Explore lesson',locked:'Complete the previous lesson',done:'Completed',new:'Ready to start',allLetters:'28 Letters & Writing Forms',atlasHelp:'Letters can change shape at the beginning, middle and end. Some do not connect to the next letter.',alone:'Isolated',begin:'Initial',middle:'Medial',end:'Final',noMiddle:'Does not join',noJoin:'Does not connect forward',goLesson:'Start Practice',nextLesson:'Next Lesson',courseProgress:'Your letter-learning progress',courseComplete:'All 7 lessons complete!',courseCompleteDesc:'You practiced recognizing all 28 letters. Vowels and verified pronunciation will come next.',groupTitle:'Recognize letters',courseInfo:'Audio previews are available for 8 letters; pronunciation review is pending.',shape:'Writing forms',letters:'letters'},
  ar:{course:'٢٨ حرفًا عربيًا · ٧ دروس قصيرة',lesson:'الدرس',openLesson:'استعرض الدرس',locked:'أكمل الدرس السابق',done:'مكتمل',new:'جاهز للبدء',allLetters:'الحروف الـ٢٨ وأشكال كتابتها',atlasHelp:'قد يتغيّر شكل الحرف في أول الكلمة ووسطها وآخرها. بعض الحروف لا تتصل بما بعدها.',alone:'منفصل',begin:'في البداية',middle:'في الوسط',end:'في النهاية',noMiddle:'لا يتصل',noJoin:'لا يتصل بما بعده',goLesson:'ابدأ التدريب',nextLesson:'الدرس التالي',courseProgress:'تقدّمك في تعلّم الحروف',courseComplete:'أكملت الدروس السبعة!',courseCompleteDesc:'تدرّبت على تمييز الحروف الـ٢٨. ستأتي الحركات والنطق الموثّق لاحقًا.',groupTitle:'تمييز الحروف',courseInfo:'تتوفر معاينة صوتية لثمانية أحرف، والنطق قيد المراجعة.',shape:'أشكال الكتابة',letters:'حروف'},
  de:{course:'28 arabische Buchstaben · 7 Mini-Lektionen',lesson:'Lektion',openLesson:'Lektion ansehen',locked:'Vorherige Lektion abschließen',done:'Abgeschlossen',new:'Bereit',allLetters:'28 Buchstaben und Schreibformen',atlasHelp:'Buchstaben können am Anfang, in der Mitte und am Ende anders aussehen. Manche verbinden sich nicht mit dem nächsten Buchstaben.',alone:'Einzeln',begin:'Anfang',middle:'Mitte',end:'Ende',noMiddle:'Keine Verbindung',noJoin:'Verbindet nicht nach links',goLesson:'Übung starten',nextLesson:'Nächste Lektion',courseProgress:'Fortschritt beim Buchstabenlernen',courseComplete:'Alle 7 Lektionen abgeschlossen!',courseCompleteDesc:'Du hast alle 28 Buchstaben geübt. Vokalzeichen und geprüfte Aussprache folgen.',groupTitle:'Buchstaben erkennen',courseInfo:'Für 8 Buchstaben gibt es eine Audio-Vorschau; die Aussprache wird noch geprüft.',shape:'Schreibformen',letters:'Buchstaben'},
  fr:{course:'28 lettres arabes · 7 mini-leçons',lesson:'Leçon',openLesson:'Découvrir la leçon',locked:'Termine la leçon précédente',done:'Terminée',new:'Prête',allLetters:'28 lettres et leurs formes',atlasHelp:'Les lettres peuvent changer de forme au début, au milieu et à la fin du mot. Certaines ne se lient pas à la lettre suivante.',alone:'Isolée',begin:'Initiale',middle:'Médiane',end:'Finale',noMiddle:'Pas de liaison',noJoin:'Ne se lie pas à la suivante',goLesson:'Commencer l’exercice',nextLesson:'Leçon suivante',courseProgress:'Ta progression dans les lettres',courseComplete:'Les 7 leçons sont terminées !',courseCompleteDesc:'Tu as appris à reconnaître les 28 lettres. Les voyelles et la prononciation vérifiée viendront ensuite.',groupTitle:'Reconnaître les lettres',courseInfo:'Un aperçu audio existe pour 8 lettres ; la prononciation reste à vérifier.',shape:'Formes écrites',letters:'lettres'}
 };
 const i18n={
  tr:{kicker:'KUR’AN ÖĞRENME MERKEZİ',homeTitle:'Kur’an yolculuğun',homeSub:'Harfleri tanı, okumayı öğren, sureleri keşfet.',arabic:'Arapça Öğren',arabicSub:'Sıfırdan harfler, harekeler ve okumaya ilk adım.',surah:'Sure Öğren ve Ezberle',surahSub:'Mevcut sureler, ayet dinleme, ezber ve tekrar.',arabicAction:'Arapça Öğrenmeye Başla',surahAction:'Surelere Geç',back:'Öğrenme yolları',preview:'İLK DERS',introTitle:'İlk üç harfi tanıyalım',introSub:'Elif, Be ve Te harflerinin şekillerini öğren. İlk alıştırmada doğru harfe dokun.',firstLesson:'Harfleri Tanı · 1',lessonStart:'Mini Dersi Başlat',completed:'İlk mini ders tamamlandı',completedDesc:'Harika! Üç harfi tanıdın. Sonraki derslerde tüm harfleri, harekeleri ve sesleri öğreneceğiz.',redo:'Yeniden Çalış',next:'Sonraki Soru',finish:'Dersi Tamamla',question:'Hangi harf?',correct:'Doğru! Harfi tanıdın.',wrong:'Bir daha dene. Harfin şeklini karşılaştır.',progress:'Soru',free:'ÜCRETSİZ',future:'28 harf ve diğer dersler adım adım eklenecek. Şimdilik sesli kıraat veya tam bir Arapça kursu sunulmuyor.',status:'İlk ders hazır'},
  en:{kicker:'QURAN LEARNING CENTER',homeTitle:'Your Quran journey',homeSub:'Recognize letters, learn to read and explore surahs.',arabic:'Learn Arabic',arabicSub:'Begin with letters, vowels and reading skills.',surah:'Learn & Memorize Surahs',surahSub:'Your existing surahs, audio, memorization and review.',arabicAction:'Start Learning Arabic',surahAction:'Explore Surahs',back:'Learning paths',preview:'FIRST LESSON',introTitle:'Meet the first three letters',introSub:'Learn to recognize Alif, Bā and Tā. Tap the correct letter in the exercise.',firstLesson:'Letter Recognition · 1',lessonStart:'Start Mini Lesson',completed:'First mini lesson completed',completedDesc:'Well done! You recognized three letters. More letters, vowels and sounds come next.',redo:'Practice Again',next:'Next Question',finish:'Complete Lesson',question:'Which letter?',correct:'Correct! You recognized the letter.',wrong:'Try again. Compare the letter shapes.',progress:'Question',free:'FREE',future:'The full 28-letter path and more lessons will follow. Recitation audio is not available in this starter yet.',status:'First lesson ready'},
  ar:{kicker:'مركز تعلّم القرآن',homeTitle:'رحلتك مع القرآن',homeSub:'تعرّف على الحروف، وتعلّم القراءة، واستكشف السور.',arabic:'تعلّم العربية',arabicSub:'ابدأ بالحروف والحركات وأساسيات القراءة.',surah:'تعلّم السور وحفظها',surahSub:'السور الحالية والاستماع والحفظ والمراجعة.',arabicAction:'ابدأ تعلّم الحروف',surahAction:'انتقل إلى السور',back:'مسارات التعلّم',preview:'الدرس الأول',introTitle:'تعرّف على أول ثلاثة حروف',introSub:'تعرّف على أشكال الألف والباء والتاء، ثم اختر الحرف الصحيح.',firstLesson:'تمييز الحروف · ١',lessonStart:'ابدأ الدرس القصير',completed:'أكملت الدرس الأول',completedDesc:'أحسنت! تعرّفت على ثلاثة حروف. ستأتي بقية الحروف والحركات والأصوات في الدروس التالية.',redo:'أعِد التدريب',next:'السؤال التالي',finish:'أنهِ الدرس',question:'أي حرف هذا؟',correct:'صحيح! تعرّفت على الحرف.',wrong:'حاول مجددًا، وقارن بين أشكال الحروف.',progress:'سؤال',free:'مجاني',future:'ستُضاف الحروف الـ٢٨ والدروس تدريجيًا. الصوت والتلاوة غير متاحين بعد في هذه المقدمة.',status:'الدرس الأول جاهز'},
  de:{kicker:'KORAN-LERNZENTRUM',homeTitle:'Deine Koran-Reise',homeSub:'Erkenne Buchstaben, lerne lesen und entdecke Suren.',arabic:'Arabisch lernen',arabicSub:'Starte mit Buchstaben, Vokalzeichen und Lesen.',surah:'Suren lernen und auswendig lernen',surahSub:'Vorhandene Suren, Anhören, Auswendiglernen und Wiederholung.',arabicAction:'Arabisch lernen starten',surahAction:'Suren entdecken',back:'Lernwege',preview:'ERSTE LEKTION',introTitle:'Die ersten drei Buchstaben',introSub:'Erkenne Alif, Bā und Tā und tippe im Quiz auf den richtigen Buchstaben.',firstLesson:'Buchstaben erkennen · 1',lessonStart:'Mini-Lektion starten',completed:'Erste Mini-Lektion geschafft',completedDesc:'Prima! Du erkennst drei Buchstaben. Weitere Buchstaben, Vokalzeichen und Laute folgen.',redo:'Erneut üben',next:'Nächste Frage',finish:'Lektion abschließen',question:'Welcher Buchstabe?',correct:'Richtig erkannt!',wrong:'Versuche es erneut. Vergleiche die Buchstabenformen.',progress:'Frage',free:'KOSTENLOS',future:'Alle 28 Buchstaben und weitere Lektionen folgen. Audio ist in dieser Einführung noch nicht verfügbar.',status:'Erste Lektion verfügbar'},
  fr:{kicker:'CENTRE D’APPRENTISSAGE DU CORAN',homeTitle:'Ton parcours coranique',homeSub:'Reconnais les lettres, apprends à lire et découvre les sourates.',arabic:'Apprendre l’arabe',arabicSub:'Commence par les lettres, les voyelles et la lecture.',surah:'Apprendre et mémoriser les sourates',surahSub:'Sourates actuelles, écoute, mémorisation et révision.',arabicAction:'Commencer l’arabe',surahAction:'Explorer les sourates',back:'Parcours d’apprentissage',preview:'PREMIÈRE LEÇON',introTitle:'Découvre les trois premières lettres',introSub:'Apprends à reconnaître Alif, Bā et Tā, puis touche la bonne lettre.',firstLesson:'Reconnaître les lettres · 1',lessonStart:'Commencer la mini-leçon',completed:'Première mini-leçon terminée',completedDesc:'Bravo ! Tu reconnais trois lettres. Les autres lettres, voyelles et sons arrivent ensuite.',redo:'Recommencer',next:'Question suivante',finish:'Terminer la leçon',question:'Quelle lettre ?',correct:'Bonne réponse !',wrong:'Réessaie en comparant les formes.',progress:'Question',free:'GRATUIT',future:'Les 28 lettres et les autres leçons seront ajoutées progressivement. Cette introduction ne propose pas encore d’audio.',status:'Première leçon prête'}
 };
 // Curriculum messages override phase-1 placeholders after the full 28-letter release.
 for(const [code,future,finished] of [
  ['tr','Harekeler, hece birleştirme ve doğrulanmış harf sesleri sonraki aşamalarda eklenecek.','Bu dersteki harfleri tanıdın. Sıradaki harf grubuna devam edebilirsin.'],
  ['en','Vowel marks, syllables and verified letter audio will be added in later stages.','You recognized this group of letters. Continue to the next group when ready.'],
  ['ar','ستُضاف الحركات والمقاطع والأصوات الموثّقة في المراحل القادمة.','تعرّفت على حروف هذا الدرس. يمكنك الانتقال إلى المجموعة التالية.'],
  ['de','Vokalzeichen, Silben und geprüfte Buchstaben-Audios folgen später.','Du erkennst diese Buchstaben. Weiter geht es mit der nächsten Gruppe.'],
  ['fr','Les voyelles, les syllabes et les sons vérifiés seront ajoutés par la suite.','Tu reconnais les lettres de ce groupe. Tu peux passer au suivant.']
 ]){extra[code].future=future;extra[code].completedDesc=finished}
 const vowelUi={
  tr:{vowelHeading:'Harekeler ve İlk Heceler',vowelSubtitle:'Üstün, esre ve ötreyi tanı. Be ve Te ile ilk heceleri oluştur.',vowelLesson:'Hareke Dersi',vowelReady:'Harfler tamamlandı · Başlayabilirsin',vowelLocked:'Önce 28 harfin 7 dersini tamamla',vowelProgress:'Hareke ilerlemesi',markTitle:'Üstün · Esre · Ötre',syllableTitle:'Heceleri Okuyalım',vowelStart:'Hareke Alıştırmasına Başla',syllableStart:'Hece Alıştırmasına Başla',vowelHelp:'Üstün kısa e (kalın harflerde a), esre kısa i, ötre kısa ü (kalın harflerde u) işaretidir.',syllableHelp:'Öğrendiğin harekeyi ب ve ت harflerinin üzerinde bul. Yazılıştaki küçük işarete dikkat et.',audioMissing:'Sesli telaffuz henüz hazır değil; doğrulanmış harf kayıtları eklenecek.',vowelComplete:'İlk 3 hareke ve hece dersini tamamladın!',vowelFinish:'Bu hareke dersini tamamladın. Sonraki adıma geçebilirsin.',phonicsLetters:'Hareke / Hece'},
  en:{vowelHeading:'Vowels & First Syllables',vowelSubtitle:'Learn fatḥa, kasra and ḍamma, then read syllables using Bā and Tā.',vowelLesson:'Vowel Lesson',vowelReady:'Letters completed · Ready to learn',vowelLocked:'Complete all 7 letter lessons first',vowelProgress:'Vowel progress',markTitle:'Fatḥa · Kasra · Ḍamma',syllableTitle:'Read the Syllables',vowelStart:'Start Vowel Practice',syllableStart:'Start Syllable Practice',vowelHelp:'Fatḥa marks a short a, kasra a short i, and ḍamma a short u.',syllableHelp:'Find the vowel mark attached to ب or ت. Pay attention to the small sign.',audioMissing:'Verified pronunciation audio has not been added yet.',vowelComplete:'You completed the first 3 vowel and syllable lessons!',vowelFinish:'Vowel exercise completed. Continue to the next step.',phonicsLetters:'Vowels / Syllables'},
  ar:{vowelHeading:'الحركات والمقاطع الأولى',vowelSubtitle:'تعرّف على الفتحة والكسرة والضمة، ثم اقرأ المقاطع بالباء والتاء.',vowelLesson:'درس الحركات',vowelReady:'أكملت الحروف · جاهز للتعلّم',vowelLocked:'أكمل دروس الحروف السبعة أولًا',vowelProgress:'تقدّم الحركات',markTitle:'الفتحة · الكسرة · الضمة',syllableTitle:'اقرأ المقاطع',vowelStart:'ابدأ تدريب الحركات',syllableStart:'ابدأ تدريب المقاطع',vowelHelp:'الفتحة لحركة a القصيرة، والكسرة لحركة i، والضمة لحركة u.',syllableHelp:'حدّد الحركة على الحرفين ب وت. انتبه للعلامة الصغيرة.',audioMissing:'لم تُضَف بعدُ تسجيلات النطق الموثوقة.',vowelComplete:'أكملت دروس الحركات والمقاطع الثلاثة!',vowelFinish:'أكملت تدريب الحركات. تابع الدرس التالي.',phonicsLetters:'الحركات والمقاطع'},
  de:{vowelHeading:'Vokalzeichen & erste Silben',vowelSubtitle:'Lerne Fatha, Kasra und Damma. Lies dann Silben mit Bā und Tā.',vowelLesson:'Vokal-Lektion',vowelReady:'Buchstaben fertig · Bereit',vowelLocked:'Zuerst alle 7 Buchstabenlektionen abschließen',vowelProgress:'Fortschritt Vokalzeichen',markTitle:'Fatha · Kasra · Damma',syllableTitle:'Silben lesen',vowelStart:'Vokalzeichen üben',syllableStart:'Silben üben',vowelHelp:'Fatha steht für kurzes a, Kasra für i und Damma für u.',syllableHelp:'Finde das richtige Vokalzeichen auf ب oder ت.',audioMissing:'Geprüfte Ausspracheaufnahmen sind noch nicht verfügbar.',vowelComplete:'Alle 3 Vokal- und Silbenlektionen geschafft!',vowelFinish:'Vokalübung abgeschlossen. Weiter geht’s.',phonicsLetters:'Vokale / Silben'},
  fr:{vowelHeading:'Voyelles & premières syllabes',vowelSubtitle:'Découvre fatḥa, kasra et ḍamma, puis lis des syllabes avec Bā et Tā.',vowelLesson:'Leçon de voyelles',vowelReady:'Lettres terminées · Prêt à apprendre',vowelLocked:'Termine d’abord les 7 leçons de lettres',vowelProgress:'Progression des voyelles',markTitle:'Fatḥa · Kasra · Ḍamma',syllableTitle:'Lire les syllabes',vowelStart:'Pratiquer les voyelles',syllableStart:'Pratiquer les syllabes',vowelHelp:'Fatḥa indique un a bref, kasra un i bref et ḍamma un u bref.',syllableHelp:'Reconnais la voyelle sur ب ou ت. Observe le petit signe.',audioMissing:'Les enregistrements de prononciation vérifiés ne sont pas encore disponibles.',vowelComplete:'Les 3 leçons de voyelles et syllabes sont terminées !',vowelFinish:'Exercice terminé. Passe à l’étape suivante.',phonicsLetters:'Voyelles / Syllabes'}
 };
 const readingUi={
  tr:{readHeading:'Cezim, Şedde ve Med',readSub:'Üç yeni dersle duraklayan sesi, çift ünsüzü ve uzun ünlüyü ayırt et.',readLesson:'Okuma Dersi',readProgress:'Okuma işaretleri ilerlemen',readLocked:'Önce 3 hareke ve hece dersini bitir',readReady:'Başlamaya hazır',readDone:'3 okuma dersi tamamlandı!',readIntro:'Bu mini dersler işaretleri tanıtır. Doğru telaffuz ve tecvid için doğrulanmış sesli eğitim daha sonra eklenecek.',sukunTitle:'Cezim (Sükûn)',sukunDetail:'Cezim (ْ) harfte kısa ünlü olmadığını gösterir; burada harf adını ve işareti tanıyoruz.',shaddaTitle:'Şedde',shaddaDetail:'Şedde (ّ) ünsüzün çift olduğunu gösterir. Üstün, esre ve ötre ile birleşebilir.',maddTitle:'Med: Uzatma',maddDetail:'Başlangıç örnekleri: بَا = bâ, بِي = bî, بُو = bû. Uzatmanın kuralları daha sonra öğretilecek.',readCTA:'Okuma Alıştırmasına Başla',readFinish:'İşareti ve yazılışını tanıdın. Daha kapsamlı okuma ve doğrulanmış ses eğitimi sonraki aşamada.',readAllDone:'Üç yeni okuma dersini tamamladın!'},
  en:{readHeading:'Sukūn, Shadda & Madd',readSub:'Three new lessons: no short vowel, doubled consonant and long vowel.',readLesson:'Reading Lesson',readProgress:'Reading mark progress',readLocked:'Complete 3 vowel lessons first',readReady:'Ready to learn',readDone:'3 reading lessons completed!',readIntro:'These mini lessons introduce written signs. Verified pronunciation and fuller tajwid follow later.',sukunTitle:'Sukūn',sukunDetail:'Sukūn (ْ) indicates no short vowel on the consonant. Practice identifying the sign and letter.',shaddaTitle:'Shadda',shaddaDetail:'Shadda (ّ) marks a doubled consonant and may combine with short vowels.',maddTitle:'Madd: Lengthening',maddDetail:'Starter examples: بَا = bā, بِي = bī, بُو = bū. Full lengthening rules come later.',readCTA:'Start Reading Practice',readFinish:'You recognized the written pattern. Verified pronunciation and more reading rules will follow.',readAllDone:'All three reading lessons completed!'},
  ar:{readHeading:'السكون والشدة والمد',readSub:'ثلاثة دروس جديدة: السكون، والحرف المشدد، والحركات الطويلة.',readLesson:'درس القراءة',readProgress:'تقدّم علامات القراءة',readLocked:'أكمل دروس الحركات الثلاثة أولًا',readReady:'جاهز للتعلّم',readDone:'أكملت دروس القراءة الثلاثة!',readIntro:'هذه مقدمة للعلامات المكتوبة، وليست تعليمًا كاملًا للتجويد. سيُضاف النطق الموثوق لاحقًا.',sukunTitle:'السكون',sukunDetail:'يدل السكون (ْ) على غياب الحركة القصيرة عن الحرف. تدرّب على تمييز العلامة.',shaddaTitle:'الشدة',shaddaDetail:'تدل الشدة (ّ) على تضعيف الحرف، وقد تقترن بالفتحة أو الكسرة أو الضمة.',maddTitle:'المد',maddDetail:'أمثلة أولية: بَا، بِي، بُو. ستأتي قواعد المد التفصيلية لاحقًا.',readCTA:'ابدأ تدريب القراءة',readFinish:'تعرّفت على العلامة المكتوبة. ستُضاف تدريبات صوتية موثوقة لاحقًا.',readAllDone:'أكملت دروس القراءة الثلاثة!'},
  de:{readHeading:'Sukūn, Schadda & Madd',readSub:'Drei neue Lektionen: kein kurzer Vokal, Doppelkonsonant, langer Vokal.',readLesson:'Leselektion',readProgress:'Fortschritt der Lesezeichen',readLocked:'Erst die 3 Vokallektionen abschließen',readReady:'Bereit',readDone:'3 Leselektionen abgeschlossen!',readIntro:'Diese Übungen zeigen Schriftzeichen. Geprüfte Aussprache und ausführlicher Tadschwīd folgen.',sukunTitle:'Sukūn',sukunDetail:'Sukūn (ْ) zeigt an, dass kein kurzer Vokal folgt. Erkenne das Zeichen.',shaddaTitle:'Schadda',shaddaDetail:'Schadda (ّ) verdoppelt einen Konsonanten und kann mit Vokalzeichen kombiniert werden.',maddTitle:'Madd: Längung',maddDetail:'Erste Beispiele: بَا = bā, بِي = bī, بُو = bū. Weitere Regeln folgen.',readCTA:'Leseübung starten',readFinish:'Du hast das Schriftbild erkannt. Geprüfte Aussprache folgt.',readAllDone:'Alle drei Leselektionen abgeschlossen!'},
  fr:{readHeading:'Sukūn, Shadda et Madd',readSub:'Trois leçons : absence de voyelle brève, consonne doublée et voyelle longue.',readLesson:'Leçon de lecture',readProgress:'Progression des signes de lecture',readLocked:'Termine d’abord les 3 leçons de voyelles',readReady:'Prêt à commencer',readDone:'3 leçons de lecture terminées !',readIntro:'Ces exercices présentent les signes écrits. Prononciation vérifiée et règles de tajwid suivront.',sukunTitle:'Sukūn',sukunDetail:'Le sukūn (ْ) indique l’absence de voyelle brève sur une consonne.',shaddaTitle:'Shadda',shaddaDetail:'La shadda (ّ) double une consonne et peut accompagner les voyelles brèves.',maddTitle:'Madd : allongement',maddDetail:'Premiers exemples : بَا = bā, بِي = bī, بُو = bū. Les autres règles suivront.',readCTA:'Commencer la lecture',readFinish:'Tu as reconnu le signe écrit. La prononciation vérifiée viendra plus tard.',readAllDone:'Tu as terminé les trois leçons de lecture !'}
 };
 const wordUi={
 tr:{wordHeading:'Heceden Kur’an Kelimesine',wordSub:'Heceleri birleştir, kelime kur ve ayetteki kelimeyi tanı.',wordLesson:'Kelime Dersi',wordProgress:'Kelime okuma ilerlemen',wordLocked:'Önce cezim, şedde ve med derslerini tamamla',wordIntro:'Yazılı biçimleri çalışıyoruz. Latin okunuşları ipucudur; sesli kıraat ve tecvid yerine geçmez.',wordSyllablesTitle:'Heceleri Birleştir',wordWordsTitle:'Kelime Oluştur',wordQuranTitle:'Kur’an Kelimesini Bul',wordSyllablesDetail:'Harekeli parçaları doğru sırayla birleştir.',wordWordsDetail:'Cezimli harflerle harekeleri kullanarak kelime kur.',wordQuranDetail:'Ayet parçasındaki kelimenin yazılışını seçeneklerde bul.',wordCTA:'Kelime Alıştırmasına Başla',wordBuildGuide:'Okuma ipucuna göre parçaları sırayla seç.',wordFindGuide:'Ayet parçasındaki kelimeyi seçeneklerden bul.',wordWord:'Kelime',wordPartReset:'Parçaları sıfırla',wordPartial:'Parçalara sırayla dokun',wordReference:'Ayet referansı',wordWrong:'Sıra doğru değil. Parçaları sıfırlayıp yeniden dene.',wordFinish:'Yazılı kelimeleri birleştirdin ve ayet içinde tanıdın. Doğrulanmış ses eğitimi ayrıca eklenecek.',wordAllDone:'Üç kelime dersi tamamlandı!'},
 en:{wordHeading:'From Syllables to Quran Words',wordSub:'Join pieces, build words and identify them in Quran excerpts.',wordLesson:'Word Lesson',wordProgress:'Word reading progress',wordLocked:'Finish sukūn, shadda and madd lessons first',wordIntro:'Written practice only: romanization is a hint, not verified recitation or tajwid.',wordSyllablesTitle:'Join Syllables',wordWordsTitle:'Build a Word',wordQuranTitle:'Find a Quran Word',wordSyllablesDetail:'Arrange vocalized pieces to form a word.',wordWordsDetail:'Build words with short vowels and sukūn.',wordQuranDetail:'Find the written word in the excerpt.',wordCTA:'Start Word Practice',wordBuildGuide:'Use the reading hint and select pieces in order.',wordFindGuide:'Find this word in the Quran excerpt.',wordWord:'Word',wordPartReset:'Reset pieces',wordPartial:'Tap pieces in order',wordReference:'Verse reference',wordWrong:'The order is wrong. Reset and try again.',wordFinish:'You assembled written words and spotted them in verses. Verified audio will come separately.',wordAllDone:'Three word lessons completed!'},
 ar:{wordHeading:'من المقاطع إلى كلمات القرآن',wordSub:'ركّب المقاطع وتعرّف على الكلمات في الآيات.',wordLesson:'درس الكلمات',wordProgress:'تقدّم قراءة الكلمات',wordLocked:'أكمل أولًا دروس السكون والشدة والمد',wordIntro:'تمارين كتابية: الكتابة اللاتينية مجرد وسيلة مساعدة وليست تلاوة أو تجويدًا معتمدًا.',wordSyllablesTitle:'ركّب المقاطع',wordWordsTitle:'كوّن كلمة',wordQuranTitle:'تعرّف على كلمة قرآنية',wordSyllablesDetail:'رتّب المقاطع المكتوبة لتكوين كلمة.',wordWordsDetail:'كوّن كلمة بالحروف والحركات والسكون.',wordQuranDetail:'اختر الكلمة المكتوبة في الآية.',wordCTA:'ابدأ تدريب الكلمات',wordBuildGuide:'اختر الأجزاء بالترتيب بحسب المساعدة اللاتينية.',wordFindGuide:'ابحث عن هذه الكلمة في نص الآية.',wordWord:'الكلمة',wordPartReset:'إعادة القطع',wordPartial:'اضغط على القطع بالترتيب',wordReference:'موضع الآية',wordWrong:'الترتيب غير صحيح. أعد القطع وحاول مجددًا.',wordFinish:'ركّبت كلمات مكتوبة وتعرّفت عليها في الآيات. ستُضاف التلاوة الموثوقة لاحقًا.',wordAllDone:'أكملت دروس الكلمات الثلاثة!'},
 de:{wordHeading:'Von Silben zu Koranwörtern',wordSub:'Teile verbinden und Wörter in Koranversen erkennen.',wordLesson:'Wortlektion',wordProgress:'Fortschritt Wortlesen',wordLocked:'Erst Sukūn, Schadda und Madd abschließen',wordIntro:'Nur Schriftübungen: Umschrift ersetzt weder geprüfte Rezitation noch Tadschwīd.',wordSyllablesTitle:'Silben verbinden',wordWordsTitle:'Wort bilden',wordQuranTitle:'Koranwort finden',wordSyllablesDetail:'Ordne die Silben in der richtigen Reihenfolge.',wordWordsDetail:'Verbinde Buchstaben, Vokale und Sukūn.',wordQuranDetail:'Finde das Wort im Versauszug.',wordCTA:'Wortübung starten',wordBuildGuide:'Wähle die Teile mithilfe der Umschrift in der richtigen Reihenfolge.',wordFindGuide:'Finde dieses Wort im Korantext.',wordWord:'Wort',wordPartReset:'Teile zurücksetzen',wordPartial:'Teile nacheinander antippen',wordReference:'Versreferenz',wordWrong:'Falsche Reihenfolge. Bitte erneut versuchen.',wordFinish:'Du hast Wörter aufgebaut und erkannt. Geprüfte Rezitation folgt separat.',wordAllDone:'Alle drei Wortlektionen geschafft!'},
 fr:{wordHeading:'Des syllabes aux mots coraniques',wordSub:'Assemble les morceaux et repère des mots dans les versets.',wordLesson:'Leçon de mots',wordProgress:'Progression de lecture',wordLocked:'Termine d’abord sukūn, shadda et madd',wordIntro:'Écriture seulement : la translittération ne remplace ni récitation vérifiée ni tajwid.',wordSyllablesTitle:'Assembler des syllabes',wordWordsTitle:'Former un mot',wordQuranTitle:'Trouver un mot du Coran',wordSyllablesDetail:'Place les morceaux dans le bon ordre.',wordWordsDetail:'Associe consonnes, voyelles et sukūn.',wordQuranDetail:'Repère le mot dans l’extrait coranique.',wordCTA:'Commencer les exercices',wordBuildGuide:'Choisis les morceaux selon la translittération.',wordFindGuide:'Repère ce mot dans le verset.',wordWord:'Mot',wordPartReset:'Recommencer',wordPartial:'Touche les morceaux dans l’ordre',wordReference:'Référence du verset',wordWrong:'Ordre incorrect. Recommence.',wordFinish:'Tu as assemblé et reconnu des mots écrits. La prononciation vérifiée suivra.',wordAllDone:'Les trois leçons sont terminées !'}
 };
 const listeningUi={
  tr:{listenHeading:'Dinleyerek Arapça Öğren',listenSub:'Sesleri ayırt et, duyduğun kelimeyi seç.',listenLesson:'Dinleme Dersi',listenSyllableTitle:'Harekeyi Dinle ve Bul',listenWordTitle:'Duyduğun Kelimeyi Bul',listenSyllableDetail:'Üç farklı harekeli heceyi kulakla ayırt et.',listenWordDetail:'Kur’an kelimelerini seslerinden tanı.',listenReady:'Dinleme alıştırması hazır',listenPending:'Onaylı telaffuz kaydı bekleniyor',listenLocked:'Önceki dersleri tamamla',listenVerified:'Onaylı ses',listenProgress:'Dinleme ilerlemesi',listenPlay:'Sesi Dinle',listenReplay:'Yeniden Dinle',listenWorking:'Ses açılıyor…',listenWait:'Dinlemek için onaylı ses bulunmuyor. Bu dersi tamamlamak için ses gereklidir.',listenError:'Ses doğrulanamadı veya oynatılamadı; ilerleme kaydedilmedi.',listenChoose:'Duyduğun Arapça yazılışı seç',listenComplete:'Dinleme dersini tamamladın!',listenFinish:'Tüm yanıtlar onaylı ses oynatıldıktan sonra değerlendirildi.'},
  en:{listenHeading:'Learn Arabic by Listening',listenSub:'Recognize heard syllables and words.',listenLesson:'Listening Lesson',listenSyllableTitle:'Listen for the Vowel',listenWordTitle:'Find the Heard Word',listenSyllableDetail:'Distinguish three vocalized Arabic syllables.',listenWordDetail:'Recognize Quran words by their sound.',listenReady:'Listening practice ready',listenPending:'Awaiting approved recordings',listenLocked:'Complete previous lessons first',listenVerified:'Approved audio',listenProgress:'Listening progress',listenPlay:'Play Audio',listenReplay:'Play Again',listenWorking:'Loading audio…',listenWait:'No approved recording is available. Audio is required to complete this lesson.',listenError:'Audio could not be verified or played; progress was not saved.',listenChoose:'Select the Arabic writing you hear',listenComplete:'Listening lesson complete!',listenFinish:'Answers were checked only after approved audio playback.'},
  ar:{listenHeading:'تعلّم العربية بالاستماع',listenSub:'ميّز الحركات والكلمات المسموعة.',listenLesson:'درس الاستماع',listenSyllableTitle:'استمع إلى الحركة',listenWordTitle:'اختر الكلمة المسموعة',listenSyllableDetail:'ميّز ثلاثة مقاطع صوتية.',listenWordDetail:'تعرّف على الكلمات القرآنية بالصوت.',listenReady:'الاستماع متاح',listenPending:'بانتظار تسجيلات معتمدة',listenLocked:'أكمل الدروس السابقة أولًا',listenVerified:'صوت معتمد',listenProgress:'تقدّم الاستماع',listenPlay:'استمع',listenReplay:'استمع مجددًا',listenWorking:'جارٍ تحميل الصوت…',listenWait:'لا يوجد تسجيل معتمد بعد، والصوت مطلوب لإكمال الدرس.',listenError:'تعذّر التحقق من الصوت أو تشغيله؛ لم يُحفظ التقدم.',listenChoose:'اختر الكتابة العربية التي تسمعها',listenComplete:'أكملت درس الاستماع!',listenFinish:'قُيّمت الإجابات بعد الاستماع إلى تسجيل معتمد فقط.'},
  de:{listenHeading:'Arabisch durch Zuhören',listenSub:'Laute und Wörter erkennen.',listenLesson:'Hörlektion',listenSyllableTitle:'Vokal hören und finden',listenWordTitle:'Gehörtes Wort finden',listenSyllableDetail:'Drei vokalisierte Silben unterscheiden.',listenWordDetail:'Koranwörter am Klang erkennen.',listenReady:'Hörübung bereit',listenPending:'Geprüfte Tonaufnahmen fehlen',listenLocked:'Vorherige Lektionen abschließen',listenVerified:'Geprüfter Ton',listenProgress:'Hörfortschritt',listenPlay:'Ton abspielen',listenReplay:'Erneut abspielen',listenWorking:'Ton wird geladen…',listenWait:'Noch keine geprüfte Aufnahme. Für diese Lektion wird Audio benötigt.',listenError:'Audio nicht überprüfbar oder abspielbar; kein Fortschritt gespeichert.',listenChoose:'Wähle die gehörte arabische Schrift',listenComplete:'Hörlektion abgeschlossen!',listenFinish:'Antworten wurden nur nach geprüfter Wiedergabe bewertet.'},
  fr:{listenHeading:'Apprendre l’arabe en écoutant',listenSub:'Reconnais les syllabes et les mots entendus.',listenLesson:'Leçon d’écoute',listenSyllableTitle:'Écouter la voyelle',listenWordTitle:'Trouver le mot entendu',listenSyllableDetail:'Distingue trois syllabes vocalisées.',listenWordDetail:'Reconnais les mots coraniques au son.',listenReady:'Exercice d’écoute prêt',listenPending:'Enregistrements approuvés manquants',listenLocked:'Termine les leçons précédentes',listenVerified:'Audio approuvé',listenProgress:'Progression d’écoute',listenPlay:'Écouter',listenReplay:'Réécouter',listenWorking:'Chargement du son…',listenWait:'Aucun enregistrement approuvé. Le son est nécessaire pour terminer.',listenError:'Audio non vérifié ou impossible à lire ; progression non enregistrée.',listenChoose:'Choisis l’écriture arabe entendue',listenComplete:'Leçon d’écoute terminée !',listenFinish:'Réponses validées uniquement après écoute d’un enregistrement approuvé.'}
 };
 const meaningUi={
  tr:{meaningHeading:'Kur’an Kelimelerini Anla',meaningSub:'Kelimenin anlamını bul, dil bilgisindeki görevini tanı ve ayet sırasını kur.',meaningLesson:'Anlam Dersi',meaningProgress:'Anlama ilerlemen',meaningPrereq:'Önce 16 okuma dersini tamamla',meaningReady:'Başlamaya hazır',meaningGlossTitle:'Kelimenin Anlamı',meaningRoleTitle:'Cümledeki Görevi',meaningOrderTitle:'Ayetin Kelime Sırası',meaningGlossDetail:'İhlâs suresindeki dört temel kelimeyi anlamıyla eşleştir.',meaningRoleDetail:'Emir fiili, zamir, özel isim ve birliği anlatan ismi tanı.',meaningOrderDetail:'Ayetin kelimelerini doğru sıraya koy. Bu, tam bir Arapça dil bilgisi dersi değildir.',meaningIntro:'Kelimelerin kısa anlamları öğrenme ipucudur; meal veya tefsirin yerini tutmaz.',meaningCTA:'Anlam Çalışmasına Başla',meaningGlossPrompt:'Bu anlama gelen Arapça kelime hangisi?',meaningRolePrompt:'Ayet içindeki bu görevi hangi kelime üstlenir?',meaningOrderPrompt:'Bu ayetin kelimelerini doğru sıraya diz.',meaningCheckReset:'Sıfırla ve Yeniden Dene',meaningWrongOrder:'Kelime sırası farklı. Sıfırla ve yeniden dene.',meaningVerse:'Ayet',meaningOrderHint:'Türkçe anlam ipucu',meaningFinish:'Kelimelerin temel anlamlarını ve ayet içindeki sıralarını çalıştın.',meaningDone:'Üç anlam dersi tamamlandı!'},
  en:{meaningHeading:'Understand Quran Words',meaningSub:'Learn a word’s meaning, identify its grammatical role and reconstruct verse order.',meaningLesson:'Meaning Lesson',meaningProgress:'Comprehension progress',meaningPrereq:'Complete the 16 reading lessons first',meaningReady:'Ready to start',meaningGlossTitle:'Word Meaning',meaningRoleTitle:'Role in a Phrase',meaningOrderTitle:'Order the Verse Words',meaningGlossDetail:'Match four words from Al-Ikhlas with their meanings.',meaningRoleDetail:'Find the imperative, pronoun, proper noun and word expressing oneness.',meaningOrderDetail:'Put Quran words in order. This is not a full Arabic grammar course.',meaningIntro:'Short glosses are study aids, not full translations or tafsir.',meaningCTA:'Start Meaning Practice',meaningGlossPrompt:'Which Arabic word has this meaning?',meaningRolePrompt:'Which word has this role in the verse?',meaningOrderPrompt:'Arrange the words in their Quran verse order.',meaningCheckReset:'Reset and Try Again',meaningWrongOrder:'The word order is different. Reset and try again.',meaningVerse:'Verse',meaningOrderHint:'Translation hint',meaningFinish:'You practiced word meanings and their order in selected verses.',meaningDone:'All three meaning lessons completed!'},
  ar:{meaningHeading:'افهم كلمات القرآن',meaningSub:'تعلّم المعاني الموجزة والوظائف النحوية وترتيب كلمات الآية.',meaningLesson:'درس المعاني',meaningProgress:'تقدّم الفهم',meaningPrereq:'أكمل دروس القراءة الستة عشر أولًا',meaningReady:'جاهز للبدء',meaningGlossTitle:'معاني الكلمات',meaningRoleTitle:'دور الكلمة في الجملة',meaningOrderTitle:'رتّب كلمات الآية',meaningGlossDetail:'اربط أربع كلمات من سورة الإخلاص بمعانيها.',meaningRoleDetail:'ميّز فعل الأمر والضمير والعَلَم والاسم الدال على الوحدانية.',meaningOrderDetail:'رتّب الكلمات كما وردت في الآية؛ هذا ليس درسًا كاملًا في النحو.',meaningIntro:'هذه معانٍ تعليمية موجزة لا تغني عن التفسير.',meaningCTA:'ابدأ تدريب المعاني',meaningGlossPrompt:'أي كلمة عربية تعني ما يأتي؟',meaningRolePrompt:'أي كلمة تؤدي هذا الدور في الآية؟',meaningOrderPrompt:'رتّب الكلمات كما وردت في الآية.',meaningCheckReset:'أعِد المحاولة',meaningWrongOrder:'ترتيب الكلمات غير صحيح. أعد المحاولة.',meaningVerse:'الآية',meaningOrderHint:'مساعدة بالمعنى',meaningFinish:'تدرّبت على المعاني الأساسية وترتيب الكلمات في الآيات.',meaningDone:'أكملت دروس المعاني الثلاثة!'},
  de:{meaningHeading:'Koranwörter verstehen',meaningSub:'Wortbedeutungen, Satzfunktionen und Wortfolge im Vers üben.',meaningLesson:'Bedeutungslektion',meaningProgress:'Fortschritt Sprachverständnis',meaningPrereq:'Zuerst die 16 Leselektionen abschließen',meaningReady:'Bereit',meaningGlossTitle:'Wortbedeutungen',meaningRoleTitle:'Funktion im Satz',meaningOrderTitle:'Verswörter ordnen',meaningGlossDetail:'Vier Wörter aus Al-Ichlās mit ihrer Bedeutung verbinden.',meaningRoleDetail:'Imperativ, Pronomen, Eigenname und ein Wort für Einzigkeit erkennen.',meaningOrderDetail:'Wörter in Koranreihenfolge ordnen; kein vollständiger Grammatikkurs.',meaningIntro:'Kurzglossen ersetzen keine vollständige Übersetzung oder Exegese.',meaningCTA:'Bedeutungsübung starten',meaningGlossPrompt:'Welches arabische Wort hat diese Bedeutung?',meaningRolePrompt:'Welches Wort hat diese Funktion im Vers?',meaningOrderPrompt:'Ordne die Wörter wie im Vers.',meaningCheckReset:'Zurücksetzen',meaningWrongOrder:'Falsche Reihenfolge. Versuche es erneut.',meaningVerse:'Vers',meaningOrderHint:'Bedeutungshinweis',meaningFinish:'Du hast Wortbedeutungen und die Wortfolge im Vers geübt.',meaningDone:'Drei Bedeutungslektionen geschafft!'},
  fr:{meaningHeading:'Comprendre les mots du Coran',meaningSub:'Étudie le sens, les fonctions grammaticales et l’ordre des mots.',meaningLesson:'Leçon de sens',meaningProgress:'Progression en compréhension',meaningPrereq:'Termine d’abord les 16 leçons de lecture',meaningReady:'Prêt',meaningGlossTitle:'Sens des mots',meaningRoleTitle:'Rôle dans la phrase',meaningOrderTitle:'Ordonner les mots du verset',meaningGlossDetail:'Associe quatre mots d’Al-Ikhlâs à leur sens.',meaningRoleDetail:'Repère impératif, pronom, nom propre et nom évoquant l’unicité.',meaningOrderDetail:'Replace les mots dans l’ordre du verset. Ce n’est pas un cours complet de grammaire.',meaningIntro:'Ces gloses sont des aides, pas une traduction ni un tafsir complet.',meaningCTA:'Commencer la compréhension',meaningGlossPrompt:'Quel mot arabe a ce sens ?',meaningRolePrompt:'Quel mot joue ce rôle dans le verset ?',meaningOrderPrompt:'Remets les mots dans l’ordre du verset.',meaningCheckReset:'Recommencer',meaningWrongOrder:'L’ordre est incorrect. Réessaie.',meaningVerse:'Verset',meaningOrderHint:'Indice de traduction',meaningFinish:'Tu as étudié le sens des mots et leur ordre dans les versets.',meaningDone:'Les trois leçons sont terminées !'}
 };
 const phraseUi={
  tr:{"phraseHeading":"Kur’an İfadelerini Anla","phraseSub":"Sık kullanılan Kur’an kelimeleri ve kısa ifadelerin yazılı anlamlarını çalış.","phraseLesson":"İfade Dersi","phraseVocabTitle":"Kelime Hazinesi","phraseContextTitle":"Kısa İfadeler","phraseOrderTitle":"Ayet Sırası","phrasePrereq":"Önce üç anlam dersini tamamla","phraseVocabDetail":"Yazılı bir kelimeyi anlamıyla eşleştir.","phraseContextDetail":"Kısa ifadenin anlamını seç.","phraseOrderDetail":"Ayet kelimelerini sırayla yerleştir.","phraseVocabPrompt":"Anlamına uygun Arapça kelimeyi seç.","phraseContextPrompt":"Bu ifadenin anlamı nedir?","phraseOrderPrompt":"Kelimeleri ayet sırasına diz.","phraseCTA":"İfadeleri Çalış","phraseWrongOrder":"Yanlış sıra. Sıfırlayıp tekrar dene.","phraseReset":"Tekrar dene","phraseVerse":"Ayet","phraseNote":"Dil bilgisi ipucu","phraseDone":"Üç ifade dersi tamamlandı!","reviewHeading":"Aralıklı Tekrar","reviewSub":"Yazılı kelimeleri 1, 3, 7, 14 ve 30 gün aralıklarla hatırla.","reviewDue":"Tekrar zamanı gelen","reviewTracked":"Öğrenilen kart","reviewButton":"Tekrara Başla","reviewNone":"Bugün tekrarlanacak kart yok.","reviewPrompt":"Doğru eşleştirmeyi seç.","reviewCorrect":"Doğru! Yeni tekrar planlandı.","reviewWrong":"Bu kart yaklaşık 10 dakika sonra yeniden gelecek.","reviewNext":"Sonraki Kart","reviewComplete":"Tekrar tamamlandı!","reviewBack":"Derslere Dön","reviewSample":"Ses içermeyen yazılı çalışma"},
  en:{"phraseHeading":"Understand Quran Phrases","phraseSub":"Study contextual Quran words and short written expressions.","phraseLesson":"Phrase Lesson","phraseVocabTitle":"Vocabulary","phraseContextTitle":"Short Phrases","phraseOrderTitle":"Verse Order","phrasePrereq":"Finish the three meaning lessons first","phraseVocabDetail":"Match words with their meanings.","phraseContextDetail":"Choose the meaning of a short expression.","phraseOrderDetail":"Arrange verse words in order.","phraseVocabPrompt":"Select the Arabic word for this meaning.","phraseContextPrompt":"What does this expression mean?","phraseOrderPrompt":"Arrange the words in Quran order.","phraseCTA":"Start Phrase Practice","phraseWrongOrder":"Wrong order. Reset and retry.","phraseReset":"Try Again","phraseVerse":"Verse","phraseNote":"Language hint","phraseDone":"Three phrase lessons completed!","reviewHeading":"Spaced Review","reviewSub":"Recall written cards after 1, 3, 7, 14 and 30 days.","reviewDue":"Cards due","reviewTracked":"Cards learned","reviewButton":"Start Review","reviewNone":"No reviews due today.","reviewPrompt":"Select the correct match.","reviewCorrect":"Correct! The next review is scheduled.","reviewWrong":"This card will return in about 10 minutes.","reviewNext":"Next Card","reviewComplete":"Reviews completed!","reviewBack":"Back to Lessons","reviewSample":"Written recall, no audio"},
  ar:{"phraseHeading":"افهم العبارات القرآنية","phraseSub":"تعلّم المفردات والتعبيرات المكتوبة في سياق الآيات.","phraseLesson":"درس العبارات","phraseVocabTitle":"المفردات","phraseContextTitle":"عبارات قصيرة","phraseOrderTitle":"ترتيب الآيات","phrasePrereq":"أكمل دروس المعاني الثلاثة أولًا","phraseVocabDetail":"اربط الكلمات بمعانيها.","phraseContextDetail":"اختر معنى العبارة.","phraseOrderDetail":"رتّب كلمات الآية.","phraseVocabPrompt":"اختر الكلمة العربية المناسبة.","phraseContextPrompt":"ما معنى هذه العبارة؟","phraseOrderPrompt":"رتّب كلمات الآية.","phraseCTA":"ابدأ درس العبارات","phraseWrongOrder":"الترتيب غير صحيح، حاول مجددًا.","phraseReset":"إعادة المحاولة","phraseVerse":"الآية","phraseNote":"مساعدة لغوية","phraseDone":"اكتملت دروس العبارات الثلاثة!","reviewHeading":"المراجعة المتباعدة","reviewSub":"تُراجع البطاقات الكتابية بعد 1 و3 و7 و14 و30 يومًا.","reviewDue":"بطاقات مستحقة","reviewTracked":"بطاقات تعلّمتها","reviewButton":"ابدأ المراجعة","reviewNone":"لا توجد مراجعات مستحقة اليوم.","reviewPrompt":"اختر الإجابة الصحيحة.","reviewCorrect":"صحيح! حُدد موعد المراجعة التالية.","reviewWrong":"ستعود البطاقة بعد نحو عشر دقائق.","reviewNext":"البطاقة التالية","reviewComplete":"اكتملت المراجعة!","reviewBack":"العودة إلى الدروس","reviewSample":"مراجعة كتابية بلا صوت"},
  de:{"phraseHeading":"Koranische Wendungen verstehen","phraseSub":"Wörter und kurze Ausdrücke im Korankontext üben.","phraseLesson":"Wendungslektion","phraseVocabTitle":"Wortschatz","phraseContextTitle":"Kurze Wendungen","phraseOrderTitle":"Versfolge","phrasePrereq":"Erst drei Bedeutungslektionen abschließen","phraseVocabDetail":"Verbinde Wörter und Bedeutungen.","phraseContextDetail":"Wähle die Bedeutung des Ausdrucks.","phraseOrderDetail":"Ordne die Wörter des Verses.","phraseVocabPrompt":"Welches arabische Wort passt dazu?","phraseContextPrompt":"Was bedeutet der Ausdruck?","phraseOrderPrompt":"Ordne die Wörter im Vers.","phraseCTA":"Wendungen üben","phraseWrongOrder":"Falsche Reihenfolge. Erneut versuchen.","phraseReset":"Zurücksetzen","phraseVerse":"Vers","phraseNote":"Sprachlicher Hinweis","phraseDone":"Drei Wendungslektionen geschafft!","reviewHeading":"Verteilte Wiederholung","reviewSub":"Schriftkarten nach 1, 3, 7, 14 und 30 Tagen wiederholen.","reviewDue":"Fällige Karten","reviewTracked":"Gelernte Karten","reviewButton":"Wiederholen","reviewNone":"Keine Wiederholung fällig.","reviewPrompt":"Wähle die richtige Antwort.","reviewCorrect":"Richtig! Nächste Wiederholung geplant.","reviewWrong":"Karte kommt in etwa zehn Minuten zurück.","reviewNext":"Nächste Karte","reviewComplete":"Wiederholung fertig!","reviewBack":"Zurück zu den Lektionen","reviewSample":"Schriftliche Übung ohne Ton"},
  fr:{"phraseHeading":"Comprendre les expressions coraniques","phraseSub":"Étudie des mots et expressions écrites dans leur contexte.","phraseLesson":"Leçon d’expression","phraseVocabTitle":"Vocabulaire","phraseContextTitle":"Expressions courtes","phraseOrderTitle":"Ordre du verset","phrasePrereq":"Termine d’abord les trois leçons de sens","phraseVocabDetail":"Associe les mots à leurs sens.","phraseContextDetail":"Choisis le sens de l’expression.","phraseOrderDetail":"Replace les mots dans l’ordre.","phraseVocabPrompt":"Quel mot arabe correspond ?","phraseContextPrompt":"Que signifie cette expression ?","phraseOrderPrompt":"Remets les mots dans l’ordre.","phraseCTA":"Commencer","phraseWrongOrder":"Ordre incorrect. Réessaie.","phraseReset":"Recommencer","phraseVerse":"Verset","phraseNote":"Indice linguistique","phraseDone":"Trois leçons terminées !","reviewHeading":"Révision espacée","reviewSub":"Revois les cartes écrites après 1, 3, 7, 14 et 30 jours.","reviewDue":"Cartes dues","reviewTracked":"Cartes apprises","reviewButton":"Réviser","reviewNone":"Aucune révision due.","reviewPrompt":"Retrouve la bonne réponse.","reviewCorrect":"Bravo ! Prochaine révision programmée.","reviewWrong":"Cette carte reviendra dans environ dix minutes.","reviewNext":"Carte suivante","reviewComplete":"Révision terminée !","reviewBack":"Retour aux leçons","reviewSample":"Exercice écrit, sans audio"}
 };
 const patternUi={
  tr:{"patternHeading":"Kur’an Cümle Kalıpları","patternSub":"Nâs ve İhlâs surelerinden yeni kelimeler, ifadeler ve basit dil bilgisi.","patternLesson":"Kalıp Dersi","patternVocabTitle":"Yeni Kelimeler","patternContextTitle":"Kısa İfadeler","patternStructureTitle":"Cümle Yapısı","patternPrereq":"Önce ifade derslerini tamamla","patternVocabPrompt":"Bu kelimenin anlamı hangisi?","patternContextPrompt":"Bu kısa ifadenin anlamını seç.","patternStructurePrompt":"Bu Arapça ifadeye uygun dil bilgisi yapısı hangisi?","patternFinish":"Yeni kelimeler ve basit kalıpları çalıştın.","patternCTA":"Kalıpları Öğren","weakHeading":"Zorlandığın Kelimeler","weakSub":"Zorlandığın kelimeleri tekrar çalış; zamanı gelen kartlara öncelik verilir.","weakCTA":"Zayıf Kartları Çalış","weakEmpty":"Önce alıştırmalarda yanlış yaptığın kartlar burada görünecek."},
  en:{"patternHeading":"Quran Sentence Patterns","patternSub":"New words, expressions and grammar clues from An-Nas and Al-Ikhlas.","patternLesson":"Pattern Lesson","patternVocabTitle":"New Vocabulary","patternContextTitle":"Short Expressions","patternStructureTitle":"Sentence Structure","patternPrereq":"Complete the phrase lessons first","patternVocabPrompt":"What does this word mean?","patternContextPrompt":"What does this short expression mean?","patternStructurePrompt":"Which grammar pattern describes the Arabic phrase?","patternFinish":"You practiced new vocabulary and sentence structures.","patternCTA":"Learn Patterns","weakHeading":"Your Difficult Words","weakSub":"Review words you struggled with; due cards receive priority.","weakCTA":"Practice Weak Cards","weakEmpty":"Cards you miss in exercises will appear here."},
  ar:{"patternHeading":"أنماط الجمل القرآنية","patternSub":"مفردات وعبارات وقواعد مبسطة من سورتي الناس والإخلاص.","patternLesson":"درس التراكيب","patternVocabTitle":"مفردات جديدة","patternContextTitle":"عبارات قصيرة","patternStructureTitle":"بنية الجملة","patternPrereq":"أكمل دروس العبارات أولًا","patternVocabPrompt":"ما معنى هذه الكلمة؟","patternContextPrompt":"ما معنى هذه العبارة القصيرة؟","patternStructurePrompt":"ما البنية اللغوية المناسبة لهذه العبارة؟","patternFinish":"درست كلمات جديدة وتراكيب أساسية.","patternCTA":"تعلّم التراكيب","weakHeading":"الكلمات الصعبة","weakSub":"راجع الكلمات التي أخطأت فيها، مع أولوية للمراجعات المستحقة.","weakCTA":"راجع البطاقات الصعبة","weakEmpty":"ستظهر هنا الكلمات التي أخطأت فيها سابقًا."},
  de:{"patternHeading":"Koranische Satzmuster","patternSub":"Neue Wörter und einfache Grammatik aus An-Nas und Al-Ichlās.","patternLesson":"Musterlektion","patternVocabTitle":"Neue Wörter","patternContextTitle":"Kurze Wendungen","patternStructureTitle":"Satzstruktur","patternPrereq":"Zuerst die Wendungslektionen abschließen","patternVocabPrompt":"Was bedeutet dieses Wort?","patternContextPrompt":"Was bedeutet dieser Ausdruck?","patternStructurePrompt":"Welche Satzstruktur passt hierzu?","patternFinish":"Du hast neue Wörter und Strukturen geübt.","patternCTA":"Muster lernen","weakHeading":"Schwierige Wörter","weakSub":"Wiederhole schwierige Wörter; fällige Karten erhalten Vorrang.","weakCTA":"Schwierige Karten üben","weakEmpty":"Hier erscheinen Karten, bei denen Fehler auftraten."},
  fr:{"patternHeading":"Structures de phrases coraniques","patternSub":"Mots et grammaire simple des sourates An-Nas et Al-Ikhlâs.","patternLesson":"Leçon de structures","patternVocabTitle":"Nouveaux mots","patternContextTitle":"Expressions courtes","patternStructureTitle":"Structure de phrase","patternPrereq":"Termine d’abord les leçons d’expressions","patternVocabPrompt":"Que signifie ce mot ?","patternContextPrompt":"Que signifie cette expression ?","patternStructurePrompt":"Quelle structure grammaticale correspond ?","patternFinish":"Tu as étudié de nouveaux mots et des structures simples.","patternCTA":"Étudier les structures","weakHeading":"Mots difficiles","weakSub":"Révise les mots difficiles, en donnant priorité aux cartes dues.","weakCTA":"Réviser les cartes difficiles","weakEmpty":"Les cartes avec des erreurs apparaîtront ici."}
 };
 const masteryUi={
  tr:{"masteryHeading":"Arapça Ustalık Panelim","masteryIntro":"Yazılı ders ve tekrar kayıtlarına dayalı öğrenme görünümü.","masteryOpen":"Ustalığımı Gör","masteryBack":"Arapça Derslerine Dön","masteryPracticed":"Çalışılan kart","masteryWritten":"Tamamlanan yazılı ders","masteryDue":"Tekrar zamanı gelen","masteryWeak":"Hata yapılan kart","masteryStages":"Tekrar aşaması dağılımı","masteryNotStarted":"Henüz çalışılmadı","masteryNeedsPractice":"Yeniden çalışılmalı","masteryLearning":"Gelişiyor","masteryStrengthening":"Pekiştiriliyor","masteryLevelsNote":"Bu aşamalar tekrar düzenini gösterir; dil yeterliliğini veya doğru telaffuzu ölçmez.","masteryGroupPhraseVocab":"Kelime Hazinesi","masteryGroupPhrases":"Kısa İfadeler","masteryGroupPatternVocab":"Yeni Kelimeler","masteryGroupPatterns":"Kur’an Kalıpları","masteryGroupHeading":"Konulara Göre İlerleme","masteryCardsTitle":"Kelime ve İfade Kartları","masteryFilterAll":"Tümü","masteryFilterDue":"Tekrar Zamanı","masteryFilterWeak":"Zorlandıklarım","masteryFilterNew":"Yeni Kartlar","masteryEmpty":"Bu kategoride henüz kart yok.","masteryAttempts":"Deneme","masteryMistakes":"Hata","masteryNext":"Sonraki tekrar","masteryNextNone":"Planlanmadı","masteryNow":"Şimdi","masteryPracticeDue":"Zamanı Gelenleri Çalış","masteryPracticeWeak":"Zorlandıklarımı Çalış","masteryContinue":"Sıradaki Derse Geç","masteryNotUnlocked":"Yeni derslerin kilidini açmak için önceki dersleri tamamla.","masteryPrivacy":"Bu bir hafıza/çalışma göstergesidir; kıraat, tecvid veya dinî yeterlilik belgesi değildir.","masteryLocalOnly":"Bu cihazdaki kayıtlar kullanılır; hesabına otomatik aktarılmaz."},
  en:{"masteryHeading":"My Arabic Mastery","masteryIntro":"Learning overview based on written lessons and review history.","masteryOpen":"View My Progress","masteryBack":"Back to Arabic Lessons","masteryPracticed":"Cards practiced","masteryWritten":"Written lessons done","masteryDue":"Reviews due","masteryWeak":"Cards with mistakes","masteryStages":"Review-stage distribution","masteryNotStarted":"Not practiced","masteryNeedsPractice":"Needs practice","masteryLearning":"Developing","masteryStrengthening":"Reinforcing","masteryLevelsNote":"Stages reflect spaced practice, not proof of fluency or pronunciation.","masteryGroupPhraseVocab":"Vocabulary","masteryGroupPhrases":"Short Phrases","masteryGroupPatternVocab":"New Words","masteryGroupPatterns":"Quran Patterns","masteryGroupHeading":"Progress by Topic","masteryCardsTitle":"Word and Phrase Cards","masteryFilterAll":"All","masteryFilterDue":"Due","masteryFilterWeak":"Difficult","masteryFilterNew":"New","masteryEmpty":"No cards match this filter.","masteryAttempts":"Attempts","masteryMistakes":"Mistakes","masteryNext":"Next review","masteryNextNone":"Not scheduled","masteryNow":"Now","masteryPracticeDue":"Practice Due Cards","masteryPracticeWeak":"Practice Difficult Cards","masteryContinue":"Continue Lessons","masteryNotUnlocked":"Complete earlier lessons to unlock the next one.","masteryPrivacy":"Practice indicators do not certify Arabic fluency, recitation or Tajwid.","masteryLocalOnly":"Based on this device only; not automatically synced to an account."},
  ar:{"masteryHeading":"مستوى تقدمي في العربية","masteryIntro":"ملخص مبني على الدروس الكتابية وسجل المراجعة.","masteryOpen":"اعرض تقدمي","masteryBack":"العودة إلى دروس العربية","masteryPracticed":"بطاقات درستها","masteryWritten":"دروس كتابية مكتملة","masteryDue":"مراجعات مستحقة","masteryWeak":"بطاقات أخطأت فيها","masteryStages":"مراحل المراجعة","masteryNotStarted":"لم تُدرس بعد","masteryNeedsPractice":"تحتاج إلى مراجعة","masteryLearning":"في طور التعلم","masteryStrengthening":"في طور التثبيت","masteryLevelsNote":"هذه المراحل توضح التمرين ولا تقيس الطلاقة أو صحة التلاوة.","masteryGroupPhraseVocab":"المفردات","masteryGroupPhrases":"عبارات قصيرة","masteryGroupPatternVocab":"كلمات جديدة","masteryGroupPatterns":"تراكيب قرآنية","masteryGroupHeading":"التقدم حسب الموضوع","masteryCardsTitle":"بطاقات الكلمات والعبارات","masteryFilterAll":"الكل","masteryFilterDue":"مستحقة","masteryFilterWeak":"صعبة","masteryFilterNew":"جديدة","masteryEmpty":"لا توجد بطاقات في هذا القسم.","masteryAttempts":"محاولات","masteryMistakes":"أخطاء","masteryNext":"المراجعة القادمة","masteryNextNone":"لم تُحدد","masteryNow":"الآن","masteryPracticeDue":"راجع البطاقات المستحقة","masteryPracticeWeak":"راجع البطاقات الصعبة","masteryContinue":"تابع الدروس","masteryNotUnlocked":"أكمل الدروس السابقة لفتح الدرس التالي.","masteryPrivacy":"هذا مؤشر تدريب ولا يُعد شهادة للطلاقة أو التجويد أو التلاوة.","masteryLocalOnly":"البيانات محفوظة على هذا الجهاز وليست مزامنة تلقائيًا مع الحساب."},
  de:{"masteryHeading":"Mein Arabisch-Lernstand","masteryIntro":"Übersicht aus schriftlichen Lektionen und Wiederholungen.","masteryOpen":"Fortschritt anzeigen","masteryBack":"Zurück zu Arabisch","masteryPracticed":"Geübte Karten","masteryWritten":"Schriftlektionen abgeschlossen","masteryDue":"Fällige Wiederholungen","masteryWeak":"Karten mit Fehlern","masteryStages":"Wiederholungsstufen","masteryNotStarted":"Noch nicht geübt","masteryNeedsPractice":"Braucht Übung","masteryLearning":"Im Aufbau","masteryStrengthening":"Wird gefestigt","masteryLevelsNote":"Die Stufen zeigen Übung, keine zertifizierte Sprach- oder Aussprachekompetenz.","masteryGroupPhraseVocab":"Wortschatz","masteryGroupPhrases":"Kurze Wendungen","masteryGroupPatternVocab":"Neue Wörter","masteryGroupPatterns":"Koranische Muster","masteryGroupHeading":"Fortschritt nach Themen","masteryCardsTitle":"Wort- und Wendungskarten","masteryFilterAll":"Alle","masteryFilterDue":"Fällig","masteryFilterWeak":"Schwierig","masteryFilterNew":"Neu","masteryEmpty":"Keine Karten in dieser Auswahl.","masteryAttempts":"Versuche","masteryMistakes":"Fehler","masteryNext":"Nächste Wiederholung","masteryNextNone":"Noch nicht geplant","masteryNow":"Jetzt","masteryPracticeDue":"Fällige Karten üben","masteryPracticeWeak":"Schwierige Karten üben","masteryContinue":"Lektionen fortsetzen","masteryNotUnlocked":"Zum Freischalten zuerst frühere Lektionen abschließen.","masteryPrivacy":"Diese Anzeige bestätigt keine Rezitations- oder Tadschwid-Kompetenz.","masteryLocalOnly":"Nur Daten dieses Geräts; keine automatische Kontosynchronisierung."},
  fr:{"masteryHeading":"Ma progression en arabe","masteryIntro":"Vue fondée sur les leçons écrites et les révisions.","masteryOpen":"Voir ma progression","masteryBack":"Retour aux leçons","masteryPracticed":"Cartes étudiées","masteryWritten":"Leçons écrites terminées","masteryDue":"Révisions dues","masteryWeak":"Cartes avec erreurs","masteryStages":"Étapes de révision","masteryNotStarted":"Non étudiées","masteryNeedsPractice":"À retravailler","masteryLearning":"En apprentissage","masteryStrengthening":"En consolidation","masteryLevelsNote":"Les étapes décrivent l’entraînement, pas la maîtrise orale ni la prononciation.","masteryGroupPhraseVocab":"Vocabulaire","masteryGroupPhrases":"Expressions courtes","masteryGroupPatternVocab":"Nouveaux mots","masteryGroupPatterns":"Structures coraniques","masteryGroupHeading":"Progression par sujet","masteryCardsTitle":"Cartes de mots et d’expressions","masteryFilterAll":"Toutes","masteryFilterDue":"À revoir","masteryFilterWeak":"Difficiles","masteryFilterNew":"Nouvelles","masteryEmpty":"Aucune carte dans cette sélection.","masteryAttempts":"Essais","masteryMistakes":"Erreurs","masteryNext":"Prochaine révision","masteryNextNone":"Non programmée","masteryNow":"Maintenant","masteryPracticeDue":"Réviser les cartes dues","masteryPracticeWeak":"Revoir mes difficultés","masteryContinue":"Continuer les leçons","masteryNotUnlocked":"Termine les leçons précédentes pour débloquer la suite.","masteryPrivacy":"Cet indicateur n’atteste ni récitation ni maîtrise du tajwid.","masteryLocalOnly":"Données de cet appareil uniquement, sans synchronisation automatique."}
 };
 const lang=()=>{let x=window.DEEN_APP_LOCALE?.get?.()||document.documentElement.lang||'tr';x=String(x).toLowerCase().split('-')[0];return i18n[x]?x:'tr'};
 const t=()=>Object.assign({},i18n[lang()],extra[lang()],vowelUi[lang()],readingUi[lang()],wordUi[lang()],listeningUi[lang()],meaningUi[lang()],phraseUi[lang()],patternUi[lang()],masteryUi[lang()],DAILY.ui[lang()],ADAPTIVE.ui[lang()],FOUNDATION.ui[lang()],CHECKPOINT.ui[lang()],REMEDY.ui[lang()],WEEKLY.ui[lang()],GOALS.ui[lang()]);
 const TIP_STORE='deen_arabic_lesson_tips_seen_v1';
 // Extend this keyed curriculum for subsequent lessons without touching XP or completion.
 const lessonTips=Object.freeze({"arabic-letters-01":{"id":"arabic-letters-01","reviewFlag":"letter-identification","locale":{"tr":{"title":"İlk üç harf: Elif, Be, Te","oneSentence":"Elif noktasızdır; Be’nin altında bir, Te’nin üstünde iki nokta vardır.","examples":[{"glyph":"ا","caption":"Elif · noktasız","audioRef":"alif"},{"glyph":"ب","caption":"Be · 1 alt nokta","audioRef":"ba"},{"glyph":"ت","caption":"Te · 2 üst nokta","audioRef":"ta"}],"mistakeTip":"Noktanın yeri ve sayısı farklı harfleri ayırt etmeni sağlar."},"en":{"title":"Your first letters: Alif, Bā, Tā","oneSentence":"Alif has no dots, Bā has one below, and Tā has two above.","examples":[{"glyph":"ا","caption":"Alif · no dots","audioRef":"alif"},{"glyph":"ب","caption":"Bā · 1 below","audioRef":"ba"},{"glyph":"ت","caption":"Tā · 2 above","audioRef":"ta"}],"mistakeTip":"Look at the location and number of dots, not just the letter's outline."},"ar":{"title":"الحروف الأولى: الألف والباء والتاء","oneSentence":"الألف بلا نقاط، والباء تحتها نقطة واحدة، والتاء فوقها نقطتان.","examples":[{"glyph":"ا","caption":"ألف · بلا نقاط","audioRef":"alif"},{"glyph":"ب","caption":"باء · نقطة أسفل","audioRef":"ba"},{"glyph":"ت","caption":"تاء · نقطتان أعلى","audioRef":"ta"}],"mistakeTip":"ميّز الحرف بعدد النقاط ومكانها."},"de":{"title":"Die ersten Buchstaben: Alif, Bā, Tā","oneSentence":"Alif hat keine Punkte, Bā einen darunter und Tā zwei darüber.","examples":[{"glyph":"ا","caption":"Alif · keine Punkte","audioRef":"alif"},{"glyph":"ب","caption":"Bā · 1 unten","audioRef":"ba"},{"glyph":"ت","caption":"Tā · 2 oben","audioRef":"ta"}],"mistakeTip":"Achte auf Zahl und Position der Punkte."},"fr":{"title":"Les premières lettres : Alif, Bā, Tā","oneSentence":"Alif n’a aucun point, Bā en a un dessous et Tā en a deux au-dessus.","examples":[{"glyph":"ا","caption":"Alif · sans point","audioRef":"alif"},{"glyph":"ب","caption":"Bā · 1 dessous","audioRef":"ba"},{"glyph":"ت","caption":"Tā · 2 dessus","audioRef":"ta"}],"mistakeTip":"Observe le nombre et la position des points."}}},"arabic-letters-02":{"id":"arabic-letters-02","reviewFlag":"similar-shaped-letters","locale":{"tr":{"title":"Noktalar harfi değiştirir","oneSentence":"Cim, Ha ve Hı benzer şekillidir. Se (ث) ise üstündeki üç noktadan tanınır.","examples":[{"glyph":"ج","caption":"Cim · 1 alt nokta","audioRef":"jim"},{"glyph":"ح","caption":"Ha · noktasız","audioRef":"hha"},{"glyph":"خ","caption":"Hı · 1 üst nokta","audioRef":"kha"}],"mistakeTip":"ث harfinde üç üst nokta bulunur; ج ile خ’yi karıştırma."},"en":{"title":"Dots change the letter","oneSentence":"Jīm, Ḥā and Khā share a shape. Thā (ث) has three dots above.","examples":[{"glyph":"ج","caption":"Jīm · 1 below","audioRef":"jim"},{"glyph":"ح","caption":"Ḥā · no dots","audioRef":"hha"},{"glyph":"خ","caption":"Khā · 1 above","audioRef":"kha"}],"mistakeTip":"Thā (ث) has three dots above; distinguish Jīm from Khā."},"ar":{"title":"النقاط تغيّر الحرف","oneSentence":"تتشابه الجيم والحاء والخاء في الشكل، وللثاء (ث) ثلاث نقاط فوقها.","examples":[{"glyph":"ج","caption":"جيم · نقطة أسفل","audioRef":"jim"},{"glyph":"ح","caption":"حاء · بلا نقاط","audioRef":"hha"},{"glyph":"خ","caption":"خاء · نقطة أعلى","audioRef":"kha"}],"mistakeTip":"للثاء ثلاث نقاط فوقها؛ ولا تخلط بين الجيم والخاء."},"de":{"title":"Punkte ändern den Buchstaben","oneSentence":"Jīm, Ḥā und Khā haben eine ähnliche Form. Thā (ث) hat drei Punkte oben.","examples":[{"glyph":"ج","caption":"Jīm · 1 unten","audioRef":"jim"},{"glyph":"ح","caption":"Ḥā · ohne Punkte","audioRef":"hha"},{"glyph":"خ","caption":"Khā · 1 oben","audioRef":"kha"}],"mistakeTip":"Thā (ث) hat drei Punkte oben. Verwechsle Jīm und Khā nicht."},"fr":{"title":"Les points changent la lettre","oneSentence":"Jīm, Ḥā et Khā ont une forme proche. Thā (ث) a trois points au-dessus.","examples":[{"glyph":"ج","caption":"Jīm · 1 dessous","audioRef":"jim"},{"glyph":"ح","caption":"Ḥā · sans point","audioRef":"hha"},{"glyph":"خ","caption":"Khā · 1 dessus","audioRef":"kha"}],"mistakeTip":"Thā (ث) porte trois points au-dessus ; distingue Jīm de Khā."}}},"arabic-letters-03":{"id":"arabic-letters-03","reviewFlag":"non-joining-and-dots","locale":{"tr":{"title":"Dört harf sonraki harfe bağlanmaz","oneSentence":"د ذ ر ز harfleri kendilerinden sonra gelen harfle birleşmez. ذ ve ز üstteki birer noktadan tanınır.","examples":[{"glyph":"د","caption":"Dal · noktasız","audioRef":"dal"},{"glyph":"ذ","caption":"Zel · üstte 1 nokta","audioRef":"dhal"},{"glyph":"ر","caption":"Ra · noktasız","audioRef":"ra"}],"mistakeTip":"ز harfinde de üstte bir nokta vardır. Bu harfler önceki harfe bağlanabilir."},"en":{"title":"Four letters do not join forward","oneSentence":"د ذ ر ز do not connect to the following letter. Dhāl and Zāy each have one dot above.","examples":[{"glyph":"د","caption":"Dāl · no dot","audioRef":"dal"},{"glyph":"ذ","caption":"Dhāl · 1 above","audioRef":"dhal"},{"glyph":"ر","caption":"Rā · no dot","audioRef":"ra"}],"mistakeTip":"Zāy (ز) also has a dot above. These letters can still join the preceding letter."},"ar":{"title":"أربعة حروف لا تتصل بما بعدها","oneSentence":"الحروف د ذ ر ز لا تتصل بالحرف التالي، وللذال والزاي نقطة فوقهما.","examples":[{"glyph":"د","caption":"دال · بلا نقطة","audioRef":"dal"},{"glyph":"ذ","caption":"ذال · نقطة فوق","audioRef":"dhal"},{"glyph":"ر","caption":"راء · بلا نقطة","audioRef":"ra"}],"mistakeTip":"للزاي (ز) نقطة فوقه أيضًا. وقد تتصل هذه الحروف بما قبلها."},"de":{"title":"Vier Buchstaben verbinden sich nicht weiter","oneSentence":"د ذ ر ز verbinden sich nicht mit dem folgenden Buchstaben. Dhāl und Zāy haben je einen Punkt oben.","examples":[{"glyph":"د","caption":"Dāl · kein Punkt","audioRef":"dal"},{"glyph":"ذ","caption":"Dhāl · 1 oben","audioRef":"dhal"},{"glyph":"ر","caption":"Rā · kein Punkt","audioRef":"ra"}],"mistakeTip":"Auch Zāy (ز) hat oben einen Punkt. Nach rechts können diese Buchstaben verbunden werden."},"fr":{"title":"Quatre lettres ne se lient pas après elles","oneSentence":"د ذ ر ز ne se lient pas à la lettre suivante. Dhāl et Zāy ont chacun un point au-dessus.","examples":[{"glyph":"د","caption":"Dāl · sans point","audioRef":"dal"},{"glyph":"ذ","caption":"Dhāl · 1 au-dessus","audioRef":"dhal"},{"glyph":"ر","caption":"Rā · sans point","audioRef":"ra"}],"mistakeTip":"Zāy (ز) porte aussi un point en haut. Ces lettres peuvent se lier à la précédente."}}},"arabic-letters-04":{"id":"arabic-letters-04","reviewFlag":"similar-outlines-and-dots","locale":{"tr":{"title":"Aynı şekil, farklı nokta","oneSentence":"س ile ش aynı temel şekli taşır; ش üzerinde üç nokta vardır. ص ile ض de bir çift oluşturur.","examples":[{"glyph":"س","caption":"Sin · noktasız","audioRef":"sin"},{"glyph":"ش","caption":"Şın · 3 üst nokta","audioRef":"shin"},{"glyph":"ص","caption":"Sad · noktasız","audioRef":"sad"}],"mistakeTip":"ض (Dad), ص harfinden üstteki tek noktasıyla ayrılır."},"en":{"title":"Same outline, different dots","oneSentence":"Sīn (س) and Shīn (ش) share a shape; Shīn has three dots. Ṣād and Ḍād form another pair.","examples":[{"glyph":"س","caption":"Sīn · no dots","audioRef":"sin"},{"glyph":"ش","caption":"Shīn · 3 above","audioRef":"shin"},{"glyph":"ص","caption":"Ṣād · no dots","audioRef":"sad"}],"mistakeTip":"Ḍād (ض) differs from Ṣād (ص) by one dot above."},"ar":{"title":"شكل واحد ونقاط مختلفة","oneSentence":"السين والشين متشابهتان؛ للشين ثلاث نقاط. والصاد والضاد زوج آخر.","examples":[{"glyph":"س","caption":"سين · بلا نقاط","audioRef":"sin"},{"glyph":"ش","caption":"شين · ثلاث نقاط فوق","audioRef":"shin"},{"glyph":"ص","caption":"صاد · بلا نقاط","audioRef":"sad"}],"mistakeTip":"للضاد (ض) نقطة فوقه، بخلاف الصاد (ص)."},"de":{"title":"Gleiche Form, andere Punkte","oneSentence":"Sīn (س) und Shīn (ش) haben die gleiche Grundform; Shīn trägt drei Punkte. Ṣād und Ḍād bilden ein weiteres Paar.","examples":[{"glyph":"س","caption":"Sīn · ohne Punkte","audioRef":"sin"},{"glyph":"ش","caption":"Shīn · 3 oben","audioRef":"shin"},{"glyph":"ص","caption":"Ṣād · ohne Punkte","audioRef":"sad"}],"mistakeTip":"Ḍād (ض) hat im Unterschied zu Ṣād (ص) einen Punkt oben."},"fr":{"title":"Même forme, points différents","oneSentence":"Sīn (س) et Shīn (ش) partagent leur forme ; Shīn porte trois points. Ṣād et Ḍād forment une autre paire.","examples":[{"glyph":"س","caption":"Sīn · sans points","audioRef":"sin"},{"glyph":"ش","caption":"Shīn · 3 au-dessus","audioRef":"shin"},{"glyph":"ص","caption":"Ṣād · sans points","audioRef":"sad"}],"mistakeTip":"Ḍād (ض) se distingue de Ṣād (ص) par un point au-dessus."}}},"arabic-letters-05":{"id":"arabic-letters-05","reviewFlag":"dot-distinction-and-ayn","locale":{"tr":{"title":"Nokta ve harf gövdesi","oneSentence":"ط ile ظ benzer şekildedir; ظ üzerinde bir nokta bulunur. ع ile غ de böyle ayrılır.","examples":[{"glyph":"ط","caption":"Tı · noktasız","audioRef":"tta"},{"glyph":"ظ","caption":"Zı · 1 üst nokta","audioRef":"zza"},{"glyph":"ع","caption":"Ayn · noktasız","audioRef":"ayn"}],"mistakeTip":"غ (Gayn) harfi, ع (Ayn) harfinden üstündeki noktayla ayrılır."},"en":{"title":"Dots reveal the letter","oneSentence":"Ṭā (ط) and Ẓā (ظ) share a shape; Ẓā has a dot above. ʿAyn (ع) and Ghayn (غ) form another pair.","examples":[{"glyph":"ط","caption":"Ṭā · no dots","audioRef":"tta"},{"glyph":"ظ","caption":"Ẓā · 1 above","audioRef":"zza"},{"glyph":"ع","caption":"ʿAyn · no dots","audioRef":"ayn"}],"mistakeTip":"Ghayn (غ) differs from ʿAyn (ع) by one dot above."},"ar":{"title":"النقطة تميّز الحرف","oneSentence":"الطاء والظاء متشابهتان، وفوق الظاء نقطة. وكذلك العين والغين.","examples":[{"glyph":"ط","caption":"طاء · بلا نقطة","audioRef":"tta"},{"glyph":"ظ","caption":"ظاء · نقطة فوق","audioRef":"zza"},{"glyph":"ع","caption":"عين · بلا نقطة","audioRef":"ayn"}],"mistakeTip":"الغين (غ) لها نقطة فوقها، بخلاف العين (ع)."},"de":{"title":"Ein Punkt macht den Unterschied","oneSentence":"Ṭā (ط) und Ẓā (ظ) haben eine ähnliche Form; Ẓā hat oben einen Punkt. Ebenso ʿAyn und Ghayn.","examples":[{"glyph":"ط","caption":"Ṭā · kein Punkt","audioRef":"tta"},{"glyph":"ظ","caption":"Ẓā · 1 oben","audioRef":"zza"},{"glyph":"ع","caption":"ʿAyn · kein Punkt","audioRef":"ayn"}],"mistakeTip":"Ghayn (غ) hat einen Punkt oben, ʿAyn (ع) nicht."},"fr":{"title":"Un point change la lettre","oneSentence":"Ṭā (ط) et Ẓā (ظ) ont une forme similaire ; Ẓā porte un point. Il en va de même pour ʿAyn et Ghayn.","examples":[{"glyph":"ط","caption":"Ṭā · sans point","audioRef":"tta"},{"glyph":"ظ","caption":"Ẓā · 1 au-dessus","audioRef":"zza"},{"glyph":"ع","caption":"ʿAyn · sans point","audioRef":"ayn"}],"mistakeTip":"Ghayn (غ) porte un point au-dessus, contrairement à ʿAyn (ع)."}}},"arabic-letters-06":{"id":"arabic-letters-06","reviewFlag":"fa-qaf-kaf-lam-differentiation","locale":{"tr":{"title":"Fe, Kaf, Kef ve Lam","oneSentence":"ف üzerinde bir, ق üzerinde iki nokta vardır. ك (Kef) ve ل (Lam) farklı harf gövdelerine sahiptir.","examples":[{"glyph":"ق","caption":"Kaf · iki üst nokta","audioRef":"qaf"},{"glyph":"ك","caption":"Kef · ayrı şekil","audioRef":"kaf"},{"glyph":"ل","caption":"Lam · uzun gövde","audioRef":"lam"}],"mistakeTip":"ف (Fe) üzerinde tek üst nokta bulunur; ق (Kaf) ile karıştırma."},"en":{"title":"Fā, Qāf, Kāf and Lām","oneSentence":"Fā (ف) has one dot above, Qāf (ق) two. Kāf (ك) and Lām (ل) have distinct outlines.","examples":[{"glyph":"ق","caption":"Qāf · 2 above","audioRef":"qaf"},{"glyph":"ك","caption":"Kāf · distinct shape","audioRef":"kaf"},{"glyph":"ل","caption":"Lām · tall stroke","audioRef":"lam"}],"mistakeTip":"Do not mistake one-dot Fā (ف) for two-dot Qāf (ق)."},"ar":{"title":"الفاء والقاف والكاف واللام","oneSentence":"للفاء نقطة واحدة فوقها وللقاف نقطتان، أما الكاف واللام فلكل منهما شكل مختلف.","examples":[{"glyph":"ق","caption":"قاف · نقطتان فوق","audioRef":"qaf"},{"glyph":"ك","caption":"كاف · شكل مميز","audioRef":"kaf"},{"glyph":"ل","caption":"لام · حرف طويل","audioRef":"lam"}],"mistakeTip":"لا تخلط بين الفاء (ف) ذات النقطة والقاف (ق) ذات النقطتين."},"de":{"title":"Fā, Qāf, Kāf und Lām","oneSentence":"Fā (ف) hat einen Punkt oben, Qāf (ق) zwei. Kāf (ك) und Lām (ل) haben andere Formen.","examples":[{"glyph":"ق","caption":"Qāf · 2 oben","audioRef":"qaf"},{"glyph":"ك","caption":"Kāf · eigene Form","audioRef":"kaf"},{"glyph":"ل","caption":"Lām · langer Strich","audioRef":"lam"}],"mistakeTip":"Verwechsle Fā (ف) mit einem Punkt nicht mit Qāf (ق) mit zwei Punkten."},"fr":{"title":"Fā, Qāf, Kāf et Lām","oneSentence":"Fā (ف) a un point au-dessus, Qāf (ق) en a deux. Kāf (ك) et Lām (ل) ont d’autres formes.","examples":[{"glyph":"ق","caption":"Qāf · 2 au-dessus","audioRef":"qaf"},{"glyph":"ك","caption":"Kāf · forme distincte","audioRef":"kaf"},{"glyph":"ل","caption":"Lām · trait long","audioRef":"lam"}],"mistakeTip":"Ne confonds pas Fā (ف), à un point, et Qāf (ق), à deux points."}}},"arabic-letters-07":{"id":"arabic-letters-07","reviewFlag":"final-letters-and-unjoining-waw","locale":{"tr":{"title":"Son beş harf ve Vav","oneSentence":"م Mim, ن Nun, ه He, و Vav ve ي Ye harflerini ayırt et. و kendisinden sonraki harfe bağlanmaz.","examples":[{"glyph":"م","caption":"Mim · yuvarlak şekil","audioRef":"mim"},{"glyph":"ن","caption":"Nun · 1 üst nokta","audioRef":"nun"},{"glyph":"و","caption":"Vav · sonrakiyle birleşmez","audioRef":"waw"}],"mistakeTip":"ي (Ye) altında iki noktaya sahiptir; ه (He) noktasızdır."},"en":{"title":"Five final letters and Wāw","oneSentence":"Recognize Mīm (م), Nūn (ن), Hā (ه), Wāw (و) and Yā (ي). Wāw does not join the following letter.","examples":[{"glyph":"م","caption":"Mīm · round form","audioRef":"mim"},{"glyph":"ن","caption":"Nūn · 1 above","audioRef":"nun"},{"glyph":"و","caption":"Wāw · non-joining forward","audioRef":"waw"}],"mistakeTip":"Yā (ي) has two dots below; Hā (ه) has none."},"ar":{"title":"خمسة أحرف والواو","oneSentence":"تعرّف على الميم والنون والهاء والواو والياء. الواو لا تتصل بالحرف الذي بعدها.","examples":[{"glyph":"م","caption":"ميم · شكل دائري","audioRef":"mim"},{"glyph":"ن","caption":"نون · نقطة فوق","audioRef":"nun"},{"glyph":"و","caption":"واو · لا تتصل بما بعدها","audioRef":"waw"}],"mistakeTip":"للياء (ي) نقطتان تحتها، والهاء (ه) بلا نقاط."},"de":{"title":"Fünf letzte Buchstaben und Wāw","oneSentence":"Erkenne Mīm (م), Nūn (ن), Hā (ه), Wāw (و) und Yā (ي). Wāw verbindet sich nicht mit dem folgenden Buchstaben.","examples":[{"glyph":"م","caption":"Mīm · rund","audioRef":"mim"},{"glyph":"ن","caption":"Nūn · 1 oben","audioRef":"nun"},{"glyph":"و","caption":"Wāw · verbindet nicht weiter","audioRef":"waw"}],"mistakeTip":"Yā (ي) hat zwei Punkte unten; Hā (ه) keine."},"fr":{"title":"Cinq dernières lettres et Wāw","oneSentence":"Reconnais Mīm (م), Nūn (ن), Hā (ه), Wāw (و) et Yā (ي). Wāw ne se lie pas à la lettre suivante.","examples":[{"glyph":"م","caption":"Mīm · forme ronde","audioRef":"mim"},{"glyph":"ن","caption":"Nūn · 1 au-dessus","audioRef":"nun"},{"glyph":"و","caption":"Wāw · sans liaison après","audioRef":"waw"}],"mistakeTip":"Yā (ي) a deux points dessous, Hā (ه) n’en a aucun."}}},"arabic-harakat-01":{"id":"arabic-harakat-01","reviewFlag":"short-vowel-marks","locale":{"tr":{"title":"Üstün, esre ve ötre","oneSentence":"Üstün ince harflerde e, kalın harflerde a; esre i; ötre ince harflerde ü, kalın harflerde u sesini verir.","examples":[{"glyph":"بَ","caption":"be · üstün"},{"glyph":"بِ","caption":"bi · esre"},{"glyph":"بُ","caption":"bü · ötre"}],"mistakeTip":"İşaretin harfin üstünde mi altında mı olduğuna dikkat et."},"en":{"title":"Three short vowel marks","oneSentence":"Fatḥa makes short a, kasra short i, and ḍamma short u. These are sounds, not letter names.","examples":[{"glyph":"بَ","caption":"ba · fatḥa"},{"glyph":"بِ","caption":"bi · kasra"},{"glyph":"بُ","caption":"bu · ḍamma"}],"mistakeTip":"Look above or below the letter to distinguish the marks."},"ar":{"title":"الحركات القصيرة الثلاث","oneSentence":"الفتحة تعطي صوت a قصيرًا، والكسرة صوت i، والضمة صوت u؛ وهذه أصوات لا أسماء حروف.","examples":[{"glyph":"بَ","caption":"بَ · فتحة"},{"glyph":"بِ","caption":"بِ · كسرة"},{"glyph":"بُ","caption":"بُ · ضمة"}],"mistakeTip":"انتبه إلى مكان الحركة فوق الحرف أو تحته."},"de":{"title":"Drei kurze Vokalzeichen","oneSentence":"Fatḥa ergibt kurzes a, Kasra kurzes i, Ḍamma kurzes u – das sind Laute, keine Buchstabennamen.","examples":[{"glyph":"بَ","caption":"ba · Fatha"},{"glyph":"بِ","caption":"bi · Kasra"},{"glyph":"بُ","caption":"bu · Damma"}],"mistakeTip":"Achte auf die Stellung des Zeichens ober- oder unterhalb des Buchstabens."},"fr":{"title":"Trois voyelles brèves","oneSentence":"La fatḥa donne a bref, la kasra i bref et la ḍamma u bref : ce sont des sons, pas des noms de lettres.","examples":[{"glyph":"بَ","caption":"ba · fatḥa"},{"glyph":"بِ","caption":"bi · kasra"},{"glyph":"بُ","caption":"bu · ḍamma"}],"mistakeTip":"Observe si le signe se trouve au-dessus ou au-dessous de la lettre."}}},"arabic-harakat-02":{"id":"arabic-harakat-02","reviewFlag":"ba-short-syllables","locale":{"tr":{"title":"Be ile üç kısa hece","oneSentence":"ب harfi üstünle be, esreyle bi, ötreyle bü okunur. بَ hecesi harfin adı gibi “be” okunur ama kısadır.","examples":[{"glyph":"بَ","caption":"be · kısa e"},{"glyph":"بِ","caption":"bi · kısa i"},{"glyph":"بُ","caption":"bü · kısa ü"}],"mistakeTip":"Be harfinin ismini, harekeli hecenin okunuşuyla karıştırma."},"en":{"title":"Three short syllables with Bā","oneSentence":"With fatḥa بَ is ba; with kasra بِ is bi; with ḍamma بُ is bu.","examples":[{"glyph":"بَ","caption":"ba · short a"},{"glyph":"بِ","caption":"bi · short i"},{"glyph":"بُ","caption":"bu · short u"}],"mistakeTip":"The name of the letter differs from the syllable sound."},"ar":{"title":"ثلاثة مقاطع قصيرة بالباء","oneSentence":"تُقرأ بَ بصوت ba، وبِ بصوت bi، وبُ بصوت bu مع الحركات المناسبة.","examples":[{"glyph":"بَ","caption":"بَ · فتحة"},{"glyph":"بِ","caption":"بِ · كسرة"},{"glyph":"بُ","caption":"بُ · ضمة"}],"mistakeTip":"اسم الباء ليس هو صوت المقطع مع الحركة."},"de":{"title":"Drei kurze Silben mit Bā","oneSentence":"Mit Fatḥa liest man بَ als ba, mit Kasra بِ als bi und mit Ḍamma بُ als bu.","examples":[{"glyph":"بَ","caption":"ba · kurzes a"},{"glyph":"بِ","caption":"bi · kurzes i"},{"glyph":"بُ","caption":"bu · kurzes u"}],"mistakeTip":"Der Buchstabenname ist nicht dasselbe wie sein Silbenlaut."},"fr":{"title":"Trois syllabes brèves avec Bā","oneSentence":"Avec la fatḥa, بَ se lit ba ; avec la kasra بِ se lit bi ; avec la ḍamma بُ se lit bu.","examples":[{"glyph":"بَ","caption":"ba · a bref"},{"glyph":"بِ","caption":"bi · i bref"},{"glyph":"بُ","caption":"bu · u bref"}],"mistakeTip":"Le nom de la lettre est différent du son de la syllabe."}}},"arabic-harakat-03":{"id":"arabic-harakat-03","reviewFlag":"ta-short-syllables","locale":{"tr":{"title":"Te ile üç kısa hece","oneSentence":"تَ te, تِ ti, تُ tü okunur. Aynı harf, harekeye göre farklı kısa ses alır.","examples":[{"glyph":"تَ","caption":"te · üstün"},{"glyph":"تِ","caption":"ti · esre"},{"glyph":"تُ","caption":"tü · ötre"}],"mistakeTip":"Noktalara değil, hecenin harekesine bakarak sesi seç."},"en":{"title":"Three short syllables with Tā","oneSentence":"تَ is ta, تِ is ti, and تُ is tu. The same consonant gets a different short vowel.","examples":[{"glyph":"تَ","caption":"ta · fatḥa"},{"glyph":"تِ","caption":"ti · kasra"},{"glyph":"تُ","caption":"tu · ḍamma"}],"mistakeTip":"Choose the syllable by its vowel mark, not by the consonant dots."},"ar":{"title":"ثلاثة مقاطع قصيرة بالتاء","oneSentence":"تَ تُقرأ ta، وتِ تُقرأ ti، وتُ تُقرأ tu؛ تتغيّر الحركة ويبقى الحرف تاءً.","examples":[{"glyph":"تَ","caption":"تَ · فتحة"},{"glyph":"تِ","caption":"تِ · كسرة"},{"glyph":"تُ","caption":"تُ · ضمة"}],"mistakeTip":"اختر الصوت بحسب الحركة، لا بحسب نقطتي التاء."},"de":{"title":"Drei kurze Silben mit Tā","oneSentence":"تَ heißt ta, تِ ti und تُ tu. Ein Buchstabe mit drei verschiedenen kurzen Vokalen.","examples":[{"glyph":"تَ","caption":"ta · Fatha"},{"glyph":"تِ","caption":"ti · Kasra"},{"glyph":"تُ","caption":"tu · Damma"}],"mistakeTip":"Erkenne den Laut an der Vokalmarke, nicht an den Punkten des Tā."},"fr":{"title":"Trois syllabes brèves avec Tā","oneSentence":"تَ se lit ta, تِ ti et تُ tu. Une consonne prend trois voyelles brèves différentes.","examples":[{"glyph":"تَ","caption":"ta · fatḥa"},{"glyph":"تِ","caption":"ti · kasra"},{"glyph":"تُ","caption":"tu · ḍamma"}],"mistakeTip":"Identifie la voyelle grâce au signe, non aux deux points du Tā."}}},"arabic-reading-sukun-01":{"id":"arabic-reading-sukun-01","reviewFlag":"sukun-no-following-vowel","locale":{"tr":{"title":"Cezim (sükûn): harekesiz harf","oneSentence":"Cezim (ْ), harften sonra kısa ünlü (e/a, i, ü/u) olmadığını gösterir. Okumada önceki sesle birleştirilir.","examples":[{"glyph":"بْ","caption":"b · cezimli"},{"glyph":"تْ","caption":"t · cezimli"},{"glyph":"مْ","caption":"m · cezimli"}],"mistakeTip":"بْ tek başına 'be' hecesi değildir; çevresindeki sesle okunur."},"en":{"title":"Sukūn: no short vowel follows","oneSentence":"Sukūn (ْ) marks a consonant without a following short a, i or u. Read it together with the context.","examples":[{"glyph":"بْ","caption":"b · sukūn"},{"glyph":"تْ","caption":"t · sukūn"},{"glyph":"مْ","caption":"m · sukūn"}],"mistakeTip":"بْ alone is not the syllable ba; it needs surrounding sounds."},"ar":{"title":"السكون: حرف بلا حركة","oneSentence":"يدلّ السكون (ْ) على عدم وجود حركة قصيرة بعد الحرف، ويُقرأ الحرف ضمن المقطع مع ما قبله.","examples":[{"glyph":"بْ","caption":"بْ · سكون"},{"glyph":"تْ","caption":"تْ · سكون"},{"glyph":"مْ","caption":"مْ · سكون"}],"mistakeTip":"الباء الساكنة ليست مقطع «بَ» ولا تُقرأ وحدها بحركة."},"de":{"title":"Sukūn: kein kurzer Vokal","oneSentence":"Sukūn (ْ) zeigt an, dass nach dem Konsonanten kein kurzes a, i oder u folgt. Lies ihn im Zusammenhang.","examples":[{"glyph":"بْ","caption":"b · Sukūn"},{"glyph":"تْ","caption":"t · Sukūn"},{"glyph":"مْ","caption":"m · Sukūn"}],"mistakeTip":"بْ allein ist nicht die Silbe ba; der Laut gehört zum Kontext."},"fr":{"title":"Sukūn : sans voyelle brève","oneSentence":"Le sukūn (ْ) indique qu'aucune voyelle brève ne suit la consonne. On la lit avec le contexte.","examples":[{"glyph":"بْ","caption":"b · sukūn"},{"glyph":"تْ","caption":"t · sukūn"},{"glyph":"مْ","caption":"m · sukūn"}],"mistakeTip":"بْ seul n'est pas la syllabe ba ; la consonne se lit dans son contexte."}}},"arabic-reading-shadda-01":{"id":"arabic-reading-shadda-01","reviewFlag":"gemination-vs-vowel-length","locale":{"tr":{"title":"Şedde: çift okunan ünsüz","oneSentence":"Şedde (ّ), ünsüzün iki kez/kuvvetlendirilerek okunduğunu gösterir. Hareke, kısa ünlüyü belirler.","examples":[{"glyph":"بَّ","caption":"bb + e"},{"glyph":"بِّ","caption":"bb + i"},{"glyph":"بُّ","caption":"bb + ü"}],"mistakeTip":"Şedde ünlüyü uzatmaz; ünsüzü çiftleştirir. Örnekler kelime içinde okunur."},"en":{"title":"Shadda: doubled consonant","oneSentence":"Shadda (ّ) marks a doubled consonant. The other vowel mark decides the short vowel after it.","examples":[{"glyph":"بَّ","caption":"bb + a"},{"glyph":"بِّ","caption":"bb + i"},{"glyph":"بُّ","caption":"bb + u"}],"mistakeTip":"Shadda doubles the consonant, not the vowel. Read these in a word."},"ar":{"title":"الشدة: تضعيف الحرف","oneSentence":"الشدة (ّ) تعني تضعيف الحرف الساكن والمتحرك، وتحدد الحركة صوت الحركة القصيرة بعده.","examples":[{"glyph":"بَّ","caption":"بَّ · فتح"},{"glyph":"بِّ","caption":"بِّ · كسر"},{"glyph":"بُّ","caption":"بُّ · ضم"}],"mistakeTip":"الشدة تضعّف الحرف ولا تمدّ الحركة؛ تُقرأ الأمثلة في سياق كلمة."},"de":{"title":"Schadda: verdoppelter Konsonant","oneSentence":"Schadda (ّ) kennzeichnet einen doppelten Konsonanten. Die Vokalmarke bestimmt den kurzen Vokal.","examples":[{"glyph":"بَّ","caption":"bb + a"},{"glyph":"بِّ","caption":"bb + i"},{"glyph":"بُّ","caption":"bb + u"}],"mistakeTip":"Schadda verdoppelt den Konsonanten, nicht den Vokal; die Beispiele gehören in ein Wort."},"fr":{"title":"Shadda : consonne redoublée","oneSentence":"La shadda (ّ) marque le redoublement de la consonne ; le signe vocalique donne la voyelle brève.","examples":[{"glyph":"بَّ","caption":"bb + a"},{"glyph":"بِّ","caption":"bb + i"},{"glyph":"بُّ","caption":"bb + u"}],"mistakeTip":"La shadda double la consonne, pas la voyelle ; lis ces signes dans un mot."}}},"arabic-reading-madd-01":{"id":"arabic-reading-madd-01","reviewFlag":"long-vowels-basic-madd","locale":{"tr":{"title":"Med: sesi uzatma","oneSentence":"بَ kısa be'dir; بَا uzun bâ'dır. ي ve و ile de uygun harekede uzun î ve û okunur.","examples":[{"glyph":"بَا","caption":"bâ · uzun a"},{"glyph":"بِي","caption":"bî · uzun i"},{"glyph":"بُو","caption":"bû · uzun u"}],"mistakeTip":"Uzun ses ile şeddeyi karıştırma: med ünlüyü uzatır, şedde ünsüzü çiftler."},"en":{"title":"Madd: lengthen the vowel","oneSentence":"بَ is short ba, but بَا is long bā. Long ī and ū use yā and wāw with matching short vowels.","examples":[{"glyph":"بَا","caption":"bā · long a"},{"glyph":"بِي","caption":"bī · long i"},{"glyph":"بُو","caption":"bū · long u"}],"mistakeTip":"Madd lengthens vowels; shadda doubles consonants. They are different."},"ar":{"title":"المدّ: إطالة الصوت","oneSentence":"بَ صوت قصير، أما بَا فصوت طويل. وتأتي الياء للمدّ بالياء والواو للمدّ بالواو.","examples":[{"glyph":"بَا","caption":"بَا · ألف المد"},{"glyph":"بِي","caption":"بِي · ياء المد"},{"glyph":"بُو","caption":"بُو · واو المد"}],"mistakeTip":"المدّ يطيل صوت الحركة، أما الشدة فتُضعّف الحرف."},"de":{"title":"Madd: den Vokal verlängern","oneSentence":"بَ ist ein kurzes ba, بَا ein langes bā. Mit Yā und Wāw entstehen bei passender Vokalmarke ī und ū.","examples":[{"glyph":"بَا","caption":"bā · langes a"},{"glyph":"بِي","caption":"bī · langes i"},{"glyph":"بُو","caption":"bū · langes u"}],"mistakeTip":"Madd verlängert den Vokal; Schadda verdoppelt den Konsonanten."},"fr":{"title":"Madd : allonger la voyelle","oneSentence":"بَ est un ba bref, بَا un bā long. Yā et wāw servent aux voyelles longues ī et ū avec les bons signes.","examples":[{"glyph":"بَا","caption":"bā · a long"},{"glyph":"بِي","caption":"bī · i long"},{"glyph":"بُو","caption":"bū · u long"}],"mistakeTip":"Le madd allonge la voyelle ; la shadda redouble la consonne."}}},"arabic-word-syllables-01":{"id":"arabic-word-syllables-01","reviewFlag":"joining-real-words","locale":{"tr":{"title":"Hecelerden kelime kur","oneSentence":"Arapça sağdan sola okunur. Heceleri sırasıyla birleştirerek gerçek bir kelime elde et.","examples":[{"glyph":"هُوَ","caption":"هُوَ: hü-ve"},{"glyph":"خَلَقَ","caption":"خَلَقَ: ha-le-ka"},{"glyph":"قَالَ","caption":"قَالَ: kâ-le"}],"mistakeTip":"Harfin harekesini atlama; قَالَ içindeki uzun â sesini kısa a/e ile karıştırma."},"en":{"title":"Build a word from syllables","oneSentence":"Read from right to left. Join the marked parts in order to form an actual word.","examples":[{"glyph":"هُوَ","caption":"هُوَ: hu-wa"},{"glyph":"خَلَقَ","caption":"خَلَقَ: kha-la-qa"},{"glyph":"قَالَ","caption":"قَالَ: qā-la"}],"mistakeTip":"Keep each vowel mark; the long ā in قَالَ is not the same as a short a."},"ar":{"title":"ركّب كلمة من المقاطع","oneSentence":"اقرأ من اليمين إلى اليسار، واجمع المقاطع المَضبوطة لتكوين كلمة صحيحة.","examples":[{"glyph":"هُوَ","caption":"هُوَ: هُـ + وَ"},{"glyph":"خَلَقَ","caption":"خَلَقَ: خَـ + لَـ + قَ"},{"glyph":"قَالَ","caption":"قَالَ: قَا + لَ"}],"mistakeTip":"لا تُسقط الحركات، وانتبه إلى المدّ في قَالَ."},"de":{"title":"Aus Silben ein Wort bilden","oneSentence":"Lies von rechts nach links. Verbinde die vokalisierten Teile in der richtigen Reihenfolge zu einem Wort.","examples":[{"glyph":"هُوَ","caption":"هُوَ: hu-wa"},{"glyph":"خَلَقَ","caption":"خَلَقَ: kha-la-qa"},{"glyph":"قَالَ","caption":"قَالَ: qā-la"}],"mistakeTip":"Achte auf die Vokalzeichen; das lange ā in قَالَ ist kein kurzes a."},"fr":{"title":"Former un mot avec des syllabes","oneSentence":"Lis de droite à gauche et assemble les segments vocalisés dans l’ordre pour former un vrai mot.","examples":[{"glyph":"هُوَ","caption":"هُوَ : hu-wa"},{"glyph":"خَلَقَ","caption":"خَلَقَ : kha-la-qa"},{"glyph":"قَالَ","caption":"قَالَ : qā-la"}],"mistakeTip":"Respecte les voyelles brèves et distingue le ā long dans قَالَ."}}},"arabic-word-words-01":{"id":"arabic-word-words-01","reviewFlag":"word-building","locale":{"tr":{"title":"Kelimeyi adım adım oku","oneSentence":"Önce üstün, esre, ötre ve cezmi tanı. Sonra işaretli parçaları birleştirerek kelimeyi tamamla.","examples":[{"glyph":"قُلْ","caption":"قُلْ · kul"},{"glyph":"لَمْ","caption":"لَمْ · lem"},{"glyph":"بِسْمِ","caption":"بِسْمِ · bismi"}],"mistakeTip":"Cezimli harfe yeni bir sesli harf ekleme; قُلْ, kulü diye okunmaz."},"en":{"title":"Read each part of the word","oneSentence":"Spot each short vowel or sukūn, then put the written parts together in the correct order.","examples":[{"glyph":"قُلْ","caption":"قُلْ · qul"},{"glyph":"لَمْ","caption":"لَمْ · lam"},{"glyph":"بِسْمِ","caption":"بِسْمِ · bismi"}],"mistakeTip":"A final sukūn does not add another vowel; قُلْ is not qulu."},"ar":{"title":"اقرأ أجزاء الكلمة بالتتابع","oneSentence":"حدّد الحركات والسكون أولًا، ثم اجمع الأجزاء المكتوبة بالترتيب الصحيح.","examples":[{"glyph":"قُلْ","caption":"قُلْ · قُ + لْ"},{"glyph":"لَمْ","caption":"لَمْ · لَ + مْ"},{"glyph":"بِسْمِ","caption":"بِسْمِ · بِ + سْ + مِ"}],"mistakeTip":"لا تُضِف حركة إلى الحرف الساكن؛ قُلْ ليست قُلُ."},"de":{"title":"Ein Wort Schritt für Schritt lesen","oneSentence":"Erkenne erst die kurzen Vokale und das Sukūn. Setze dann die Wortteile richtig zusammen.","examples":[{"glyph":"قُلْ","caption":"قُلْ · qul"},{"glyph":"لَمْ","caption":"لَمْ · lam"},{"glyph":"بِسْمِ","caption":"بِسْمِ · bismi"}],"mistakeTip":"Ein Sukūn fügt keinen neuen Vokal hinzu: قُلْ heißt nicht qulu."},"fr":{"title":"Lire le mot étape par étape","oneSentence":"Repère les voyelles brèves et le sukūn, puis assemble les éléments écrits dans le bon ordre.","examples":[{"glyph":"قُلْ","caption":"قُلْ · qul"},{"glyph":"لَمْ","caption":"لَمْ · lam"},{"glyph":"بِسْمِ","caption":"بِسْمِ · bismi"}],"mistakeTip":"Le sukūn n’ajoute pas de voyelle : قُلْ ne se lit pas qulu."}}},"arabic-word-quran-01":{"id":"arabic-word-quran-01","reviewFlag":"quran-word-spotting","locale":{"tr":{"title":"Ayetin içinde kelimeyi bul","oneSentence":"Bir kelimeyi tek başına tanıdıktan sonra ayetteki aynı yazılışı aramayı öğren.","examples":[{"glyph":"قُلْ","caption":"قُلْ · İhlâs 112:1"},{"glyph":"هُوَ","caption":"هُوَ · İhlâs 112:1"},{"glyph":"بِسْمِ","caption":"بِسْمِ · Fâtiha 1:1"}],"mistakeTip":"Benzer harfleri tahmin etme; noktaları ve harekeleri de karşılaştır."},"en":{"title":"Find the word in a verse","oneSentence":"First recognize the word on its own, then locate the exact Arabic spelling in a verse.","examples":[{"glyph":"قُلْ","caption":"قُلْ · 112:1"},{"glyph":"هُوَ","caption":"هُوَ · 112:1"},{"glyph":"بِسْمِ","caption":"بِسْمِ · 1:1"}],"mistakeTip":"Do not guess from the shape alone: check the dots and vowel marks."},"ar":{"title":"اعثر على الكلمة في الآية","oneSentence":"تعرّف الكلمة أولًا منفردة، ثم ابحث عن رسمها العربي نفسه داخل الآية.","examples":[{"glyph":"قُلْ","caption":"قُلْ · الإخلاص ١"},{"glyph":"هُوَ","caption":"هُوَ · الإخلاص ١"},{"glyph":"بِسْمِ","caption":"بِسْمِ · الفاتحة ١"}],"mistakeTip":"لا تعتمد على التشابه الشكلي فقط؛ دقّق في النقاط والحركات."},"de":{"title":"Ein Wort im Vers finden","oneSentence":"Erkenne das Wort zuerst einzeln und finde dann seine genaue arabische Schreibweise im Vers.","examples":[{"glyph":"قُلْ","caption":"قُلْ · 112:1"},{"glyph":"هُوَ","caption":"هُوَ · 112:1"},{"glyph":"بِسْمِ","caption":"بِسْمِ · 1:1"}],"mistakeTip":"Vergleiche nicht nur die Umrisse, sondern auch Punkte und Vokalzeichen."},"fr":{"title":"Repérer un mot dans un verset","oneSentence":"Reconnais d’abord le mot isolé, puis retrouve sa graphie arabe exacte dans le verset.","examples":[{"glyph":"قُلْ","caption":"قُلْ · 112:1"},{"glyph":"هُوَ","caption":"هُوَ · 112:1"},{"glyph":"بِسْمِ","caption":"بِسْمِ · 1:1"}],"mistakeTip":"Vérifie aussi les points et les voyelles, pas seulement la silhouette."}}},"arabic-listen-syllables-01":{"id":"arabic-listen-syllables-01","reviewFlag":"audio-unavailable-until-reviewed","locale":{"tr":{"title":"Heceleri işiterek ayırt etme","oneSentence":"Bu derste üstünlü, esreli ve ötreli heceler ayırt edilir. Ses kayıtları doğrulanana kadar dinleme sınavı kilitlidir.","examples":[{"glyph":"بَ","caption":"بَ · be"},{"glyph":"بِ","caption":"بِ · bi"},{"glyph":"بُ","caption":"بُ · bü"}],"mistakeTip":"Harf adını hece okunuşuyla karıştırma. Bu üç örneğin onaylı sesi henüz yok."},"en":{"title":"Distinguish spoken syllables","oneSentence":"This lesson will compare ba, bi and bu by sound. Listening stays locked until all recordings are reviewed.","examples":[{"glyph":"بَ","caption":"بَ · ba"},{"glyph":"بِ","caption":"بِ · bi"},{"glyph":"بُ","caption":"بُ · bu"}],"mistakeTip":"Letter names are not syllable pronunciations. Approved clips are not available yet."},"ar":{"title":"ميّز المقاطع المسموعة","oneSentence":"ستُقارِن هنا بين بَ وبِ وبُ سماعيًّا. يُفتح التدريب بعد اعتماد التسجيلات.","examples":[{"glyph":"بَ","caption":"بَ · بَاء مفتوحة"},{"glyph":"بِ","caption":"بِ · بَاء مكسورة"},{"glyph":"بُ","caption":"بُ · بَاء مضمومة"}],"mistakeTip":"اسم الحرف ليس صوته مع الحركة. التسجيلات المراجَعة غير متوفرة بعد."},"de":{"title":"Gesprochene Silben unterscheiden","oneSentence":"Hier werden ba, bi und bu gehört und unterschieden. Bis zur Freigabe der Aufnahmen bleibt die Übung gesperrt.","examples":[{"glyph":"بَ","caption":"بَ · ba"},{"glyph":"بِ","caption":"بِ · bi"},{"glyph":"بُ","caption":"بُ · bu"}],"mistakeTip":"Der Buchstabenname ist nicht die Silbe. Geprüfte Aufnahmen fehlen noch."},"fr":{"title":"Distinguer les syllabes à l’oreille","oneSentence":"Cet exercice compare ba, bi et bu à l’écoute. Il reste verrouillé tant que les enregistrements ne sont pas validés.","examples":[{"glyph":"بَ","caption":"بَ · ba"},{"glyph":"بِ","caption":"بِ · bi"},{"glyph":"بُ","caption":"بُ · bu"}],"mistakeTip":"Le nom de la lettre n’est pas la syllabe. Les extraits validés sont indisponibles."}}},"arabic-listen-words-01":{"id":"arabic-listen-words-01","reviewFlag":"audio-unavailable-until-reviewed","locale":{"tr":{"title":"Kısa kelimeleri işiterek tanı","oneSentence":"Bu derste kısa kelimeler dinlenip doğru yazılışla eşleştirilecek. Onaylı ses yoksa ders kapalı kalır.","examples":[{"glyph":"قُلْ","caption":"قُلْ · kul"},{"glyph":"هُوَ","caption":"هُوَ · hüve"},{"glyph":"لَمْ","caption":"لَمْ · lem"}],"mistakeTip":"Sure kıraatını tek kelimelik kayıt yerine kullanma; bu örneklerin ses onayı bekleniyor."},"en":{"title":"Recognize short spoken words","oneSentence":"Match a heard word to its Arabic spelling. This practice remains locked until the isolated clips are approved.","examples":[{"glyph":"قُلْ","caption":"قُلْ · qul"},{"glyph":"هُوَ","caption":"هُوَ · huwa"},{"glyph":"لَمْ","caption":"لَمْ · lam"}],"mistakeTip":"A complete recitation is not a verified isolated-word clip; recordings are pending."},"ar":{"title":"تعرّف الكلمات القصيرة بالسماع","oneSentence":"ستصل الكلمة المسموعة بكتابتها العربية بعد اعتماد تسجيل كل كلمة منفردة.","examples":[{"glyph":"قُلْ","caption":"قُلْ · قُلْ"},{"glyph":"هُوَ","caption":"هُوَ · هُوَ"},{"glyph":"لَمْ","caption":"لَمْ · لَمْ"}],"mistakeTip":"لا نستخدم تلاوة السورة بدل تسجيل كلمة مستقلّ ومراجَع."},"de":{"title":"Kurze gesprochene Wörter erkennen","oneSentence":"Ordne das gehörte Wort der arabischen Schreibweise zu. Geprüfte Einzelaufnahmen sind Voraussetzung.","examples":[{"glyph":"قُلْ","caption":"قُلْ · qul"},{"glyph":"هُوَ","caption":"هُوَ · huwa"},{"glyph":"لَمْ","caption":"لَمْ · lam"}],"mistakeTip":"Eine Surenrezitation ersetzt keine freigegebene Einzelwortaufnahme."},"fr":{"title":"Reconnaître de courts mots à l’écoute","oneSentence":"Associe un mot entendu à son écriture arabe. L’exercice reste fermé sans extraits isolés validés.","examples":[{"glyph":"قُلْ","caption":"قُلْ · qul"},{"glyph":"هُوَ","caption":"هُوَ · huwa"},{"glyph":"لَمْ","caption":"لَمْ · lam"}],"mistakeTip":"Une récitation complète ne remplace pas l’enregistrement vérifié d’un seul mot."}}},"arabic-meaning-gloss-01":{"id":"arabic-meaning-gloss-01","reviewFlag":"contextual-word-gloss","locale":{"tr":{"title":"Kelimenin temel anlamını bul","oneSentence":"Kelimeleri İhlâs 112:1 bağlamında incele. Bu kısa karşılıklar tam bir meal veya tefsir değildir.","examples":[{"glyph":"قُلْ","caption":"قُلْ · De!"},{"glyph":"هُوَ","caption":"هُوَ · O"},{"glyph":"ٱللَّهُ","caption":"ٱللَّهُ · Allah"}],"mistakeTip":"Arapça kelimenin anlamı cümledeki görevine bağlı olabilir; kısa karşılığı tefsir sanma."},"en":{"title":"Find the basic word meaning","oneSentence":"Study words in the context of Al-Ikhlas 112:1. These brief glosses are not a full translation or exegesis.","examples":[{"glyph":"قُلْ","caption":"قُلْ · Say!"},{"glyph":"هُوَ","caption":"هُوَ · He"},{"glyph":"ٱللَّهُ","caption":"ٱللَّهُ · Allah"}],"mistakeTip":"A short gloss is not the whole verse meaning; always keep the context."},"ar":{"title":"افهم معنى الكلمة في سياقها","oneSentence":"تعرّف الكلمات ضمن سياق الإخلاص ١١٢:١. هذه شروح مختصرة وليست تفسيرًا كاملًا.","examples":[{"glyph":"قُلْ","caption":"قُلْ · فعل أمر"},{"glyph":"هُوَ","caption":"هُوَ · ضمير"},{"glyph":"ٱللَّهُ","caption":"ٱللَّهُ · اسم الجلالة"}],"mistakeTip":"لا تخلط بين الشرح الوجيز للفظ والتفسير الكامل للآية."},"de":{"title":"Die Grundbedeutung erkennen","oneSentence":"Lerne Wörter im Kontext von Sure 112:1. Die kurzen Wortglossen sind keine vollständige Übersetzung oder Exegese.","examples":[{"glyph":"قُلْ","caption":"قُلْ · Sag!"},{"glyph":"هُوَ","caption":"هُوَ · Er"},{"glyph":"ٱللَّهُ","caption":"ٱللَّهُ · Allah"}],"mistakeTip":"Eine Wortglosse ersetzt nicht die Bedeutung des ganzen Verses."},"fr":{"title":"Comprendre le sens de base","oneSentence":"Étudie ces mots dans le contexte de la sourate 112:1. Ce sont des gloses, pas une traduction ou exégèse complète.","examples":[{"glyph":"قُلْ","caption":"قُلْ · Dis !"},{"glyph":"هُوَ","caption":"هُوَ · Il"},{"glyph":"ٱللَّهُ","caption":"ٱللَّهُ · Allah"}],"mistakeTip":"Une glose isolée ne restitue pas tout le sens d’un verset."}}},"arabic-meaning-role-01":{"id":"arabic-meaning-role-01","reviewFlag":"grammatical-role","locale":{"tr":{"title":"Kelimenin cümledeki görevini tanı","oneSentence":"Aynı ayette sözcüklerin farklı görevlerini ayırt et: emir fiili, zamir ve özel isim.","examples":[{"glyph":"قُلْ","caption":"قُلْ · Emir fiili"},{"glyph":"هُوَ","caption":"هُوَ · Zamir"},{"glyph":"ٱللَّهُ","caption":"ٱللَّهُ · Özel isim"}],"mistakeTip":"Kelimenin anlamını, dil bilgisi görevinden ayrı düşün; ikisi aynı şey değildir."},"en":{"title":"Identify grammatical roles","oneSentence":"In one verse, distinguish an imperative verb, a pronoun and a proper name.","examples":[{"glyph":"قُلْ","caption":"قُلْ · Imperative"},{"glyph":"هُوَ","caption":"هُوَ · Pronoun"},{"glyph":"ٱللَّهُ","caption":"ٱللَّهُ · Proper name"}],"mistakeTip":"Meaning and grammatical role are different questions."},"ar":{"title":"تعرّف الوظيفة النحوية","oneSentence":"ميّز في الآية نفسها بين فعل الأمر والضمير واسم العَلَم.","examples":[{"glyph":"قُلْ","caption":"قُلْ · فعل أمر"},{"glyph":"هُوَ","caption":"هُوَ · ضمير"},{"glyph":"ٱللَّهُ","caption":"ٱللَّهُ · اسم عَلَم"}],"mistakeTip":"المعنى المعجمي للكلمة غير وظيفتها النحوية."},"de":{"title":"Die grammatische Funktion bestimmen","oneSentence":"Unterscheide im selben Vers Imperativverb, Pronomen und Eigennamen.","examples":[{"glyph":"قُلْ","caption":"قُلْ · Imperativ"},{"glyph":"هُوَ","caption":"هُوَ · Pronomen"},{"glyph":"ٱللَّهُ","caption":"ٱللَّهُ · Eigenname"}],"mistakeTip":"Wortbedeutung und grammatische Funktion sind nicht dasselbe."},"fr":{"title":"Repérer la fonction grammaticale","oneSentence":"Distingue dans le même verset le verbe à l’impératif, le pronom et le nom propre.","examples":[{"glyph":"قُلْ","caption":"قُلْ · Impératif"},{"glyph":"هُوَ","caption":"هُوَ · Pronom"},{"glyph":"ٱللَّهُ","caption":"ٱللَّهُ · Nom propre"}],"mistakeTip":"Le sens d’un mot et sa fonction grammaticale ne sont pas identiques."}}},"arabic-meaning-order-01":{"id":"arabic-meaning-order-01","reviewFlag":"verse-sequence","locale":{"tr":{"title":"Ayet kelimelerini sırala","oneSentence":"Kelimeleri özgün Arapça ayetteki sıraya diz. Çeviri sırasına göre düzenleme.","examples":[{"glyph":"قُلْ هُوَ ٱللَّهُ أَحَدٌ","caption":"İhlâs 112:1"},{"glyph":"ٱللَّهُ ٱلصَّمَدُ","caption":"İhlâs 112:2"},{"glyph":"بِسْمِ ٱللَّهِ ٱلرَّحْمَـٰنِ ٱلرَّحِيمِ","caption":"Fâtiha 1:1"}],"mistakeTip":"Arapça kelime sırasını Türkçe cümle düzeniyle değiştirme."},"en":{"title":"Order the words of a verse","oneSentence":"Rebuild each verse in its original Arabic word order, not the order of its English gloss.","examples":[{"glyph":"قُلْ هُوَ ٱللَّهُ أَحَدٌ","caption":"Al-Ikhlas 112:1"},{"glyph":"ٱللَّهُ ٱلصَّمَدُ","caption":"Al-Ikhlas 112:2"},{"glyph":"بِسْمِ ٱللَّهِ ٱلرَّحْمَـٰنِ ٱلرَّحِيمِ","caption":"Al-Fatiha 1:1"}],"mistakeTip":"Do not rearrange Quranic wording to match an English translation."},"ar":{"title":"رتّب كلمات الآية","oneSentence":"رتّب الكلمات كما وردت في النص العربي، ولا تتبع ترتيب الترجمة.","examples":[{"glyph":"قُلْ هُوَ ٱللَّهُ أَحَدٌ","caption":"الإخلاص ١١٢:١"},{"glyph":"ٱللَّهُ ٱلصَّمَدُ","caption":"الإخلاص ١١٢:٢"},{"glyph":"بِسْمِ ٱللَّهِ ٱلرَّحْمَـٰنِ ٱلرَّحِيمِ","caption":"الفاتحة ١:١"}],"mistakeTip":"لا تغيّر ترتيب كلمات الآية لتوافق الشرح."},"de":{"title":"Wörter eines Verses ordnen","oneSentence":"Stelle die originale arabische Wortfolge wieder her, ohne die deutsche Übersetzung nachzuahmen.","examples":[{"glyph":"قُلْ هُوَ ٱللَّهُ أَحَدٌ","caption":"Al-Ichlas 112:1"},{"glyph":"ٱللَّهُ ٱلصَّمَدُ","caption":"Al-Ichlas 112:2"},{"glyph":"بِسْمِ ٱللَّهِ ٱلرَّحْمَـٰنِ ٱلرَّحِيمِ","caption":"Al-Fatiha 1:1"}],"mistakeTip":"Die Reihenfolge der Übersetzung ist nicht die Wortfolge des Verses."},"fr":{"title":"Ordonner les mots du verset","oneSentence":"Retrouve l'ordre arabe original, sans suivre l'ordre des mots français.","examples":[{"glyph":"قُلْ هُوَ ٱللَّهُ أَحَدٌ","caption":"Al-Ikhlâs 112:1"},{"glyph":"ٱللَّهُ ٱلصَّمَدُ","caption":"Al-Ikhlâs 112:2"},{"glyph":"بِسْمِ ٱللَّهِ ٱلرَّحْمَـٰنِ ٱلرَّحِيمِ","caption":"Al-Fâtiha 1:1"}],"mistakeTip":"Ne modifie pas la succession des mots arabes pour suivre le français."}}},"arabic-phrase-vocab-01":{"id":"arabic-phrase-vocab-01","reviewFlag":"quran-word-gloss","locale":{"tr":{"title":"Kur'an kelimelerinin temel anlamı","oneSentence":"Kelimeleri ayet bağlamıyla öğren; kısa sözlük karşılığı tam meal değildir.","examples":[{"glyph":"بِسْمِ","caption":"adıyla"},{"glyph":"ٱلْحَمْدُ","caption":"hamd, övgü"},{"glyph":"لَمْ","caption":"geçmişi olumsuzlar"}],"mistakeTip":"لَمْ tek başına geçmiş zaman fiili değildir; ardından fiil gelir."},"en":{"title":"Basic Quranic vocabulary","oneSentence":"Learn brief word meanings in context; a single gloss is not a full verse translation.","examples":[{"glyph":"بِسْمِ","caption":"in the name of"},{"glyph":"ٱلْحَمْدُ","caption":"praise"},{"glyph":"لَمْ","caption":"negates a past action"}],"mistakeTip":"لَمْ is a particle followed by a verb, not a past-tense verb."},"ar":{"title":"مفردات قرآنية أساسية","oneSentence":"تعرّف معنى الكلمة باختصار في سياقها؛ لا تعدّه ترجمة كاملة للآية.","examples":[{"glyph":"بِسْمِ","caption":"باسم"},{"glyph":"ٱلْحَمْدُ","caption":"الحمد والثناء"},{"glyph":"لَمْ","caption":"حرف نفي وجزم"}],"mistakeTip":"لَمْ حرف يدخل على المضارع وليس فعلًا ماضيًا."},"de":{"title":"Grundwortschatz des Korans","oneSentence":"Lerne kurze Worterklärungen im Verskontext; sie sind keine vollständige Übersetzung.","examples":[{"glyph":"بِسْمِ","caption":"im Namen von"},{"glyph":"ٱلْحَمْدُ","caption":"Lobpreis"},{"glyph":"لَمْ","caption":"Vergangenheitsverneinung"}],"mistakeTip":"لَمْ ist eine Negationspartikel und kein Verb in der Vergangenheit."},"fr":{"title":"Vocabulaire coranique de base","oneSentence":"Apprends le sens bref des mots dans leur contexte, sans le confondre avec la traduction du verset.","examples":[{"glyph":"بِسْمِ","caption":"au nom de"},{"glyph":"ٱلْحَمْدُ","caption":"louange"},{"glyph":"لَمْ","caption":"négation du passé"}],"mistakeTip":"لَمْ est une particule, pas un verbe conjugué au passé."}}},"arabic-phrase-context-01":{"id":"arabic-phrase-context-01","reviewFlag":"short-expression-context","locale":{"tr":{"title":"Kısa ifadeyi birlikte anla","oneSentence":"Önce her kelimeyi tanı, sonra iki kelimenin bir araya gelerek oluşturduğu anlamı incele.","examples":[{"glyph":"بِسْمِ ٱللَّهِ","caption":"Allah'ın adıyla"},{"glyph":"ٱلْحَمْدُ لِلَّهِ","caption":"Hamd Allah'a"},{"glyph":"لَمْ يَلِدْ","caption":"Doğurmamıştır"}],"mistakeTip":"Olumsuzluk edatını fiilden ayırarak yorumlama."},"en":{"title":"Understand a short expression","oneSentence":"Identify the words separately, then interpret the full expression in its verse context.","examples":[{"glyph":"بِسْمِ ٱللَّهِ","caption":"In Allah's name"},{"glyph":"ٱلْحَمْدُ لِلَّهِ","caption":"Praise to Allah"},{"glyph":"لَمْ يَلِدْ","caption":"He has not begotten"}],"mistakeTip":"A negative particle and its verb must be interpreted together."},"ar":{"title":"افهم العبارة القصيرة","oneSentence":"تعرّف الألفاظ أولًا ثم افهم تركيبها معًا في سياق الآية.","examples":[{"glyph":"بِسْمِ ٱللَّهِ","caption":"باسم الله"},{"glyph":"ٱلْحَمْدُ لِلَّهِ","caption":"الحمد لله"},{"glyph":"لَمْ يَلِدْ","caption":"لم ينجب"}],"mistakeTip":"لا تفصل حرف النفي عن الفعل الذي يتبعه."},"de":{"title":"Kurze Ausdrücke verstehen","oneSentence":"Erkenne erst die einzelnen Wörter und dann ihre gemeinsame Bedeutung im Vers.","examples":[{"glyph":"بِسْمِ ٱللَّهِ","caption":"Im Namen Allahs"},{"glyph":"ٱلْحَمْدُ لِلَّهِ","caption":"Lob gebührt Allah"},{"glyph":"لَمْ يَلِدْ","caption":"Er hat nicht gezeugt"}],"mistakeTip":"Trenne die Negation nicht vom dazugehörigen Verb."},"fr":{"title":"Comprendre une courte expression","oneSentence":"Reconnais les mots un par un, puis interprète leur ensemble dans le verset.","examples":[{"glyph":"بِسْمِ ٱللَّهِ","caption":"Au nom d'Allah"},{"glyph":"ٱلْحَمْدُ لِلَّهِ","caption":"Louange à Allah"},{"glyph":"لَمْ يَلِدْ","caption":"Il n'a pas engendré"}],"mistakeTip":"Ne sépare pas la négation du verbe auquel elle se rapporte."}}},"arabic-phrase-order-01":{"id":"arabic-phrase-order-01","reviewFlag":"short-verse-order","locale":{"tr":{"title":"Kısa ayet bölümlerini sırala","oneSentence":"Kelime kartlarını sağdan sola doğru ayetteki özgün sıraya yerleştir.","examples":[{"glyph":"لَمْ يَلِدْ وَلَمْ يُولَدْ","caption":"İhlâs 112:3"},{"glyph":"ٱلْحَمْدُ لِلَّهِ رَبِّ ٱلْعَـٰلَمِينَ","caption":"Fâtiha 1:2"},{"glyph":"قُلْ أَعُوذُ بِرَبِّ ٱلنَّاسِ","caption":"Nâs 114:1"}],"mistakeTip":"وَ ve بِ gibi bağlı parçaları atlama; yazılışı ve anlamı etkilerler."},"en":{"title":"Rebuild short verse segments","oneSentence":"Put the Arabic word cards into their original right-to-left verse sequence.","examples":[{"glyph":"لَمْ يَلِدْ وَلَمْ يُولَدْ","caption":"Al-Ikhlas 112:3"},{"glyph":"ٱلْحَمْدُ لِلَّهِ رَبِّ ٱلْعَـٰلَمِينَ","caption":"Al-Fatiha 1:2"},{"glyph":"قُلْ أَعُوذُ بِرَبِّ ٱلنَّاسِ","caption":"An-Nas 114:1"}],"mistakeTip":"Keep attached conjunctions and prepositions such as وَ and بِ."},"ar":{"title":"أعِد ترتيب مقاطع الآيات","oneSentence":"رتّب البطاقات من اليمين إلى اليسار حسب ورود الكلمات في الآية.","examples":[{"glyph":"لَمْ يَلِدْ وَلَمْ يُولَدْ","caption":"الإخلاص ٣"},{"glyph":"ٱلْحَمْدُ لِلَّهِ رَبِّ ٱلْعَـٰلَمِينَ","caption":"الفاتحة ٢"},{"glyph":"قُلْ أَعُوذُ بِرَبِّ ٱلنَّاسِ","caption":"الناس ١"}],"mistakeTip":"لا تُسقط الواو أو الباء؛ فهما جزء من النص."},"de":{"title":"Kurze Versteile zusammensetzen","oneSentence":"Ordne Wortkarten von rechts nach links entsprechend dem originalen Koranvers.","examples":[{"glyph":"لَمْ يَلِدْ وَلَمْ يُولَدْ","caption":"Al-Ichlas 112:3"},{"glyph":"ٱلْحَمْدُ لِلَّهِ رَبِّ ٱلْعَـٰلَمِينَ","caption":"Al-Fatiha 1:2"},{"glyph":"قُلْ أَعُوذُ بِرَبِّ ٱلنَّاسِ","caption":"An-Nas 114:1"}],"mistakeTip":"Lass Verbindungen wie وَ und بِ nicht weg."},"fr":{"title":"Reconstituer un court verset","oneSentence":"Replace les cartes de mots dans l'ordre coranique, de droite à gauche.","examples":[{"glyph":"لَمْ يَلِدْ وَلَمْ يُولَدْ","caption":"Al-Ikhlâs 112:3"},{"glyph":"ٱلْحَمْدُ لِلَّهِ رَبِّ ٱلْعَـٰلَمِينَ","caption":"Al-Fâtiha 1:2"},{"glyph":"قُلْ أَعُوذُ بِرَبِّ ٱلنَّاسِ","caption":"An-Nâs 114:1"}],"mistakeTip":"N'oublie pas les particules liées, notamment وَ et بِ."}}},"arabic-pattern-vocabulary-01":{"id":"arabic-pattern-vocabulary-01","reviewFlag":"pattern-keywords","locale":{"tr":{"title":"Kalıplardaki anahtar kelimeler","oneSentence":"Nâs ve İhlâs surelerindeki temel kelimeleri, bir ifadeyi çözümlemeden önce tanı.","examples":[{"glyph":"ٱلنَّاسِ","caption":"İnsanlar"},{"glyph":"مَلِكِ","caption":"Hükümdar"},{"glyph":"ٱلصَّمَدُ","caption":"Samed"}],"mistakeTip":"Samed kelimesini yalnızca hükümdar olarak çevirme; anlamı ayrıdır."},"en":{"title":"Key words in Arabic patterns","oneSentence":"Recognize words from An-Nas and Al-Ikhlas before interpreting the full construction.","examples":[{"glyph":"ٱلنَّاسِ","caption":"Humankind"},{"glyph":"مَلِكِ","caption":"Sovereign"},{"glyph":"ٱلصَّمَدُ","caption":"As-Samad"}],"mistakeTip":"As-Samad is distinct from king; preserve the difference."},"ar":{"title":"الكلمات الرئيسة في التراكيب","oneSentence":"تعرّف كلمات من الناس والإخلاص قبل دراسة تركيب العبارة.","examples":[{"glyph":"ٱلنَّاسِ","caption":"الناس"},{"glyph":"مَلِكِ","caption":"صاحب الملك"},{"glyph":"ٱلصَّمَدُ","caption":"الصمد"}],"mistakeTip":"لا تخلط بين مَلِك والصمد؛ فلكل منهما دلالته."},"de":{"title":"Schlüsselwörter der Muster","oneSentence":"Erkenne Wörter aus An-Nas und Al-Ichlas, bevor du ihre Konstruktion verstehst.","examples":[{"glyph":"ٱلنَّاسِ","caption":"Menschen"},{"glyph":"مَلِكِ","caption":"Herrscher"},{"glyph":"ٱلصَّمَدُ","caption":"As-Samad"}],"mistakeTip":"As-Samad bedeutet nicht einfach König."},"fr":{"title":"Mots-clés des structures","oneSentence":"Repère les mots d'An-Nâs et d'Al-Ikhlâs avant d'interpréter leur construction.","examples":[{"glyph":"ٱلنَّاسِ","caption":"Humains"},{"glyph":"مَلِكِ","caption":"Souverain"},{"glyph":"ٱلصَّمَدُ","caption":"As-Samad"}],"mistakeTip":"As-Samad ne signifie pas simplement roi."}}},"arabic-pattern-context-01":{"id":"arabic-pattern-context-01","reviewFlag":"genitive-and-nominal","locale":{"tr":{"title":"Bağlantılı ifadeleri oku","oneSentence":"İsim tamlamasını isim cümlesinden ayırt et; edatlara ve harekelere dikkat et.","examples":[{"glyph":"بِرَبِّ ٱلنَّاسِ","caption":"İnsanların Rabbine"},{"glyph":"مَلِكِ ٱلنَّاسِ","caption":"İnsanların hükümdarı"},{"glyph":"ٱللَّهُ ٱلصَّمَدُ","caption":"Allah Samed'dir"}],"mistakeTip":"بِ edatını göz ardı etme; kelimenin cümledeki görevini etkiler."},"en":{"title":"Read connected expressions","oneSentence":"Distinguish genitive constructions from nominal sentences; watch prepositions and vowel endings.","examples":[{"glyph":"بِرَبِّ ٱلنَّاسِ","caption":"Lord of humankind"},{"glyph":"مَلِكِ ٱلنَّاسِ","caption":"King of humankind"},{"glyph":"ٱللَّهُ ٱلصَّمَدُ","caption":"Allah, As-Samad"}],"mistakeTip":"The preposition بِ affects the phrase's grammatical role."},"ar":{"title":"افهم التراكيب المتصلة","oneSentence":"ميّز الإضافة من الجملة الاسمية وانتبه إلى حروف الجر والحركات.","examples":[{"glyph":"بِرَبِّ ٱلنَّاسِ","caption":"برب الناس"},{"glyph":"مَلِكِ ٱلنَّاسِ","caption":"ملك الناس"},{"glyph":"ٱللَّهُ ٱلصَّمَدُ","caption":"الله الصمد"}],"mistakeTip":"لا تتجاهل الباء فهي تؤثر في إعراب الاسم."},"de":{"title":"Verbundene Wendungen verstehen","oneSentence":"Unterscheide Genitivverbindungen von Nominalsätzen; achte auf Präpositionen und Endungen.","examples":[{"glyph":"بِرَبِّ ٱلنَّاسِ","caption":"Herr der Menschen"},{"glyph":"مَلِكِ ٱلنَّاسِ","caption":"König der Menschen"},{"glyph":"ٱللَّهُ ٱلصَّمَدُ","caption":"Allah, As-Samad"}],"mistakeTip":"Die Präposition بِ beeinflusst die grammatische Funktion."},"fr":{"title":"Comprendre des expressions liées","oneSentence":"Distingue la construction génitive de la phrase nominale; observe prépositions et voyelles.","examples":[{"glyph":"بِرَبِّ ٱلنَّاسِ","caption":"Seigneur des hommes"},{"glyph":"مَلِكِ ٱلنَّاسِ","caption":"Roi des hommes"},{"glyph":"ٱللَّهُ ٱلصَّمَدُ","caption":"Allah, As-Samad"}],"mistakeTip":"La préposition بِ influe sur la fonction du nom."}}},"arabic-pattern-structure-01":{"id":"arabic-pattern-structure-01","reviewFlag":"elementary-grammar","locale":{"tr":{"title":"Üç temel Arapça kalıbı","oneSentence":"Edatlı yapı, isim tamlaması ve emir artı muzari fiil farklı dil bilgisi yapılarıdır.","examples":[{"glyph":"بِرَبِّ ٱلنَّاسِ","caption":"Edat + isim tamlaması"},{"glyph":"مَلِكِ ٱلنَّاسِ","caption":"İsim tamlaması"},{"glyph":"قُلْ أَعُوذُ","caption":"Emir + muzari fiil"}],"mistakeTip":"İfadenin anlamı ile dil bilgisi görevini aynı şey sanma."},"en":{"title":"Three basic Arabic structures","oneSentence":"Prepositional phrases, genitive constructions and imperative-plus-imperfect verbs differ.","examples":[{"glyph":"بِرَبِّ ٱلنَّاسِ","caption":"Prepositional phrase"},{"glyph":"مَلِكِ ٱلنَّاسِ","caption":"Genitive construction"},{"glyph":"قُلْ أَعُوذُ","caption":"Imperative + imperfect"}],"mistakeTip":"Do not confuse the phrase's meaning with its grammatical structure."},"ar":{"title":"ثلاثة تراكيب عربية","oneSentence":"الجار والمجرور والإضافة والأمر مع المضارع تراكيب نحوية مختلفة.","examples":[{"glyph":"بِرَبِّ ٱلنَّاسِ","caption":"جار ومجرور"},{"glyph":"مَلِكِ ٱلنَّاسِ","caption":"تركيب إضافي"},{"glyph":"قُلْ أَعُوذُ","caption":"أمر + مضارع"}],"mistakeTip":"افصل بين شرح المعنى وتحليل التركيب النحوي."},"de":{"title":"Drei arabische Grundstrukturen","oneSentence":"Präpositionalphrasen, Genitivverbindungen und Imperativ-plus-Präsens unterscheiden sich.","examples":[{"glyph":"بِرَبِّ ٱلنَّاسِ","caption":"Präpositionalphrase"},{"glyph":"مَلِكِ ٱلنَّاسِ","caption":"Genitivverbindung"},{"glyph":"قُلْ أَعُوذُ","caption":"Imperativ + Präsens"}],"mistakeTip":"Verwechsle Bedeutung und grammatische Struktur nicht."},"fr":{"title":"Trois structures arabes","oneSentence":"Groupes prépositionnels, constructions génitives et impératifs suivis d'un inaccompli diffèrent.","examples":[{"glyph":"بِرَبِّ ٱلنَّاسِ","caption":"Groupe prépositionnel"},{"glyph":"مَلِكِ ٱلنَّاسِ","caption":"Construction génitive"},{"glyph":"قُلْ أَعُوذُ","caption":"Impératif + inaccompli"}],"mistakeTip":"Ne confonds pas le sens de l'expression et sa structure grammaticale."}}}});
 const tipUi=Object.freeze({
  tr:{note:'Ders Notu',understood:'Anladım',hint:'İpucu',listen:'Örneği dinle',noVoice:'Bu örnek için ses henüz hazır değil'},
  en:{note:'Lesson Note',understood:'Got it',hint:'Tip',listen:'Hear example',noVoice:'No recording for this example yet'},
  ar:{note:'ملاحظة الدرس',understood:'فهمت',hint:'تلميح',listen:'استمع إلى المثال',noVoice:'لا يوجد تسجيل لهذا المثال بعد'},
  de:{note:'Lernnotiz',understood:'Verstanden',hint:'Hinweis',listen:'Beispiel anhören',noVoice:'Für dieses Beispiel gibt es noch keine Aufnahme'},
  fr:{note:'Note de leçon',understood:'Compris',hint:'Astuce',listen:'Écouter l’exemple',noVoice:'Pas encore d’enregistrement pour cet exemple'}
 });
 const tipLabels=()=>tipUi[lang()]||tipUi.tr;
 const currentTip=()=>lessonTips[group()?.id]||null;
 const tipCopy=()=>currentTip()?.locale[lang()]||currentTip()?.locale.tr||null;
 const tipSeen=id=>{try{return JSON.parse(localStorage.getItem(TIP_STORE)||'[]').includes(id)}catch(_){return false}};
 const markTipSeen=id=>{try{
  const old=JSON.parse(localStorage.getItem(TIP_STORE)||'[]');
  const seen=Array.isArray(old)?old.filter(key=>typeof key==='string'):[];
  if(!seen.includes(id))localStorage.setItem(TIP_STORE,JSON.stringify([...seen,id]));
 }catch(_){}};
 function miniTipView(){
  const tip=currentTip(),content=tipCopy(),ui=tipLabels();
  if(!tip||!content)return null;
  const card=elem('section','deen-path-mini-tip');
  card.setAttribute('aria-label',content.title);
  card.dir=lang()==='ar'?'rtl':'ltr';
  card.append(elem('span','deen-path-mini-tip-eyebrow',ui.note));
  card.append(elem('h2','deen-path-mini-tip-title',content.title));
  card.append(elem('p','deen-path-mini-tip-desc',content.oneSentence));
  if(LISTENING_LESSONS.includes(group())&&!LISTENING.lessonReady(group().id))card.append(elem('p','deen-path-mini-tip-pending',ui.noVoice));
  const examples=elem('div','deen-path-mini-tip-examples');
  for(const example of content.examples){
   const clip=example.audioRef&&window.DEEN_ARABIC_LETTER_AUDIO?.available(example.audioRef);
   const item=clip?makeButton('','tipAudio','deen-path-mini-tip-example deen-path-mini-tip-audio'):elem('div','deen-path-mini-tip-example');
   if(clip){
    item.dataset.letterId=example.audioRef;
    item.setAttribute('aria-label',ui.listen+' '+example.caption);
    item.title=ui.listen;
   }
   const glyph=elem('strong','deen-path-mini-tip-glyph',example.glyph);glyph.lang='ar';glyph.dir='rtl';
   item.append(glyph,elem('small','deen-path-mini-tip-caption',example.caption));
   if(clip)item.append(elem('span','deen-path-mini-tip-speaker','🔊'));
   examples.append(item);
  }
  card.append(examples,elem('p','deen-path-mini-tip-mistake',ui.hint+' · '+content.mistakeTip));
  card.append(makeButton(ui.understood,'tipDismiss','deen-path-primary deen-path-mini-tip-done'));
  return card;
 }
 function attachLessonTip(box){
  if(!currentTip())return false;
  if(state.tipOpen){box.append(miniTipView());return true}
  box.append(makeButton(tipLabels().note,'tipOpen','deen-path-mini-tip-reopen'));
  return false;
 }
 function openTip(){if(!currentTip()||state.view!=='lesson')return;state.tipOpen=true;update()}
 function dismissTip(){
  const tip=currentTip();if(!tip||state.view!=='lesson')return;
  markTipSeen(tip.id);state.tipOpen=false;update();
 }
 const state={view:'home',lessonIndex:0,question:0,correct:false,feedback:'',complete:false,pieces:[],listenHeard:false,listeningBusy:false,reviewQueue:[],reviewIndex:0,reviewMode:'normal',lessonMissed:[],foundationQueue:[],foundationIndex:0,foundationPieces:[],foundationCorrect:false,foundationFeedback:'',foundationWrong:false,checkpointQuestions:[],checkpointIndex:0,checkpointPieces:[],checkpointAnswers:[],checkpointFeedback:null,checkpointResult:null,remedyQuestions:[],remedyIndex:0,remedyPieces:[],remedyCorrect:false,remedyFeedback:'',masteryFilter:'all',audioPreviewOpen:false,audioStatus:'',selectedLetterId:null,tipOpen:false,v2Session:null,v2Choice:null,v2Wrong:false,v2Checked:false,v2FirstMiss:null,v2Answers:[],v2MatchLeft:null,v2MatchRight:null,v2Matched:[],v2Pieces:[],v2Notice:'',assessmentQuestions:[],assessmentIndex:0,assessmentAnswers:[],assessmentMode:null};
 const storage=()=>{try{
  const v=JSON.parse(localStorage.getItem(PROGRESS_STORE)||'null');
  const completed=(v&&Array.isArray(v.completed))?v.completed.filter(x=>LESSONS.some(y=>y.id===x)):[];
  // Preserve existing phase-1 learners. Migrating to v2 never erases the old record.
  if(JSON.parse(localStorage.getItem(legacyStore)||'null')?.completed&&!completed.includes(LESSONS[0].id))completed.unshift(LESSONS[0].id);
  return {schema:2,completed:[...new Set(completed)]};
 }catch(_){return {schema:2,completed:[]}}};
 const completed=()=>storage().completed;
 const vowelStorage=()=>{
  try{const v=JSON.parse(localStorage.getItem(PHONICS_STORE)||'null');
   const valid=v&&Array.isArray(v.completed)?v.completed.filter(id=>PHONIC_LESSONS.some(item=>item.id===id)):[];
   return {schema:1,completed:[...new Set(valid)]};
  }catch(_){return {schema:1,completed:[]}}
 };
 const vowelCompleted=()=>vowelStorage().completed;
 const readingStorage=()=>{
  try{
   const raw=JSON.parse(localStorage.getItem(READING_STORE)||'null');
   const completed=raw&&Array.isArray(raw.completed)?raw.completed.filter(id=>READING_LESSONS.some(l=>l.id===id)):[];
   return {schema:1,completed:[...new Set(completed)]};
  }catch(_){return {schema:1,completed:[]}}
 };
 const readingCompleted=()=>readingStorage().completed;
 const wordCompleted=()=>{
  try{const raw=JSON.parse(localStorage.getItem(WORD_STORE)||'null');
   const valid=raw&&Array.isArray(raw.completed)?raw.completed.filter(id=>WORD_LESSONS.some(x=>x.id===id)):[];
   return [...new Set(valid)];
  }catch(_){return []}
 };
 const listeningCompleted=()=>{
  try{const raw=JSON.parse(localStorage.getItem(LISTENING_STORE)||'null');
   const valid=raw&&Array.isArray(raw.completed)?raw.completed.filter(id=>LISTENING_LESSONS.some(x=>x.id===id)):[];
   return [...new Set(valid)];
  }catch(_){return []}
 };
 const meaningCompleted=()=>{
  try{const raw=JSON.parse(localStorage.getItem(MEANING_STORE)||'null');
   const valid=raw&&Array.isArray(raw.completed)?raw.completed.filter(id=>MEANING_LESSONS.some(x=>x.id===id)):[];
   return [...new Set(valid)];
  }catch(_){return []}
 };
 const patternCompleted=()=>{
  try{const raw=JSON.parse(localStorage.getItem(PATTERN_STORE)||'null');
   return [...new Set(raw&&Array.isArray(raw.completed)?raw.completed.filter(id=>PATTERN_LESSONS.some(x=>x.id===id)):[])];
  }catch(_){return []}
 };
 const phraseCompleted=()=>{
  try{const raw=JSON.parse(localStorage.getItem(PHRASE_STORE)||'null');
   return [...new Set(raw&&Array.isArray(raw.completed)?raw.completed.filter(id=>PHRASE_LESSONS.some(x=>x.id===id)):[])];
  }catch(_){return []}
 };
 const reviewRead=()=>{
  const cards=Object.create(null);
  try{const raw=JSON.parse(localStorage.getItem(REVIEW_STORE)||'null');
   if(raw&&raw.cards&&typeof raw.cards==='object')for(const id of REVIEW_IDS){
    const r=raw.cards[id];
    if(r&&Number.isFinite(r.dueAt)&&r.dueAt>=0&&Number.isInteger(r.step)&&r.step>=0&&r.step<=5)cards[id]=r;
   }
  }catch(_){}
  return cards;
 };
 const reviewDue=()=>{
  const cards=reviewRead(),now=Date.now();
  return REVIEW_CARDS.filter(item=>cards[item.id]&&cards[item.id].dueAt<=now)
   .sort((a,b)=>((cards[b.id].mistakes||0)-(cards[a.id].mistakes||0))||(cards[a.id].step-cards[b.id].step)||(cards[a.id].dueAt-cards[b.id].dueAt));
 };
 const reviewWeak=()=>{
  const cards=reviewRead();
  return REVIEW_CARDS.filter(item=>cards[item.id]&&(cards[item.id].mistakes||0)>0)
   .sort((a,b)=>(cards[b.id].mistakes||0)-(cards[a.id].mistakes||0)||(cards[a.id].step-cards[b.id].step));
 };
 function recordReview(id,correct){
  if(!REVIEW_IDS.includes(id))return;
  const cards=reviewRead(),prev=cards[id]||null;
  const next=PHRASES.schedule(prev,correct);
  if(correct)dailyMark('review',id);
  cards[id]={...next,mistakes:Math.min(999,Math.max(0,prev?.mistakes||0)+(correct?0:1)),attempts:Math.min(9999,Math.max(0,prev?.attempts||0)+1)};
  try{localStorage.setItem(REVIEW_STORE,JSON.stringify({schema:1,cards,updatedAt:Date.now()}))}catch(_){}
 }
 const writtenCompletedCount=()=>completed().length+vowelCompleted().length+readingCompleted().length+
  wordCompleted().length+meaningCompleted().length+phraseCompleted().length+patternCompleted().length;
 const masterySnapshot=()=>MASTERY.analyze({cards:reviewRead()},writtenCompletedCount(),ALL_LESSONS.length-LISTENING_LESSONS.length);
 const dailyMinutes=()=>{
  try{return DAILY.safeMinutes(JSON.parse(localStorage.getItem(DAILY_SETTINGS_STORE)||'null')?.minutes)}
  catch(_){return 10}
 };
 const dailyActivity=()=>{
  let raw=null;try{raw=JSON.parse(localStorage.getItem(DAILY_ACTIVITY_STORE)||'null')}catch(_){}
  return DAILY.normalizeActivity(raw);
 };
 const weeklyLog=()=>{
  try{return WEEKLY.clean(JSON.parse(localStorage.getItem(WEEKLY_STORE)||'null'))}
  catch(_){return WEEKLY.clean(null)}
 };
 const weeklySnapshot=()=>WEEKLY.summarize(weeklyLog(),dailyActivity(),checkpointRead());
 const weeklyGoalSnapshot=()=>GOALS.build({
  journal:weeklyLog(),daily:dailyActivity(),exams:checkpointRead(),
  remainingWritten:25-writtenCompletedCount(),reviewEligible:reviewDue().length>0||reviewWeak().length>0
 });
 const weeklyBadges=()=>{
  try{return GOALS.cleanAwards(JSON.parse(localStorage.getItem(WEEKLY_BADGE_STORE)||'null'))}
  catch(_){return GOALS.cleanAwards(null)}
 };
 function weeklySyncBadges(){
  const before=weeklyBadges(),after=GOALS.syncAwards(before,weeklyGoalSnapshot());
  if(JSON.stringify(after.weeks)!==JSON.stringify(before.weeks))
   try{localStorage.setItem(WEEKLY_BADGE_STORE,JSON.stringify(after))}catch(_){}
 }
 const dailyLessons=()=>ALL_LESSONS.filter(x=>!LISTENING_LESSONS.includes(x)).map(x=>({
  id:x.id,index:x.index,unlocked:isUnlocked(x.index),completed:lessonIsDone(x)
 }));
 const dailySnapshot=()=>DAILY.suggest({
  minutes:dailyMinutes(),activity:dailyActivity(),lessons:dailyLessons(),
  due:reviewDue().map(c=>c.id),weak:reviewWeak().map(c=>c.id)
 });
 function dailyMark(type,id){
  if(type==='lesson'&&!ALL_LESSONS.some(x=>x.id===id&&!LISTENING_LESSONS.includes(x)))return;
  if(type==='review'&&!REVIEW_IDS.includes(id))return;
  const next=DAILY.mark(dailyActivity(),type,id);
  try{localStorage.setItem(DAILY_ACTIVITY_STORE,JSON.stringify(next))}catch(_){}
  // Phase-16 journal starts recording genuine completions from the update date.
  const weeklyNext=WEEKLY.record(weeklyLog(),type,id);
  try{localStorage.setItem(WEEKLY_STORE,JSON.stringify(weeklyNext))}catch(_){}
  weeklySyncBadges();
 }
 function setDailyMinutes(value){
  const num=Number(value);if(!DAILY.allowedMinutes.includes(num))return false;
  try{localStorage.setItem(DAILY_SETTINGS_STORE,JSON.stringify({schema:1,minutes:num}))}catch(_){}
  return true;
 }
 const adaptiveHistory=()=>{
  try{return ADAPTIVE.clean(JSON.parse(localStorage.getItem(ADAPTIVE_STORE)||'null'))}
  catch(_){return ADAPTIVE.clean(null)}
 };
 const adaptiveCandidate=()=>ALL_LESSONS.find(x=>!LISTENING_LESSONS.includes(x)&&!lessonIsDone(x)&&isUnlocked(x.index));
 const adaptiveSnapshot=()=>{
  const lesson=adaptiveCandidate();
  return ADAPTIVE.suggest({history:adaptiveHistory(),reviewCards:reviewRead(),
   nextLesson:lesson?{id:lesson.id,index:lesson.index,unlocked:true}:null});
 };
 function markLessonMiss(){
  const item=groupLetters()[state.question];
  if(item?.id&&!state.lessonMissed.includes(item.id))state.lessonMissed.push(item.id);
 }
 function saveLessonOutcome(){
  const previous=adaptiveHistory();
  const next=ADAPTIVE.recordLesson(previous,{lessonId:group().id,
   questions:state.v2Session?.total||groupLetters().length,missedIds:state.lessonMissed});
  try{localStorage.setItem(ADAPTIVE_STORE,JSON.stringify(next))}catch(_){}
 }
 const foundationRead=()=>{
  let data=null;try{data=JSON.parse(localStorage.getItem(FOUNDATION_REVIEW_STORE)||'null')}catch(_){}
  return FOUNDATION.clean(data);
 };
 const foundationDoneLessons=()=>ALL_LESSONS.slice(0,16).filter(x=>lessonIsDone(x)).map(x=>x.id);
 const foundationSnapshot=()=>FOUNDATION.suggest(foundationRead(),foundationDoneLessons());
 function foundationWrite(next){
  try{localStorage.setItem(FOUNDATION_REVIEW_STORE,JSON.stringify(next))}catch(_){}
 }
 function foundationGradeInLesson(correct){
  const item=groupLetters()[state.question],entry=FOUNDATION.byId[item?.id];
  if(!entry||group().id!==entry.lessonId)return;
  if(!correct&&state.lessonMissed.includes(item.id))return;
  foundationWrite(FOUNDATION.grade(foundationRead(),item.id,correct));
 }
 const checkpointRead=()=>{
  try{return CHECKPOINT.history(JSON.parse(localStorage.getItem(CHECKPOINT_STORE)||'null'))}
  catch(_){return CHECKPOINT.history(null)}
 };
 const checkpointLatest=()=>checkpointRead().attempts.slice(-1)[0]||null;
 const checkpointEligible=()=>writtenCompletedCount()>=CHECKPOINT.requiredWritten;
 const remedyRead=()=>{
  try{return JSON.parse(localStorage.getItem(REMEDY_STORE)||'null')}
  catch(_){return null}
 };
 const remedyPlan=()=>REMEDY.progress(REMEDY.plan(checkpointRead()),remedyRead());
 const remedyComparison=()=>REMEDY.compare(checkpointRead());
 function remedyWrite(record){
  try{localStorage.setItem(REMEDY_STORE,JSON.stringify(record))}catch(_){}
 }
 const savedComplete=()=>completed().includes(LESSONS[0].id);
 const group=()=>ALL_LESSONS[state.lessonIndex];
 const v2Question=()=>state.v2Session?.questions[state.question]||null;
 const v2Labels=Object.freeze({
  tr:{check:'Kontrol Et',tryAgain:'Tekrar dene',due:'Zamanı gelen yazılı tekrar'},
  en:{check:'Check',tryAgain:'Try again',due:'Written reviews due'},
  ar:{check:'تحقّق',tryAgain:'حاول مرة أخرى',due:'مراجعات كتابية مستحقة'},
  de:{check:'Prüfen',tryAgain:'Noch einmal',due:'Fällige schriftliche Wiederholungen'},
  fr:{check:'Vérifier',tryAgain:'Réessaie',due:'Révisions écrites à faire'}
 });
 const v2Locale=()=>v2Labels[lang()]||v2Labels.tr;
 const groupLetters=()=>group().letters||group().items;
 const lessonIsDone=(g=group())=>g.kind==='recognition'?completed().includes(g.id):READING_LESSONS.includes(g)?readingCompleted().includes(g.id):WORD_LESSONS.includes(g)?wordCompleted().includes(g.id):LISTENING_LESSONS.includes(g)?listeningCompleted().includes(g.id):MEANING_LESSONS.includes(g)?meaningCompleted().includes(g.id):PHRASE_LESSONS.includes(g)?phraseCompleted().includes(g.id):PATTERN_LESSONS.includes(g)?patternCompleted().includes(g.id):vowelCompleted().includes(g.id);
 const isUnlocked=i=>{
  if(!Number.isInteger(i)||i<0||i>=ALL_LESSONS.length)return false;
  if(window.DEEN_ADMIN_UNLOCK?.())return true;   // admin test mode (developer mode only)
  if(i===0)return true;
  if(i<LESSONS.length)return completed().includes(LESSONS[i-1].id);
  if(i===LESSONS.length)return completed().length===LESSONS.length;
  if(i<LESSONS.length+PHONIC_LESSONS.length)return vowelCompleted().includes(ALL_LESSONS[i-1].id);
  if(i===LESSONS.length+PHONIC_LESSONS.length)return vowelCompleted().length===PHONIC_LESSONS.length;
  if(i<WORDS.startIndex)return readingCompleted().includes(ALL_LESSONS[i-1].id);
  if(i===WORDS.startIndex)return readingCompleted().length===READING_LESSONS.length;
  if(i<LISTENING.startIndex)return wordCompleted().includes(ALL_LESSONS[i-1].id);
  if(i===LISTENING.startIndex)return wordCompleted().length===WORD_LESSONS.length&&LISTENING.lessonReady(ALL_LESSONS[i].id);
  if(i<MEANING.startIndex)return listeningCompleted().includes(ALL_LESSONS[i-1].id)&&LISTENING.lessonReady(ALL_LESSONS[i].id);
  // Semantic learning is an independent fork of the 16 complete written lessons;
  // it must not depend on unavailable recitation licenses.
  if(i===MEANING.startIndex)return wordCompleted().length===WORD_LESSONS.length;
  if(i<PHRASES.startIndex)return meaningCompleted().includes(ALL_LESSONS[i-1].id);
  if(i===PHRASES.startIndex)return meaningCompleted().length===MEANING_LESSONS.length;
  if(i<PATTERNS.startIndex)return phraseCompleted().includes(ALL_LESSONS[i-1].id);
  if(i===PATTERNS.startIndex)return phraseCompleted().length===PHRASE_LESSONS.length;
  return patternCompleted().includes(ALL_LESSONS[i-1].id);
 };
 function saveCompleted(){
  const id=group().id;
  if(PATTERN_LESSONS.includes(group())){
   const ids=patternCompleted();if(!ids.includes(id))ids.push(id);
   try{localStorage.setItem(PATTERN_STORE,JSON.stringify({schema:1,completed:ids,updatedAt:Date.now()}))}catch(_){}
   return;
  }
  if(PHRASE_LESSONS.includes(group())){
   const ids=phraseCompleted();if(!ids.includes(id))ids.push(id);
   try{localStorage.setItem(PHRASE_STORE,JSON.stringify({schema:1,completed:ids,updatedAt:Date.now()}))}catch(_){}
   return;
  }
  if(MEANING_LESSONS.includes(group())){
   const ids=meaningCompleted();if(!ids.includes(id))ids.push(id);
   try{localStorage.setItem(MEANING_STORE,JSON.stringify({schema:1,completed:ids,updatedAt:Date.now()}))}catch(_){}
   return;
  }
  if(LISTENING_LESSONS.includes(group())){
   if(!LISTENING.lessonReady(group().id))return;
   const ids=listeningCompleted();if(!ids.includes(id))ids.push(id);
   try{localStorage.setItem(LISTENING_STORE,JSON.stringify({schema:1,completed:ids,updatedAt:Date.now()}))}catch(_){}
   return;
  }
  if(WORD_LESSONS.includes(group())){
   const ids=wordCompleted();if(!ids.includes(id))ids.push(id);
   try{localStorage.setItem(WORD_STORE,JSON.stringify({schema:1,completed:ids,updatedAt:Date.now()}))}catch(_){}
   return;
  }
  if(READING_LESSONS.includes(group())){
   const ids=readingCompleted();if(!ids.includes(id))ids.push(id);
   try{localStorage.setItem(READING_STORE,JSON.stringify({schema:1,completed:ids,updatedAt:Date.now()}))}catch(_){}
   return;
  }
  if(group().kind!=='recognition'){
   const ids=vowelCompleted();if(!ids.includes(id))ids.push(id);
   try{localStorage.setItem(PHONICS_STORE,JSON.stringify({schema:1,completed:ids,updatedAt:Date.now()}))}catch(_){}
   return;
  }
  const ids=completed();if(!ids.includes(id))ids.push(id);
  try{
   localStorage.setItem(PROGRESS_STORE,JSON.stringify({schema:2,completed:ids,updatedAt:Date.now()}));
   if(state.lessonIndex===0)localStorage.setItem(legacyStore,JSON.stringify({completed:true,completedAt:Date.now(),schema:1}));
  }catch(_){}
 }
 function root(){return document.getElementById('leagueScreenBody')}
 const letterLabel=item=>item.names?.[lang()]||item.names?.tr||item.glyph;
 const letterAudioCourseInfo=fallback=>{
  const voice=window.DEEN_ARABIC_LETTER_AUDIO;
  const recorded=Object.keys(voice?.records||{}).length;
  if(!recorded)return fallback;
  const playable=voice.previewCount(),missing=CURRICULUM.count-recorded;
  const messages=playable?{
   tr:playable+' harfin sesini dinleyebilirsin.',
   en:'You can listen to the sound of '+playable+' letters.',
   ar:'يمكنك الاستماع إلى نطق '+playable+' حرفًا.',
   de:'Du kannst dir '+playable+' Buchstaben anhören.',
   fr:'Tu peux écouter le son de '+playable+' lettres.'
  }:{
   tr:recorded+' ses kaydı eklendi; telaffuz onayı tamamlanmadan dinleme açılmayacak. '+missing+' harfin sesi henüz yok.',
   en:recorded+' recordings are staged. Listening stays disabled until pronunciation review is approved. '+missing+' letters are unrecorded.',
   ar:'تم إعداد '+recorded+' تسجيلات، والاستماع متوقف حتى اعتماد النطق. لم تُسجّل '+missing+' أحرف بعد.',
   de:recorded+' Aufnahmen sind vorbereitet. Anhören erst nach Prüfung der Aussprache. '+missing+' Buchstaben fehlen.',
   fr:recorded+' enregistrements sont prêts. Lecture bloquée avant validation de la prononciation. '+missing+' lettres manquent encore.'
  };
  return messages[lang()]||messages.tr;
 };
 const elem=(tag,className,text)=>{const e=document.createElement(tag);if(className)e.className=className;if(text!==undefined)e.textContent=text;return e};
 function makeButton(label,action,className){
  const b=elem('button',className,label);b.type='button';b.dataset.qpathAction=action;return b;
 }

 const letterAudioHelp=Object.freeze({
  tr:{missing:'Bu cihaz Arapça sesli okumayı desteklemiyor. Kayıtsız şıklar için Arapça ses paketi gerekir.',partial:'🔊 Sesli şıklara dokun. Diğer harfler için cihazda Arapça seslendirme bulunmalı.',open:'🔊 Kayıtlı harfleri dinle',close:'Sesleri gizle',heading:'Kayıtlı harf seslerini dene',play:'Dinlemek için bir harfe dokun.',present:'🔊 Her şık doğrudan okunur: kayıtlı harflerde MP3, diğerlerinde cihazın Arapça sesi (telaffuz cihaza göre değişebilir).',device:'Cihazın Arapça sesi'},
  en:{missing:'This device cannot speak Arabic. Install an Arabic speech voice to hear unrecorded letters.',partial:'🔊 Tap audible answers; other letters require an Arabic voice on your device.',open:'🔊 Listen to the recorded letters',close:'Hide sounds',heading:'Try the recorded letter sounds',play:'Tap a letter to hear it.',present:'🔊 Tap any answer to hear its own name: original MP3 or device Arabic voice (pronunciation varies).',device:'Device Arabic voice'},
  ar:{missing:'هذا الجهاز لا يدعم النطق بالعربية. تحتاج الأحرف غير المسجّلة إلى صوت عربي على الجهاز.',partial:'🔊 المس الخيارات المسموعة؛ تحتاج الأحرف الأخرى إلى صوت عربي على الجهاز.',open:'🔊 استمع إلى الأحرف المسجّلة',close:'إخفاء الأصوات',heading:'جرّب أصوات الأحرف المسجّلة',play:'المس حرفًا لسماع صوته.',present:'🔊 اضغط على أي خيار لسماع اسمه: تسجيل أصلي أو نطق الجهاز العربي (قد يختلف النطق).',device:'النطق العربي للجهاز'},
  de:{missing:'Dieses Gerät unterstützt keine arabische Sprachausgabe. Für die übrigen Buchstaben ist eine arabische Stimme nötig.',partial:'🔊 Tippe auf hörbare Antworten; andere benötigen eine arabische Stimme.',open:'🔊 Aufgenommene Buchstaben anhören',close:'Töne ausblenden',heading:'Aufgenommene Buchstaben testen',play:'Tippe auf einen Buchstaben, um ihn zu hören.',present:'🔊 Jede Antwort spricht ihren eigenen Buchstaben: Aufnahme oder arabische Gerätestimme (Aussprache kann variieren).',device:'Arabische Gerätestimme'},
  fr:{missing:'Cet appareil ne propose pas de synthèse vocale arabe. Une voix arabe est nécessaire pour les autres lettres.',partial:'🔊 Touchez les réponses sonores ; les autres exigent une voix arabe sur cet appareil.',open:'🔊 Écouter les lettres enregistrées',close:'Masquer les sons',heading:'Essayer les lettres enregistrées',play:'Touchez une lettre pour l’entendre.',present:'🔊 Chaque réponse prononce sa lettre : MP3 ou voix arabe de l’appareil (prononciation variable).',device:'Voix arabe de l’appareil'}
 });
 const audioHelp=()=>letterAudioHelp[lang()]||letterAudioHelp.tr;
 const audioDiagnostics=Object.freeze({
  tr:{test:'🔊 MP3 ses testi: م (Mim)',noArabic:'Bu cihazda Arapça konuşma sesi bulunamadı. Kayıtlı 8 MP3 çalabilir; kalan harfler için Arapça ses paketi veya yeni MP3 gerekir.',deviceError:'Cihaz Arapça okumayı başlatamadı. Arapça ses paketini ve medya ses düzeyini kontrol et.',mp3Error:'MP3 oynatılamadı. İnternet bağlantısını ve medya sesini kontrol et.',mp3Started:'Kayıt çalıyor. Duymuyorsan medya sesini kontrol et.',deviceStarted:'Cihaz Arapça harf adını okumaya başladı.'},
  en:{test:'🔊 Test MP3: م (Mim)',noArabic:'No Arabic speaking voice found on this device. Eight MP3 files can play; other letters need an installed Arabic voice or new MP3 recordings.',deviceError:'Device Arabic speech could not start. Check speech voices and media volume.',mp3Error:'MP3 failed to play. Check connection and media volume.',mp3Started:'MP3 playback started. Check media volume if silent.',deviceStarted:'Device speech started.'},
  ar:{test:'🔊 اختبار MP3: م (ميم)',noArabic:'لم يُعثر على صوت عربي في الجهاز. يمكن تشغيل ثمانية ملفات MP3، وتحتاج باقي الأحرف إلى صوت عربي أو تسجيلات.',deviceError:'تعذّر بدء النطق العربي. تحقق من الأصوات ومستوى الصوت.',mp3Error:'تعذّر تشغيل ملف MP3. تحقق من الاتصال والصوت.',mp3Started:'بدأ تشغيل التسجيل. تحقق من صوت الوسائط إن لم تسمعه.',deviceStarted:'بدأ النطق العربي للجهاز.'},
  de:{test:'🔊 MP3-Test: م (Mim)',noArabic:'Auf diesem Gerät ist keine arabische Stimme verfügbar. Acht MP3s funktionieren; weitere Buchstaben brauchen eine arabische Stimme oder Aufnahmen.',deviceError:'Arabische Sprachausgabe konnte nicht starten.',mp3Error:'MP3 konnte nicht abgespielt werden.',mp3Started:'MP3-Wiedergabe gestartet. Medienlautstärke prüfen.',deviceStarted:'Gerätesprachausgabe gestartet.'},
  fr:{test:'🔊 Test MP3 : م (Mim)',noArabic:'Aucune voix arabe trouvée sur cet appareil. Huit MP3 peuvent fonctionner ; les autres lettres nécessitent une voix arabe ou des enregistrements.',deviceError:'La voix arabe de l’appareil n’a pas démarré.',mp3Error:'Lecture MP3 impossible. Vérifiez la connexion et le volume.',mp3Started:'MP3 en cours. Vérifiez le volume multimédia.',deviceStarted:'La voix arabe a démarré.'}
 });
 const audioDiagnostic=code=>{
  const messages=audioDiagnostics[lang()]||audioDiagnostics.tr;
  return ({'no-arabic-voice':messages.noArabic,'device-error':messages.deviceError,'mp3-error':messages.mp3Error,'mp3-started':messages.mp3Started,'device-started':messages.deviceStarted})[code]||'';
 };
 function letterAudioPreviewPanel(){
  const voice=window.DEEN_ARABIC_LETTER_AUDIO;
  const letters=LETTERS.filter(letter=>voice?.available(letter.id));
  if(!letters.length)return null;
  const help=audioHelp(),section=elem('section','deen-path-audio-preview');
  section.append(elem('h3','deen-path-audio-preview-title',help.heading),elem('p','deen-path-audio-preview-copy',help.play));
  const grid=elem('div','deen-path-audio-preview-grid');
  for(const letter of letters){
   const button=makeButton('','letterAudio','deen-path-audio-preview-choice');
   button.dataset.letterId=letter.id;
   button.setAttribute('aria-label',letterLabel(letter)+' · '+help.play);
   const glyph=elem('span','',letter.glyph);glyph.lang='ar';glyph.dir='rtl';
   button.append(glyph,elem('small','',letterLabel(letter)));
   grid.append(button);
  }
  section.append(grid);
  return section;
 }
 function appendLetterAudioHelp(box,items){
  const voice=window.DEEN_ARABIC_LETTER_AUDIO;
  const help=audioHelp(),modes=items.map(letter=>voice?.modeFor(letter.id)||null);
  // Answers are the only playback controls in a recognition quiz.
  // Do not send learners to a separate, unrelated Mim sample underneath.
  const allAudible=modes.every(Boolean),anyAudible=modes.some(Boolean);
  box.append(elem('p','deen-path-audio-info',allAudible?help.present:anyAudible?help.partial:help.missing));
 }
 function topBar(){
  const c=t(),wrap=elem('section','deen-path-top');wrap.id='deenQuranPathNav';
  const eyebrow=elem('div','deen-path-kicker',c.kicker);
  const title=elem('h1','deen-path-title',c.homeTitle);
  const sub=elem('p','deen-path-description',c.homeSub);
  wrap.append(eyebrow,title,sub);return wrap;
 }
 function homeView(){
  const c=t(),view=elem('div','deen-path-home');
  const tiles=[
   {kind:'arabic',glyph:'ب',title:c.arabic,description:c.arabicSub,button:c.arabicAction},
   {kind:'surah',glyph:'۞',title:c.surah,description:c.surahSub,button:c.surahAction}
  ];
  for(const tile of tiles){
   const button=makeButton('',tile.kind,'deen-path-card deen-path-'+tile.kind);
   const symbol=elem('span','deen-path-symbol',tile.glyph);symbol.setAttribute('aria-hidden','true');symbol.lang='ar';symbol.dir='rtl';
   const copy=elem('span','deen-path-copy');copy.append(elem('strong','',tile.title),elem('small','',tile.description));
   const action=elem('span','deen-path-link ds-go',tile.button);
   button.append(symbol,copy,action);view.appendChild(button);
  }
  return view;
 }
 function lettersStrip(items){
  const samples=elem('div','deen-path-letter-row');
  for(const item of items){
   const voice=window.DEEN_ARABIC_LETTER_AUDIO;
   const hasAudio=!!voice?.hasClip(item.id),ready=hasAudio&&voice.available(item.id);
   const card=hasAudio?makeButton('','letterAudio','deen-path-letter-card deen-path-letter-card-audio'):elem('div','deen-path-letter-card');
   if(hasAudio){
    card.dataset.letterId=item.id;
    card.disabled=!ready;
    card.setAttribute('aria-label',letterLabel(item)+'. '+voice.label(lang(),ready));
   }
   card.append(elem('span','deen-path-glyph',item.glyph),elem('small','',letterLabel(item)));
   if(hasAudio)card.append(elem('span','deen-path-letter-audio-label','🔊 '+voice.label(lang(),ready)));
   samples.appendChild(card);
  }
  return samples;
 }
 function shapeAtlas(items){
  const c=t(),table=elem('div','deen-path-shape-atlas');
  table.setAttribute('role','table');table.setAttribute('aria-label',c.shape);
  const h=elem('div','deen-path-shape-row deen-path-shape-head');
  h.setAttribute('role','row');
  for(const name of [c.alone,c.begin,c.middle,c.end]){
   const cell=elem('span','',name);cell.setAttribute('role','columnheader');h.appendChild(cell);
  }
  table.appendChild(h);
  for(const item of items){
   const row=elem('div','deen-path-shape-entry');row.setAttribute('role','row');
   row.dataset.letterId=item.id;
   for(const name of ['isolated','initial','medial','final']){
    const glyph=item.forms[name];
    const cell=elem('span','deen-path-shape-form'+(glyph?'':' is-unjoined'),glyph||'—');
    cell.setAttribute('role','cell');
    if(glyph){cell.lang='ar';cell.dir='rtl'}
    else cell.setAttribute('aria-label',c.noMiddle);
    row.appendChild(cell);
   }
   const label=elem('small','deen-path-shape-name',letterLabel(item));
   if(!item.joinsNext)label.title=c.noJoin;
   row.appendChild(label);table.appendChild(row);
  }
  return table;
 }
 function remedyTrendView(){
  const c=t(),comparison=remedyComparison();
  if(!comparison)return null;
  const wrap=elem('section','deen-path-remedy-trend');
  wrap.append(elem('h3','deen-path-shape-subtitle',c.remedyTrend));
  const delta=comparison.delta,sign=delta>0?'+':'';
  const total=elem('p','deen-path-remedy-delta'+(delta>0?' is-up':delta<0?' is-down':''),
   c.remedyPrevious+' '+comparison.previous+' / 20  →  '+c.remedyCurrent+' '+comparison.current+
   ' / 20  ·  '+c.remedyChange+' '+sign+delta);
  wrap.append(total);
  for(const topic of comparison.topics){
   const line=elem('div','deen-path-remedy-trend-topic');
   line.append(elem('span','',checkpointTitle(topic.id)),
    elem('span','',topic.previous+' / 4 → '+topic.current+' / 4 ('+
     (topic.delta>0?'+':'')+topic.delta+')'));
   wrap.append(line);
  }
  return wrap;
 }
 function remedyPanel(){
  const c=t(),plan=remedyPlan(),box=elem('section','deen-path-remedy-section');
  box.append(elem('h3','deen-path-shape-subtitle',c.remedyHeading),
   elem('p','deen-path-muted',c.remedyIntro));
  if(!plan.key){
   box.append(elem('p','deen-path-muted',c.remedyBlocked));return box;
  }
  box.append(elem('p','deen-path-remedy-count',c.remedyProgress+' · '+plan.complete+' / '+plan.total));
  const track=elem('div','deen-path-course-progress'),fill=elem('span');
  fill.style.width=(plan.total?Math.round(plan.complete/plan.total*100):100)+'%';
  track.append(fill);box.append(track);
  for(const topic of plan.topics){
   const line=elem('div','deen-path-remedy-topic');
   line.append(elem('strong','',checkpointTitle(topic.id)),
    elem('span','',topic.done+' / '+topic.total));box.append(line);
  }
  if(plan.remaining){
   box.append(makeButton(plan.complete?c.remedyResume:c.remedyStart,
    'remedyStart','deen-path-primary'));
  }else{
   box.append(elem('p','deen-path-remedy-finished',plan.finished&&plan.total?c.remedyDone:c.remedyEmpty));
   if(plan.total&&checkpointEligible())box.append(makeButton(c.remedyRetry,'checkpointStart','deen-path-secondary'));
  }
  box.append(elem('p','deen-path-muted deen-path-remedy-note',c.remedyNote));
  return box;
 }
 function remedyStart(){
  const plan=remedyPlan();
  if(!plan.key||!plan.remaining||!checkpointEligible())return false;
  const done=new Set(plan.done);
  state.remedyQuestions=plan.questions.filter(q=>!done.has(q.id));
  state.remedyIndex=0;state.remedyPieces=[];state.remedyCorrect=false;state.remedyFeedback='';
  return show('remedyQuestion');
 }
 function remedyQuestion(){
  return state.remedyQuestions[state.remedyIndex]||null;
 }
 function remedyQuestionView(){
  const c=t(),q=remedyQuestion(),box=elem('section','deen-path-lesson deen-path-remedy-question');
  if(!q)return box;
  box.append(makeButton('←  '+c.remedyBack,'remedy','deen-path-back'),
   elem('div','deen-path-kicker',c.remedyHeading),
   elem('p','deen-path-question-count',c.remedyCard+' '+(state.remedyIndex+1)+' / '+state.remedyQuestions.length),
   elem('h2','deen-path-inner-title',checkpointTitle(q.domain)),
   elem('p','deen-path-muted',q.type==='build'?c.remedyBuild:c.remedyQuestion));
  box.append(elem('div','deen-path-checkpoint-hint',q.label?.[lang()]||q.label?.tr||q.glyph));
  if(q.type==='build'){
   const built=elem('div','deen-path-word-built',state.remedyPieces.map(i=>q.parts[i]).join('')||'···');
   built.lang='ar';built.dir='rtl';box.append(built);
   const bank=elem('div','deen-path-word-pieces');
   for(const i of q.parts.map((_,idx)=>idx).reverse()){
    const btn=makeButton(q.parts[i],'remedyPiece','deen-path-word-piece');
    btn.dataset.pieceIndex=String(i);btn.disabled=state.remedyCorrect||state.remedyPieces.includes(i);
    btn.lang='ar';btn.dir='rtl';bank.append(btn);
   }
   box.append(bank);
   const reset=makeButton(c.remedyReset,'remedyReset','deen-path-back deen-path-remedy-reset');
   reset.disabled=state.remedyCorrect||!state.remedyPieces.length;box.append(reset);
  }else{
   const opts=elem('div','deen-path-options');
   for(const opt of q.options){
    const btn=makeButton(opt.glyph,'remedyAnswer','deen-path-option');
    btn.dataset.itemId=opt.id;btn.disabled=state.remedyCorrect;
    if(state.remedyCorrect&&opt.id===q.id)btn.classList.add('deen-path-option-correct');
    btn.lang='ar';btn.dir='rtl';opts.append(btn);
   }
   box.append(opts);
  }
  if(q.reference)box.append(elem('p','deen-path-muted deen-path-word-reference',c.phraseVerse+' · '+q.reference));
  if(state.remedyFeedback){
   const feedback=elem('p','deen-path-feedback'+(state.remedyCorrect?' is-correct':' is-wrong'),state.remedyFeedback);
   feedback.setAttribute('role','status');box.append(feedback);
  }
  if(state.remedyCorrect)box.append(makeButton(
   state.remedyIndex===state.remedyQuestions.length-1?c.remedyDone:c.remedyNext,
   'remedyNext','deen-path-primary'));
  return box;
 }
 function remedyMark(correct){
  if(state.view!=='remedyQuestion'||state.remedyCorrect)return false;
  const q=remedyQuestion();if(!q)return false;
  if(correct){
   const plan=remedyPlan();
   remedyWrite(REMEDY.mark(plan,remedyRead(),q.id,true));
   state.remedyCorrect=true;state.remedyFeedback=t().remedyCorrect;
  }else state.remedyFeedback=t().remedyWrong;
  update();return true;
 }
 function remedyAnswer(id){
  const q=remedyQuestion();
  if(!q||q.type!=='choice'||!q.options.some(x=>x.id===id))return false;
  return remedyMark(id===q.id);
 }
 function remedyPiece(index){
  const q=remedyQuestion();index=Number(index);
  if(state.view!=='remedyQuestion'||!q||q.type!=='build'||state.remedyCorrect||
   !Number.isInteger(index)||index<0||index>=q.parts.length||state.remedyPieces.includes(index))return;
  state.remedyPieces.push(index);
  if(state.remedyPieces.length===q.parts.length)
   return remedyMark(state.remedyPieces.every((v,i)=>v===i));
  update();
 }
 function remedyNext(){
  if(state.view!=='remedyQuestion'||!state.remedyCorrect)return false;
  if(state.remedyIndex+1===state.remedyQuestions.length)return show('remedyDone');
  state.remedyIndex++;state.remedyPieces=[];state.remedyCorrect=false;state.remedyFeedback='';
  return show('remedyQuestion');
 }
 function remedyView(){
  const c=t(),box=elem('section','deen-path-remedy-landing');
  box.append(makeButton('←  '+c.remedyBack,'checkpointResults','deen-path-back'),remedyPanel());
  const trend=remedyTrendView();if(trend)box.append(trend);
  return box;
 }
 function remedyDoneView(){
  const c=t(),box=elem('section','deen-path-remedy-finished-screen');
  box.append(elem('div','deen-path-complete-star','✦'),elem('h2','deen-path-inner-title',c.remedyDone),
   remedyPanel(),makeButton(c.remedyBack,'checkpointResults','deen-path-back'));
  return box;
 }
 function checkpointTitle(id){
  const c=t(),names={letters:c.examLetters,vowels:c.examVowels,reading:c.examReading,
   words:c.examWords,meaning:c.examMeaning};
  return names[id]||id;
 }
 function assessmentPanel(){
  if(!ASSESSMENT)return null;
  const c=assessmentText(),result=assessmentSummary(),box=elem('section','deen-path-checkpoint-section deen-path-assessment-section');
  box.append(elem('h3','deen-path-shape-subtitle',c[0]),elem('p','deen-path-muted',c[1]));
  if(result?.pre)box.append(elem('p','deen-path-progress-copy',c[4]+' · '+result.pre.correct+' / 8'));
  if(result?.post)box.append(elem('p','deen-path-progress-copy',c[5]+' · '+result.post.correct+' / 8'));
  box.append(makeButton(c[0],'assessment','deen-path-secondary ds-go'));
  return box;
 }
 function assessmentLanding(){
  const c=assessmentText(),h=assessmentRead(),result=assessmentSummary(),box=elem('section','deen-path-lesson deen-path-assessment-landing');
  box.append(makeButton('←  '+c[8],'arabic','deen-path-back'),elem('h2','deen-path-inner-title',c[0]),elem('p','deen-path-muted',c[1]));
  if(!h.pre)box.append(makeButton(c[2],'assessmentStart','deen-path-primary'));
  else{
   box.append(elem('h3','deen-path-shape-subtitle',c[4]+' · '+result.pre.correct+' / 8'));
   if(!h.post){
    const button=makeButton(c[3],'assessmentStart','deen-path-primary');
    button.disabled=!ASSESSMENT.canPost(h,{completedLessons:writtenCompletedCount()});
    box.append(button);
    if(button.disabled)box.append(elem('p','deen-path-muted',c[6]));
   }else{
    box.append(elem('h3','deen-path-shape-subtitle',c[5]+' · '+result.post.correct+' / 8'));
    const difference=elem('p','deen-path-progress-copy',c[7]+' · '+(result.delta>0?'+':'')+result.delta+' / 8');
    box.append(difference);
    for(let i=0;i<ASSESSMENT.domains.length;i++){
     const id=ASSESSMENT.domains[i].id,pre=result.pre.domains.find(x=>x.id===id),post=result.post.domains.find(x=>x.id===id);
     box.append(elem('p','deen-path-muted',c[10+i]+' · '+pre.correct+' / 2 → '+post.correct+' / 2'));
    }
   }
  }
  box.append(elem('p','deen-path-muted',c[9]));
  return box;
 }
 function assessmentStart(){
  if(!ASSESSMENT)return false;
  const h=assessmentRead(),phase=!h.pre?'pre':ASSESSMENT.canPost(h,{completedLessons:writtenCompletedCount()})?'post':null;
  if(!phase)return false;
  state.assessmentMode=phase;state.assessmentQuestions=ASSESSMENT.questions(phase);
  state.assessmentIndex=0;state.assessmentAnswers=[];
  return show('assessmentQuestion');
 }
 function assessmentQuestionView(){
  const c=assessmentText(),entry=state.assessmentQuestions[state.assessmentIndex],box=elem('section','deen-path-lesson deen-path-assessment-question');
  if(!entry)return box;
  const q=entry.question,locale=lang();
  box.append(makeButton('←  '+c[8],'assessment','deen-path-back'));
  box.append(elem('div','deen-path-kicker',state.assessmentMode==='pre'?c[4]:c[5]));
  box.append(elem('p','deen-path-question-count',t().progress+' '+(state.assessmentIndex+1)+' / 8'));
  box.append(elem('h2','deen-path-inner-title',q.prompt[locale]||q.prompt.tr));
  const glyph=elem('div','deen-path-prompt deen-v2-target',q.target);
  glyph.lang='ar';glyph.dir='rtl';box.append(glyph);
  const choices=elem('div','deen-path-options deen-v2-options');
  for(const option of q.choices){
   const b=makeButton(option.label?.[locale]||option.glyph,'assessmentAnswer','deen-path-option deen-v2-option');
   b.dataset.choiceId=option.id;b.lang=option.label?locale:'ar';b.dir=option.label&&locale!=='ar'?'ltr':'rtl';
   choices.append(b);
  }
  box.append(choices,elem('p','deen-path-muted',c[9]));
  return box;
 }
 function assessmentAnswer(choiceId){
  if(state.view!=='assessmentQuestion'||!state.assessmentMode)return false;
  const item=state.assessmentQuestions[state.assessmentIndex];
  if(!item?.question.choices.some(c=>c.id===choiceId))return false;
  state.assessmentAnswers.push({id:item.id,choiceId});
  if(++state.assessmentIndex===state.assessmentQuestions.length){
   const history=ASSESSMENT.save(assessmentRead(),{phase:state.assessmentMode,
    answers:state.assessmentAnswers,completedLessons:writtenCompletedCount()});
   try{localStorage.setItem(ASSESSMENT_STORE,JSON.stringify(history))}catch(_){}
   state.assessmentQuestions=[];state.assessmentMode=null;state.assessmentAnswers=[];
   return show('assessment');
  }
  update();return true;
 }
 function checkpointPanel(){
  const c=t(),box=elem('section','deen-path-checkpoint-section'),latest=checkpointLatest();
  box.append(elem('h3','deen-path-shape-subtitle',c.examHeading),
   elem('p','deen-path-muted',c.examIntro));
  const progress=writtenCompletedCount();
  box.append(elem('p','deen-path-progress-copy',progress+' / '+CHECKPOINT.requiredWritten));
  if(latest)box.append(elem('p','deen-path-checkpoint-last',c.examLast+' · '+latest.correct+' / '+latest.total));
  if(!checkpointEligible())box.append(elem('p','deen-path-muted',c.examLocked));
  const b=makeButton(c.examStart,state.view==='checkpoint'?'checkpointStart':'checkpointOpen','deen-path-primary');
  b.disabled=!checkpointEligible();box.append(b);
  if(latest)box.append(makeButton(c.examResults,'checkpointResults','deen-path-secondary'));
  if(latest&&remedyPlan().total)box.append(makeButton(c.remedyHeading,'remedyOpen','deen-path-secondary'));
  return box;
 }
 function checkpointStart(){
  if(!checkpointEligible())return false;
  state.checkpointQuestions=CHECKPOINT.build(checkpointRead().nextAttempt);
  state.checkpointIndex=0;state.checkpointAnswers=[];state.checkpointPieces=[];
  state.checkpointFeedback=null;state.checkpointResult=null;
  return show('checkpointQuestion');
 }
 function checkpointLanding(){
  const c=t(),box=elem('section','deen-path-checkpoint-landing');
  box.append(makeButton('←  '+c.examBack,'arabic','deen-path-back'));
  box.append(checkpointPanel());
  return box;
 }
 function checkpointItem(){return state.checkpointQuestions[state.checkpointIndex]||null}
 function checkpointQuestionView(){
  const c=t(),q=checkpointItem(),box=elem('section','deen-path-lesson deen-path-checkpoint-question');
  if(!q)return box;
  box.append(makeButton('←  '+c.examBack,'checkpoint','deen-path-back'),
   elem('div','deen-path-kicker',c.examHeading));
  box.append(elem('p','deen-path-question-count',c.examProgress+' '+(state.checkpointIndex+1)+' / '+CHECKPOINT.questionCount),
   elem('h2','deen-path-inner-title',checkpointTitle(q.domain)));
  box.append(elem('p','deen-path-muted',q.type==='build'?c.examBuild:c.examPrompt));
  const prompt=elem('div','deen-path-checkpoint-hint',q.label?.[lang()]||q.label?.tr||q.glyph);
  box.append(prompt);
  if(q.type==='build'){
   const built=elem('div','deen-path-word-built',state.checkpointPieces.map(i=>q.parts[i]).join('')||'···');
   built.lang='ar';built.dir='rtl';box.append(built);
   const bank=elem('div','deen-path-word-pieces');
   for(const i of q.parts.map((_,idx)=>idx).reverse()){
    const b=makeButton(q.parts[i],'checkpointPiece','deen-path-word-piece');b.dataset.pieceIndex=String(i);
    b.disabled=state.checkpointPieces.includes(i)||state.checkpointFeedback!==null;
    b.lang='ar';b.dir='rtl';bank.append(b);
   }
   box.append(bank);
   const reset=makeButton(c.examReset,'checkpointReset','deen-path-back');
   reset.disabled=state.checkpointFeedback!==null||!state.checkpointPieces.length;box.append(reset);
  }else{
   const options=elem('div','deen-path-options');
   for(const opt of q.options){
    const b=makeButton(opt.glyph,'checkpointAnswer','deen-path-option');b.dataset.itemId=opt.id;
    b.disabled=state.checkpointFeedback!==null;b.lang='ar';b.dir='rtl';
    if(state.checkpointFeedback!==null&&opt.id===q.id)b.classList.add('deen-path-option-correct');
    options.append(b);
   }
   box.append(options);
  }
  if(q.reference)box.append(elem('p','deen-path-muted deen-path-word-reference',c.phraseVerse+' · '+q.reference));
  if(state.checkpointFeedback!==null){
   const message=elem('p','deen-path-feedback'+(state.checkpointFeedback?' is-correct':' is-wrong'),
    state.checkpointFeedback?c.examCorrect:c.examWrong);
   message.setAttribute('role','status');box.append(message);
   box.append(makeButton(state.checkpointIndex+1===CHECKPOINT.questionCount?c.examFinish:c.examNext,
    'checkpointNext','deen-path-primary'));
  }
  return box;
 }
 function checkpointMark(correct){
  if(state.view!=='checkpointQuestion'||state.checkpointFeedback!==null)return false;
  const q=checkpointItem();if(!q)return false;
  state.checkpointFeedback=correct===true;
  state.checkpointAnswers.push({id:q.id,correct:state.checkpointFeedback});update();return true;
 }
 function checkpointAnswer(id){
  const q=checkpointItem();if(!q||q.type!=='choice'||state.checkpointFeedback!==null||
     !q.options.some(o=>o.id===id))return false;
  return checkpointMark(id===q.id);
 }
 function checkpointPiece(index){
  const q=checkpointItem();index=Number(index);
  if(state.view!=='checkpointQuestion'||!q||q.type!=='build'||state.checkpointFeedback!==null||
     !Number.isInteger(index)||index<0||index>=q.parts.length||state.checkpointPieces.includes(index))return;
  state.checkpointPieces.push(index);
  if(state.checkpointPieces.length===q.parts.length)return checkpointMark(state.checkpointPieces.every((p,i)=>p===i));
  update();
 }
 function checkpointNext(){
  if(state.view!=='checkpointQuestion'||state.checkpointFeedback===null)return false;
  if(state.checkpointIndex+1===CHECKPOINT.questionCount){
   const result=CHECKPOINT.summarize(state.checkpointQuestions,state.checkpointAnswers);
   if(!result)return false;
   state.checkpointResult=result;
   const updated=CHECKPOINT.save(checkpointRead(),result);
   try{localStorage.setItem(CHECKPOINT_STORE,JSON.stringify(updated))}catch(_){}
   weeklySyncBadges();
   return show('checkpointResults');
  }
  state.checkpointIndex++;state.checkpointPieces=[];state.checkpointFeedback=null;
  return show('checkpointQuestion');
 }
 function checkpointResultView(){
  const c=t(),s=state.checkpointResult||checkpointLatest(),box=elem('section','deen-path-checkpoint-results');
  box.append(makeButton('←  '+c.examBack,'arabic','deen-path-back'),
   elem('h2','deen-path-inner-title',c.examResults));
  if(!s){box.append(elem('p','deen-path-muted',c.examNone));return box}
  const number=elem('p','deen-path-checkpoint-score',s.correct+' / '+s.total+'  ·  '+s.accuracy+'%');
  box.append(elem('p','deen-path-muted',c.examScore),number);
  const topics=elem('section','deen-path-checkpoint-topics');
  topics.append(elem('h3','deen-path-shape-subtitle',c.examAreas));
  for(const topic of s.topics){
   const line=elem('div','deen-path-checkpoint-topic');
   line.append(elem('strong','',checkpointTitle(topic.id)),
    elem('span','deen-path-checkpoint-value',topic.correct+' / '+topic.total));
   const progress=elem('div','deen-path-course-progress'),fill=elem('span');
   fill.style.width=Math.round(100*topic.correct/topic.total)+'%';progress.append(fill);line.append(progress);
   if(topic.needsReview){
    const btn=makeButton(c.examRevisit,'checkpointTopic','deen-path-secondary');btn.dataset.lessonIndex=String(topic.lessonIndex);
    line.append(btn);
   }
   topics.append(line);
  }
  box.append(topics,elem('h3','deen-path-shape-subtitle',c.examReview));
  const weak=s.topics.filter(x=>x.needsReview);
  box.append(elem('p','deen-path-muted',weak.length?weak.map(x=>checkpointTitle(x.id)).join(' · '):c.examReady));
  box.append(remedyPanel());
  const comparison=remedyTrendView();if(comparison)box.append(comparison);
  box.append(elem('p','deen-path-muted deen-path-checkpoint-note',c.examLocal));
  if(checkpointEligible())box.append(makeButton(c.examRetry,'checkpointStart','deen-path-primary'));
  return box;
 }
 function alphabetView(){
  const c=t(),box=elem('section','deen-path-arabic-landing');
  box.append(makeButton('←  '+c.back,'home','deen-path-back'));
  box.append(elem('span','deen-path-pill',c.free),elem('h2','deen-path-inner-title',c.arabic),elem('p','deen-path-muted',letterAudioCourseInfo(c.courseInfo)));
  const done=completed().length;
  box.append(elem('p','deen-path-progress-copy',c.courseProgress+' · '+done+' / '+LESSONS.length));
  const track=elem('div','deen-path-course-progress'),fill=elem('span','',undefined);
  fill.style.width=Math.round(100*done/LESSONS.length)+'%';track.appendChild(fill);box.appendChild(track);
  const mastery=masterySnapshot(),masteryButton=makeButton('','mastery','deen-path-mastery-teaser');
  masteryButton.append(elem('span','deen-path-mastery-teaser-name ds-go',c.masteryOpen));
  masteryButton.append(elem('span','deen-path-mastery-teaser-sub',
   c.masteryWritten+' · '+mastery.lessonCompleted+' / '+mastery.lessonTotal+'   ·   '+
   c.masteryPracticed+' · '+mastery.practiced+' / '+mastery.total));
  box.append(masteryButton);
  const first10=first10Panel();if(first10)box.append(first10);
  box.append(foundationPanel());
  if(ASSESSMENT)box.append(assessmentPanel());
  box.append(checkpointPanel());
  const daily=dailySnapshot(),dailyButton=makeButton('','daily','deen-path-daily-teaser');
  dailyButton.append(elem('span','deen-path-daily-teaser-name ds-go',c.dailyOpen),
   elem('span','deen-path-daily-teaser-sub',c.dailyProgress+' · '+daily.completed+' / '+daily.total+
   '  ·  '+c.dailyGoal+' · '+daily.minutes+' '+c.dailyMinutes));
  box.append(dailyButton);
  box.append(makeButton(c.weekOpen,'weekly','deen-path-weekly-link ds-go'));
  const list=elem('div','deen-path-course-grid');
  LESSONS.forEach((lesson,i)=>{
   const locked=!isUnlocked(i),done=completed().includes(lesson.id);
   const card=makeButton('', 'group','deen-path-course-item'+(done?' is-completed':'')+(locked?' is-locked':''));
   card.dataset.lessonIndex=String(i);
   card.disabled=locked;
   const upper=elem('span','deen-path-course-item-top');
   upper.append(elem('span','deen-path-course-number',c.lesson+' '+(i+1)),elem('span','deen-path-course-status',done?'✓ '+c.done:locked?'🔒 '+c.locked:c.new));
   const glyphs=elem('span','deen-path-course-glyphs',lesson.letters.map(x=>x.glyph).join('  '));glyphs.lang='ar';glyphs.dir='rtl';
   card.append(upper,glyphs,elem('span','deen-path-course-item-foot',lesson.letters.length+' '+c.letters+' · '+c.groupTitle));
   list.append(card);
  });
  box.appendChild(list);
  box.appendChild(vowelRoadmap());
  box.appendChild(readingRoadmap());
  box.appendChild(wordRoadmap());
  // The listening lessons appear once their recordings are in the app.
  if(LISTENING_LESSONS.some(x=>LISTENING.lessonReady(x.id)))box.appendChild(listeningRoadmap());
  box.appendChild(meaningRoadmap());
  box.appendChild(phraseRoadmap());
  box.appendChild(patternRoadmap());
  box.appendChild(spacedReviewDashboard());
  if(done===LESSONS.length)box.appendChild(elem('p','deen-path-completed',c.courseComplete+' ✓'));
  const details=elem('details','deen-path-atlas-details');
  const summary=elem('summary','',c.allLetters);details.appendChild(summary);
  details.append(elem('p','deen-path-muted',c.atlasHelp),shapeAtlas(LETTERS));
  box.append(details);
  return box;
 }
 function vowelRoadmap(){
  const c=t(),wrap=elem('section','deen-path-vowel-section');
  wrap.append(elem('h3','deen-path-shape-subtitle',c.vowelHeading),elem('p','deen-path-muted',c.vowelSubtitle));
  const vc=vowelCompleted().length;
  wrap.append(elem('p','deen-path-progress-copy',c.vowelProgress+' · '+vc+' / '+PHONIC_LESSONS.length));
  const bar=elem('div','deen-path-course-progress'),fill=elem('span');
  fill.style.width=Math.round(100*vc/PHONIC_LESSONS.length)+'%';
  bar.append(fill);wrap.append(bar);
  for(const lesson of PHONIC_LESSONS){
   const i=lesson.index,locked=!isUnlocked(i),done=vowelCompleted().includes(lesson.id);
   const card=makeButton('','group','deen-path-course-item deen-path-vowel-item'+(done?' is-completed':'')+(locked?' is-locked':''));
   card.dataset.lessonIndex=String(i);card.disabled=locked;
   const upper=elem('span','deen-path-course-item-top');
   upper.append(elem('span','deen-path-course-number',c.vowelLesson+' '+(i-LESSONS.length+1)),elem('span','deen-path-course-status',done?'✓ '+c.done:locked?'🔒 '+(i===LESSONS.length?c.vowelLocked:c.locked):c.vowelReady));
   const chars=elem('span','deen-path-course-glyphs',lesson.items.map(x=>x.glyph).join('  '));
   chars.lang='ar';chars.dir='rtl';
   card.append(upper,chars,elem('span','deen-path-course-item-foot',(lesson.kind==='harakat'?c.markTitle:c.syllableTitle)+' · '+c.free));
   wrap.append(card);
  }
  if(vc===PHONIC_LESSONS.length)wrap.append(elem('p','deen-path-completed',c.vowelComplete+' ✓'));
  return wrap;
 }
 function readingRoadmap(){
  const c=t(),box=elem('section','deen-path-reading-section'),done=readingCompleted().length;
  box.append(elem('h3','deen-path-shape-subtitle',c.readHeading),elem('p','deen-path-muted',c.readSub));
  box.append(elem('p','deen-path-progress-copy',c.readProgress+' · '+done+' / '+READING_LESSONS.length));
  const bar=elem('div','deen-path-course-progress'),fill=elem('span');
  fill.style.width=Math.round(done/READING_LESSONS.length*100)+'%';
  bar.append(fill);box.append(bar);
  for(const lesson of READING_LESSONS){
   const locked=!isUnlocked(lesson.index),complete=readingCompleted().includes(lesson.id);
   const card=makeButton('','group','deen-path-course-item deen-path-reading-item'+(complete?' is-completed':'')+(locked?' is-locked':''));
   card.dataset.lessonIndex=String(lesson.index);card.disabled=locked;
   const title=c[lesson.kind+'Title'];
   const top=elem('span','deen-path-course-item-top');
   top.append(elem('span','deen-path-course-number',c.readLesson+' '+(lesson.index-LESSONS.length-PHONIC_LESSONS.length+1)+' · '+title),
    elem('span','deen-path-course-status',complete?'✓ '+c.done:locked?'🔒 '+(lesson.index===READING.startIndex?c.readLocked:c.locked):c.readReady));
   const forms=elem('span','deen-path-course-glyphs',lesson.items.map(item=>item.glyph).join('   '));forms.lang='ar';forms.dir='rtl';
   card.append(top,forms,elem('span','deen-path-course-item-foot',c.free+' · '+title));
   box.append(card);
  }
  if(done===READING_LESSONS.length)box.append(elem('p','deen-path-completed',c.readAllDone+' ✓'));
  return box;
 }
 function wordRoadmap(){
  const c=t(),box=elem('section','deen-path-word-section'),done=wordCompleted().length;
  box.append(elem('h3','deen-path-shape-subtitle',c.wordHeading),elem('p','deen-path-muted',c.wordSub));
  box.append(elem('p','deen-path-progress-copy',c.wordProgress+' · '+done+' / '+WORD_LESSONS.length));
  const bar=elem('div','deen-path-course-progress'),fill=elem('span');fill.style.width=Math.round(done/WORD_LESSONS.length*100)+'%';bar.append(fill);box.append(bar);
  for(const lesson of WORD_LESSONS){
   const locked=!isUnlocked(lesson.index),complete=wordCompleted().includes(lesson.id);
   const card=makeButton('','group','deen-path-course-item deen-path-word-item'+(complete?' is-completed':'')+(locked?' is-locked':''));
   card.dataset.lessonIndex=String(lesson.index);card.disabled=locked;
   const title=lesson.kind==='syllable-build'?c.wordSyllablesTitle:lesson.kind==='word-build'?c.wordWordsTitle:c.wordQuranTitle;
   const top=elem('span','deen-path-course-item-top');
   top.append(elem('span','deen-path-course-number',c.wordLesson+' '+(lesson.index-WORDS.startIndex+1)+' · '+title),elem('span','deen-path-course-status',complete?'✓ '+c.done:locked?'🔒 '+(lesson.index===WORDS.startIndex?c.wordLocked:c.locked):c.new));
   const forms=elem('span','deen-path-course-glyphs',lesson.items.map(x=>x.glyph).join('   '));forms.lang='ar';forms.dir='rtl';
   card.append(top,forms,elem('span','deen-path-course-item-foot',c.free+' · '+title));box.append(card);
  }
  if(done===WORD_LESSONS.length)box.append(elem('p','deen-path-completed',c.wordAllDone+' ✓'));
  return box;
 }
 function meaningRoadmap(){
  const c=t(),box=elem('section','deen-path-meaning-section'),done=meaningCompleted().length;
  box.append(elem('h3','deen-path-shape-subtitle',c.meaningHeading),elem('p','deen-path-muted',c.meaningSub));
  box.append(elem('p','deen-path-progress-copy',c.meaningProgress+' · '+done+' / '+MEANING_LESSONS.length));
  const bar=elem('div','deen-path-course-progress'),fill=elem('span');fill.style.width=Math.round(100*done/MEANING_LESSONS.length)+'%';bar.append(fill);box.append(bar);
  for(const lesson of MEANING_LESSONS){
   const complete=meaningCompleted().includes(lesson.id),locked=!isUnlocked(lesson.index);
   const title=lesson.kind==='meaning-gloss'?c.meaningGlossTitle:lesson.kind==='meaning-role'?c.meaningRoleTitle:c.meaningOrderTitle;
   const card=makeButton('','group','deen-path-course-item deen-path-meaning-item'+(complete?' is-completed':'')+(locked?' is-locked':''));
   card.dataset.lessonIndex=String(lesson.index);card.disabled=locked;
   const top=elem('span','deen-path-course-item-top');
   top.append(elem('span','deen-path-course-number',c.meaningLesson+' '+(lesson.index-MEANING.startIndex+1)+' · '+title),
    elem('span','deen-path-course-status',complete?'✓ '+c.done:locked?'🔒 '+(lesson.index===MEANING.startIndex?c.meaningPrereq:c.locked):c.meaningReady));
   const glyph=elem('span','deen-path-course-glyphs',lesson.items.slice(0,4).map(x=>x.glyph).join('  '));glyph.lang='ar';glyph.dir='rtl';
   card.append(top,glyph,elem('span','deen-path-course-item-foot',c.free+' · '+title));box.append(card);
  }
  if(done===MEANING_LESSONS.length)box.append(elem('p','deen-path-completed',c.meaningDone+' ✓'));
  return box;
 }
 function phraseRoadmap(){
  const c=t(),box=elem('section','deen-path-phrase-section'),done=phraseCompleted().length;
  box.append(elem('h3','deen-path-shape-subtitle',c.phraseHeading),elem('p','deen-path-muted',c.phraseSub));
  box.append(elem('p','deen-path-progress-copy',done+' / '+PHRASE_LESSONS.length));
  const bar=elem('div','deen-path-course-progress'),fill=elem('span');fill.style.width=Math.round(100*done/PHRASE_LESSONS.length)+'%';bar.append(fill);box.append(bar);
  for(const lesson of PHRASE_LESSONS){
   const complete=phraseCompleted().includes(lesson.id),locked=!isUnlocked(lesson.index);
   const title=lesson.kind==='phrase-vocab'?c.phraseVocabTitle:lesson.kind==='phrase-context'?c.phraseContextTitle:c.phraseOrderTitle;
   const card=makeButton('','group','deen-path-course-item deen-path-phrase-item'+(complete?' is-completed':'')+(locked?' is-locked':''));
   card.dataset.lessonIndex=String(lesson.index);card.disabled=locked;
   const top=elem('span','deen-path-course-item-top');
   top.append(elem('span','deen-path-course-number',c.lesson+' '+(lesson.index+1)+' · '+title),
    elem('span','deen-path-course-status',complete?'✓ '+c.done:locked?'🔒 '+(lesson.index===PHRASES.startIndex?c.phrasePrereq:c.locked):c.new));
   const glyph=elem('span','deen-path-course-glyphs',lesson.items.map(x=>x.glyph).join('   '));glyph.lang='ar';glyph.dir='rtl';
   card.append(top,glyph,elem('span','deen-path-course-item-foot',c.free+' · '+title));box.append(card);
  }
  if(done===PHRASE_LESSONS.length)box.append(elem('p','deen-path-completed',c.phraseDone+' ✓'));
  return box;
 }
 function patternRoadmap(){
  const c=t(),box=elem('section','deen-path-pattern-section'),done=patternCompleted().length;
  box.append(elem('h3','deen-path-shape-subtitle',c.patternHeading),elem('p','deen-path-muted',c.patternSub));
  box.append(elem('p','deen-path-progress-copy',done+' / '+PATTERN_LESSONS.length));
  const prog=elem('div','deen-path-course-progress'),fill=elem('span');fill.style.width=Math.round(done/PATTERN_LESSONS.length*100)+'%';prog.append(fill);box.append(prog);
  for(const lesson of PATTERN_LESSONS){
   const complete=patternCompleted().includes(lesson.id),locked=!isUnlocked(lesson.index);
   const title=lesson.kind==='pattern-vocab'?c.patternVocabTitle:lesson.kind==='pattern-context'?c.patternContextTitle:c.patternStructureTitle;
   const btn=makeButton('','group','deen-path-course-item deen-path-pattern-item'+(complete?' is-completed':'')+(locked?' is-locked':''));
   btn.dataset.lessonIndex=String(lesson.index);btn.disabled=locked;
   const upper=elem('span','deen-path-course-item-top');
   upper.append(elem('span','deen-path-course-number',c.lesson+' '+(lesson.index+1)+' · '+title),
     elem('span','deen-path-course-status',complete?'✓ '+c.done:locked?'🔒 '+(lesson.index===PATTERNS.startIndex?c.patternPrereq:c.locked):c.new));
   const glyph=elem('span','deen-path-course-glyphs',lesson.items.map(x=>x.glyph).join('  '));glyph.lang='ar';glyph.dir='rtl';
   btn.append(upper,glyph,elem('span','deen-path-course-item-foot',c.free+' · '+title));box.append(btn);
  }
  return box;
 }
 function adaptivePanel(){
  const c=t(),s=adaptiveSnapshot(),box=elem('section','deen-path-adaptive-section');
  box.append(elem('h3','deen-path-shape-subtitle',c.heading),elem('p','deen-path-muted',c.intro));
  const metrics=elem('div','deen-path-adaptive-metrics');
  if(s.lastQuestions!==null){
   metrics.append(elem('span','deen-path-adaptive-stat',(s.lastMistakes?c.mistake+' · '+s.lastMistakes+' / '+s.lastQuestions:c.noMistake)));
   metrics.append(elem('span','deen-path-adaptive-stat',c.clean+' · '+s.cleanRunStreak));
  }
  metrics.append(elem('span','deen-path-adaptive-stat',c.count+' · '+s.available));
  box.append(metrics);
  if(s.available)box.append(makeButton(c.ready+' ('+s.available+')','startAdaptive','deen-path-primary'));
  else box.append(elem('p','deen-path-muted',c.noCards));
  if(s.mode==='advance'&&s.nextLesson){
   const b=makeButton(c.continue+' · '+t().lesson+' '+(s.nextLesson.index+1),'adaptiveNext','deen-path-adaptive-next');
   b.dataset.lessonIndex=String(s.nextLesson.index);box.append(b);
  }
  box.append(elem('p','deen-path-muted deen-path-adaptive-note',c.note));return box;
 }
 function startAdaptive(){
  const s=adaptiveSnapshot();
  if(!s.cards.length)return false;
  const queue=s.cards.map(id=>REVIEW_CARDS.find(x=>x.id===id)).filter(Boolean);
  if(!queue.length)return false;
  state.reviewQueue=queue;state.reviewIndex=0;state.correct=false;state.feedback='';state.reviewMode='adaptive';
  return show('review');
 }
 function foundationPanel(){
  const c=t(),s=foundationSnapshot(),box=elem('section','deen-path-foundation-review-section');
  box.append(elem('h3','deen-path-shape-subtitle',c.foundationHeading),elem('p','deen-path-muted',c.foundationIntro));
  const summary=elem('p','deen-path-progress-copy',
   s.learned+' / '+s.total+'   ·   '+c.foundationDue+' · '+s.due+'   ·   '+c.foundationErrors+' · '+s.weak);
  box.append(summary);
  const list=elem('div','deen-path-foundation-topics');
  // Only "letters" has a shared label; the other review kinds are named here for all five locales.
  const kinds={tr:{vowels:'hareke',reading:'okuma',words:'kelime'},en:{vowels:'vowel marks',reading:'reading',words:'words'},ar:{vowels:'حركات',reading:'قراءة',words:'كلمات'},de:{vowels:'Vokalzeichen',reading:'Lesen',words:'Wörter'},fr:{vowels:'voyelles',reading:'lecture',words:'mots'}}[lang()]||{};
  for(const g of s.groups)list.append(elem('span','deen-path-foundation-topic',(c[g.kind]||kinds[g.kind]||g.kind)+' · '+g.available));
  box.append(list);
  if(s.ids.length)box.append(makeButton(c.foundationStart+' ('+s.ids.length+')','startFoundation','deen-path-primary'));
  else box.append(elem('p','deen-path-muted',c.foundationEmpty));
  box.append(elem('p','deen-path-muted deen-path-adaptive-note',c.foundationNote));
  return box;
 }
 function startFoundation(){
  const s=foundationSnapshot();
  const queue=s.ids.map(id=>FOUNDATION.byId[id]).filter(Boolean);
  if(!queue.length)return false;
  state.foundationQueue=queue;state.foundationIndex=0;state.foundationPieces=[];
  state.foundationCorrect=false;state.foundationFeedback='';state.foundationWrong=false;
  return show('foundationReview');
 }
 function foundationItem(){return state.foundationQueue[state.foundationIndex]}
 function foundationReviewView(){
  const c=t(),item=foundationItem(),box=elem('section','deen-path-lesson deen-path-foundation-review-view');
  if(!item)return box;
  const building=item.kind==='words'&&item.parts.length>0;
  box.append(makeButton('←  '+c.foundationBack,'arabic','deen-path-back'),elem('div','deen-path-kicker',c.foundationHeading));
  box.append(elem('p','deen-path-question-count',c.foundationProgress+' '+(state.foundationIndex+1)+' / '+state.foundationQueue.length));
  box.append(elem('h2','deen-path-inner-title',building?c.foundationBuild:c.foundationQuestion));
  const label=elem('div','deen-path-foundation-prompt',item.names?.[lang()]||item.names?.tr||item.glyph);
  box.append(label);
  if(building){
   const preview=elem('div','deen-path-word-built',state.foundationPieces.map(i=>item.parts[i]).join('')||'···');
   preview.lang='ar';preview.dir='rtl';box.append(preview);
   const choices=elem('div','deen-path-word-pieces');
   for(const idx of item.parts.map((_,i)=>i).reverse()){
    const b=makeButton(item.parts[idx],'foundationPiece','deen-path-word-piece');
    b.dataset.pieceIndex=String(idx);b.disabled=state.foundationPieces.includes(idx);
    b.lang='ar';b.dir='rtl';choices.append(b);
   }
   box.append(choices);
   const reset=makeButton(c.foundationReset,'foundationReset','deen-path-back deen-path-word-reset');
   reset.disabled=!state.foundationPieces.length||state.foundationCorrect;box.append(reset);
  }else{
   const lesson=ALL_LESSONS[item.lessonIndex],pool=(lesson.letters||lesson.items);
   const choices=elem('div','deen-path-options');
   const start=(state.foundationIndex+1)%pool.length;
   for(const candidate of [...pool.slice(start),...pool.slice(0,start)]){
    const b=makeButton(candidate.glyph,'foundationAnswer','deen-path-option');
    b.dataset.itemId=candidate.id;b.lang='ar';b.dir='rtl';
    if(state.foundationCorrect&&candidate.id===item.id)b.classList.add('deen-path-option-correct');
    choices.append(b);
   }
   box.append(choices);
  }
  if(item.reference)box.append(elem('p','deen-path-muted deen-path-word-reference',c.phraseVerse+' · '+item.reference));
  if(state.foundationFeedback){
   const feedback=elem('p','deen-path-feedback'+(state.foundationCorrect?' is-correct':' is-wrong'),state.foundationFeedback);
   feedback.setAttribute('role','status');box.append(feedback);
  }
  if(state.foundationCorrect)box.append(makeButton(
    state.foundationIndex+1===state.foundationQueue.length?c.foundationFinish:c.foundationNext,'foundationNext','deen-path-primary'));
  return box;
 }
 function foundationAnswer(id){
  if(state.view!=='foundationReview'||state.foundationCorrect)return;
  const item=foundationItem();if(!item||item.parts.length)return;
  const pool=ALL_LESSONS[item.lessonIndex].letters||ALL_LESSONS[item.lessonIndex].items;
  if(!pool.some(c=>c.id===id))return;
  const correct=id===item.id;
  if(!correct){if(!state.foundationWrong){foundationWrite(FOUNDATION.grade(foundationRead(),item.id,false));state.foundationWrong=true}}
  else{foundationWrite(FOUNDATION.grade(foundationRead(),item.id,true));state.foundationCorrect=true}
  state.foundationFeedback=correct?t().correct:t().wrong;update();
 }
 function foundationPiece(index){
  if(state.view!=='foundationReview'||state.foundationCorrect)return;
  const item=foundationItem();index=Number(index);
  if(!item||!item.parts.length||!Number.isInteger(index)||index<0||index>=item.parts.length||
     state.foundationPieces.includes(index))return;
  state.foundationPieces.push(index);
  if(state.foundationPieces.length===item.parts.length){
   const correct=state.foundationPieces.every((part,i)=>part===i);
   if(!correct){if(!state.foundationWrong){foundationWrite(FOUNDATION.grade(foundationRead(),item.id,false));state.foundationWrong=true}}
   else{foundationWrite(FOUNDATION.grade(foundationRead(),item.id,true));state.foundationCorrect=true}
   state.foundationFeedback=correct?t().correct:t().wrong;
  }
  update();
 }
 function foundationReset(){
  if(state.view!=='foundationReview'||state.foundationCorrect||!foundationItem()?.parts.length)return;
  state.foundationPieces=[];state.foundationFeedback='';update();
 }
 function foundationNext(){
  if(state.view!=='foundationReview'||!state.foundationCorrect)return;
  if(state.foundationIndex+1===state.foundationQueue.length){
   foundationWrite(FOUNDATION.finish(foundationRead(),state.foundationQueue.map(x=>x.id)));
   show('foundationDone');return;
  }
  state.foundationIndex++;state.foundationPieces=[];state.foundationCorrect=false;
  state.foundationFeedback='';state.foundationWrong=false;update();
 }
 function foundationDoneView(){
  const c=t(),box=elem('section','deen-path-completion');
  box.append(elem('div','deen-path-complete-star','✦'),
   elem('h2','deen-path-inner-title',c.foundationFinish),
   elem('p','deen-path-muted',c.foundationNote),
   makeButton(c.foundationBack,'arabic','deen-path-primary'));
  return box;
 }
 function weeklyGoalsView(){
  const c=t(),stats=weeklyGoalSnapshot(),box=elem('section','deen-path-week-goals');
  if(!stats)return box;
  box.append(elem('h3','deen-path-shape-subtitle',c.goalHeading),
   elem('p','deen-path-muted',c.goalIntro),
   elem('p','deen-path-goal-basis',stats.hasPreviousEvidence?c.goalPersonal:c.goalFresh));
  const period=elem('p','deen-path-goal-period',c.goalWeek+' · '+stats.start+' — '+stats.end);
  box.append(period);
  const goals=elem('div','deen-path-goal-list');
  const titles={active:c.goalDays,lessons:c.goalLessons,reviews:c.goalReviews};
  for(const g of stats.goals){
   const line=elem('div','deen-path-goal-item');
   const heading=elem('div','deen-path-goal-item-head');
   heading.append(elem('strong','',titles[g.id]||g.id),
    elem('span','',Math.min(g.current,g.target)+' / '+g.target));
   const track=elem('div','deen-path-course-progress'),fill=elem('span');
   fill.style.width=Math.round(Math.min(1,g.current/g.target)*100)+'%';
   track.append(fill);line.append(heading,track);goals.append(line);
  }
  box.append(goals);
  if(stats.allGoalsMet)box.append(elem('p','deen-path-goal-complete','✓ '+c.goalComplete));
  box.append(elem('h3','deen-path-shape-subtitle',c.goalRewards));
  const rewards=elem('div','deen-path-goal-rewards');
  const names={'first-steps':c.goalBronze,steady:c.goalSilver,committed:c.goalGold};
  const symbols={'first-steps':'✦',steady:'◆',committed:'★'};
  for(const tier of stats.rewards){
   const card=elem('div','deen-path-goal-reward'+(tier.earned?' is-earned':''));
   card.append(elem('span','deen-path-goal-reward-symbol',symbols[tier.id]),
    elem('strong','',names[tier.id]),
    elem('span','deen-path-goal-reward-progress',
     tier.earned?'✓ '+c.goalEarned:tier.progress+' / '+tier.days+' · '+c.goalLocked));
   rewards.append(card);
  }
  box.append(rewards);
  const archives=Object.entries(weeklyBadges().weeks).filter(([key,ids])=>key!==stats.key&&ids.length).slice(-6).reverse();
  const history=elem('div','deen-path-goal-archive');
  history.append(elem('h3','deen-path-shape-subtitle',c.goalArchive));
  if(!archives.length)history.append(elem('p','deen-path-muted',c.goalNoArchive));
  else for(const [week,ids] of archives)history.append(
   elem('p','deen-path-goal-archive-line',week+' · '+ids.map(id=>names[id]||id).join(', ')));
  box.append(history,elem('p','deen-path-muted deen-path-goal-note',c.goalOptional));
  return box;
 }
 function weeklyView(){
  const c=t(),stats=weeklySnapshot(),box=elem('section','deen-path-weekly-screen');
  box.append(makeButton('←  '+c.weekBack,'arabic','deen-path-back'),
   elem('div','deen-path-kicker',c.weekHeading),
   elem('h2','deen-path-inner-title',c.weekHeading),
   elem('p','deen-path-muted',c.weekIntro));
  const metrics=elem('div','deen-path-weekly-metrics');
  const nums=[[c.weekLessons,stats.lessonCount],[c.weekReviews,stats.reviewCount],
   [c.weekActive,stats.activeDays+' / 7'],[c.weekExams,stats.assessmentCount]];
  for(const [label,value] of nums){
   const item=elem('div','deen-path-weekly-stat');
   item.append(elem('strong','',String(value)),elem('span','',label));metrics.append(item);
  }
  box.append(metrics);
  box.append(weeklyGoalsView());
  const graph=elem('section','deen-path-weekly-history');
  graph.append(elem('h3','deen-path-shape-subtitle',c.weekDays));
  const days=elem('div','deen-path-weekly-days');
  const formatter=new Intl.DateTimeFormat(
   {tr:'tr-TR',en:'en-US',ar:'ar',de:'de-DE',fr:'fr-FR'}[lang()]||'tr-TR',
   {weekday:'short'});
  for(const d of stats.days){
   const date=new Date(Number(d.day.slice(0,4)),Number(d.day.slice(5,7))-1,Number(d.day.slice(8,10)),12);
   const day=elem('div','deen-path-weekly-day'+(d.day===stats.end?' is-today':''));
   const label=formatter.format(date);
   const count=d.lessons+d.reviews+d.assessments;
   const column=elem('div','deen-path-weekly-bar');
   const bar=elem('span','deen-path-weekly-bar-fill');
   bar.style.height=(count?Math.max(15,Math.min(100,count*16)):0)+'%';
   column.append(bar);
   day.append(elem('strong','deen-path-weekly-count',String(count)),column,
    elem('span','deen-path-weekly-daylabel',label),
    elem('span','deen-path-weekly-daydate',d.day.slice(8,10)));
   day.setAttribute('aria-label',
    d.day+' · '+c.weekDayLessons+' '+d.lessons+' · '+c.weekDayReviews+' '+d.reviews+
    ' · '+c.weekDayExams+' '+d.assessments);
   days.append(day);
  }
  graph.append(days);
  if(!stats.hasAnyActivity)graph.append(elem('p','deen-path-muted',c.weekNone));
  box.append(graph);
  const exams=elem('section','deen-path-weekly-exams');
  exams.append(elem('h3','deen-path-shape-subtitle',c.weekExamHeading));
  if(!stats.mostRecentScores.length)exams.append(elem('p','deen-path-muted',c.weekNoExam));
  else{
   for(const [i,s] of stats.mostRecentScores.entries()){
    const label=stats.mostRecentScores.length===2&&i===0?c.weekPrevious:c.weekLatest;
    const line=elem('div','deen-path-weekly-examrow');
    line.append(elem('span','',label),elem('strong','',s.correct+' / '+s.total));exams.append(line);
   }
   if(stats.scoreChange!==null){
    const delta=stats.scoreChange;
    const line=elem('p','deen-path-weekly-delta'+(delta>0?' is-up':delta<0?' is-down':''),
     c.weekChange+' · '+(delta>0?'+':'')+delta+' / 20');
    exams.append(line);
   }
  }
  box.append(exams,elem('p','deen-path-muted deen-path-weekly-note',c.weekLocal),
   elem('p','deen-path-muted deen-path-weekly-note',c.weekTime));
  return box;
 }
 function dailyView(){
  const c=t(),plan=dailySnapshot(),box=elem('section','deen-path-daily-screen');
  box.append(makeButton('←  '+c.dailyBack,'arabic','deen-path-back'),
   elem('div','deen-path-kicker',c.dailyHeading),
   elem('h2','deen-path-inner-title',c.dailyHeading),
   elem('p','deen-path-muted',c.dailyIntro));
  const selector=elem('section','deen-path-daily-setting');
  selector.append(elem('h3','deen-path-shape-subtitle',c.dailyPick));
  const choices=elem('div','deen-path-daily-choices');
  for(const minutes of DAILY.allowedMinutes){
   const b=makeButton(minutes+' '+c.dailyMinutes,'dailyMinutes','deen-path-daily-choice'+(plan.minutes===minutes?' is-selected':''));
   b.dataset.minutes=String(minutes);b.setAttribute('aria-pressed',String(plan.minutes===minutes));choices.append(b);
  }
  selector.append(choices,elem('p','deen-path-muted',c.dailyDurationNote));box.append(selector);
  const progress=elem('section','deen-path-daily-progress');
  progress.append(elem('h3','deen-path-shape-subtitle',c.dailyProgress));
  progress.append(elem('p','deen-path-daily-score',plan.completed+' / '+plan.total));
  const bar=elem('div','deen-path-course-progress'),fill=elem('span');fill.style.width=plan.completionPct+'%';bar.append(fill);
  progress.append(bar);
  const breakdown=elem('div','deen-path-daily-breakdown');
  breakdown.append(elem('span','',c.dailyLesson+' · '+plan.lessonDone+' / '+plan.lessonQuota));
  breakdown.append(elem('span','',c.dailyReview+' · '+plan.reviewDone+' / '+plan.reviewQuota));
  progress.append(breakdown);box.append(progress);
  const tasks=elem('section','deen-path-daily-tasks');
  tasks.append(elem('h3','deen-path-shape-subtitle',c.dailyGoal));
  if(plan.nextLesson){
   const b=makeButton(c.dailyNext+' · '+c.lesson+' '+(plan.nextLesson.index+1),'dailyLesson','deen-path-primary');
   b.dataset.lessonIndex=String(plan.nextLesson.index);tasks.append(b);
  }else if(!plan.lessonQuota)tasks.append(elem('p','deen-path-muted',c.dailyNoLesson));
  else if(!plan.remainingLesson)tasks.append(elem('p','deen-path-daily-check','✓ '+c.dailyLesson+' · '+c.dailyCompleted));
  if(plan.remainingReviews>0){
   if(plan.dueCount)tasks.append(makeButton(c.dailyPractice+' ('+plan.dueCount+')','startReview','deen-path-primary'));
   else if(plan.weakCount)tasks.append(makeButton(c.dailyWeakPractice+' ('+plan.weakCount+')','startWeakReview','deen-path-secondary'));
   else tasks.append(elem('p','deen-path-muted',c.dailyNoDue));
  }else if(plan.reviewQuota)tasks.append(elem('p','deen-path-daily-check','✓ '+c.dailyReview+' · '+c.dailyCompleted));
  if(plan.total===0||plan.completed===plan.total)tasks.append(elem('p','deen-path-daily-done','✓ '+c.dailyDone));
  box.append(tasks);
  box.append(makeButton(c.weekOpen,'weekly','deen-path-weekly-link ds-go'));
  box.append(checkpointPanel());
  if(remedyPlan().key)box.append(remedyPanel());
  box.append(foundationPanel());
  box.append(adaptivePanel());
  box.append(elem('p','deen-path-muted deen-path-daily-note',c.dailyLocal),
   elem('p','deen-path-muted deen-path-daily-note',c.masteryPrivacy));
  return box;
 }
 function masteryView(){
  const c=t(),stats=masterySnapshot(),box=elem('section','deen-path-mastery-screen');
  box.append(makeButton('←  '+c.masteryBack,'arabic','deen-path-back'),
   elem('div','deen-path-kicker',c.masteryHeading),
   elem('h2','deen-path-inner-title',c.masteryHeading),
   elem('p','deen-path-muted',c.masteryIntro));
  const metrics=elem('div','deen-path-mastery-metrics');
  for(const [label,value] of [
   [c.masteryWritten,stats.lessonCompleted+' / '+stats.lessonTotal],
   [c.masteryPracticed,stats.practiced+' / '+stats.total],
   [c.masteryDue,String(stats.due)],
   [c.masteryWeak,String(stats.weak)]
  ]){
   const tile=elem('div','deen-path-mastery-metric');tile.append(elem('span','deen-path-mastery-number',value),
    elem('span','deen-path-mastery-label',label));metrics.append(tile);
  }
  box.append(metrics);
  const levels=elem('section','deen-path-mastery-levels');
  levels.append(elem('h3','deen-path-shape-subtitle',c.masteryStages));
  const pairs=[
   ['notStarted',c.masteryNotStarted],['needsPractice',c.masteryNeedsPractice],
   ['learning',c.masteryLearning],['strengthening',c.masteryStrengthening]
  ];
  for(const [id,title] of pairs){
   const row=elem('div','deen-path-mastery-level-row');
   row.append(elem('span','deen-path-mastery-level-label',title),elem('span','deen-path-mastery-level-count',String(stats.levels[id])));
   const bar=elem('div','deen-path-course-progress'),fill=elem('span');
   fill.style.width=Math.round(100*stats.levels[id]/stats.total)+'%';
   bar.append(fill);row.append(bar);levels.append(row);
  }
  levels.append(elem('p','deen-path-muted deen-path-mastery-limit',c.masteryLevelsNote));
  box.append(levels);
  const action=elem('div','deen-path-mastery-actions');
  if(stats.due)action.append(makeButton(c.masteryPracticeDue+' ('+stats.due+')','startReview','deen-path-primary'));
  if(stats.weak)action.append(makeButton(c.masteryPracticeWeak+' ('+stats.weak+')','startWeakReview','deen-path-secondary'));
  const first=ALL_LESSONS.find(x=>!LISTENING_LESSONS.includes(x)&&!lessonIsDone(x)&&isUnlocked(x.index));
  if(first){const b=makeButton(c.masteryContinue,'masteryContinue','deen-path-secondary');b.dataset.lessonIndex=String(first.index);action.append(b)}
  if(action.childElementCount)box.append(action);
  const topics=elem('section','deen-path-mastery-topics');
  topics.append(elem('h3','deen-path-shape-subtitle',c.masteryGroupHeading));
  for(const group of stats.groupSummary){
   const line=elem('div','deen-path-mastery-topic');
   line.append(elem('span','deen-path-mastery-topic-name',c[group.titleKey]),
    elem('span','deen-path-mastery-topic-count',group.practiced+' / '+group.total));
   const progress=elem('div','deen-path-course-progress'),fill=elem('span');
   fill.style.width=Math.round(100*group.practiced/group.total)+'%';progress.append(fill);line.append(progress);
   const note=elem('small','deen-path-muted',c.masteryDue+' · '+group.due+'   ·   '+c.masteryWeak+' · '+group.weak);
   line.append(note);topics.append(line);
  }
  box.append(topics);
  const catalogue=elem('section','deen-path-mastery-catalogue');
  catalogue.append(elem('h3','deen-path-shape-subtitle',c.masteryCardsTitle));
  const filters=elem('div','deen-path-mastery-filters');
  for(const [id,label] of [['all',c.masteryFilterAll],['due',c.masteryFilterDue],['weak',c.masteryFilterWeak],['new',c.masteryFilterNew]]){
   const b=makeButton(label,'masteryFilter','deen-path-mastery-filter'+(state.masteryFilter===id?' is-active':''));
   b.dataset.filter=id;b.setAttribute('aria-pressed',String(state.masteryFilter===id));filters.append(b);
  }
  catalogue.append(filters);
  const filtered=stats.cards.filter(item=>state.masteryFilter==='due'?item.due:
   state.masteryFilter==='weak'?item.weak:state.masteryFilter==='new'?item.level==='notStarted':true);
  if(!filtered.length)catalogue.append(elem('p','deen-path-muted',c.masteryEmpty));
  else for(const item of filtered){
   const row=elem('div','deen-path-mastery-card');
   const title=elem('span','deen-path-mastery-word',item.glyph);title.lang='ar';title.dir='rtl';
   const copy=elem('div','deen-path-mastery-word-copy');
   copy.append(elem('strong','',item.gloss[lang()]||item.gloss.tr),
    elem('small','deen-path-muted',item.reference+' · '+c[['notStarted','needsPractice','learning','strengthening'].includes(item.level)?{
     notStarted:'masteryNotStarted',needsPractice:'masteryNeedsPractice',learning:'masteryLearning',strengthening:'masteryStrengthening'
    }[item.level]:'masteryNotStarted']));
   const footer=elem('small','deen-path-muted',c.masteryAttempts+' · '+item.attempts+
    '   ·   '+c.masteryMistakes+' · '+item.mistakes);
   copy.append(footer);
   if(item.due)copy.append(elem('small','deen-path-mastery-due',c.masteryNext+' · '+c.masteryNow));
   else if(item.dueAt!==null){
    let dateText=c.masteryNextNone;
    try{dateText=new Intl.DateTimeFormat(({tr:'tr-TR',en:'en-US',ar:'ar',de:'de-DE',fr:'fr-FR'})[lang()]||'tr-TR',
     {year:'numeric',month:'short',day:'numeric'}).format(new Date(item.dueAt))}catch(_){}
    copy.append(elem('small','deen-path-muted',c.masteryNext+' · '+dateText));
   }else copy.append(elem('small','deen-path-muted',c.masteryNext+' · '+c.masteryNextNone));
   row.append(title,copy);catalogue.append(row);
  }
  box.append(catalogue);
  box.append(elem('p','deen-path-muted deen-path-mastery-limit',c.masteryPrivacy),
   elem('p','deen-path-muted deen-path-mastery-limit',c.masteryLocalOnly));
  return box;
 }
 function spacedReviewDashboard(){
  const c=t(),box=elem('section','deen-path-spaced-section'),due=reviewDue(),tracked=Object.keys(reviewRead()).length;
  box.append(elem('h3','deen-path-shape-subtitle',c.reviewHeading),elem('p','deen-path-muted',c.reviewSub));
  box.append(elem('p','deen-path-progress-copy',c.reviewTracked+' · '+tracked+' / '+REVIEW_IDS.length+'   ·   '+c.reviewDue+' · '+due.length));
  if(due.length){const btn=makeButton(c.reviewButton+' ('+due.length+')','startReview','deen-path-primary');box.append(btn)}
  else box.append(elem('p','deen-path-muted',c.reviewNone));
  const weak=reviewWeak();box.append(elem('h4','deen-path-weak-heading',c.weakHeading+' · '+weak.length));
  box.append(elem('p','deen-path-muted',weak.length?c.weakSub:c.weakEmpty));
  if(weak.length)box.append(makeButton(c.weakCTA+' ('+weak.length+')','startWeakReview','deen-path-secondary'));
  box.append(elem('p','deen-path-muted',c.reviewSample));
  return box;
 }
 function listeningRoadmap(){
  const c=t(),box=elem('section','deen-path-listening-section'),done=listeningCompleted().length;
  box.append(elem('h3','deen-path-shape-subtitle',c.listenHeading),elem('p','deen-path-muted',c.listenSub));
  box.append(elem('p','deen-path-progress-copy',c.listenProgress+' · '+done+' / '+LISTENING_LESSONS.length));
  const progress=elem('div','deen-path-course-progress'),fill=elem('span');
  fill.style.width=Math.round(done/LISTENING_LESSONS.length*100)+'%';progress.append(fill);box.append(progress);
  for(const lesson of LISTENING_LESSONS){
   const ready=LISTENING.lessonReady(lesson.id),locked=!isUnlocked(lesson.index),complete=listeningCompleted().includes(lesson.id);
   const card=makeButton('','group','deen-path-course-item deen-path-listening-item'+(complete?' is-completed':'')+(locked?' is-locked':''));
   card.disabled=locked;card.dataset.lessonIndex=String(lesson.index);
   const title=lesson.kind==='listen-syllable'?c.listenSyllableTitle:c.listenWordTitle;
   const top=elem('span','deen-path-course-item-top');
   top.append(elem('span','deen-path-course-number',c.listenLesson+' '+(lesson.index-LISTENING.startIndex+1)+' · '+title),
    elem('span','deen-path-course-status',complete?'✓ '+c.done:!ready?'🔒 '+c.listenPending:locked?'🔒 '+c.listenLocked:c.listenReady));
   const forms=elem('span','deen-path-course-glyphs',lesson.items.map(item=>item.glyph).join('  '));
   forms.lang='ar';forms.dir='rtl';card.append(top,forms,elem('span','deen-path-course-item-foot',c.free+' · '+title));box.append(card);
  }
  return box;
 }
 function groupView(){
  const c=t(),items=groupLetters(),box=elem('section','deen-path-arabic-landing');
  box.append(makeButton('←  '+c.arabic,'arabic','deen-path-back'));
  const pattern=PATTERN_LESSONS.includes(group()),phrase=PHRASE_LESSONS.includes(group()),meaning=MEANING_LESSONS.includes(group()),listening=LISTENING_LESSONS.includes(group()),word=WORD_LESSONS.includes(group()),reading=READING_LESSONS.includes(group()),phonics=group().kind!=='recognition'&&!reading&&!word&&!listening&&!meaning&&!phrase&&!pattern;
  const label=pattern?c.patternLesson:phrase?c.phraseLesson:meaning?c.meaningLesson:listening?c.listenLesson:word?c.wordLesson:reading?c.readLesson:phonics?c.vowelLesson:c.lesson;
  const num=pattern?state.lessonIndex-PATTERNS.startIndex+1:phrase?state.lessonIndex-PHRASES.startIndex+1:meaning?state.lessonIndex-MEANING.startIndex+1:listening?state.lessonIndex-LISTENING.startIndex+1:word?state.lessonIndex-WORDS.startIndex+1:reading?state.lessonIndex-READING.startIndex+1:phonics?state.lessonIndex-LESSONS.length+1:state.lessonIndex+1;
  const size=pattern?PATTERN_LESSONS.length:phrase?PHRASE_LESSONS.length:meaning?MEANING_LESSONS.length:listening?LISTENING_LESSONS.length:word?WORD_LESSONS.length:reading?READING_LESSONS.length:phonics?PHONIC_LESSONS.length:LESSONS.length;
  const title=pattern?(group().kind==='pattern-vocab'?c.patternVocabTitle:group().kind==='pattern-context'?c.patternContextTitle:c.patternStructureTitle):phrase?(group().kind==='phrase-vocab'?c.phraseVocabTitle:group().kind==='phrase-context'?c.phraseContextTitle:c.phraseOrderTitle):meaning?(group().kind==='meaning-gloss'?c.meaningGlossTitle:group().kind==='meaning-role'?c.meaningRoleTitle:c.meaningOrderTitle):listening?(group().kind==='listen-syllable'?c.listenSyllableTitle:c.listenWordTitle):word?(group().kind==='syllable-build'?c.wordSyllablesTitle:group().kind==='word-build'?c.wordWordsTitle:c.wordQuranTitle):reading?c[group().kind+'Title']:phonics?(group().kind==='harakat'?c.markTitle:c.syllableTitle):c.groupTitle;
  const help=pattern?c.patternSub:phrase?(group().kind==='phrase-vocab'?c.phraseVocabDetail:group().kind==='phrase-context'?c.phraseContextDetail:c.phraseOrderDetail):meaning?(group().kind==='meaning-gloss'?c.meaningGlossDetail:group().kind==='meaning-role'?c.meaningRoleDetail:c.meaningOrderDetail):listening?(group().kind==='listen-syllable'?c.listenSyllableDetail:c.listenWordDetail):word?(group().kind==='syllable-build'?c.wordSyllablesDetail:group().kind==='word-build'?c.wordWordsDetail:c.wordQuranDetail):reading?c[group().kind+'Detail']:phonics?(group().kind==='harakat'?c.vowelHelp:c.syllableHelp):letterAudioCourseInfo(c.courseInfo);
  box.append(elem('span','deen-path-pill',label+' '+num+' / '+size+' · '+c.free));
  box.append(elem('h2','deen-path-inner-title',title),elem('p','deen-path-muted',help));
  box.append(lettersStrip(items));
  if(!reading&&!phonics&&!word&&!listening&&!meaning&&!phrase&&!pattern){
   box.append(elem('h3','deen-path-shape-subtitle',c.shape),shapeAtlas(items));
   if(items.some(item=>!item.joinsNext))box.appendChild(elem('p','deen-path-muted',c.atlasHelp));
  }
  if(!phonics)box.append(elem('p','deen-path-muted deen-path-warning',pattern?c.patternSub:phrase?c.meaningIntro:meaning?c.meaningIntro:listening?c.listenSub:word?c.wordIntro:reading?c.readIntro:letterAudioCourseInfo(c.courseInfo)));
  box.append(makeButton(lessonIsDone()?c.redo:pattern?c.patternCTA:phrase?c.phraseCTA:meaning?c.meaningCTA:listening?c.listenPlay:word?c.wordCTA:reading?c.readCTA:phonics?(group().kind==='harakat'?c.vowelStart:c.syllableStart):c.goLesson,'start','deen-path-primary'));
  return box;
 }
 function wordLessonView(){
  const c=t(),lesson=group(),items=groupLetters(),item=items[state.question],box=elem('section','deen-path-lesson deen-path-word-lesson');
  const building=lesson.kind!=='quran-find';
  box.append(makeButton('←  '+c.arabic,'group','deen-path-back'));
  if(attachLessonTip(box))return box;
  box.append(elem('div','deen-path-kicker',c.wordHeading));
  box.append(elem('p','deen-path-question-count',c.progress+' '+(state.question+1)+' / '+items.length),elem('h2','deen-path-inner-title',building?c.wordBuildGuide:c.wordFindGuide));
  box.append(elem('div','deen-path-word-hint',c.wordWord+' · '+letterLabel(item)));
  if(!building){
   const verse=elem('div','deen-path-word-excerpt',item.excerpt);verse.lang='ar';verse.dir='rtl';box.append(verse);
   const choices=elem('div','deen-path-options');
   const order=[...items.slice((state.question+1)%items.length),...items.slice(0,(state.question+1)%items.length)];
   for(const candidate of order){
    const b=makeButton(candidate.glyph,'answer','deen-path-option');b.dataset.letterId=candidate.id;b.lang='ar';b.dir='rtl';
    if(state.correct&&candidate.id===item.id)b.classList.add('deen-path-option-correct');choices.append(b);
   }
   box.append(choices);
  }else{
   const preview=elem('div','deen-path-word-built',state.pieces.map(i=>item.parts[i]).join('')||'···');
   preview.lang='ar';preview.dir='rtl';preview.setAttribute('aria-label',c.wordPartial);box.append(preview);
   const options=elem('div','deen-path-word-pieces');
   for(const i of item.parts.map((_,j)=>j).reverse()){
    const b=makeButton(item.parts[i],'piece','deen-path-word-piece');b.dataset.pieceIndex=String(i);
    b.lang='ar';b.dir='rtl';b.disabled=state.pieces.includes(i);
    b.setAttribute('aria-label',c.wordPartial+' '+item.parts[i]);options.append(b);
   }
   box.append(options);
   const clear=makeButton(c.wordPartReset,'resetPieces','deen-path-back deen-path-word-reset');clear.disabled=state.pieces.length===0;box.append(clear);
  }
  box.append(elem('p','deen-path-muted deen-path-word-reference',c.wordReference+' · '+item.reference));
  if(state.feedback){const feedback=elem('p','deen-path-feedback'+(state.correct?' is-correct':' is-wrong'),state.feedback);feedback.setAttribute('role','status');box.append(feedback)}
  if(state.correct)box.append(makeButton(state.question===items.length-1?c.finish:c.next,'next','deen-path-primary'));
  return box;
 }
 function listeningLessonView(){
  const c=t(),items=groupLetters(),item=items[state.question],box=elem('section','deen-path-lesson deen-path-listening-lesson');
  box.append(makeButton('←  '+c.arabic,'group','deen-path-back'));
  if(attachLessonTip(box))return box;
  box.append(elem('div','deen-path-kicker',c.listenHeading));
  box.append(elem('p','deen-path-question-count',c.progress+' '+(state.question+1)+' / '+items.length),
   elem('h2','deen-path-inner-title',c.listenChoose));
  const playButton=makeButton(state.listeningBusy?c.listenWorking:state.listenHeard?c.listenReplay:c.listenPlay,'listen','deen-path-primary deen-path-listen-play');
  playButton.disabled=state.listeningBusy;box.append(playButton);
  const options=elem('div','deen-path-options deen-path-listening-options');
  const order=[...items.slice((state.question+1)%items.length),...items.slice(0,(state.question+1)%items.length)];
  for(const candidate of order){
   const b=makeButton(candidate.glyph,'answer','deen-path-option');b.dataset.letterId=candidate.id;b.lang='ar';b.dir='rtl';
   b.disabled=!state.listenHeard||state.listeningBusy;
   if(state.correct&&candidate.id===item.id)b.classList.add('deen-path-option-correct');
   options.append(b);
  }
  box.append(options);
  if(state.feedback){
   const line=elem('p','deen-path-feedback'+(state.correct?' is-correct':' is-wrong'),state.feedback);
   line.setAttribute('role','status');box.append(line);
  }
  if(state.correct)box.append(makeButton(state.question===items.length-1?c.finish:c.next,'next','deen-path-primary'));
  return box;
 }
 async function playListening(){
  if(state.view!=='lesson'||!LISTENING_LESSONS.includes(group())||!isUnlocked(state.lessonIndex)||state.listeningBusy)return;
  const id=groupLetters()[state.question].clipId,lessonIndex=state.lessonIndex,question=state.question;
  state.listeningBusy=true;state.feedback='';update();
  const ok=await LISTENING.play(id);
  if(state.view!=='lesson'||state.lessonIndex!==lessonIndex||state.question!==question)return;
  state.listeningBusy=false;state.listenHeard=state.listenHeard||ok;
  if(!ok)state.feedback=t().listenError;
  update();
 }
 function meaningLessonView(){
  const c=t(),items=groupLetters(),item=items[state.question],type=group().kind,ordering=type==='meaning-order';
  const box=elem('section','deen-path-lesson deen-path-meaning-lesson');
  box.append(makeButton('←  '+c.arabic,'group','deen-path-back'));
  if(attachLessonTip(box))return box;
  box.append(elem('div','deen-path-kicker',c.meaningHeading));
  box.append(elem('p','deen-path-question-count',c.progress+' '+(state.question+1)+' / '+items.length));
  box.append(elem('h2','deen-path-inner-title',ordering?c.meaningOrderPrompt:type==='meaning-role'?c.meaningRolePrompt:c.meaningGlossPrompt));
  if(ordering){
   const hint=elem('div','deen-path-meaning-hint',c.meaningOrderHint+' · '+(item.meaning[lang()]||item.meaning.tr));box.append(hint);
   const preview=elem('div','deen-path-meaning-built',state.pieces.map(i=>item.parts[i]).join(' ')||'···');
   preview.lang='ar';preview.dir='rtl';box.append(preview);
   const choices=elem('div','deen-path-meaning-pieces');
   for(const i of item.parts.map((_,j)=>j).reverse()){
    const b=makeButton(item.parts[i],'meaningPiece','deen-path-meaning-piece');
    b.dataset.pieceIndex=String(i);b.lang='ar';b.dir='rtl';b.disabled=state.pieces.includes(i);choices.append(b);
   }
   box.append(choices);
   const reset=makeButton(c.meaningCheckReset,'resetMeaning','deen-path-back deen-path-word-reset');
   reset.disabled=!state.pieces.length;box.append(reset);
  }else{
   const prompt=elem('div','deen-path-meaning-hint',(type==='meaning-role'?item.role:item.gloss)[lang()]||(type==='meaning-role'?item.role:item.gloss).tr);
   box.append(prompt);
   if(type==='meaning-role'){const excerpt=elem('div','deen-path-word-excerpt',item.excerpt);excerpt.lang='ar';excerpt.dir='rtl';box.append(excerpt)}
   const options=elem('div','deen-path-options');
   const ordered=[...items.slice((state.question+1)%items.length),...items.slice(0,(state.question+1)%items.length)];
   for(const candidate of ordered){
    const btn=makeButton(candidate.glyph,'answer','deen-path-option');btn.dataset.letterId=candidate.id;btn.lang='ar';btn.dir='rtl';
    if(state.correct&&candidate.id===item.id)btn.classList.add('deen-path-option-correct');options.append(btn);
   }
   box.append(options);
  }
  box.append(elem('p','deen-path-muted deen-path-word-reference',c.meaningVerse+' · '+item.reference));
  if(state.feedback){
   const f=elem('p','deen-path-feedback'+(state.correct?' is-correct':' is-wrong'),state.feedback);
   f.setAttribute('role','status');box.append(f);
  }
  if(state.correct)box.append(makeButton(state.question===items.length-1?c.finish:c.next,'next','deen-path-primary'));
  return box;
 }
 function meaningPiece(index){
  if(state.view!=='lesson'||state.correct||group().kind!=='meaning-order')return;
  const item=groupLetters()[state.question];index=Number(index);
  if(!Number.isInteger(index)||index<0||index>=item.parts.length||state.pieces.includes(index))return;
  state.pieces.push(index);
  if(state.pieces.length===item.parts.length){
   state.correct=state.pieces.every((x,i)=>x===i);
   if(!state.correct)markLessonMiss();
    state.feedback=state.correct?t().correct:t().meaningWrongOrder;
  }
  update();
 }
 function resetMeaning(){
  if(state.view!=='lesson'||state.correct||group().kind!=='meaning-order')return;
  state.pieces=[];state.feedback='';update();
 }
 function phraseLessonView(){
  const c=t(),lesson=group(),items=groupLetters(),item=items[state.question],kind=lesson.kind,ordering=kind==='phrase-order';
  const box=elem('section','deen-path-lesson deen-path-phrase-lesson');
  box.append(makeButton('←  '+c.arabic,'group','deen-path-back'));
  if(attachLessonTip(box))return box;
  box.append(elem('div','deen-path-kicker',c.phraseHeading));
  box.append(elem('p','deen-path-question-count',c.progress+' '+(state.question+1)+' / '+items.length));
  box.append(elem('h2','deen-path-inner-title',ordering?c.phraseOrderPrompt:kind==='phrase-vocab'?c.phraseVocabPrompt:c.phraseContextPrompt));
  if(ordering){
   box.append(elem('div','deen-path-phrase-hint',item.gloss[lang()]||item.gloss.tr));
   const built=elem('div','deen-path-meaning-built',state.pieces.map(i=>item.parts[i]).join(' ')||'···');
   built.lang='ar';built.dir='rtl';box.append(built);
   const parts=elem('div','deen-path-meaning-pieces');
   for(const i of item.parts.map((_,j)=>j).reverse()){
    const b=makeButton(item.parts[i],'phrasePiece','deen-path-meaning-piece');b.dataset.pieceIndex=String(i);
    b.disabled=state.pieces.includes(i);b.lang='ar';b.dir='rtl';parts.append(b);
   }
   box.append(parts);const reset=makeButton(c.phraseReset,'resetPhrase','deen-path-back deen-path-word-reset');
   reset.disabled=!state.pieces.length;box.append(reset);
  }else{
   const hint=elem('div','deen-path-phrase-hint',kind==='phrase-vocab'?item.gloss[lang()]:item.glyph);
   if(kind==='phrase-context'){hint.lang='ar';hint.dir='rtl';hint.classList.add('deen-path-phrase-arabic')}
   box.append(hint);
   if(kind==='phrase-vocab'){const verse=elem('div','deen-path-word-excerpt',item.excerpt);verse.lang='ar';verse.dir='rtl';box.append(verse)}
   const choices=elem('div','deen-path-options');
   for(const candidate of [...items.slice((state.question+1)%items.length),...items.slice(0,(state.question+1)%items.length)]){
    const value=kind==='phrase-vocab'?candidate.glyph:candidate.gloss[lang()];
    const btn=makeButton(value,'answer','deen-path-option deen-path-phrase-option');btn.dataset.letterId=candidate.id;
    if(kind==='phrase-vocab'){btn.lang='ar';btn.dir='rtl'}
    if(state.correct&&candidate.id===item.id)btn.classList.add('deen-path-option-correct');
    choices.append(btn);
   }
   box.append(choices);
  }
  box.append(elem('p','deen-path-muted deen-path-word-reference',c.phraseVerse+' · '+item.reference));
  if(state.correct&&item.note)box.append(elem('p','deen-path-muted deen-path-phrase-note',c.phraseNote+' · '+item.note[lang()]));
  if(state.feedback){const f=elem('p','deen-path-feedback'+(state.correct?' is-correct':' is-wrong'),state.feedback);f.setAttribute('role','status');box.append(f)}
  if(state.correct)box.append(makeButton(state.question===items.length-1?c.finish:c.next,'next','deen-path-primary'));
  return box;
 }
 function phrasePiece(index){
  if(state.view!=='lesson'||state.correct||group().kind!=='phrase-order')return;
  const item=groupLetters()[state.question];index=Number(index);
  if(!Number.isInteger(index)||index<0||index>=item.parts.length||state.pieces.includes(index))return;
  state.pieces.push(index);
  if(state.pieces.length===item.parts.length){
   state.correct=state.pieces.every((piece,j)=>piece===j);
   if(!state.correct)markLessonMiss();
    state.feedback=state.correct?t().correct:t().phraseWrongOrder;
  }
  update();
 }
 function resetPhrase(){
  if(state.view!=='lesson'||state.correct||group().kind!=='phrase-order')return;
  state.pieces=[];state.feedback='';update();
 }
 function reviewItem(){return state.reviewQueue[state.reviewIndex]}
 function startReview(weakOnly=false){
  state.reviewMode='normal';
  const due=weakOnly?reviewWeak():reviewDue();
  if(!due.length)return false;
  state.reviewQueue=due.slice(0,12);state.reviewIndex=0;state.correct=false;state.feedback='';
  return show('review');
 }
 function reviewView(){
  const c=t(),item=reviewItem(),box=elem('section','deen-path-lesson deen-path-review-lesson');
  if(!item)return box;
  const groupIndex=PATTERNS.lessons[1].items.some(x=>x.id===item.id)?3:PATTERNS.lessons[0].items.some(x=>x.id===item.id)?2:PHRASES.lessons[1].items.some(x=>x.id===item.id)?1:0;
  const pools=[PHRASES.lessons[0].items,PHRASES.lessons[1].items,PATTERNS.lessons[0].items,PATTERNS.lessons[1].items];
  const items=pools[groupIndex],phrase=(groupIndex%2)===1;
  box.append(makeButton('←  '+c.arabic,'arabic','deen-path-back'),elem('div','deen-path-kicker',state.reviewMode==='adaptive'?c.heading:c.reviewHeading));
  box.append(elem('p','deen-path-question-count',c.progress+' '+(state.reviewIndex+1)+' / '+state.reviewQueue.length));
  box.append(elem('h2','deen-path-inner-title',c.reviewPrompt));
  const prompt=elem('div','deen-path-phrase-hint',phrase?item.glyph:item.gloss[lang()]);
  if(phrase){prompt.lang='ar';prompt.dir='rtl';prompt.classList.add('deen-path-phrase-arabic')}
  box.append(prompt);
  const choices=elem('div','deen-path-options');
  const order=[...items.slice((state.reviewIndex+1)%items.length),...items.slice(0,(state.reviewIndex+1)%items.length)];
  for(const candidate of order){
   const label=phrase?candidate.gloss[lang()]:candidate.glyph;
   const btn=makeButton(label,'reviewAnswer','deen-path-option deen-path-phrase-option');btn.dataset.letterId=candidate.id;
   if(!phrase){btn.lang='ar';btn.dir='rtl'}
   if(state.correct&&candidate.id===item.id)btn.classList.add('deen-path-option-correct');
   choices.append(btn);
  }
  box.append(choices);
  if(state.feedback){const f=elem('p','deen-path-feedback'+(state.correct?' is-correct':' is-wrong'),state.feedback);f.setAttribute('role','status');box.append(f)}
  if(state.correct)box.append(makeButton(c.reviewNext,'reviewNext','deen-path-primary'));
  return box;
 }
 function reviewAnswer(id){
  if(state.view!=='review'||state.correct||!reviewItem())return;
  const right=id===reviewItem().id;
  recordReview(reviewItem().id,right);
  state.correct=right;
  state.feedback=right?t().reviewCorrect:t().reviewWrong;
  update();
 }
 function reviewNext(){
  if(state.view!=='review'||!state.correct)return;
  state.reviewIndex++;state.correct=false;state.feedback='';
  if(state.reviewIndex>=state.reviewQueue.length){
   if(state.reviewMode==='adaptive'){
    const next=ADAPTIVE.recordFocus(adaptiveHistory(),state.reviewQueue.map(x=>x.id));
    try{localStorage.setItem(ADAPTIVE_STORE,JSON.stringify(next))}catch(_){}
   }
   show('reviewDone');
  }
  else update();
 }
 function reviewDoneView(){
  const c=t(),box=elem('section','deen-path-completion');
  box.append(elem('div','deen-path-complete-star','✦'),elem('h2','deen-path-inner-title',state.reviewMode==='adaptive'?c.finished:c.reviewComplete));
  box.append(elem('p','deen-path-muted',state.reviewMode==='adaptive'?c.note:c.reviewSub),makeButton(c.reviewBack,'arabic','deen-path-primary'));
  return box;
 }
 function patternLessonView(){
  const c=t(),items=groupLetters(),item=items[state.question],kind=group().kind;
  const box=elem('section','deen-path-lesson deen-path-pattern-lesson');
  box.append(makeButton('←  '+c.arabic,'group','deen-path-back'));
  if(attachLessonTip(box))return box;
  box.append(elem('div','deen-path-kicker',c.patternHeading));
  box.append(elem('p','deen-path-question-count',c.progress+' '+(state.question+1)+' / '+items.length),
   elem('h2','deen-path-inner-title',kind==='pattern-vocab'?c.patternVocabPrompt:kind==='pattern-context'?c.patternContextPrompt:c.patternStructurePrompt));
  const prompt=elem('div','deen-path-phrase-hint deen-path-phrase-arabic',item.glyph);prompt.lang='ar';prompt.dir='rtl';box.append(prompt);
  const options=elem('div','deen-path-options');
  for(const candidate of [...items.slice((state.question+1)%items.length),...items.slice(0,(state.question+1)%items.length)]){
   const label=(kind==='pattern-structure'?candidate.role:candidate.gloss)[lang()];
   const b=makeButton(label,'answer','deen-path-option deen-path-phrase-option');b.dataset.letterId=candidate.id;
   if(state.correct&&candidate.id===item.id)b.classList.add('deen-path-option-correct');
   options.append(b);
  }
  box.append(options,elem('p','deen-path-muted deen-path-word-reference',c.phraseVerse+' · '+item.reference));
  if(state.correct&&kind==='pattern-structure')box.append(elem('p','deen-path-muted deen-path-phrase-note',item.gloss[lang()]));
  if(state.feedback){const f=elem('p','deen-path-feedback'+(state.correct?' is-correct':' is-wrong'),state.feedback);f.setAttribute('role','status');box.append(f)}
  if(state.correct)box.append(makeButton(state.question===items.length-1?c.finish:c.next,'next','deen-path-primary'));
  return box;
 }
 const recognitionLabels=Object.freeze({
  tr:{check:'Kontrol Et'},en:{check:'Check'},ar:{check:'تحقق'},
  de:{check:'Prüfen'},fr:{check:'Vérifier'}
 });
 const recognitionText=()=>recognitionLabels[lang()]||recognitionLabels.tr;

 const v2ModeCopy={
  tr:{choice:'A–B–C–D Seçmeli',match:'Eşleştirme',build:'Birleştirme',matchHint:'Harfleri isimleriyle eşleştir.',buildHint:'İki harfi doğru sırayla yerleştir.',reset:'Temizle',failed:'Eşleşmedi. Tekrar dene.',pairs:'Eşleşen çiftler'},
  en:{choice:'Multiple choice',match:'Matching',build:'Combine letters',matchHint:'Match letters to their names.',buildHint:'Place two letters in the correct order.',reset:'Clear',failed:'Not a match. Try again.',pairs:'Matched pairs'},
  ar:{choice:'اختيار من متعدد',match:'المطابقة',build:'تركيب الحروف',matchHint:'طابق الحروف مع أسمائها.',buildHint:'رتّب الحرفين بالترتيب الصحيح.',reset:'امسح',failed:'لا تتطابق. حاول ثانية.',pairs:'الأزواج المتطابقة'},
  de:{choice:'Auswahl A–D',match:'Zuordnen',build:'Buchstaben verbinden',matchHint:'Ordne jedem Buchstaben seinen Namen zu.',buildHint:'Wähle beide Buchstaben in der richtigen Reihenfolge.',reset:'Löschen',failed:'Nicht zugeordnet. Erneut versuchen.',pairs:'Richtige Paare'},
  fr:{choice:'Choix A–D',match:'Association',build:'Assembler',matchHint:'Associe chaque lettre à son nom.',buildHint:'Place les deux lettres dans le bon ordre.',reset:'Effacer',failed:'Mauvaise association. Réessaie.',pairs:'Paires correctes'}
 };
 const v2ModeText=()=>v2ModeCopy[lang()]||v2ModeCopy.tr;
 const v2Mode=q=>{
  if(!q)return 'choice';
  if(q.skill==='joining-two-letters'&&q.target.split(/\s*\+\s*/).length===2)return 'build';
  if(q.skill==='letter-glyph-to-name'&&q.choices.length===4&&
     q.choices.every(c=>c.label&&window.DEEN_ARABIC_LETTERS?.get?.(c.id)))return 'match';
  return 'choice';
 };
 function v2ResetMode(){
  state.v2MatchLeft=null;state.v2MatchRight=null;state.v2Matched=[];state.v2Pieces=[];state.v2Notice='';
 }
 // Deterministic per question and session position: selections never shift on rerender.
 const v2Shuffle=(items,key)=>{
  let hash=2166136261;
  for(const char of key)hash=Math.imul(hash^char.charCodeAt(0),16777619)>>>0;
  const result=[...items];
  for(let i=result.length-1;i>0;i--){
   hash^=hash<<13;hash^=hash>>>17;hash^=hash<<5;hash>>>=0;
   const j=hash%(i+1);[result[i],result[j]]=[result[j],result[i]];
  }
  return result;
 };
 const v2ModeCounts=questions=>{
  const counts={choice:0,match:0,build:0};
  for(const q of questions)counts[v2Mode(q)]++;
  return Object.freeze(counts);
 };
 function v2ArrangeSession(session){
  if(!session)return null;
  const ordered=[...session.questions];
  // Preserve the first three spaced-review priorities, then interleave formats.
  for(let i=3;i<ordered.length;i++){
   if(v2Mode(ordered[i])!==v2Mode(ordered[i-1]))continue;
   const other=ordered.findIndex((q,j)=>j>i&&v2Mode(q)!==v2Mode(ordered[i-1]));
   if(other>=0)[ordered[i],ordered[other]]=[ordered[other],ordered[i]];
  }
  return Object.freeze({...session,questions:Object.freeze(ordered),
   ids:Object.freeze(ordered.map(q=>q.id)),modeCounts:v2ModeCounts(ordered)});
 }
 const v2BuildBank=q=>{
  const target=q.target.split(/\s*\+\s*/);
  const extras=(window.DEEN_ARABIC_LETTERS?.all||[]).map(x=>x.glyph).filter(x=>!target.includes(x));
  if(target.length!==2||extras.length<2)return [];
  const start=[...q.id].reduce((n,ch)=>n+ch.charCodeAt(0),0)%extras.length;
  return v2Shuffle([target[0],target[1],extras[start],extras[(start+1)%extras.length]],
   q.id+':bank:'+state.question);
 };
 function v2Fail(q,wrongId){
  state.v2Wrong=true;
  if(!state.v2FirstMiss)state.v2FirstMiss=wrongId;
  if(!state.lessonMissed.includes(q.id))state.lessonMissed.push(q.id);
 }
 function v2MatchPick(side,id){
  if(state.view!=='lesson'||!state.v2Session||state.tipOpen||state.correct)return;
  const q=v2Question();
  if(v2Mode(q)!=='match'||!q.choices.some(x=>x.id===id)||state.v2Matched.includes(id))return;
  if(side==='glyph')state.v2MatchLeft=id;
  else if(side==='name')state.v2MatchRight=id;
  else return;
  state.v2Notice='';
  if(state.v2MatchLeft!==null&&state.v2MatchRight!==null){
   if(state.v2MatchLeft===state.v2MatchRight){
    state.v2Matched.push(id);
    if(state.v2Matched.length===q.choices.length){
     state.correct=true;state.v2Choice=q.correctAnswer;state.v2Checked=true;first10Record('correct');
    }
   }else{
    const mistake=q.choices.find(x=>x.id===state.v2MatchRight&&x.id!==q.correctAnswer)?.id||
     q.choices.find(x=>x.id!==q.correctAnswer)?.id;
    v2Fail(q,mistake);state.v2Notice=v2ModeText().failed;
   }
   state.v2MatchLeft=null;state.v2MatchRight=null;
  }
  update();
 }
 function v2PickPiece(index){
  if(state.view!=='lesson'||!state.v2Session||state.tipOpen||state.correct||v2Mode(v2Question())!=='build')return;
  index=Number(index);
  if(!Number.isInteger(index)||index<0||index>=4||state.v2Pieces.includes(index)||state.v2Pieces.length>=2)return;
  state.v2Pieces.push(index);state.v2Checked=false;update();
 }
 function v2ResetPieces(){
  if(state.view!=='lesson'||!state.v2Session||state.correct||v2Mode(v2Question())!=='build')return;
  state.v2Pieces=[];state.v2Checked=false;state.v2Choice=null;state.v2Notice='';update();
 }
 function v2CheckBuild(q){
  if(state.v2Pieces.length!==2)return;
  const pair=q.target.split(/\s*\+\s*/),bank=v2BuildBank(q);
  state.correct=state.v2Pieces.every((n,i)=>bank[n]===pair[i]);state.v2Checked=true;
  if(state.correct){state.v2Choice=q.correctAnswer;first10Record('correct')}
  else{
   const reversed=state.v2Pieces.every((n,i)=>bank[n]===pair[1-i]);
   const incorrect=q.choices.find(x=>x.id===(reversed?'reversed':'different-follower'))||
    q.choices.find(x=>x.id!==q.correctAnswer);
   state.v2Choice=incorrect?.id||null;v2Fail(q,state.v2Choice);state.v2Pieces=[];
  }
  update();
 }

 const v2TaskCopy={
  tr:{match:'Dört Arapça harfi doğru isimleriyle eşleştir.',build:'Gösterilen birleşik yazıyı oluşturan iki harfi sırayla seç.',complete:'Dört eşleşmeyi de doğru tamamladın.'},
  en:{match:'Match all four Arabic letters to their names.',build:'Choose the two letters forming the joined shape, in order.',complete:'You matched all four pairs.'},
  ar:{match:'طابق الحروف العربية الأربعة مع أسمائها.',build:'اختر الحرفين المكوّنين للشكل المتصل بالترتيب.',complete:'أكملت المطابقات الأربع بشكل صحيح.'},
  de:{match:'Ordne alle vier arabischen Buchstaben ihren Namen zu.',build:'Wähle die zwei Buchstaben, die die verbundene Form bilden, in der richtigen Reihenfolge.',complete:'Alle vier Paare richtig zugeordnet.'},
  fr:{match:'Associe les quatre lettres arabes à leur nom.',build:'Choisis dans l’ordre les deux lettres qui forment la graphie liée.',complete:'Les quatre paires sont associées.'}
 };
 const v2TaskText=()=>v2TaskCopy[lang()]||v2TaskCopy.tr;
 function v2LessonView(){
  const q=v2Question(),c=t(),ui=v2Locale(),locale=lang(),box=elem('section','deen-path-lesson deen-path-v2-lesson');
  box.append(makeButton('←  '+c.arabic,'group','deen-path-back'));
  if(attachLessonTip(box))return box;
  box.append(elem('div','deen-path-kicker',c.lesson+' '+(state.lessonIndex+1)));
  box.append(elem('p','deen-path-question-count',c.progress+' '+(state.question+1)+' / '+state.v2Session.total));
   if(state.question===0){
    const review=V2.practiceSummary(v2PracticeRead(),{stage:q.stage});
    if(review.due>0)box.append(elem('p','deen-path-muted deen-v2-due',ui.due+': '+review.due));
   }
  const mode=v2Mode(q),copy=v2ModeText();
  box.append(elem('span','deen-v2-mode-label',copy[mode]));
  if(state.question===0&&state.v2Session.modeCounts){
   const counts=state.v2Session.modeCounts;
   const mix=['choice','match','build'].filter(m=>counts[m]>0)
    .map(m=>copy[m]+': '+counts[m]).join(' · ');
   box.append(elem('p','deen-path-muted deen-v2-session-mix',mix));
  }
  const task=v2TaskText();
  box.append(elem('h2','deen-path-inner-title',mode==='match'?task.match:mode==='build'?task.build:(q.prompt[locale]||q.prompt.tr)));
  const model=mode==='build'?q.choices.find(x=>x.id===q.correctAnswer)?.glyph:
   mode==='match'?q.choices.map(x=>window.DEEN_ARABIC_LETTERS.get(x.id).glyph).join(' · '):q.target;
  const target=elem('div','deen-path-prompt deen-v2-target',model||q.target);
  target.lang='ar';target.dir='rtl';target.dataset.questionId=q.id;
  target.dataset.sourceTarget=q.target;
  if(mode==='build')target.classList.add('deen-v2-joined-model');
  box.append(target);
  if(mode==='choice'){
   const choices=elem('div','deen-path-options deen-v2-options deen-v2-abcd');
   for(const [i,opt] of q.choices.entries()){
    const display=opt.label?.[locale]||opt.glyph,letter='ABCD'[i];
    const btn=makeButton('','v2Choice','deen-path-option deen-v2-option');
    btn.dataset.choiceId=opt.id;btn.setAttribute('aria-label',letter+'. '+display);
    btn.setAttribute('aria-pressed',String(state.v2Choice===opt.id));
    btn.append(elem('span','deen-v2-letter',letter));
    const label=elem('span','deen-v2-label',display);
    if(!opt.label){label.lang='ar';label.dir='rtl';label.classList.add('deen-v2-label-ar')}
    btn.append(label);btn.disabled=state.correct;choices.append(btn);
   }
   box.append(choices);
  }else if(mode==='match'){
   box.append(elem('p','deen-path-muted deen-v2-mode-hint',copy.matchHint));
   const board=elem('div','deen-v2-match-board');
   const left=elem('div','deen-v2-match-column'),right=elem('div','deen-v2-match-column');
   const glyphs=v2Shuffle(q.choices,q.id+':glyph:'+state.question);
   for(const opt of glyphs){
    const glyph=window.DEEN_ARABIC_LETTERS.get(opt.id).glyph;
    const btn=makeButton(glyph,'v2MatchGlyph','deen-v2-match-tile deen-v2-match-glyph');
    btn.dataset.choiceId=opt.id;btn.lang='ar';btn.dir='rtl';
    btn.setAttribute('aria-pressed',String(state.v2MatchLeft===opt.id));
    btn.disabled=state.correct||state.v2Matched.includes(opt.id);
    if(state.v2Matched.includes(opt.id))btn.classList.add('is-matched');left.append(btn);
   }
   // A non-zero rotation gives a guaranteed different name on every corresponding row.
   const shift=1+([...q.id].reduce((n,c)=>n+c.charCodeAt(0),0)+state.question)%3;
   const labels=glyphs.map((_,i)=>glyphs[(i+shift)%glyphs.length]);
   for(const opt of labels){
    const btn=makeButton(opt.label?.[locale]||opt.glyph,'v2MatchName','deen-v2-match-tile deen-v2-match-name');
    btn.dataset.choiceId=opt.id;btn.setAttribute('aria-pressed',String(state.v2MatchRight===opt.id));
    btn.disabled=state.correct||state.v2Matched.includes(opt.id);
    if(state.v2Matched.includes(opt.id))btn.classList.add('is-matched');right.append(btn);
   }
   board.append(left,right);box.append(board);
   box.append(elem('p','deen-v2-pair-progress',copy.pairs+': '+state.v2Matched.length+' / 4'));
  }else{
   box.append(elem('p','deen-path-muted deen-v2-mode-hint',copy.buildHint));
   const bank=v2BuildBank(q),slots=elem('div','deen-v2-build-slots');slots.dir='rtl';
   for(let i=0;i<2;i++){
    const slot=elem('span','deen-v2-build-slot',state.v2Pieces[i]===undefined?'＋':bank[state.v2Pieces[i]]);
    slot.lang='ar';slot.dir='rtl';if(state.v2Pieces[i]===undefined)slot.classList.add('is-empty');
    slots.append(slot);
   }
   const choices=elem('div','deen-v2-build-bank');
   for(const [i,glyph] of bank.entries()){
    const btn=makeButton(glyph,'v2Piece','deen-v2-build-piece');
    btn.dataset.pieceIndex=String(i);btn.lang='ar';btn.dir='rtl';
    btn.disabled=state.correct||state.v2Pieces.includes(i);choices.append(btn);
   }
   box.append(slots,choices);
   const reset=makeButton(copy.reset,'v2ResetPieces','deen-path-secondary deen-v2-build-reset');
   reset.disabled=state.correct||!state.v2Pieces.length;box.append(reset);
   if(state.v2Pieces.length===2){
    const assembled=state.v2Pieces.map(i=>bank[i]).join('');
    const preview=elem('div','deen-v2-build-preview',assembled);
    preview.lang='ar';preview.dir='rtl';preview.setAttribute('aria-live','polite');box.append(preview);
   }
  }
  if(state.v2Notice){
   const notice=elem('p','deen-path-feedback is-wrong deen-v2-notice',state.v2Notice);
   notice.setAttribute('role','status');box.append(notice);
  }
  if(!state.correct&&mode!=='match'){
   const check=makeButton(ui.check,'v2Check','deen-path-primary deen-v2-check');
   check.disabled=mode==='build'?state.v2Pieces.length!==2:!state.v2Choice;box.append(check);
  }
  if(state.v2Checked){
   const correct=state.correct;
   const line=elem('p','deen-path-feedback'+(correct?' is-correct':' is-wrong'),
    (correct?c.correct:ui.tryAgain)+' '+(correct&&mode==='match'?task.complete:(q.explanation[locale]||q.explanation.tr)));
   line.setAttribute('role','status');box.append(line);
   if(!correct){
    const reason=q.distractorRationale?.[state.v2Choice];
    if(reason)box.append(elem('p','deen-v2-distractor',reason[locale]||reason.tr));
   }
  }
  if(state.correct)box.append(makeButton(state.question===state.v2Session.total-1?c.finish:c.next,'next','deen-path-primary'));
  return box;
 }
 function v2Choose(id){
  if(state.view!=='lesson'||!state.v2Session||state.tipOpen||state.correct)return;
  const q=v2Question(),candidate=q.choices.find(x=>x.id===id);
  if(!candidate)return;
  state.v2Choice=id;state.v2Checked=false;update();
  if(candidate.audioRef&&window.DEEN_ARABIC_LETTER_AUDIO?.available?.(candidate.audioRef))
   window.DEEN_ARABIC_LETTER_AUDIO.playChoice(candidate.audioRef);
 }
 function v2Check(){
  if(state.view!=='lesson'||!state.v2Session||state.tipOpen||state.correct||
     (v2Mode(v2Question())==='choice'&&!state.v2Choice))return;
  const q=v2Question();
  if(v2Mode(q)==='build'){v2CheckBuild(q);return}
  if(v2Mode(q)==='match')return;
  state.correct=state.v2Choice===q.correctAnswer;state.v2Checked=true;
  if(state.correct)first10Record('correct');
  if(!state.correct){
    state.v2Wrong=true;
    if(!state.v2FirstMiss)state.v2FirstMiss=state.v2Choice;
    if(!state.lessonMissed.includes(q.id))state.lessonMissed.push(q.id);
   }
  update();
 }
 function lessonView(){
  if(state.v2Session)return v2LessonView();
  if(PATTERN_LESSONS.includes(group()))return patternLessonView();
  if(PHRASE_LESSONS.includes(group()))return phraseLessonView();
  if(MEANING_LESSONS.includes(group()))return meaningLessonView();
  if(LISTENING_LESSONS.includes(group()))return listeningLessonView();
  if(WORD_LESSONS.includes(group()))return wordLessonView();
  const c=t(),items=groupLetters(),box=elem('section','deen-path-lesson');
  box.append(makeButton('←  '+c.arabic,'group','deen-path-back'));
  if(attachLessonTip(box))return box;
  const item=items[state.question],n=state.question+1;
  box.append(elem('div','deen-path-kicker',READING_LESSONS.includes(group())?c.readHeading:group().kind!=='recognition'?c.vowelHeading:c.lesson+' '+(state.lessonIndex+1)+' · '+c.groupTitle));
  box.append(elem('p','deen-path-question-count',c.progress+' '+n+' / '+items.length),elem('h2','deen-path-inner-title',c.question));
  box.append(elem('div','deen-path-prompt',letterLabel(item)));
  const letterVoice=window.DEEN_ARABIC_LETTER_AUDIO;
  // Playback belongs directly to the answer chips; no extra Listen button.
  const options=elem('div','deen-path-options');
  if(group().kind==='recognition'&&items.length===4)options.classList.add('deen-path-options-four');
  const order=[...items.slice((state.question+1)%items.length),...items.slice(0,(state.question+1)%items.length)];
  for(const candidate of order){
   const b=makeButton(candidate.glyph,'answer','deen-path-option');
   b.dataset.letterId=candidate.id;b.lang='ar';b.dir='rtl';
   // Only names with a recorded, available voice show the speaker affordance.
   if(group().kind==='recognition'){
    const mode=letterVoice?.modeFor(candidate.id);
    if(mode){
     b.classList.add('deen-path-option-audio');
     if(mode==='device')b.classList.add('deen-path-option-tts');
     b.title=mode==='device'?audioHelp().device:letterVoice.label(lang(),true);
     b.setAttribute('aria-label',letterLabel(candidate)+' · '+b.title);
    }
   }
   if(group().kind==='recognition'){
    const selected=state.selectedLetterId===candidate.id;
    b.setAttribute('aria-pressed',String(selected));
    if(selected)b.classList.add('deen-path-option-selected');
   }
   if(state.correct&&candidate.id===item.id)b.classList.add('deen-path-option-correct');
   options.appendChild(b);
  }
  box.appendChild(options);
  if(group().kind==='recognition'){
   appendLetterAudioHelp(box,items);
   const status=elem('p','deen-path-audio-status',audioDiagnostic(state.audioStatus));
   status.id='deenLetterAudioStatus';status.setAttribute('role','status');
   status.hidden=!status.textContent;box.append(status);
  }
  if(state.feedback){
   const f=elem('p','deen-path-feedback'+(state.correct?' is-correct':' is-wrong'),state.feedback);
   f.setAttribute('role','status');box.appendChild(f);
  }
  if(group().kind==='recognition'&&!state.correct){
   const check=makeButton(recognitionText().check,'checkLetterAnswer','deen-path-primary deen-path-check-letter');
   check.disabled=!state.selectedLetterId;
   box.appendChild(check);
  }
  if(state.correct)box.appendChild(makeButton(state.question===items.length-1?c.finish:c.next,'next','deen-path-primary'));
  return box;
 }
 function completedView(){
  const c=t(),box=elem('section','deen-path-completion');
  box.append(elem('div','deen-path-complete-star','✦'),elem('h2','deen-path-inner-title',c.completed));
  box.append(elem('p','deen-path-muted',(PATTERN_LESSONS.includes(group())?c.patternLesson:PHRASE_LESSONS.includes(group())?c.phraseLesson:MEANING_LESSONS.includes(group())?c.meaningLesson:LISTENING_LESSONS.includes(group())?c.listenLesson:WORD_LESSONS.includes(group())?c.wordLesson:READING_LESSONS.includes(group())?c.readLesson:group().kind==='recognition'?c.lesson:c.vowelLesson)+' '+(PATTERN_LESSONS.includes(group())?state.lessonIndex-PATTERNS.startIndex+1:PHRASE_LESSONS.includes(group())?state.lessonIndex-PHRASES.startIndex+1:MEANING_LESSONS.includes(group())?state.lessonIndex-MEANING.startIndex+1:LISTENING_LESSONS.includes(group())?state.lessonIndex-LISTENING.startIndex+1:WORD_LESSONS.includes(group())?state.lessonIndex-WORDS.startIndex+1:READING_LESSONS.includes(group())?state.lessonIndex-READING.startIndex+1:group().kind==='recognition'?state.lessonIndex+1:state.lessonIndex-LESSONS.length+1)+' · '+groupLetters().map(x=>x.glyph).join('  ')));
  box.append(elem('p','deen-path-muted',PATTERN_LESSONS.includes(group())?c.patternFinish:PHRASE_LESSONS.includes(group())?c.phraseDone:MEANING_LESSONS.includes(group())?c.meaningFinish:LISTENING_LESSONS.includes(group())?c.listenFinish:WORD_LESSONS.includes(group())?c.wordFinish:READING_LESSONS.includes(group())?c.readFinish:group().kind==='recognition'?(completed().length===LESSONS.length?c.courseCompleteDesc:c.completedDesc):c.vowelFinish));
  if(state.lessonIndex<ALL_LESSONS.length-1&&isUnlocked(state.lessonIndex+1))box.append(makeButton(c.nextLesson,'nextGroup','deen-path-primary'));
  // Phase 6 audio is locked pending independent review: offer an actual next lesson.
  if(state.lessonIndex===WORD_LESSONS[WORD_LESSONS.length-1].index&&isUnlocked(MEANING.startIndex))
   box.append(makeButton(c.meaningCTA,'openMeaning','deen-path-primary'));
  if(state.lessonIndex===MEANING_LESSONS[MEANING_LESSONS.length-1].index&&isUnlocked(PHRASES.startIndex))
   box.append(makeButton(c.phraseCTA,'openPhrases','deen-path-primary'));
  if(state.lessonIndex===PHRASE_LESSONS[PHRASE_LESSONS.length-1].index&&isUnlocked(PATTERNS.startIndex))
   box.append(makeButton(c.patternCTA,'openPatterns','deen-path-primary'));
  if(state.lessonIndex<16)box.append(foundationPanel());
  else box.append(adaptivePanel());
  if(checkpointEligible())box.append(checkpointPanel());
  box.append(makeButton(c.redo,'start','deen-path-primary'),makeButton('←  '+c.arabic,'arabic','deen-path-back'));
  return box;
 }
 function show(view){
  if(view==='arabic'&&state.view!=='arabic')first10Record('enter');
  if(state.view==='lesson'&&view!=='lesson'&&!state.complete)first10Record('exit');
  if(state.view==='lesson'||view!=='lesson')LISTENING.stop();
  if(view!=='group'||state.view!=='group')window.DEEN_ARABIC_LETTER_AUDIO?.stop();
  if(state.view!==view)state.audioPreviewOpen=false;
  if(view!=='lesson')state.tipOpen=false;
  state.view=view;const container=root();if(!container)return false;
  ensure();
  update();return true;
 }
 function selectGroup(index){
  index=Number(index);
  if(!Number.isInteger(index)||index<0||index>=ALL_LESSONS.length||!isUnlocked(index))return false;
  LISTENING.stop();window.DEEN_ARABIC_LETTER_AUDIO?.stop();state.v2Session=null;state.lessonIndex=index;state.question=0;state.correct=false;state.feedback='';state.pieces=[];state.lessonMissed=[];state.listenHeard=false;state.listeningBusy=false;
  return show('group');
 }
 // Letter lessons open as a card-first lesson (each new letter is taught, then asked about at once)
 // when that layer is loaded; the result is saved here exactly like a finished written lesson.
 // Vowel, reading-mark, word, meaning, phrase and pattern lessons use the same layer with their own
 // items, taught from the lesson tip. Listening lessons keep their own player.
 const CARD_COURSES=[PHONIC_LESSONS,READING_LESSONS,WORD_LESSONS,MEANING_LESSONS,PHRASE_LESSONS,PATTERN_LESSONS];
 // Listening lessons: hear each item once, then tell the heard one from look-alikes, twice around.
 function listenItems(lesson){
  if(!LISTENING.lessonReady(lesson.id))return null;
  const loc=o=>o?.[lang()]||o?.en||'',syll=lesson.kind==='listen-syllable';
  const pool=syll?PHONIC_LESSONS.flatMap(x=>x.items).map(x=>[x,loc(x.names)]):MEANING_LESSONS.flatMap(x=>x.items).map(x=>[x,loc(x.gloss)]);
  const nameOf=g=>pool.find(([x,n])=>x.glyph===g&&n)?.[1]||g;
  const own=lesson.items.map(x=>({id:x.id,glyph:x.glyph,name:nameOf(x.glyph),hint:'',example:'',parts:null}));
  const extra=syll?['تَ','تِ','تُ']:['خَلَقَ','قَالَ','بِسْمِ'];
  const known=extra.map((g,i)=>({id:lesson.id+'-x'+i,glyph:g,name:nameOf(g),hint:'',example:'',parts:null}));
  const mix=a=>{const b=a.slice();for(let i=b.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[b[i],b[j]]=[b[j],b[i]]}return b};
  const ids=own.map(x=>x.id),far=known.map(x=>x.id),q=(id,opts)=>({k:'q',type:'listen',id,opts:mix([id,...opts])});
  const steps=[...ids.map(id=>({k:'card',kind:'new',id})),...mix(ids).map(id=>q(id,ids.filter(x=>x!==id))),...mix(ids).map((id,i)=>q(id,[far[i],mix(ids.filter(x=>x!==id))[0]]))];
  return {items:own,knownItems:known,ask:syll?'read':'mean',steps,tip:null};
 }
 function cardItems(lesson){
  if(LISTENING_LESSONS.includes(lesson))return listenItems(lesson);
  const course=CARD_COURSES.find(c=>c.includes(lesson));
  if(!course)return null;
  const code=lang(),tip=lessonTips[lesson.id]?.locale?.[code]||lessonTips[lesson.id]?.locale?.en||null,ex=tip?.examples||[];
  const loc=o=>o?.[code]||o?.en||'';
  const kind=lesson.kind;
  // What each kind teaches as the item's "name", and which question asks for it.
  const ask=/build|find/.test(kind)?'read':/role|structure/.test(kind)?'role':course===PHONIC_LESSONS||course===READING_LESSONS?'name':'mean';
  const toItem=(x,i,own)=>{
   const e=ex.find(y=>y.glyph===x.glyph)||(own&&kind==='harakat'?ex[i]:null);
   const name=ask==='read'||ask==='name'?loc(x.names)||x.id:ask==='role'?loc(x.role)||loc(x.gloss)||x.id:loc(x.gloss)||loc(x.meaning)||x.id;
   const hint=!own?'':ask==='role'?loc(x.gloss):ask==='mean'?(loc(x.note)||loc(x.role)||''):(e?.caption||'');
   return {id:x.id,glyph:x.glyph,name,hint,example:course===PHONIC_LESSONS?e?.glyph||'':'',
    parts:Array.isArray(x.parts)&&x.parts.length>1?x.parts.slice():null,verse:x.excerpt||'',ref:x.reference||''}};
  // Earlier lessons of the same course give distractors (vowel marks alone are not mixed with syllables).
  const known=course.filter(x=>x.index<lesson.index&&(x.kind==='harakat')===(kind==='harakat')).flatMap(x=>x.items.map((y,i)=>toItem(y,i,false)));
  return {items:lesson.items.map((x,i)=>toItem(x,i,true)),knownItems:known,ask,mode:kind==='quran-find'?'find':'',
   tip:tip?{title:tip.title,text:tip.oneSentence,examples:ex.map(e=>({glyph:e.glyph,caption:e.caption})),mistake:tip.mistakeTip}:null};
 }
 function cardLesson(index){
  index=Number(index);const lesson=ALL_LESSONS[index];
  if(!window.DEEN_ARABIC_CARDS||!lesson||!isUnlocked(index))return false;
  const items=lesson.kind==='recognition'?null:cardItems(lesson);
  if(lesson.kind!=='recognition'&&!items)return false;
  LISTENING.stop();window.DEEN_ARABIC_LETTER_AUDIO?.stop();
  state.v2Session=null;state.lessonIndex=index;state.lessonMissed=[];state.complete=false;
  let correctSeen=false;
  // The intro screen names the lesson as the path shows it, with the lesson tip's title below.
  const shown=root()?.querySelector('[data-qpath-action="group"][data-lesson-index="'+index+'"] .deen-path-course-number')?.textContent||'';
  const tipTitle=lessonTips[lesson.id]?.locale?.[lang()]?.title||'';
  const opened=window.DEEN_ARABIC_CARDS.open({lessonIndex:index,...(items||{letterIds:lesson.letterIds.slice(),
   known:LESSONS.slice(0,index).flatMap(x=>x.letterIds)}),lang:lang(),title:shown||tipTitle,subtitle:shown?tipTitle:'',
   // Phrase and pattern answers feed their spaced-review cards, as in the classic lesson.
   onAnswer:(id,ok)=>{if(ok&&!correctSeen){correctSeen=true;first10Record('correct')}if(id&&(PHRASE_LESSONS.includes(lesson)||PATTERN_LESSONS.includes(lesson)))recordReview(id,ok)},
   onDone:result=>{
    state.lessonIndex=index;state.v2Session=null;state.lessonMissed=(result.missedIds||[]).slice(0,20);state.complete=true;
    try{window.DEEN_SIDE_REWARD&&DEEN_SIDE_REWARD('arabic',group().id)}catch(_){}saveCompleted();saveLessonOutcome();dailyMark('lesson',lesson.id);first10Record('finished');
   },
   // Back on the path, bring the next lesson into view (the path is redrawn first).
   onClose:()=>{show('arabic');setTimeout(()=>(root()?.querySelector('.dsq-cur')||root()?.querySelector('.deen-path-course-item:not(:disabled):not(.is-completed)'))?.scrollIntoView({block:'center',behavior:'instant'}),180)},
   onExit:()=>first10Record('exit')});
  if(opened)first10Record('lesson');
  return opened;
 }
 const openLesson=index=>cardLesson(index)||selectGroup(index);
 function start(){
  if(!isUnlocked(state.lessonIndex))return false;
  LISTENING.stop();window.DEEN_ARABIC_LETTER_AUDIO?.stop();state.audioPreviewOpen=false;state.audioStatus='';state.selectedLetterId=null;state.question=0;state.correct=false;state.feedback='';state.pieces=[];state.lessonMissed=[];state.complete=false;state.listenHeard=false;state.listeningBusy=false;
  const draft=V2?.createSession(group().id,{count:10,recentIds:v2Recent(group().id),practice:v2PracticeRead()})||null;
  state.v2Session=v2ArrangeSession(draft);
  state.v2Answers=[];state.v2FirstMiss=null;
  state.v2Choice=null;state.v2Wrong=false;state.v2Checked=false;v2ResetMode();
  state.tipOpen=!!currentTip()&&!tipSeen(group().id);
  const started=show('lesson');if(started)first10Record('lesson');return started;
 }
 function next(){
  if(state.view==='review')return reviewNext();
  if(!state.correct)return;
  LISTENING.stop();
  if(state.v2Session){
   const q=v2Question();
   state.v2Answers.push({id:q.id,firstTryCorrect:!state.v2Wrong,wrongChoiceId:state.v2FirstMiss});
   if(state.question<state.v2Session.total-1){
    state.question++;state.correct=false;state.v2Choice=null;state.v2Wrong=false;state.v2Checked=false;state.v2FirstMiss=null;v2ResetMode();show('lesson');
   }else{
    v2SavePractice();v2RecordRecent(state.v2Session);state.complete=true;
    try{window.DEEN_SIDE_REWARD&&DEEN_SIDE_REWARD('arabic',group().id)}catch(_){}saveCompleted();saveLessonOutcome();dailyMark('lesson',group().id);first10Record('finished');show('complete');
   }
   return;
  }
  if(state.question<groupLetters().length-1){
   state.question++;state.correct=false;state.feedback='';state.audioStatus='';state.selectedLetterId=null;state.pieces=[];state.listenHeard=false;state.listeningBusy=false;show('lesson');
  }else{
   state.complete=true;try{window.DEEN_SIDE_REWARD&&DEEN_SIDE_REWARD('arabic',group().id)}catch(_){}saveCompleted();saveLessonOutcome();dailyMark('lesson',group().id);first10Record('finished');show('complete');
  }
 }
 function gradeAnswer(id){
  if(state.correct)return;
  if((PHRASE_LESSONS.includes(group())&&group().kind!=='phrase-order')||
      (PATTERN_LESSONS.includes(group())&&group().kind!=='pattern-structure'))
   recordReview(groupLetters()[state.question].id,id===groupLetters()[state.question].id);
  if(LISTENING_LESSONS.includes(group())&&!state.listenHeard)return;
  state.correct=id===groupLetters()[state.question].id;
  if(state.correct)first10Record('correct');
  foundationGradeInLesson(state.correct);
  if(!state.correct)markLessonMiss();
  state.feedback=state.correct?t().correct:t().wrong;
  update();
 }
 function answer(id){
  if(state.view!=='lesson')return;
  if(group().kind==='recognition'){
   if(!groupLetters().some(candidate=>candidate.id===id))return;
   // Each choice plays its own pronunciation on the originating tap;
   // only the separate Check action is allowed to grade an answer.
   state.audioStatus='';
   window.DEEN_ARABIC_LETTER_AUDIO?.playChoice?.(id);
   if(!state.correct){
    state.selectedLetterId=id;
    state.feedback='';
    update();
   }
   return;
  }
  gradeAnswer(id);
 }
 function checkLetterAnswer(){
  if(state.view!=='lesson'||group().kind!=='recognition'||state.correct)return;
  if(state.selectedLetterId)gradeAnswer(state.selectedLetterId);
 }
 function piece(index){
  if(state.view!=='lesson'||state.correct||!WORD_LESSONS.includes(group())||group().kind==='quran-find')return;
  const item=groupLetters()[state.question];index=Number(index);
  if(!Number.isInteger(index)||index<0||index>=item.parts.length||state.pieces.includes(index)||state.pieces.length>=item.parts.length)return;
  state.pieces.push(index);
  if(state.pieces.length===item.parts.length){
   state.correct=state.pieces.every((part,i)=>part===i);
   foundationGradeInLesson(state.correct);
   if(!state.correct)markLessonMiss();
    state.feedback=state.correct?t().correct:t().wordWrong;
  }
  update();
 }
 function resetPieces(){
  if(state.view!=='lesson'||state.correct||!WORD_LESSONS.includes(group()))return;
  state.pieces=[];state.feedback='';update();
 }
 function update(){
  const container=root();if(!container)return;
  container.dataset.deenLearningPath=state.view;
  const nav=container.querySelector('#deenQuranPathNav');
  if(nav)nav.replaceWith(topBar());
  container.querySelector('#deenQuranPathView')?.remove();
  if(state.view==='surah'){
   const returnBar=elem('div','deen-path-surah-return');
   returnBar.id='deenQuranPathView';
   returnBar.append(makeButton('←  '+t().back,'home','deen-path-back'));
   container.querySelector('#deenQuranPathNav')?.after(returnBar);
  }else{
   const panel=elem('div','deen-path-view');panel.id='deenQuranPathView';
   panel.appendChild(state.view==='home'?homeView():state.view==='arabic'?alphabetView():state.view==='remedy'?remedyView():state.view==='remedyQuestion'?remedyQuestionView():state.view==='remedyDone'?remedyDoneView():state.view==='assessment'?assessmentLanding():state.view==='assessmentQuestion'?assessmentQuestionView():state.view==='checkpoint'?checkpointLanding():state.view==='checkpointQuestion'?checkpointQuestionView():state.view==='checkpointResults'?checkpointResultView():state.view==='foundationReview'?foundationReviewView():state.view==='foundationDone'?foundationDoneView():state.view==='weekly'?weeklyView():state.view==='daily'?dailyView():state.view==='mastery'?masteryView():state.view==='group'?groupView():state.view==='lesson'?lessonView():state.view==='review'?reviewView():state.view==='reviewDone'?reviewDoneView():completedView());
   container.querySelector('#deenQuranPathNav')?.after(panel);
  }
 }
 let observer=null,scheduled=false;
 function ensure(){
  const container=root();
  if(!container||!container.querySelector('.deen-quran-shell'))return false;
  if(!container.querySelector('#deenQuranPathNav')){
   container.prepend(topBar());
   if(!container.querySelector('#deenQuranPathView'))update();
  }
  return true;
 }
 function scheduleEnsure(){
  if(scheduled)return;scheduled=true;
  queueMicrotask(()=>{scheduled=false;ensure()});
 }
 function init(){
  const container=root();if(!container||container.dataset.deenPathsBound==='1')return;
  container.dataset.deenPathsBound='1';
  document.addEventListener('deen:arabic-letter-audio-status',e=>{
   if(state.view!=='lesson')return;
   state.audioStatus=String(e.detail?.code||'');
   const display=container.querySelector('#deenLetterAudioStatus');
   if(display){display.textContent=audioDiagnostic(state.audioStatus);display.hidden=!display.textContent}
  });
  document.addEventListener('deen:arabic-letter-voiceschanged',()=>{
   if(state.view==='lesson'&&group().kind==='recognition')update();
  });
  container.addEventListener('click',e=>{
   const b=e.target.closest?.('[data-qpath-action]');if(!b||!container.contains(b))return;
   const action=b.dataset.qpathAction;
   if(['home','arabic','surah'].includes(action))show(action);
   else if(action==='group'){
    if(b.dataset.lessonIndex!==undefined)openLesson(b.dataset.lessonIndex);
    else show('group'); // lesson back button: preserve selected lesson
   }
   else if(action==='weekly')show('weekly');
   else if(action==='daily')show('daily');
   else if(action==='dailyMinutes'){if(setDailyMinutes(b.dataset.minutes))update()}
   else if(action==='dailyLesson')openLesson(b.dataset.lessonIndex);
   else if(action==='mastery'){state.masteryFilter='all';show('mastery')}
   else if(action==='masteryFilter'){
    if(['all','due','weak','new'].includes(b.dataset.filter)){state.masteryFilter=b.dataset.filter;update()}
   }
   else if(action==='masteryContinue')openLesson(b.dataset.lessonIndex);
   else if(action==='nextGroup')openLesson(state.lessonIndex+1);
   else if(action==='start')start();
   else if(action==='v2Choice')v2Choose(b.dataset.choiceId);
   else if(action==='v2Check')v2Check();
   else if(action==='v2MatchGlyph')v2MatchPick('glyph',b.dataset.choiceId);
   else if(action==='v2MatchName')v2MatchPick('name',b.dataset.choiceId);
   else if(action==='v2Piece')v2PickPiece(b.dataset.pieceIndex);
   else if(action==='v2ResetPieces')v2ResetPieces();
   else if(action==='tipOpen')openTip();
   else if(action==='tipDismiss')dismissTip();
   else if(action==='tipAudio'){if(state.tipOpen)window.DEEN_ARABIC_LETTER_AUDIO?.play(b.dataset.letterId)}
   else if(action==='answer')answer(b.dataset.letterId);
   else if(action==='checkLetterAnswer')checkLetterAnswer();
   else if(action==='piece')piece(b.dataset.pieceIndex);
   else if(action==='resetPieces')resetPieces();
   else if(action==='meaningPiece')meaningPiece(b.dataset.pieceIndex);
   else if(action==='phrasePiece')phrasePiece(b.dataset.pieceIndex);
   else if(action==='resetPhrase')resetPhrase();
   else if(action==='openPhrases')selectGroup(PHRASES.startIndex);
   else if(action==='remedy')show('remedy');
   else if(action==='remedyOpen')show('remedy');
   else if(action==='remedyStart')remedyStart();
   else if(action==='remedyAnswer')remedyAnswer(b.dataset.itemId);
   else if(action==='remedyPiece')remedyPiece(b.dataset.pieceIndex);
   else if(action==='remedyReset'){
    if(state.view==='remedyQuestion'&&!state.remedyCorrect){state.remedyPieces=[];state.remedyFeedback='';update()}
   }
   else if(action==='remedyNext')remedyNext();
   else if(action==='assessment')show('assessment');
   else if(action==='assessmentStart')assessmentStart();
   else if(action==='assessmentAnswer')assessmentAnswer(b.dataset.choiceId);
   else if(action==='checkpointOpen')show('checkpoint');
   else if(action==='checkpointStart')checkpointStart();
   else if(action==='checkpointResults'){state.checkpointResult=null;show('checkpointResults')}
   else if(action==='checkpointAnswer')checkpointAnswer(b.dataset.itemId);
   else if(action==='checkpointPiece')checkpointPiece(b.dataset.pieceIndex);
   else if(action==='checkpointReset'){
    if(state.view==='checkpointQuestion'&&state.checkpointFeedback===null){state.checkpointPieces=[];update()}
   }
   else if(action==='checkpointNext')checkpointNext();
   else if(action==='checkpointTopic')selectGroup(b.dataset.lessonIndex);
   else if(action==='startFoundation')startFoundation();
   else if(action==='foundationAnswer')foundationAnswer(b.dataset.itemId);
   else if(action==='foundationPiece')foundationPiece(b.dataset.pieceIndex);
   else if(action==='foundationReset')foundationReset();
   else if(action==='foundationNext')foundationNext();
   else if(action==='startAdaptive')startAdaptive();
   else if(action==='adaptiveNext')selectGroup(b.dataset.lessonIndex);
   else if(action==='startReview')startReview();
   else if(action==='startWeakReview')startReview(true);
   else if(action==='openPatterns')selectGroup(PATTERNS.startIndex);
   else if(action==='reviewAnswer')reviewAnswer(b.dataset.letterId);
   else if(action==='reviewNext')reviewNext();
   else if(action==='resetMeaning')resetMeaning();
   else if(action==='openMeaning')selectGroup(MEANING.startIndex);
   else if(action==='letterAudio')window.DEEN_ARABIC_LETTER_AUDIO?.play(b.dataset.letterId);
   else if(action==='toggleAudioPreview'){state.audioPreviewOpen=!state.audioPreviewOpen;update()}
   else if(action==='listen')playListening();
   else if(action==='next')next();
  });
  observer=new MutationObserver(scheduleEnsure);
  observer.observe(container,{childList:true});
  ensure();
  document.addEventListener('deen:navigated',()=>{
   // Navigation away from Qur'an must stop letter audio too, not only re-entry.
   window.DEEN_ARABIC_LETTER_AUDIO?.stop();
   if(document.querySelector('.screen.active')?.id==='leagueScreen'){
    state.view='home';
    setTimeout(()=>{if(ensure())update()},0);
   }
  });
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
 window.DEEN_QURAN_PATHS=Object.freeze({enterArabic:()=>show('arabic'),openLesson,
  // What a lesson teaches, for unit reviews built outside the engine.
  unitItems:index=>{const lesson=ALL_LESSONS[Number(index)];if(!lesson)return null;if(lesson.kind==='recognition')return {letterIds:lesson.letterIds.slice(),done:lessonIsDone(lesson)};const it=cardItems(lesson);return it?{items:it.items.map(x=>({...x,group:lesson.id,ask:it.ask})),done:lessonIsDone(lesson)}:null},openSurahs:()=>show('surah'),home:()=>show('home'),selectGroup,start,ensure,refresh:update,status:()=>({view:state.view,lessonIndex:state.lessonIndex,lessonAvailable:true,complete:savedComplete(),completedLessons:completed().length,totalLessons:LESSONS.length,letterCount:LETTERS.length,lessonLetters:groupLetters().map(x=>x.id),vowelCompletedLessons:vowelCompleted().length,vowelTotalLessons:PHONIC_LESSONS.length,phonicsAudioReady:false,readingCompletedLessons:readingCompleted().length,readingTotalLessons:READING_LESSONS.length,readingAudioReady:false,wordCompletedLessons:wordCompleted().length,wordTotalLessons:WORD_LESSONS.length,wordAudioReady:false,listeningCompletedLessons:listeningCompleted().length,listeningTotalLessons:LISTENING_LESSONS.length,listeningApprovedClips:LISTENING.approvedCount(),listeningRequiredClips:LISTENING.requiredCount,overallLessonCount:ALL_LESSONS.length,meaningCompletedLessons:meaningCompleted().length,meaningTotalLessons:MEANING_LESSONS.length,meaningAvailable:isUnlocked(MEANING.startIndex),phraseCompletedLessons:phraseCompleted().length,phraseTotalLessons:PHRASE_LESSONS.length,phraseAvailable:isUnlocked(PHRASES.startIndex),assessment:assessmentSummary(),reviewDue:reviewDue().length,reviewTracked:Object.keys(reviewRead()).length,reviewWeak:reviewWeak().length,weekly:weeklySnapshot(),weeklyGoals:weeklyGoalSnapshot(),weeklyBadges:weeklyBadges(),remediation:(p=>({key:p.key,total:p.total,complete:p.complete,remaining:p.remaining,topics:p.topics.map(t=>({id:t.id,total:t.total,done:t.done})),comparison:remedyComparison()}))(remedyPlan()),checkpoint:{eligible:checkpointEligible(),completedWritten:writtenCompletedCount(),last:checkpointLatest(),attemptCount:checkpointRead().attempts.length},foundation:foundationSnapshot(),adaptive:adaptiveSnapshot(),daily:dailySnapshot(),mastery:((s)=>({total:s.total,practiced:s.practiced,due:s.due,weak:s.weak,levels:s.levels,lessonCompleted:s.lessonCompleted,lessonTotal:s.lessonTotal}))(masterySnapshot()),patternCompletedLessons:patternCompleted().length,patternTotalLessons:PATTERN_LESSONS.length,patternAvailable:isUnlocked(PATTERNS.startIndex)}),version:'quran-arabic-paths-phase17'});
})();
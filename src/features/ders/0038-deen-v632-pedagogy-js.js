
(() => {
  if(window.__deenV632PedagogyApplied) return;
  window.__deenV632PedagogyApplied=true;
  window.DEEN_PEDAGOGY_VERSION='6.3.3';
  window.DEEN_MINI_LESSON_FLOW_VERSION='6.3.3';

  // Every mini lesson is filled with questions the player has not seen in this unit; repeats are only a fallback when the
  // unlocked part of the bank has run out (a unit's bank is 84-100 questions for about 80 places).
  const UNIT_FIRST_PASS_TARGET=100;
  const GENERIC_UNIQUE_CAPS=[14,20,16,6,4];
  const U03_UNIQUE_CAPS=[14,14,14,13,5];
  const PROFILES={
    learn:[
      {key:'easy_intro',title:'Çok Kolay Tanışma',get goal(){return (window.DEEN_APP_LOCALE?.get?.()||'tr')==='tr'?'Konunun temel kavramlarıyla tanış.':'Konuyla güvenli ve düşük eforlu bir ilk temas kur.'},types:['multiple_choice','true_false','card_grid'],cog:['recognition'],dif:['easy'],target:5,accent:'#65e0ca'},
      {key:'core_recognition',title:'Temel Kavram Tanıma',goal:'Ana kavramları örnekler ve karşıtları üzerinden tanı.',types:['multiple_choice','matching','true_false','missing_item'],cog:['recognition','recall'],dif:['easy','medium'],target:5,accent:'#76dfcd'},
      {key:'controlled_recall',title:'Kontrollü Recall',goal:'İpuçları azalırken temel bilgiyi kontrollü biçimde geri çağır.',types:['fill_blank','progressive_recall','missing_item','multiple_choice'],cog:['recall','recognition'],dif:['easy','medium'],target:5,accent:'#d8c77e'}
    ],
    understand:[
      {key:'distinguish',title:'Ayrım Yap',goal:'Yakın kavramları birbirinden ayır ve sınırlarını fark et.',types:['multiple_choice','matching','true_false','missing_item'],cog:['recognition','recall'],dif:['easy','medium'],target:5,accent:'#8aabff'},
      {key:'match_verify',title:'Eşleştir & Doğrula',goal:'Kavramı doğru anlam, örnek veya ifadeyle eşleştir.',types:['matching','true_false','multiple_choice','missing_item'],cog:['recognition','recall'],dif:['easy','medium'],target:5,accent:'#9c91f2'},
      {key:'fill_meaning',title:'Boşluğu Doldur',goal:'Kavramı görmeden eksik bilgiyi zihninden tamamla.',types:['fill_blank','progressive_recall','missing_item','multiple_choice'],cog:['recall'],dif:['easy','medium'],target:5,accent:'#c59ee6'},
      {key:'mixed_concept',title:'Karma Kavram Kontrolü',goal:'Farklı soru biçimleriyle kavramsal anlayışını doğrula.',types:['multiple_choice','matching','fill_blank','error_spotting','scenario','true_false'],cog:['recall','application','recognition'],dif:['medium','hard'],target:5,accent:'#e1c47c'}
    ],
    apply:[
      {key:'simple_scenario',title:'Basit Senaryo',goal:'Öğrendiğin ilkeyi açık ve basit bir duruma uygula.',types:['scenario','multiple_choice','true_false'],cog:['application','recognition'],dif:['easy','medium'],target:5,accent:'#63d7ba'},
      {key:'daily_life',title:'Günlük Hayat',goal:'Bilgiyi günlük bir karar veya davranış bağlamında kullan.',types:['scenario','multiple_choice','error_spotting'],cog:['application'],dif:['medium','easy'],target:5,accent:'#55cfae'},
      {key:'error_spotting',title:'Hatayı Yakala',goal:'Yanlış genellemeyi veya hatalı uygulamayı fark et.',types:['error_spotting','scenario','true_false','multiple_choice'],cog:['application','recall'],dif:['medium','hard'],target:5,accent:'#e0b96f'},
      {key:'hard_application',title:'Zor Uygulama Karması',goal:'Farklı durumlarda bilgiyi daha bağımsız ve seçici kullan.',types:['scenario','error_spotting','multiple_choice','fill_blank','matching'],cog:['application','recall'],dif:['medium','hard'],target:5,accent:'#e2c47d'}
    ],
    recall3:[
      {key:'blank_recall',title:'Boşluktan Hatırla',goal:'Cevabı görmeden bilgiyi zihninden geri çağır.',types:['fill_blank','progressive_recall','missing_item','true_false'],cog:['recall'],dif:['easy','medium'],target:6,accent:'#6bcfda',adaptive:true},
      {key:'progressive_recall',title:'Aşamalı Hatırlama',goal:'İpuçlarını azaltarak daha bağımsız hatırlamaya geç.',types:['progressive_recall','fill_blank','matching','error_spotting','multiple_choice'],cog:['recall','application'],dif:['medium','hard'],target:6,accent:'#75cbd2',adaptive:true},
      {key:'spaced_mix',title:'Aralıklı Karma Tekrar',goal:'Önceki mini derslerden karışık ve vadesi gelen bilgileri pekiştir.',types:['scenario','error_spotting','progressive_recall','multiple_choice','matching','fill_blank'],cog:['recall','application'],dif:['medium','hard'],target:6,accent:'#e5cf87',adaptive:true}
    ],
    recall4:[
      {key:'blank_recall',title:'Boşluktan Hatırla',goal:'Cevabı görmeden temel yapıyı geri çağır.',types:['fill_blank','progressive_recall','missing_item','next_word'],cog:['recall'],dif:['easy','medium'],target:5,accent:'#6bcfda',adaptive:true},
      {key:'progressive_recall',title:'Aşamalı Hatırlama',goal:'İpuçlarını azaltarak daha bağımsız hatırlamaya geç.',types:['progressive_recall','fill_blank','matching','build_sequence'],cog:['recall','application'],dif:['medium','easy'],target:5,accent:'#75cbd2',adaptive:true},
      {key:'spaced_mix',title:'Aralıklı Karma Tekrar',goal:'Önceki derslerden karışık ve vadesi gelen bilgileri pekiştir.',types:['scenario','error_spotting','progressive_recall','multiple_choice','matching'],cog:['recall','application'],dif:['medium','hard'],target:5,accent:'#d8ad71',adaptive:true},
      {key:'mastery_rehearsal',title:'Ustalık Provası',goal:'Challenge öncesi karma ve daha zor bir prova yap.',types:['scenario','error_spotting','build_sequence','progressive_recall','multiple_choice','matching'],cog:['application','recall'],dif:['medium','hard'],target:6,accent:'#e5cf87',adaptive:true}
    ],
    listen:[
      {key:'listen_recognize',title:'Sesi Tanı',goal:'Resmî DiyanetTV kaydını dinleyerek ifadeyi tanı.',types:['listening_select','multiple_choice','true_false'],cog:['recognition'],dif:['easy','medium'],target:5,accent:'#66d5e6',audio:true},
      {key:'listen_meaning',title:'Anlamı Seç',goal:'Dinlediğin ifadenin anlamını doğru seçenekle bağla.',types:['listening_meaning','listening_select','multiple_choice'],cog:['recognition','recall'],dif:['easy','medium'],target:5,accent:'#70cadf',audio:true},
      {key:'listen_distinguish',title:'Dinle ve Ayırt Et',goal:'Benzer parçalar arasında duyduğun ifadeyi doğru biçimde ayırt et.',types:['listening_select','listening_meaning','true_false','multiple_choice'],cog:['recognition','recall'],dif:['medium','easy'],target:5,accent:'#7fc7dc',audio:true},
      {key:'listen_recall',title:'Dinle ve Hatırla',goal:'Dinledikten sonra ifadeyi ve anlamını daha az ipucuyla geri çağır.',types:['listening_meaning','listening_select','fill_blank','multiple_choice'],cog:['recall','application'],dif:['medium','hard'],target:5,accent:'#dfc979',audio:true}
    ],
    mastery:[
      {key:'mastery',title:'Ünite Challenge',goal:'Recognition, recall ve application karışımıyla üniteni ustalık seviyesinde sınırla.',types:['scenario','error_spotting','progressive_recall','multiple_choice','matching','fill_blank','true_false','build_sequence'],cog:['application','recall','recognition'],dif:['medium','hard','easy'],target:10,accent:'#e8cf78',adaptive:true,challenge:true}
    ]
  };

  function clone(x){try{return JSON.parse(JSON.stringify(x))}catch(e){return x}}
  function esc2(s){return typeof esc==='function'?esc(String(s??'')):String(s??'').replace(/[&<>\"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','\"':'&quot;'}[c]))}
  function defs(u){return window.DEEN_FIVE_STAGE?.defs?.(u)||[]}
  function defById(id){return window.DEEN_FIVE_STAGE?.all?.().find(d=>d.id===id)||null}
  function stageNo(id){const m=String(id||'').match(/-S(\d{2})$/);return m?Number(m[1]):99}
  function stageMax(d){return Math.max(...d.legacyIds.map(stageNo))}
  // Extra Turkish-only questions (assets/learn/extra-questions.js) for the units whose bank asks fewer distinct facts than a unit
  // has places. The other languages keep their translated banks and never see them (a language change reloads the page).
  function extras(){
    try{
      const all=window.DEEN_EXTRA_QUESTIONS||[],lang=window.DEEN_APP_LOCALE?.get?.()||'tr';
      if(lang==='tr')return all;
      // Another language offers an extra question only once its (hash-checked) translation is there.
      const t=window.DEEN_EXTRA_I18N?.[lang];
      if(!t){try{window.DEEN_EXTRA_I18N_LOAD?.(lang)}catch(_){}return []}
      return all.filter(q=>t[q.id]);
    }catch(_){return []}
  }
  let extraIdx=null;
  function extraById(id){const all=window.DEEN_EXTRA_QUESTIONS||[];if(!extraIdx||extraIdx.size!==all.length){extraIdx=new Map();for(const q of all)extraIdx.set(q.id,q)}return extraIdx.get(id)}
  function qById(id){return QMAP?.get?.(id)||QUESTIONS.find(q=>q.id===id)||extraById(id)}
  function allUnitQuestions(u){return QUESTIONS.filter(q=>q.stage_id?.startsWith(u+'-')).concat(extras().filter(q=>q.stage_id?.startsWith(u+'-')))}
  function stageQuestions(d){const ids=new Set(d.legacyIds);return QUESTIONS.filter(q=>ids.has(q.stage_id)).concat(extras().filter(q=>ids.has(q.stage_id)))}
  function safe(q){return !!q && !(typeof audioBlocked==='function'&&audioBlocked(q))&&!deenRetired(q)}
  function safeStageQuestions(d){return stageQuestions(d).filter(safe)}
  function safeUnitQuestions(u){return allUnitQuestions(u).filter(safe)}
  function profileList(d){
    if(d.kind==='challenge'||d.role==='USTALAŞ')return PROFILES.mastery;
    if(d.kind==='audio'||d.role==='DİNLE')return PROFILES.listen;
    if(d.role==='ÖĞREN')return PROFILES.learn;
    if(d.role==='ANLA')return PROFILES.understand;
    if(d.role==='UYGULA')return PROFILES.apply;
    if(d.role==='HATIRLA')return d.lessons>=4?PROFILES.recall4:PROFILES.recall3;
    return PROFILES.learn;
  }
  function profile(d,no){const a=profileList(d);return a[Math.max(0,Math.min(a.length-1,(Number(no)||1)-1))]||a[0]}
  function uniqueCap(d){return 999}
  function lessonNewQuota(d,no){return Math.max(1,Number(profile(d,no).target)||5)}
  function macroMeta(d){
    state.macroStageMeta=state.macroStageMeta&&typeof state.macroStageMeta==='object'?state.macroStageMeta:{};
    const m=state.macroStageMeta[d.id]&&typeof state.macroStageMeta[d.id]==='object'?state.macroStageMeta[d.id]:{};
    m.completedLessons=Math.max(0,Math.min(d.lessons,Number(m.completedLessons)||0));
    m.lessonScores=m.lessonScores&&typeof m.lessonScores==='object'?m.lessonScores:{};
    m.seenIds=Array.isArray(m.seenIds)?m.seenIds:[];
    m.lessonQuestionIds=m.lessonQuestionIds&&typeof m.lessonQuestionIds==='object'?m.lessonQuestionIds:{};
    m.lessonConcepts=m.lessonConcepts&&typeof m.lessonConcepts==='object'?m.lessonConcepts:{};
    m.totalLessons=d.lessons;
    state.macroStageMeta[d.id]=m;return m;
  }
  function ensureState(s=state){
    if(!s||typeof s!=='object')return s;
    s.unitPedagogyMeta=s.unitPedagogyMeta&&typeof s.unitPedagogyMeta==='object'?s.unitPedagogyMeta:{};
    for(let n=1;n<=U.length;n++){
      const u='U'+String(n).padStart(2,'0');
      const raw=s.unitPedagogyMeta[u]&&typeof s.unitPedagogyMeta[u]==='object'?s.unitPedagogyMeta[u]:{};
      raw.firstPassTarget=UNIT_FIRST_PASS_TARGET;
      raw.firstPassSeenIds=Array.isArray(raw.firstPassSeenIds)?raw.firstPassSeenIds:[];
      raw.firstPassSeenIds=[...new Set(raw.firstPassSeenIds.filter(id=>typeof id==='string'&&id))];
      raw.firstPassStartedAt=Number(raw.firstPassStartedAt)||0;
      raw.firstPassCompletedAt=Number(raw.firstPassCompletedAt)||0;
      raw.version='6.3.3';
      s.unitPedagogyMeta[u]=raw;
    }
    s.pedagogyFlowVersion='6.3.3';
    s.stateVersion=Math.max(10,Number(s.stateVersion)||0);
    return s;
  }
  function unitMeta(u){ensureState();return state.unitPedagogyMeta[u]}
  function rebuildExposureFromAssignments(){
    ensureState();
    for(let n=1;n<=U.length;n++){
      const u='U'+String(n).padStart(2,'0'),um=unitMeta(u);
      if(um.firstPassSeenIds.length)continue;
      const ids=[];
      for(const d of defs(u)){
        const m=macroMeta(d),maxLesson=Math.max(m.completedLessons,Math.min(d.lessons,Number(m.lastLessonNo)||0));
        for(let i=1;i<=maxLesson;i++) for(const id of (m.lessonQuestionIds?.[String(i)]||[])) if(!ids.includes(id))ids.push(id);
      }
      um.firstPassSeenIds=ids;
    }
  }
  function exposure(u){
    const um=unitMeta(u),total=allUnitQuestions(u).length,used=um.firstPassSeenIds.length;
    return {unit:u,target:um.firstPassTarget,used,reserved:Math.max(0,total-used),total,withinTarget:used<=um.firstPassTarget};
  }
  function weakness(q){
    let w=0;const r=state.reviewSchedule?.[q.id];
    if(state.mistakes?.includes(q.id))w+=7;
    if(r){w+=Math.min(3,Number(r.wrongCount||0)*.8);if(Number(r.nextReview||0)<=Date.now())w+=2.4;const recent=Array.isArray(r.recent)?r.recent:[];if(recent.slice(-3).some(x=>!x))w+=1.4;const stability=Math.max(0,Math.min(60,Number(r.stability)||0));if(stability>0)w+=Math.max(0,1.8-Math.min(1.8,stability/4))}
    return w;
  }
  function difficultyRank(q){const d={easy:0,medium:1,hard:2}[q.difficulty]??1,c={recognition:0,recall:1,application:2}[q.cognitive_level]??1;return d*2+c}
  // The first two lessons of all are laid out by hand: they ask exactly what the cards before them have told, easiest first.
  const STARTER={1:['P07','P03','P11','P01','P09'],2:['P10','P05','P02','P06','P04']};
  // Whoever rearranges the questions of a lesson leaves these two as they are.
  window.DEEN_STARTER_LESSON=s=>{try{return !!s&&!s.review&&!s.final&&Number(s.lessonNo)<=2&&s.questions.length>=4&&s.questions.every(q=>/^DEEN-U01-S01-P/.test(q.id))}catch(_){return false}};
  const starter=(d,no)=>d.unit==='U01'&&stageMax(d)<=1&&d.kind!=='challenge'?(STARTER[no]||[]).map(x=>qById('DEEN-U01-S01-'+x)).filter(q=>q&&safe(q)):[];
  const BOOKISH=/\d+\s*\.\s*[âa]yet|sure(si|sinin|nin)|hadis|rivayet|\d{2,}|sözlük|kavram|terim|beş |esas|rükn|şart/i;
  function score(q,p,concepts,{repeat=false,challenge=false}={}){
    let s=Math.random()*.15;
    // The very first lessons ask in plain, short words: no verse numbers, no dates, nothing only a reader of books knows.
    if(p.gentle){const t=String(q.question_tr||'');if(BOOKISH.test(t+' '+String(q.correct_answer||'')))s-=9;if(t.length>85)s-=2;if(q.activity_type==='true_false')s+=.6;/* what the cards before the first lesson have just told */if(/müslüman|kur.an|islam|selam/i.test(t))s+=1.5}
    // Most true/false questions of the bank are true; the false ones come first so that "true" is no safe guess.
    if(q.activity_type==='true_false'&&!p.gentle)s+=/^(Yanlış|False)$/i.test(String(q.correct_answer))?0.6:-0.6;
    const ti=p.types.indexOf(q.activity_type);if(ti>=0)s+=5-ti*.25;
    if(p.cog.includes(q.cognitive_level))s+=2.1;
    const di=p.dif.indexOf(q.difficulty);if(di>=0)s+=1.5-di*.15;
    if(q.concept_id&&!concepts.has(q.concept_id))s+=1.25;
    const w=weakness(q);if(p.adaptive||challenge)s+=w*1.25;else if(w)s+=.35;
    if(repeat)s+=challenge?1.7:.5;
    return s;
  }
  function order(items,p){
    const a=[...items];
    if(p.gentle)return a.sort((x,y)=>(BOOKISH.test(String(x.question_tr||'')+' '+String(x.correct_answer||''))-BOOKISH.test(String(y.question_tr||'')+' '+String(y.correct_answer||'')))||String(x.question_tr||'').length-String(y.question_tr||'').length);
    if(p.key==='error_spotting')return a.sort((x,y)=>(x.activity_type==='error_spotting'?0:1)-(y.activity_type==='error_spotting'?0:1)||difficultyRank(x)-difficultyRank(y));
    if(p.challenge||p.key==='hard_application'||p.key==='mastery_rehearsal')return a.sort((x,y)=>difficultyRank(x)-difficultyRank(y));
    if(/recall/.test(p.key))return a.sort((x,y)=>(x.cognitive_level==='recall'?0:1)-(y.cognitive_level==='recall'?0:1)||difficultyRank(x)-difficultyRank(y));
    return a.sort((x,y)=>difficultyRank(x)-difficultyRank(y));
  }
  function pickDiverse(pool,count,p,used,concepts,repeat=false){
    if(count<=0)return[];const out=[];
    const ranked=()=>pool.filter(q=>!used.has(q.id)).sort((a,b)=>score(b,p,concepts,{repeat,challenge:!!p.challenge})-score(a,p,concepts,{repeat,challenge:!!p.challenge}));
    const typeGoal=Math.min(count,p.challenge?4:3,new Set(pool.map(q=>q.activity_type)).size);
    for(const t of p.types){if(out.length>=count||new Set(out.map(q=>q.activity_type)).size>=typeGoal)break;const q=ranked().find(x=>x.activity_type===t);if(q){out.push(q);used.add(q.id);if(q.concept_id)concepts.add(q.concept_id)}}
    for(const q of ranked()){
      if(out.length>=count)break;
      if(q.concept_id&&!concepts.has(q.concept_id)){out.push(q);used.add(q.id);concepts.add(q.concept_id)}
    }
    for(const q of ranked()){if(out.length>=count)break;out.push(q);used.add(q.id);if(q.concept_id)concepts.add(q.concept_id)}
    return out;
  }
  function assignmentQuestions(d,no){
    const ids=macroMeta(d).lessonQuestionIds?.[String(no)];if(!Array.isArray(ids)||!ids.length)return null;
    const qs=ids.map(qById).filter(Boolean);
    if(qs.length!==ids.length||qs.some(q=>!safe(q)))return null;
    return qs;
  }
  // What a question is about: its own words plus its answer (true/false answers carry no information).
  const FACT_STOP=new Set('bir ve ile için de da mi mı mu mü ise bu şu o ne hangi hangisi daha en çok gibi olan olarak kişi kimse tarafından doğru yanlış boşluğu tamamla kayıp kelime aşağıdaki aşağıdakilerden değildir midir mıdır mudur müdür'.split(' '));
  const factWords=t=>String(t||'').toLocaleLowerCase('tr').replace(/[^\p{L}\p{N}\s]+/gu,' ').split(/\s+/).filter(w=>w.length>3&&!FACT_STOP.has(w)).map(w=>w.slice(0,5));
  function factPrint(q){const a=typeof q.correct_answer==='string'?q.correct_answer.toLocaleLowerCase('tr').trim():'';return new Set([...factWords(q.question_tr),...(a&&!['doğru','yanlış','true','false'].includes(a)&&a.length<80?factWords(a):[])])}
  function factSame(a,b){if(!a.size||!b.size)return false;let n=0;for(const w of a)if(b.has(w))n++;return n/(a.size+b.size-n)>=.45}
  function compose(d,no,{persist=false,forceReplay=false,ignoreAssignment=false}={}){
    ensureState();const m=macroMeta(d),gentle=d.unit==='U01'&&stageMax(d)<=1&&d.kind!=='challenge',p=gentle?{...profile(d,no),gentle:true}:profile(d,no),um=unitMeta(d.unit),existing=!ignoreAssignment?assignmentQuestions(d,no):null;
    const progression=!forceReplay && m.completedLessons<no;
    if(existing && progression)return existing;
    const base=safeStageQuestions(d),maxStage=stageMax(d);
    if((d.kind==='audio'||d.role==='DİNLE') && base.length<(p.target||5))return [];
    const unlocked=(d.kind==='audio'||d.role==='DİNLE')?base:safeUnitQuestions(d.unit).filter(q=>stageNo(q.stage_id)<=maxStage);
    const target=Math.min(p.target||5,Math.max(base.length,p.target||5));
    const used=new Set(),concepts=new Set(),chosen=[];
    const firstSeen=new Set(um.firstPassSeenIds),macroFirstUsed=new Set(um.firstPassSeenIds.filter(id=>{const q=qById(id);return q&&d.legacyIds.includes(q.stage_id)}));
    const first=progression?starter(d,no).filter(q=>!firstSeen.has(q.id)):[];
    if(first.length>=4){for(const q of first){chosen.push(q);used.add(q.id);if(q.concept_id)concepts.add(q.concept_id)}}
    let newSlots=0;
    if(progression){
      newSlots=Math.min(lessonNewQuota(d,no),Math.max(0,uniqueCap(d)-macroFirstUsed.size),Math.max(0,UNIT_FIRST_PASS_TARGET-firstSeen.size));
    }else{
      // Replay/adaptive work is where reserved material can begin to surface.
      newSlots=Math.min(target,Math.max(2,Math.ceil(target*.65)));
    }
    // New first-pass material may come from any technical pool already unlocked in this unit.
    // This lets mini lessons honor their pedagogical identity without leaking future-stage content.
    const unseenBase=unlocked.filter(q=>!firstSeen.has(q.id));
    // A question that asks the same fact as one already met (same words, same answer) counts as seen too: such questions
    // are only used when nothing else is left.
    const metFps=progression?[...firstSeen].map(qById).filter(Boolean).map(factPrint):[];
    const asked=q=>{if(!metFps.length)return false;const f=factPrint(q);return metFps.some(g=>factSame(f,g))};
    const fresh=unseenBase.filter(q=>!asked(q)),echoes=unseenBase.filter(asked);
    chosen.push(...pickDiverse(fresh,Math.max(0,newSlots-chosen.length),p,used,concepts,false));
    // The unlocked part of the bank can be a few questions short of the lesson (a stage has 12-16 questions for 15-20 places).
    // Rather than repeat a question the player has already met, take unseen ones from the next stage, text questions only.
    if(progression&&chosen.length<Math.min(newSlots,target)&&d.kind!=='audio'&&d.kind!=='challenge'){
      const ahead=safeUnitQuestions(d.unit).filter(q=>!firstSeen.has(q.id)&&!used.has(q.id)&&!asked(q)&&stageNo(q.stage_id)===maxStage+1&&!q.asset_requirement&&!/listen|audio/.test(String(q.activity_type||'')));
      chosen.push(...pickDiverse(ahead,Math.min(newSlots,target)-chosen.length,p,used,concepts,false));
    }
    if(chosen.length<Math.min(newSlots,target))chosen.push(...pickDiverse(echoes,Math.min(newSlots,target)-chosen.length,p,used,concepts,false));
    // Still short and nothing unseen is left to use: a shorter lesson is better than showing questions again
    // (review and challenge stages are meant to revisit, so they keep their repeats).
    let need=target-chosen.length;
    if(progression&&need>0&&chosen.length>=3&&d.kind!=='review'&&d.kind!=='challenge')need=0;

    let repeatPool=safeUnitQuestions(d.unit).filter(q=>firstSeen.has(q.id));
    if(!p.challenge && progression)repeatPool=repeatPool.filter(q=>stageNo(q.stage_id)<=maxStage);
    if(p.challenge)repeatPool.sort((a,b)=>weakness(b)-weakness(a));
    chosen.push(...pickDiverse(repeatPool,need,p,used,concepts,true));

    // If a user replays before enough history exists, use reserved stage material rather than shorten the lesson.
    if(need>0&&chosen.length<target){
      const fallback=unlocked.filter(q=>!used.has(q.id));
      chosen.push(...pickDiverse(fallback,target-chosen.length,p,used,concepts,false));
    }
    const out=(first.length>=4?chosen:order(chosen,p)).slice(0,target);
    if(persist){
      m.lessonQuestionIds[String(no)]=out.map(q=>q.id);
      m.lessonConcepts[String(no)]=[...new Set(out.map(q=>q.concept_id).filter(Boolean))];
      if(!m.seenIds)m.seenIds=[];for(const q of out)if(!m.seenIds.includes(q.id))m.seenIds.push(q.id);
      if(progression){if(!um.firstPassStartedAt)um.firstPassStartedAt=Date.now();for(const q of out)if(!um.firstPassSeenIds.includes(q.id))um.firstPassSeenIds.push(q.id)}
    }
    return out;
  }
  function nextLesson(d){const m=macroMeta(d);return Math.max(1,Math.min(d.lessons,m.completedLessons+1))}
  function roadmap(d){return profileList(d).slice(0,d.lessons).map((p,i)=>({no:i+1,title:p.title,goal:p.goal,target:p.target,newQuota:lessonNewQuota(d,i+1),done:i<macroMeta(d).completedLessons,current:i===Math.min(d.lessons-1,macroMeta(d).completedLessons)}))}
  function roadmapHtml(d){return `<div class="v631-preview-plan">${roadmap(d).map(x=>`<div class="v631-preview-step ${x.done?'done':x.current?'current':''}"><span class="n">${x.done?'✓':x.no}</span><div><b>${esc2(x.title)}</b><small>${esc2(x.goal)}</small></div><span class="tag ${x.newQuota<x.target?'v632-repeat':''}">${x.target} SORU</span></div>`).join('')}</div>`}
  function budgetHtml(u){const x=exposure(u);return `<div class="v632-budget-strip"><div><b>${x.used}/${x.target}</b><small>İLK GEÇİŞ HAVUZU</small></div><div><b>${x.reserved}</b><small>REVIEW İÇİN SAKLI</small></div><div><b>${x.total}</b><small>ÜNİTE BANKASI</small></div></div><div class="v632-budget-note">Ana progression yaklaşık ${x.target} benzersiz soru kullanır. Kalan sorular replay, Smart Review ve adaptif tekrar için korunur.</div>`}

  const baseMigrate=typeof migrate==='function'?migrate:null;
  if(baseMigrate){migrate=function(...args){const s=baseMigrate.apply(this,args);ensureState(s);return s}}
  ensureState();rebuildExposureFromAssignments();

  // The first unit of a section waits for the previous section's final, not only for the unit before it.
  function finalReason(u){
    const n={6:1,11:2,16:3}[u];if(!n||state[n===1?'sectionFinal':n===2?'section2Final':'section3Final']?.completed)return '';
    return {tr:`Önce Kısım ${n} finalini geçmelisin.`,en:`First pass the Section ${n} final.`,de:`Bestehe zuerst das Finale von Abschnitt ${n}.`,fr:`Réussis d’abord la finale de la section ${n}.`,ar:`اجتز أولًا الاختبار النهائي للقسم ${n}.`}[window.DEEN_APP_LOCALE?.get?.()||'tr'];
  }
  window.previewMacro=function(id){
    const d=defById(id);if(!d)return;
    const st=window.DEEN_FIVE_STAGE.state(id),m=macroMeta(d),no=nextLesson(d),p=profile(d,no),qs=compose(d,no,{persist:false});
    const unitNo=Number(d.unit.slice(1)),palette=DEEN512_UNIT_STYLES[unitNo-1]||{a:'#aa72e8',b:'#7bdcc8'};
    const prev=d.index>0?defs(d.unit)[d.index-1]:null;
    const reason=prev?`Önce “${prev.title}” aşamasını tamamla.`:finalReason(unitNo)||'Önce bir önceki ünitenin son aşamasını tamamla.';
    const iconPaths={
      lesson:'<path d="M8 12c6-2 11-1 16 2v25c-5-3-10-4-16-2zM40 12c-6-2-11-1-16 2v25c5-3 10-4 16-2zM24 14v25"/>',
      special:'<circle cx="14" cy="15" r="5"/><circle cx="34" cy="15" r="5"/><circle cx="24" cy="34" r="5"/><path d="m18 18 4 11m8-11-4 11"/>',
      scenario:'<path d="M24 5 27 17 39 20 27 23 24 35 21 23 9 20 21 17Z"/><path d="M38 34v9m-4-4h9M9 36v7m-3-4h7"/>',
      review:'<path d="M39 19A16 16 0 1 0 40 29M39 8v11H28"/><path d="M24 15v10l7 4"/>',
      challenge:'<path d="m24 5 5.6 11.4 12.6 1.8-9.1 8.8 2.1 12.5L24 33.6 12.8 39.5l2.1-12.5-9.1-8.8 12.6-1.8Z"/>',
      audio:'<path d="M10 19v10m7-17v24m7-30v36m7-28v20m7-15v10"/>'
    };
    const icon=iconPaths[d.kind]||iconPaths.lesson;
    const action=st.locked?`<p class="deen-intro-status">${esc2(reason)}</p>`:!qs.length?'<p class="deen-intro-status">Bu aşama için resmî medya kaynağı gerekiyor.</p>':primary(st.done?'TEKRARLA':m.completedLessons?'DEVAM ET':'BÖLÜME BAŞLA',`closeSheet();startMacroStage('${d.id}')`);
    const body=`<div class="deen-stage-intro" style="--deen-intro-accent:${palette.a};--deen-intro-soft:${palette.b}">
      <button type="button" class="deen-intro-back" onclick="closeSheet()" aria-label="Bölüm girişinden geri dön"><span aria-hidden="true">←</span> Geri</button>
      <div class="deen-intro-art" aria-hidden="true"><span class="deen-intro-halo"></span><svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">${icon}</svg><i class="deen-intro-spark one">✦</i><i class="deen-intro-spark two">✦</i></div>
      <div class="deen-intro-kicker">ÜNİTE ${unitNo} · ${esc2(U[unitNo-1])} · AŞAMA ${d.index+1}/5</div>
      <h2 class="deen-intro-title">${esc2(d.title)}</h2>
      <p class="deen-intro-desc">${esc2(DESC[unitNo-1])}</p>
      <div class="deen-intro-goal"><span>BU AŞAMADA</span><b>${esc2(p.goal)}</b></div>
      ${st.locked||!qs.length?'':`<div class="deen-intro-reward"><span aria-hidden="true">✦</span> XP KAZAN</div>`}
      ${action}
    </div>`;
    sheet(st.locked?'Bu aşama henüz kilitli':d.title,body);
  };

  window.startMacroStage=function(id,lessonNo=null){
    const d=defById(id);if(!d)return;const st=window.DEEN_FIVE_STAGE.state(id);if(st.locked)return previewMacro(id);
    ensureState();const m=macroMeta(d),no=Math.max(1,Math.min(d.lessons,Number(lessonNo)||nextLesson(d))),p=profile(d,no);
    const selected=compose(d,no,{persist:false});
    const qs=window.DEEN_APP_LOCALE?.get?.()==='ar'?window.DEEN_ARABIC_PILOT?.translateBatch?.(selected):selected;
    if(!qs)return;
    if(!qs.length){
      sheet('Doğrulanmış medya gerekiyor','<p>Bu mini ders yalnızca doğrulanmış DiyanetTV medya sistemiyle çalışır.</p><p>Medya hazır değilken soru oturumu başlamaz, enerji harcanmaz ve yapay/TTS Arapça telaffuz kullanılmaz.</p>'+list('Öğrenme yoluna dön',"closeSheet();navigate('learnScreen')",'←'));return;
    }
    if(!state.premium&&state.energy<d.energy){if(window.DEEN_V624)DEEN_V624.pendingStage=id;window.__v624EnergyIntent={title:d.title||'',cost:d.energy,at:Date.now()};showEnergy();return}
    if(!state.premium)state.energy-=d.energy;
    // Show exactly the questions that are recorded as seen. A second, separate selection can differ from the first (the ranking
    // has a random part); the player then met the recorded ones never and the shown ones again in later lessons.
    const persistedQs=compose(d,no,{persist:true});
    const committedQs=Array.isArray(persistedQs)&&persistedQs.length?(window.DEEN_APP_LOCALE?.get?.()==='ar'?(window.DEEN_ARABIC_PILOT?.translateBatch?.(persistedQs)||qs):persistedQs):qs;
    m.lastLessonNo=no;
    session={stage:{id:d.id,unit:d.unit,title:d.title,kind:d.kind,xp:d.xp,energy:d.energy,meta:d.role},questions:committedQs,index:0,correct:0,combo:0,bestCombo:0,macroStage:true,macroId:d.id,macroRole:d.role,macroDef:d,lessonNo:no,lessonTotal:d.lessons,pedagogyProfile:clone(p),pedagogyVersion:'6.3.3',unitExposureAtStart:exposure(d.unit),startedAt:Date.now(),previousStreak:state.streak,beforeMastery:(()=>{try{const a=defs(d.unit);return Math.round(a.reduce((sum,x)=>{const mm=macroMeta(x),v=Object.values(mm.lessonScores).map(Number).filter(Number.isFinite);return sum+(v.length?v.reduce((a,b)=>a+b,0)/v.length:0)},0)/a.length)}catch(e){return 0}})(),wasCompleted:st.done,v5responses:[]};
    $('lesson').classList.add('active');$('quizView').style.display='flex';resetResultView(false);setLessonStatus(false);saveState();updateUI();renderQuestion();
  };

  function objective(){
    if(!session?.macroStage||session.pedagogyVersion!=='6.3.3')return;const p=session.pedagogyProfile,x=exposure(session.macroDef.unit);let el=$('v631Objective');if(!el)return;
    const meta=el.querySelector('.v632-objective-meta')||document.createElement('div');meta.className='v632-objective-meta';meta.innerHTML=`<span>İlk geçiş ${x.used}/${x.target}</span><span>${x.reserved} soru saklı</span>`;if(!meta.parentNode)el.append(meta);
  }
  document.addEventListener('deen:question-rendered',()=>{try{objective()}catch(e){console.warn('V6.3.3 objective',e)}});
  document.addEventListener('deen:ui-updating',()=>{try{ensureState()}catch(e){}});
  document.addEventListener('deen:ui-updated',()=>{try{objective()}catch(e){}});
  document.addEventListener('deen:lesson-result',e=>{
    const d=e?.detail?.session?.macroDef;
    try{
      if(d&&window.DEEN_FIVE_STAGE.done(d.id)){
        const um=unitMeta(d.unit);
        if(defs(d.unit).every(x=>window.DEEN_FIVE_STAGE.done(x.id))&&!um.firstPassCompletedAt)um.firstPassCompletedAt=Date.now();
        saveState();
      }
    }catch(e){}
  });

  function leakageCheck(d,qs,knownSeen=[]){const max=stageMax(d),known=new Set(knownSeen);return qs.filter(q=>q.stage_id.slice(0,3)!==d.unit||(d.kind!=='challenge'&&stageNo(q.stage_id)>max&&!known.has(q.id))).map(q=>q.id)}
  window.DEEN_PEDAGOGY={
    version:'6.3.3',target:UNIT_FIRST_PASS_TARGET,
    profile:(id,no)=>{const d=defById(id);return d?clone(profile(d,no)):null},
    roadmap:id=>{const d=defById(id);return d?clone(roadmap(d)):[]},
    choose:(id,no,seen=[])=>{const d=defById(id);if(!d)return[];const um=unitMeta(d.unit),before=[...um.firstPassSeenIds];if(Array.isArray(seen)&&seen.length)um.firstPassSeenIds=[...new Set(seen)];const out=compose(d,no,{persist:false,ignoreAssignment:true});um.firstPassSeenIds=before;return out},
    exposure:u=>clone(exposure(u)),
    uniqueCap:id=>{const d=defById(id);return d?uniqueCap(d):0},
    lessonNewQuota:(id,no)=>{const d=defById(id);return d?lessonNewQuota(d,no):0},
    pool:id=>{const d=defById(id);return d?safeStageQuestions(d).map(q=>q.id):[]},
    unitPool:u=>safeUnitQuestions(u).map(q=>q.id),
    ensure:()=>ensureState(),
    rebuild:()=>rebuildExposureFromAssignments(),
    leakageCheck:(id,ids,seen=[])=>{const d=defById(id);const qs=(ids||[]).map(x=>QMAP?.get?.(x)||QUESTIONS.find(q=>q.id===x)).filter(Boolean);return d?leakageCheck(d,qs,seen):[]}
  };
  window.DEEN_V632={version:'6.3.3',firstPassTarget:UNIT_FIRST_PASS_TARGET,genericUniqueCaps:[...GENERIC_UNIQUE_CAPS],u03UniqueCaps:[...U03_UNIQUE_CAPS],exposure:u=>clone(exposure(u))};
  saveState();setTimeout(()=>{try{window.DEEN_PEDAGOGY.ensure();window.DEEN_PEDAGOGY.rebuild();updateUI()}catch(e){console.warn('V6.3.3 init',e)}},60);
})();

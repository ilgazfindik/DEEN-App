
(() => {
  if(window.__deenV631PedagogyApplied) return;
  window.__deenV631PedagogyApplied=true;
  window.DEEN_PEDAGOGY_VERSION='6.3.1';

  const PHASES={
    learn:[
      {key:'recognize',title:'Tanı',goal:'Temel kavramı güvenli biçimde tanı.',types:['multiple_choice','true_false','card_grid'],cog:['recognition'],dif:['easy'],target:5,accent:'#65e0ca'},
      {key:'distinguish',title:'Ayırt Et',goal:'Benzer kavramlar arasındaki farkı seç.',types:['matching','missing_item','fill_blank','multiple_choice','true_false'],cog:['recognition','recall'],dif:['easy','medium'],target:5,accent:'#76dfcd'},
      {key:'retrieve',title:'İlk Hatırlama',goal:'İpucu azaldığında temel bilgiyi geri çağır.',types:['fill_blank','progressive_recall','missing_item','multiple_choice'],cog:['recall','recognition'],dif:['easy','medium'],target:5,accent:'#d8c77e'}
    ],
    understand:[
      {key:'connect',title:'Bağ Kur',goal:'Kavramları doğru anlam ve örneklerle bağla.',types:['matching','multiple_choice','missing_item','true_false'],cog:['recognition','recall'],dif:['easy','medium'],target:5,accent:'#8aabff'},
      {key:'compare',title:'Karşılaştır',goal:'Yakın kavramları birbirinden ayır.',types:['matching','fill_blank','missing_item','true_false','multiple_choice'],cog:['recognition','recall'],dif:['easy','medium'],target:5,accent:'#9c91f2'},
      {key:'explain',title:'Nedenini Anla',goal:'Sadece cevabı değil, arkasındaki ilkeyi de kavra.',types:['fill_blank','error_spotting','scenario','multiple_choice'],cog:['recall','application'],dif:['medium','easy'],target:5,accent:'#c59ee6'},
      {key:'concept_check',title:'Kavram Kontrolü',goal:'Farklı soru biçimleriyle anlayışını doğrula.',types:['multiple_choice','matching','fill_blank','error_spotting','scenario','true_false'],cog:['recall','application','recognition'],dif:['medium','hard'],target:5,accent:'#e1c47c'}
    ],
    apply:[
      {key:'guided_apply',title:'Duruma Uyarla',goal:'Öğrendiğin ilkeyi basit bir duruma uygula.',types:['scenario','multiple_choice','true_false'],cog:['application','recognition'],dif:['easy','medium'],target:5,accent:'#63d7ba'},
      {key:'decision',title:'Doğru Kararı Ver',goal:'Günlük bir durumda en doğru yaklaşımı seç.',types:['scenario','multiple_choice','error_spotting'],cog:['application'],dif:['medium','easy'],target:5,accent:'#55cfae'},
      {key:'error',title:'Hatayı Yakala',goal:'Yanlış genellemeyi veya hatalı uygulamayı fark et.',types:['error_spotting','scenario','true_false','multiple_choice'],cog:['application','recall'],dif:['medium','hard'],target:5,accent:'#e0b96f'},
      {key:'mixed_apply',title:'Karma Uygulama',goal:'Farklı durumlarda bilgiyi bağımsız kullan.',types:['scenario','error_spotting','multiple_choice','fill_blank','matching'],cog:['application','recall'],dif:['medium','hard'],target:5,accent:'#e2c47d'}
    ],
    recall3:[
      {key:'active_recall',title:'Aktif Hatırlama',goal:'Cevabı görmeden bilgiyi zihninden geri çağır.',types:['progressive_recall','fill_blank','missing_item','true_false'],cog:['recall'],dif:['medium','easy'],target:6,accent:'#6bcfda'},
      {key:'weak_spots',title:'Zayıf Noktalar',goal:'Yanlış yaptığın ve karıştırdığın kavramları güçlendir.',types:['error_spotting','scenario','multiple_choice','fill_blank','matching'],cog:['recall','application'],dif:['medium','hard'],target:6,accent:'#d8ad71',adaptive:true},
      {key:'mastery_rehearsal',title:'Ustalık Provası',goal:'Challenge öncesi karma ve daha zor bir prova yap.',types:['scenario','error_spotting','progressive_recall','multiple_choice','matching','fill_blank'],cog:['recall','application'],dif:['medium','hard'],target:6,accent:'#e5cf87',adaptive:true}
    ],
    recall4:[
      {key:'active_recall',title:'Aktif Hatırlama',goal:'Temel yapıyı ipucusuz geri çağır.',types:['progressive_recall','fill_blank','next_word','missing_item'],cog:['recall'],dif:['easy','medium'],target:5,accent:'#6bcfda'},
      {key:'structure',title:'Sırayı Kur',goal:'Öğrendiklerini doğru sıra ve yapı içinde hatırla.',types:['build_sequence','next_word','matching','fill_blank'],cog:['recall','application'],dif:['easy','medium'],target:5,accent:'#75cbd2'},
      {key:'weak_spots',title:'Zayıf Noktalar',goal:'Karıştırdığın yerleri hedefli tekrar ile güçlendir.',types:['error_spotting','scenario','multiple_choice','progressive_recall'],cog:['recall','application'],dif:['medium','hard'],target:5,accent:'#d8ad71',adaptive:true},
      {key:'mastery_rehearsal',title:'Ustalık Provası',goal:'Challenge öncesi tüm yapıyı karma biçimde kullan.',types:['scenario','error_spotting','build_sequence','progressive_recall','multiple_choice','matching'],cog:['application','recall'],dif:['medium','hard'],target:6,accent:'#e5cf87',adaptive:true}
    ],
    listen:[
      {key:'listen_recognize',title:'Sesi Tanı',goal:'Resmî kaydı dinleyerek doğru ifadeyi tanı.',types:['listening_select','multiple_choice','true_false'],cog:['recognition'],dif:['easy','medium'],target:4,accent:'#66d5e6',audio:true},
      {key:'listen_meaning',title:'Anlamı Seç',goal:'Dinlediğin ifadenin anlamını doğru seçenekle eşleştir.',types:['listening_meaning','listening_select','multiple_choice'],cog:['recognition','recall'],dif:['easy','medium'],target:4,accent:'#70cadf',audio:true},
      {key:'listen_retrieve',title:'Dinle ve Hatırla',goal:'Dinledikten sonra ifadeyi ve anlamını geri çağır.',types:['listening_meaning','listening_select','fill_blank','multiple_choice'],cog:['recall','application'],dif:['medium','hard'],target:4,accent:'#dfc979',audio:true}
    ],
    mastery:[
      {key:'mastery',title:'Ünite Challenge',goal:'Ünitenin temel kavramlarını farklı soru biçimleriyle ustalık seviyesinde kullan.',types:['scenario','error_spotting','progressive_recall','multiple_choice','matching','fill_blank','true_false','build_sequence'],cog:['application','recall','recognition'],dif:['hard','medium','easy'],target:10,accent:'#e8cf78',adaptive:true,challenge:true}
    ]
  };

  function clone(x){try{return JSON.parse(JSON.stringify(x))}catch(e){return x}}
  function defById(id){return window.DEEN_FIVE_STAGE?.all?.().find(d=>d.id===id)||null}
  function mutableMeta(d){
    state.macroStageMeta=state.macroStageMeta&&typeof state.macroStageMeta==='object'?state.macroStageMeta:{};
    const raw=state.macroStageMeta[d.id]||{};
    raw.completedLessons=Math.max(0,Math.min(d.lessons,Number(raw.completedLessons)||0));
    raw.lessonScores=raw.lessonScores&&typeof raw.lessonScores==='object'?raw.lessonScores:{};
    raw.seenIds=Array.isArray(raw.seenIds)?raw.seenIds:[];
    raw.lessonQuestionIds=raw.lessonQuestionIds&&typeof raw.lessonQuestionIds==='object'?raw.lessonQuestionIds:{};
    raw.lessonConcepts=raw.lessonConcepts&&typeof raw.lessonConcepts==='object'?raw.lessonConcepts:{};
    raw.totalLessons=d.lessons;
    state.macroStageMeta[d.id]=raw;
    return raw;
  }
  function pool(d){
    const seen=new Set();
    return d.legacyIds.flatMap(id=>poolFor(id)).filter(q=>{
      if(!q||seen.has(q.id))return false;
      seen.add(q.id);
      return !(typeof audioBlocked==='function'&&audioBlocked(q))&&!deenRetired(q);
    });
  }
  function phaseList(d){
    if(d.kind==='challenge'||d.role==='USTALAŞ') return PHASES.mastery;
    if(d.kind==='audio'||d.role==='DİNLE') return PHASES.listen;
    if(d.role==='ÖĞREN') return PHASES.learn;
    if(d.role==='ANLA') return PHASES.understand;
    if(d.role==='UYGULA') return PHASES.apply;
    if(d.role==='HATIRLA') return d.lessons>=4?PHASES.recall4:PHASES.recall3;
    return PHASES.learn;
  }
  function profile(d,lessonNo){
    const arr=phaseList(d);
    return arr[Math.max(0,Math.min(arr.length-1,(Number(lessonNo)||1)-1))]||arr[0];
  }
  function dueReview(q){
    const r=state.reviewSchedule?.[q.id];
    return !!(r&&Number(r.nextReview||0)<=Date.now());
  }
  function weakness(q){
    let w=0;
    if(state.mistakes?.includes(q.id))w+=3;
    const r=state.reviewSchedule?.[q.id];
    if(r){
      w+=Math.min(2,Number(r.wrongCount||0)*.6);
      if(dueReview(q))w+=1.4;
      const recent=Array.isArray(r.recent)?r.recent:[];
      if(recent.length&&recent.slice(-3).some(x=>!x))w+=1;
    }
    return w;
  }
  function score(q,p,seen,conceptUsed){
    let s=Math.random()*.18;
    const ti=p.types.indexOf(q.activity_type);
    if(ti>=0)s+=5-(ti*.28);
    if(p.cog.includes(q.cognitive_level))s+=2.1;
    const di=p.dif.indexOf(q.difficulty);
    if(di>=0)s+=1.55-(di*.18);
    if(!seen.has(q.id))s+=2.25; else s-=1.7;
    if(q.concept_id&&!conceptUsed.has(q.concept_id))s+=1.35;
    if(p.adaptive)s+=weakness(q)*1.25;
    else if(weakness(q)>0)s+=.55;
    return s;
  }
  function difficultyRank(q){
    const d={easy:0,medium:1,hard:2}[q.difficulty]??1;
    const c={recognition:0,recall:1,application:2}[q.cognitive_level]??1;
    return d*2+c;
  }
  function orderQuestions(items,p){
    const copy=[...items];
    if(p.key==='error') return copy.sort((a,b)=>{
      const ax=a.activity_type==='error_spotting'?0:a.activity_type==='scenario'?1:2;
      const bx=b.activity_type==='error_spotting'?0:b.activity_type==='scenario'?1:2;
      return ax-bx||difficultyRank(a)-difficultyRank(b);
    });
    if(p.challenge||p.key==='mastery_rehearsal'||p.key==='mixed_apply'){
      // Accessible opening, harder ending.
      return copy.sort((a,b)=>difficultyRank(a)-difficultyRank(b));
    }
    if(p.key==='active_recall'||p.key==='retrieve'||p.key==='listen_retrieve'){
      return copy.sort((a,b)=>{
        const ar=a.cognitive_level==='recall'?0:1,br=b.cognitive_level==='recall'?0:1;
        return ar-br||difficultyRank(a)-difficultyRank(b);
      });
    }
    return copy.sort((a,b)=>difficultyRank(a)-difficultyRank(b));
  }
  function choosePedagogical(d,lessonNo,overrideSeen=null){
    const p=profile(d,lessonNo),m=mutableMeta(d),all=pool(d);
    if(!all.length)return[];
    const target=Math.min(p.target||5,all.length);
    const seen=new Set(overrideSeen||m.seenIds||[]);
    const chosen=[],used=new Set(),conceptUsed=new Set();

    // Consume unseen material first. Repetition is a deliberate fallback only.
    const unseen=all.filter(q=>!seen.has(q.id));
    const seenPool=all.filter(q=>seen.has(q.id));
    const rankList=list=>[...list].sort((a,b)=>score(b,p,seen,conceptUsed)-score(a,p,seen,conceptUsed));
    const unseenRanked=rankList(unseen);
    const seenRanked=rankList(seenPool);
    const unseenPreferred=unseenRanked.filter(q=>p.types.includes(q.activity_type)||p.cog.includes(q.cognitive_level));
    const allPreferred=[...unseenPreferred,...seenRanked.filter(q=>p.types.includes(q.activity_type)||p.cog.includes(q.cognitive_level))];

    function add(q){
      if(!q||used.has(q.id)||chosen.length>=target)return false;
      chosen.push(q);used.add(q.id);if(q.concept_id)conceptUsed.add(q.concept_id);return true;
    }

    const diversityGoal=Math.min(target,p.challenge?4:Math.min(3,new Set(allPreferred.map(q=>q.activity_type)).size));
    for(const type of p.types){
      if(chosen.length>=target||new Set(chosen.map(q=>q.activity_type)).size>=diversityGoal)break;
      add(unseenPreferred.find(x=>x.activity_type===type&&!used.has(x.id)));
    }

    const conceptGoal=Math.min(target,p.challenge?5:3,new Set(all.map(q=>q.concept_id).filter(Boolean)).size);
    for(const q of unseenPreferred){
      if(chosen.length>=target||conceptUsed.size>=conceptGoal)break;
      if(!used.has(q.id)&&q.concept_id&&!conceptUsed.has(q.concept_id))add(q);
    }

    for(const q of unseenPreferred){if(chosen.length>=target)break;add(q)}
    for(const q of unseenRanked){if(chosen.length>=target)break;add(q)}

    if(chosen.length<target){
      const repeatRanked=[...seenRanked].sort((a,b)=>{
        if(p.adaptive){const dw=weakness(b)-weakness(a);if(dw)return dw}
        return score(b,p,seen,conceptUsed)-score(a,p,seen,conceptUsed);
      });
      for(const q of repeatRanked){if(chosen.length>=target)break;add(q)}
    }

    return orderQuestions(chosen,p).slice(0,target);
  }
  function nextLessonNo(d){
    const m=mutableMeta(d);
    return Math.max(1,Math.min(d.lessons,m.completedLessons+1));
  }
  function lessonRoadmap(d){
    const m=mutableMeta(d),arr=phaseList(d);
    return arr.slice(0,d.lessons).map((p,i)=>({
      no:i+1,title:p.title,goal:p.goal,
      done:i<m.completedLessons,
      current:i===Math.min(d.lessons-1,m.completedLessons),
      target:p.target
    }));
  }
  function roadmapHtml(d){
    return `<div class="v631-preview-plan">${lessonRoadmap(d).map(x=>`<div class="v631-preview-step ${x.done?'done':x.current?'current':''}"><span class="n">${x.done?'✓':x.no}</span><div><b>${esc(x.title)}</b><small>${esc(x.goal)}</small></div><span class="tag">${x.target} SORU</span></div>`).join('')}</div>`;
  }
  function decorateCards(){
    document.querySelectorAll('.v630-stage-card[data-stage-card]').forEach(card=>{
      const d=defById(card.dataset.stageCard);if(!d)return;
      const m=mutableMeta(d),no=nextLessonNo(d),p=profile(d,no);
      const small=card.querySelector('small');
      const prog=card.querySelector('.v630-progress b');
      if(state.completed.includes(d.legacyIds.at(-1))&&m.completedLessons>=d.lessons){
        if(small)small.textContent=`${d.lessons}/${d.lessons} mini ders · öğrenme zinciri tamamlandı`;
        if(prog)prog.textContent='Aşama tamamlandı';
      }else{
        if(small){small.classList.add('v631-next-label');small.textContent=`Sıradaki: ${p.title} · ${p.goal}`}
        if(prog)prog.textContent=d.kind==='challenge'?'Ünite Challenge':`Ders ${no}/${d.lessons} · ${p.title}`;
      }
    });
  }

  // Replace macro preview with an explicit pedagogical roadmap.
  window.previewMacro=function(id){
    const d=defById(id);if(!d)return;
    const st=window.DEEN_FIVE_STAGE.state(id),m=mutableMeta(d),no=nextLessonNo(d),p=profile(d,no);
    const qs=choosePedagogical(d,no);
    const prev=d.index>0?window.DEEN_FIVE_STAGE.defs(d.unit)[d.index-1]:null;
    const reason=prev?`Önce “${prev.title}” aşamasını tamamla.`:'Önce bir önceki ünitenin son aşamasını tamamla.';
    const body=`<div class="lp-preview-emblem">${st.locked?'⌑':d.kind==='challenge'?'✦':st.done?'✓':'✧'}</div>
      <div class="v5-kicker">ÜNİTE ${Number(d.unit.slice(1))} · AŞAMA ${d.index+1}/5 · ${d.role}</div>
      <p>${esc(DESC[Number(d.unit.slice(1))-1])}</p>
      ${roadmapHtml(d)}
      <div class="v630-preview-list">
        <div><span>Sıradaki mini ders</span><b>${esc(p.title)}</b></div>
        <div><span>Hedef</span><b>${qs.length||p.target} soru</b></div>
        <div><span>Aşama ilerlemesi</span><b>${m.completedLessons}/${d.lessons}</b></div>
      </div>
      ${st.locked?`<p><b>Neden kilitli?</b><br>${esc(reason)}</p>`:
        !qs.length?`<p><b>Bu aşama için doğrulanmış medya gerekiyor.</b><br>Bağlantı gelene kadar enerji harcanmaz.</p>`:
        primary(st.done?'PEKİŞTİRMEYE BAŞLA':m.completedLessons?'KALDIĞIN YERDEN DEVAM':'AŞAMAYA BAŞLA',`closeSheet();startMacroStage('${d.id}')`)}
      <p class="v5-muted">Her mini ders bir öncekinin üzerine kurulur; soru seçimi sadece rastgele değildir.</p>`;
    sheet(st.locked?'Bu aşama henüz kilitli':d.title,body);
  };

  // Start macro stages using the new pedagogical composer.
  window.startMacroStage=function(id,lessonNo=null){
    const d=defById(id);if(!d)return;
    const st=window.DEEN_FIVE_STAGE.state(id);
    if(st.locked)return previewMacro(id);
    const m=mutableMeta(d),no=Math.max(1,Math.min(d.lessons,Number(lessonNo)||nextLessonNo(d)));
    const p=profile(d,no),qs=choosePedagogical(d,no);
    if(!qs.length){
      sheet('İnternet bağlantısı gerekiyor',
        '<p>Bu aşama doğrulanmış medya kaynağını kullanır.</p><p>Bağlantı geldiğinde tekrar deneyebilirsin. Yapay/TTS dinî telaffuz kullanılmaz ve enerji harcanmaz.</p>'+
        list('Öğrenme yoluna dön',"closeSheet();navigate('learnScreen')",'←'));
      return;
    }
    if(!state.premium&&state.energy<d.energy){
      if(window.DEEN_V624)DEEN_V624.pendingStage=id;
      showEnergy();return;
    }
    if(!state.premium)state.energy-=d.energy;
    qs.forEach(q=>{if(!m.seenIds.includes(q.id))m.seenIds.push(q.id)});
    m.lastLessonNo=no;
    m.lessonQuestionIds[String(no)]=qs.map(q=>q.id);
    m.lessonConcepts[String(no)]=[...new Set(qs.map(q=>q.concept_id).filter(Boolean))];
    session={
      stage:{id:d.id,unit:d.unit,title:d.title,kind:d.kind,xp:d.xp,energy:d.energy,meta:d.role},
      questions:qs,index:0,correct:0,combo:0,bestCombo:0,
      macroStage:true,macroId:d.id,macroRole:d.role,macroDef:d,
      lessonNo:no,lessonTotal:d.lessons,
      pedagogyProfile:clone(p),
      startedAt:Date.now(),previousStreak:state.streak,
      beforeMastery:(()=>{try{
        const defs=DEEN_FIVE_STAGE.defs(d.unit);
        return Math.round(defs.reduce((s,x)=>{
          const mm=mutableMeta(x),vals=Object.values(mm.lessonScores).map(Number).filter(Number.isFinite);
          return s+(vals.length?vals.reduce((a,b)=>a+b,0)/vals.length:0);
        },0)/defs.length)
      }catch(e){return 0}})(),
      wasCompleted:st.done,v5responses:[]
    };
    $('lesson').classList.add('active');$('quizView').style.display='flex';
    resetResultView(false);setLessonStatus(false);saveState();updateUI();renderQuestion();
  };

  function objectiveBar(){$('v631Objective')?.remove(); if($('qStage')) $('qStage').textContent=session?.stage?.title||'DEEN'}

  document.addEventListener('deen:question-rendered',()=>{try{objectiveBar()}catch(e){console.warn('V6.3.1 objective',e)}});
  document.addEventListener('deen:lesson-finishing',()=>{$('v631Objective')?.remove()});
  document.addEventListener('deen:path-rendered',()=>{try{decorateCards()}catch(e){console.warn('V6.3.1 path cards',e)}});
  document.addEventListener('deen:ui-updated',()=>{try{decorateCards();if(session?.macroStage)objectiveBar()}catch(e){console.warn('V6.3.1 updateUI',e)}});

  window.DEEN_PEDAGOGY={
    version:'6.3.1',
    profile:(id,lessonNo)=>{const d=defById(id);return d?clone(profile(d,lessonNo)):null},
    roadmap:id=>{const d=defById(id);return d?clone(lessonRoadmap(d)):[]},
    choose:(id,lessonNo,seen=[])=>{const d=defById(id);return d?choosePedagogical(d,lessonNo,seen):[]},
    pool:id=>{const d=defById(id);return d?pool(d).map(q=>q.id):[]},
    decorate:()=>decorateCards()
  };

  setTimeout(()=>{try{decorateCards()}catch(e){}},80);
})();

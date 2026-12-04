
(() => {
 if(window.__deenV630Applied)return;window.__deenV630Applied=true;window.DEEN_FIVE_STAGE_VERSION='6.3.0';
 const ROLE=['ÖĞREN','ANLA','UYGULA','HATIRLA','USTALAŞ'];
 const GENERIC=[
  {n:1,legacy:['S01'],lessons:3,target:5,kind:'lesson',icon:'book'},
  {n:2,legacy:['S02','S03'],lessons:4,target:5,kind:'special',icon:'puzzle'},
  {n:3,legacy:['S04'],lessons:4,target:4,kind:'scenario',icon:'leaf'},
  {n:4,legacy:['S05','S06'],lessons:3,target:6,kind:'review',icon:'review'},
  {n:5,legacy:['S07'],lessons:1,target:10,kind:'challenge',icon:'trophy'}
 ];
 const U03=[
  {n:1,legacy:['S01'],lessons:3,target:5,kind:'lesson',icon:'book'},
  {n:2,legacy:['S02'],lessons:4,target:5,kind:'lesson',icon:'spark'},
  {n:3,legacy:['S03'],lessons:4,target:5,kind:'audio',icon:'audio'},
  {n:4,legacy:['S04','S05','S06'],lessons:3,target:6,kind:'review',icon:'review'},
  {n:5,legacy:['S07'],lessons:1,target:10,kind:'challenge',icon:'trophy'}
 ];
 const RECIPES=[
  {types:['multiple_choice','true_false','card_grid','missing_item'],cog:['recognition','recall'],dif:['easy','medium']},
  {types:['multiple_choice','matching','fill_blank','missing_item'],cog:['recognition','recall'],dif:['easy','medium']},
  {types:['fill_blank','progressive_recall','matching','sequence','multiple_choice'],cog:['recall','application'],dif:['medium','hard']},
  {types:['scenario','error_spotting','multiple_choice','fill_blank','true_false'],cog:['application','recall'],dif:['medium','hard']},
  {types:['scenario','error_spotting','progressive_recall','multiple_choice','matching'],cog:['application','recall'],dif:['medium','hard']}
 ];
 function clone(x){try{return JSON.parse(JSON.stringify(x))}catch(e){return x}}
 function unitN(u){return Number(String(u).slice(1))}
 function legacyId(u,suffix){return u+'-'+suffix}
 function baseStage(u,suffix){return STAGES.find(s=>s.id===legacyId(u,suffix))}
 function defs(u){
  const plan=(u==='U03'?U03:GENERIC);
  return plan.map((p,i)=>{
   const ids=p.legacy.map(x=>legacyId(u,x)), first=baseStage(u,p.legacy[0]), last=baseStage(u,p.legacy.at(-1));
   let title=first?.title||('Aşama '+(i+1));
   if(i===3)title='Pekiştir ve Hatırla';
   if(i===4)title=last?.title||'Ünite Ustalığı';
   if(u==='U03'&&i===2)title='Dinle ve Tanı';
   return {...p,id:u+'-M0'+(i+1),unit:u,index:i,legacyIds:ids,title,role:(u==='U03'&&i===2)?'DİNLE':ROLE[i],xp:p.kind==='challenge'?100:45+(i*8),energy:p.kind==='challenge'?5:3};
  });
 }
 function allDefs(){return U.flatMap((_,i)=>defs(uid(i+1)))}
 function ensure(){state.macroStageMeta=state.macroStageMeta&&typeof state.macroStageMeta==='object'?state.macroStageMeta:{};state.macroStageVersion='6.3.0'}
 function meta(d){
  ensure();const raw=state.macroStageMeta[d.id]||{};const m=Object.assign({completedLessons:0,lessonScores:{},seenIds:[],lastLessonNo:1,totalLessons:d.lessons,lastPct:0},raw);
  m.totalLessons=d.lessons;m.completedLessons=Math.max(0,Math.min(d.lessons,Number(m.completedLessons)||0));m.lessonScores=m.lessonScores&&typeof m.lessonScores==='object'?m.lessonScores:{};m.seenIds=Array.isArray(m.seenIds)?m.seenIds:[];m.lastLessonNo=Math.max(1,Math.min(d.lessons,Number(m.lastLessonNo)||1));
  state.macroStageMeta[d.id]=m;return m;
 }
 function macroScore(d){const v=Object.values(meta(d).lessonScores).map(Number).filter(Number.isFinite);return v.length?Math.round(v.reduce((a,b)=>a+b,0)/v.length):0}
 function done(d){return meta(d).completedLessons>=d.lessons&&d.legacyIds.every(id=>state.completed.includes(id))}
 function unitOpen(u){const n=unitN(u);return n===1||(n===6?!!state.sectionFinal?.completed:n===11?!!state.section2Final?.completed:n===16?!!state.section3Final?.completed:state.completed.includes(uid(n-1)+'-S07'))}
 function stateOf(d){const prev=d.index===0||done(defs(d.unit)[d.index-1]),isDone=done(d),open=unitOpen(d.unit);return{done:isDone,locked:!previewMode&&(!open||!prev),current:!isDone&&open&&prev,mastered:isDone&&macroScore(d)>=95}}
 function syncFromLegacy(){
  ensure();for(const d of allDefs()){
   const m=meta(d),ratios=d.legacyIds.map(id=>{if(state.completed.includes(id))return 1;const x=state.stageLessonMeta?.[id];return x?.totalLessons?Math.max(0,Math.min(1,(Number(x.completedLessons)||0)/(Number(x.totalLessons)||1))):0});
   const all=ratios.every(x=>x>=1),avg=ratios.reduce((a,b)=>a+b,0)/ratios.length;
   if(all)m.completedLessons=d.lessons;else if(!m.completedLessons&&avg>0)m.completedLessons=Math.min(d.lessons-1,Math.floor(avg*d.lessons));
   if(all&&!Object.keys(m.lessonScores).length){const vals=d.legacyIds.map(id=>Number(state.stageScores?.[id])||0).filter(x=>x>0);const score=vals.length?Math.round(vals.reduce((a,b)=>a+b,0)/vals.length):80;for(let i=1;i<=d.lessons;i++)m.lessonScores[i]=score}
  }
 }
 syncFromLegacy();
 function currentMacro(u=null){const list=u?defs(u):allDefs();return list.find(d=>stateOf(d).current)||null}
 function macroForLegacy(id){return allDefs().find(d=>d.legacyIds.includes(id))||null}
 function macroMastery(u){const a=defs(u);return Math.round(a.reduce((sum,d)=>sum+macroScore(d),0)/a.length)}
 function doneCount(u){return defs(u).filter(done).length}
 function pool(d){return d.legacyIds.flatMap(id=>poolFor(id)).filter((q,i,a)=>a.findIndex(x=>x.id===q.id)===i).filter(q=>!audioBlocked(q)&&!deenRetired(q))}
 function qScore(q,r,seen){let s=Math.random()*.35;if(r.types.includes(q.activity_type))s+=4;if(r.cog.includes(q.cognitive_level))s+=1.5;if(r.dif.includes(q.difficulty))s+=1.1;if(!seen.has(q.id))s+=2;else s-=1.2;if(state.mistakes?.includes(q.id))s+=1.3;return s}
 function choose(d,lessonNo){
  let p=pool(d);if(!p.length)return[];const m=meta(d),seen=new Set(m.seenIds),r=RECIPES[Math.min(RECIPES.length-1,Math.max(0,lessonNo-1))];p.sort((a,b)=>qScore(b,r,seen)-qScore(a,r,seen));
  const target=d.target,chosen=[],used=new Set(),types=new Set();
  for(const q of p){if(chosen.length>=target)break;if(used.has(q.id))continue;if(!types.has(q.activity_type)||chosen.length>=Math.min(3,target)){chosen.push(q);used.add(q.id);types.add(q.activity_type)}}
  for(const q of p){if(chosen.length>=target)break;if(!used.has(q.id)){chosen.push(q);used.add(q.id)}}
  return shuffle(chosen).slice(0,target);
 }
 function completeLegacy(d,score){for(const id of d.legacyIds){if(!state.completed.includes(id))state.completed.push(id);state.stageScores[id]=Math.max(Number(state.stageScores[id])||0,score)}}
 function nextMacro(d){const a=defs(d.unit);return a[d.index+1]||null}
 function dots(d){const m=meta(d);let x='';for(let i=1;i<=d.lessons;i++)x+=`<i class="${i<=m.completedLessons?'done':(i===Math.min(d.lessons,m.completedLessons+1)&&!done(d)?'current':'')}"></i>`;return x}
 function macroPath(u,index){
  const a=defs(u),ys=[26,151,276,401,532],nodeX=[31,51,31,51,41];let h=`<div class="lp-path restored-path deen-old-path v630-macro-path" aria-label="${esc(U[index])} · 5 aşamalı öğrenme yolu"><svg class="lp-connectors" viewBox="0 0 100 650" preserveAspectRatio="none" aria-hidden="true">`;
  a.slice(0,-1).forEach((d,n)=>{const active=done(d),gold=active&&macroScore(d)>=95,y1=56+n*125,y2=56+(n+1)*125,x1=nodeX[n]+9,x2=nodeX[n+1]+9,mid=(y1+y2)/2;h+=`<path id="link-${d.id}" pathLength="100" class="lp-link ${active?'filled':''} ${gold?'gold':''}" d="M ${x1} ${y1} C ${x1+(n%2? -10:10)} ${mid-18},${x2+(n%2?10:-10)} ${mid+18},${x2} ${y2}"/><circle class="deen-path-dot" cx="${n%2?48:52}" cy="${ys[n]+91}" r="1.25"/>`});h+='</svg>';
  a.forEach((d,n)=>{const st=stateOf(d),m=meta(d),right=n%2===0,status=st.locked?'locked':st.mastered?'mastered':st.done?'completed':st.current?'current':'available';let typeClass=d.kind==='challenge'?'challenge':d.kind==='review'?'review':d.kind==='audio'?'audio':d.kind==='special'?'matching':d.kind==='scenario'?'application':'';const perfect=macroScore(d)>=100,sub=st.locked?'Önceki aşamayı tamamla':d.kind==='challenge'?'Ustalık challenge · 10 soru':`${m.completedLessons}/${d.lessons} mini ders tamamlandı`;h+=`<div class="lp-stop ${status} ${typeClass}" style="--node-x:${nodeX[n]}%;top:${ys[n]}px" id="stop-${d.id}">${st.current?'<span class="deen-current-pill">SIRADAKİ AŞAMA</span>':''}<button id="slot-${d.id}" data-stage="${d.id}" class="lp-node deen-old-node v630-macro-node ${status} ${typeClass} ${st.current?'v625-current-node':''}" style="--node-x:${nodeX[n]}%;left:${nodeX[n]}%" onclick="previewMacro('${d.id}')" aria-label="${esc(d.title)} · ${d.role} · Aşama ${n+1}/5" ${st.current?'aria-current="step"':''}><svg class="lp-ring" viewBox="0 0 80 80" aria-hidden="true"><circle cx="40" cy="40" r="37" pathLength="100"/></svg>${st.locked?'':((SVG[d.icon]||SVG.book).replace('<svg','<svg class="deen-stage-icon"'))}${perfect?'<span class="lp-perfect" aria-hidden="true">✦</span>':''}<span class="v630-num">${n+1}</span></button><button class="deen-stage-card v630-stage-card ${right?'right':'left'} ${status} ${d.kind==='challenge'?'challenge-card':''} ${st.current?'v625-current-card':''}" data-stage-card="${d.id}" onclick="previewMacro('${d.id}')" aria-label="${esc(d.title)} — ${esc(sub)}"><span class="v630-macro-role">${d.role}</span><strong>${esc(d.title)}</strong><small>${esc(sub)}</small><div class="v630-progress"><b>${done(d)?'Aşama tamamlandı':d.kind==='challenge'?'Challenge':`Ders ${Math.min(d.lessons,m.completedLessons+1)}/${d.lessons}`}</b><span class="v630-dots">${dots(d)}</span></div><span class="chev" aria-hidden="true">›</span></button></div>`});return h+'</div>';
 }
 function renderFiveStagePaths(){
  const root=$('v5Paths');if(!root)return;let h='';U.forEach((name,i)=>{const u=uid(i+1),doneN=doneCount(u),m=macroMastery(u),world=i<15?(i<5?1:i<10?2:3):(window.DEEN_UNITS_PLUS?.world?.(i)||4),st=DEEN512_UNIT_STYLES[i]||DEEN512_UNIT_STYLES[i%15];if(i===5)h+=`<div class="restore-section-divider">KISIM 2 · İMAN</div>`;if(i===10)h+=`<div class="restore-section-divider">KISIM 3 · İBADET</div><div class="section3-scope-note"><b>Fıkıh kapsamı · Ortak temel</b>Bu sürüm mezheplerin ortak çekirdeğini öğretir. <span>Geçerli mezhep farklılıkları yanlış cevap olarak puanlanmaz; bütün yeni içerikler uzman incelemesi bekler.</span></div>`;if(i>=15)h+=(window.DEEN_UNITS_PLUS?.divider?.(i)||'');else if(i>0&&i!==5&&i!==10)h+=`<div class="restore-section-divider">${i===4||i===9||i===14?'SON ÜNİTE':'SONRAKİ ÜNİTE'}</div>`;h+=`<section class="restored-unit world-${world}" id="v5Unit${i+1}" style="--unit-accent:${st.a};--unit-accent2:${st.b};--unit-progress:${Math.round(doneN/5*100)}%"><div class="hero" id="heroU${i+1}" style="background:${st.bg}"><div class="arch"></div><div class="crescent"></div><div class="hero-copy"><div class="eyebrow">${world}. KISIM · ${i+1}. ÜNİTE${doneN===5?' · ✓ TAMAMLANDI':''}</div><h1>${esc(name)}</h1><p>${esc(DESC[i])}</p></div><div class="hero-footer"><div class="hero-progress"><i></i></div><div class="hero-count"><b>${doneN}/5</b> aşama · Ustalık %${m}</div><button class="hero-arrow" aria-label="${esc(name)} mevcut aşamaya git" onclick="scrollToCurrent('${u}')">›</button></div></div>${macroPath(u,i)}</section>`;if(i===4)h+=`<div class="restore-section-divider">KISIM 1 FİNALİ</div>${deen512SectionFinalMarkup(1)}`;if(i===9)h+=`<div class="restore-section-divider">KISIM 2 FİNALİ</div>${deen512SectionFinalMarkup(2)}`;if(i===14)h+=`<div class="restore-section-divider">KISIM 3 FİNALİ</div>${deen512SectionFinalMarkup(3)}`});root.innerHTML=h;try{DEEN_LIVING_PATH?.decorate?.()}catch(e){}
 }
 window.renderPaths=renderFiveStagePaths;
 window.scrollToCurrent=function(u){const d=currentMacro(u)||defs(u).at(-1);$('slot-'+d.id)?.scrollIntoView({block:'center',behavior:state.settings.reducedMotion?'instant':'smooth'})};
 function previewHtml(d){const st=stateOf(d),m=meta(d),lesson=Math.min(d.lessons,m.completedLessons+1),q=choose(d,lesson),reason=d.index>0?'Önce “'+defs(d.unit)[d.index-1].title+'” aşamasını tamamla.':'Önce bir önceki ünitenin son aşamasını tamamla.';return `<div class="lp-preview-emblem">${st.locked?'⌑':d.kind==='challenge'?'✦':st.done?'✓':'✧'}</div><div class="v5-kicker">ÜNİTE ${unitN(d.unit)} · AŞAMA ${d.index+1}/5 · ${d.role}</div><p>${DESC[unitN(d.unit)-1]}</p><div class="v630-preview-list"><div><span>Bu aşama</span><b>${d.lessons} mini ders</b></div><div><span>Sıradaki mini ders</span><b>${d.kind==='challenge'?'10':q.length} soru</b></div><div><span>İlerleme</span><b>${m.completedLessons}/${d.lessons}</b></div></div>${st.locked?'<p><b>Neden kilitli?</b><br>'+esc(reason)+'</p>':!q.length?'<p><b>Bu aşama için doğrulanmış medya gerekiyor.</b><br>Bağlantı gelene kadar enerji harcanmaz.</p>':primary(st.done?'PEKİŞTİRMEYE BAŞLA':m.completedLessons?'KALDIĞIN YERDEN DEVAM':'AŞAMAYA BAŞLA',`closeSheet();startMacroStage('${d.id}')`)}<p class="v5-muted">Aşama içindeki mini dersler: ${d.role==='USTALAŞ'?'Challenge':'öğrenme → kavrama → hatırlama → uygulama'}.</p>`}
 window.previewMacro=function(id){const d=allDefs().find(x=>x.id===id);if(!d)return;const st=stateOf(d);sheet(st.locked?'Bu aşama henüz kilitli':d.title,previewHtml(d))};
 const oldPreview=window.preview;
 window.preview=function(id){const d=String(id).includes('-M')?allDefs().find(x=>x.id===id):macroForLegacy(id);return d?previewMacro(d.id):oldPreview.apply(this,arguments)};
 function lessonProgress(){$('v630LessonProgress')?.remove(); if($('qStage')) $('qStage').textContent=session?.stage?.title||'DEEN'}
 document.addEventListener('deen:question-rendered',()=>{try{lessonProgress()}catch(e){}});
 window.startMacroStage=function(id,lessonNo=null){const d=allDefs().find(x=>x.id===id);if(!d)return;const st=stateOf(d);if(st.locked)return previewMacro(id);const m=meta(d),no=Math.max(1,Math.min(d.lessons,Number(lessonNo)||Math.min(d.lessons,m.completedLessons+1))),qs=choose(d,no);if(!qs.length){sheet('İnternet bağlantısı gerekiyor','<p>Bu aşama doğrulanmış medya kaynağını kullanır.</p><p>Bağlantı geldiğinde tekrar deneyebilirsin. Yapay/TTS dinî telaffuz kullanılmaz ve enerji harcanmaz.</p>'+list('Öğrenme yoluna dön',"closeSheet();navigate('learnScreen')",'←'));return}if(!state.premium&&state.energy<d.energy){if(window.DEEN_V624){DEEN_V624.pendingStage=id}showEnergy();return}if(!state.premium)state.energy-=d.energy;qs.forEach(q=>{if(!m.seenIds.includes(q.id))m.seenIds.push(q.id)});m.lastLessonNo=no;session={stage:{id:d.id,unit:d.unit,title:d.title,kind:d.kind,xp:d.xp,energy:d.energy,meta:d.role},questions:qs,index:0,correct:0,combo:0,bestCombo:0,macroStage:true,macroId:d.id,macroRole:d.role,macroDef:d,lessonNo:no,lessonTotal:d.lessons,startedAt:Date.now(),previousStreak:state.streak,beforeMastery:macroMastery(d.unit),wasCompleted:done(d),v5responses:[]};$('lesson').classList.add('active');$('quizView').style.display='flex';resetResultView(false);setLessonStatus(false);saveState();updateUI();renderQuestion()};
 function result(d,pct,earned,passed,completedNow){paintResult(pct,earned,false);$('resultTitle').textContent=completedNow?'AŞAMA TAMAMLANDI':passed?(pct===100?'KUSURSUZ MİNİ DERS':'Mini ders tamamlandı'):'Bir tur daha';$('resultSubtitle').textContent=completedNow?'Bu düğümün tüm mini dersleri tamamlandı.':passed?'Aynı aşama içinde bir sonraki mini derse geçebilirsin.':'Geçmek için %70 veya üzeri gerekiyor.';const ex=document.createElement('div');ex.id='v5ResultExtra';ex.className='v5-result-extra';const m=meta(d),next=nextMacro(d);ex.innerHTML=`<div class="v630-result-card"><div class="eyebrow">${d.role} · AŞAMA ${d.index+1}/5</div><div class="row"><b>${m.completedLessons}/${d.lessons} mini ders</b><span>${completedNow?(next?'Sıradaki: '+esc(next.title):'Ünite tamamlandı'):'Bu aşamada ilerliyorsun'}</span></div><div class="bar"><i style="width:${Math.round(m.completedLessons/d.lessons*100)}%"></i></div></div><div class="v5-row"><span>Günlük hedef</span><b>${Math.min(daily().lessons,state.dailyGoal)}/${state.dailyGoal}</b></div>${bar(daily().lessons/state.dailyGoal*100)}<p class="v5-muted">Aynı aşama tamamlanmadan sonraki düğüm açılmaz.</p>`;$('resultContinueBtn').before(ex);if(!passed){$('resultContinueBtn').textContent='MİNİ DERSİ TEKRARLA';$('resultContinueBtn').onclick=()=>startMacroStage(d.id,session.lessonNo)}else if(!completedNow){$('resultContinueBtn').textContent='SONRAKİ MİNİ DERS';$('resultContinueBtn').onclick=()=>startMacroStage(d.id,Math.min(d.lessons,session.lessonNo+1))}else{$('resultContinueBtn').textContent=next?'YENİ AŞAMAYI AÇ':'ÜNİTE ÖDÜLÜNE GEÇ';$('resultContinueBtn').onclick=continueJourney}}
 const oldShowResult=window.showResult;
 window.showResult=function(...args){if(!session?.macroStage)return oldShowResult.apply(this,args);if(session.committed)return;const s=session,d=s.macroDef,total=s.questions.length,pct=Math.round(s.correct/total*100),passed=pct>=70,m=meta(d);m.lastPct=pct;m.lessonScores[String(s.lessonNo)]=pct;if(passed&&m.completedLessons<s.lessonNo)m.completedLessons=s.lessonNo;const completedNow=passed&&m.completedLessons>=d.lessons;if(completedNow)completeLegacy(d,macroScore(d));const originalId=s.stage.id;s.stage.id=d.legacyIds[0];const earned=commit(Math.max(8,Math.round(d.xp*(.48+.52*s.correct/total))));s.stage.id=originalId;const hist=state.history.at(-1);if(hist){hist.macroStage=d.id;hist.macroLesson=s.lessonNo}if(completedNow){const next=nextMacro(d);prepareStageCelebrations(s,pct,next?{id:next.id}:null,earned)}saveState();result(d,pct,earned,passed,completedNow)};
 document.addEventListener('deen:lesson-finishing',()=>{$('v630LessonProgress')?.remove()});
 document.addEventListener('deen:lesson-finished',()=>{setTimeout(()=>{try{renderFiveStagePaths()}catch(e){}},80)});
 document.addEventListener('deen:ui-updating',()=>{try{syncFromLegacy()}catch(e){}});
 document.addEventListener('deen:ui-updated',()=>{try{renderFiveStagePaths();if($('completedCount'))$('completedCount').textContent=allDefs().filter(done).length}catch(e){}});
 document.addEventListener('deen:return-card-rendered',()=>{try{const dec=DEEN_RETURN_FLOW?.decide?.(),d=currentMacro();if(d&&dec?.action?.includes('preview(')){const p=$('v5Return')?.querySelector('p');const m=meta(d);if(p)p.textContent=`${d.title} · Aşama ${d.index+1}/5 · Mini ders ${Math.min(d.lessons,m.completedLessons+1)}/${d.lessons} · ${d.target} soru.`}}catch(e){}});
 document.addEventListener('deen:ceremony-opened',event=>{const e=event?.detail?.event;if(e?.type==='unit_complete')setTimeout(()=>{const dlg=document.querySelector('.v623-ceremony[open]');const first=dlg?.querySelector('.v623-metric strong');if(first)first.textContent='5 / 5'},0)});
 window.DEEN_FIVE_STAGE={version:'6.3.0',defs:u=>defs(u),all:()=>allDefs(),current:u=>currentMacro(u),meta:id=>{const d=allDefs().find(x=>x.id===id);return d?clone(meta(d)):null},done:id=>{const d=allDefs().find(x=>x.id===id);return d?done(d):false},state:id=>{const d=allDefs().find(x=>x.id===id);return d?clone(stateOf(d)):null},choose:(id,l)=>{const d=allDefs().find(x=>x.id===id);return d?choose(d,l):[]},sync:()=>syncFromLegacy(),render:renderFiveStagePaths};
 syncFromLegacy();setTimeout(()=>{renderFiveStagePaths();try{returnCard()}catch(e){}},80);
})();

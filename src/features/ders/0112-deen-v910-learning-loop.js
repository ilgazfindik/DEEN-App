(function runtime(config){
  if(window.__deenV910LearningLoop)return;window.__deenV910LearningLoop=true;
  const VERSION=config.version,BUILD=config.build,TARGET=config.target,PHASES=config.phases,TEACHING=config.teaching;
  const META='__v910LearningLoop',RETRY='__deenReviewRetry';
  let sessions=0,cardsShown=0,resultsShown=0,last=null,pendingResult=null;

  function getSession(){let s=null;try{s=session}catch(_){try{s=window.session}catch(__){}}return s}
  function current(s=getSession()){return s?.questions?.[Number(s?.index)||0]||null}
  function stageId(s=getSession()){return String(s?.stage?.id||'')}
  function isPilot(s=getSession()){
   const id=stageId(s),qs=s?.questions;
   return /^U01-S0[1-7]$/.test(id)&&Array.isArray(qs)&&qs.some(q=>Number(q?.pilot_order)>0);
  }
  function originId(q){return String(q?.__deenReviewOriginId||q?.id||q?.question_id||q?.concept_id||'question')}
  function phaseFor(q){
   if(q?.[RETRY])return{id:'review',label:'PEKİŞTİR',title:'Kaçırdığını tamamla',index:3};
   const order=Number(q?.pilot_order)||1;
   const found=PHASES.find(p=>order>=p.range[0]&&order<=p.range[1])||PHASES[0];
   return{...found,index:PHASES.indexOf(found)};
  }
  function ensure(s=getSession()){
   if(!isPilot(s))return null;
   if(!s[META]){
    let priorScore=0;
    try{priorScore=Number(state?.stageScores?.[stageId(s)])||0}catch(_){}
    const baseCount=s.questions.filter(q=>!q?.[RETRY]).length||12;
    s[META]={version:VERSION,baseCount,firstAttempts:{},firstCorrect:0,mastered:{},seenCards:{},seenTransitions:{},priorScore,startedAt:Date.now()};
    sessions++;
   }
   return s[META];
  }
  function metrics(s=getSession()){
   const m=ensure(s);if(!m)return null;
   const total=Number(m.baseCount)||12;
   const firstCorrect=Math.max(0,Number(m.firstCorrect)||0);
   const mastered=Math.min(total,Object.keys(m.mastered||{}).filter(k=>m.mastered[k]).length);
   return{firstCorrect,total,firstPct:Math.round(firstCorrect/Math.max(1,total)*100),mastered,recovered:Math.max(0,mastered-firstCorrect)};
  }
  function emit(type,detail={}){
   last={type,at:Date.now(),...detail};
   try{document.dispatchEvent(new CustomEvent('deen:learning-loop:'+type,{detail:{version:VERSION,build:BUILD,...last}}))}catch(_){}
  }
  function removeOverlay(){document.querySelectorAll('.v910-overlay').forEach(el=>el.remove())}
  function showOverlay(kind,data,onContinue){
   const lesson=document.getElementById('lesson');if(!lesson||lesson.querySelector('.v910-overlay'))return false;
   const overlay=document.createElement('div');overlay.className='v910-overlay';overlay.setAttribute('role','dialog');overlay.setAttribute('aria-modal','true');
   overlay.innerHTML='<div class="v910-card '+kind+'"><div class="v910-card-mark" aria-hidden="true">'+(kind==='transition'?'◆':'✦')+'</div><div class="v910-card-eyebrow"></div><h2></h2><p></p><div class="v910-memory"></div><button class="v910-card-button" type="button"></button></div>';
   overlay.querySelector('.v910-card-eyebrow').textContent=data.eyebrow||'';
   overlay.querySelector('h2').textContent=data.title||'';
   overlay.querySelector('p').textContent=data.body||'';
   const memory=overlay.querySelector('.v910-memory');memory.textContent=data.memory||'';memory.hidden=!data.memory;
   const button=overlay.querySelector('button');button.textContent=data.button||'ÖĞRENDİM · SORUYA GEÇ';
   button.onclick=()=>{overlay.remove();onContinue?.();emit(kind==='transition'?'transition-continued':'teaching-continued',{id:data.id||''})};
   lesson.append(overlay);setTimeout(()=>button.focus(),30);return true;
  }
  function transitionFor(q,m){
   if(q?.[RETRY])return null;
   const order=Number(q?.pilot_order)||0;
   if(order===5&&!m.seenTransitions.apply)return{id:'apply',eyebrow:'2. AŞAMA · UYGULA',title:'Şimdi bilgiyi kullan.',body:'İlk dört kartta ana fikirleri gördün. Sıradaki sorularda bu bilgileri yeni durumlara uygulayacaksın.',button:'UYGULAMAYA BAŞLA'};
   if(order===9&&!m.seenTransitions.recall)return{id:'recall',eyebrow:'3. AŞAMA · HATIRLA',title:'Şimdi kendi başına hatırla.',body:'İpuçları geride kaldı. Son dört soruda öğrendiklerini hafızandan çağır.',button:'HATIRLAMA TURUNA BAŞLA'};
   return null;
  }
  function decorate(){
   const s=getSession(),m=ensure(s),q=current(s);if(!m||!q)return false;
   document.getElementById('lesson')?.classList.add('v910-learning-loop');
   const frame=document.querySelector('.question-frame');if(!frame)return false;
   frame.querySelectorAll('.v910-phasebar').forEach(el=>el.remove());
   const phase=phaseFor(q),bar=document.createElement('div');bar.className='v910-phasebar';
   const activeIndex=phase.id==='review'?3:phase.index;
   bar.innerHTML='<div class="v910-phase-copy"><b>'+phase.label+'</b><span>'+phase.title+'</span></div><div class="v910-phase-steps">'+PHASES.map((p,i)=>'<i class="'+(i<activeIndex?'done':i===activeIndex?'active':'')+'"><span>'+(i+1)+'</span>'+p.label+'</i>').join('')+'</div>';
   const anchor=document.getElementById('qStage')||frame.firstElementChild;if(anchor?.parentNode===frame)frame.insertBefore(bar,anchor);else frame.prepend(bar);
   if(!q[RETRY]){
    const order=Number(q.pilot_order)||1;
    const count=document.getElementById('quizCount');if(count)count.textContent=order+' / '+m.baseCount;
    const stage=document.getElementById('qStage');if(stage)stage.textContent='Öğrenme döngüsü · '+phase.label;
   }
   const transition=transitionFor(q,m);
   if(transition){m.seenTransitions[transition.id]=true;showOverlay('transition',transition);return true}
   const lesson=q.teaching_card||TEACHING[originId(q)];
   if(!q[RETRY]&&lesson&&!m.seenCards[originId(q)]){
    m.seenCards[originId(q)]=true;cardsShown++;showOverlay('teaching',{...lesson,id:originId(q)});emit('teaching-shown',{id:originId(q),order:Number(q.pilot_order)||0});
   }
   return true;
  }
  function decorateResult(s,m){
   const data=metrics(s);if(!data)return;
   removeOverlay();document.getElementById('lesson')?.classList.remove('v910-learning-loop');
   const rv=document.getElementById('resultView');if(!rv)return;
   document.getElementById('resultTitle').textContent=data.mastered===data.total?'Ders öğrenildi':'Ders tamamlandı';
   document.getElementById('resultPct').textContent=data.firstPct+'%';
   document.getElementById('resultSubtitle').textContent='İlk deneme doğruluğu';
   document.getElementById('resultCorrect').textContent=data.firstCorrect+'/'+data.total;
   rv.querySelector('.v910-result-summary')?.remove();
   const summary=document.createElement('div');summary.className='v910-result-summary';
   summary.innerHTML='<div><span>İLK DENEME</span><strong>'+data.firstCorrect+' / '+data.total+'</strong><small>Yardım almadan doğru</small></div><div class="mastered"><span>ÖĞRENİLEN</span><strong>'+data.mastered+' / '+data.total+'</strong><small>Tekrarlarla tamamlanan</small></div><div><span>GERİ KAZANILAN</span><strong>'+data.recovered+'</strong><small>Yanlıştan doğruya</small></div>';
   const grid=rv.querySelector('.result-grid');if(grid)rv.insertBefore(summary,grid);else rv.append(summary);
   resultsShown++;emit('result',{...data});
  }
  function onLessonStarting(){removeOverlay()}

  function onRendered(){
   requestAnimationFrame(()=>decorate());
  }
  function onGrading(e){
   const s=getSession(),m=ensure(s);
   const actual=e?.detail?.question||current(s);
   if(m&&actual){
    const id=originId(actual),ok=e?.detail?.correct===true,isRetry=!!actual[RETRY];
    if(!isRetry&&!Object.prototype.hasOwnProperty.call(m.firstAttempts,id)){
      m.firstAttempts[id]=ok;
      if(ok)m.firstCorrect++;
    }
    if(ok)m.mastered[id]=true;
    emit('answer',{id,correct:ok,retry:isRetry,...metrics(s)});
   }
  }
  function onResultBefore(){
   const s=getSession(),m=ensure(s);
   if(!m){pendingResult=null;return}
   const data=metrics(s);
   if(!data){pendingResult=null;return}
   s.correct=data.firstCorrect;
   pendingResult={s,m,data};
  }
  function onResult(){
   const p=pendingResult;
   pendingResult=null;
   if(!p)return;
   const {s,m,data}=p;
   try{
    const id=stageId(s);
    state.stageScores[id]=Math.max(Number(m.priorScore)||0,data.firstPct);
    if(!Array.isArray(state.completed))state.completed=[];
    if(data.mastered===data.total&&!state.completed.includes(id))state.completed.push(id);
    saveState();
    updateUI();
   }catch(_){}
   decorateResult(s,m);
  }
  function install(){
   document.addEventListener('deen:lesson-starting',onLessonStarting);
   document.addEventListener('deen:question-rendered',onRendered);
   document.addEventListener('deen:question-grading',onGrading);
   document.addEventListener('deen:lesson-result-before',onResultBefore);
   document.addEventListener('deen:lesson-result',onResult);
   document.documentElement.dataset.deenLearningLoop='ready';
   emit('ready',{installed:true,eventDriven:true,startLifecycle:true});
  }
  window.DEEN_U01_S01_LEARNING_LOOP={version:VERSION,build:BUILD,phases:PHASES,teaching:TEACHING,metrics,decorate,check:()=>({version:VERSION,build:BUILD,ready:true,sessions,cardsShown,resultsShown,last,active:isPilot(),eventDriven:true,startWrapped:false,startLifecycle:true})};
  install();
 })({"version":"9.1.0-U01-S01-LEARNING-LOOP","build":"910loop1","target":"U01-S01","phases":[{"id":"learn","label":"ÖĞREN","range":[1,4],"title":"Önce fikri keşfet"},{"id":"apply","label":"UYGULA","range":[5,8],"title":"Şimdi bilgiyi kullan"},{"id":"recall","label":"HATIRLA","range":[9,12],"title":"Bakmadan hatırla"}],"teaching":{"DEEN-U01-S01-P01":{"eyebrow":"1 · ANA FİKİR","title":"İslam, Allah'a yönelmektir.","body":"İslam; Allah'a güvenmeyi, O'nun rehberliğini kabul etmeyi ve bunu hayata taşımayı öğretir.","memory":"Kısa ipucu: Yönel · Güven · Yaşa"},"DEEN-U01-S01-P02":{"eyebrow":"2 · ÜÇLÜ HARİTA","title":"İman, ibadet ve ahlak birlikte anlam kazanır.","body":"İman kalpteki kabul, ibadet Allah'a kulluk, ahlak ise bunun davranışlara yansımasıdır.","memory":"Kısa ipucu: İnan · Kulluk et · Güzel davran"},"DEEN-U01-S01-P03":{"eyebrow":"3 · EVRENSEL KİMLİK","title":"Müslümanlık bir ülkeye bağlı değildir.","body":"Farklı dilleri konuşan ve farklı kültürlerde yaşayan insanlar İslam'ı benimseyebilir.","memory":"Kısa ipucu: İnanç var, coğrafya şartı yok"},"DEEN-U01-S01-P04":{"eyebrow":"4 · TESLİMİYET","title":"Teslim olmak, Allah'ın rehberliğini benimsemektir.","body":"Bu ifade düşünmeden hareket etmek değil; Allah’a güvenerek O’nun gösterdiği iyi yolu seçmek anlamına gelir.","memory":"Kısa ipucu: Yönünü Allah’ın rehberliğine çevir"}}});

(()=>{
 if(window.__deenV857Scenario)return;window.__deenV857Scenario=true;
 const VERSION='9.9.63-SCENARIO-EVENT-MINIGAME',BUILD='9963renderlifecycle1';
 let rounds=0,decisions=0,correctDecisions=0;
 const norm=v=>String(v??'').trim().toLocaleLowerCase('tr-TR').replace(/\s+/g,' ');
 function eligible(q){return !!q&&Array.isArray(q.options_tr)&&q.options_tr.length>=2&&(q.activity_type==='scenario'||q.type==='scenario'||q.question_type==='scenario')}
 function currentQuestion(){try{return session?.questions?.[session.index]||null}catch(_){return null}}
 function haptic(ok){try{navigator.vibrate?.(ok?18:[10,24,10])}catch(_){}}
 function burst(card){const b=document.createElement('span');b.className='v857-burst';b.innerHTML='<i></i><i></i><i></i><i></i><i></i><i></i>';card.append(b);setTimeout(()=>b.remove(),600)}
 function decorate(){
  const q=currentQuestion(),area=document.getElementById('answerArea'),frame=document.querySelector('.question-frame');
  frame?.classList.remove('v857-scenario-mode');
  if(!eligible(q)||!area)return false;
  rounds++;
  frame?.classList.remove('v852-card-mode');frame?.classList.add('v857-scenario-mode');
  const questionEl=document.getElementById('questionText'),hint=document.getElementById('qType');
  const original=String(questionEl?.textContent||q.question_tr||q.prompt_tr||q.question||'').trim();
  const story=String(q.scenario_tr||q.context_tr||q.story_tr||q.case_tr||original).trim();
  const decisionPrompt=String(q.decision_prompt_tr||q.prompt_after_scenario_tr||(story!==original?original:'Bu durumda en doğru karar hangisi?')).trim();
  if(questionEl)questionEl.textContent=decisionPrompt;
  if(hint)hint.textContent='Durumu değerlendir · en uygun cevabı seç.';
  area.innerHTML='';
  const scene=document.createElement('div');scene.className='v857-scene';
  const actor=String(q.actor_tr||q.character_tr||q.person_tr||'Günlük hayat').trim();
  scene.innerHTML='<div class="v857-scene-top"><div class="v857-scene-mark">✦</div><div class="v857-scene-meta"><b>GÜNLÜK KARAR</b><span></span></div></div><div class="v857-scene-body"></div>';
  scene.querySelector('.v857-scene-meta span').textContent=actor;
  scene.querySelector('.v857-scene-body').textContent=story;
  const tag=document.createElement('div');tag.className='v857-decision-tag';tag.textContent='NASIL DAVRANIRSIN?';
  const decisionsEl=document.createElement('div');decisionsEl.className='v857-decisions';
  area.append(scene,tag,decisionsEl);
  let locked=false;
  // A new order every time: in the data the right answer is almost always the first or the third.
  const order=[...q.options_tr];for(let i=order.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[order[i],order[j]]=[order[j],order[i]]}
  order.forEach((opt,idx)=>{
   const b=document.createElement('button');b.type='button';b.className='option v857-scenario-choice';
   const num=document.createElement('span');num.className='v857-choice-num';num.textContent=String(idx+1);
   const label=document.createElement('span');label.className='option-label';label.textContent=opt;
   const arrow=document.createElement('span');arrow.className='v857-choice-arrow';arrow.textContent='›';
   b.append(num,label,arrow);decisionsEl.append(b);
   b.onclick=e=>{
    e.preventDefault();e.stopPropagation();if(locked||document.getElementById('feedback')?.classList.contains('show'))return;locked=true;decisions++;
    const correct=norm(opt)===norm(q.correct_answer);if(correct)correctDecisions++;
    b.classList.add('v857-picked');haptic(correct);
    try{submitAnswer(opt,b)}catch(err){locked=false;console.error('DEEN scenario submit',err);return}
    decisionsEl.classList.add('v857-resolved');if(correct)burst(b);
    const title=document.getElementById('feedbackTitle'),text=document.getElementById('feedbackText');
    if(title)title.textContent=correct?'✓ İYİ KARAR':'BU SEÇİMİ BİRLİKTE DÜŞÜNELİM';
    const why=String(q.explanation_tr||q.feedback_tr||'Bu kararın dayandığı bilgiyi tekrar gözden geçir.').trim();
    if(text)text.textContent=correct?('Neden? '+why):('En doğru seçenek: '+String(q.correct_answer||'')+'. Neden? '+why);
    try{document.dispatchEvent(new CustomEvent('deen:scenario:decision',{detail:{version:VERSION,id:q.id||'',correct,choice:String(opt)}}))}catch(_){}
   };
  });
  return true;
 }
 function onBeforeRender(){document.querySelector('.question-frame')?.classList.remove('v857-scenario-mode')}
 function onRendered(){queueMicrotask(decorate)}
 document.addEventListener('deen:question-rendering',onBeforeRender);
 document.addEventListener('deen:question-rendered',onRendered);
 window.DEEN_SCENARIO_MINIGAME={version:VERSION,build:BUILD,eligible,decorate,check:()=>({version:VERSION,build:BUILD,ready:true,rounds,decisions,correctDecisions,active:!!document.querySelector('.v857-scenario-mode'),eventDriven:true})};
 document.documentElement.dataset.deenScenario='ready';
})();

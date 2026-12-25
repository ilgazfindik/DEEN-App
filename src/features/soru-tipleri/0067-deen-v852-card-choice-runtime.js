
(()=>{
 if(window.__deenV852CardChoice)return;window.__deenV852CardChoice=true;
 const VERSION='9.9.63-CARD-CHOICE-EVENT-UI',BUILD='9963renderlifecycle1';
 let autoTimer=0,answered=0,autoAdvanced=0;
 const norm=v=>String(v??'').trim().toLocaleLowerCase('tr-TR').replace(/\s+/g,' ');
 const oldShould=typeof shouldUseCardGrid==='function'?shouldUseCardGrid:null;
 function explicitCard(q){return !!q&&(q.type==='card'||q.question_type==='card'||q.activity_type==='card_select'||q.activity_type==='card_choice')}
 function eligible(q){
  if(!q||!Array.isArray(q.options_tr)||q.options_tr.length!==4)return false;
  if(explicitCard(q))return true;
  try{return !!oldShould?.(q)}catch(_){return false}
 }
 const patchedShould=function(q){return eligible(q)};
 try{window.shouldUseCardGrid=patchedShould;shouldUseCardGrid=patchedShould}catch(_){window.shouldUseCardGrid=patchedShould}
 function currentQuestion(){try{return session?.questions?.[session.index]||null}catch(_){return null}}
 function burst(card){
  const b=document.createElement('span');b.className='v852-burst';b.innerHTML='<i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i>';card.append(b);setTimeout(()=>b.remove(),650)
 }
 function comboChip(streak){
  if(streak<2)return;const frame=document.querySelector('.question-frame');if(!frame)return;frame.querySelector('.v852-combo-chip')?.remove();const c=document.createElement('div');c.className='v852-combo-chip';c.textContent=(streak>=5?'🔥 ':'')+deenL("SERİ","STREAK","SERIE","SÉRIE","سلسلة")+' '+streak+(streak>=5?' · '+deenL("MUHTEŞEM","AWESOME","GROSSARTIG","SUPERBE","رائع"):' ✦');frame.append(c);setTimeout(()=>c.remove(),820)
 }
 function haptic(correct){try{if(navigator.vibrate)navigator.vibrate(correct?18:[12,28,12])}catch(_){}}
 function decorate(){
  clearTimeout(autoTimer);
  const q=currentQuestion(),frame=document.querySelector('.question-frame'),area=document.getElementById('answerArea');
  frame?.classList.remove('v852-card-mode');
  if(!q||!eligible(q)||!area)return false;
  const grid=area.querySelector('.options.grid.premium-grid');if(!grid)return false;
  frame?.classList.add('v852-card-mode');grid.classList.add('v852-card-grid');grid.dataset.v852='1';
  const hint=document.getElementById('qType');if(hint)hint.textContent='Bir kart seç · cevabın anında değerlendirilsin.';
  const cta=area.querySelector('.template-action');if(cta){cta.classList.add('v852-hidden-confirm');cta.tabIndex=-1;cta.setAttribute('aria-hidden','true')}
  let locked=false;
  [...grid.querySelectorAll('.option')].forEach(card=>{
   card.dataset.v852Bound='1';
   card.setAttribute('aria-describedby','qType');
   card.onclick=e=>{
    e.preventDefault();e.stopPropagation();
    if(locked||document.getElementById('feedback')?.classList.contains('show'))return;
    locked=true;answered++;
    const value=String(card.dataset.value||(card.querySelector('.option-label')||card).textContent).trim();
    const correct=norm(value)===norm(q.correct_answer);
    grid.querySelectorAll('.option').forEach(x=>x.classList.remove('selected','v852-tap'));
    card.classList.add('selected','v852-tap');
    haptic(correct);
    setTimeout(()=>{
      try{submitAnswer(value,card)}catch(err){locked=false;console.error('DEEN card submit',err);return}
      grid.classList.add('v852-resolved');
      if(correct){burst(card);let streak=0;try{streak=Number(session?.combo)||0}catch(_){}comboChip(streak);const t=document.getElementById('feedbackTitle');if(t)t.textContent=streak>=3?'🔥 '+streak+' SERİ':'✓ HARİKA!';
        autoTimer=setTimeout(()=>{const btn=document.getElementById('continueBtn');if(btn&&!btn.disabled&&document.getElementById('feedback')?.classList.contains('show')){autoAdvanced++;btn.click()}},1050);
      }else{
        const t=document.getElementById('feedbackTitle');if(t)t.textContent='Birlikte düzeltelim';
      }
      try{document.dispatchEvent(new CustomEvent('deen:card-choice:answered',{detail:{version:VERSION,id:q.id||'',correct,streak:(typeof session!=='undefined'&&session?session.combo:0)}}))}catch(_){}
    },70);
   };
  });
  return true;
 }
 function onBeforeRender(){clearTimeout(autoTimer)}
 function onRendered(){queueMicrotask(decorate)}
 document.addEventListener('deen:question-rendering',onBeforeRender);
 document.addEventListener('deen:question-rendered',onRendered);
 window.DEEN_CARD_CHOICE_UI={version:VERSION,build:BUILD,decorate,eligible,check:()=>({version:VERSION,build:BUILD,ready:true,answered,autoAdvanced,active:!!document.querySelector('.v852-card-grid'),eventDriven:true})};
 document.documentElement.dataset.deenCardChoice='ready';
})();


(()=>{
 if(window.__deenV859MCQ)return;window.__deenV859MCQ=true;
 const VERSION='9.9.63-MCQ-EVENT-RUNTIME',BUILD='9963renderlifecycle1';
 let rounds=0,answers=0,correctAnswers=0,autoAdvanced=0,advanceTimer=0;
 const norm=v=>String(v??'').trim().toLocaleLowerCase('tr-TR').replace(/\s+/g,' ');
 const excluded=new Set(['card','scenario','odd_one_out','listen_select','pronunciation','true_false','fill_blank','match','sequence']);
 function eligible(q){
  if(!q||!Array.isArray(q.options_tr)||q.options_tr.length!==4)return false;
  const kind=String(q.type||q.question_type||q.activity_type||'').toLowerCase();
  if(excluded.has(kind))return false;
  if(q.pairs||q.correct_order||q.items&&kind==='sequence')return false;
  return true;
 }
 function currentQuestion(){try{return session?.questions?.[session.index]||null}catch(_){return null}}
 function haptic(ok){try{navigator.vibrate?.(ok?16:[10,22,10])}catch(_){}}
 function pop(text,gold=false){const frame=document.querySelector('.question-frame');if(!frame)return;frame.querySelector('.v859-pop')?.remove();const p=document.createElement('div');p.className='v859-pop'+(gold?' gold':'');p.textContent=text;frame.append(p);setTimeout(()=>p.remove(),800)}
 const previousGrid=typeof shouldUseCardGrid==='function'?shouldUseCardGrid:null;
 const gridGuard=function(q){if(eligible(q))return false;try{return previousGrid?previousGrid(q):false}catch(_){return false}};
 try{window.shouldUseCardGrid=gridGuard;shouldUseCardGrid=gridGuard}catch(_){window.shouldUseCardGrid=gridGuard}
 function decorate(){
  clearTimeout(advanceTimer);
  const q=currentQuestion(),area=document.getElementById('answerArea'),frame=document.querySelector('.question-frame');
  frame?.classList.remove('v859-mcq-mode');
  if(!eligible(q)||!area)return false;
  const optionsHost=area.querySelector('.options');if(!optionsHost)return false;
  rounds++;frame?.classList.remove('v852-card-mode');frame?.classList.add('v859-mcq-mode');
  optionsHost.classList.remove('grid','premium-grid','v852-card-grid');optionsHost.classList.add('v859-choice-list');
  const hint=document.getElementById('qType');if(hint)hint.textContent='Hızlı karar · doğru olduğunu düşündüğün seçeneğe dokun.';
  const cta=area.querySelector('.template-action');if(cta){cta.style.display='none';cta.tabIndex=-1;cta.setAttribute('aria-hidden','true')}
  if(!area.querySelector('.v859-speed-tag')){const tag=document.createElement('div');tag.className='v859-speed-tag';tag.textContent='TEK DOKUNUŞTA CEVAPLA';optionsHost.before(tag)}
  let locked=false;
  [...optionsHost.querySelectorAll('.option')].forEach((b,idx)=>{
   b.querySelector('.v859-choice-num')?.remove();b.querySelector('.v859-choice-arrow')?.remove();
   const num=document.createElement('span');num.className='v859-choice-num';num.textContent=String(idx+1);
   const arrow=document.createElement('span');arrow.className='v859-choice-arrow';arrow.textContent='›';
   b.prepend(num);b.append(arrow);b.dataset.v859='1';
   b.onclick=e=>{
    e.preventDefault();e.stopPropagation();if(locked||document.getElementById('feedback')?.classList.contains('show'))return;
    locked=true;answers++;
    const label=b.querySelector('.option-label');const value=String(b.dataset.value||label?.textContent||q.options_tr[idx]||'').trim();
    const correct=norm(value)===norm(q.correct_answer);if(correct)correctAnswers++;
    optionsHost.querySelectorAll('.option').forEach(x=>x.classList.remove('selected','v859-picked'));b.classList.add('selected','v859-picked');haptic(correct);
    setTimeout(()=>{
      try{submitAnswer(value,b)}catch(err){locked=false;console.error('DEEN mcq submit',err);return}
      optionsHost.classList.add('v859-resolved');
      let streak=0;try{streak=Number(session?.combo)||0}catch(_){}
      const title=document.getElementById('feedbackTitle');
      if(correct){
       if(title)title.textContent=streak>=3?'🔥 '+streak+' SERİ':'✓ DOĞRU!';
       pop(streak>=5?'🔥 '+streak+' SERİ · DEVAM!':streak>=3?streak+' SERİ ✦':['GÜZEL!','TAM İSABET!','DEVAM!'][correctAnswers%3],streak>=3);
       advanceTimer=setTimeout(()=>{const btn=document.getElementById('continueBtn');if(btn&&!btn.disabled&&document.getElementById('feedback')?.classList.contains('show')){autoAdvanced++;btn.click()}},1000);
      }else if(title)title.textContent='Birlikte düzeltelim';
      try{document.dispatchEvent(new CustomEvent('deen:mcq:answered',{detail:{version:VERSION,id:q.id||'',correct,choice:value,streak}}))}catch(_){}
    },65);
   };
  });
  return true;
 }
 function onBeforeRender(){
  clearTimeout(advanceTimer);
  document.querySelector('.question-frame')?.classList.remove('v859-mcq-mode');
 }
 function onRendered(){queueMicrotask(decorate)}
 document.addEventListener('deen:question-rendering',onBeforeRender);
 document.addEventListener('deen:question-rendered',onRendered);
 window.DEEN_RAPID_CHOICE_MCQ={version:VERSION,build:BUILD,eligible,decorate,check:()=>({version:VERSION,build:BUILD,ready:true,rounds,answers,correctAnswers,autoAdvanced,active:!!document.querySelector('.v859-mcq-mode'),eventDriven:true})};
 document.documentElement.dataset.deenRapidChoice='ready';
})();

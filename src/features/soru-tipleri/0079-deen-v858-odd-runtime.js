
(()=>{
 if(window.__deenV858Odd)return;window.__deenV858Odd=true;
 const VERSION='9.9.63-ODD-EVENT-MINIGAME',BUILD='9963renderlifecycle1';
 let rounds=0,perfect=0,misses=0,autoAdvanced=0,advanceTimer=0;
 const norm=v=>String(v??'').trim().toLocaleLowerCase('tr-TR').replace(/\s+/g,' ');
 const value=o=>o&&typeof o==='object'?String(o.text??o.label??o.value??o.id??''):String(o??'');
 function eligible(q){
  const t=String(q?.type||q?.question_type||'').toLowerCase(),a=String(q?.activity_type||'').toLowerCase();
  return t==='odd_one_out'||['odd_one_out','find_wrong','find_incorrect','wrong_one','spot_error'].includes(a);
 }
 function options(q){const a=Array.isArray(q?.options_tr)?q.options_tr:(Array.isArray(q?.options)?q.options:[]);return a.map(value).filter(Boolean)}
 function correctValue(q,opts){
  let a=q?.correct_answer??q?.answer??q?.correctAnswer??q?.odd_answer??q?.wrong_answer;
  if(typeof a==='number'){
   if(opts[a]!==undefined)return opts[a];
   if(a>0&&opts[a-1]!==undefined)return opts[a-1];
  }
  return value(a);
 }
 function haptic(ok){try{navigator.vibrate?.(ok?18:[10,22,10])}catch(_){}}
 function pop(wrap,text,bad=false){wrap.querySelector('.v858-odd-pop')?.remove();const p=document.createElement('div');p.className='v858-odd-pop'+(bad?' bad':'');p.textContent=text;wrap.append(p);setTimeout(()=>p.remove(),bad?1800:650)}
 function currentQuestion(){try{return session?.questions?.[session.index]||null}catch(_){return null}}
 function decorate(){
  clearTimeout(advanceTimer);
  const q=currentQuestion(),area=document.getElementById('answerArea'),frame=document.querySelector('.question-frame');
  frame?.classList.remove('v858-odd-mode');
  if(!q||!eligible(q)||!area)return false;
  const opts=options(q),answer=correctValue(q,opts);for(let i=opts.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[opts[i],opts[j]]=[opts[j],opts[i]]}if(opts.length<3||!answer)return false;
  rounds++;frame?.classList.add('v858-odd-mode');
  const hint=document.getElementById('qType');if(hint)hint.textContent='Aykırı veya hatalı olan ifadeyi yakala.';
  area.innerHTML='';
  const wrap=document.createElement('div');wrap.className='v858-odd-wrap';
  const grid=document.createElement('div');grid.className='v858-odd-grid';wrap.append(grid);area.append(wrap);
  let errors=0,finished=false;
  opts.forEach((text,i)=>{
   const b=document.createElement('button');b.type='button';b.className='v858-odd-card';b.textContent=text;b.dataset.value=text;b.setAttribute('aria-label','İfade '+(i+1)+': '+text);
   b.onclick=()=>{
    if(finished||b.disabled||document.getElementById('feedback')?.classList.contains('show'))return;
    const ok=norm(text)===norm(answer);
    // A wrong pick ends the question like everywhere else: the pick turns red, the right card green, the explanation follows.
    if(!ok){errors++;misses++;b.classList.add('wrong-pick');try{document.dispatchEvent(new CustomEvent('deen:odd-one-out:miss',{detail:{version:VERSION,id:q.id||'',value:text}}))}catch(_){}}
    finished=true;haptic(ok);grid.querySelectorAll('.v858-odd-card').forEach(x=>{x.disabled=true;if(norm(x.dataset.value)===norm(answer))x.classList.add('target','correct');else if(x!==b)x.classList.add('dim')});if(ok)pop(wrap,'✓ İLK SEFERDE YAKALADIN');
    const clean=errors===0;if(clean)perfect++;
    setTimeout(()=>{
     try{completeQuestion(clean,q)}catch(err){console.error('DEEN odd-one-out complete',err);return}
     const title=document.getElementById('feedbackTitle');if(title)title.textContent=clean?'✓ YAKALADIN!':'Birlikte düzeltelim';
     try{document.dispatchEvent(new CustomEvent('deen:odd-one-out:complete',{detail:{version:VERSION,id:q.id||'',correct:clean,errors}}))}catch(_){}
     if(clean)advanceTimer=setTimeout(()=>{const btn=document.getElementById('continueBtn');if(btn&&!btn.disabled&&document.getElementById('feedback')?.classList.contains('show')){autoAdvanced++;btn.click()}},1100);
    },430);
   };
   grid.append(b);
  });
  return true;
 }
 function onBeforeRender(){
  clearTimeout(advanceTimer);
  document.querySelector('.question-frame')?.classList.remove('v858-odd-mode');
 }
 function onRendered(){queueMicrotask(decorate)}
 document.addEventListener('deen:question-rendering',onBeforeRender);
 document.addEventListener('deen:question-rendered',onRendered);
 window.DEEN_ODD_ONE_OUT_MINIGAME={version:VERSION,build:BUILD,eligible,decorate,check:()=>({version:VERSION,build:BUILD,ready:true,rounds,perfect,misses,autoAdvanced,active:!!document.querySelector('.v858-odd-wrap'),eventDriven:true})};
 document.documentElement.dataset.deenOddOneOut='ready';
})();

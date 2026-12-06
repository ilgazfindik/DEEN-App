
(()=>{
 if(window.__deenV856TrueFalse)return;window.__deenV856TrueFalse=true;
 const VERSION='9.9.63-TRUE-FALSE-EVENT-SWIPE',BUILD='9963renderlifecycle1';
 let rounds=0,swipes=0,taps=0,correctAnswers=0,wrongAnswers=0,autoAdvanced=0,advanceTimer=0;
 const norm=v=>String(v??'').trim().toLocaleLowerCase('tr-TR').replace(/\s+/g,' ');
 const truthy=v=>/^(doğru|dogru|true|evet|yes)$/.test(norm(v));
 const falsy=v=>/^(yanlış|yanlis|false|hayır|hayir|no)$/.test(norm(v));
 function currentQuestion(){try{return session?.questions?.[session.index]||null}catch(_){return null}}
 function isTF(q){
  if(!q||!Array.isArray(q.options_tr)||q.options_tr.length!==2)return false;
  let old=false;try{old=typeof shouldUseTrueFalseTemplate==='function'&&shouldUseTrueFalseTemplate(q)}catch(_){}
  if(!(old||q.type==='true_false'||q.question_type==='true_false'||q.activity_type==='true_false'))return false;
  const vals=q.options_tr.map(String);return vals.some(truthy)&&vals.some(falsy);
 }
 function haptic(ok){try{navigator.vibrate?.(ok?16:[10,24,10])}catch(_){}}
 function decorate(){
  clearTimeout(advanceTimer);
  const q=currentQuestion(),frame=document.querySelector('.question-frame'),area=document.getElementById('answerArea');
  frame?.classList.remove('v856-tf-mode');
  if(!q||!area||!isTF(q))return false;
  const oldWrap=area.querySelector('.tf-options');if(!oldWrap)return false;
  const oldButtons=[...oldWrap.querySelectorAll('.option')];
  const trueBtn=oldButtons.find(b=>truthy((b.querySelector('.option-label')||b).textContent));
  const falseBtn=oldButtons.find(b=>falsy((b.querySelector('.option-label')||b).textContent));
  if(!trueBtn||!falseBtn)return false;
  rounds++;frame?.classList.add('v856-tf-mode');
  const hint=document.getElementById('qType');if(hint)hint.textContent='Sağa kaydır: Doğru · Sola kaydır: Yanlış';
  const wrap=document.createElement('div');wrap.className='v856-tf-wrap';
  const stage=document.createElement('div');stage.className='v856-swipe-stage';
  const card=document.createElement('div');card.className='v856-swipe-card';card.tabIndex=0;card.setAttribute('role','group');card.setAttribute('aria-label','Doğru veya yanlış karar kartı');
  const mark=document.createElement('div');mark.className='v856-swipe-mark';mark.textContent='?';
  const text=document.createElement('div');text.className='v856-swipe-text';text.textContent=document.getElementById('questionText')?.textContent||q.question_tr||q.prompt||q.question||'';
  const sub=document.createElement('div');sub.className='v856-swipe-sub';sub.textContent='KARTI KAYDIR VEYA AŞAĞIDAN SEÇ';
  const yes=document.createElement('div');yes.className='v856-swipe-label yes';yes.textContent='DOĞRU ✓';
  const no=document.createElement('div');no.className='v856-swipe-label no';no.textContent='YANLIŞ ×';
  card.append(yes,no,mark,text,sub);stage.append(card);
  const actions=document.createElement('div');actions.className='v856-actions';
  const yesBtn=document.createElement('button');yesBtn.type='button';yesBtn.className='v856-action true';yesBtn.innerHTML='<span>✓</span> DOĞRU';
  const noBtn=document.createElement('button');noBtn.type='button';noBtn.className='v856-action false';noBtn.innerHTML='<span>×</span> YANLIŞ';
  actions.append(noBtn,yesBtn);
  const tip=document.createElement('div');tip.className='v856-tf-tip';tip.textContent='Kaydırma eşiği kısa tutuldu; tek elle rahat kullanılabilir.';
  wrap.append(stage,actions,tip);area.append(wrap);
  const cta=area.querySelector('.template-action');if(cta){cta.style.display='none';cta.tabIndex=-1;cta.setAttribute('aria-hidden','true')}
  let locked=false,pointerId=null,startX=0,currentX=0;
  function answer(value,source){
   if(locked||document.getElementById('feedback')?.classList.contains('show'))return;locked=true;
   if(source==='swipe')swipes++;else taps++;
   yesBtn.disabled=noBtn.disabled=true;card.style.pointerEvents='none';
   const hidden=truthy(value)?trueBtn:falseBtn;
   const correct=norm(value)===norm(q.correct_answer);correct?correctAnswers++:wrongAnswers++;haptic(correct);
   const dir=truthy(value)?1:-1;
   if(correct){card.classList.add('resolved-correct');card.style.transform='translateX('+(dir*38)+'px) rotate('+(dir*4)+'deg) scale(1.015)'}
   else{card.classList.add('resolved-wrong');card.style.transform='translateX('+(dir*18)+'px) rotate('+(dir*2)+'deg)'}
   setTimeout(()=>{
    try{submitAnswer(value,hidden)}catch(err){console.error('DEEN true/false submit',err);return}
    let streak=0;try{streak=Number(session?.combo)||0}catch(_){}
    const title=document.getElementById('feedbackTitle');if(title)title.textContent=correct?(streak>=3?'🔥 '+streak+' SERİ':'✓ DOĞRU KARAR'):'Birlikte düzeltelim';
    if(correct&&streak>=2){const c=document.createElement('div');c.className='v856-combo';c.textContent=streak+' SERİ ✦';wrap.append(c);setTimeout(()=>c.remove(),800)}
    try{document.dispatchEvent(new CustomEvent('deen:true-false:answered',{detail:{version:VERSION,id:q.id||'',correct,value,source,streak}}))}catch(_){}
    if(correct)advanceTimer=setTimeout(()=>{const b=document.getElementById('continueBtn');if(b&&!b.disabled&&document.getElementById('feedback')?.classList.contains('show')){autoAdvanced++;b.click()}},980);
   },210);
  }
  yesBtn.onclick=()=>answer(String(trueBtn.dataset.value||(trueBtn.querySelector('.option-label')||trueBtn).textContent).trim(),'tap');
  noBtn.onclick=()=>answer(String(falseBtn.dataset.value||(falseBtn.querySelector('.option-label')||falseBtn).textContent).trim(),'tap');
  card.addEventListener('keydown',e=>{if(e.key==='ArrowRight'){e.preventDefault();yesBtn.click()}else if(e.key==='ArrowLeft'){e.preventDefault();noBtn.click()}});
  card.addEventListener('pointerdown',e=>{if(locked)return;pointerId=e.pointerId;startX=currentX=e.clientX;card.style.transition='none';try{card.setPointerCapture(pointerId)}catch(_){};e.preventDefault()});
  card.addEventListener('pointermove',e=>{if(pointerId!==e.pointerId||locked)return;currentX=e.clientX;const dx=Math.max(-125,Math.min(125,currentX-startX)),rot=dx/18;card.style.transform='translateX('+dx+'px) rotate('+rot+'deg)';card.classList.toggle('toward-yes',dx>24);card.classList.toggle('toward-no',dx<-24);e.preventDefault()});
  function release(e){if(pointerId!==e.pointerId||locked)return;const dx=currentX-startX;try{card.releasePointerCapture(pointerId)}catch(_){};pointerId=null;card.style.transition='';card.classList.remove('toward-yes','toward-no');if(dx>68)return yesBtn.click();if(dx<-68)return noBtn.click();card.style.transform='';e.preventDefault()}
  card.addEventListener('pointerup',release);card.addEventListener('pointercancel',e=>{if(pointerId===e.pointerId){pointerId=null;card.style.transition='';card.classList.remove('toward-yes','toward-no');card.style.transform=''}});
  return true;
 }
 function onBeforeRender(){clearTimeout(advanceTimer)}
 function onRendered(){queueMicrotask(decorate)}
 document.addEventListener('deen:question-rendering',onBeforeRender);
 document.addEventListener('deen:question-rendered',onRendered);
 window.DEEN_TRUE_FALSE_SWIPE={version:VERSION,build:BUILD,decorate,isTF,check:()=>({version:VERSION,build:BUILD,ready:true,rounds,swipes,taps,correctAnswers,wrongAnswers,autoAdvanced,active:!!document.querySelector('.v856-tf-wrap'),eventDriven:true})};
 document.documentElement.dataset.deenTrueFalse='ready';
})();


(()=>{
 if(window.__deenV855Fill)return;window.__deenV855Fill=true;
 const VERSION='9.9.63-FILL-EVENT-MINIGAME',BUILD='9963renderlifecycle1';
 const oldFill=typeof renderFillBlank==='function'?renderFillBlank:null;
 let rounds=0,attempts=0,misses=0,autoAdvanced=0,advanceTimer=0;
 const norm=v=>String(v??'').trim().toLocaleLowerCase('tr-TR').replace(/\s+/g,' ');
 function eligible(q){
  if(!q||!Array.isArray(q.options_tr)||q.options_tr.length<2)return false;
  try{if(typeof isFillBlankQuestion==='function'&&isFillBlankQuestion(q))return true}catch(_){}
  return q.type==='fill_blank'||q.question_type==='fill_blank'||['fill_blank','missing_word','cloze','gap_fill'].includes(q.activity_type);
 }
 function answers(q){const raw=q.correct_answer??q.answer??q.correct;return (Array.isArray(raw)?raw:[raw]).filter(x=>x!==undefined&&x!==null).map(String)}
 function isCorrect(q,value){const a=answers(q);return a.some(x=>norm(x)===norm(value))}
 function haptic(ok){try{if(navigator.vibrate)navigator.vibrate(ok?16:[10,22,10])}catch(_){}}
 function premiumFill(q,area){
  if(!eligible(q))return oldFill?.(q,area);
  clearTimeout(advanceTimer);rounds++;
  const frame=document.querySelector('.question-frame');frame?.classList.add('v855-fill-mode');
  const hint=document.getElementById('qType');if(hint)hint.textContent='Kelimeyi boşluğa sürükle ya da dokun.';
  const wrap=document.createElement('div');wrap.className='v855-fill-wrap';
  const slot=document.createElement('div');slot.className='v855-fill-slot';slot.setAttribute('role','button');slot.setAttribute('aria-label','Cevap boşluğu');slot.textContent='Doğru kelimeyi buraya getir';
  const bank=document.createElement('div');bank.className='v855-fill-bank';
  const help=document.createElement('div');help.className='v855-fill-help';help.innerHTML='<span>Dokun veya sürükle</span><b>'+q.options_tr.length+' SEÇENEK</b>';
  wrap.append(slot,bank,help);area.append(wrap);
  let finished=false,errors=0,dragChip=null,pointerChip=null;
  function pop(text,bad=false){wrap.querySelector('.v855-fill-pop')?.remove();const p=document.createElement('div');p.className='v855-fill-pop'+(bad?' bad':'');p.textContent=text;wrap.insertBefore(p,help);setTimeout(()=>p.remove(),650)}
  function finish(chip,value){
   if(finished)return;finished=true;chip.classList.add('correct-chip');slot.classList.add('correct');slot.textContent='';const a=document.createElement('span');a.className='v855-fill-answer';a.textContent=value;slot.append(a);bank.querySelectorAll('button').forEach(b=>b.disabled=true);haptic(true);pop('✓ BOŞLUK TAMAMLANDI');
   const perfect=errors===0;
   setTimeout(()=>{
    try{completeQuestion(perfect,q)}catch(err){console.error('DEEN fill complete',err);return}
    const title=document.getElementById('feedbackTitle');if(title)title.textContent=perfect?'✓ TEK SEFERDE DOĞRU':'Doğru kelimeyi buldun';
    try{document.dispatchEvent(new CustomEvent('deen:fill-blank:complete',{detail:{version:VERSION,id:q.id||'',correct:perfect,errors,answer:value}}))}catch(_){}
    if(perfect)advanceTimer=setTimeout(()=>{const btn=document.getElementById('continueBtn');if(btn&&!btn.disabled&&document.getElementById('feedback')?.classList.contains('show')){autoAdvanced++;btn.click()}},1050);
   },430);
  }
  function tryValue(chip){
   if(finished||!chip||chip.disabled)return;attempts++;const value=chip.dataset.value||chip.textContent.trim();
   if(isCorrect(q,value))return finish(chip,value);
   errors++;misses++;haptic(false);chip.classList.remove('wrong');void chip.offsetWidth;chip.classList.add('wrong');slot.classList.remove('drag-over');pop('BİR DAHA DENE',true);setTimeout(()=>chip.classList.remove('wrong'),330);
   try{document.dispatchEvent(new CustomEvent('deen:fill-blank:miss',{detail:{version:VERSION,id:q.id||'',errors,value}}))}catch(_){}
  }
  q.options_tr.forEach((value,idx)=>{
   const chip=document.createElement('button');chip.type='button';chip.className='v855-fill-chip';chip.textContent=String(value);chip.dataset.value=String(value);chip.draggable=true;chip.setAttribute('aria-label','Seçenek: '+String(value));
   chip.onclick=()=>tryValue(chip);
   chip.addEventListener('dragstart',e=>{if(finished)return e.preventDefault();dragChip=chip;chip.classList.add('dragging');try{e.dataTransfer.effectAllowed='move';e.dataTransfer.setData('text/plain',String(idx))}catch(_){}});
   chip.addEventListener('dragend',()=>{chip.classList.remove('dragging');slot.classList.remove('drag-over');dragChip=null});
   chip.addEventListener('pointerdown',e=>{if(finished||e.pointerType==='mouse')return;pointerChip=chip;chip.classList.add('dragging');try{chip.setPointerCapture(e.pointerId)}catch(_){};e.preventDefault()});
   chip.addEventListener('pointermove',e=>{if(pointerChip!==chip)return;const r=slot.getBoundingClientRect(),inside=e.clientX>=r.left&&e.clientX<=r.right&&e.clientY>=r.top&&e.clientY<=r.bottom;slot.classList.toggle('drag-over',inside);e.preventDefault()});
   const end=e=>{if(pointerChip!==chip)return;const r=slot.getBoundingClientRect(),inside=e.clientX>=r.left&&e.clientX<=r.right&&e.clientY>=r.top&&e.clientY<=r.bottom;try{chip.releasePointerCapture(e.pointerId)}catch(_){};pointerChip=null;chip.classList.remove('dragging');slot.classList.remove('drag-over');if(inside)tryValue(chip);e.preventDefault()};
   chip.addEventListener('pointerup',end);chip.addEventListener('pointercancel',e=>{if(pointerChip===chip){pointerChip=null;chip.classList.remove('dragging');slot.classList.remove('drag-over')}});
   bank.append(chip);
  });
  slot.addEventListener('dragover',e=>{if(!dragChip||finished)return;e.preventDefault();slot.classList.add('drag-over')});
  slot.addEventListener('dragleave',()=>slot.classList.remove('drag-over'));
  slot.addEventListener('drop',e=>{e.preventDefault();slot.classList.remove('drag-over');if(dragChip)tryValue(dragChip)});
  return true;
 }
 // v10.3.2: fill-blank rendering is owned by segment-09.
 // Keep the old v855 implementation only as a diagnostic compatibility bridge.
 function nativeFill(q,area){
  if(typeof oldFill==='function')return oldFill(q,area);
  return false;
 }
 function onBeforeRender(){
  clearTimeout(advanceTimer);
  document.querySelector('.question-frame')?.classList.remove('v855-fill-mode');
 }
 document.addEventListener('deen:question-rendering',onBeforeRender);
 window.DEEN_FILL_BLANK_MINIGAME={
  version:'10.3.2-CORE-BRIDGE',
  build:'9132v855retired1',
  render:nativeFill,
  eligible,
  check:()=>({
   version:'10.3.2-CORE-BRIDGE',
   build:'9132v855retired1',
   ready:typeof oldFill==='function',
   retired:true,
   owner:'segment-09',
   legacyActive:!!document.querySelector('.v855-fill-wrap'),
   coreActive:!!document.querySelector('#lesson .fill-choice-grid'),
   eventDriven:true
  })
 };
 document.documentElement.dataset.deenFillBlank='retired-core09';
})();


(()=>{
 if(window.__deenV854Sequence)return;window.__deenV854Sequence=true;
 const VERSION='9.9.63-SEQUENCE-EVENT-MINIGAME',BUILD='9963renderlifecycle1';
 const oldSequence=typeof renderSequence==='function'?renderSequence:null;
 let rounds=0,checks=0,misses=0,autoAdvanced=0,advanceTimer=0;
 const norm=v=>String(v??'').trim().toLocaleLowerCase('tr-TR').replace(/\s+/g,' ');
 const shuffle=a=>{const out=[...a];for(let i=out.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[out[i],out[j]]=[out[j],out[i]]}return out};
 function haptic(ok){try{if(navigator.vibrate)navigator.vibrate(ok?16:[10,24,10])}catch(_){}}
 function eligible(q){return !!q&&Array.isArray(q.items)&&Array.isArray(q.correct_order)&&q.correct_order.length>1&&(q.activity_type==='build_sequence'||q.type==='sequence'||q.question_type==='sequence')}
 function premiumSequence(q,area){
  if(!eligible(q))return oldSequence?.(q,area);
  clearTimeout(advanceTimer);rounds++;
  const frame=document.querySelector('.question-frame');frame?.classList.add('v854-sequence-mode');
  const hint=document.getElementById('qType');if(hint)hint.textContent='Kartları tutup sürükle · doğru sıraya yerleştir.';
  const expected=q.correct_order.map(String);
  let values=shuffle((q.items||expected).map(String));
  if(values.length===expected.length&&values.every((v,i)=>norm(v)===norm(expected[i]))&&values.length>1)[values[0],values[1]]=[values[1],values[0]];
  const wrap=document.createElement('div');wrap.className='v854-seq-wrap';
  const head=document.createElement('div');head.className='v854-seq-head';
  const list=document.createElement('div');list.className='v854-seq-list';
  const check=document.createElement('button');check.type='button';check.className='v854-seq-check';check.textContent='SIRAYI KONTROL ET';
  head.innerHTML='<span>Sürükleyerek sırala</span><b>'+values.length+' ADIM</b>';
  wrap.append(head,list,check);area.append(wrap);
  let finished=false,errors=0,dragEl=null,pointerId=null,startY=0,lastY=0;
  function current(){return [...list.querySelectorAll('.v854-seq-card')].map(x=>x.dataset.value||'')}
  function updateNums(){[...list.children].forEach((el,i)=>{el.querySelector('.v854-seq-num').textContent=String(i+1);el.classList.toggle('correct-pos',norm(el.dataset.value)===norm(expected[i]))})}
  function make(text){
   const b=document.createElement('button');b.type='button';b.className='v854-seq-card';b.dataset.value=text;b.draggable=true;
   const n=document.createElement('span');n.className='v854-seq-num';
   const t=document.createElement('span');t.textContent=text;
   const g=document.createElement('span');g.className='v854-seq-grip';g.textContent='≡';
   b.append(n,t,g);
   b.addEventListener('dragstart',e=>{if(finished)return e.preventDefault();dragEl=b;b.classList.add('dragging');try{e.dataTransfer.effectAllowed='move';e.dataTransfer.setData('text/plain',text)}catch(_){}});
   b.addEventListener('dragend',()=>{b.classList.remove('dragging');dragEl=null;list.querySelectorAll('.drop-target').forEach(x=>x.classList.remove('drop-target'));updateNums()});
   b.addEventListener('dragover',e=>{if(!dragEl||dragEl===b)return;e.preventDefault();b.classList.add('drop-target');const r=b.getBoundingClientRect(),after=e.clientY>r.top+r.height/2;list.insertBefore(dragEl,after?b.nextSibling:b);updateNums()});
   b.addEventListener('dragleave',()=>b.classList.remove('drop-target'));
   b.addEventListener('pointerdown',e=>{if(finished||e.pointerType==='mouse')return;pointerId=e.pointerId;dragEl=b;startY=lastY=e.clientY;b.classList.add('dragging');try{b.setPointerCapture(pointerId)}catch(_){};e.preventDefault()});
   b.addEventListener('pointermove',e=>{if(pointerId!==e.pointerId||dragEl!==b)return;lastY=e.clientY;const over=document.elementFromPoint(e.clientX,e.clientY)?.closest?.('.v854-seq-card');if(over&&over!==b&&over.parentElement===list){const r=over.getBoundingClientRect(),after=e.clientY>r.top+r.height/2;list.insertBefore(b,after?over.nextSibling:over);updateNums()}e.preventDefault()});
   const end=e=>{if(pointerId!==e.pointerId||dragEl!==b)return;try{b.releasePointerCapture(pointerId)}catch(_){};pointerId=null;dragEl=null;b.classList.remove('dragging');updateNums();if(Math.abs(lastY-startY)>6)try{navigator.vibrate?.(7)}catch(_){};e.preventDefault()};
   b.addEventListener('pointerup',end);b.addEventListener('pointercancel',end);
   return b;
  }
  values.forEach(v=>list.append(make(v)));updateNums();
  function pop(text,bad=false){wrap.querySelector('.v854-seq-pop')?.remove();const p=document.createElement('div');p.className='v854-seq-pop'+(bad?' bad':'');p.textContent=text;wrap.insertBefore(p,check);setTimeout(()=>p.remove(),650)}
  function finish(ok){
   if(finished)return;finished=true;list.querySelectorAll('button').forEach(b=>b.disabled=true);check.disabled=true;list.classList.add('correct');haptic(true);pop('✓ SIRA TAMAM');
   setTimeout(()=>{
    try{completeQuestion(ok,q)}catch(err){console.error('DEEN sequence complete',err);return}
    const title=document.getElementById('feedbackTitle');if(title)title.textContent=ok?'✓ SIRALAMA KUSURSUZ':'Sıralama tamamlandı';
    try{document.dispatchEvent(new CustomEvent('deen:sequence:complete',{detail:{version:VERSION,id:q.id||'',correct:ok,errors,steps:expected.length}}))}catch(_){}
    if(ok)advanceTimer=setTimeout(()=>{const btn=document.getElementById('continueBtn');if(btn&&!btn.disabled&&document.getElementById('feedback')?.classList.contains('show')){autoAdvanced++;btn.click()}},1050);
   },430)
  }
  check.onclick=()=>{
   if(finished)return;checks++;
   const got=current(),ok=got.length===expected.length&&expected.every((x,i)=>norm(x)===norm(got[i]));
   if(ok)return finish(errors===0);
   errors++;misses++;haptic(false);list.classList.remove('wrong');void list.offsetWidth;list.classList.add('wrong');pop('SIRA HENÜZ DOĞRU DEĞİL',true);setTimeout(()=>list.classList.remove('wrong'),340);
   try{document.dispatchEvent(new CustomEvent('deen:sequence:miss',{detail:{version:VERSION,id:q.id||'',errors}}))}catch(_){}
  };
  return true;
 }
 try{window.renderSequence=premiumSequence;renderSequence=premiumSequence}catch(_){window.renderSequence=premiumSequence}
 function onBeforeRender(){
  clearTimeout(advanceTimer);
  document.querySelector('.question-frame')?.classList.remove('v854-sequence-mode');
 }
 document.addEventListener('deen:question-rendering',onBeforeRender);
 window.DEEN_SEQUENCE_MINIGAME={version:VERSION,build:BUILD,render:premiumSequence,eligible,check:()=>({version:VERSION,build:BUILD,ready:true,rounds,checks,misses,autoAdvanced,active:!!document.querySelector('.v854-seq-wrap'),eventDriven:true})};
 document.documentElement.dataset.deenSequence='ready';
})();

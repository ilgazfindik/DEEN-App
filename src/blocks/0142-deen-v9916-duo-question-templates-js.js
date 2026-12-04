
(()=>{
 if(window.__deenV9916DuoTemplates)return;window.__deenV9916DuoTemplates=true;
 const VERSION='9.9.16-DUO-TEMPLATES';
 const SPEAK_TYPES=new Set(['speaking','speak','speaking_repeat','recitation_repeat']);

 const qNow=()=>session?.questions?.[session?.index];
 const frame=()=>document.querySelector('#lesson .question-frame');
 const area=()=>document.getElementById('answerArea');

 function titleFor(q){
   if(!q)return 'Soruyu cevapla';
   const t=q.activity_type;
   if(t==='matching')return 'Eşleşen çiftleri bul';
   if(t==='fill_blank')return 'Cümleyi tamamla';
   if(t==='listening_select'||t==='listening_meaning')return 'Dinle ve cevapla';
   if(SPEAK_TYPES.has(t))return 'Bu cümleyi söyle';
   if(t==='build_sequence')return 'Doğru sıraya koy';
   if(t==='true_false'||t==='speed_review')return 'Doğru mu, yanlış mı?';
   return 'Doğru cevabı seç';
 }

 function companionEmoji(){
   try{return window.DEEN_COMPANION?.current?.()?.emoji||'🦉'}catch(e){return '🦉'}
 }

 function setClass(q){
   const f=frame();if(!f)return;
   f.classList.remove('deen-template-match','deen-template-fill','deen-template-listen','deen-template-speak','deen-template-choice');
   if(q?.activity_type==='matching')f.classList.add('deen-template-match');
   else if(q?.activity_type==='fill_blank')f.classList.add('deen-template-fill');
   else if(q?.activity_type==='listening_select'||q?.activity_type==='listening_meaning')f.classList.add('deen-template-listen');
   else if(SPEAK_TYPES.has(q?.activity_type))f.classList.add('deen-template-speak');
   else f.classList.add('deen-template-choice');
 }

 function chrome(q){
   const f=frame();if(!f)return;
   let title=f.querySelector('.v9916-task-title');
   if(!title){
     title=document.createElement('h2');
     title.className='v9916-task-title';
     const exit=document.getElementById('v9914ExitLesson');
     const progress=document.getElementById('v9914MiniProgress');
     if(progress?.nextSibling)f.insertBefore(title,progress.nextSibling);
     else if(exit?.nextSibling)f.insertBefore(title,exit.nextSibling);
     else f.prepend(title);
   }
   title.textContent=titleFor(q);

   let energy=document.getElementById('v9916MiniEnergy');
   if(!energy){
     energy=document.createElement('div');
     energy.id='v9916MiniEnergy';
     energy.setAttribute('aria-label','Enerji');
     f.prepend(energy);
   }
   const value=state?.premium?'∞':Math.max(0,Number(state?.energy)||0);
   energy.innerHTML='<i>♥</i><span>'+value+'</span>';
 }

 function decorateMatch(q){
   const a=area();if(!a)return;
   a.querySelectorAll('.match-column-title,.matching-progress').forEach(el=>el.setAttribute('aria-hidden','true'));
   [...a.querySelectorAll('.match-left')].forEach((b,i)=>b.style.gridRow=String(i+1));
   [...a.querySelectorAll('.match-right')].forEach((b,i)=>b.style.gridRow=String(i+1));
 }

 function decorateFill(q){
   const a=area();if(!a)return;
   a.querySelectorAll('.fill-choice').forEach(b=>{
     const badge=b.querySelector('.fill-choice-badge');if(badge)badge.setAttribute('aria-hidden','true');
   });
 }

 function decorateListen(q){
   const f=frame(),a=area();if(!f||!a)return;
   const original=document.getElementById('questionText');
   original?.classList.add('v9916-original-hidden');
   a.querySelectorAll('.v9916-listen-top,.v9916-listen-question').forEach(x=>x.remove());

   const audio=a.querySelector('.audio-panel');
   if(audio){
     const row=document.createElement('div');row.className='v9916-listen-top';
     const avatar=document.createElement('div');avatar.className='v9916-listen-avatar';avatar.textContent=companionEmoji();avatar.setAttribute('aria-hidden','true');
     row.append(avatar,audio);

     const nativeAudio=audio.querySelector('audio');
     if(nativeAudio){
       const slow=document.createElement('button');slow.type='button';slow.className='v9916-slow';slow.textContent='YAVAŞ';
       slow.onclick=()=>{nativeAudio.playbackRate=.75;try{nativeAudio.currentTime=0;nativeAudio.play()}catch(e){}};
       audio.append(slow);
     }
     a.prepend(row);
   }

   const prompt=document.createElement('div');prompt.className='v9916-listen-question';prompt.textContent=q?.question_tr||'Dinlediğine göre doğru cevabı seç.';
   const firstChoice=a.querySelector('.options,.mc-standard,.v710-listen-options,.option');
   if(firstChoice&&firstChoice.parentElement===a)a.insertBefore(prompt,firstChoice);else a.append(prompt);
 }

 function skipUnscored(){
   if(!session?.questions?.length)return;
   session.questions.splice(session.index,1);
   if(session.index>=session.questions.length){
     if(typeof showResult==='function')showResult();
   }else{
     renderQuestion();
   }
 }

 function renderSpeak(q){
   const a=area(),original=document.getElementById('questionText');if(!a)return;
   original?.classList.add('v9916-original-hidden');
   a.innerHTML='';
   const target=String(q?.speak_text||q?.correct_answer||q?.question_tr||'').trim();

   const row=document.createElement('div');row.className='v9916-speak-row';
   const avatar=document.createElement('div');avatar.className='v9916-speak-avatar';avatar.textContent=companionEmoji();
   const bubble=document.createElement('div');bubble.className='v9916-speech-bubble';bubble.textContent=target;
   row.append(avatar,bubble);

   const mic=document.createElement('button');mic.type='button';mic.className='v9916-mic';mic.innerHTML='🎙 &nbsp; KONUŞ';
   const skip=document.createElement('button');skip.type='button';skip.className='v9916-skip-speak';skip.textContent='Şimdi konuşamıyorum';
   skip.onclick=skipUnscored;

   mic.onclick=()=>{
     const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
     if(!SR){
       mic.textContent='Bu tarayıcı konuşma tanımayı desteklemiyor';
       setTimeout(()=>mic.innerHTML='🎙 &nbsp; KONUŞ',1600);
       return;
     }
     const rec=new SR();
     rec.lang=q?.speech_lang||'tr-TR';rec.interimResults=false;rec.maxAlternatives=1;
     mic.disabled=true;mic.textContent='Dinliyorum…';
     rec.onresult=e=>{
       const heard=String(e.results?.[0]?.[0]?.transcript||'').trim();
       mic.disabled=false;mic.textContent=heard?'Duyulan: '+heard:'Tekrar dene';
       if(heard){
         const note=document.createElement('div');note.className='v9916-listen-question';note.textContent='Telaffuz alıştırması tamamlandı. Bu aktivite şu aşamada puanlanmıyor.';
         a.insertBefore(note,skip);
         skip.textContent='Devam et';
       }
     };
     rec.onerror=()=>{mic.disabled=false;mic.innerHTML='🎙 &nbsp; TEKRAR DENE'};
     try{rec.start()}catch(e){mic.disabled=false}
   };

   a.append(row,mic,skip);
 }

 function apply(){
   const q=qNow(),f=frame();if(!q||!f)return;
   document.getElementById('questionText')?.classList.remove('v9916-original-hidden');
   setClass(q);chrome(q);
   if(q.activity_type==='matching')decorateMatch(q);
   else if(q.activity_type==='fill_blank')decorateFill(q);
   else if(q.activity_type==='listening_select'||q.activity_type==='listening_meaning')decorateListen(q);
   else if(SPEAK_TYPES.has(q.activity_type))renderSpeak(q);
   try{window.DEEN_CLEAN_LESSON?.apply?.()}catch(e){}
   try{window.DEEN_MOBILE_LESSON?.fit?.()}catch(e){}
 }

 document.addEventListener('deen:question-rendered',event=>{
  if(!window.DEEN_RUNTIME_SCHEDULE?.question?.('v9916',event?.detail,apply,{"raf":true,"delays":[70]}))apply();
 });
 document.addEventListener('deen:question-graded',event=>{
  if(!window.DEEN_RUNTIME_SCHEDULE?.question?.('v9916',event?.detail,apply,{"raf":false,"delays":[0]}))apply();
 });

 window.DEEN_QUESTION_TEMPLATES={
   version:VERSION,
   apply,
   titleFor,
   supported:['matching','fill_blank','listening_select','listening_meaning','speaking'],
   snapshot:()=>({
     type:qNow()?.activity_type||null,
     template:[...frame()?.classList||[]].find(x=>x.startsWith('deen-template-'))||null,
     title:frame()?.querySelector('.v9916-task-title')?.textContent||null,
     energy:document.getElementById('v9916MiniEnergy')?.textContent||null
   })
 };
 setTimeout(apply,600);
})();

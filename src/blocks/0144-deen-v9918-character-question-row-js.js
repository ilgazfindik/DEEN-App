
(()=>{
 if(window.__deenV9918CharacterQuestionRow)return;window.__deenV9918CharacterQuestionRow=true;
 const VERSION='9.9.18-CHARACTER-QUESTION';
 const TYPES=new Set([
   'multiple_choice','scenario','missing_item','error_spotting','progressive_recall',
   'true_false','speed_review','listening_select','listening_meaning','next_word','fill_blank'
 ]);
 const qNow=()=>session?.questions?.[session?.index]||null;
 const frame=()=>document.querySelector('#lesson .question-frame');
 const area=()=>document.getElementById('answerArea');

 function companion(){
   try{
     const c=window.DEEN_COMPANION?.current?.();
     if(c?.emoji)return c.emoji;
   }catch(e){}
   const id=String(state?.profile?.companion||'').toLowerCase();
   return ({lion:'🦁',wolf:'🐺',owl:'🦉',turtle:'🐢',eagle:'🦅',cat:'🐈'})[id]||'🦉';
 }

 function listening(q){
   const t=String(q?.activity_type||'');
   return t==='listening_select'||t==='listening_meaning';
 }

 function clear(){
   const f=frame();
   f?.classList.remove('deen-character-question-mode');
   f?.querySelector('.deen-character-question-row')?.remove();
 }

 function audioTrigger(){
   const panel=document.querySelector('#lesson .audio-panel');
   if(!panel)return null;
   const audio=panel.querySelector('audio');
   const play=panel.querySelector('button,.audio-play');
   return ()=>{
     if(audio){
       try{audio.currentTime=0;audio.play()}catch(e){}
       return;
     }
     if(play){
       try{play.click()}catch(e){}
     }
   };
 }

 function mount(q){
   const f=frame(),a=area();
   if(!f||!a||!q)return;
   const type=String(q.activity_type||'');
   if(!TYPES.has(type)){clear();return}

   f.classList.add('deen-character-question-mode');
   f.querySelector('.deen-character-question-row')?.remove();

   const row=document.createElement('div');
   row.className='deen-character-question-row';

   const avatar=document.createElement('div');
   avatar.className='deen-character-question-avatar';
   avatar.textContent=companion();
   avatar.setAttribute('aria-hidden','true');

   const bubble=document.createElement('div');
   bubble.className='deen-character-question-bubble';

   const text=document.createElement('div');
   text.className='deen-character-question-text';
   let questionText=String(q.question_tr||q.prompt_tr||q.question||'').trim();
   if(type==='fill_blank')questionText=questionText.replace(/^\s*Boşluğu\s+tamamla\s*:\s*/i,'');
   text.textContent=questionText;
   bubble.appendChild(text);

   if(listening(q)){
     const trigger=audioTrigger();
     if(trigger){
       const b=document.createElement('button');
       b.type='button';
       b.className='deen-character-question-audio';
       b.textContent='🔊';
       b.setAttribute('aria-label','Dinle');
       b.title='Dinle';
       b.onclick=e=>{e.preventDefault();e.stopPropagation();trigger()};
       bubble.appendChild(b);
     }
   }

   row.append(avatar,bubble);
   f.insertBefore(row,a);
 }

 function apply(){
   const q=qNow();
   if(!q){clear();return}
   mount(q);
   try{window.DEEN_CLEAN_LESSON?.apply?.()}catch(e){}
   try{window.DEEN_MOBILE_LESSON?.fit?.()}catch(e){}
 }

 document.addEventListener('deen:question-rendered',event=>{
  if(!window.DEEN_RUNTIME_SCHEDULE?.question?.('v9918',event?.detail,apply,{"raf":true,"delays":[60]}))apply();
 });
 document.addEventListener('deen:question-graded',event=>{
  /*
    Do not rebuild the question row after grading. mount() removes the whole
    row, which also destroys the runtime companion <img>. The question has not
    changed here, so preserve the existing DOM and only repair if the row is
    genuinely missing.
  */
  const preserve=()=>{
    const f=frame();
    const row=f?.querySelector('.deen-character-question-row');
    if(!row)return apply();
    f.classList.add('deen-character-question-mode');
    try{window.DEEN_MOBILE_LESSON?.fit?.()}catch(e){}
    return true;
  };
  if(!window.DEEN_RUNTIME_SCHEDULE?.question?.('v9918-grade-preserve',event?.detail,preserve,{"raf":true,"delays":[80]}))requestAnimationFrame(preserve);
 });

 window.DEEN_CHARACTER_QUESTION={
   version:VERSION,
   apply,
   supported:[...TYPES],
   snapshot:()=>({
     type:qNow()?.activity_type||null,
     active:!!frame()?.classList.contains('deen-character-question-mode'),
     question:frame()?.querySelector('.deen-character-question-text')?.textContent||null,
     character:frame()?.querySelector('.deen-character-question-avatar')?.textContent||null
   })
 };
 setTimeout(apply,700);
})();


(()=>{
 if(window.__deenV9914UltraCleanLesson)return;window.__deenV9914UltraCleanLesson=true;
 const VERSION='9.9.14-ULTRA-CLEAN-LESSON';
 const mobile=()=>true;

 function questionProgress(){
   const total=Math.max(1,Number(session?.questions?.length)||1);
   const index=Math.max(0,Number(session?.index)||0);
   return Math.min(100,Math.max(0,((index+1)/total)*100));
 }
 function mountControls(){
   if(!mobile())return;
   const frame=document.querySelector('#lesson .question-frame');
   if(!frame)return;
   let exit=document.getElementById('v9914ExitLesson');
   if(!exit){
     exit=document.createElement('button');
     exit.id='v9914ExitLesson';
     exit.type='button';
     exit.innerHTML='‹';
     exit.setAttribute('aria-label',window.DEEN_ARABIC_UI?.active?.()?'اخرج من الدرس':'Dersten çık');
     exit.title=window.DEEN_ARABIC_UI?.active?.()?'اخرج من الدرس':'Dersten çık';
     exit.onclick=e=>{e.preventDefault();e.stopPropagation();try{closeLesson()}catch(_){window.closeLesson?.()}};
   }
   if(exit.parentElement!==frame)frame.prepend(exit);

   let prog=document.getElementById('v9914MiniProgress');
   if(!prog){
     prog=document.createElement('div');
     prog.id='v9914MiniProgress';
     prog.setAttribute('aria-label',window.DEEN_ARABIC_UI?.active?.()?'تقدّم الدرس':'Ders ilerlemesi');
     prog.innerHTML='<i></i>';
   }
   if(prog.parentElement!==frame)frame.prepend(prog);
   const pct=questionProgress();
   prog.querySelector('i')?.style.setProperty('width',pct+'%');
   prog.setAttribute('aria-valuenow',String(Math.round(pct)));
 }

 function simplifyCopy(){
   if(!mobile())return;
   document.querySelectorAll('#lesson .v730-presenter').forEach(el=>el.style.display='none');
   document.querySelectorAll('#lesson .v5-term').forEach(el=>el.style.display='none');

   const strong=document.querySelector('#lesson .audio-copy strong');
   if(strong)strong.textContent='Dinle';

   document.querySelectorAll('#lesson .v5-source summary').forEach(s=>{
     s.setAttribute('aria-label','Kaynak ve içerik notu');
     s.title='Kaynak ve içerik notu';
   });
 }

 function clean(){
   if(!mobile())return;
   mountControls();
   simplifyCopy();
   try{window.DEEN_MOBILE_LESSON?.fit?.()}catch(e){}
 }

 document.addEventListener('deen:question-rendered',event=>{
  if(!window.DEEN_RUNTIME_SCHEDULE?.question?.('v9914',event?.detail,clean,{"raf":false,"delays":[0,70]}))clean();
 });
 document.addEventListener('deen:question-graded',event=>{
  if(!window.DEEN_RUNTIME_SCHEDULE?.question?.('v9914',event?.detail,clean,{"raf":false,"delays":[0]}))clean();
 });

 window.DEEN_CLEAN_LESSON={
   version:VERSION,
   apply:clean,
   snapshot:()=>({
     mobile:mobile(),
     headerVisible:getComputedStyle(document.querySelector('#lesson .lesson-head')||document.body).display!=='none',
     exitInsideCard:document.getElementById('v9914ExitLesson')?.parentElement?.classList?.contains('question-frame')||false,
     presenterVisible:!!document.querySelector('#lesson .v730-presenter')&&getComputedStyle(document.querySelector('#lesson .v730-presenter')).display!=='none',
     sourceCompact:!!document.querySelector('#lesson .v5-source summary')
   })
 };
 setTimeout(clean,500);
})();


(()=>{
 if(window.__deenV1014MatchingGeometry)return;window.__deenV1014MatchingGeometry=true;
 const apply=()=>{
   const f=document.querySelector('#lesson .question-frame.v1013-match-ref');
   if(!f)return false;
   const count=f.querySelectorAll('.match-left').length;
   f.classList.toggle('v1014-three-pairs',count===3);
   f.classList.toggle('v1014-four-pairs',count===4);
   /* Explicitly undo legacy fit residue if it ran before the matching decorator. */
   f.style.transform='';
   f.style.width='100%';
   f.style.maxWidth='none';
   document.getElementById('lesson')?.classList.remove('v9913-fitted');
   return true;
 };
 const schedule=()=>[0,80,180,320].forEach(ms=>setTimeout(()=>{try{apply()}catch(_){}},ms));
 document.addEventListener('deen:question-rendered',schedule);
 document.addEventListener('deen:question-graded',schedule);
 window.DEEN_MATCHING_GEOMETRY={version:'10.1.4',apply};
})();

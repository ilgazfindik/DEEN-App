
/* DEEN v5.2.0 — additive gameplay-feel layer. No question data or Learn layout mutation. */
window.DEEN_GAMEPLAY_FEEL_VERSION='5.2.0';

(function(){
 const qs=(s,r=document)=>r.querySelector(s), qsa=(s,r=document)=>[...r.querySelectorAll(s)];
 const oldAnswer=DEENFeel.answer;
 DEENFeel.answer=function(correct,q){
   oldAnswer(correct,q);
   const frame=qs('.question-frame'), area=$('answerArea');
   if(frame){
     DEENFeel.classes(frame,correct?'gf520-frame-correct':'gf520-frame-wrong','question',correct?315:265);
   }
   if(correct&&!motionOff()){
     const target=area?.querySelector('.option.selected')||area?.querySelector('.fill-choice.selected')||area?.querySelector('input')||area?.querySelector('.sequence-zone')||area?.querySelector('.match-grid')||frame;
     if(target){
       const host=target.tagName==='INPUT'?(target.parentElement||frame):target;
       const ring=document.createElement('span');ring.className='gf520-answer-ring'+(session?.combo>=5?' gold':'');ring.setAttribute('aria-hidden','true');host.append(ring);
       const b1=document.createElement('i'),b2=document.createElement('i');b1.className='gf520-bolt left'+(session?.combo>=5?' gold':'');b2.className='gf520-bolt right'+(session?.combo>=5?' gold':'');host.append(b1,b2);
       const remove=()=>{ring.remove();b1.remove();b2.remove()};DEENFeel.cleanup('question',remove);DEENFeel.later('question',remove,300);
     }
   }
   const combo=session?.combo||0;
   if(correct&&[3,5,7].includes(combo)&&!motionOff()){
     qs('.gf520-combo-milestone')?.remove();const t=document.createElement('div');t.className='gf520-combo-milestone'+(combo>=5?' gold':'');
     t.textContent=combo===3?'3 doğru seri':combo===5?'5 doğru seri · Harika ilerleme':'7 doğru seri · Güçlü seri';t.setAttribute('role','status');$('lesson').append(t);
     const rm=()=>t.remove();DEENFeel.cleanup('question',rm);DEENFeel.later('question',rm,700);
   }
 };

 // Faster but visibly smooth question hand-off with spam guard inherited from v5.1.x.
 // The engine's own nextQuestion (its transition wrapper) is replaced, not wrapped: this hand-off calls the base step.
 const baseNext=(typeof nextQuestionBase==='function'?nextQuestionBase:nextQuestion);
 nextQuestion=function(){
   if(!session||session.committed||session.gf520Advancing||session.answeredIndex!==session.index)return;
   const s=session,index=s.index;s.gf520Advancing=true;$('continueBtn').disabled=true;
   const frame=qs('.question-frame');
   const advance=()=>{
     if(session!==s||s.index!==index){s.gf520Advancing=false;return}
     frame?.classList.remove('gf520-question-out');
     baseNext();
     s.gf520Advancing=false;
     if(session===s&&!s.committed){const nf=qs('.question-frame');if(!motionOff()){nf?.classList.add('gf520-question-in');DEENFeel.later('transition',()=>nf?.classList.remove('gf520-question-in'),195)}}
   };
   if(motionOff()){advance();return}
   frame?.classList.add('gf520-question-out');
   DEENFeel.later('transition',advance,145);
 };

 // Result-only visual polish. Underlying XP/state logic stays untouched.
 const oldFeelResult=DEENFeel.result;
 DEENFeel.result=function(pct,xp,isFinal){
   oldFeelResult(pct,xp,isFinal);
   const rv=$('resultView');if(!rv)return;
   rv.classList.add('gf520-result-stage');DEENFeel.later('result',()=>rv.classList.remove('gf520-result-stage'),380);
   qs('.gf520-perfect-label',rv)?.remove();
   if(pct===100&&!isFinal){const badge=document.createElement('div');badge.className='gf520-perfect-label';badge.textContent=session?.wasCompleted?'✦ KUSURSUZ PEKİŞTİRME':'✦ KUSURSUZ DERS';$('resultTitle').before(badge)}
 };

 // Old-theme stage complete: animate node + side card + path + next pair.
 animatePath=function(e,finish){
   const node=$('slot-'+e.id),card=qs('[data-stage-card="'+e.id+'"]'),link=$('link-'+e.id),next=e.next?$('slot-'+e.next):null,nextCard=e.next?qs('[data-stage-card="'+e.next+'"]'):null;
   if(!node||motionOff()){if(e.next)sound('unlock');finish();return}
   DEENFeel.end('path');node.scrollIntoView({block:'center',behavior:'smooth'});
   node.classList.add('gf520-stage-done');card?.classList.add('gf520-card-sweep');link?.classList.add('gf520-route-light');
   DEENFeel.particles(node,e.perfect?7:4,'path',e.perfect?'gold':'teal',620);DEENFeel.haptic('complete');
   const skip=document.createElement('button');skip.className='lp-skip';skip.textContent='Animasyonu atla';$('phone').append(skip);
   let once=false;const clean=()=>{node.classList.remove('gf520-stage-done');card?.classList.remove('gf520-card-sweep');link?.classList.remove('gf520-route-light');next?.classList.remove('gf520-next-node');nextCard?.classList.remove('gf520-next-card');qs('.gf520-unlock-toast')?.remove();skip.remove()};
   const done=()=>{if(once)return;once=true;DEENFeel.end('path');clean();finish()};celebrationFinish=done;skip.onclick=done;
   if(e.next){
     DEENFeel.later('path',()=>{next?.classList.add('gf520-next-node');nextCard?.classList.add('gf520-next-card');const toast=document.createElement('div');toast.className='gf520-unlock-toast';toast.textContent='YENİ DERS AÇILDI';toast.setAttribute('role','status');$('phone').append(toast);sound('unlock')},650);
   }
   DEENFeel.later('path',done,e.next?1850:1100);
 };

 // Unit completion: sequential wave across the already-restored seven nodes/cards, then ceremony.
 animateUnit=function(e,finish){
   const unit=$('v5Unit'+Number(e.unit.slice(1)));if(!unit||motionOff()){finish();return}
   unit.scrollIntoView({block:'start',behavior:'smooth'});unit.classList.add('gf520-unit-wave');
   const nodes=qsa('.lp-node',unit),cards=qsa('.deen-stage-card',unit),links=qsa('.lp-link',unit);
   const skip=document.createElement('button');skip.className='lp-skip';skip.textContent='Animasyonu atla';$('phone').append(skip);
   let once=false;const clean=()=>{unit.classList.remove('gf520-unit-wave');nodes.forEach(n=>n.classList.remove('gf520-unit-node-wave'));cards.forEach(c=>c.classList.remove('gf520-unit-card-wave'));links.forEach(l=>l.classList.remove('gf520-unit-link-wave'));skip.remove()};
   const done=()=>{if(once)return;once=true;DEENFeel.end('unit');clean();finish()};celebrationFinish=done;skip.onclick=done;
   nodes.forEach((node,i)=>DEENFeel.later('unit',()=>{node.classList.add('gf520-unit-node-wave');cards[i]?.classList.add('gf520-unit-card-wave');if(i>0)links[i-1]?.classList.add('gf520-unit-link-wave')},i*115));
   DEENFeel.later('unit',done,Math.max(1450,nodes.length*115+620));
 };

 // Reward medal gets a little more tactile reveal; queue/state remains the same.
 const oldRun=runCelebrations;
 runCelebrations=function(){
   oldRun();
   DEENFeel.later('notice',()=>{const medal=qs('.gf-reward-medal');if(medal&&!medal.classList.contains('gf520-reward-pop'))medal.classList.add('gf520-reward-pop')},25);
 };

 // Extend non-visible developer harness; no progression mutation.
 document.addEventListener('click',e=>{const b=e.target.closest?.('#resultContinueBtn,#gfRetryBtn,.feedback .btn');if(b&&!b.disabled)sound('click')},{capture:true});

 if(window.DEEN_GAMEFEEL_TEST){
   window.DEEN_GAMEFEEL_TEST.version='5.2.0';
   window.DEEN_GAMEFEEL_TEST.snapshot=()=>({
     version:window.DEEN_GAMEPLAY_FEEL_VERSION,
     theme:{nodes:qsa('.deen-old-node').length,cards:qsa('.deen-stage-card').length},
     sound:DEENSound.diagnostics(),effects:DEENFeel.diagnostics(),
     queue:celebrationQueue.map(e=>e.type),active:activeCelebration?.type||null,
     reduced:motionOff(),soundEnabled:!!state.settings.sound,hapticEnabled:!!state.settings.haptic
   });
 }
})();

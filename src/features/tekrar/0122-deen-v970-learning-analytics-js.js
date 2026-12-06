
(()=>{
 if(window.__deenV970LearningAnalytics)return;window.__deenV970LearningAnalytics=true;
 const VERSION='9.7.0-LEARNING-ANALYTICS',BUILD='970analytics1',MAX_HISTORY=400,MAX_MS=10*60*1000;
 let recorded=0,reordered=0,lastAudit=null,lastError='';
 const safe=o=>o&&typeof o==='object'&&!Array.isArray(o)?o:{};
 const clamp=(n,a,b)=>Math.max(a,Math.min(b,Number(n)||0));
 const esc970=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 function qById(id){try{return QMAP?.get?.(id)||QUESTIONS?.find?.(q=>q.id===id)||null}catch(_){return null}}
 function currentQuestion(){try{return session?.questions?.[session.index]||null}catch(_){return null}}
 function profile(){return state?.learningProfile||'adult'}
 function activity(q){return String(q?.activity_type||q?.question_type||q?.type||'question')}
 function activityLabel(t){return ({multiple_choice:'Çoktan seçmeli',choice_cards:'Kart seçimi',card_choice:'Kart seçimi',matching:'Eşleştirme',match:'Eşleştirme',fill_blank:'Boşluk doldurma',true_false:'Doğru / yanlış',binary:'Doğru / yanlış',rapid_recall:'Hızlı hatırlama',sequence:'Sıralama',drag_match:'Sürükle eşleştir',word_builder:'Kelime kurma',word_choice:'Kelime seçimi',typed_recall:'Yazarak hatırlama',branch_scenario:'Senaryo',bug_hunt:'Hata bulma',listen_pick:'Dinle ve seç'})[t]||t.replaceAll('_',' ')}
 function ensure(s=state){
  if(!s||typeof s!=='object')return null;
  const a=s.questionAnalytics=safe(s.questionAnalytics);a.version=2;a.items=safe(a.items);a.history=Array.isArray(a.history)?a.history.slice(-MAX_HISTORY):[];a.startedAt=Number(a.startedAt)||Date.now();
  if(!a.seededFromReview){
   for(const [id,r0] of Object.entries(s.reviewSchedule||{})){
    const r=safe(r0),attempts=Math.max(0,(Number(r.correctCount)||0)+(Number(r.wrongCount)||0));if(!attempts)continue;const q=qById(id),x=a.items[id]=safe(a.items[id]);
    x.id=id;x.stageId=x.stageId||q?.stage_id||'';x.unit=x.unit||q?.stage_id?.slice?.(0,3)||'';x.topic=x.topic||q?.topic||q?.stage_title||'';x.concept=x.concept||q?.concept_id||'';x.activity=x.activity||activity(q);x.difficulty=x.difficulty||q?.difficulty||'';
    if(!x.attempts){x.attempts=attempts;x.correct=Number(r.correctCount)||0;x.wrong=Number(r.wrongCount)||0;x.lastSeen=Number(r.lastSeen)||0;x.firstSeenCorrect=null;x.totalMs=0;x.timedAttempts=0;x.reviewAttempts=attempts;x.lessonAttempts=0;x.correctStreak=Array.isArray(r.recent)?r.recent.slice().reverse().findIndex(v=>!v):-1;if(x.correctStreak<0)x.correctStreak=Array.isArray(r.recent)?r.recent.length:0;x.maxCorrectStreak=x.correctStreak;x.profiles={};x.recent=Array.isArray(r.recent)?r.recent.slice(-8):[]}
   }
   a.seededFromReview=true;
  }
  s.stateVersion=Math.max(21,Number(s.stateVersion)||0);return a;
 }
 function itemFor(q){const a=ensure(),id=String(q?.id||'');if(!id)return null;const x=a.items[id]=safe(a.items[id]);x.id=id;x.stageId=q?.stage_id||x.stageId||'';x.unit=q?.stage_id?.slice?.(0,3)||x.unit||'';x.topic=q?.topic||q?.stage_title||x.topic||'';x.concept=q?.concept_id||x.concept||'';x.activity=activity(q);x.difficulty=q?.difficulty||x.difficulty||'';x.attempts=Number(x.attempts)||0;x.correct=Number(x.correct)||0;x.wrong=Number(x.wrong)||0;x.totalMs=Number(x.totalMs)||0;x.timedAttempts=Number(x.timedAttempts)||0;x.reviewAttempts=Number(x.reviewAttempts)||0;x.lessonAttempts=Number(x.lessonAttempts)||0;x.correctStreak=Number(x.correctStreak)||0;x.maxCorrectStreak=Number(x.maxCorrectStreak)||0;x.profiles=safe(x.profiles);x.recent=Array.isArray(x.recent)?x.recent.slice(-8):[];return x}
 function shown(q=currentQuestion()){
  if(!q||!session)return false;const key=String(session.index)+'|'+q.id;session.__v970Shown={key,id:q.id,index:session.index,at:Date.now()};return true;
 }
 function record(correct,q=currentQuestion(),elapsed=null){
  if(!q||!session)return false;const key=String(session.index)+'|'+q.id;session.__v970Recorded=safe(session.__v970Recorded);if(session.__v970Recorded[key])return false;session.__v970Recorded[key]=true;
  const x=itemFor(q),a=ensure();if(!x||!a)return false;const now=Date.now(),ms=elapsed==null?null:clamp(elapsed,250,MAX_MS),first=x.attempts===0;
  x.attempts++;if(correct)x.correct++;else x.wrong++;x.lastSeen=now;x.lastCorrect=!!correct;x.firstSeenCorrect=first?!!correct:x.firstSeenCorrect;x.correctStreak=correct?x.correctStreak+1:0;x.maxCorrectStreak=Math.max(x.maxCorrectStreak,x.correctStreak);x.recent=[...x.recent,correct?1:0].slice(-8);
  if(ms!=null&&Number.isFinite(ms)){x.totalMs+=ms;x.timedAttempts++;x.lastMs=ms;if(correct)x.fastestCorrectMs=x.fastestCorrectMs?Math.min(x.fastestCorrectMs,ms):ms}
  const isReview=!!session.review;if(isReview)x.reviewAttempts++;else x.lessonAttempts++;const pk=profile();const p=x.profiles[pk]=safe(x.profiles[pk]);p.attempts=(Number(p.attempts)||0)+1;p.correct=(Number(p.correct)||0)+(correct?1:0);p.wrong=(Number(p.wrong)||0)+(correct?0:1);
  const event={at:now,id:q.id,stageId:q.stage_id||'',unit:q.stage_id?.slice?.(0,3)||'',concept:q.concept_id||'',topic:q.topic||q.stage_title||'',activity:activity(q),difficulty:q.difficulty||'',correct:!!correct,ms:ms==null?null:Math.round(ms),profile:pk,review:isReview,spaced:!!session.__v940Spaced};a.history=[...a.history,event].slice(-MAX_HISTORY);a.lastAnswer=event;recorded++;
  try{saveState()}catch(_){}return true;
 }
 function avgMs(x){return x?.timedAttempts?Math.round(x.totalMs/x.timedAttempts):null}
 function scoreItem(x){if(!x?.attempts)return 50;const acc=x.correct/x.attempts,recent=x.recent?.length?x.recent.reduce((a,b)=>a+b,0)/x.recent.length:acc;let speed=.55;const m=avgMs(x);if(m!=null)speed=clamp(1-(m-12000)/78000,0,1);return Math.round(clamp(acc*.62+recent*.28+speed*.10,0,1)*100)}
 function priority(id){const x=ensure()?.items?.[id];if(!x?.attempts)return 0;const err=x.wrong/x.attempts,recentWrong=(x.recent||[]).slice(-3).filter(v=>!v).length,slow=avgMs(x)!=null?clamp((avgMs(x)-25000)/65000,0,1):0;return Number((err*6+recentWrong*1.3+slow*2+(x.wrong>=2?1.5:0)).toFixed(2))}
 function aggregate(kind){
  const a=ensure(),map=new Map();for(const x of Object.values(a.items)){if(!x?.attempts)continue;const key=kind==='concept'?(x.concept||x.topic||'Diğer'):(x.activity||'question'),label=kind==='concept'?(x.topic||x.concept||'Diğer'):activityLabel(x.activity||'question');let r=map.get(key);if(!r){r={key,label,attempts:0,correct:0,wrong:0,totalMs:0,timed:0,ids:[]};map.set(key,r)}r.attempts+=x.attempts;r.correct+=x.correct;r.wrong+=x.wrong;r.totalMs+=x.totalMs;r.timed+=x.timedAttempts;r.ids.push(x.id)}
  return [...map.values()].map(r=>{r.accuracy=r.attempts?Math.round(r.correct/r.attempts*100):0;r.avgMs=r.timed?Math.round(r.totalMs/r.timed):null;r.score=Math.round(r.ids.reduce((s,id)=>s+scoreItem(a.items[id]),0)/Math.max(1,r.ids.length));return r}).sort((a,b)=>a.score-b.score||b.attempts-a.attempts);
 }
 function trend(){const h=ensure().history.filter(e=>typeof e.correct==='boolean');if(h.length<8)return null;const recent=h.slice(-10),prev=h.slice(-20,-10);if(prev.length<4)return null;const a=recent.filter(e=>e.correct).length/recent.length,b=prev.filter(e=>e.correct).length/prev.length;return Math.round((a-b)*100)}
 function summary(){
  const a=ensure(),items=Object.values(a.items).filter(x=>x?.attempts),attempts=items.reduce((s,x)=>s+x.attempts,0),correct=items.reduce((s,x)=>s+x.correct,0),timed=items.reduce((s,x)=>s+x.timedAttempts,0),totalMs=items.reduce((s,x)=>s+x.totalMs,0),first=items.filter(x=>typeof x.firstSeenCorrect==='boolean'),concepts=aggregate('concept'),types=aggregate('type'),weak=concepts.filter(x=>x.attempts>=2&&x.score<65),repeat=items.filter(x=>x.attempts>=2&&x.wrong>=2).sort((a,b)=>priority(b.id)-priority(a.id));
  return{attempts,questions:items.length,accuracy:attempts?Math.round(correct/attempts*100):0,avgMs:timed?Math.round(totalMs/timed):null,firstTry:first.length?Math.round(first.filter(x=>x.firstSeenCorrect).length/first.length*100):null,trend:trend(),weakConcepts:weak.length,repeatedErrors:repeat.length,concepts,types,repeat,profile:profile(),lastAnswer:a.lastAnswer||null};
 }
 function fmtMs(ms){if(ms==null)return'—';const s=Math.round(ms/1000);return s<60?s+' sn':Math.floor(s/60)+' dk '+String(s%60).padStart(2,'0')+' sn'}
 function row(r,weak=false){return `<div class="v970-row ${weak?'weak':''}"><div class="row"><b>${esc970(r.label)}</b><em>%${r.accuracy}</em></div><div class="v970-track"><i style="--pct:${clamp(r.accuracy,0,100)}%"></i></div><small>${r.attempts} cevap · ${r.wrong} yanlış${r.avgMs!=null?' · ort. '+fmtMs(r.avgMs):''}</small></div>`}
 function insight(s){if(!s.attempts)return'İlk cevaplarından sonra sistem hangi soru ve kavramlarda zorlandığını göstermeye başlayacak.';if(s.repeatedErrors)return`${s.repeatedErrors} soruda hata tekrar ediyor. Akıllı tekrar bu sinyalleri önceliklendirecek.`;if(s.weakConcepts)return`${s.weakConcepts} kavram henüz dengeli değil. Tekrar planında bunlar daha görünür olacak.`;if(s.trend!=null&&s.trend>5)return`Son cevaplarında doğruluk önceki döneme göre ${s.trend} puan yükseldi.`;return'Belirgin tekrar eden hata yok. Sistem yeni cevaplarla öğrenme profilini güncellemeye devam edecek.'}
 function analyticsHtml(){
  const s=summary();if(!s.attempts)return `<div class="v970-analytics"><div class="v970-empty">Henüz analiz edilecek cevap yok. İlk mini dersi tamamladığında doğruluk, cevap süresi, soru türleri ve tekrar eden hatalar burada oluşacak.</div></div>`;
  const base=`<div class="v970-analytics"><div class="v970-summary"><div class="v970-metric"><strong>%${s.accuracy}</strong><span>GENEL DOĞRULUK</span></div><div class="v970-metric"><strong>${fmtMs(s.avgMs)}</strong><span>ORT. CEVAP SÜRESİ</span></div><div class="v970-metric"><strong>${s.firstTry==null?'—':'%'+s.firstTry}</strong><span>İLK KARŞILAŞMA</span></div><div class="v970-metric"><strong>${s.repeatedErrors}</strong><span>TEKRAR EDEN HATA</span></div></div><div class="v970-insight"><small>BUGÜNKÜ SİNYAL</small><b>${esc970(insight(s))}</b></div>`;
  if(!state.premium)return base+`<div class="v970-section-title">TEMEL ANALİZ</div>${s.types.slice(0,3).map(r=>row(r,r.score<60)).join('')}<div class="v970-lock">Premium’da kavram bazlı zayıflıklar, tekrar eden soru hataları ve ayrıntılı soru türü karşılaştırmaları açılır. Dinî içerik erişimi değişmez.</div></div>`;
  const weak=s.concepts.filter(r=>r.attempts>=1).slice(0,6),types=s.types.slice(0,6),repeat=s.repeat.slice(0,5).map(x=>({label:x.topic||x.id,accuracy:Math.round(x.correct/x.attempts*100),attempts:x.attempts,wrong:x.wrong,avgMs:avgMs(x),score:scoreItem(x)}));
  return base+`<div class="v970-section-title">KAVRAM BAZINDA</div>${weak.map(r=>row(r,r.score<65)).join('')||'<div class="v970-empty">Kavram verisi henüz yok.</div>'}<div class="v970-section-title">SORU TÜRÜ BAZINDA</div>${types.map(r=>row(r,r.score<60)).join('')||'<div class="v970-empty">Soru türü verisi henüz yok.</div>'}${repeat.length?`<div class="v970-section-title">TEKRAR EDEN HATALAR</div>${repeat.map(r=>row(r,true)).join('')}`:''}<div><span class="v970-tag">Profil: ${esc970(s.profile)}</span><span class="v970-tag">${s.questions} farklı soru</span><span class="v970-tag">${s.attempts} toplam cevap</span></div></div>`;
 }
 function open(){try{sheet('Öğrenme analizi',analyticsHtml())}catch(e){lastError=String(e?.message||e);return false}return true}
 function injectProfile(){
  const body=document.getElementById('profileScreenBody');if(!body)return false;body.querySelector('.v970-analytics-card')?.remove();const s=summary(),b=document.createElement('button');b.type='button';b.className='v970-analytics-card';b.onclick=open;b.innerHTML=`<div class="top"><div><div class="kicker">ÖĞRENME ANALİZİ</div><h3>Soru performansın</h3><p>${s.attempts?esc970(insight(s)):'İlk dersinden sonra kişisel analiz oluşur.'}</p></div><div class="score">${s.attempts?'%'+s.accuracy:'—'}</div></div><div class="mini"><span><b>${s.attempts}</b>cevap</span><span><b>${s.avgMs==null?'—':fmtMs(s.avgMs)}</b>ortalama</span><span><b>${s.repeatedErrors}</b>tekrar hata</span></div>`;const premium=body.querySelector('.v5-premium');premium?premium.before(b):body.append(b);return true;
 }
 function reorderReviewTail(){
  try{if(!session?.review||session.__v940Spaced||!Array.isArray(session.questions)||session.questions.length<3)return false;const start=Math.max(1,Number(session.index)||0);if(start>=session.questions.length-1)return false;const head=session.questions.slice(0,start),tail=session.questions.slice(start);const indexed=tail.map((q,i)=>({q,i,p:priority(q.id)}));indexed.sort((a,b)=>(b.p-a.p)||a.i-b.i);const changed=indexed.some((x,i)=>x.q!==tail[i]);if(!changed)return false;session.questions.splice(0,session.questions.length,...head,...indexed.map(x=>x.q));session.questionAnalyticsPlan={version:VERSION,reordered:true,at:Date.now(),priorities:indexed.map(x=>({id:x.q.id,score:x.p}))};reordered++;return true}catch(e){lastError=String(e?.message||e);return false}
 }
 document.addEventListener('deen:question-rendered',()=>{try{shown(currentQuestion())}catch(e){lastError=String(e?.message||e)}});
 document.addEventListener('deen:question-graded',event=>{try{const cq=event?.detail?.question||currentQuestion(),mark=session?.__v970Shown,elapsed=mark&&cq&&mark.id===cq.id?Date.now()-mark.at:null;record(event?.detail?.correct===true,cq,elapsed)}catch(e){lastError=String(e?.message||e)}});
 document.addEventListener('deen:review-started',event=>{if(event?.detail?.started!==true)return;try{if(session?.review)reorderReviewTail()}catch(e){lastError=String(e?.message||e)}});
 document.addEventListener('deen:profile-rendered',()=>{try{injectProfile()}catch(e){lastError=String(e?.message||e)}});
 document.addEventListener('deen:state-saving',()=>{ensure()});
 try{if(window.saveState)saveState=window.saveState;if(window.profileView)profileView=window.profileView}catch(_){}
 window.analyticsPanel=open;
 function activeU01(){const ids=['U01-S01','U01-S02','U01-S03','U01-S04','U01-S05','U01-S06','U01-S07'],out=[];for(const id of ids){try{out.push(...(typeof chooseQuestions==='function'?chooseQuestions(id):window.chooseQuestions?.(id)||[]))}catch(_){}}return out}
 function audit(){const s=summary(),u01=activeU01(),sp=window.DEEN_SPACED_REVIEW?.check?.()||null,issues=[];if(u01.length!==84)issues.push('u01_count:'+u01.length);if(!ensure())issues.push('state');if(typeof window.analyticsPanel!=='function')issues.push('panel');if(!window.DEEN_RUNTIME_ARBITER?.snapshot?.().gradeGuarded)issues.push('grade_lifecycle');if(!window.DEEN_RUNTIME_ARBITER?.snapshot?.().renderGuarded)issues.push('render_lifecycle');if(sp&&sp.ready===false)issues.push('spaced_review');lastAudit={version:VERSION,build:BUILD,pass:issues.length===0,totalU01:u01.length,issues,summary:s,spacedReview:sp,events:{recorded,reordered},lastError,at:Date.now()};return JSON.parse(JSON.stringify(lastAudit))}
 ensure();try{saveState()}catch(_){}setTimeout(()=>{try{if(document.getElementById('profileScreen')?.classList.contains('active'))injectProfile();lastAudit=audit()}catch(e){lastError=String(e?.message||e)}},180);
 window.DEEN_ANALYTICS={version:VERSION,build:BUILD,summary:()=>JSON.parse(JSON.stringify(summary())),concepts:()=>JSON.parse(JSON.stringify(aggregate('concept'))),types:()=>JSON.parse(JSON.stringify(aggregate('type'))),question:id=>JSON.parse(JSON.stringify(ensure()?.items?.[id]||null)),priority,open,refreshProfile:injectProfile,audit,check:()=>lastAudit||audit()};
 document.documentElement.dataset.deenAnalytics='ready';
})();

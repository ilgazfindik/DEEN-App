
(() => {
 window.DEEN_SECTION3_VERSION='6.1.0';
 const FINAL3_UNIT_QUOTAS={U11:5,U12:5,U13:5,U14:5,U15:5};
 window.FINAL3_UNIT_QUOTAS=FINAL3_UNIT_QUOTAS;
 const final3Unlocked=()=>previewMode||(state.section2Final?.completed&&state.completed.includes('U15-S07'));
 window.final3Unlocked=final3Unlocked;
 function final3State(){return state.section3Final??=(JSON.parse(JSON.stringify(DEFAULT_STATE.sectionFinal)))}

 // Section 3 starts only after the Imân mastery final is passed.
 stageState=function(unit,index){
  const a=unitStages(unit),s=a[index];if(!s)return{locked:true};const n=Number(unit.slice(1));
  const open=n===1||(n===6?state.sectionFinal.completed:n===11?state.section2Final.completed:n===16?!!state.section3Final?.completed:state.completed.includes(uid(n-1)+'-S07'));
  const prev=index===0||state.completed.includes(a[index-1].id),done=state.completed.includes(s.id);
  return{done,locked:!previewMode&&(!open||!prev),current:!done&&open&&prev,mastered:done&&(state.stageScores[s.id]||0)>=95&&masteryFor(unit)>=90};
 };

 function chooseSection3Final(){
  const out=[],used=new Set(),counts=Object.fromEntries(Object.keys(FINAL3_UNIT_QUOTAS).map(u=>[u,0])),types={},concepts={},weak=finalWeakConceptCounts();
  const eligible=QUESTIONS.filter(q=>FINAL3_UNIT_QUOTAS[q.stage_id.slice(0,3)]&&FINAL_ALLOWED_TYPES.has(q.activity_type)&&!audioBlocked(q)&&!deenRetired(q));
  const add=q=>{if(!q||used.has(q.id))return false;const u=q.stage_id.slice(0,3);if(counts[u]>=5)return false;out.push(q);used.add(q.id);counts[u]++;types[q.activity_type]=(types[q.activity_type]||0)+1;concepts[q.concept_id]=(concepts[q.concept_id]||0)+1;return true};
  for(const type of FINAL_REQUIRED_TYPES){
   const c=eligible.filter(q=>q.activity_type===type&&!used.has(q.id)&&counts[q.stage_id.slice(0,3)]<5);
   if(!add(weightedChoice(c,q=>finalQuestionWeight(q,q.stage_id.slice(0,3),types,concepts,weak))))throw Error('Section3 final activity pool insufficient: '+type);
  }
  for(const u of Object.keys(counts))while(counts[u]<5){const c=eligible.filter(q=>q.stage_id.startsWith(u)&&!used.has(q.id));if(!add(weightedChoice(c,q=>finalQuestionWeight(q,u,types,concepts,weak))))throw Error('Section3 final unit pool insufficient: '+u)}
  return shuffle(out).slice(0,25);
 }
 window.chooseSection3Final=chooseSection3Final;

 function startSection3Final(){
  if(!final3Unlocked())return;
  const qs=chooseSection3Final();if(qs.length!==25){toast('İbadet finali soru havuzu hazırlanamadı.');return}
  session={stage:{id:'SECTION3-FINAL',title:'İbadet Temelleri Ustalığı',xp:340,energy:0},questions:qs,index:0,correct:0,combo:0,bestCombo:0,final:true,final3:true,responses:[]};
  session.priorityIds=finalPriorityIds(qs);sessionMeta();session.firstSectionPass=!final3State().completed;openQuiz(true);
 }
 window.startSection3Final=startSection3Final;

 // Generalize final result only for final3; Kısım 1/2 keep their tested implementation.
 const V600_BASE_FINAL_RESULT=showSectionFinalResult;
 showSectionFinalResult=function(...args){
  if(!session?.final3)return V600_BASE_FINAL_RESULT(...args);
  if(session.committed)return;
  const s=session,pct=Math.round(s.correct/s.questions.length*100),passed=pct>=80,gold=pct>=95,f=final3State();
  f.attempts=(f.attempts||0)+1;f.bestScore=Math.max(f.bestScore||0,pct);const p=s.responses.filter(r=>r.priority);f.lastKnowledge=pct;f.lastRetention=p.length?Math.round(p.filter(r=>r.correct).length/p.length*100):pct;
  if(passed){f.completed=true;if(gold||f.rank!=='ALTIN USTALIK')f.rank=gold?'ALTIN USTALIK':'USTALIK'}
  const xp=commit(passed?(gold?350:290):95);paintResult(pct,xp,true);
  $('resultTitle').textContent=gold?'Altın Ustalık':passed?'Kısım 3 tamamlandı':'Biraz daha pekiştirelim';$('resultSubtitle').textContent=passed?s.stage.title:'Geçiş için %80 gerekiyor';
  $('finalKnowledge').textContent=pct+'%';$('finalRetention').textContent=f.lastRetention+'%';DEENFeel.counter($('finalKnowledge'),pct,n=>n+'%');DEENFeel.counter($('finalRetention'),f.lastRetention,n=>n+'%');
  const stats={};for(const r of s.responses){const x=stats[r.unit]??={correct:0,total:0};x.total++;if(r.correct)x.correct++}
  $('finalStrengths').textContent=Object.entries(stats).filter(([u,x])=>x.correct/x.total>=.8).map(([u])=>U[Number(u.slice(1))-1]).join(' · ')||'Tekrarla güçlenecek';$('finalReview').textContent=topWrongTopics().join(' · ')||'Belirgin tekrar ihtiyacı yok';$('finalRank').textContent=gold?'★ ALTIN USTALIK':passed?'✓ İBADET TEMELLERİ USTALIĞI':'↻ TEKRAR ÖNERİLİYOR';
  $('resultContinueBtn').textContent=passed?'Öğrenme yoluna dön':'Akıllı tekrara git';
  if(passed&&s.firstSectionPass&&!state.celebratedSections.includes(3)){state.celebratedSections.push(3);celebrate({type:'section_complete',section:3,gold,pct,retention:f.lastRetention,xp,strong:$('finalStrengths').textContent,review:$('finalReview').textContent})}
  $('resultContinueBtn').onclick=()=>{if(passed)continueJourney();else{finishLesson();startSmartReview('smart','U15')}};saveState();updateUI();
 };

 // Extend final card + old premium path renderer to World 3.
 deen512SectionFinalMarkup=function(n){
  const f=state[n===1?'sectionFinal':n===2?'section2Final':'section3Final'],open=n===1?finalUnlocked():n===2?final2Unlocked():final3Unlocked();
  const title=n===1?'Temeller Ustalığı':n===2?'İman Ustalığı':'İbadet Temelleri Ustalığı',count=n===1?20:25,rank=f.completed?(f.rank||'USTALIK'):'',orb=f.completed?(rank==='ALTIN USTALIK'?'✦':'🏆'):open?'🏆':'🔒';
  const action=open?(n===1?'startSectionFinal()':n===2?'startSection2Final()':'startSection3Final()'):`sheet('Final henüz kilitli','<p>Önce Ünite ${n===1?5:n===2?10:15} son aşamasını tamamla.${n>1?' Önceki kısım finali de geçilmiş olmalı.':''}</p>')`;
  const copy=n===1?'İlk 5 ünitedeki bilgini tek bir ustalık sınavında bir araya getir.':n===2?'İman bölümündeki 5 ünitenin bilgisini bir araya getir.':'İbadet bölümündeki ortak-temel bilgileri bir araya getir.';
  return `<article class="section-final-card restored-final-card ${open?'open':'locked'} ${f.completed?'completed':''}" id="gate-${n}" ${open?'':`role="button" tabindex="0" onclick="${action}"`}><div class="final-glow"></div><div class="final-orb">${orb}</div><div class="final-eyebrow">${f.completed?'KISIM '+n+' TAMAMLANDI · '+rank:open?'HAZIR · USTALIK SINAVI':'KİLİTLİ · USTALIK SINAVI'}</div><div class="final-title">${title}</div><div class="final-copy">${copy}</div><div class="final-chips"><span>${count} SORU</span><span>0 ENERJİ</span><span>%80 GEÇİŞ</span></div><div class="final-best">En iyi skor · ${f.bestScore?f.bestScore+'%':'—'}</div><button class="final-start" type="button" ${open?'':'disabled'} onclick="${open?action:''}">${open?(f.completed?'FİNALİ TEKRARLA':'USTALIK SINAVINI BAŞLAT'):'ÖNCEKİ AŞAMALARI TAMAMLA'}</button></article>`;
 };

 renderPaths=function(){
  const root=$('v5Paths');if(!root)return;let h='';
  U.forEach((name,i)=>{const u=uid(i+1),a=unitStages(u),done=a.filter(s=>state.completed.includes(s.id)).length,m=masteryFor(u),world=i<5?1:i<10?2:3,st=DEEN512_UNIT_STYLES[i];
   if(i===5)h+=`<div class="restore-section-divider">KISIM 2 · İMAN</div>`;
   if(i===10)h+=`<div class="restore-section-divider">KISIM 3 · İBADET</div><div class="section3-scope-note"><b>Fıkıh kapsamı · Ortak temel</b>Bu sürüm mezheplerin ortak çekirdeğini öğretir. <span>${deenL('Mezhep farkları yanlış cevap sayılmaz.','Differences between the schools are not counted as wrong.','Unterschiede zwischen den Rechtsschulen gelten nicht als Fehler.','Les différences entre les écoles ne comptent pas comme des erreurs.','لا تُحتسب الاختلافات بين المذاهب أخطاءً.')} ${deenL('Dinî sorularında bir hocaya danış.','For religious questions, ask a scholar.','Frag bei religiösen Fragen eine kundige Fachperson.','Pour tes questions religieuses, consulte un spécialiste.','لأسئلتك الدينية استشر عالمًا.')}</span></div>`;
   if(i>0&&i!==5&&i!==10)h+=`<div class="restore-section-divider">${i===4||i===9||i===14?'SON ÜNİTE':'SONRAKİ ÜNİTE'}</div>`;
   h+=`<section class="restored-unit world-${world}" id="v5Unit${i+1}" style="--unit-accent:${st.a};--unit-accent2:${st.b};--unit-progress:${Math.round(done/7*100)}%"><div class="hero" id="heroU${i+1}" style="background:${st.bg}"><div class="arch"></div><div class="crescent"></div><div class="hero-copy"><div class="eyebrow">${world}. KISIM · ${i+1}. ÜNİTE${done===7?' · ✓ TAMAMLANDI':''}</div><h1>${esc(name)}</h1><p>${esc(DESC[i])}</p></div><div class="hero-footer"><div class="hero-progress"><i></i></div><div class="hero-count"><b>${done}/7</b> aşama · Ustalık %${m}</div><button class="hero-arrow" aria-label="${esc(name)} mevcut aşamaya git" onclick="scrollToCurrent('${u}')">›</button></div></div>${deen512PathMarkup(u,i)}</section>`;
   if(i===4)h+=`<div class="restore-section-divider">KISIM 1 FİNALİ</div>${deen512SectionFinalMarkup(1)}`;
   if(i===9)h+=`<div class="restore-section-divider">KISIM 2 FİNALİ</div>${deen512SectionFinalMarkup(2)}`;
   if(i===14)h+=`<div class="restore-section-divider">KISIM 3 FİNALİ</div>${deen512SectionFinalMarkup(3)}`;
  });root.innerHTML=h;
 };

 // Contextual return card: surface Section 3 final when it is the best next action.
 const V600_BASE_RETURN=returnCard;
 returnCard=function(){
  if(final3Unlocked()&&!final3State().completed){const d=daily();$('v5Return').innerHTML=`<section class="lp-return"><div class="v5-row"><span class="v5-kicker">SIRADAKİ ADIM</span><b>${Math.min(d.lessons,state.dailyGoal)} / ${state.dailyGoal}</b></div><h1>İbadet Temelleri Ustalığı hazır.</h1><p>U11–U15 bilgisini 25 soruluk finalde bir araya getir.</p>${primary('FİNALE GİR','startSection3Final()')}<small>0 enerji · %80 geçiş · %95 Altın Ustalık</small></section>`;return}
  return V600_BASE_RETURN();
 };
 function v600DecorateLessonResult(event){
  const active=event?.detail?.session;
  if(active?.stage?.id==='U15-S07'&&final3Unlocked()&&!final3State().completed){const x=$('v5ResultExtra')?.querySelector('.v55-next-card');if(x)x.outerHTML=`<div class="v55-next-card"><span class="v5-kicker">SIRADA NE VAR?</span><b>İbadet Temelleri Ustalığı hazır.</b><p>25 soru · 0 enerji · %80 geçiş.</p><div class="v55-next-actions">${primary('FİNALE GİR',"closeLesson();startSection3Final()")}</div></div>`}
 }
 document.addEventListener('deen:lesson-result',v600DecorateLessonResult);

 // Extend ceremony behavior for the new section while preserving tested Kısım 1/2 flow.
 const V600_BASE_CEREMONY=ceremony;
 ceremony=function(e,finish){
  const unitN=e.unit?Number(e.unit.slice(1)):0;
  if(!(e.type==='unit_complete'&&unitN===15)&&!(e.type==='section_complete'&&(e.section===2||e.section===3))&&!(e.type==='section_intro'&&e.section===3))return V600_BASE_CEREMONY(e,finish);
  if($('v5Sheet')?.open){celebrationQueue.unshift(e);finish();return}
  const dialog=document.createElement('dialog');dialog.className='lp-ceremony';dialog.setAttribute('aria-labelledby','lpCeremonyTitle');let kicker='',title='',body='',button='YOLCULUĞA DEVAM',after=()=>{};
  if(e.type==='unit_complete'){
   kicker='ÜNİTE TAMAMLANDI';title=e.name;body=metrics([['7 / 7','AŞAMA'],['%'+e.mastery,'USTALIK'],['+'+e.xp,'ÜNİTE XP']])+`<p class="lp-unit-title">ÜNİTE UNVANI · ${esc(e.unitTitle||'Ramazan Yolcusu')}</p><p>Kusursuz dersler: ${e.perfect}</p><div class="lp-next"><span class="v5-kicker">SIRADA</span><h3>İbadet Temelleri Ustalığı Finali</h3></div>`;button='FİNAL KAPISINA GİT';after=()=>$('gate-3')?.scrollIntoView({block:'center',behavior:motionOff()?'instant':'smooth'});
  }else if(e.type==='section_complete'){
   kicker='KISIM '+e.section+' TAMAMLANDI';title=e.gold?'Altın Ustalık':e.section===2?'İman Ustalığı':'İbadet Temelleri Ustalığı';dialog.classList.toggle('gold',e.gold);body=metrics([['%'+e.pct,'SKOR'],['%'+e.pct,'BİLGİ'],['%'+e.retention,'HATIRLAMA']])+`<p><b>Güçlü alan</b><br>${esc(e.strong)}</p><p><b>Tekrar önerisi</b><br>${esc(e.review)}</p><p>+${e.xp} XP</p>`;button=e.section===2?'KISIM 3 · İBADET AÇILDI':'ÖĞRENME YOLUNA DÖN';after=()=>{if(e.section===2)celebrate({type:'section_intro',section:3})};
  }else{
   kicker='KISIM 3';title='İbadet';body='<p>İbadet bilincinden Ramazan orucuna,<br>ortak temel bilgileri adım adım öğren.</p>'+metrics([['5','ÜNİTE'],['35','AŞAMA'],['500','SORULUK HAVUZ']])+`<div class="section3-scope-note"><b>Ortak temel</b>Mezhebe göre farklılaşan geçerli ayrıntılar yanlış diye puanlanmaz.</div>`;button='YOLCULUĞA BAŞLA';after=()=>scrollToCurrent('U11');
  }
  dialog.innerHTML=`<div class="lp-ceremony-inner"><div class="v5-wordmark">DEEN</div><div class="lp-ceremony-medal">${e.gold?'✦':'❖'}</div><div class="v5-kicker">${kicker}</div><h2 id="lpCeremonyTitle">${esc(title)}</h2>${body}<button class="v5-primary" id="lpCeremonyContinue">${button}</button><small>Öğren · Anla · Hatırla · Uygula</small></div>`;$('phone').append(dialog);dialog.showModal();DEENFeel.polishCeremony(dialog,e);let consumed=false;const done=()=>{if(consumed)return;consumed=true;DEENFeel.end('ceremony');dialog.close();dialog.remove();after();finish()};celebrationFinish=done;dialog.querySelector('button').onclick=done;dialog.oncancel=ev=>{ev.preventDefault();done()};
 };

 // Normalize existing saves for Section 3 and expose audit metadata.
 state.section3Final={...DEFAULT_STATE.sectionFinal,...(state.section3Final||{})};state.stateVersion=8;if(!Array.isArray(state.celebratedSections))state.celebratedSections=[];saveState();renderPaths();updateUI();
 window.DEEN_SECTION3={version:'6.1.0',finalUnlocked:final3Unlocked,finalQuestions:chooseSection3Final,sources:{"U11":{"name":"İbadet Bilinci","reference":"Diyanet, İbadetim; Kur’an 98:5 (Diyanet/Kur’an Yolu); Din İşleri Yüksek Kurulu: Namazların rek’at sayıları ve kılınış şekilleri; REQUIRES_EXPERT_VERIFICATION","urls":["https://dijital.diyanet.gov.tr/Kitaplik/ilmihal-fikih/ibadetim?id=4132","https://kuran.diyanet.gov.tr/tefsir/Beyyine-suresi/6135/5-ayet-tefsiri","https://kurul.diyanet.gov.tr/tr/fetva/namazlarin-rekat-sayilari-ve-kilinis-sekilleri-neye-gore/0193c42d-4d1e-7d0c-1ea9-5bd27afe681a"],"scope":"universal/common-core worship literacy"},"U12":{"name":"Temizlik ve Abdest","reference":"Diyanet, İbadetim; Din İşleri Yüksek Kurulu: Abdest nedir ve nasıl alınır?; Mezhepler arasında abdestin farzları konusunda farklılık; Teyemmüm nedir?; Kur’an 5:6; REQUIRES_EXPERT_VERIFICATION","urls":["https://dijital.diyanet.gov.tr/Kitaplik/ilmihal-fikih/ibadetim?id=4132","https://kurul.diyanet.gov.tr/Cevap-Ara/36/abdest-nedir-ve-nasil-alinir","https://kurul.diyanet.gov.tr/tr/fetva/mezhepler-arasinda-abdestin-farzlari-konusunda-farklilik/0193c42d-44c2-71a2-18f9-9a29fcdbaa43","https://kurul.diyanet.gov.tr/tr/fetva/teyemmum-nedir-nasil-yapilir-teyemmumu-bozan-seyler-nelerdir/0193c42d-4a83-7216-84a3-951c2fa115aa","https://kuran.diyanet.gov.tr/tefsir/sure/5-maide-suresi"],"scope":"common core; madhhab differences preserved rather than graded as wrong"},"U13":{"name":"Namaza Hazırlık","reference":"Diyanet, Namaz İlmihali; Kur’an 4:103 (Diyanet/Kur’an Yolu); Din İşleri Yüksek Kurulu: Namazların rek’at sayıları ve kılınış şekilleri; REQUIRES_EXPERT_VERIFICATION","urls":["https://dijital.diyanet.gov.tr/Kitaplik/ilmihal-fikih/namaz-ilmihali?id=394","https://kuran.diyanet.gov.tr/mushaf/kuran-tefsir-1/nisa-suresi-4/ayet-102/kuran-yolu-meali-5","https://kurul.diyanet.gov.tr/tr/fetva/namazlarin-rekat-sayilari-ve-kilinis-sekilleri-neye-gore/0193c42d-4d1e-7d0c-1ea9-5bd27afe681a"],"scope":"common prayer-preparation core; technical madhhab details not universalized"},"U14":{"name":"Namazın Yapısı","reference":"Diyanet, Namaz İlmihali; Din İşleri Yüksek Kurulu: Namazların rek’at sayıları ve kılınış şekilleri; Namazda Fâtiha/kıraat; Hasta namazı; REQUIRES_EXPERT_VERIFICATION","urls":["https://dijital.diyanet.gov.tr/Kitaplik/ilmihal-fikih/namaz-ilmihali?id=394","https://kurul.diyanet.gov.tr/tr/fetva/namazlarin-rekat-sayilari-ve-kilinis-sekilleri-neye-gore/0193c42d-4d1e-7d0c-1ea9-5bd27afe681a","https://kurul.diyanet.gov.tr/tr/fetva/namazda-sadece-fatiha-okumakla-farz-olan-kiraat-yerine-gelir-mi/0193c42d-4ec3-7453-b0d2-4a6842b47170","https://kurul.diyanet.gov.tr/tr/fetva/dizlerinde-rahatsizligi-olanlarin-sandalyede-namaz-kilmasi-caiz-midir/0193c42d-5e56-7471-6a91-9a0f2272a396"],"scope":"shared prayer structure; madhhab-specific recitation classifications are non-grading notes"},"U15":{"name":"Oruç ve Ramazan","reference":"Diyanet, Oruç İlmihali; Kur’an 2:183-184 ve 2:187 (Diyanet/Kur’an Yolu); Din İşleri Yüksek Kurulu: Orucu bozan şeyler ve kefaret farklılıkları; REQUIRES_EXPERT_VERIFICATION","urls":["https://dijital.diyanet.gov.tr/Kitaplik/ilmihal-fikih/oruc-ilmihali?id=467","https://kuran.diyanet.gov.tr/tefsir/Bakara-suresi/190/183-184-ayet-tefsiri","https://kuran.diyanet.gov.tr/tefsir/Bakara-suresi/194/187-ayet-tefsiri","https://kurul.diyanet.gov.tr/tr/video/orucu-bozan-seyler-nelerdir/019d0027-3361-7e1d-b0ed-eec693706496","https://kurul.diyanet.gov.tr/tr/fetva/orucu-bozup-hem-kaza-hem-de-kefaret-gerektiren-durumlar/0193c42d-6d3d-7714-282a-7429085656a7"],"scope":"shared Ramadan-fast core; madhhab-specific kaffarah detail is not universalized"}}};
})();

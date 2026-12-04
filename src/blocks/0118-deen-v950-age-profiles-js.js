
(() => {
 if(window.__deenV950AgeProfiles)return;window.__deenV950AgeProfiles=true;
 const VERSION='9.5.0-U01-AGE-PROFILES',BUILD='950age1',ONBOARDING_VERSION=3;
 const TARGETS=['U01-S01','U01-S02','U01-S03','U01-S04','U01-S05','U01-S06','U01-S07'];
 const PROFILES={
  child:{key:'child',label:'Çocuk',range:'8–12',icon:'🌱',desc:'Kısa cümleler, net yönlendirme ve daha sade geri bildirim.'},
  teen:{key:'teen',label:'Genç',range:'13–17',icon:'✦',desc:'Doğal, doğrudan ve çocukça hissettirmeyen anlatım.'},
  adult:{key:'adult',label:'Yetişkin',range:'18+',icon:'◇',desc:'Orijinal kavramsal dil ve daha yoğun açıklamalar.'}
 };
 const clone=v=>{try{return JSON.parse(JSON.stringify(v))}catch(_){return v}};
 let renders=0,feedbacks=0,profileChanges=0,lastAudit=null;
 function getState(){try{return state}catch(_){return window.state}}
 function getSession(){try{return session}catch(_){return window.session}}
 function ensure(){
  const s=getState();if(!s||typeof s!=='object')return null;
  if(!PROFILES[s.learningProfile])s.learningProfile='child';
  s.learningProfileVersion=1;s.stateVersion=Math.max(18,Number(s.stateVersion)||0);
  try{document.documentElement.dataset.deenLearningProfile=s.learningProfile}catch(_){}
  return s;
 }
 function active(){return ensure()?.learningProfile||'child'}
 function meta(key=active()){return PROFILES[key]||PROFILES.child}
 function tidy(text){return String(text??'').replace(/\s{2,}/g,' ').replace(/\s+([?.!,;:])/g,'$1').trim()}
 function teenQuestion(text){
  let s=String(text??'');
  s=s.replace(/Aşağıdakilerden hangisi/gi,'Hangisi')
     .replace(/başlangıç düzeyinde\s*/gi,'')
     .replace(/en doğru şekilde/gi,'en doğru biçimde')
     .replace(/Şu kavramları doğru açıklamalarıyla eşleştir:/gi,'Kavramları doğru açıklamalarla eşleştir:')
     .replace(/İpucu olmadan tamamla:/gi,'Hatırla ve tamamla:')
     .replace(/Boşluğu tamamla:/gi,'Boşluğu doldur:');
  s=tidy(s);
  if(s&&!/^(Kısa kontrol:|Boşluğu doldur:|Hatırla ve tamamla:|Kavramları doğru açıklamalarla eşleştir:)/i.test(s))s='Kısa kontrol: '+s;
  return tidy(s);
 }
 function childQuestion(text){
  let s=teenQuestion(text).replace(/^Kısa kontrol:\s*/i,'');
  s=s.replace(/en iyi hangi ifadeyle açıklanır/gi,'en doğru hangisi anlatır')
     .replace(/en doğru biçimde tanımlar/gi,'en doğru anlatır')
     .replace(/en doğru biçimde açıklar/gi,'en doğru anlatır')
     .replace(/Üç açıklama doğrudur\. Hangisi kavram haritasına uymaz\?/gi,'Üçü doğru. Hangisi bu kavramlara uymaz?')
     .replace(/Bu durumda en doğru karar hangisi\?/gi,'Bu durumda en doğru seçim hangisi?')
     .replace(/hangisi doğru bir çıkarımdır/gi,'hangisi doğru bir sonuçtur');
  s=tidy(s);
  if(s&&!/^(Birlikte düşün:|Boşluğu doldur:|Hatırla ve tamamla:|Kavramları doğru açıklamalarla eşleştir:|Üçü doğru\.)/i.test(s))s='Birlikte düşün: '+s;
  return tidy(s);
 }
 function teenExplain(text){
  let s=String(text??'');
  s=s.replace(/başlangıç düzeyinde\s*/gi,'').replace(/İslam;\s*/g,'İslam, ').replace(/;\s*/g,'. ');
  return tidy(s);
 }
 function childExplain(text,prefix=true){
  let s=teenExplain(text);
  const replacements=[
   [/Bu ünitede/gi,'Bu derste'],
   [/belirli bir topluluğa veya coğrafyaya sıkıştırılamaz/gi,'sadece bir topluma veya bölgeye ait değildir'],
   [/belirli bir soy, dil veya ülkeye bağlı değildir/gi,'soy, dil veya ülke şartına bağlı değildir'],
   [/birbirini tamamlayan yönlerini görmek/gi,'birbirini nasıl tamamladığını görmek'],
   [/çerçevesinde ele alınır/gi,'çerçevesinde öğrenilir'],
   [/yalnızca dışarıdan görülen bir hareket değildir/gi,'sadece dışarıdan görülen bir hareket değildir'],
   [/genel çerçevesini anlamayı kolaylaştırır/gi,'bütünü anlamayı kolaylaştırır']
  ];
  replacements.forEach(([a,b])=>s=s.replace(a,b));s=tidy(s);
  return prefix&&s?'Kısaca: '+s:s;
 }
 function presentQuestion(text,profile=active()){if(window.DEEN_APP_LOCALE?.get?.()==='en')return String(text??'');return profile==='child'?childQuestion(text):profile==='teen'?teenQuestion(text):String(text??'')}
 function presentExplanation(text,profile=active(),prefix=true){if(window.DEEN_APP_LOCALE?.get?.()==='en')return (prefix&&text?(profile==='child'?'In brief: ':profile==='teen'?'Summary: ':''):'')+String(text??'');return profile==='child'?childExplain(text,prefix):profile==='teen'?(prefix&&text?'Özet: '+teenExplain(text):teenExplain(text)):String(text??'')}
 function promptFor(q,profile=active()){
  const t=String(q?.activity_type||q?.question_type||'');
  const child={matching:'Kavramı doğru açıklamayla eşleştir.',true_false:'Doğru mu, yanlış mı? Kararını ver.',fill_blank:'Boşluğu doğru kelimeyle tamamla.',scenario:'Durumu oku. En doğru davranışı seç.',odd_one_out:'Üçü uyuyor, biri uymuyor. Farklı olanı bul.',card_choice:'Kartları oku. En doğru olanı seç.',multiple_choice:'Soruyu oku. En doğru cevabı seç.',missing_item:'Eksik olan doğru parçayı bul.',speed_review:'Hızlı düşün ve doğru cevabı seç.'};
  const teen={matching:'Kavramlarla açıklamaları eşleştir.',true_false:'İfadeyi değerlendir: doğru mu, yanlış mı?',fill_blank:'Boşluğu doğru ifadeyle tamamla.',scenario:'Durumu değerlendir ve en uygun seçimi yap.',odd_one_out:'Kavram haritasına uymayan ifadeyi bul.',card_choice:'Kartları karşılaştır ve en doğru seçimi yap.',multiple_choice:'En doğru seçeneği belirle.',missing_item:'Eksik parçayı tamamla.',speed_review:'Hızlı kontrol: en doğru cevabı seç.'};
  if(profile==='adult')return null;return (profile==='child'?child:teen)[t]||(profile==='child'?'Soruyu oku ve cevabını seç.':'Soruyu değerlendir ve cevabını seç.');
 }
 function currentQuestion(){const s=getSession();return s?.questions?.[Number(s?.index)||0]||null}
 function setBase(el,qid){if(!el)return'';if(el.dataset.v950Qid!==String(qid||'')){el.dataset.v950Qid=String(qid||'');el.dataset.v950Base=el.textContent||''}return el.dataset.v950Base||''}
 function applyQuestionUI(){
  if(window.DEEN_APP_LOCALE?.get?.()==='ar')return false; // Arabic translated questions must not be rewritten by Turkish age profile.
  const q=currentQuestion();if(!q||!String(q.stage_id||'').startsWith('U01-'))return false;
  // Source-verified French staging questions must keep their inline fill-slot DOM.
  // Turkish age-profile textContent rewriting would erase the actual blank span.
  if(q.__deenContentLocale==='fr')return false;
  const profile=active(),qid=q.id||q.original_question_id||('u01-'+(getSession()?.index||0));
  const lesson=document.getElementById('lesson');lesson?.classList.remove('v950-child','v950-teen','v950-adult');lesson?.classList.add('v950-'+profile);
  const questionEls=[document.getElementById('questionText'),document.querySelector('.v856-swipe-text')].filter(Boolean);
  questionEls.forEach(el=>{const base=setBase(el,qid);el.textContent=presentQuestion(base,profile)});
  const qType=document.getElementById('qType');if(qType){const base=setBase(qType,qid+'-type'),p=promptFor(q,profile);qType.textContent=p||base}
  const title=document.getElementById('lessonNoteTitle'),note=document.getElementById('lessonNoteText');
  if(title){const base=setBase(title,qid+'-note-title');title.textContent=profile==='child'?'Küçük adım, kalıcı öğrenme.':profile==='teen'?'Kısa odak, net cevap.':base}
  if(note){const base=setBase(note,qid+'-note');note.textContent=profile==='child'?'Önce soruyu anla, sonra cevabı seç. Yanlış yaparsan birlikte düzeltiriz.':profile==='teen'?'Soruyu dikkatle değerlendir; hata olursa açıklamayla hemen pekiştir.':base}
  const frame=document.querySelector('.question-frame');if(frame){let badge=frame.querySelector('.v950-age-badge');if(!badge){badge=document.createElement('div');badge.className='v950-age-badge';const anchor=document.getElementById('qStage');anchor?.before(badge)}if(badge)badge.textContent=meta(profile).icon+' '+meta(profile).label.toUpperCase()+' ANLATIM'}
  document.querySelectorAll('.v857-scene-body').forEach(el=>{const base=setBase(el,qid+'-scene');el.textContent=profile==='adult'?base:presentExplanation(base,profile,false)});
  renders++;return true;
 }
 function applyFeedback(correct,q=currentQuestion()){
  if(window.DEEN_APP_LOCALE?.get?.()==='ar')return false;
  if(!q||!String(q.stage_id||'').startsWith('U01-'))return false;const profile=active();
  const title=document.getElementById('feedbackTitle'),text=document.getElementById('feedbackText');
  if(title){if(profile==='child')title.textContent=correct?'Evet, doğru!':'Birlikte düzeltelim';else if(profile==='teen')title.textContent=correct?'Doğru.':'Bir kez daha netleştirelim'}
  if(text){const base=String(q.explanation_tr||text.textContent||'');text.textContent=presentExplanation(base,profile,true)}
  feedbacks++;return true;
 }
 function adaptOverlay(root=document){
  if(window.DEEN_APP_LOCALE?.get?.()==='ar')return false;
  const q=currentQuestion();if(!q||!String(q.stage_id||'').startsWith('U01-'))return false;const profile=active();
  root.querySelectorAll?.('.v910-overlay .v910-card').forEach(card=>{
   const title=card.querySelector('h2'),body=card.querySelector('p'),memory=card.querySelector('.v910-memory'),qid=q.id||'u01';
   if(title){const base=setBase(title,qid+'-overlay-title');title.textContent=profile==='adult'?base:teenQuestion(base).replace(/^Kısa kontrol:\s*/i,'')}
   if(body){const base=setBase(body,qid+'-overlay-body');body.textContent=profile==='adult'?base:presentExplanation(base,profile,false)}
   if(memory){const base=setBase(memory,qid+'-overlay-memory');memory.textContent=profile==='adult'?base:(profile==='child'?base.replace(/^Kısa ipucu:\s*/i,'Hatırla: '):base)}
  });return true;
 }
 function pickerMarkup(){const a=active();return '<div class="v950-profile-picker">'+Object.values(PROFILES).map(p=>`<button type="button" class="v950-profile-option ${a===p.key?'selected':''}" onclick="DEEN_AGE_PROFILE.set('${p.key}');DEEN_AGE_PROFILE.openPicker()"><span class="v950-profile-icon">${p.icon}</span><span><b>${p.label} · ${p.range}</b><small>${p.desc}</small></span><strong>${a===p.key?'✓':'›'}</strong></button>`).join('')+'</div><p class="v690-state-note">Bu seçim yalnız anlatım tonunu ve açıklama yoğunluğunu değiştirir. Doğru cevaplar, öğrenme hedefleri ve kaynak notları değişmez.</p>'}
 function openPicker(){ensure();if(typeof sheet!=='function')return false;sheet('Anlatım profili',pickerMarkup()+((typeof list==='function')?list('Kapat','closeSheet()','×'):''));return true}
 function setProfile(key,{persist=true,refresh=true}={}){if(!PROFILES[key])return false;const s=ensure();if(!s)return false;const changed=s.learningProfile!==key;s.learningProfile=key;s.learningProfileVersion=1;profileChanges+=changed?1:0;document.documentElement.dataset.deenLearningProfile=key;if(persist)try{saveState()}catch(_){}if(refresh){applyQuestionUI();if(document.getElementById('feedback')?.classList.contains('show'))applyFeedback(document.getElementById('feedbackBox')?.classList.contains('bad')!==true);adaptOverlay(document)}return true}
 function injectProfileCard(){
  const body=document.getElementById('profileScreenBody');if(!body)return false;body.querySelectorAll('.v950-learning-profile').forEach(x=>x.remove());const p=meta();
  const btn=document.createElement('button');btn.type='button';btn.className='v950-learning-profile';btn.onclick=openPicker;btn.innerHTML=`<div><span>ANLATIM PROFİLİ</span><b>${p.icon} ${p.label} · ${p.range}</b></div><strong>Değiştir →</strong>`;
  const summary=body.querySelector('.v690-profile-summary')||body.querySelector('.v5-profilemetrics');summary?.after(btn);return true
 }
 function injectSettings(){
  const body=document.getElementById('v5SheetBody');if(!body||body.querySelector('.v950-settings-profile'))return false;const p=meta();const group=document.createElement('div');group.className='v690-setting-group v950-settings-profile';group.innerHTML=`<small>ANLATIM PROFİLİ</small><p class="v950-setting-note">Soruların ve geri bildirimlerin dili seçilen yaş grubuna göre ayarlanır.</p><button type="button" class="v950-learning-profile"><div><span>AKTİF PROFİL</span><b>${p.icon} ${p.label} · ${p.range}</b></div><strong>Değiştir →</strong></button>`;group.querySelector('button').onclick=openPicker;body.prepend(group);return true
 }
 function policyCard(){return '<div class="v690-policy-card"><span class="v690-safety-pill">ORTAK TEMEL ÖNCE</span><b>Başlangıçta mezhep seçimi istenmez.</b><p>DEEN önce mezheplerin ortak çekirdeğini öğretir. Mezhep-hassas içerikler başka geçerli bir görüşü yanlış diye puanlamaz ve uzman incelemesi önceliğini korur.</p></div><div class="v690-policy-card gold"><b>Dinî içerik ödeme duvarının arkasında değildir.</b><p>Üniteler, finaller, Smart Review ve U03 resmî medya içeriği Free kullanıcılar için erişilebilir kalır. Premium yalnız kullanım konforu sağlar.</p></div>'}
 const BASE_ONBOARD=window.onboarding;
 window.onboarding=function(step=0){
  ensure();const titles=['Her gün, biraz daha öğren.','Sana nasıl anlatalım?','Kendine zaman ayır.','Küçük hedef, güçlü ritim.','Öğrenme döngünü tanı.','Ortak temel, açık erişim.'];let b='';
  if(step===0)b='<div class="v5-onboardmark">◇</div><p class="v5-onboardintro">İslam’ı öğrenmenin<br>günlük yolu.</p><p>Kısa derslerle öğren, aktif hatırlamayla güçlendir ve kendi hızında ilerle.</p><div class="v690-onboard-note">İçerikler kaynak notlarıyla hazırlanır ancak dinî uzman incelemesi henüz tamamlanmış değildir. DEEN, uzman fetvası veya dinî danışmanlık yerine geçmez.</div>';
  if(step===1)b='<p>Yaşını yazmana gerek yok. Sana en rahat gelen anlatım biçimini seç.</p>'+pickerMarkup();
  if(step===2)b='<p>Günde ne kadar zaman ayırmak istersin?</p>'+[5,10,15].map(n=>list(n+' dakika',`state.minutes=${n};onboarding(2)`,state.minutes===n?'✓':'○',state.minutes===n?'selected':'')).join('');
  if(step===3)b='<p>Günlük hedef, öğrenme ritmini düzenler. İbadetler bu hedefe dahil edilmez ve puanlanmaz.</p>'+[[1,'Hafif'],[2,'Normal'],[3,'Yoğun']].map(([n,t])=>list(t+' · '+n+' mini ders',`state.dailyGoal=${n};onboarding(3)`,state.dailyGoal===n?'✓':'○',state.dailyGoal===n?'selected':'')).join('');
  if(step===4)b='<div class="v5-learningloop"><p><b>01 · Öğren</b><br>Temel bilgiyi güvenli biçimde tanı.</p><p><b>02 · Anla & uygula</b><br>Kavramları ayır ve günlük durumlarda kullan.</p><p><b>03 · Hatırla & ustalaş</b><br>Aktif tekrar ve challenge ile pekiştir.</p></div><p>Ödüller yalnız öğrenme davranışını destekler; dinî değer veya ibadet sevabı ölçmez.</p>';
  if(step===5)b=policyCard()+'<div class="v690-access"><b>Free:</b> 15 ünite + finaller + Smart Review + resmî U03 medya erişimi.<br><b>Premium:</b> ∞ enerji + gelişmiş analiz + reklamsız/konforlu kullanım + kozmetik görünüm.</div>';
  const dots=[0,1,2,3,4,5].map(i=>`<i class="${i===step?'active':''}"></i>`).join('');
  sheet(titles[step],'<div class="v5-onboarddots">'+dots+'</div>'+b+primary(step===5?'Yolculuğa başla →':'Devam et →',step===5?'finishOnboarding()':`onboarding(${step+1})`)+(step?list('← Geri',`onboarding(${step-1})`,''):''));
 };
 window.finishOnboarding=function(){ensure();state.onboarded=true;state.onboardingVersion=ONBOARDING_VERSION;saveState();closeSheet();updateUI();try{scrollToCurrent('U01')}catch(_){}};
 document.addEventListener('deen:settings-rendered',()=>{try{injectSettings()}catch(e){console.warn('V9.5 settings',e)}});
 document.addEventListener('deen:profile-rendered',()=>{try{injectProfileCard()}catch(e){console.warn('V9.5 profile',e)}});
 document.addEventListener('deen:question-rendered',event=>{
  try{
   applyQuestionUI();
   const run=()=>{applyQuestionUI();adaptOverlay(document)};
   if(!window.DEEN_RUNTIME_SCHEDULE?.question?.('v950-question-ui',event?.detail,run,{raf:true,delays:[95]}))setTimeout(run,95);
  }catch(e){console.warn('V9.5 render',e)}
 });
 document.addEventListener('deen:question-graded',event=>{
  try{
   const q=event?.detail?.question||currentQuestion();
   const correct=event?.detail?.correct===true;
   applyFeedback(correct,q);
   const run=()=>applyFeedback(correct,q);
   if(!window.DEEN_RUNTIME_SCHEDULE?.question?.('v950-feedback',event?.detail,run,{delays:[35]}))setTimeout(run,35);
  }catch(e){console.warn('V9.5 feedback',e)}
 });
 document.addEventListener('deen:state-saving',()=>{ensure()});
 try{if(window.saveState)saveState=window.saveState;if(window.profileView)profileView=window.profileView;if(window.settingsPanel)settingsPanel=window.settingsPanel}catch(_){}
 const observer=new MutationObserver(mutations=>{
  const overlayAdded=mutations.some(m=>[...m.addedNodes].some(node=>{
   if(node?.nodeType!==1)return false;
   return node.matches?.('.v910-overlay')||node.closest?.('.v910-overlay')||node.querySelector?.('.v910-overlay');
  }));
  if(overlayAdded)queueMicrotask(()=>{try{adaptOverlay(document)}catch(_){}});
 });
 const lesson=document.getElementById('lesson');if(lesson)observer.observe(lesson,{childList:true,subtree:true});
 function activeQuestions(){const out=[];for(const stage of TARGETS){let qs=[];try{qs=typeof chooseQuestions==='function'?chooseQuestions(stage):window.chooseQuestions?.(stage)||[]}catch(_){}out.push(...qs)}return out}
 function audit(){
  const questions=activeQuestions(),byStage={};let pass=true;
  for(const stage of TARGETS){const qs=questions.filter(q=>q.stage_id===stage),issues=[];if(qs.length!==12)issues.push('count:'+qs.length);for(const q of qs){for(const p of Object.keys(PROFILES)){const stem=presentQuestion(q.question_tr||'',p),exp=presentExplanation(q.explanation_tr||'',p,true);if(!stem.trim())issues.push(q.id+':'+p+':stem');if((q.explanation_tr||'')&&!exp.trim())issues.push(q.id+':'+p+':exp')}if(Array.isArray(q.options_tr)&&q.correct_answer!=null&&!q.options_tr.includes(q.correct_answer))issues.push(q.id+':answer')};byStage[stage]={count:qs.length,issues,pass:!issues.length};if(issues.length)pass=false}
  const changed={child:questions.filter(q=>presentQuestion(q.question_tr||'', 'child')!==String(q.question_tr||'')).length,teen:questions.filter(q=>presentQuestion(q.question_tr||'', 'teen')!==String(q.question_tr||'')).length};
  pass=pass&&questions.length===84&&changed.child===84&&changed.teen===84;
  lastAudit={version:VERSION,build:BUILD,pass,total:questions.length,expected:84,profile:active(),byStage,changedStems:changed,answerKeysUntouched:true,at:Date.now()};return clone(lastAudit)
 }
 ensure();try{saveState()}catch(_){}setTimeout(()=>{try{updateUI();injectProfileCard();lastAudit=audit()}catch(e){console.warn('V9.5 install',e)}},120);
 window.DEEN_AGE_PROFILE={version:VERSION,build:BUILD,profiles:clone(PROFILES),get:active,set:setProfile,openPicker,presentQuestion,presentExplanation,apply:()=>{applyQuestionUI();adaptOverlay(document)},audit,check:()=>lastAudit||audit()};
 document.documentElement.dataset.deenAgeProfiles='ready';
})();

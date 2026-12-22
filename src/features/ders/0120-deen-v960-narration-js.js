
(()=>{
 if(window.__deenV960Narration)return;window.__deenV960Narration=true;
 const VERSION='9.6.0-ACCESSIBLE-NARRATION',BUILD='960tts1',STATE_VERSION=19;
 let speaks=0,stops=0,questionButtons=0,feedbackButtons=0,lastAudit=null,lastVoice='',lastError='';
 const rateMap={slow:.82,normal:.95,fast:1.08};
 function getState(){try{return state}catch(_){return window.state}}
 function getSession(){try{return session}catch(_){return window.session}}
 function ensure(){
  const s=getState();if(!s||typeof s!=='object')return null;
  s.settings=s.settings&&typeof s.settings==='object'?s.settings:{};
  if(typeof s.settings.narration!=='boolean')s.settings.narration=true;
  if(typeof s.settings.narrationAutoQuestion!=='boolean')s.settings.narrationAutoQuestion=false;
  if(typeof s.settings.narrationAutoFeedback!=='boolean')s.settings.narrationAutoFeedback=false;
  if(!rateMap[s.settings.narrationRate])s.settings.narrationRate='normal';
  s.narrationVersion=1;s.stateVersion=Math.max(STATE_VERSION,Number(s.stateVersion)||0);
  return s;
 }
 function supported(){return !!(window.speechSynthesis&&window.SpeechSynthesisUtterance)}
 function currentQuestion(){const s=getSession();return s?.questions?.[Number(s?.index)||0]||null}
 function profile(){try{return window.DEEN_AGE_PROFILE?.get?.()||'adult'}catch(_){return 'adult'}}
 function isMediaQuestion(q){
  const type=String(q?.activity_type||q?.question_type||q?.type||'').toLowerCase();
  const req=String(q?.asset_requirement||'').toLowerCase();
  return ['listening','listen_select','pronunciation','audio'].some(x=>type.includes(x))||req.includes('audio_')||req.includes('recitation')||req.includes('pronunciation');
 }
 function stripArabic(text){return String(text??'').replace(/[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF]+(?:[\s\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF]+)*/g,' Arapça metin ekranda gösteriliyor. ')}
 function clean(text){return stripArabic(text).replace(/[◇✦✓×→↗★☾]/g,' ').replace(/\s+/g,' ').replace(/\s+([?.!,;:])/g,'$1').replace(/([.!?])(?:\s*[.!?])+/g,'$1').trim()}
 function visibleText(el){if(!el)return'';const st=getComputedStyle(el);if(st.display==='none'||st.visibility==='hidden'||el.closest('[hidden]'))return'';return clean(el.innerText||el.textContent||'')}
 function uniqueTexts(nodes){const seen=new Set(),out=[];nodes.forEach(el=>{const t=visibleText(el);if(t&&!seen.has(t)){seen.add(t);out.push(t)}});return out}
 function questionText(q=currentQuestion()){
  if(!q)return'';
  const frame=document.querySelector('.question-frame');if(!frame)return clean(q.question_tr||q.prompt||'');
  const instruction=visibleText(document.getElementById('qType'));
  const prompt=visibleText(document.getElementById('questionText')||frame.querySelector('.question')||frame.querySelector('.v856-swipe-text'))||clean(q.question_tr||q.prompt||''); // some layouts draw the question elsewhere and hide this one
  const selectors=['#answerArea .option-label','#answerArea .fill-choice','#answerArea .fill-chip','#answerArea .seq-chip','#answerArea .v853-match-card','#answerArea .match-card','#answerArea .v854-seq-card','#answerArea .v856-swipe-choice','#answerArea .v857-choice-card','#answerArea .choice-card'];
  const items=uniqueTexts([...frame.querySelectorAll(selectors.join(','))]);
  let text=[instruction,prompt].filter(Boolean).join('. ');
  if(items.length){text+=(text?'. ':'')+'Seçenekler. '+items.map((x,i)=>`${i+1}. ${x}`).join('. ')}
  return clean(text);
 }
 function feedbackText(){
  const title=visibleText(document.getElementById('feedbackTitle'));
  const body=visibleText(document.getElementById('feedbackText'));
  return clean([title,body].filter(Boolean).join('. '));
 }
 function selectVoice(){
  if(!supported())return null;const voices=window.speechSynthesis.getVoices?.()||[];
  const app=window.DEEN_APP_LOCALE?.get?.()||'tr';if(app!=='tr'){const own=voices.filter(v=>String(v.lang||'').toLowerCase().split(/[_-]/)[0]===app);const voice=own.find(v=>v.localService)||own[0]||null;lastVoice=voice?.name||'';return voice;}
  const tr=voices.filter(v=>/^tr([_-]|$)/i.test(v.lang||''));
  const voice=tr.find(v=>v.localService)||tr[0]||voices.find(v=>/^tr/i.test(v.lang||''))||null;
  lastVoice=voice?.name||'';return voice;
 }
 function stop(reason='manual'){
  if(!supported())return false;try{window.speechSynthesis.cancel();stops++;document.querySelectorAll('.v960-speak.active').forEach(b=>{b.classList.remove('active');b.setAttribute('aria-pressed','false');b.querySelector('[data-v960-label]')&&(b.querySelector('[data-v960-label]').textContent=b.dataset.idleLabel||'Dinle')});document.documentElement.dataset.deenNarrating='false';return true}catch(e){lastError=String(e?.message||e);return false}
 }
 function speak(text,{kind='question',button=null}={}){
  const s=ensure();if(!s?.settings?.narration||!supported())return false;
  const q=currentQuestion();if(isMediaQuestion(q)){try{toast?.('Bu içerikte yalnız doğrulanmış ses kaydı kullanılır.')}catch(_){}return false}
  const value=clean(text);if(!value)return false;stop('replace');
  try{
   const u=new SpeechSynthesisUtterance(value);u.lang={en:'en-US',de:'de-DE',fr:'fr-FR',ar:'ar-SA'}[window.DEEN_APP_LOCALE?.get?.()]||'tr-TR';u.rate=rateMap[s.settings.narrationRate]||.95;u.pitch=1;u.volume=1;
   const voice=selectVoice();if(voice)u.voice=voice;
   if(button){button.classList.add('active');button.setAttribute('aria-pressed','true');const label=button.querySelector('[data-v960-label]');if(label)label.textContent='Durdur'}
   document.documentElement.dataset.deenNarrating=kind;speaks++;
   const done=()=>{if(button){button.classList.remove('active');button.setAttribute('aria-pressed','false');const label=button.querySelector('[data-v960-label]');if(label)label.textContent=button.dataset.idleLabel||'Dinle'}document.documentElement.dataset.deenNarrating='false'};
   u.onend=done;u.onerror=e=>{lastError=String(e?.error||'speech_error');done()};window.speechSynthesis.speak(u);return true;
  }catch(e){lastError=String(e?.message||e);return false}
 }
 function makeButton(label,kind,reader,extra=''){
  const b=document.createElement('button');b.type='button';b.className='v960-speak '+extra;b.dataset.idleLabel=label;b.setAttribute('aria-pressed','false');b.setAttribute('aria-label',label);b.innerHTML='<span aria-hidden="true">🔊</span><span data-v960-label>'+label+'</span>';
  b.onclick=()=>{if(b.classList.contains('active'))stop('toggle');else speak(reader(),{kind,button:b})};return b;
 }
 function mountQuestion(){
  ensure();stop('question-change');document.querySelector('.v960-narration-bar')?.remove();
  const q=currentQuestion(),frame=document.querySelector('.question-frame');if(!q||!frame||isMediaQuestion(q))return false;
  const bar=document.createElement('div');bar.className='v960-narration-bar';
  const b=makeButton('Soruyu dinle','question',()=>questionText(q));bar.append(b);
  const note=document.createElement('span');note.className='v960-narration-note';note.textContent='Soru ve ekrandaki seçenekler okunur.';bar.append(note);
  const anchor=document.getElementById('answerArea')||frame.querySelector('.options');anchor?.before(bar);questionButtons++;
  const s=ensure();bar.hidden=!s.settings.narration;
  if(s.settings.narrationAutoQuestion&&s.settings.narration&&supported())setTimeout(()=>{if(currentQuestion()===q&&!document.getElementById('feedback')?.classList.contains('show'))speak(questionText(q),{kind:'question',button:b})},180);
  return true;
 }
 function mountFeedback(correct,q=currentQuestion()){
  /* The result sheet has no listen button and its text is never read aloud (asked for: the sheet stays quiet).
     Any button left over from an earlier render is removed. */
  document.querySelector('.v960-feedback-speak')?.remove();
  return false;
 }
 function setSetting(key,value){const s=ensure();if(!s)return false;s.settings[key]=value;if(key==='narration'&&!value)stop('disabled');try{saveState()}catch(_){}try{refresh()}catch(_){}return true}
 function setRate(value){if(!rateMap[value])return false;setSetting('narrationRate',value);try{settingsPanel?.()}catch(_){}return true}
 function injectSettings(){
  const body=document.getElementById('v5SheetBody');if(!body||body.querySelector('.v960-narration-settings'))return false;const s=ensure();
  const group=document.createElement('div');group.className='v690-setting-group v960-narration-settings';
  const copy={tr:'Soru, seçenek ve açıklamaları telefonunun sesiyle dinle. Kur’an okuyuşu ve şehadet yapay sesle okunmaz.',en:'Listen to questions, options and explanations in your phone’s voice. Quran recitation and the Shahada are never read by an artificial voice.',de:'Höre Fragen, Antworten und Erklärungen mit der Stimme deines Telefons. Koranrezitation und Schahada werden nie von einer künstlichen Stimme gelesen.',fr:'Écoute les questions, les réponses et les explications avec la voix de ton téléphone. La récitation du Coran et la Shahada ne sont jamais lues par une voix artificielle.',ar:'استمع إلى الأسئلة والخيارات والشروح بصوت هاتفك. لا تُقرأ تلاوة القرآن والشهادتان بصوت اصطناعي أبدًا.'}[window.DEEN_APP_LOCALE?.get?.()||'tr'];
  const auto={tr:'Soruyu otomatik oku',en:'Read the question automatically',de:'Frage automatisch vorlesen',fr:'Lire automatiquement la question',ar:'اقرأ السؤال تلقائيًا'}[window.DEEN_APP_LOCALE?.get?.()||'tr'];
  group.innerHTML=`<small>SESLİ ANLATIM</small><p class="v960-setting-copy">${copy}</p><label class="v5-toggle"><span>Sesli anlatım düğmeleri</span><input type="checkbox" ${s.settings.narration?'checked':''}></label><label class="v5-toggle"><span>${auto}</span><input data-v960-autoq type="checkbox" ${s.settings.narrationAutoQuestion?'checked':''}></label><label class="v5-toggle"><span>Açıklamayı otomatik oku</span><input data-v960-autof type="checkbox" ${s.settings.narrationAutoFeedback?'checked':''}></label><div class="v960-rate-row">${[['slow','Yavaş'],['normal','Normal'],['fast','Hızlı']].map(([k,t])=>`<button type="button" class="v960-rate-btn ${s.settings.narrationRate===k?'selected':''}" data-rate="${k}">${t}</button>`).join('')}</div>${supported()?'':'<p class="v960-tts-unavailable">Bu tarayıcı konuşma sentezini desteklemiyor. Metinler normal biçimde kullanılmaya devam eder.</p>'}`;
  const toggles=group.querySelectorAll('input');toggles[0].onchange=e=>setSetting('narration',e.target.checked);toggles[1].onchange=e=>setSetting('narrationAutoQuestion',e.target.checked);toggles[2].onchange=e=>setSetting('narrationAutoFeedback',e.target.checked);group.querySelectorAll('[data-rate]').forEach(b=>b.onclick=()=>setRate(b.dataset.rate));
  const first=body.querySelector('.v690-setting-group');first?first.after(group):body.prepend(group);return true;
 }
 function refresh(){const q=currentQuestion();const bar=document.querySelector('.v960-narration-bar');if(bar)bar.hidden=!ensure().settings.narration;const fb=document.querySelector('.v960-feedback-speak');if(fb)fb.hidden=!ensure().settings.narration;if(q&&!bar&&!document.getElementById('resultView')?.classList.contains('show'))mountQuestion()}
 document.addEventListener('deen:question-rendering',()=>stop('render'));
 document.addEventListener('deen:question-rendered',event=>{
  const run=()=>mountQuestion();
  if(!window.DEEN_RUNTIME_SCHEDULE?.question?.('v960-narration',event?.detail,run,{delays:[130]}))setTimeout(run,130);
 });
 document.addEventListener('deen:question-grading',()=>stop('answer'));
 document.addEventListener('deen:question-graded',event=>{
  const correct=event?.detail?.correct===true,q=event?.detail?.question||currentQuestion();
  const run=()=>mountFeedback(correct,q);
  if(!window.DEEN_RUNTIME_SCHEDULE?.question?.('v960-narration',event?.detail,run,{delays:[70]}))setTimeout(run,70);
 });
 document.addEventListener('deen:question-advancing',()=>stop('next'));
 document.addEventListener('deen:lesson-closing',()=>stop('close'));
 document.addEventListener('deen:navigating',()=>stop('navigate'));
 document.addEventListener('deen:settings-rendered',()=>{try{injectSettings()}catch(e){lastError=String(e?.message||e)}});
 document.addEventListener('deen:state-saving',()=>{ensure()});
 try{if(window.saveState)saveState=window.saveState;if(window.settingsPanel)settingsPanel=window.settingsPanel}catch(_){}
 function activeU01(){const stages=['U01-S01','U01-S02','U01-S03','U01-S04','U01-S05','U01-S06','U01-S07'],out=[];for(const id of stages){try{out.push(...(typeof chooseQuestions==='function'?chooseQuestions(id):window.chooseQuestions?.(id)||[]))}catch(_){}}return out}
 function audit(){
  const qs=activeU01(),media=qs.filter(isMediaQuestion),narratable=qs.filter(q=>!isMediaQuestion(q));
  const issues=[];if(qs.length!==84)issues.push('u01_count:'+qs.length);if(!ensure()?.settings)issues.push('settings');if(typeof speak!=='function')issues.push('speak');
  lastAudit={version:VERSION,build:BUILD,pass:issues.length===0,totalU01:qs.length,narratable:narratable.length,mediaProtected:media.length,issues,speechApi:supported(),profile:profile(),settings:{...ensure().settings,narrationRate:ensure().settings.narrationRate},buttons:{question:questionButtons,feedback:feedbackButtons},events:{speaks,stops},lastVoice,lastError,at:Date.now()};return JSON.parse(JSON.stringify(lastAudit))
 }
 ensure();try{saveState()}catch(_){}setTimeout(()=>{try{refresh();lastAudit=audit()}catch(e){lastError=String(e?.message||e)}},160);
 window.DEEN_NARRATION={version:VERSION,build:BUILD,supported,questionText,feedbackText,speakQuestion:()=>speak(questionText(),{kind:'question'}),speakFeedback:()=>speak(feedbackText(),{kind:'feedback'}),stop,setSetting,setRate,refresh,audit,check:()=>lastAudit||audit()};
 document.documentElement.dataset.deenNarration='ready';
})();

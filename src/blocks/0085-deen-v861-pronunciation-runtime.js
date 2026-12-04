
(()=>{
 if(window.__deenV861Pronunciation)return;window.__deenV861Pronunciation=true;
 const VERSION='9.9.64-PRONUNCIATION-EVENT-PRACTICE',BUILD='9964pronlifecycle1';
 let rounds=0,attempts=0,recognitions=0,completed=0,refPlays=0;
 let refAudio=null,recognizer=null,stream=null,recorder=null,chunks=[],stopTimer=0,userUrl='';
 function kind(q){return String(q?.type||q?.question_type||q?.activity_type||'').toLowerCase()}
 function eligible(q){return !!q&&['pronunciation','pronounce','speaking','repeat_after_me','speak'].includes(kind(q))}
 function currentQuestion(){try{return session?.questions?.[session.index]||null}catch(_){return null}}
 function target(q){return String(q?.target_text_tr||q?.target_text||q?.targetText||q?.phrase_tr||q?.phrase||q?.text_to_repeat||q?.correct_answer||q?.answer||'').trim()}
 function audioSource(q){return String(q?.audio_url||q?.audio_src||q?.reference_audio_url||q?.voice_url||q?.media_url||q?.audio||'').trim()}
 function norm(v){return String(v??'').normalize('NFKD').toLocaleLowerCase('tr-TR').replace(/[ً-ٰٟۖ-ۭ]/g,'').replace(/ـ/g,'').replace(/[إأآٱ]/g,'ا').replace(/ى/g,'ي').replace(/[^p{L}p{N}s]/gu,' ').replace(/s+/g,' ').trim()}
 function similarity(a,b){a=norm(a);b=norm(b);if(!a&&!b)return 1;if(!a||!b)return 0;const m=a.length,n=b.length,dp=new Array(n+1);for(let j=0;j<=n;j++)dp[j]=j;for(let i=1;i<=m;i++){let prev=dp[0];dp[0]=i;for(let j=1;j<=n;j++){const tmp=dp[j],cost=a[i-1]===b[j-1]?0:1;dp[j]=Math.min(dp[j]+1,dp[j-1]+1,prev+cost);prev=tmp}}return Math.max(0,1-dp[n]/Math.max(m,n))}
 function stopRef(){if(refAudio){try{refAudio.pause();refAudio.currentTime=0}catch(_){}refAudio=null}}
 function cleanupMic(){clearTimeout(stopTimer);try{recognizer?.abort?.()}catch(_){}recognizer=null;try{if(recorder&&recorder.state!=='inactive')recorder.stop()}catch(_){}recorder=null;try{stream?.getTracks?.().forEach(t=>t.stop())}catch(_){}stream=null;chunks=[]}
 function cleanup(){stopRef();cleanupMic();if(userUrl){try{URL.revokeObjectURL(userUrl)}catch(_){}userUrl=''}}
 function haptic(){try{navigator.vibrate?.(14)}catch(_){}}
 function decorate(){
  cleanup();
  const q=currentQuestion(),area=document.getElementById('answerArea'),frame=document.querySelector('.question-frame');
  frame?.classList.remove('v861-pron-mode');
  if(!eligible(q)||!area)return false;
  const phrase=target(q);if(!phrase)return false;
  rounds++;frame?.classList.remove('v852-card-mode','v859-mcq-mode','v860-listen-mode');frame?.classList.add('v861-pron-mode');
  const hint=document.getElementById('qType');if(hint)hint.textContent='Dinle · mikrofona bas · tekrar et.';
  const question=document.getElementById('questionText');if(question)question.textContent=String(q.instruction_tr||q.question_tr||q.prompt_tr||'Aşağıdaki ifadeyi sesli tekrar et.');
  area.innerHTML='';
  const wrap=document.createElement('div');wrap.className='v861-pron-wrap';
  const targetCard=document.createElement('div');targetCard.className='v861-target';targetCard.innerHTML='<div class="v861-target-label">TEKRAR EDECEĞİN İFADE</div><div class="v861-target-text"></div><div class="v861-target-hint">Önce örneği dinle, sonra kendi sesinle tekrar et.</div>';targetCard.querySelector('.v861-target-text').textContent=phrase;
  const reference=document.createElement('div');reference.className='v861-reference';
  const refBtn=document.createElement('button');refBtn.type='button';refBtn.className='v861-ref-play';refBtn.textContent='▶';refBtn.setAttribute('aria-label','Örnek telaffuzu dinle');
  const refCopy=document.createElement('div');refCopy.className='v861-ref-copy';refCopy.innerHTML='<b>Örnek telaffuz</b><span></span>';reference.append(refBtn,refCopy);
  const src=audioSource(q);refCopy.querySelector('span').textContent=src?'Onaylı ses kaydını istediğin kadar dinleyebilirsin.':'Bu içerik için henüz onaylı örnek ses bağlanmadı.';
  if(!src)refBtn.disabled=true;else{refAudio=new Audio();refAudio.preload='metadata';refAudio.src=src;refAudio.addEventListener('playing',()=>{refBtn.classList.add('playing');refBtn.textContent='Ⅱ';refPlays++});refAudio.addEventListener('pause',()=>{refBtn.classList.remove('playing');refBtn.textContent='▶'});refAudio.addEventListener('ended',()=>{refBtn.classList.remove('playing');refBtn.textContent='▶'});refAudio.addEventListener('error',()=>{refBtn.disabled=true;refCopy.querySelector('span').textContent='Örnek ses yüklenemedi; kaynak kontrol edilmeli.'});refBtn.onclick=async()=>{if(!refAudio)return;if(!refAudio.paused){refAudio.pause();return}try{await refAudio.play()}catch(err){console.error('DEEN pronunciation reference',err)}}}
  const micCard=document.createElement('div');micCard.className='v861-mic-card';
  const wave=document.createElement('div');wave.className='v861-wave';for(let i=0;i<18;i++)wave.append(document.createElement('i'));
  const mic=document.createElement('button');mic.type='button';mic.className='v861-mic';mic.textContent='●';mic.setAttribute('aria-label','Telaffuz kaydını başlat');
  const micTitle=document.createElement('div');micTitle.className='v861-mic-title';micTitle.textContent='Mikrofona bas ve tekrar et';
  const micSub=document.createElement('div');micSub.className='v861-mic-sub';micSub.textContent='İlk denemede mükemmel olmak zorunda değil.';
  micCard.append(wave,mic,micTitle,micSub);
  const heard=document.createElement('div');heard.className='v861-heard';heard.innerHTML='<small>SİSTEMİN DUYDUĞU</small><b></b><em></em>';
  const selfAudio=document.createElement('audio');selfAudio.className='v861-self-audio';selfAudio.controls=true;heard.append(selfAudio);
  const actions=document.createElement('div');actions.className='v861-actions';
  const retry=document.createElement('button');retry.type='button';retry.className='v861-retry';retry.textContent='TEKRAR DENE';retry.disabled=true;
  const finish=document.createElement('button');finish.type='button';finish.className='v861-finish';finish.textContent='PRATİĞİ TAMAMLA';finish.disabled=true;actions.append(retry,finish);
  const note=document.createElement('div');note.className='v861-note';note.textContent='Bu sürüm yaklaşık konuşma eşleşmesi verir; düşük eşleşme can veya enerji götürmez ve dinî telaffuz için kesin hüküm sayılmaz.';
  wrap.append(targetCard,reference,micCard,heard,actions,note);area.append(wrap);
  let recording=false,attempted=false,transcript='',finalized=false;
  const SR=window.SpeechRecognition||window.webkitSpeechRecognition||null;
  const lang=String(q.speech_lang||q.audio_lang||(/[؀-ۿ]/.test(phrase)?'ar-SA':'tr-TR'));
  function showResult(text){
   transcript=String(text||'').trim();heard.classList.add('show');heard.classList.remove('good','warn');const b=heard.querySelector('b'),em=heard.querySelector('em');
   b.textContent=transcript||'Metin güvenilir biçimde çözümlenemedi.';
   if(transcript){recognitions++;const s=similarity(phrase,transcript);if(s>=.72){heard.classList.add('good');em.textContent='Çok yakın · güzel tekrar.'}else if(s>=.5){heard.classList.add('warn');em.textContent='İyi başlangıç · istersen bir kez daha dene.'}else{heard.classList.add('warn');em.textContent='Bir kez daha yavaş ve net tekrar etmeyi dene.'}}
   else em.textContent='Kaydını dinleyebilir veya tekrar deneyebilirsin.';
   retry.disabled=false;finish.disabled=false;
  }
  function finalize(){
   if(finalized)return;finalized=true;recording=false;micCard.classList.remove('recording');mic.textContent='●';mic.setAttribute('aria-label','Telaffuz kaydını başlat');micTitle.textContent='Denemen kaydedildi';attempted=true;haptic();
   try{if(recorder&&recorder.state!=='inactive')recorder.stop()}catch(_){}
   try{stream?.getTracks?.().forEach(t=>t.stop())}catch(_){}stream=null;
   setTimeout(()=>{if(!transcript)showResult('')},180);
  }
  async function start(){
   if(recording)return finalize();
   stopRef();finalized=false;transcript='';attempts++;heard.classList.remove('show','good','warn');retry.disabled=true;finish.disabled=true;if(userUrl){try{URL.revokeObjectURL(userUrl)}catch(_){}userUrl='';selfAudio.removeAttribute('src');selfAudio.classList.remove('show')}
   if(!navigator.mediaDevices?.getUserMedia){heard.classList.add('show','warn');heard.querySelector('b').textContent='Bu tarayıcı mikrofon kaydını desteklemiyor.';heard.querySelector('em').textContent='Başka bir güncel tarayıcıyla tekrar deneyebilirsin.';return}
   try{stream=await navigator.mediaDevices.getUserMedia({audio:true})}catch(err){heard.classList.add('show','warn');heard.querySelector('b').textContent='Mikrofon izni alınamadı.';heard.querySelector('em').textContent='Mikrofon iznini açıp tekrar deneyebilirsin.';console.error('DEEN pronunciation mic',err);return}
   recording=true;micCard.classList.add('recording');mic.textContent='■';mic.setAttribute('aria-label','Kaydı durdur');micTitle.textContent='Dinliyorum…';micSub.textContent='Bitirince mikrofona tekrar dokun.';
   if(window.MediaRecorder){try{chunks=[];recorder=new MediaRecorder(stream);recorder.ondataavailable=e=>{if(e.data?.size)chunks.push(e.data)};recorder.onstop=()=>{if(chunks.length){const blob=new Blob(chunks,{type:recorder?.mimeType||'audio/webm'});userUrl=URL.createObjectURL(blob);selfAudio.src=userUrl;selfAudio.classList.add('show')}};recorder.start()}catch(err){console.warn('DEEN pronunciation recorder',err)}}
   if(SR){try{recognizer=new SR();recognizer.lang=lang;recognizer.interimResults=true;recognizer.continuous=false;recognizer.maxAlternatives=1;recognizer.onresult=e=>{let txt='';for(let i=0;i<e.results.length;i++)txt+=e.results[i][0]?.transcript||'';transcript=txt.trim();if(transcript){heard.classList.add('show');heard.querySelector('b').textContent=transcript;heard.querySelector('em').textContent='Dinliyorum…'}};recognizer.onerror=e=>{console.warn('DEEN pronunciation recognition',e.error)};recognizer.onend=()=>{if(recording)finalize();if(transcript)showResult(transcript)};recognizer.start()}catch(err){console.warn('DEEN pronunciation recognition start',err)}}
   stopTimer=setTimeout(finalize,8000);
  }
  mic.onclick=start;retry.onclick=start;
  finish.onclick=()=>{
   if(!attempted)return;cleanupMic();completed++;finish.disabled=true;retry.disabled=true;
   try{completeQuestion(true,q)}catch(err){finish.disabled=false;retry.disabled=false;console.error('DEEN pronunciation complete',err);return}
   const ft=document.getElementById('feedbackTitle'),fb=document.getElementById('feedbackText');if(ft)ft.textContent='✓ TELAFFUZ PRATİĞİ TAMAMLANDI';if(fb)fb.textContent=transcript?'Sistem yaklaşık olarak “'+transcript+'” duydu. Bu geri bildirim pratik içindir; kesin telaffuz hükmü değildir.':'Sesli tekrarını yaptın. İstersen ileride bu ifadeyi yeniden çalışabilirsin.';
   try{document.dispatchEvent(new CustomEvent('deen:pronunciation:complete',{detail:{version:VERSION,id:q.id||'',attempts,recognized:!!transcript,language:lang}}))}catch(_){}
  };
  return true;
 }
 function onBeforeRender(){
  cleanup();
  document.querySelector('.question-frame')?.classList.remove('v861-pron-mode');
 }
 function onRendered(){queueMicrotask(decorate)}
 document.addEventListener('deen:question-rendering',onBeforeRender);
 document.addEventListener('deen:question-rendered',onRendered);
 window.addEventListener('beforeunload',cleanup);
 window.DEEN_PRONUNCIATION_PRACTICE={version:VERSION,build:BUILD,eligible,decorate,practiceFirst:true,noPenalty:true,requiresApprovedReferenceAudio:true,check:()=>({version:VERSION,build:BUILD,ready:true,rounds,attempts,recognitions,completed,refPlays,speechRecognition:!!(window.SpeechRecognition||window.webkitSpeechRecognition),mediaRecorder:!!window.MediaRecorder,active:!!document.querySelector('.v861-pron-mode'),eventDriven:true})};
 document.documentElement.dataset.deenPronunciation='ready';
})();


(()=>{
 if(window.__deenV860Listen)return;window.__deenV860Listen=true;
 const VERSION='9.9.63-LISTEN-EVENT-RUNTIME',BUILD='9963renderlifecycle1';
 let rounds=0,plays=0,answers=0,correctAnswers=0,autoAdvanced=0,advanceTimer=0,audio=null,unlockTimer=0;
 const norm=v=>String(v??'').trim().toLocaleLowerCase('tr-TR').replace(/\s+/g,' ');
 function kind(q){return String(q?.type||q?.question_type||q?.activity_type||'').toLowerCase()}
 function eligible(q){return !!q&&['listen_select','listen-and-select','audio_select','audio_choice'].includes(kind(q))&&Array.isArray(q.options_tr)&&q.options_tr.length>=2&&q.options_tr.length<=4}
 function currentQuestion(){try{return session?.questions?.[session.index]||null}catch(_){return null}}
 function audioSource(q){return String(q?.audio_url||q?.audio_src||q?.audio_source||q?.voice_url||q?.media_url||q?.audio||'').trim()}
 function stopAudio(){clearTimeout(unlockTimer);if(audio){try{audio.pause();audio.currentTime=0}catch(_){}audio=null}}
 function haptic(ok){try{navigator.vibrate?.(ok?16:[10,22,10])}catch(_){}}
 function decorate(){
  clearTimeout(advanceTimer);stopAudio();
  const q=currentQuestion(),area=document.getElementById('answerArea'),frame=document.querySelector('.question-frame');
  frame?.classList.remove('v860-listen-mode');
  if(!eligible(q)||!area)return false;
  rounds++;frame?.classList.remove('v852-card-mode','v859-mcq-mode');frame?.classList.add('v860-listen-mode');
  const hint=document.getElementById('qType');if(hint)hint.textContent='Önce dinle · sonra doğru cevabı seç.';
  const src=audioSource(q);area.innerHTML='';
  const card=document.createElement('div');card.className='v860-audio-card';
  const top=document.createElement('div');top.className='v860-audio-top';
  const play=document.createElement('button');play.type='button';play.className='v860-play';play.setAttribute('aria-label','Ses kaydını oynat');play.textContent='▶';
  const info=document.createElement('div');info.className='v860-audio-info';
  const title=document.createElement('b');title.textContent=String(q.audio_title_tr||q.audio_label_tr||'Ses kaydını dinle');
  const sub=document.createElement('span');sub.textContent=String(q.audio_hint_tr||'Kaydı istediğin kadar tekrar dinleyebilirsin.');info.append(title,sub);top.append(play,info);
  const wave=document.createElement('div');wave.className='v860-wave';wave.setAttribute('aria-hidden','true');for(let i=0;i<18;i++)wave.append(document.createElement('i'));
  const state=document.createElement('div');state.className='v860-audio-state';state.innerHTML='<span>DİNLEME DURUMU</span><b>ÖNCE SESİ DİNLE</b>';
  card.append(top,wave,state);
  const hear=document.createElement('div');hear.className='v860-hear-first';hear.textContent='SEÇENEKLER DİNLEDİKTEN SONRA AÇILIR';
  const list=document.createElement('div');list.className='v860-list locked';
  area.append(card,hear,list);
  let heard=false,locked=false;
  const setPlaying=on=>{play.classList.toggle('playing',on);wave.classList.toggle('playing',on);play.textContent=on?'Ⅱ':'▶';play.setAttribute('aria-label',on?'Ses kaydını duraklat':'Ses kaydını oynat')};
  const unlock=()=>{if(heard)return;heard=true;list.classList.remove('locked');list.querySelectorAll('button').forEach(b=>b.disabled=false);state.classList.add('ready');state.querySelector('b').textContent='DİNLENDİ · SEÇEBİLİRSİN';hear.textContent='ŞİMDİ DOĞRU CEVABI SEÇ';try{document.dispatchEvent(new CustomEvent('deen:listen:unlocked',{detail:{version:VERSION,id:q.id||''}}))}catch(_){}};
  if(!src){play.disabled=true;state.classList.add('error');state.querySelector('b').textContent='SES KAYDI BAĞLI DEĞİL';sub.textContent='Bu soru yayınlanmadan önce onaylı bir ses dosyası bağlanmalı.'}
  else{
   audio=new Audio();audio.preload='metadata';audio.src=src;
   audio.addEventListener('playing',()=>{setPlaying(true);plays++;clearTimeout(unlockTimer);unlockTimer=setTimeout(unlock,550);try{document.dispatchEvent(new CustomEvent('deen:listen:play',{detail:{version:VERSION,id:q.id||'',plays}}))}catch(_){}});
   audio.addEventListener('pause',()=>setPlaying(false));audio.addEventListener('ended',()=>{setPlaying(false);unlock()});
   audio.addEventListener('error',()=>{setPlaying(false);play.disabled=true;state.classList.add('error');state.querySelector('b').textContent='SES YÜKLENEMEDİ';sub.textContent='Ses kaynağını kontrol et.'});
   play.onclick=async()=>{if(!audio)return;if(!audio.paused){audio.pause();return}try{await audio.play()}catch(err){state.classList.add('error');state.querySelector('b').textContent='OYNATMA BAŞLATILAMADI';console.error('DEEN listen audio',err)}};
  }
  q.options_tr.forEach((opt,idx)=>{
   const b=document.createElement('button');b.type='button';b.className='option v860-choice';b.disabled=!heard;
   const num=document.createElement('span');num.className='v860-choice-num';num.textContent=String(idx+1);
   const label=document.createElement('span');label.className='option-label';label.textContent=String(opt);
   const arrow=document.createElement('span');arrow.className='v860-choice-arrow';arrow.textContent='›';b.append(num,label,arrow);list.append(b);
   b.onclick=e=>{
    e.preventDefault();e.stopPropagation();if(!heard||locked||document.getElementById('feedback')?.classList.contains('show'))return;locked=true;answers++;stopAudio();
    const value=String(opt),correct=norm(value)===norm(q.correct_answer);if(correct)correctAnswers++;haptic(correct);
    try{submitAnswer(value,b)}catch(err){locked=false;console.error('DEEN listen submit',err);return}
    list.classList.add('resolved');const ft=document.getElementById('feedbackTitle');
    if(correct){if(ft)ft.textContent='✓ DOĞRU DUYDUN';advanceTimer=setTimeout(()=>{const btn=document.getElementById('continueBtn');if(btn&&!btn.disabled&&document.getElementById('feedback')?.classList.contains('show')){autoAdvanced++;btn.click()}},1100)}
    else if(ft)ft.textContent='Bir kez daha dinleyelim';
    try{document.dispatchEvent(new CustomEvent('deen:listen:answered',{detail:{version:VERSION,id:q.id||'',correct,choice:value,plays}}))}catch(_){}
   };
  });
  return true;
 }
 function onBeforeRender(){
  clearTimeout(advanceTimer);
  stopAudio();
  document.querySelector('.question-frame')?.classList.remove('v860-listen-mode');
 }
 function onRendered(){queueMicrotask(decorate)}
 document.addEventListener('deen:question-rendering',onBeforeRender);
 document.addEventListener('deen:question-rendered',onRendered);
 window.addEventListener('beforeunload',stopAudio);
 window.DEEN_LISTEN_SELECT_MINIGAME={version:VERSION,build:BUILD,eligible,decorate,requiresApprovedAudio:true,check:()=>({version:VERSION,build:BUILD,ready:true,rounds,plays,answers,correctAnswers,autoAdvanced,active:!!document.querySelector('.v860-listen-mode'),eventDriven:true})};
 document.documentElement.dataset.deenListenSelect='ready';
})();

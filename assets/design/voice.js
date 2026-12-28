/* Spoken lines: the companion's guide and the people of the city, in the five languages of the texts.
   - One recording per speaker and line: assets/voice/<lang>/<key>.mp3, key = hash of "speaker|text". A line whose
     text changes simply falls silent until it is recorded again (scripts/test-voices.cjs lists such lines).
   - Off when interface sounds are off; its own switch "Voices" in Settings (state.settings.voices).
   - One voice at a time. Names of players are never spoken. Verses are never spoken here.
   Made with ElevenLabs on a paid plan. */
(()=>{
 'use strict';
 if(window.DEEN_VOICE)return;
 const HAVE={/*VOICE_INDEX_START*//*VOICE_INDEX_END*/};
 const LANGS=['tr','en','de','fr','ar'],SETS={};
 const LABEL={tr:'Karakter konuşmaları',en:'Character voices',de:'Stimmen der Figuren',fr:'Voix des personnages',ar:'أصوات الشخصيات',es:'Voces de los personajes'};
 const app=()=>{try{return typeof state==='object'&&state?state:null}catch(_){return null}};
 const locale=()=>{try{return window.DEEN_APP_LOCALE?.get?.()||localStorage.getItem('deen_app_language_v1')||'tr'}catch(_){return 'tr'}};
 const wanted=()=>{const s=app()?.settings;return !s||s.voices!==false};
 const on=()=>{const s=app()?.settings;return wanted()&&(!s||s.sound!==false)};
 // FNV-1a over the UTF-16 units, as eight hex digits; the recording script uses the same.
 const key=(who,text)=>{let h=0x811c9dc5;const x=who+'|'+String(text).trim();for(let i=0;i<x.length;i++){h^=x.charCodeAt(i);h=Math.imul(h,0x01000193)>>>0}return h.toString(16).padStart(8,'0')};
 const has=(l,k)=>{if(!SETS[l]){const s=HAVE[l]||'';SETS[l]=new Set(s.match(/.{8}/g)||[])}return SETS[l].has(k)};
 let el=null,queue=[],turn=0,ready=false;
 function node(){if(!el){el=document.createElement('audio');el.preload='auto';el.hidden=true;el.setAttribute('playsinline','');el.dataset.deenVoice='1';(document.body||document.documentElement).append(el);
  el.addEventListener('ended',next);el.addEventListener('error',()=>{if(el.src)next()})}return el}
 function next(){const f=queue.shift();if(!f)return;const a=node(),t=turn;a.muted=false;a.src=f;const p=a.play();if(p?.catch)p.catch(()=>{if(t===turn)queue=[]})}
 function stop(){turn++;queue=[];if(el&&!el.paused){try{el.pause()}catch(_){}}}
 // say('ev','…') or say('rehberK',['@meet:cat','…']): speaks what is recorded, returns whether anything will be heard.
 function say(who,text){
  stop();if(!on()||document.hidden)return false;const l=locale();if(!LANGS.includes(l))return false;
  queue=[].concat(text).map(x=>key(who,x)).filter(k=>has(l,k)).map(k=>'assets/voice/'+l+'/'+k+'.mp3');
  if(!queue.length)return false;next();return true;
 }
 // Browsers let a page speak only after a touch: the first touch opens the element with a moment of silence.
 const HUSH='data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQAAAAA=';
 function open(){if(ready)return;ready=true;const a=node();if(!a.paused||queue.length)return;try{a.muted=true;a.src=HUSH;const p=a.play();const f=()=>{a.muted=false};p?.then?p.then(f,f):f()}catch(_){a.muted=false}}
 for(const ev of ['touchend','click'])document.addEventListener(ev,open,{capture:true,passive:true});
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});window.addEventListener('pagehide',stop);
 // The companion speaks with a man's or a woman's voice, following the grammar of its name in each language.
 const pet=id=>'rehber'+(/^(lion|eagle|wolf)$/.test(id)||id==='cat'&&/^(fr|ar)$/.test(locale())?'E':'K');
 const mine=()=>pet(String(app()?.profile?.companion||'owl').replace(/[^a-z]/g,'')||'owl');
 function set(v){const s=app();if(!s)return;s.settings=s.settings||{};s.settings.voices=!!v;try{saveState()}catch(_){}if(!v)stop()}
 // Settings: a switch under "Interface sounds" and the music switch.
 function addSwitch(){
  const body=document.getElementById('v5SheetBody'),snd=body?.querySelector('input[onchange*="state.settings.sound"]'),row=snd?.closest('label');if(!row)return;
  let m=body.querySelector('label[data-deen-voices]');
  if(!m){m=document.createElement('label');m.className=row.className;m.dataset.deenVoices='1';m.innerHTML='<span></span><input type="checkbox">';(body.querySelector('label[data-deen-music]')||row).after(m);m.querySelector('input').addEventListener('change',e=>set(e.target.checked))}
  const t=LABEL[locale()]||LABEL.tr,sp=m.querySelector('span'),inp=m.querySelector('input');if(sp.textContent!==t)sp.textContent=t;if(inp.checked!==wanted())inp.checked=wanted();
 }
 const watch=()=>{const sh=document.getElementById('v5Sheet');if(!sh)return setTimeout(watch,500);new MutationObserver(()=>{try{addSwitch()}catch(_){}}).observe(sh,{childList:true,subtree:true})};watch();
 window.DEEN_VOICE=Object.freeze({version:'voice-1',say,stop,on,set,key,pet,mine,has:(who,text,l=locale())=>has(l,key(who,text)),file:(who,text,l=locale())=>has(l,key(who,text))?'assets/voice/'+l+'/'+key(who,text)+'.mp3':null});
})();

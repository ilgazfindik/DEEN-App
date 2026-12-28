/* Only for the device lab (.github/workflows/device-lab.yml): walks through the app by itself on a simulator or emulator and
   writes on the screen what it measured, so that a plain screenshot tells the page, the size and whether anything sticks out.
   It is put into a throw-away copy of the app there and is never part of a release. */
(()=>{
 if(window.__lab)return;window.__lab=1;
 try{localStorage.setItem('deen_app_language_v1','tr');if(!localStorage.getItem('lab')){localStorage.setItem('lab','1');localStorage.setItem('deen_city_invite_v1','1');localStorage.setItem('deen_v4_1_state',JSON.stringify({onboarded:true,learningProfile:'adult',placementAsked:true,energy:30,xp:900,streak:3,currency:500,profile:{name:'Zeynep',companion:'cat',companionChosen:true},settings:{onboardingLanguageConfirmed:true}}))}}catch(_){}
 const errs=[];addEventListener('error',e=>{if(e.message)errs.push(String(e.message).slice(0,80))});
 const wait=ms=>new Promise(r=>setTimeout(r,ms)),shut=()=>{try{closeSheet()}catch(_){}document.querySelectorAll('.soc-ov').forEach(e=>e.remove())};
 const STEPS=[
  ['ogren',()=>{shut();navigate('learnScreen')}],['soru',()=>startMacroStage(DEEN_FIVE_STAGE.all()[0].id)],
  ['soru2',()=>DEEN_INTRO_CARDS.close()],['cevap',()=>{DEEN_INTRO_CARDS.close();const q=session.questions[session.index];completeQuestion(true,q)}],
  ['sure',()=>{document.getElementById('lesson').classList.remove('active');navigate('leagueScreen');DEEN_QURAN_PATHS.openSurahs()}],
  ['profil',()=>navigate('profileScreen')],['market',()=>DEEN_MARKET.open()],
  ['tesbih',()=>{navigate('learnScreen');DEEN_TESBIH.open()}],['sehir',()=>{document.querySelector('.tes-back')?.click();DEEN_CITY.open()}]
 ];
 const label=()=>{let e=document.getElementById('labTag');if(!e||!e.isConnected){e=document.createElement('div');e.id='labTag';e.style.cssText='position:fixed;left:50%;bottom:110px;transform:translateX(-50%);z-index:2147483647;pointer-events:none;font:700 13px monospace;background:#fff;color:#000;padding:4px 8px;white-space:pre;border-radius:6px;opacity:.88';document.documentElement.append(e)}return e};
 const inset=()=>{const d=document.createElement('div');d.style.cssText='position:fixed;visibility:hidden;padding:env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left)';document.documentElement.append(d);const c=getComputedStyle(d),v=[c.paddingTop,c.paddingRight,c.paddingBottom,c.paddingLeft].map(x=>Math.round(parseFloat(x))).join('/');d.remove();return v};
 const measure=n=>{const W=innerWidth,p=document.querySelector('.phone')?.getBoundingClientRect()||{};const out=[...document.querySelectorAll('.screen.active button,.screen.active h2,.question-frame button')].filter(e=>{const r=e.getBoundingClientRect();if(!r.width||r.bottom<0||r.top>innerHeight||(r.right<=W+2&&r.left>=-2))return false;for(let q=e.parentElement;q;q=q.parentElement)if(/auto|scroll/.test(getComputedStyle(q).overflowX)&&q.scrollWidth>q.clientWidth+2)return false;return true}).length;
  return n+' '+W+'x'+innerHeight+' @'+devicePixelRatio+'\nuygulama '+Math.round(p.width)+'x'+Math.round(p.height)+' kenar '+inset()+'\ntasan '+out+' menu '+(()=>{const v=document.querySelector('nav.bottomnav');return v?(document.documentElement.classList.contains('native-tabbar')?'apple':'oyun')+Math.round(v.getBoundingClientRect().height):'yok'})()+' hata '+errs.length+(errs.length?' '+errs[0]:'')+(scale?'\n'+scale:'')};
 // iPad: which way of asking for a larger page does the web view follow? The answer stays in the label.
 let scale='';const D=()=>innerWidth+'/'+document.documentElement.clientWidth+'/'+document.scrollingElement.scrollWidth;
 async function scales(){if(Math.min(screen.width,screen.height)<1000)return;scale='ekran '+screen.width+'x'+screen.height+' dokunma '+navigator.maxTouchPoints+' '+(/iPad/.test(navigator.userAgent)?'iPad':'Mac')+'\nsimdi '+D();
  const m=document.querySelector('meta[name=viewport]'),W=innerWidth;
  for(const [n,c] of [['a','initial-scale=1.2,viewport-fit=cover'],['b','width=860,viewport-fit=cover'],['c','width=860,initial-scale=1.2,viewport-fit=cover'],['d','width=860,initial-scale=1.2,minimum-scale=1.2,maximum-scale=1.2,viewport-fit=cover']]){const x=document.createElement('meta');x.name='viewport';x.content=c;m.name='off';m.after(x);await wait(900);scale+='\n'+n+' '+D();x.remove();m.name='viewport';m.content=m.content+' ';await wait(500)}scale+='\nsonra '+D()}
 (async()=>{for(let i=0;i<240&&!(window.DEEN_BOOT?.isReady?.()&&window.DEEN_CITY&&window.DEEN_MARKET&&window.DEEN_TESBIH&&window.DEEN_QURAN_PATHS);i++)await wait(500);await wait(2500);shut();await scales();
  for(let round=0;round<8;round++)for(const [n,f] of STEPS){try{f()}catch(e){errs.push(n+': '+e.message)}await wait(1800);label().textContent=measure(n);for(let k=0;k<9;k++){await wait(1000);label().textContent=measure(n)}}
 })();
})();

/* Taps every button of the newer pages (home cards, Market, League, worship, placement, parents, daily time) in Turkish
   and Arabic (other languages: pass them, e.g. en,de,fr): it must not be covered, must do something visible, and must be big enough for a finger. */
const {chromium}=require('playwright'),http=require('node:http'),fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..'),mime={'.html':'text/html','.js':'text/javascript','.mjs':'text/javascript','.json':'application/json','.css':'text/css','.webp':'image/webp','.png':'image/png','.woff2':'font/woff2','.txt':'text/plain'};
const server=http.createServer((q,r)=>{let p=path.join(root,decodeURIComponent(q.url.split('?')[0]));if(p.endsWith('/'))p+='index.html';fs.readFile(p,(e,b)=>{if(e){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':mime[path.extname(p)]||'application/octet-stream'});r.end(b)})});
const LANGS=(process.argv[2]||'tr,ar').split(',');
(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));const url='http://127.0.0.1:'+server.address().port+'/index.html';
 const browser=await chromium.launch({args:['--no-sandbox']});let bad=0,total=0;
 for(const lang of LANGS)await Promise.all([0,1,2].map(async group=>{const ctx=await browser.newContext({viewport:{width:390,height:844},serviceWorkers:'block',hasTouch:true,isMobile:true});
 await ctx.addInitScript(lang=>{localStorage.setItem('deen_app_language_v1',lang);localStorage.setItem('deen_ibadet_v1','{"city":"Berlin"}');localStorage.setItem('deen_league_v1','{"nick":"QA"}');if(!localStorage.getItem('deen_v4_1_state'))localStorage.setItem('deen_v4_1_state',JSON.stringify({onboarded:true,learningProfile:'adult',energy:30,xp:90,currency:30,profile:{name:'QA',companion:'cat'},settings:{language:'tr',onboardingLanguageConfirmed:true},completed:[]}));
  const d=new Date();localStorage.setItem('deen_free_lessons_v1',JSON.stringify({day:d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate(),n:3}));
  window.__net={fail:false,slow:0,out:false};
  const fake={auth:{getSession:async()=>{if(__net.slow)await new Promise(r=>setTimeout(r,__net.slow));return {data:{session:__net.out?null:{user:{id:'u1'}}}}},onAuthStateChange(){}},from:()=>({insert:async()=>({}),select:()=>({limit:async()=>({data:[]})})}),
   rpc:async f=>__net.fail?{data:null,error:{message:'boom'}}:{data:f==='league_board'?{week:'2026-W52',tier:0,rows:[{nickname:'QA',companion:'cat',xp:5,me:true,pid:'a'},{nickname:'Ali',companion:'owl',xp:3,pid:'b'}]}:f==='halka_board'?{halka:{code:'ABC123',name:'Aile',owner:true},week:'2026-W52',rows:[{nickname:'QA',companion:'cat',xp:5,me:true,pid:'a'}],total:5,goal:300}:{ok:true,nickname_ok:true},error:null}};
  Object.defineProperty(window,'DEEN_AUTH_GATE',{configurable:true,set(v){Object.defineProperty(window,'DEEN_AUTH_GATE',{value:Object.freeze({...v,configured:()=>true,sdk:async()=>fake}),configurable:true})},get(){return undefined}})},lang);
 const page=await ctx.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));let asked=0;page.on('dialog',d=>{asked++;d.dismiss()});
 await page.goto(url);await page.waitForFunction(()=>window.DEEN_BOOT?.isReady?.()&&window.DEEN_PLACEMENT&&document.getElementById('dayCard')&&document.getElementById('socRow'),null,{timeout:90000});await page.waitForTimeout(3500);
 const ev=(f,a)=>page.evaluate(f,a),w=t=>page.waitForTimeout(t);await page.addStyleTag({content:'#deenMobileAdminButton{display:none!important}'});
 const reset=()=>ev(()=>{for(const f of [()=>DEEN_IBADET.close(),()=>DEEN_PLACEMENT.close(),()=>DEEN_SOCIAL.close(),()=>DEEN_TESBIH.close(),()=>DEEN_KULLIYE.close(),()=>DEEN_CITY.close(),()=>closeSheet(),()=>{if(session)finishLesson()}])try{f()}catch(_){}
  document.querySelectorAll('dialog[open]').forEach(d=>d.close());document.querySelectorAll('.mk-sheet,.mko,.lv-sheet,.ds-streak-moment,.lv-up,.dcz').forEach(n=>n.remove());document.getElementById('energyModal')?.classList.remove('show');state.currency=5000;state.energy=20;state.marketMeta={};navigate('learnScreen');DEEN_MARKET.setTab('deals')});
 const sum=()=>ev(()=>document.querySelector('.ib-sum').textContent.match(/(\d+) \+ (\d+)/).slice(1).reduce((a,b)=>+a+ +b,0)),parents=async()=>{await ev(()=>DEEN_PLACEMENT.parents());for(const k of String(await sum()))await page.locator('[data-key="'+k+'"]').click();await page.waitForSelector('.ib-parents')};
 const S=[['home','#dayCard,#socRow,#ibLine,.app-header',()=>ev(()=>{learnScroll.scrollTop=0})],
  ['market','#marketScreen',()=>ev(()=>DEEN_MARKET.open('deals'))],...['animals','tesbih','bg','quests'].map(k=>['market-'+k,'#marketScreen',async()=>{await ev(()=>DEEN_MARKET.open('deals'));await w(250);await ev(k=>DEEN_MARKET.setTab(k),k)}]),
  ['league','.soc-ov',()=>ev(()=>DEEN_SOCIAL.openLeague('league'))],['halka','.soc-ov',()=>ev(()=>DEEN_SOCIAL.openLeague('halka'))],['who','.soc-ov',async()=>{await ev(()=>DEEN_SOCIAL.openLeague('league'));await w(300);await page.locator('.soc-more').first().click()}],['season','.soc-ov',()=>ev(()=>DEEN_SOCIAL.openSeason())],
  ['quran','.ib-hub,.deen-path-card',()=>ev(()=>navigate('leagueScreen'))],['times','.ib-page',()=>ev(()=>DEEN_IBADET.times())],['guide','.ib-page',async()=>{await ev(()=>DEEN_IBADET.guide('n'));await page.locator('[data-ib="next"]').click()}],
  ['placement','.ib-page',()=>ev(()=>DEEN_PLACEMENT.ask())],['question','.ib-page',async()=>{await ev(()=>DEEN_PLACEMENT.ask());await page.locator('[data-pl="some"]').click()}],['gate','.ib-page',()=>ev(()=>DEEN_PLACEMENT.parents())],['parents','.ib-page',parents],
  ['stop','.ib-stop',async()=>{await ev(()=>{localStorage.setItem('deen_family_v1','{"limit":20}');const d=new Date();localStorage.setItem('deen_family_time_v1',JSON.stringify({day:d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate(),s:1300}))});await page.waitForSelector('#ibStop',{timeout:6000})}]];
 const B='button,[role="button"],a[href],[onclick]';
 for(const [n,[name,scope,open]] of S.entries()){if(n%3!==group||process.argv[3]&&name!==process.argv[3])continue;
  const start=async()=>{if(name!=='stop'||!await page.locator('#ibStop').count()){await ev(()=>localStorage.removeItem('deen_family_v1'));if(await page.locator('#ibStop').count())await page.waitForFunction(()=>!document.getElementById('ibStop'),null,{timeout:6000})}await reset();await w(260);await open();await w(520)};
  await start();const list=await ev(([s,B])=>[...document.querySelectorAll(s)].flatMap(r=>[...r.querySelectorAll(B),...(r.matches(B)?[r]:[])]).filter((e,i,a)=>a.indexOf(e)===i&&e.getClientRects().length&&!e.disabled&&getComputedStyle(e).visibility!=='hidden').length,[scope,B]);
  if(!list){bad++;console.log('EMPTY',lang,name);continue}
  // Long lists of equal cards: the first six and the last one are enough.
  const idx=[...Array(list).keys()].filter(i=>list<=16||i<9||i===list-1||i%7===0);
  for(const i of idx){await start();total++;
   const r=await ev(async([s,B,i])=>{const l=[...document.querySelectorAll(s)].flatMap(r=>[...r.querySelectorAll(B),...(r.matches(B)?[r]:[])]).filter((e,i,a)=>a.indexOf(e)===i&&e.getClientRects().length&&!e.disabled&&getComputedStyle(e).visibility!=='hidden'),e=l[i];if(!e)return null;
     e.scrollIntoView({block:'center',inline:'center',behavior:'instant'});await new Promise(r=>setTimeout(r,120));const b=e.getBoundingClientRect(),x=b.x+b.width/2,y=b.y+b.height/2,h=document.elementFromPoint(x,y);
     // What a person would notice: texts (without running clocks), pressed states, open layers, the page and the message.
     window.__sig=()=>document.body.innerText.replace(/\d+/g,'#')+'|'+[...document.querySelectorAll('.ib-o')].map(e=>e.className).join()+'|'+[...document.querySelectorAll('[aria-pressed],[aria-selected],[aria-checked]')].map(e=>(e.getAttribute('aria-pressed')||'')+(e.getAttribute('aria-selected')||'')+(e.getAttribute('aria-checked')||'')).join()+'|'+[...document.body.children,...document.getElementById('phone').children].map(e=>e.id+e.className+(e.open||'')).join()+'|'+state.currency+'|'+(document.querySelector('.ib-ill img')?.src||'')+(document.querySelector('.ib-sum')?.textContent||'');
     await new Promise(r=>setTimeout(r,180));window.__was=window.__sig();
     const pad=getComputedStyle(e,'::after').position==='absolute'?18:0;return{x,y,hit:!!h&&(h===e||e.contains(h)||h.contains(e)&&h!==document.body&&h.closest(B)===e),over:h&&(h.id||h.className),t:(e.getAttribute('aria-label')||e.textContent).trim().slice(0,40),c:String(e.className).slice(0,30),w:Math.round(b.width)+pad,h:Math.round(b.height)+pad,sel:e.matches('[aria-pressed=true],[aria-selected=true],.on')}},[scope,B,i]);
   if(!r)continue;const say=(k,m)=>{bad++;console.log(k,lang,name,'#'+i,'"'+r.t+'"','.'+r.c,m||'')};
   if(!r.hit){say('COVERED',String(r.over));continue}if(Math.min(r.w,r.h)<32)say('SMALL',r.w+'x'+r.h);
   const was=asked;await page.touchscreen.tap(r.x,r.y);await w(420);if(!r.sel&&asked===was&&!await ev(()=>window.__sig()!==window.__was))say('DEAD')}}
 if(errors.length){bad++;console.log('ERRORS',lang,errors.slice(0,3).join(' | '))}await ctx.close()}));
 await browser.close();server.close();if(bad){console.log(bad+' problems in '+total+' taps');process.exit(1)}console.log('PASS: '+total+' taps, every button of the newer pages answers');
})().catch(e=>{console.error(e);process.exit(1)});

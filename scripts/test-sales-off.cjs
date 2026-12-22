/* Sales off (subscribe-3): Premium is not mentioned on any screen and nothing opens the paywall; the first 3 lessons of a day
   cost no energy. Supabase is stubbed. */
const {chromium}=require('playwright'),http=require('node:http'),fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..');
const mime={'.html':'text/html','.js':'text/javascript','.json':'application/json','.webp':'image/webp','.png':'image/png','.css':'text/css','.svg':'image/svg+xml','.woff2':'font/woff2','.txt':'text/plain','.mp3':'audio/mpeg'};
const server=http.createServer((req,res)=>{let p=path.join(root,decodeURIComponent(req.url.split('?')[0]));if(p.endsWith('/'))p+='index.html';
 fs.readFile(p,(e,b)=>{if(e){res.writeHead(404);return res.end()}res.writeHead(200,{'content-type':mime[path.extname(p)]||'application/octet-stream'});res.end(b)})});
(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));const url='http://127.0.0.1:'+server.address().port+'/index.html';
 let browser;try{browser=await chromium.launch({channel:'chrome',headless:true,args:['--no-sandbox','--disable-dev-shm-usage']})}catch(_){browser=await chromium.launch({headless:true,args:['--no-sandbox']})}
 const ctx=await browser.newContext({viewport:{width:393,height:852},serviceWorkers:'block',isMobile:true,hasTouch:true});
 await ctx.addInitScript(()=>{if(sessionStorage.getItem('qa-seeded'))return;sessionStorage.setItem('qa-seeded','1');localStorage.setItem('deen_app_language_v1','tr');localStorage.setItem('deen_v4_1_state',JSON.stringify({onboarded:true,energy:12,xp:3720,currency:200,history:[],profile:{name:'QA',companion:'cat'},settings:{language:'tr',onboardingLanguageConfirmed:true},completed:['U01-S01']}))});
 await ctx.addInitScript(()=>{window.__ins=[];const fake={from:tbl=>({insert:async row=>{window.__ins.push([tbl,row]);return {error:null}},select:()=>({limit:async()=>({data:[],error:null})})})};
  Object.defineProperty(window,'DEEN_AUTH_GATE',{configurable:true,set(v){Object.defineProperty(window,'DEEN_AUTH_GATE',{value:Object.freeze({...v,configured:()=>true,sdk:async()=>fake}),configurable:true})},get(){return undefined}})});
 const page=await ctx.newPage();const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto(url);await page.waitForFunction(()=>window.DEEN_SUBSCRIBE&&window.DEEN_BOOT?.isReady?.(),null,{timeout:90000});await page.waitForTimeout(5000);
 const ev=(f,a)=>page.evaluate(f,a);
 assert.equal(await ev(()=>DEEN_SUBSCRIBE.salesOn()),false,'sales are off');
 // Nothing is sold, so Premium is not mentioned anywhere: no entry point is visible and the old calls open nothing.
 await ev(()=>{state.premium=false;premiumPanel();DEEN_SUBSCRIBE.open()});await page.waitForTimeout(500);
 assert.equal(await page.locator('.sub-sheet').count(),0,'no Premium sheet');
 const seen=()=>ev(()=>{const out=[],w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);while(w.nextNode()){const n=w.currentNode,e=n.parentElement;if(!/premium/i.test(n.data)||!e||e.closest('script,style')||!e.getClientRects().length||getComputedStyle(e).visibility==='hidden')continue;out.push(n.data.trim().slice(0,60))}return out});
 for(const [name,go] of [['home',()=>navigate('learnScreen')],['profile',()=>navigate('profileScreen')],['market',()=>DEEN_MARKET.open()],['settings',()=>{navigate('learnScreen');settingsPanel()}],['energy',()=>{closeSheet();state.energy=2;showEnergy()}],['season',()=>{document.querySelectorAll('dialog[open]').forEach(d=>d.close());document.querySelector('.ds-en [data-act=ok],.ds-en-btn.ok')?.click();document.querySelector('[data-soc=season]')?.click()}],['legal',()=>{document.querySelector('.soc-x,[data-soc=close]')?.click();DEEN_LEGAL.open('terms')}],['room',()=>{closeSheet();DEEN_COMPANIONS.open('animals')}]]){
  console.log(' ',name);await ev(go);await page.waitForTimeout(900);assert.deepEqual(await seen(),[],name+': Premium is not mentioned');
  if(process.env.SO_SHOT)await page.screenshot({path:process.env.SO_SHOT+'-'+name+'.png'})}
 await ev(()=>{DEEN_COMPANIONS.close&&DEEN_COMPANIONS.close();navigate('learnScreen')});await page.waitForTimeout(500);
 // Free lessons: three starts at zero energy, then the energy limit applies again.
 const start=()=>ev(()=>{try{closeSheet()}catch(_){}try{closeLesson()}catch(_){}const before=session;state.energy=0;state.lastEnergyAt=Date.now();state.premium=false;
   startStage('U01-S01');return {started:!!session&&session!==before,energy:state.energy,left:DEEN_SUBSCRIBE.freeLeft()}});
 assert.equal(await ev(()=>DEEN_SUBSCRIBE.freeLeft()),3);
 for(let i=0;i<3;i++){await page.waitForTimeout(300);const r=await start();assert.ok(r.started,'free lesson '+(i+1)+' starts');assert.equal(r.energy,0,'no energy spent');assert.equal(r.left,2-i)}
 await page.waitForTimeout(300);const r4=await start();assert.equal(r4.started,false,'fourth lesson needs energy');assert.equal(r4.left,0);
 // The home button starts lessons through startMacroStage: the same rule, and one lesson counts once.
 const m=await ev(()=>{localStorage.removeItem('deen_free_lessons_v1');try{closeLesson()}catch(_){}const before=session;state.energy=0;state.lastEnergyAt=Date.now();startMacroStage('U01-M01');return {started:!!session&&session!==before,energy:state.energy,left:DEEN_SUBSCRIBE.freeLeft()}});
 assert.deepEqual(m,{started:true,energy:0,left:2},'a lesson from the home button is free too');
 await ev(()=>{const d=new Date();localStorage.setItem('deen_free_lessons_v1',JSON.stringify({day:d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate(),n:3}))});
 // With energy the normal cost applies.
 const r5=await ev(()=>{try{closeSheet()}catch(_){}try{closeLesson()}catch(_){}const before=session;state.energy=30;startStage('U01-S01');return {started:!!session&&session!==before,energy:state.energy}});
 assert.ok(r5.started&&r5.energy<30,'paid lesson costs energy');
 assert.deepEqual(errors,[],'no page errors');
 await browser.close();server.close();console.log('PASS: sales off — no trace of Premium, 3 free lessons a day');
})().catch(e=>{console.error(e);process.exit(1)});

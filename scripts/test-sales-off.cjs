/* Sales off (subscribe-2): the Premium sheet says "coming soon" with no price or purchase button, "Tell me when it opens"
   records interest once, the sign-up offer stays hidden, and the first 3 lessons of a day cost no energy. Supabase is stubbed. */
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
 // Coming-soon sheet.
 await ev(()=>{state.premium=false;premiumPanel()});await page.waitForSelector('.sub-sheet.sub-soon');
 assert.equal(await page.locator('.sub-sheet [data-sub="buy"]').count(),0,'no purchase button');
 assert.equal(await page.locator('.sub-sheet .sub-plan').count(),0,'no plans or prices');
 assert.match(await page.locator('.sub-soon-badge').innerText(),/YAKINDA/);
 if(process.env.SO_SHOT)await page.screenshot({path:process.env.SO_SHOT+'-sheet.png'});
 await page.locator('.sub-sheet [data-sub="notify"]').click();await page.waitForTimeout(600);
 assert.deepEqual((await ev(()=>window.__ins)).map(x=>x[0]),['premium_interest'],'interest recorded');
 assert.equal(await page.locator('.sub-sheet [data-sub="notify"]').count(),0,'notify button gone');
 assert.equal(await page.locator('.sub-soon-done').count(),1,'thanks line');
 await ev(()=>DEEN_SUBSCRIBE.close());await page.waitForTimeout(400);
 // Free lessons: three starts at zero energy, then the energy limit applies again.
 const start=()=>ev(()=>{try{closeSheet()}catch(_){}try{closeLesson()}catch(_){}const before=session;state.energy=0;state.lastEnergyAt=Date.now();state.premium=false;
   startStage('U01-S01');return {started:!!session&&session!==before,energy:state.energy,left:DEEN_SUBSCRIBE.freeLeft()}});
 assert.equal(await ev(()=>DEEN_SUBSCRIBE.freeLeft()),3);
 for(let i=0;i<3;i++){await page.waitForTimeout(300);const r=await start();assert.ok(r.started,'free lesson '+(i+1)+' starts');assert.equal(r.energy,0,'no energy spent');assert.equal(r.left,2-i)}
 await page.waitForTimeout(300);const r4=await start();assert.equal(r4.started,false,'fourth lesson needs energy');assert.equal(r4.left,0);
 // With energy the normal cost applies.
 const r5=await ev(()=>{try{closeSheet()}catch(_){}try{closeLesson()}catch(_){}const before=session;state.energy=30;startStage('U01-S01');return {started:!!session&&session!==before,energy:state.energy}});
 assert.ok(r5.started&&r5.energy<30,'paid lesson costs energy');
 assert.deepEqual(errors,[],'no page errors');
 await browser.close();server.close();console.log('PASS: sales off — coming-soon Premium sheet, notify once, 3 free lessons a day');
})().catch(e=>{console.error(e);process.exit(1)});

/* Daily time (placement.js): off by default, set behind the parents' sum, a lesson is never cut, prayer times and tasbih stay
   open, ten more minutes, a new day starts at zero. Also: the review number is what the lesson asks, "repeat" while
   memorising answers, and the sheet closes with a tap outside it. */
const {chromium}=require('playwright'),http=require('node:http'),fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..');
const mime={'.html':'text/html','.js':'text/javascript','.json':'application/json','.webp':'image/webp','.png':'image/png','.css':'text/css','.svg':'image/svg+xml','.woff2':'font/woff2','.txt':'text/plain','.mp3':'audio/mpeg'};
const server=http.createServer((req,res)=>{let p=path.join(root,decodeURIComponent(req.url.split('?')[0]));if(p.endsWith('/'))p+='index.html';
 fs.readFile(p,(e,b)=>{if(e){res.writeHead(404);return res.end()}res.writeHead(200,{'content-type':mime[path.extname(p)]||'application/octet-stream'});res.end(b)})});
(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));const url='http://127.0.0.1:'+server.address().port+'/index.html';
 let browser;try{browser=await chromium.launch({channel:'chrome',headless:true,args:['--no-sandbox','--disable-dev-shm-usage']})}catch(_){browser=await chromium.launch({headless:true,args:['--no-sandbox']})}
 const open=async(lang,st)=>{const ctx=await browser.newContext({viewport:{width:375,height:720},serviceWorkers:'block',isMobile:true,hasTouch:true});
  await ctx.addInitScript(([l,s])=>{localStorage.setItem('deen_app_language_v1',l);if(!localStorage.getItem('deen_v4_1_state'))localStorage.setItem('deen_v4_1_state',JSON.stringify(s))},[lang,Object.assign({onboarded:true,energy:30,xp:90,currency:50,profile:{name:'QA',companion:'cat'},settings:{language:lang,onboardingLanguageConfirmed:true},completed:[]},st||{})]);
  const page=await ctx.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));await page.goto(url);await page.waitForFunction(()=>window.DEEN_BOOT?.isReady?.()&&window.DEEN_IBADET&&document.getElementById('dayCard')&&document.getElementById('socRow'),null,{timeout:90000});await page.waitForTimeout(2500);return{ctx,page,errors,ev:(f,a)=>page.evaluate(f,a)}};
 const {ctx,page,errors,ev}=await open('tr',{completed:['U01-S01']});const w=t=>page.waitForTimeout(t);
 const spent=(s,extra)=>ev(([s,x])=>{const d=new Date();localStorage.setItem('deen_family_time_v1',JSON.stringify({day:d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate(),s,extra:x||0}))},[s,extra]);
 const gate=async()=>{const s=await ev(()=>document.querySelector('.ib-sum').textContent.match(/(\d+) \+ (\d+)/).slice(1).reduce((a,b)=>+a+ +b,0));for(const k of String(s))await page.locator('[data-key="'+k+'"]').click();await page.waitForSelector('.ib-parents')};
 await spent(99999);await w(2600);assert.equal(await page.locator('#ibStop').count(),0,'off by default');
 await spent(1190);await ev(()=>DEEN_PLACEMENT.parents());await gate();await page.locator('[data-lim="20"]').click();assert.equal(await page.locator('[data-lim="20"]').getAttribute('aria-pressed'),'true');await page.locator('.ib-back').click();
 await ev(()=>startMacroStage('U01-M01'));await w(400);await spent(1300);await w(4500);assert.equal(await page.locator('#ibStop').count(),0,'an open lesson is not cut');
 await ev(()=>finishLesson());await page.waitForSelector('#ibStop',{timeout:6000});assert.match(await page.locator('#ibStop').innerText(),/22 dakika/);
 assert.equal(await ev(()=>{const r=document.querySelector('nav.bottomnav').getBoundingClientRect();return !!document.elementFromPoint(r.x+r.width/2,r.y+20).closest('#ibStop')}),true,'the tabs are covered');
 await page.locator('[data-st="tes"]').click();await w(400);assert.equal(await ev(()=>!!document.elementFromPoint(187,400).closest('.tes')),true,'the tasbih opens above it');await page.locator('.tes-back').click();await w(400);assert.equal(await page.locator('#ibStop').isVisible(),true);
 await page.locator('[data-st="times"]').click();await w(300);assert.equal(await page.locator('.ib-page').count(),1);await ev(()=>DEEN_IBADET.close());
 await page.locator('[data-st="par"]').click();await gate();await page.locator('[data-lim="more"]').click();await w(400);assert.equal(await page.locator('#ibStop').count(),0,'ten more minutes');assert.ok(await ev(()=>DEEN_PLACEMENT.time().over)<-590);
 await spent(5000);await page.waitForSelector('#ibStop',{timeout:6000});await ev(()=>localStorage.setItem('deen_family_time_v1','{"day":"2020-1-1","s":9999}'));await w(2600);assert.equal(await page.locator('#ibStop').count(),0,'a new day starts at zero');await ev(()=>localStorage.removeItem('deen_family_v1'));
 // Review: the number on the card is the number of questions of the lesson
 await ev(()=>{const old=Date.now()-1000;state.reviewSchedule={};for(const q of QUESTIONS.filter(q=>q.stage_id==='U01-S01').slice(0,3))state.reviewSchedule[q.id]={nextReview:old};for(let i=0;i<20;i++)state.reviewSchedule['GONE-'+i]={nextReview:old};navigate('reviewScreen')});await w(900);
 const card=page.locator('[data-dsr-start="due"]'),n=await ev(()=>DEEN_ADAPTIVE.plan('due',null,7).summary.count);assert.ok(!/2[0-9] /.test(await card.innerText()),await card.innerText());if(n)assert.match(await card.innerText(),new RegExp('\\b'+n+'\\b'));
 // Sheet: outside closes, inside does not
 await ev(()=>{navigate('profileScreen');settingsPanel()});await w(500);const box=await page.locator('#v5Sheet').boundingBox();await page.touchscreen.tap(190,box.y+40);await w(300);assert.equal(await ev(()=>v5Sheet.open),true);await page.touchscreen.tap(190,Math.max(4,box.y-15));await w(300);assert.equal(await ev(()=>v5Sheet.open),false,'a tap outside closes the sheet');
 // Memorising: "repeat" on the first step answers
 await ev(()=>{DEEN_QURAN.updateAyah('fatiha',1,{state:'strengthening',completedAt:new Date().toISOString(),memorizationLevel:0});DEEN_QURAN_MULTI.openMemorization?DEEN_QURAN_MULTI.openMemorization('fatiha',1):DEEN_QURAN_MULTI.openMem('fatiha',1)});await w(500);
 await page.locator('.deen-mem-actions button').first().click();await w(250);assert.match(await ev(()=>document.getElementById('v5Toast').textContent),/bir kez daha/);
 assert.deepEqual(errors,[]);await browser.close();server.close();console.log('PASS: daily time, review number, repeat while memorising, tap outside the sheet');
})().catch(e=>{console.error(e);process.exit(1)});

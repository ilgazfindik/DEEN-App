/* Market boosts, weekly showcase and items earned by learning (market.js, market-4). Boosts: a streak freeze (max 2), a
   full energy bar (not offered to Premium, energy is endless there) and 15 minutes of double XP through award(). The
   showcase sells 3 backgrounds, frames or badges a week at 20% off and never an animal outfit; earn-only pieces show
   their progress and are never sold. Not enough Sparkles buys nothing. */
const {chromium}=require('playwright'),http=require('node:http'),fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..');
const mime={'.html':'text/html','.js':'text/javascript','.json':'application/json','.webp':'image/webp','.png':'image/png','.css':'text/css','.svg':'image/svg+xml','.woff2':'font/woff2','.txt':'text/plain','.mp3':'audio/mpeg'};
const server=http.createServer((req,res)=>{let p=path.join(root,decodeURIComponent(req.url.split('?')[0]));if(p.endsWith('/'))p+='index.html';
 fs.readFile(p,(e,b)=>{if(e){res.writeHead(404);return res.end()}res.writeHead(200,{'content-type':mime[path.extname(p)]||'application/octet-stream'});res.end(b)})});
(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));const url='http://127.0.0.1:'+server.address().port+'/index.html';
 let browser;try{browser=await chromium.launch({channel:'chrome',headless:true,args:['--no-sandbox','--disable-dev-shm-usage']})}catch(_){browser=await chromium.launch({headless:true,args:['--no-sandbox']})}
 const ctx=await browser.newContext({viewport:{width:393,height:852},serviceWorkers:'block',isMobile:true,hasTouch:true});
 await ctx.addInitScript(()=>{localStorage.setItem('deen_app_language_v1','tr');localStorage.setItem('deen_v4_1_state',JSON.stringify({onboarded:true,energy:12,xp:420,currency:150,profile:{name:'QA',companion:'cat'},settings:{language:'tr',onboardingLanguageConfirmed:true},completed:['U01-S01']}))});
 const page=await ctx.newPage();const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto(url);await page.waitForFunction(()=>window.DEEN_MARKET&&window.DEEN_COMPANIONS,null,{timeout:90000});await page.waitForTimeout(2000);
 await page.evaluate(()=>DEEN_MARKET.open());await page.waitForTimeout(1200);
 const ev=(f,a)=>page.evaluate(f,a);
 assert.equal(await ev(()=>DEEN_MARKET.version),'market-8');
 const show=await ev(()=>DEEN_MARKET.showcase());
 assert.equal(show.length,3,'three showcase pieces');
 for(const i of show){assert.ok(/^(bg|fr|ac)_/.test(i.id),'no outfit in the showcase: '+i.id);assert.ok(!i.reward,'no earn-only piece for sale');assert.ok(i.price<i.cost&&i.price>0,'showcase discount '+i.id)}
 assert.deepEqual(await ev(()=>DEEN_MARKET.showcase().map(i=>i.id)),show.map(i=>i.id),'the same pieces all week');
 // Double XP doubles award() while it runs.
 const tap=async(sel)=>{await ev(q=>DEEN_MARKET.setTab(/data-show/.test(q)?'animals':/data-tesbg/.test(q)?'bg':/data-tes/.test(q)?'tesbih':'deals'),sel);await page.click(sel);await page.waitForTimeout(500);await page.click('.mk-sheet .mk-buy');await page.waitForTimeout(700);if(await page.$('.mk-sheet .mk-sheet-x')){await page.click('.mk-sheet .mk-sheet-x');await page.waitForTimeout(400)}};
 await tap('[data-boost="xp"]');
 assert.equal(await ev(()=>state.currency),120,'double XP costs 30');
 assert.equal(await ev(()=>!!document.querySelector('.mk-xpchip')),true,'double XP chip shows');
 const gain=await ev(()=>{const a=state.xp;award(10);return state.xp-a});assert.equal(gain,20,'double XP doubles lesson XP');
 await ev(()=>{state.marketMeta.xpUntil=Date.now()-1});
 assert.equal(await ev(()=>{const a=state.xp;award(10);return state.xp-a}),10,'XP back to normal after the boost');
 await tap('[data-boost="energy"]');assert.equal(await ev(()=>state.energy),30,'energy refilled');assert.equal(await ev(()=>state.currency),95);
 await tap('[data-boost="energy"]');assert.equal(await ev(()=>state.currency),95,'a full bar buys nothing');
 await tap('[data-boost="freeze"]');await tap('[data-boost="freeze"]');assert.equal(await ev(()=>state.streakMeta.streakFreeze),2);
 await tap('[data-boost="freeze"]');assert.equal(await ev(()=>state.streakMeta.streakFreeze),2,'at most 2 freezes');assert.equal(await ev(()=>state.currency),55);
 // A showcase piece goes to the wardrobe at the sale price; not enough Sparkles buys nothing.
 await ev(()=>{state.currency=5;saveState();DEEN_MARKET.render()});
 await tap('[data-show="'+show[0].id+'"]');assert.equal(await ev(i=>DEEN_COMPANIONS.catalog().find(x=>x.id===i).owned,show[0].id),false,'5 Sparkles buy nothing');
 await ev(p=>{state.currency=p;saveState();DEEN_MARKET.render()},show[0].price);
 await tap('[data-show="'+show[0].id+'"]');
 assert.equal(await ev(i=>DEEN_COMPANIONS.catalog().find(x=>x.id===i).owned,show[0].id),true,'bought at the showcase price');assert.equal(await ev(()=>state.currency),0);
 await ev(()=>DEEN_MARKET.setTab('quests'));
 assert.equal(await ev(()=>document.querySelectorAll('#marketScreen .mk-earnrow').length),3,'three earn-only pieces');
 // Premium: energy is endless, so no refill is sold.
 await ev(()=>{state.premium=true;state.currency=100;state.energy=3;saveState();DEEN_MARKET.render()});
 await tap('[data-boost="energy"]');assert.equal(await ev(()=>state.currency),100,'no energy refill for Premium');
 assert.deepEqual(errors,[],'no page errors');
 await browser.close();server.close();console.log('PASS: market boosts (freeze, energy, double XP), weekly showcase, earn-only pieces');
})().catch(e=>{console.error(e);process.exit(1)});

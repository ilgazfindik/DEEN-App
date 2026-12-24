/* Market v5 and the level system (market.js market-5, level.js level-1).
   Market: daily quests pay once each after real lessons, the 7-day calendar pays once a day and never resets, chests from
   quests go to chest slots and open after more lessons, the weekly pack sells once a week, the Premium shelf gives one
   Epic chest a month to Premium only. Level: the header pill shows the level ring and "XP in level / span"; tapping it
   opens the level path; a level up shows the full screen (not the old modal) and pays its reward once; a jump of many
   levels (a restored account) pays nothing. */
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
 const page=await ctx.newPage();const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto(url);await page.waitForFunction(()=>window.DEEN_MARKET&&window.DEEN_LEVEL&&window.DEEN_COMPANIONS,null,{timeout:90000});await page.waitForTimeout(2000);
 const ev=(f,a)=>page.evaluate(f,a);
 assert.equal(await ev(()=>DEEN_MARKET.version),'market-8');assert.equal(await ev(()=>DEEN_LEVEL.version),'level-1');
 // Level pill: level 7 at 3720 XP (3300 + 420 of 900); the existing level counts as already paid.
 await ev(()=>{try{updateUI()}catch(_){}});await page.waitForTimeout(600);
 const pill=await ev(()=>{const b=document.querySelector('.lv-pill');return b?[b.querySelector('.lv-ring b').textContent,b.querySelector('.lv-tx').textContent]:null});
 assert.deepEqual(pill,['7','420 / 900'],'header pill shows level and XP');
 assert.equal(await ev(()=>state.levelMeta.claimed),7,'current level counts as paid');
 await page.click('.lv-pill');await page.waitForTimeout(600);
 assert.equal(await ev(()=>!!document.querySelector('.lv-sheet .lv-road li.now')),true,'level path opens');
 await page.click('.lv-x');await page.waitForTimeout(400);
 // Market
 await ev(()=>DEEN_MARKET.open());await page.waitForTimeout(1200);
 assert.ok(await ev(()=>!!document.querySelector('#marketScreen .mk-offer')),'weekly pack');await ev(()=>DEEN_MARKET.setTab('quests'));
 for(const sel of ['.mk-earnbar','.mk-quests','.mk-cal','.mk-slots'])assert.ok(await ev(s=>!!document.querySelector('#marketScreen '+s),sel),'section '+sel);
 assert.equal(await ev(()=>!!document.querySelector('#marketScreen .mk-prem')),false,'no Premium shelf while nothing is sold');
 // Calendar: day 1 once a day.
 let c=await ev(()=>state.currency);
 await page.click('.mk-day.today',{force:true});await page.waitForTimeout(500);
 assert.equal(await ev(()=>state.currency),c+5,'calendar day 1 gives 5');
 assert.equal(await ev(()=>DEEN_MARKET.claimCal()),null,'only once a day');
 assert.deepEqual(await ev(()=>DEEN_MARKET.calState()),{n:1,ready:false});
 // Quests: nothing before lessons; after 3 lessons (one perfect) each pays once.
 assert.equal(await ev(()=>DEEN_MARKET.claimQuest('l1')),null,'no quest without a lesson');
 await ev(()=>{const now=Date.now();state.history.push({at:now-5000,total:3});DEEN_MARKET.payLessons();for(let i=0;i<3;i++)state.history.push({at:now+i+1,total:8,correct:8,perfect:i===0});DEEN_MARKET.payLessons()});
 assert.equal(await ev(()=>DEEN_MARKET.dayStats().n),3,'three lessons counted');
 c=await ev(()=>state.currency);
 assert.ok(await ev(()=>DEEN_MARKET.claimQuest('l1')));assert.ok(await ev(()=>DEEN_MARKET.claimQuest('pf')));
 assert.equal(await ev(()=>state.currency),c+15,'quests pay 5 + 10');
 assert.equal(await ev(()=>DEEN_MARKET.claimQuest('l1')),null,'a quest pays once');
 assert.ok(await ev(()=>DEEN_MARKET.claimQuest('l3')));
 assert.deepEqual(await ev(()=>DEEN_MARKET.slots()),[{r:'common',left:1}],'3-lesson quest fills a chest slot');
 await ev(()=>{state.history.push({at:Date.now()+100,total:6,correct:5});DEEN_MARKET.payLessons()});
 assert.deepEqual(await ev(()=>DEEN_MARKET.slots()),[{r:'common',left:0}],'one more lesson readies it');
 await ev(()=>DEEN_MARKET.openSlot(0));await page.waitForTimeout(800);
 assert.equal(await ev(()=>DEEN_MARKET.slots().length),0,'slot opened');
 await ev(()=>{const o=document.querySelector('.mko');o&&o.remove()});
 // Weekly pack: 120 Sparkles, once a week.
 await ev(()=>{state.currency=130;saveState()});
 const r=await ev(()=>DEEN_MARKET.buyPack());assert.ok(r.ok,'pack bought');
 assert.equal(await ev(()=>state.currency),10);assert.ok(await ev(()=>DEEN_MARKET.boostLeft())>=29,'pack gives double XP');
 await ev(()=>{state.currency=500});assert.ok((await ev(()=>DEEN_MARKET.buyPack())).error,'once a week');
 // Premium shelf: free users get nothing; Premium gets one Epic chest a month.
 assert.equal(await ev(()=>DEEN_MARKET.claimPrem()),null,'locked for free users');
 await ev(()=>{state.premium=true});assert.ok(await ev(()=>DEEN_MARKET.claimPrem()));assert.equal(await ev(()=>DEEN_MARKET.claimPrem()),null,'once a month');
 assert.equal(await ev(()=>DEEN_MARKET.slots().filter(s=>s.r==='epic').length),1);
 // Level up: 4300 XP is level 8 (a Rare chest); the full screen replaces the small modal.
 await ev(()=>{navigate('learnScreen')});await page.waitForTimeout(800);
 const slots0=await ev(()=>DEEN_MARKET.slots().length);
 await ev(()=>{state.xp=4300;saveState();updateUI();celebrate({type:'level_up',from:7,to:8,amount:5,title:'Seviye 7 → 8',detail:''})});
 await page.waitForTimeout(1500);
 assert.equal(await ev(()=>!!document.querySelector('.lv-up')&&!document.querySelector('dialog.gf-level')),true,'full-screen level up');
 assert.equal(await ev(()=>state.levelMeta.claimed),8);
 assert.equal(await ev(()=>DEEN_MARKET.slots().length),slots0+1,'level 8 gives a chest');
 await page.click('.lv-up-go');await page.waitForTimeout(600);assert.equal(await ev(()=>!!document.querySelector('.lv-up')),false,'level up closes');
 // A jump of many levels (restored account) pays nothing.
 const cur=await ev(()=>state.currency);
 await ev(()=>{state.xp=20000;updateUI();DEEN_LEVEL.pay()});
 assert.equal(await ev(()=>state.currency),cur,'no pay for a restored jump');assert.equal(await ev(()=>state.levelMeta.claimed),await ev(()=>DEEN_LEVEL.level().n));
 // A new badge opens full screen, after the streak moment and never over it; the streak moment waits for the badge too.
 await ev(()=>{document.querySelectorAll('.lv-up,.mk-sheet,.lv-sheet').forEach(e=>e.remove());DEEN_DS_MOTION.streakMoment(0,1);showReward({type:'achievement',id:'first',name:'İlk Adım',amount:10,title:'Yeni rozet · İlk Adım',detail:'İlk dersini tamamla · +10 Pırıltı'},()=>{window.__bdDone=1})});await page.waitForTimeout(700);
 assert.equal(await ev(()=>!!document.querySelector('.bd-up')),false,'the badge waits for the streak moment');
 await page.click('.ds-streak-cta',{force:true});await page.waitForTimeout(1900);
 assert.deepEqual(await ev(()=>[document.querySelector('#bdName')?.textContent,document.querySelector('.bd-why span')?.textContent,document.querySelectorAll('.bd-set i').length]),['İlk Adım','İlk dersini tamamla',10],'badge screen');
 await ev(()=>DEEN_DS_MOTION.streakMoment(1,2));assert.equal(await ev(()=>!!document.querySelector('dialog.ds-streak')),false,'the streak moment waits for the badge');
 await page.click('.bd-go',{force:true});await page.waitForTimeout(900);assert.equal(await ev(()=>window.__bdDone===1&&!document.querySelector('.bd-up')&&!!document.querySelector('dialog.ds-streak')),true,'then the streak moment follows');
 assert.deepEqual(errors,[],'no page errors');
 await browser.close();server.close();console.log('PASS: market v5 (quests, calendar, chest slots, weekly pack, Premium shelf) and level system');
})().catch(e=>{console.error(e);process.exit(1)});

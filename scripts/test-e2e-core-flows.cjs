/* End-to-end core flows with a fake clock (the page's Date starts at a chosen day and is moved to the next days between visits):
   1) a new learner finishes the first lesson: XP goes up and the streak starts at 1 (today is the study day);
   2) the next day the streak is kept and grows to 2 after a lesson; after a day off with no streak freeze it breaks to 0;
   3) with no energy left, starting a lesson opens the energy sheet, and its Premium button opens the Premium offer
      (Premium itself is not turned on). */
const shiftClock=require('./lib/shift-clock.cjs');
const {chromium}=require('playwright'),http=require('node:http'),fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..');
const mime={'.html':'text/html','.js':'text/javascript','.json':'application/json','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg','.css':'text/css','.svg':'image/svg+xml','.woff2':'font/woff2','.txt':'text/plain','.mp3':'audio/mpeg','.avif':'image/avif'};
const server=http.createServer((req,res)=>{let p=path.join(root,decodeURIComponent(req.url.split('?')[0]));if(p.endsWith('/'))p+='index.html';
 fs.readFile(p,(e,b)=>{if(e){res.writeHead(404);return res.end()}res.writeHead(200,{'content-type':mime[path.extname(p)]||'application/octet-stream'});res.end(b)})});
const DAY=86400000,T0=new Date('2026-06-15T09:00:00+03:00').getTime();

(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));const url='http://127.0.0.1:'+server.address().port+'/index.html';
 let browser;try{browser=await chromium.launch({channel:'chrome',headless:true,args:['--no-sandbox','--disable-dev-shm-usage']})}catch(_){browser=await chromium.launch({headless:true,args:['--no-sandbox']})}
 const newCtx=async(state)=>{
  const ctx=await browser.newContext({viewport:{width:393,height:852},serviceWorkers:'block',timezoneId:'Europe/Istanbul'});
  await ctx.addInitScript(()=>{const t=Number(document.cookie.match(/e2eNow=(\d+)/)?.[1]||0);if(t){const R=Date,off=t-R.now();class D extends R{constructor(...a){super(...(a.length?a:[R.now()+off]))}static now(){return R.now()+off}}D.UTC=R.UTC;D.parse=R.parse;window.Date=D}});
  await ctx.addInitScript(s=>{if(localStorage.getItem('e2e-seeded'))return;localStorage.setItem('e2e-seeded','1');localStorage.setItem('deen_app_language_v1','tr');localStorage.setItem('deen_paywall_onboard_v1','1');localStorage.setItem('deen_v4_1_state',JSON.stringify(s))},state);
  return ctx;
 };
 const open=async(ctx,at)=>{
  await ctx.addCookies([{name:'e2eNow',value:String(at),url}]);
  const page=ctx.pages()[0]||await ctx.newPage();
  if(!page.__errs){page.__errs=[];page.on('pageerror',e=>page.__errs.push(e.message))}
  await page.goto(url);await page.waitForSelector('.navbtn',{timeout:90000});await page.waitForTimeout(3500);
  await page.evaluate(()=>{document.querySelectorAll('dialog[open]').forEach(d=>{try{d.close()}catch(_){}});document.querySelectorAll('.sub-sheet,.ds-ntf-ask,.mko').forEach(e=>e.remove())});
  return page;
 };
 const read=p=>p.evaluate(()=>({xp:state.xp,streak:state.streakMeta?.currentStreak??state.streak,last:state.streakMeta?.lastStudyDate||null,energy:state.energy,premium:!!state.premium}));
 const playLesson=async p=>{
  await p.evaluate(()=>{state.energy=Math.max(state.energy||0,24);startStage(STAGES[0].id)});
  for(let k=0;k<30;k++){await p.waitForTimeout(400);const s=await p.evaluate(()=>{const b=document.querySelector('.v910-overlay .v910-card-button');if(b){b.click();return 'intro'}return document.querySelector('#answerArea .option,#answerArea button')?'ready':'wait'});if(s==='ready')break}
  await p.evaluate(async()=>{const w=ms=>new Promise(r=>setTimeout(r,ms));for(let i=0;i<40&&document.getElementById('quizView')?.style.display!=='none';i++){const q=session.questions[session.index];if(!q)break;try{completeQuestion(true,q)}catch(e){}await w(120);try{nextQuestion()}catch(e){}await w(150)}});
  try{await p.waitForSelector('#resultView.show',{timeout:20000})}catch(e){
   // Say where the lesson stood, so a failure on another machine can be read from the log.
   console.error('LESSON STATE',JSON.stringify(await p.evaluate(()=>({index:session?.index,total:session?.questions?.length,answered:session?.answeredIndex,transitioning:session?.transitioning,committed:session?.committed,type:session?.questions?.[session?.index]?.activity_type,quizView:document.getElementById('quizView')?.style.display,lesson:document.getElementById('lesson')?.className,result:document.getElementById('resultView')?.className,feedback:document.getElementById('feedback')?.className,continueDisabled:document.getElementById('continueBtn')?.disabled,energy:state.energy,dialogs:[...document.querySelectorAll('dialog[open]')].map(d=>d.id||d.className)})).catch(x=>String(x))),'pageErrors:',JSON.stringify(p.__errs||[]));
   throw e}
  await p.waitForTimeout(1500);
  await p.evaluate(()=>{document.querySelector('#resultContinueBtn')?.click()});await p.waitForTimeout(1200);
 };
 const fresh={onboarded:true,energy:24,xp:0,profile:{name:'E2E',companion:'cat'},settings:{language:'tr',onboardingLanguageConfirmed:true},completed:[],mistakes:[]};

 // 1) First lesson: XP and streak go up.
 let ctx=await newCtx(fresh);
 let p=await open(ctx,T0);
 const before=await read(p);
 await playLesson(p);
 const day1=await read(p);
 assert.ok(day1.xp>before.xp,'XP goes up after the first lesson: '+before.xp+' -> '+day1.xp);
 assert.equal(day1.streak,1,'the streak starts at 1');assert.equal(day1.last,'2026-06-15','today is the study day');
 console.log('  ok first lesson',JSON.stringify({before,day1}));

 // 2a) Next day: the streak is kept on opening, and a lesson makes it 2.
 p=await open(ctx,T0+DAY);
 const day2open=await read(p);
 assert.equal(day2open.streak,1,'the next day the streak is kept on opening');
 await playLesson(p);
 const day2=await read(p);
 assert.equal(day2.streak,2,'a lesson the next day makes it 2');assert.equal(day2.last,'2026-06-16');
 console.log('  ok next day',JSON.stringify({day2open,day2}));

 // 2b) A day off with no freeze: two days later the streak breaks.
 p=await open(ctx,T0+3*DAY);
 const day4=await read(p);
 assert.equal(day4.streak,0,'after a day off with no streak freeze the streak breaks');
 console.log('  ok streak breaks',JSON.stringify(day4));
 assert.deepEqual(p.__errs,[],'no page errors');
 await ctx.close();

 // 3) No energy: the energy sheet opens, and its Premium button opens the Premium offer.
 ctx=await newCtx({...fresh,energy:0,lastEnergyAt:T0});
 p=await open(ctx,T0);
 // The day's free lessons (sales off) are used up first, so the energy limit applies.
 await p.evaluate(()=>{const d=new Date();localStorage.setItem('deen_free_lessons_v1',JSON.stringify({day:d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate(),n:99}));state.energy=0;state.lastEnergyAt=Date.now();try{saveState()}catch(_){}startStage(STAGES[0].id)});await p.waitForTimeout(1200);
 const sheet=await p.evaluate(()=>({energyOpen:document.getElementById('energyModal')?.classList.contains('show')||false,lesson:document.getElementById('lesson')?.classList.contains('active')||false}));
 assert.equal(sheet.energyOpen,true,'with no energy the energy sheet opens');assert.equal(sheet.lesson,false,'and the lesson does not start');
 await p.locator('#energyModal [data-act="prem"]').click();await p.waitForTimeout(1000);
 const offer=await p.evaluate(()=>({open:!!document.querySelector('dialog[open],.sub-sheet'),premium:!!state.premium}));
 assert.equal(offer.open,true,'the Premium offer opens');assert.equal(offer.premium,false,'Premium is not turned on by the tap');
 assert.deepEqual(p.__errs,[],'no page errors');
 console.log('  ok no energy',JSON.stringify({sheet,offer}));
 await ctx.close();

 await browser.close();server.close();console.log('PASS: core flows (first lesson, streak kept and broken, energy -> Premium offer)');
})().catch(e=>{console.error(e);process.exit(1)});

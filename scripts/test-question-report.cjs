/* Question problem report: the link under the answer feedback, the reasons sheet, one report per question, the
   offline queue, and remote retired ids added to the ids the lesson engine skips. Supabase is stubbed. */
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
 // Stub the Supabase client: record inserts, serve one retired id.
 await ctx.addInitScript(()=>{window.__qrInserts=[];const fake={from:tbl=>({insert:async row=>{window.__qrInserts.push([tbl,row]);return {error:null}},
   select:()=>({limit:async()=>({data:tbl==='retired_questions'?[{question_id:'DEEN-U02-S01-001'}]:[],error:null})})})};
  Object.defineProperty(window,'DEEN_AUTH_GATE',{configurable:true,set(v){Object.defineProperty(window,'DEEN_AUTH_GATE',{value:Object.freeze({...v,configured:()=>true,sdk:async()=>fake}),configurable:true})},get(){return undefined}})});
 const page=await ctx.newPage();const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto(url);await page.waitForFunction(()=>window.DEEN_QREPORT&&window.DEEN_BOOT?.isReady?.(),null,{timeout:90000});await page.waitForTimeout(2500);
 const ev=(f,a)=>page.evaluate(f,a);
 // Remote retired id is skipped by the engine.
 assert.ok(await ev(()=>window.deenRetired({id:'DEEN-U02-S01-001'})),'remote retired id applied');
 // Open a one-question lesson and answer it.
 await ev(()=>{const q=QUESTIONS.find(q=>q.stage_id==='U02-S01'&&q.activity_type==='multiple_choice'&&q.id!=='DEEN-U02-S01-001');
  session={stage:STAGES.find(s=>s.id===q.stage_id),questions:[q],index:0,correct:0,combo:0,bestCombo:0,startedAt:Date.now(),v5responses:[]};
  document.getElementById('lesson').classList.add('active');document.getElementById('quizView').style.display='flex';resetResultView(false);renderQuestion()});
 await page.waitForTimeout(400);
 await ev(()=>completeQuestion(true,session.questions[session.index]));
 await page.waitForSelector('#feedback.show .qr-link',{timeout:8000});
 const qid=await ev(()=>session.questions[session.index].id);
 assert.match(await page.locator('#feedback .qr-link').innerText(),/Bu soruda hata var/);
 if(process.env.QR_SHOT){await page.waitForTimeout(1500);await page.screenshot({path:process.env.QR_SHOT+'-link.png'})}
 await page.locator('#feedback .qr-link').click();await page.waitForSelector('.qr-sheet');
 assert.equal(await page.locator('.qr-sheet .qr-r').count(),5,'five reasons');
 await page.locator('.qr-sheet input[value="two_correct"]').check();await page.locator('.qr-sheet .qr-note').fill('B şıkkı da doğru');
 if(process.env.QR_SHOT)await page.screenshot({path:process.env.QR_SHOT+'-sheet.png'});
 await page.locator('.qr-sheet .qr-send').click();await page.waitForTimeout(800);
 assert.equal(await page.locator('.qr-sheet').count(),0,'sheet closes');
 const ins=await ev(()=>window.__qrInserts);assert.equal(ins.length,1,'one insert');
 assert.equal(ins[0][0],'question_reports');assert.equal(ins[0][1].question_id,qid);assert.equal(ins[0][1].reason,'two_correct');assert.equal(ins[0][1].note,'B şıkkı da doğru');assert.equal(ins[0][1].lang,'tr');
 assert.ok(await ev(()=>document.querySelector('#feedback .qr-link').disabled),'link disabled after report');
 assert.ok((await ev(id=>DEEN_QREPORT.report(id,'typo','',''),qid)).already,'one report per question');
 assert.deepEqual(await ev(()=>DEEN_QREPORT.queue()),[],'queue empty after send');
 assert.deepEqual(errors,[],'no page errors');
 await browser.close();server.close();console.log('PASS: question report link, reasons sheet, one report per question, queue, remote retired ids');
})().catch(e=>{console.error(e);process.exit(1)});

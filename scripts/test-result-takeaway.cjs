/* Result screen: a calm "what you learned today" card with one or two explanations from the lesson just
   played, in the learner's language; no full-screen companion video, no video settings. */
const {chromium}=require('playwright'),http=require('node:http'),fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..');
const mime={'.html':'text/html','.js':'text/javascript','.json':'application/json','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg','.mp4':'video/mp4','.css':'text/css','.svg':'image/svg+xml','.woff2':'font/woff2','.txt':'text/plain','.mp3':'audio/mpeg'};
const server=http.createServer((req,res)=>{let p=path.join(root,decodeURIComponent(req.url.split('?')[0]));if(p.endsWith('/'))p+='index.html';
 fs.readFile(p,(e,b)=>{if(e){res.writeHead(404);return res.end()}res.writeHead(200,{'content-type':mime[path.extname(p)]||'application/octet-stream'});res.end(b)})});
(async()=>{
 assert.equal(fs.existsSync(path.join(root,'assets/videos')),false,'celebration videos removed');
 await new Promise(r=>server.listen(0,'127.0.0.1',r));const url='http://127.0.0.1:'+server.address().port+'/index.html';
 let browser;try{browser=await chromium.launch({channel:'chrome',headless:true,args:['--no-sandbox','--disable-dev-shm-usage']})}catch(_){browser=await chromium.launch({headless:true,args:['--no-sandbox']})}
 for(const lang of ['tr','en','ar']){
  const ctx=await browser.newContext({viewport:{width:393,height:852},serviceWorkers:'block',isMobile:true,hasTouch:true});
  await ctx.addInitScript(l=>{if(!sessionStorage.getItem('seeded')){sessionStorage.setItem('seeded','1');localStorage.setItem('deen_app_language_v1',l);localStorage.setItem('deen_v4_1_state',JSON.stringify({onboarded:true,energy:30,xp:420,streak:0,learningProfile:'adult',profile:{name:'QA',companion:'lion'},settings:{language:l,onboardingLanguageConfirmed:true},completed:[],mistakes:[]}))}},lang);
  const page=await ctx.newPage();const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto(url);await page.waitForSelector('.navbtn',{timeout:90000});await page.waitForTimeout(3500);
  await page.locator('.v680-main').first().click();await page.waitForSelector('#answerArea .option',{timeout:30000});await page.waitForTimeout(1200);
  await page.evaluate(async()=>{for(let i=0;i<40&&document.getElementById('quizView')?.style.display!=='none';i++){const q=session.questions[session.index];if(!q)break;try{completeQuestion(true,q)}catch(e){}await new Promise(r=>setTimeout(r,120));try{nextQuestion()}catch(e){}await new Promise(r=>setTimeout(r,150))}});
  await page.waitForSelector('#resultView.show',{timeout:20000});await page.waitForTimeout(3800);
  const r=await page.evaluate(()=>{const c=document.querySelector('#resultView .ds-takeaway');return{video:!!document.getElementById('dsCelebrate')||!!document.querySelector('video'),card:!!c,head:c?.querySelector('small')?.textContent||'',items:[...(c?.querySelectorAll('p')||[])].map(p=>p.textContent),afterGrid:c?.previousElementSibling?.classList.contains('result-grid')||false,visible:c?getComputedStyle(c).display!=='none':false}});
  assert.equal(r.video,false,lang+': no celebration video');
  assert.equal(r.card,true,lang+': takeaway card shown');assert.equal(r.visible,true,lang+': card visible');assert.equal(r.afterGrid,true,lang+': card sits under the stats');
  assert.ok(r.items.length>=1&&r.items.length<=2,lang+': one or two notes '+r.items.length);
  assert.ok(r.items.every(t=>t.length>=25),lang+': notes have text');
  if(lang==='en')assert.ok(r.items.every(t=>!/[ğışĞİŞ]/.test(t)),'en: notes are not Turkish');
  if(lang==='ar')assert.ok(r.items.every(t=>/[؀-ۿ]/.test(t)),'ar: notes are Arabic');
  assert.ok(r.head.length>3,lang+': heading');
  console.log('  ok',lang,r.head,'·',r.items.length);
  await page.evaluate(()=>{document.querySelector('#resultContinueBtn')?.click()});await page.waitForTimeout(800);
  await page.evaluate(()=>{try{settingsPanel()}catch(e){}});await page.waitForSelector('#v5SheetBody',{timeout:8000});await page.waitForTimeout(600);
  assert.equal(await page.evaluate(()=>!!document.querySelector('.ds-celebrate-settings,[data-k="celebrateVideo"]')),false,lang+': no video settings');
  assert.deepEqual(errors,[],lang+': no page errors');
  await ctx.close();
 }
 await browser.close();server.close();console.log('PASS: result takeaway card');
})().catch(e=>{console.error(e);process.exit(1)});

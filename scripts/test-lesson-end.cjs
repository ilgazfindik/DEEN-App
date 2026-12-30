/* The end of a lesson tells one story in every language: a lesson below half on the first try is not passed, even when all
   mistakes were corrected in the repeat round. It gives no badge, no finished lesson, no daily task and no step of the goal,
   and the screen says why. A passed lesson counts everywhere. Also: true/false is answered with one tap, the heading of a
   situation question does not ask for a behaviour, and the profile shows the same mastery as the learning path.
   Usage: node scripts/test-lesson-end.cjs [tr,en,de,fr,ar] */
const {chromium}=require('playwright'),http=require('node:http'),fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..'),langs=(process.argv[2]||'tr,en,de,fr,ar').split(',');
const mime={'.html':'text/html','.js':'text/javascript','.json':'application/json','.webp':'image/webp','.png':'image/png','.css':'text/css','.svg':'image/svg+xml','.woff2':'font/woff2','.txt':'text/plain'};
const server=http.createServer((req,res)=>{let p=path.join(root,decodeURIComponent(req.url.split('?')[0]));if(p.endsWith('/'))p+='index.html';
 fs.readFile(p,(e,b)=>{if(e){res.writeHead(404);return res.end()}res.writeHead(200,{'content-type':mime[path.extname(p)]||'application/octet-stream'});res.end(b)})});
const GOAL={tr:'ders',en:'lessons',de:'Lektionen',fr:'leçons',ar:'دروس'},SITUATION={tr:'En uygun cevabı seç',en:'Choose the best answer',de:'Wähle die passendste Antwort',fr:'Choisis la meilleure réponse',ar:'اختر الإجابة الأنسب'};
const TURKISH=/[ğışİ]|\b(?:ders|hedef|pekiştirme|tekrar|soru)\b/i;
(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));const url='http://127.0.0.1:'+server.address().port+'/index.html';
 const browser=await chromium.launch({headless:true,args:['--no-sandbox']});
 const play=async(lang,wrong)=>{
  const ctx=await browser.newContext({viewport:{width:375,height:667},serviceWorkers:'block',isMobile:true,hasTouch:true});
  await ctx.addInitScript(l=>{localStorage.setItem('deen_app_language_v1',l);localStorage.setItem('deen_v4_1_state',JSON.stringify({onboarded:true,placementAsked:true,energy:30,xp:0,streak:0,dailyGoal:2,learningProfile:'child',profile:{name:'QA',companion:'lion'},settings:{language:l}}))},lang);
  const page=await ctx.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto(url);await page.waitForSelector('.v711-progress-copy',{timeout:90000});await page.waitForTimeout(2500);
  const goal=()=>page.evaluate(()=>document.querySelector('.v711-progress-copy b').textContent.replace(/[\u2066-\u2069]/g,''));
  assert.match(await goal(),new RegExp('0/2 '+GOAL[lang]),lang+': the goal the player chose');
  await page.evaluate(()=>document.querySelector('.v680-main').click());await page.waitForSelector('#answerArea button',{timeout:30000});
  let n=0,tapped=false,situation=false,asked=0;
  for(;n<40;n++){
   await page.waitForTimeout(350);
   // The question on screen is the current one (a slow machine may still be drawing it).
   await page.waitForFunction(()=>{if(document.getElementById('quizView').style.display==='none')return true;const q=session?.questions?.[session.index],o=[...document.querySelectorAll('.v710-binary button')].map(b=>b.dataset.value);return !!q&&document.querySelectorAll('#answerArea button').length>0&&(!o.length||o.includes(q.correct_answer)&&q.activity_type==='true_false')},null,{timeout:8000});
   const q=await page.evaluate(()=>{const i=session?.index,x=session?.questions?.[i];return document.getElementById('quizView').style.display==='none'?null:{t:x.activity_type,phase:document.querySelector('#quizView')?.innerText||'',tf:[...document.querySelectorAll('.v710-binary button')].map(b=>b.dataset.value),right:x.correct_answer,cta:!!document.querySelector('#answerArea .template-action'),mode:document.querySelector('.question-frame')?.dataset.v710Mode,head:document.querySelector('.ds-mc-head')?.innerText||''}});
   if(!q)break;asked++;
   if(lang!=='tr')assert.ok(!/PEKİŞTİRME|Pekiştirme/.test(q.phase),lang+': repeat round is translated: '+q.phase.slice(0,120));
   if(q.t==='scenario'&&q.head){situation=true;assert.ok(q.head.replace(/\s+/g,' ').includes(SITUATION[lang]),lang+': situation heading: '+q.head)}
   const ok=n>=wrong;
   if(q.tf.length===2&&q.mode==='binary'){
    assert.equal(q.cta,false,lang+': no check button on true/false');tapped=true;
    await page.evaluate(ok=>{const c=session.questions[session.index].correct_answer;[...document.querySelectorAll('.v710-binary button')].find(b=>(b.dataset.value===c)===ok).click()},ok);
    await page.waitForFunction(()=>document.getElementById('feedback').classList.contains('show'),null,{timeout:4000});
   }else await page.evaluate(ok=>completeQuestion(ok,session.questions[session.index]),ok);
   await page.waitForTimeout(200);await page.evaluate(()=>nextQuestion());
  }
  await page.waitForSelector('#resultView.show',{timeout:20000});await page.waitForTimeout(1500);
  const r=await page.evaluate(()=>{const b=document.getElementById('resultContinueBtn').getBoundingClientRect(),c=document.querySelector('.mk-earn'),cb=c?.getBoundingClientRect();return{pct:parseInt(document.getElementById('resultPct').textContent.replace(/[^\d]/g,''),10),why:c?.classList.contains('retry')?c.textContent:'',bottom:b.bottom,overlap:!!cb&&cb.bottom>b.top+1,first:state.achievements.includes('first'),passed:lessonsPassed(),lessons:daily().lessons,goal:DEEN_DAILY_JOURNEY.status().lessons,macro:state.macroStageMeta['U01-M01'].completedLessons,vh:innerHeight}});
  await page.evaluate(()=>finishLesson());await page.waitForTimeout(1200);
  const after=await goal();
  await page.evaluate(()=>{document.querySelectorAll('dialog[open]').forEach(d=>d.close());navigate('profileScreen')});await page.waitForTimeout(900);
  const m=await page.evaluate(()=>({path:DEEN_FIVE_STAGE.mastery('U01'),profile:[...document.querySelectorAll('#profileScreenBody .v5-profilemetrics strong')].map(e=>e.textContent)}));
  assert.deepEqual(errors,[],lang+': no page errors');await ctx.close();
  return{...r,after,m,asked,tapped,situation};
 };
 for(const lang of langs){
  const [bad,good]=await Promise.all([play(lang,3),play(lang,2)]);
  assert.equal(bad.asked,8,lang+': the three mistakes are asked again');
  assert.equal(bad.pct,40,lang+': only first tries count');assert.equal(good.pct,60,lang+': only first tries count (passed)');
  assert.deepEqual([bad.first,bad.passed,bad.lessons,bad.goal,bad.macro],[false,0,0,0,0],lang+': a failed lesson counts nowhere');
  assert.deepEqual([good.first,good.passed,good.lessons,good.goal,good.macro],[true,1,1,1,1],lang+': a passed lesson counts everywhere');
  assert.match(bad.after,/0\/2/);assert.match(good.after,/1\/2/);
  assert.ok(bad.why.length>40,lang+': the screen says why');assert.equal(good.why,'');if(lang!=='tr')assert.ok(!TURKISH.test(bad.why),lang+': '+bad.why);
  assert.ok(bad.bottom<=bad.vh+1&&!bad.overlap,lang+': the message and the button fit on a small phone '+JSON.stringify(bad));
  assert.ok(bad.tapped&&bad.situation,lang+': true/false and situation questions were seen');
  for(const x of [bad,good])assert.ok(x.m.path>0&&x.m.profile.some(v=>v.replace(/[^\d]/g,'')===String(x.m.path)&&/[%٪]/.test(v)),lang+': same mastery '+JSON.stringify(x.m));
  console.log('  ok',lang,bad.pct,good.pct,'mastery',bad.m.path,good.m.path);
 }
 await browser.close();server.close();console.log('PASS: the end of a lesson is consistent');
})().catch(e=>{console.error(e);process.exit(1)});

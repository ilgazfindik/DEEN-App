/* Words on the screen: no English "Challenge" on Turkish pages, Arabic nouns that agree with their number, and a home page
   without the League, the season and the daily questions until the first lessons are done. */
const {chromium}=require('playwright'),http=require('node:http'),fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..'),mime={'.html':'text/html','.js':'text/javascript','.json':'application/json','.css':'text/css','.webp':'image/webp','.png':'image/png','.svg':'image/svg+xml','.woff2':'font/woff2','.txt':'text/plain','.mp3':'audio/mpeg'};
const server=http.createServer((q,r)=>{let p=path.join(root,decodeURIComponent(q.url.split('?')[0]));if(p.endsWith('/'))p+='index.html';fs.readFile(p,(e,b)=>{if(e){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':mime[path.extname(p)]||'application/octet-stream'});r.end(b)})});
(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));const browser=await chromium.launch({channel:'chrome',headless:true,args:['--no-sandbox','--disable-dev-shm-usage']}).catch(()=>chromium.launch({args:['--no-sandbox']}));
 const open=async lang=>{const ctx=await browser.newContext({viewport:{width:390,height:844},serviceWorkers:'block',hasTouch:true,isMobile:true});await ctx.route(u=>!String(u).startsWith('http://127.0.0.1'),r=>r.abort());
  await ctx.addInitScript(l=>{if(localStorage.getItem('qa'))return;localStorage.setItem('qa','1');localStorage.setItem('deen_first_test','1');localStorage.setItem('deen_tour_v1','1');localStorage.setItem('deen_app_language_v1',l);localStorage.setItem('deen_v4_1_state',JSON.stringify({onboarded:true,placementAsked:true,energy:30,xp:0,learningProfile:'adult',profile:{name:'QA',companion:'cat'},settings:{language:l,onboardingLanguageConfirmed:true}}))},lang);
  const page=await ctx.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));await page.goto('http://127.0.0.1:'+server.address().port+'/index.html');await page.waitForFunction(()=>window.DEEN_BOOT?.isReady?.()&&window.DEEN_SOCIAL&&window.DEEN_AR&&window.DEEN_MARKET,null,{timeout:90000});await page.waitForTimeout(4500);return{ctx,page,errors,ev:(f,a)=>page.evaluate(f,a)}};
 {const{ctx,page,errors,ev}=await open('tr');
  assert.equal(await page.locator('#socRow').count(),0,'the first day: one lesson card, today and the city');
  await ev(()=>{state.marketMeta=state.marketMeta||{};state.marketMeta.lessonsDone=2});await page.waitForSelector('#socRow',{timeout:8000});assert.deepEqual(await ev(()=>[...document.querySelectorAll('#socRow [data-soc]')].map(b=>b.dataset.soc)),['daily'],'then the daily questions');
  await ev(()=>{state.marketMeta.lessonsDone=4});await page.waitForSelector('#socRow [data-soc="season"]',{timeout:8000});
  const shown=await ev(async()=>{const d=document.createElement('div');document.body.append(d);const L=["Ünite Challenge","Allah'a İman Challenge","Beş Şart Challenge","10 Soruluk Challenge","10 Soru Challenge","Zayıf Ayet Challenge","Challenge Sonucu","Challenge ödülü","5 farklı günde Daily Journey tamamlandı."];L.forEach(t=>{const p=document.createElement('p');p.textContent=t;d.append(p)});await new Promise(r=>setTimeout(r,400));const o=[...d.children].map(p=>p.textContent);d.remove();return o});
  assert.deepEqual(shown,["Ünite Meydan Okuması","Allah'a İman Meydan Okuması","Beş Şart Meydan Okuması","10 Soruluk Meydan Okuma","10 Soruluk Meydan Okuma","Zayıf Ayet Meydan Okuması","Meydan Okuma Sonucu","Meydan okuma ödülü","5 farklı günde Bugünkü Yolculuk tamamlandı."]);
  for(const s of['learnScreen','reviewScreen','leagueScreen','profileScreen']){await ev(s=>navigate(s),s);await page.waitForTimeout(700);const t=await ev(s=>document.getElementById(s).innerText,s);assert.doesNotMatch(t,/Challenge|Daily Journey|Smart Review/,s)}
  assert.deepEqual(errors,[]);await ctx.close()}
 {const{ctx,errors,ev}=await open('ar');
  assert.deepEqual(await ev(()=>[1,2,5,10,11,40,100,103].map(n=>DEEN_AR(n,'سؤال'))),['سؤال واحد','سؤالان','5 أسئلة','10 أسئلة','11 سؤالًا','40 سؤالًا','100 سؤال','103 أسئلة']);
  assert.deepEqual(await ev(()=>[DEEN_AR(2,'يوم'),DEEN_AR(2,'يوم',1),DEEN_AR('12','يوم',1),DEEN_AR(3,'درس')]),['يومان','يومين','12 يومًا','3 دروس']);
  assert.deepEqual(errors,[]);await ctx.close()}
 await browser.close();server.close();console.log('PASS: words, Arabic numbers and the first day')})().catch(e=>{console.error(e);process.exit(1)});

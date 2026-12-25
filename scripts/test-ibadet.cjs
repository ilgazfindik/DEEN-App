/* Worship pages, home cards, placement and parents (ibadet.js, placement.js, market.js dayCard): prayer times against a
   published Istanbul row, city choice, both guides in five languages, today's card, the League switch, and a placement
   that opens units without XP, badges or rewards. */
const {chromium}=require('playwright'),http=require('node:http'),fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..');
const mime={'.html':'text/html','.js':'text/javascript','.json':'application/json','.webp':'image/webp','.png':'image/png','.css':'text/css','.svg':'image/svg+xml','.woff2':'font/woff2','.txt':'text/plain','.mp3':'audio/mpeg'};
const server=http.createServer((req,res)=>{let p=path.join(root,decodeURIComponent(req.url.split('?')[0]));if(p.endsWith('/'))p+='index.html';
 fs.readFile(p,(e,b)=>{if(e){res.writeHead(404);return res.end()}res.writeHead(200,{'content-type':mime[path.extname(p)]||'application/octet-stream'});res.end(b)})});
(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));const url='http://127.0.0.1:'+server.address().port+'/index.html';
 let browser;try{browser=await chromium.launch({channel:'chrome',headless:true,args:['--no-sandbox','--disable-dev-shm-usage']})}catch(_){browser=await chromium.launch({headless:true,args:['--no-sandbox']})}
 const open=async(lang,st)=>{const ctx=await browser.newContext({viewport:{width:375,height:720},serviceWorkers:'block',isMobile:true,hasTouch:true});
  await ctx.addInitScript(([l,s])=>{localStorage.setItem('deen_app_language_v1',l);if(!localStorage.getItem('deen_v4_1_state'))localStorage.setItem('deen_v4_1_state',JSON.stringify(s))},[lang,Object.assign({onboarded:true,learningProfile:'adult',energy:30,xp:90,currency:50,profile:{name:'QA',companion:'cat'},settings:{language:lang,onboardingLanguageConfirmed:true},completed:[]},st||{})]);
  const page=await ctx.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));await page.goto(url);await page.waitForFunction(()=>window.DEEN_BOOT?.isReady?.()&&window.DEEN_IBADET&&document.getElementById('dayCard')&&document.getElementById('socRow'),null,{timeout:90000});await page.waitForTimeout(2500);return{ctx,page,errors,ev:(f,a)=>page.evaluate(f,a)}};
 // Two languages at a time: five pages at once starve a small CI machine.
 for(const pair of [['tr','en'],['de','fr'],['ar']])await Promise.all(pair.map(async lang=>{const {ctx,page,errors,ev}=await open(lang);
  await ev(()=>navigate('leagueScreen'));await page.waitForSelector('.ib-hub');await page.waitForTimeout(900);assert.equal(await page.locator('.ib-three button').count(),3,lang+': three worship cards');assert.equal(await page.locator('.tes-entry-quran').isVisible(),false,lang+': one tesbih entry');
  for(const [k,n] of [['a',9],['n',10]]){await page.locator('[data-ibo="'+k+'"]').click();for(const sex of ['m','w']){if(sex)await page.locator('[data-sex="'+sex+'"]').click();
    for(let i=0;i<n;i++){const o=await ev(()=>{const p=document.querySelector('.ib-in'),b=document.querySelector('[data-ib="next"]').getBoundingClientRect();return{x:p.scrollWidth>p.clientWidth+1,h:document.querySelector('.ib-tx h1').textContent,ok:b.width>90,u:/undefined|null/.test(p.textContent),svg:!!document.querySelector('.ib-ill')}});
     assert.deepEqual([o.x,o.ok,o.u,o.svg,o.h.length>2],[false,true,false,true,true],lang+' '+k+sex+i);if(lang==='tr'){await page.waitForFunction(a=>{const g=document.querySelector('.ib-ill img:last-child');return g&&g.complete&&g.naturalWidth===900&&g.src.includes('/'+a+'-')},sex+'-'+k);assert.ok((await page.locator('.ib-ill img').last().getAttribute('src')).includes('/'+sex+'-'+k+'-'))}if(i<n-1)await page.locator('[data-ib="next"]').click()}
    if(sex==='m')for(let i=0;i<n-1;i++)await page.locator('[data-ib="prev"]').click()}
   await page.locator('[data-ib="next"]').click();assert.equal(await page.locator('.ib-page').count(),0,lang+': the guide ends')}
  assert.deepEqual(errors,[]);await ctx.close()}));
 // Times, city, home line, League switch
 {const {ctx,page,errors,ev}=await open('tr',{history:[{at:Date.now(),unit:'U02',correct:3,total:10,seconds:240,xp:5}]});
  const mins=t=>+t.slice(0,2)*60+ +t.slice(3),got=await ev(()=>DEEN_IBADET.calc('İstanbul',2026,12,15));['06:42','08:15','13:04','15:23','17:43','19:10'].forEach((t,i)=>assert.ok(Math.abs(mins(t)-mins(got[i]))<=2,'Istanbul '+i+' '+got[i]+' vs '+t));
  const all=await ev(()=>DEEN_IBADET.cities().flatMap(c=>[1,3,6,9,12].map(m=>[c,m,DEEN_IBADET.calc(c,2026,m,21)])));assert.ok(all.length>600);for(const [c,m,t] of all){assert.ok(t.every(x=>/^\d\d:\d\d$/.test(x)),c+m+t);const v=t.map(mins);for(let i=1;i<6;i++)if(v[i]<v[i-1])v[i]+=1440;assert.ok(v.every((x,i)=>!i||x>v[i-1])&&v[5]-v[0]<1440,c+' '+m+' order '+t)}
  assert.equal(await page.locator('#ibLine').count(),0,'no line before a city is chosen');
  await ev(()=>navigate('leagueScreen'));await page.locator('[data-ibo="times"]').first().click();await page.fill('.ib-find','istanbul');await page.locator('[data-city]').first().click();assert.equal(await page.locator('.ib-list li').count(),6);assert.equal(await page.locator('.ib-list .now').count()<=1,true);
  await page.locator('.ib-back').click();await ev(()=>navigate('learnScreen'));await page.waitForTimeout(800);assert.equal(await ev(()=>!!(document.getElementById('ibLine').compareDocumentPosition(document.getElementById('v5Return'))&4)),true,'the line is above the lesson card');
  // Today's card: the calendar gift is given once
  const c=await ev(()=>state.currency);await page.locator('.dc-cal .now').click();await page.waitForTimeout(300);assert.ok(await ev(()=>state.currency)>c);assert.equal(await page.locator('.dc-cal .now').count(),0);assert.equal((await page.locator('.gem-pill strong').innerText()).trim(),String(await ev(()=>state.currency)));
  await page.locator('.gem-pill').click();await page.waitForTimeout(700);assert.equal(await page.locator('.mk-chests').isVisible(),true,'the balance opens the Market');
  // Parents
  await ev(()=>navigate('profileScreen'));await page.waitForTimeout(900);await page.locator('[data-family]').click();const s=await ev(()=>document.querySelector('.ib-sum').textContent.match(/(\d+) \+ (\d+)/).slice(1).reduce((a,b)=>+a+ +b,0));
  const bad=String(s===20?21:20);for(const k of bad)await page.locator('[data-key="'+k+'"]').click();await page.waitForTimeout(500);assert.equal(await page.locator('.ib-parents').count(),0,'a wrong answer does not open it');
  const s2=await ev(()=>document.querySelector('.ib-sum').textContent.match(/(\d+) \+ (\d+)/).slice(1).reduce((a,b)=>+a+ +b,0));for(const k of String(s2))await page.locator('[data-key="'+k+'"]').click();await page.waitForSelector('.ib-parents');assert.equal(await page.locator('.ib-days .on').count(),1);
  await page.locator('[data-sw="league"]').click();await page.keyboard.press('Escape');await page.waitForTimeout(200);assert.equal(await page.locator('.soc-tile.lg').count(),0,'League off: no card');await ev(()=>DEEN_SOCIAL.openLeague());await page.waitForTimeout(300);assert.equal(await page.locator('.soc-ov').count(),0,'League off: does not open');
  assert.deepEqual(errors,[]);await ctx.close()}
 // Placement: two sections right, a miss in the third
 {const {ctx,page,errors,ev}=await open('tr');const xp=await ev(()=>state.xp);await ev(()=>DEEN_PLACEMENT.ask());await page.locator('[data-pl="some"]').click();for(const k of [0,1,2,1,0,2,9]){await page.locator('[data-o="'+k+'"]').click();await page.waitForTimeout(1250)}
  assert.match(await page.locator('.ib-page h1').innerText(),/^11\./);await page.locator('[data-pl="apply"]').click();await page.waitForTimeout(1500);
  const r=await ev(()=>({cur:DEEN_FIVE_STAGE.current().id,b:badges().filter(b=>b.ok).map(b=>b.id),xp:state.xp,rw:DEEN_COMPANIONS.catalog().filter(i=>i.reward&&/stages|ders/i.test(i.reward.type||'')&&i.earned).length}));assert.match(r.cur,/^U11/);assert.equal(r.xp,xp);assert.ok(!r.b.includes('final')&&!r.b.includes('master')&&!r.b.includes('lessons25'),r.b.join());
  await page.waitForTimeout(3500);assert.equal(await ev(()=>/Yeni ödül/.test(document.getElementById('v5Toast')?.textContent||'')),false,'no reward for skipped units');assert.deepEqual(errors,[]);await ctx.close()}
 await browser.close();server.close();console.log('PASS: worship pages, times, home cards, parents and placement');
})().catch(e=>{console.error(e);process.exit(1)});

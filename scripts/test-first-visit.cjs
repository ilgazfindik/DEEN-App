/* The first minutes of a real player (automation is hidden from the page, because intro cards, guide and invitation stay away from it). */
const http=require('http'),fs=require('fs'),path=require('path'),assert=require('assert');const {chromium}=require('playwright');
const root=path.resolve(__dirname,'..');const types={'.js':'text/javascript','.mjs':'text/javascript','.html':'text/html','.css':'text/css','.json':'application/json','.txt':'text/plain','.png':'image/png','.webp':'image/webp','.svg':'image/svg+xml','.woff2':'font/woff2'};
const srv=http.createServer((q,r)=>{let p=decodeURIComponent(q.url.split('?')[0]);if(p.endsWith('/'))p+='index.html';fs.readFile(path.join(root,p),(e,b)=>{if(e){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':types[path.extname(p)]||'application/octet-stream'});r.end(b)})});
const st=o=>JSON.stringify({onboarded:true,placementAsked:true,xp:0,completed:[],mistakes:[],history:[],settings:{tourV1:true,onboardingLanguageConfirmed:true},profile:{name:'T',companion:'lion'},...o});
async function open(base,b,s){const ctx=await b.newContext({serviceWorkers:'block',viewport:{width:390,height:844},locale:'tr-TR'});await ctx.route(u=>!String(u).startsWith(base),r=>r.abort());
 await ctx.addInitScript(s=>{Object.defineProperty(Navigator.prototype,'webdriver',{get:()=>false});if(sessionStorage.getItem('s'))return;sessionStorage.setItem('s','1');localStorage.setItem('deen_app_language_v1','tr');localStorage.setItem('deen_v4_1_state',s)},s);
 const pg=await ctx.newPage(),errs=[];pg.on('pageerror',e=>errs.push(e.message));await pg.goto(base);await pg.waitForSelector('#v5Return .v680-nba',{timeout:60000});await pg.waitForTimeout(4500);return{ctx,pg,errs}}
const there=pg=>pg.evaluate(()=>Object.fromEntries(['socRow','cityCard','dsSaveCard'].map(i=>[i,!!document.getElementById(i)?.getClientRects().length])));
(async()=>{await new Promise(r=>srv.listen(0,r));const base='http://127.0.0.1:'+srv.address().port+'/',b=await chromium.launch();
 const run={
 async 1(){// day one: a quiet home page, and a first lesson that asks what its cards have told
  const a=await open(base,b,st({}));assert.deepStrictEqual(await there(a.pg),{socRow:false,cityCard:false,dsSaveCard:false},'quiet home page');
  await a.pg.evaluate(()=>document.querySelectorAll('.dtour').forEach(x=>x.remove()));
  await a.pg.evaluate(()=>[...document.querySelectorAll('#v5Return button')].find(x=>/MİNİ DERS/i.test(x.textContent)).click());await a.pg.waitForSelector('.ds-intro',{timeout:8000});await a.pg.waitForTimeout(1500);
  assert.deepStrictEqual(await a.pg.evaluate(()=>session.questions.map(q=>q.id.slice(-3))),['P07','P03','P11','P01','P09'],'the first lesson keeps its order');
  await a.pg.evaluate(()=>document.querySelector('.ds-intro-go').click());await a.pg.waitForTimeout(1800);
  assert.strictEqual(await a.pg.evaluate(()=>/Bilgi zarfı/i.test(document.body.innerText)),false,'no second introduction');assert.deepStrictEqual(a.errs,[]);await a.ctx.close()},
 async 2(){// after the first lesson: the invitation, then the city; no account card yet
  const a=await open(base,b,st({xp:45,history:[{id:'U01-M01',at:Date.now()}],marketMeta:{lessonsDone:1}}));await a.pg.waitForSelector('.cty-inv',{timeout:15000});
  const t=await there(a.pg);assert(t.cityCard&&!t.dsSaveCard&&!t.socRow,'city only '+JSON.stringify(t));
  await a.pg.click('.cty-inv [data-i="1"]');await a.pg.waitForSelector('.cty',{timeout:8000});assert.strictEqual(await a.pg.locator('.cty-inv').count(),0);
  // the welcome, the gift, and then a way back to the lessons
  await a.pg.waitForFunction(()=>DEEN_CITY.ready());for(let i=0;i<3;i++){await a.pg.waitForSelector('[data-c="hi"]');await a.pg.locator('[data-c="hi"]').dispatchEvent('click');await a.pg.waitForTimeout(500)}
  await a.pg.locator('.cty-card [data-c="build"]').dispatchEvent('click');await a.pg.waitForTimeout(3200);assert(/Evimiz hazır/.test(await a.pg.textContent('.cty-card')),'what comes next');
  await a.pg.locator('.cty-card [data-c="lesson"]').dispatchEvent('click');await a.pg.waitForTimeout(500);assert.strictEqual(await a.pg.locator('.cty').count(),0,'back to the lessons');
  // one screen for the first badge and the first day of the streak
  await a.pg.evaluate(()=>DEEN_LEVEL.showBadge({id:'first',name:'İlk Adım',detail:'x'}));assert(/Serin de başladı/.test(await a.pg.textContent('.bd-up')));assert.deepStrictEqual(a.errs,[]);await a.ctx.close()},
 async 4(){// every language starts and asks the same easy first question
  for(const [l,q] of [['en','What is the Quran for Muslims?'],['de','Was ist der Koran'],['fr','le Coran pour les musulmans'],['ar','ما القرآن']]){const ctx=await b.newContext({serviceWorkers:'block',viewport:{width:390,height:844}});await ctx.route(u=>!String(u).startsWith(base),r=>r.abort());
   await ctx.addInitScript(([l,s])=>{localStorage.setItem('deen_app_language_v1',l);localStorage.setItem('deen_v4_1_state',s)},[l,st({})]);const pg=await ctx.newPage();await pg.goto(base);await pg.waitForSelector('#v5Return .v680-nba',{timeout:60000});await pg.waitForFunction(()=>!document.getElementById('deenPreparation'),null,{timeout:30000});await pg.waitForTimeout(1500);
   await pg.evaluate(()=>[...document.querySelectorAll('#v5Return button')].find(x=>x.getClientRects().length).click());await pg.waitForFunction(q=>document.getElementById('lesson').innerText.includes(q),q,{timeout:12000});await ctx.close()}},
 async 3(){// two lessons: questions of the day; an experienced player has everything and is not invited again
  let a=await open(base,b,st({xp:90,history:[{id:'U01-M01',at:Date.now()}],marketMeta:{lessonsDone:2,city:{hi:1,b:{ev:1}}}}));
  assert.deepStrictEqual(await a.pg.evaluate(()=>[...document.querySelectorAll('#socRow [data-soc]')].map(x=>x.dataset.soc)),['daily'],'questions of the day only');await a.ctx.close();
  a=await open(base,b,st({xp:4000,history:[{id:'U01-M01',at:Date.now()}],marketMeta:{city:{hi:1,b:{ev:1}}}}));
  const k=await a.pg.evaluate(()=>[...document.querySelectorAll('#socRow [data-soc]')].map(x=>x.dataset.soc));assert(k.includes('daily')&&k.includes('season'),'all of it '+k);assert.strictEqual(await a.pg.locator('.cty-inv').count(),0);assert.deepStrictEqual(a.errs,[]);await a.ctx.close()},
 async 5(){// the child profile: no league, no account, and only a grown-up leads out of it
  const old={xp:4000,history:[{id:'U01-M01',at:Date.now()}],marketMeta:{lessonsDone:9,city:{hi:1,b:{ev:1}}}};
  let a=await open(base,b,st({...old,learningProfile:'child',onboardingAgeChosen:true}));const tiles=()=>a.pg.evaluate(()=>[...document.querySelectorAll('#socRow [data-soc]')].map(x=>x.dataset.soc));
  assert(!(await tiles()).includes('league'),'no league tile');assert.strictEqual(await a.pg.evaluate(()=>{DEEN_AUTH_GATE.show({explicit:true});DEEN_SOCIAL.openLeague('halka');return !!document.querySelector('#deenAccountGate,.soc-ov.on')}),false,'no sign-in, no circle');
  await a.pg.evaluate(()=>navigate('profileScreen'));await a.pg.waitForTimeout(900);assert.strictEqual(await a.pg.evaluate(()=>!!document.querySelector('#profileScreenBody [data-dsp="account"]')),false,'no account row');
  const sum=async off=>{await a.pg.waitForSelector('.ib-gate .ib-sum');const n=await a.pg.evaluate(()=>document.querySelector('.ib-sum').textContent.match(/(\d+) \+ (\d+)/).slice(1).reduce((x,y)=>+x+ +y,0));for(const c of String(n+off))await a.pg.evaluate(c=>document.querySelector('.ib-gate [data-key="'+c+'"]').click(),c);await a.pg.waitForTimeout(700)};
  await a.pg.evaluate(()=>DEEN_AGE_PROFILE.choose('adult'));await sum(1);assert.strictEqual(await a.pg.evaluate(()=>state.learningProfile),'child','a wrong answer changes nothing');
  await sum(0);assert.strictEqual(await a.pg.evaluate(()=>state.learningProfile),'adult');await a.pg.evaluate(()=>{closeSheet();navigate('learnScreen')});await a.pg.waitForTimeout(2200);assert((await tiles()).includes('league'),'the league is back');assert.deepStrictEqual(a.errs,[]);await a.ctx.close()}};
 const only=process.argv[2];for(const k of Object.keys(run))if(!only||only===k){await run[k]();console.log('ok',k)}
 await b.close();srv.close();console.log('PASS first visit')})().catch(e=>{console.error(e);process.exit(1)});

/* Tesbih (tesbih-1): the counter, the after-prayer tesbihat steps, the place kept after a reload, no XP or Sparkles from
   dhikr, prayer-bead looks (free wood, earn-only looks not sold, bought once) and the Market row. */
const {chromium}=require('playwright'),http=require('node:http'),fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..');
const mime={'.html':'text/html','.js':'text/javascript','.json':'application/json','.webp':'image/webp','.png':'image/png','.css':'text/css','.svg':'image/svg+xml','.woff2':'font/woff2','.txt':'text/plain','.mp3':'audio/mpeg'};
const server=http.createServer((req,res)=>{let p=path.join(root,decodeURIComponent(req.url.split('?')[0]));if(p.endsWith('/'))p+='index.html';
 fs.readFile(p,(e,b)=>{if(e){res.writeHead(404);return res.end()}res.writeHead(200,{'content-type':mime[path.extname(p)]||'application/octet-stream'});res.end(b)})});
(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));const url='http://127.0.0.1:'+server.address().port+'/index.html';
 let browser;try{browser=await chromium.launch({channel:'chrome',headless:true,args:['--no-sandbox','--disable-dev-shm-usage']})}catch(_){browser=await chromium.launch({headless:true,args:['--no-sandbox']})}
 const ctx=await browser.newContext({viewport:{width:393,height:852},serviceWorkers:'block',isMobile:true,hasTouch:true});
 await ctx.addInitScript(()=>{if(sessionStorage.getItem('qa-seeded'))return;sessionStorage.setItem('qa-seeded','1');localStorage.setItem('deen_app_language_v1','tr');localStorage.setItem('deen_v4_1_state',JSON.stringify({onboarded:true,learningProfile:'adult',energy:12,xp:3720,currency:200,history:[],profile:{name:'QA',companion:'cat'},settings:{language:'tr',onboardingLanguageConfirmed:true},completed:['U01-S01']}))});
 const page=await ctx.newPage();const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto(url);await page.waitForFunction(()=>window.DEEN_MARKET&&window.DEEN_TESBIH,null,{timeout:90000});await page.waitForTimeout(2000);
 const ev=(f,a)=>page.evaluate(f,a);
 assert.equal(await ev(()=>DEEN_TESBIH.version),'tesbih-3');
 const xp0=await ev(()=>[state.xp,state.currency]);
 // No card on the home screen; the entry card lives in the Qur'an section and opens the full screen.
 assert.ok(await ev(()=>!document.querySelector('.tes-entry-home')),'no home entry card');
 await ev(()=>navigate('leagueScreen'));await page.waitForFunction(()=>!!document.querySelector('.tes-entry-quran'),null,{timeout:15000});
 await ev(()=>document.querySelector('.tes-entry-quran').click());await page.waitForTimeout(600);
 assert.ok(await ev(()=>!!document.querySelector('.tes.in')),'screen opens');
 // Tesbihat: 33 taps finish Subhanallah and show the step panel; taps there do not count.
 for(let i=0;i<33;i++)await ev(()=>DEEN_TESBIH.count());
 let st=await ev(()=>DEEN_TESBIH.state());assert.equal(st.n,33);assert.equal(st.step,0);
 assert.ok(await ev(()=>!document.querySelector('.tes-done').hidden),'step panel shows');
 await ev(()=>DEEN_TESBIH.count());assert.equal((await ev(()=>DEEN_TESBIH.state())).n,33,'no count behind the panel');
 await page.click('.tes-go');await page.waitForTimeout(300);
 st=await ev(()=>DEEN_TESBIH.state());assert.deepEqual([st.n,st.step],[0,1],'moves on to Elhamdulillah');
 // Tapping the pad counts.
 await page.click('.tes-pad');await page.click('.tes-pad');await page.waitForTimeout(300);
 assert.equal((await ev(()=>DEEN_TESBIH.state())).n,2,'pad taps count');
 // The place is kept after a reload.
 await ev(()=>saveState());await page.reload();await page.waitForFunction(()=>window.DEEN_TESBIH,null,{timeout:90000});await page.waitForTimeout(1500);
 st=await ev(()=>DEEN_TESBIH.state());assert.deepEqual([st.z,st.n,st.step],['tesbihat',2,1],'place kept after reload');
 assert.equal(st.today,35,'private count of today');
 // The fourth step completes the hundred: one tap, then the tesbihat is over and starts again.
 await ev(()=>{const m=state.tesbihMeta;m.z='tesbihat';m.step=2;m.n=32});await ev(()=>DEEN_TESBIH.open());await page.waitForTimeout(500);await ev(()=>DEEN_TESBIH.count());await page.click('.tes-go');await page.waitForTimeout(300);
 st=await ev(()=>DEEN_TESBIH.state());assert.deepEqual([st.n,st.step,st.target],[0,3,1],'the hundredth step asks for one');
 assert.match(await ev(()=>document.querySelector('.tes-zk').textContent),/vahdehû lâ şerîke leh.*kadîr/);
 await ev(()=>DEEN_TESBIH.count());assert.equal(await ev(()=>document.querySelectorAll('.tes-steps .ok').length),4);
 await page.click('.tes-go');await page.waitForTimeout(300);st=await ev(()=>DEEN_TESBIH.state());assert.deepEqual([st.n,st.step],[0,0],'starts again');
 await ev(()=>{DEEN_TESBIH.close();const m=state.tesbihMeta;m.step=1;m.n=2;m.day.n=35});
 // Dhikr never scores.
 assert.deepEqual(await ev(()=>[state.xp,state.currency]),xp0,'no XP or Sparkles from dhikr');
 // Looks: wood is free, earn-only looks cannot be bought, too few Sparkles is refused, a purchase pays once.
 const sk=await ev(()=>DEEN_TESBIH.skins());assert.ok(sk.find(k=>k.id==='wood').owned);assert.equal(sk.length,26);
 assert.ok((await ev(()=>DEEN_TESBIH.buy('gold'))).error,'earn-only look is not sold');
 await ev(()=>{state.currency=50});assert.ok((await ev(()=>DEEN_TESBIH.buy('amber'))).error,'too few Sparkles');
 await ev(()=>{state.currency=130});assert.ok((await ev(()=>DEEN_TESBIH.buy('amber'))).ok);
 assert.equal(await ev(()=>state.currency),30);assert.equal((await ev(()=>DEEN_TESBIH.state())).skin,'amber');
 assert.ok((await ev(()=>DEEN_TESBIH.buy('amber'))).error,'bought only once');
 // Event looks are not sold; the view switch keeps the count; the canvas draws.
 assert.ok((await ev(()=>DEEN_TESBIH.buy('ramazan'))).error,'event look is not sold');
 await ev(()=>DEEN_TESBIH.open());await page.waitForTimeout(900);
 const n0=(await ev(()=>DEEN_TESBIH.state())).n;await page.click('.tes-view');await page.waitForTimeout(500);
 assert.equal(await ev(()=>document.querySelector('.tes').dataset.view),'row','view switches');assert.equal((await ev(()=>DEEN_TESBIH.state())).n,n0,'count kept');
 await page.click('.tes-view');await page.waitForTimeout(500);assert.equal(await ev(()=>document.querySelector('.tes').dataset.view),'ring');
 await page.click('.tes-view');await page.waitForTimeout(500);assert.equal(await ev(()=>document.querySelector('.tes').dataset.view),'col','default vertical strand');
 // Counting is by tap only: a swipe down the strand counts once, like a tap.
 {const n1=(await ev(()=>DEEN_TESBIH.state())).n;const bx=await page.locator('.tes-pad').boundingBox();
  await page.mouse.move(bx.x+bx.width/2,bx.y+bx.height*.3);await page.mouse.down();await page.mouse.move(bx.x+bx.width/2,bx.y+bx.height*.3+200,{steps:8});await page.mouse.up();await page.waitForTimeout(700);
  assert.equal((await ev(()=>DEEN_TESBIH.state())).n,n1+1,'a swipe counts one bead, no pulling')}
 // Backgrounds: three free, the rest cost Sparkles; picking one paints the scene.
 assert.deepEqual(await ev(()=>{const up=l=>l.every((x,i)=>!i||l[i-1]<=x),v=k=>k.earn?1e6:k.price,m=[];DEEN_TESBIH.skins().map(v);return[up(DEEN_TESBIH.skins().map(v)),up(DEEN_TESBIH.bgs().map(v)),new Set(DEEN_TESBIH.bgs().map(b=>b.name)).size]}),[true,true,31],'from cheap to dear, every scene keeps its name');
 {const bg=await ev(()=>DEEN_TESBIH.bgs());assert.equal(bg.length,31,'30 scenes + plain');assert.deepEqual(bg.filter(b=>b.free).map(b=>b.id).sort(),['bahce','hilal','plain','safak']);
  assert.ok((await ev(()=>DEEN_TESBIH.useBg('bahce'))).ok!==false);await page.waitForTimeout(400);
  assert.equal(await ev(()=>document.querySelector('.tes').dataset.bg),'bahce');await page.waitForTimeout(600);assert.ok(await ev(()=>!!document.querySelector('.tes-bg img.tes-bgimg,.tes-bg svg')),'scene drawn');
  await ev(()=>{state.currency=10});assert.ok((await ev(()=>DEEN_TESBIH.buyBg('kandil'))).error,'too few Sparkles');
  await ev(()=>{state.currency=300});assert.ok((await ev(()=>DEEN_TESBIH.buyBg('kandil'))).ok);assert.equal(await ev(()=>state.currency),50);
  assert.equal((await ev(()=>DEEN_TESBIH.state())).bg,'kandil');assert.ok((await ev(()=>DEEN_TESBIH.buyBg('kandil'))).error,'bought once')}
 assert.ok(await ev(()=>{const c=document.querySelector('.tes-cv');return c.width>50&&c.height>50}),'canvas sized');
 // Flags: free, 14 countries, chip in strand views only, cleared by "No flag".
 {assert.equal((await ev(()=>DEEN_TESBIH.flags())).length,14,'14 flags');
  const cur0=await ev(()=>state.currency);
  assert.ok(await ev(()=>DEEN_TESBIH.useFlag('tr')));assert.equal((await ev(()=>DEEN_TESBIH.state())).flag,'tr');assert.equal(await ev(()=>state.currency),cur0,'flags are free');
  assert.equal(await ev(()=>DEEN_TESBIH.useFlag('xx')),false,'unknown flag refused');
  await page.waitForTimeout(300);
  assert.ok(await ev(()=>{const c=document.querySelector('.tes-flagchip');return c&&!c.hidden&&!!c.querySelector('svg.tes-flag')}),'chip shown in strand view');
  await ev(()=>DEEN_TESBIH.openSkins&&0);
  await page.click('.tes-skin');await page.waitForTimeout(400);await page.click('[data-tab="flag"]');await page.waitForTimeout(400);
  assert.equal(await ev(()=>document.querySelectorAll('.tes-flags [data-flag]').length),15,'14 flags + none');
  await page.click('.tes-flags [data-flag="az"]');await page.waitForTimeout(400);assert.equal((await ev(()=>DEEN_TESBIH.state())).flag,'az');
  await page.click('.tes-flags [data-flag=""]');await page.waitForTimeout(400);assert.equal((await ev(()=>DEEN_TESBIH.state())).flag,'');
  await ev(()=>document.querySelector('.tes-sheet-x,.tes-sheet .tes-x,[data-close]')?.click());await page.waitForTimeout(300);
  await ev(()=>DEEN_TESBIH.useFlag('tr'));await page.waitForTimeout(200);
  assert.ok(await ev(()=>!!document.querySelector('.tes-flagchip')&&!document.querySelector('.tes-flagchip').hidden),'chip back');}
 // The look never changes the counter.
 assert.equal((await ev(()=>DEEN_TESBIH.state())).target,33);
 // Market shows the row; tapping an owned look puts it on and opens the beads.
 await ev(()=>{DEEN_TESBIH.close();DEEN_MARKET.open()});await page.waitForTimeout(1200);await ev(()=>DEEN_MARKET.setTab('tesbih'));
 assert.equal(await ev(()=>document.querySelectorAll('#marketScreen .mk-tes:not(.mk-tesbg)').length),26,'market row');
 await ev(()=>DEEN_MARKET.setTab('bg'));assert.equal(await ev(()=>document.querySelectorAll('#marketScreen .mk-tesbg').length),30,'background row');await ev(()=>DEEN_MARKET.setTab('tesbih'));
 await ev(()=>document.querySelector('#marketScreen .mk-tes[data-tes="wood"]').click());await page.waitForTimeout(600);
 assert.equal((await ev(()=>DEEN_TESBIH.state())).skin,'wood');assert.ok(await ev(()=>!!document.querySelector('.tes.in')));
 // Custom dhikr.
 await page.click('.tes-list');await page.waitForTimeout(500);await page.fill('#tesAddName','Hasbunallah');await page.fill('#tesAddCount','99');await page.click('.tes-add button[type=submit]');await page.waitForTimeout(400);
 st=await ev(()=>DEEN_TESBIH.state());assert.deepEqual([st.target,st.n],[99,0],'custom dhikr');
 await page.click('.tes-list');await page.waitForTimeout(500);await page.fill('#tesAddName','Lâ havle');await page.fill('#tesAddCount','250');await page.click('.tes-add button[type=submit]');await page.waitForTimeout(400);
 assert.equal((await ev(()=>DEEN_TESBIH.state())).target,250,'own count typed in');
 // iOS leaves the page scrolled after the keyboard closes; the screen must snap back.
 await ev(()=>{const ph=document.getElementById('phone')||document.body;ph.style.overflow='auto';const sp=document.createElement('div');sp.id='tesSpacer';sp.style.height='2000px';ph.append(sp);ph.scrollTop=300;const i=document.createElement('input');document.querySelector('.tes').append(i);i.focus();i.blur();i.remove()});
 await page.waitForTimeout(1100);
 assert.equal(await ev(()=>{const ph=document.getElementById('phone')||document.body;const v=ph.scrollTop;document.getElementById('tesSpacer').remove();ph.style.overflow='';return v}),0,'screen snaps back after the keyboard');
 assert.deepEqual(errors,[],'no page errors');
 await browser.close();server.close();console.log('PASS: tesbih counter, tesbihat steps, kept place, no scoring, looks and Market row');
})().catch(e=>{console.error(e);process.exit(1)});

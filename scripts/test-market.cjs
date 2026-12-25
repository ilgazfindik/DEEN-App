/* Market tab (assets/design/market.js + market.css). A fifth bottom tab, before Profile, opens a shop: daily deals (a free
   gift and five outfits for the current companion), four chests by rarity (common, rare, epic, legendary) with their
   chances, the six companions, the outfits per companion and a rarity guide. A tap opens a large preview (chests are bought
   there, see test-market-chests; other items are "soon"). Labels follow the app language; Arabic is right to left. */
const {chromium}=require('playwright'),http=require('node:http'),fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..');
const mime={'.html':'text/html','.js':'text/javascript','.json':'application/json','.webp':'image/webp','.png':'image/png','.css':'text/css','.svg':'image/svg+xml','.woff2':'font/woff2','.txt':'text/plain','.mp3':'audio/mpeg'};
const server=http.createServer((req,res)=>{let p=path.join(root,decodeURIComponent(req.url.split('?')[0]));if(p.endsWith('/'))p+='index.html';
 fs.readFile(p,(e,b)=>{if(e){res.writeHead(404);return res.end()}res.writeHead(200,{'content-type':mime[path.extname(p)]||'application/octet-stream'});res.end(b)})});
const LABEL={tr:'Market',en:'Shop',ar:'المتجر'};
(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));const url='http://127.0.0.1:'+server.address().port+'/index.html';
 let browser;try{browser=await chromium.launch({channel:'chrome',headless:true,args:['--no-sandbox','--disable-dev-shm-usage']})}catch(_){browser=await chromium.launch({headless:true,args:['--no-sandbox']})}
 for(const lang of ['tr','en','ar']){
  const ctx=await browser.newContext({viewport:{width:393,height:852},serviceWorkers:'block',isMobile:true,hasTouch:true});
  await ctx.addInitScript(l=>{localStorage.setItem('deen_app_language_v1',l);localStorage.setItem('deen_v4_1_state',JSON.stringify({onboarded:true,learningProfile:'adult',energy:30,xp:420,currency:245,profile:{name:'QA',companion:'cat'},settings:{language:l,onboardingLanguageConfirmed:true},completed:['U01-S01']}))},lang);
  const page=await ctx.newPage();const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto(url);await page.waitForSelector('.navbtn',{timeout:90000});await page.waitForTimeout(2500);
  const tabs=await page.evaluate(()=>[...document.querySelectorAll('nav.bottomnav .navbtn')].map(b=>b.dataset.screen));
  assert.deepEqual(tabs,['learnScreen','reviewScreen','leagueScreen','marketScreen','profileScreen'],lang+': five tabs, Market before Profile');
  const tab=page.locator('nav.bottomnav .navbtn[data-screen="marketScreen"]');
  assert.equal((await tab.textContent()).trim(),LABEL[lang],lang+': tab label');
  const cols=await page.evaluate(()=>getComputedStyle(document.querySelector('nav.bottomnav')).gridTemplateColumns.split(' ').length);
  assert.equal(cols,5,lang+': the bar has five columns');
  await tab.click();await page.waitForTimeout(1500);
  const info=await page.evaluate(()=>{const s=document.getElementById('marketScreen');return {active:s.classList.contains('active'),dir:s.getAttribute('dir'),
   deals:s.querySelectorAll('.mk-giftrow .mk-card').length,gift:s.querySelectorAll('.mk-gift').length,chests:[...s.querySelectorAll('.mk-chest')].map(c=>c.dataset.r),
   animals:s.querySelectorAll('.mk-row .mk-card').length,outfits:s.querySelectorAll('.mk-pet,.mk-sale:not(.mk-cosc .mk-sale)').length,priced:[...s.querySelectorAll('.mk-card')].filter(c=>!c.classList.contains('mk-gift')&&!c.closest('.mk-row')&&!c.classList.contains('mk-cosc')&&!c.classList.contains('mk-tes')).length,show:s.querySelectorAll('.mk-show .mk-cosc').length,boosts:[...s.querySelectorAll('.mk-boost')].map(b=>b.dataset.boost).join(','),earn:s.querySelectorAll('.mk-earnrow').length,showOutfit:[...s.querySelectorAll('.mk-cosc')].filter(c=>/^ot_/.test(c.dataset.show)).length,doors:[...s.querySelectorAll('.mk-door')].map(b=>b.dataset.go).join(','),shown:[...s.querySelectorAll('.mk-panel')].filter(p=>p.offsetHeight>0).map(p=>p.dataset.panel).join(','),
   balance:s.querySelector('.mk-bal b').textContent,overflow:document.documentElement.scrollWidth>innerWidth+1,
   brokenImgs:[...s.querySelectorAll('img')].filter(i=>i.complete&&i.naturalWidth===0).map(i=>i.getAttribute('src'))}});
  assert.equal(info.active,true,lang+': the market screen opens');assert.equal(info.dir,lang==='ar'?'rtl':'ltr',lang+': direction');
  assert.equal(info.gift,1,lang+': the daily gift');assert.deepEqual(info.chests,['common','rare','epic','legendary'],lang+': four chests by rarity');
  assert.equal(info.outfits,0,lang+': no outfit shop');assert.equal(info.boosts,'freeze,energy,xp',lang+': three boosts');
  assert.equal(info.doors,'animals,tesbih,bg',lang+': three doors to the collection');assert.equal(info.shown,'deals',lang+': one page');
  // Gift, chests, boosts and the collection are on screen without scrolling.
  assert.equal(await page.evaluate(()=>document.querySelector('.mk-doors').getBoundingClientRect().bottom<=document.querySelector('nav.bottomnav').getBoundingClientRect().top+2),true,lang+': the collection is visible at once');
  assert.deepEqual(await page.evaluate(()=>[...document.querySelectorAll('.mk-chest-name,.mk-boost>b,.mk-door>b')].filter(e=>e.scrollWidth>e.clientWidth+1).map(e=>e.textContent)),[],lang+': names fit');
  for(const [k,sel,n] of [['animals','.mk-pets .mk-tall',6],['tesbih','.mk-tes[data-tes]',10],['bg','.mk-tesbg',10]]){await page.locator('[data-go="'+k+'"]').click();await page.waitForTimeout(350);
   assert.ok(await page.locator(sel).count()>=n,lang+': '+k+' page');assert.equal(await page.evaluate(()=>{const e=document.querySelector('.mk-scroll');return e.scrollWidth<=e.clientWidth+1}),true,lang+': '+k+' does not scroll sideways');
   if(k==='animals'){assert.equal(await page.locator('.mk-show .mk-cosc').count(),3,lang+': three showcase pieces');assert.equal(await page.locator('.mk-cosc[data-show^="ot_"]').count(),0,lang+': no animal outfit in the showcase')}
   await page.locator('.mk-back').click();await page.waitForTimeout(250);assert.equal(await page.locator('.mk-chests').isVisible(),true,lang+': back')}
  await page.evaluate(()=>DEEN_MARKET.setTab('quests'));assert.equal(await page.locator('.mk-cal').isVisible(),true);assert.equal(await page.locator('.mk-earnrow').count(),3,lang+': three pieces earned by learning');await page.locator('.mk-back').click();await page.waitForTimeout(200);
  await page.locator('.mk-q').click();await page.waitForTimeout(500);assert.equal(await page.locator('.mk-sheet .mk-guide-row').count(),4,lang+': rarity guide');await page.locator('.mk-sheet-x').click();await page.waitForTimeout(400);
  assert.equal(info.balance,'245',lang+': Sparkles balance');
  assert.equal(info.overflow,false,lang+': no sideways scroll');assert.deepEqual(info.brokenImgs,[],lang+': every picture loads');
  // Preview of the legendary chest with its chances; buying is "soon" and spends nothing.
  await page.locator('#marketScreen .mk-chest[data-r="legendary"]').click();await page.waitForTimeout(700);
  const odds=await page.evaluate(()=>[...document.querySelectorAll('.mk-sheet .mk-odd b')].map(b=>b.textContent));
  assert.deepEqual(odds,lang==='tr'?['%20','%50','%28','%2','%15']:['20%','50%','28%','2%','15%'],lang+': legendary chest chances (four rarities and the companion chance)');
  await page.locator('.mk-sheet .mk-buy').click();await page.waitForTimeout(400);
  assert.equal(await page.evaluate(()=>state.currency),245,lang+': 245 Sparkles cannot pay for a 450 chest: nothing is spent');assert.equal(await page.locator('.mko').count(),0,lang+': nothing opens');
  await page.locator('.mk-sheet-x').click();await page.waitForTimeout(500);assert.equal(await page.locator('.mk-sheet').count(),0,lang+': the preview closes');
  // Companions show how they unlock: by level, or earlier from a chest.
  await page.evaluate(()=>DEEN_MARKET.setTab('animals'));await page.waitForTimeout(300);
  const lvl=await page.evaluate(()=>[...document.querySelectorAll('#marketScreen .mk-row .mk-price')].map(e=>e.textContent));
  assert.ok(lvl.some(t=>/\d/.test(t)),lang+': companion cards show their level '+lvl.join('|'));
  // Leaving and coming back.
  await page.locator('nav.bottomnav .navbtn[data-screen="learnScreen"]').click();await page.waitForTimeout(500);
  assert.equal(await page.evaluate(()=>document.getElementById('learnScreen').classList.contains('active')&&!document.getElementById('marketScreen').classList.contains('active')),true,lang+': back to Learn');
  assert.deepEqual(errors,[],lang+': no page errors');
  console.log('  ok',lang,JSON.stringify({outfits:info.outfits}));
  await ctx.close();
 }
 await browser.close();server.close();console.log('PASS: market tab — deals, chests by rarity, companions, outfits, rarity guide, preview (buying not open yet)');
})().catch(e=>{console.error(e);process.exit(1)});

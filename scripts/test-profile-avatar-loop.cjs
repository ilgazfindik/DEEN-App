/* A worn outfit must not make the profile avatar and the wardrobe rebuild each other's image forever:
   on iPhone that loop kept JavaScript busy and Profile painted late while scrolling. */
const {chromium}=require('playwright'),http=require('node:http'),fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..');
const mime={'.html':'text/html','.js':'text/javascript','.json':'application/json','.webp':'image/webp','.png':'image/png','.css':'text/css','.svg':'image/svg+xml','.woff2':'font/woff2','.txt':'text/plain','.mp3':'audio/mpeg'};
const server=http.createServer((req,res)=>{let p=path.join(root,decodeURIComponent(req.url.split('?')[0]));if(p.endsWith('/'))p+='index.html';
 fs.readFile(p,(e,b)=>{if(e){res.writeHead(404);return res.end()}res.writeHead(200,{'content-type':mime[path.extname(p)]||'application/octet-stream'});res.end(b)})});
(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));const url='http://127.0.0.1:'+server.address().port+'/index.html';
 let browser;try{browser=await chromium.launch({channel:'chrome',headless:true,args:['--no-sandbox','--disable-dev-shm-usage']})}catch(_){browser=await chromium.launch({headless:true,args:['--no-sandbox']})}
 const ctx=await browser.newContext({viewport:{width:393,height:852},serviceWorkers:'block',isMobile:true,hasTouch:true});
 await ctx.addInitScript(()=>{localStorage.setItem('deen_app_language_v1','tr');localStorage.setItem('deen_v4_1_state',JSON.stringify({onboarded:true,energy:30,xp:420,streak:3,learningProfile:'adult',profile:{name:'QA',companion:'lion'},companionMeta:{items:['ot_thobe_blue'],outfit:{lion:{body:'ot_thobe_blue'}}},settings:{language:'tr',onboardingLanguageConfirmed:true},completed:['U01-S01','U01-S02'],mistakes:[]}))});
 const page=await ctx.newPage();await page.goto(url);await page.waitForFunction(()=>window.DEEN_MARKET,null,{timeout:90000});await page.waitForTimeout(1500);
 await page.evaluate(()=>navigate('profileScreen'));await page.waitForTimeout(5000);
 const r=await page.evaluate(async()=>{let n=0;const mo=new MutationObserver(rs=>{n+=rs.length});mo.observe(document.body,{subtree:true,childList:true,attributes:true});
  await new Promise(x=>setTimeout(x,3000));mo.disconnect();const i=document.querySelector('#profileScreenBody .v1077-profile-mascot');return{n,dressed:!!(i&&i.dataset.dczAv),src:i&&i.getAttribute('src').slice(0,20)}});
 console.log(' ',JSON.stringify(r));
 assert.ok(r.n<40,'Profile settles: '+r.n+' DOM changes in 3s (the avatar and the wardrobe used to rebuild each other forever)');
 assert.ok(r.dressed,'the dressed avatar stays on the profile');
 // The grown animal (Genç, Bilge) must settle too, on every main screen.
 for(const xp of [3720,9000]){
  await page.evaluate(x=>{state.xp=x;state.companionMeta.eq={};state.companionMeta.byAnimal={};saveState();updateUI();document.querySelectorAll('.lv-up,.bd-up').forEach(e=>e.remove())},xp);
  for(const s of ['learnScreen','reviewScreen','leagueScreen','marketScreen','profileScreen']){
   await page.evaluate(s=>navigate(s),s);await page.waitForTimeout(4500);
   const n=await page.evaluate(async()=>{let n=0;const mo=new MutationObserver(rs=>{n+=rs.length});mo.observe(document.body,{subtree:true,childList:true,attributes:true});await new Promise(x=>setTimeout(x,2000));mo.disconnect();return n});
   console.log(' ',xp,s,n);assert.ok(n<60,s+' settles with a grown animal: '+n+' DOM changes in 2s')}}
 await browser.close();server.close();console.log('PASS: profile avatar with an outfit or a grown animal settles (no rebuild loop)');
})().catch(e=>{console.error(e);process.exit(1)});

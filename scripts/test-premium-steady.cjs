/* Premium flag at start-up (src/features/cekirdek/0217 production guard + assets/design/admin-test.js).
   1) Admin test mode on: the guard used to turn premium off 7 times in the first 6.5 s and the test mode turned it back
      on 5 times, so the header energy flipped between ∞ and 30 and the home screen re-rendered each time. Now the energy
      stays ∞ the whole time.
   2) A stale premium flag with no subscription is still cleared by the guard (the last pass at 6.5 s at the latest).
   Run: node scripts/test-premium-steady.cjs */
const {chromium}=require('playwright'),http=require('node:http'),fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..');
const mime={'.html':'text/html','.js':'text/javascript','.json':'application/json','.css':'text/css','.txt':'text/plain','.svg':'image/svg+xml','.woff2':'font/woff2','.webp':'image/webp','.png':'image/png'};
const server=http.createServer((req,res)=>{let p=path.join(root,decodeURIComponent(req.url.split('?')[0]));if(p.endsWith('/'))p+='index.html';
 fs.readFile(p,(e,b)=>{if(e){res.writeHead(404);return res.end()}res.writeHead(200,{'content-type':mime[path.extname(p)]||'application/octet-stream'});res.end(b)})});

async function run(browser,url,admin){
 const ctx=await browser.newContext({viewport:{width:393,height:852},serviceWorkers:'block'});
 await ctx.addInitScript(admin=>{
  if(!sessionStorage.getItem('seeded')){sessionStorage.setItem('seeded','1');localStorage.clear();
   localStorage.setItem('deen_app_language_v1','tr');localStorage.setItem('deen_paywall_onboard_v1','1');
   if(admin)localStorage.setItem('deen_admin_test_unlock','1');
   localStorage.setItem('deen_v4_1_state',JSON.stringify({onboarded:true,premium:true,energy:30,xp:0,profile:{name:'A',companion:'cat'},settings:{language:'tr',onboardingLanguageConfirmed:true},completed:[],mistakes:[]}))}
  // Record every value the header energy shows and every rebuild of the Learn screen.
  window.__seen=[];window.__rebuilds=0;
  const hook=()=>{const ls=document.getElementById('learnScreen');if(!ls){requestAnimationFrame(hook);return}
   let scroll=document.getElementById('learnScroll');
   new MutationObserver(()=>{const s=document.getElementById('learnScroll');if(s&&s!==scroll){scroll=s;window.__rebuilds++}
    const e=document.getElementById('gfHeaderEnergy')||document.getElementById('energyTop');const v=e&&e.textContent.trim();
    if(v&&window.__seen[window.__seen.length-1]!==v)window.__seen.push(v)}).observe(ls,{subtree:true,childList:true,characterData:true})};
  hook();
 },admin);
 const page=await ctx.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto(url);await page.waitForSelector('.navbtn',{timeout:90000});await page.waitForTimeout(9500);
 const r=await page.evaluate(()=>({seen:window.__seen,rebuilds:window.__rebuilds,premium:!!state.premium}));
 assert.deepEqual(errors,[],'no page errors');await ctx.close();return r;
}
(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));const url='http://127.0.0.1:'+server.address().port+'/index.html';
 const browser=await chromium.launch();
 try{
  const a=await run(browser,url,true);
  console.log('  admin test mode: energy shown',JSON.stringify(a.seen),'learn rebuilds',a.rebuilds);
  assert.ok(a.premium,'admin test mode keeps premium on');
  assert.ok(a.seen.length>0&&a.seen.every(v=>v==='∞'),'admin test mode: the energy stays ∞ (seen '+a.seen.join(' → ')+')');
  const f=await run(browser,url,false);
  console.log('  stale premium, no subscription: energy shown',JSON.stringify(f.seen),'premium',f.premium);
  assert.equal(f.premium,false,'the guard still clears a premium flag that has no subscription behind it');
  console.log('PASS: premium is steady at start-up (admin test mode) and still cleared without a subscription');
 }finally{await browser.close();server.close()}
})().catch(e=>{console.error(e);process.exit(1)});

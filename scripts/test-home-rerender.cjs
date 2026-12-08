/* Home card after a full re-render (assets/design/home.js): the core renderHome() rebuilds #learnScreen's innerHTML,
   which replaces #learnScroll. The design layer must restyle the rebuilt "next best step" card before the next frame;
   it used to watch the old #learnScroll node, so the card showed in the old green look for about a second after login.
   Run: node scripts/test-home-rerender.cjs */
const {chromium}=require('playwright'),http=require('node:http'),fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..');
const mime={'.html':'text/html','.js':'text/javascript','.json':'application/json','.css':'text/css','.txt':'text/plain','.svg':'image/svg+xml','.woff2':'font/woff2','.webp':'image/webp','.png':'image/png'};
const server=http.createServer((req,res)=>{let p=path.join(root,decodeURIComponent(req.url.split('?')[0]));if(p.endsWith('/'))p+='index.html';
 fs.readFile(p,(e,b)=>{if(e){res.writeHead(404);return res.end()}res.writeHead(200,{'content-type':mime[path.extname(p)]||'application/octet-stream'});res.end(b)})});

(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));const url='http://127.0.0.1:'+server.address().port+'/index.html';
 const browser=await chromium.launch();
 try{
  const ctx=await browser.newContext({viewport:{width:393,height:852},serviceWorkers:'block'});
  await ctx.addInitScript(()=>{if(sessionStorage.getItem('seeded'))return;sessionStorage.setItem('seeded','1');localStorage.clear();
   localStorage.setItem('deen_app_language_v1','tr');localStorage.setItem('deen_paywall_onboard_v1','1');
   localStorage.setItem('deen_v4_1_state',JSON.stringify({onboarded:true,energy:24,xp:0,profile:{name:'A',companion:'cat'},settings:{language:'tr',onboardingLanguageConfirmed:true},completed:[],mistakes:[]}))});
  const page=await ctx.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto(url);
  await page.waitForSelector('#v5Return .v680-nba.ds-nba .ds-nba-art',{timeout:90000});
  for(let round=1;round<=3;round++){
   // Rebuild #learnScreen the way the core renderHome() does (new #learnScroll), then fill #v5Return with a plain card.
   const decorated=await page.evaluate(()=>{
    const screen=document.getElementById('learnScreen'),ret=document.getElementById('v5Return');
    const plain=ret.cloneNode(true);
    plain.querySelectorAll('.ds-nba-art,.ds-nba-title,.ds-cta-play,.ds-cta-end,.ds-nba-ico').forEach(n=>n.remove());
    plain.querySelectorAll('.ds-nba').forEach(n=>n.classList.remove('ds-nba'));
    const oldScroll=document.getElementById('learnScroll');
    screen.innerHTML=screen.innerHTML.replace(ret.outerHTML,'<div id="v5Return"></div>');
    if(document.getElementById('learnScroll')===oldScroll)throw new Error('#learnScroll was not replaced');
    document.getElementById('v5Return').innerHTML=plain.innerHTML;
    return new Promise(r=>requestAnimationFrame(()=>r({
     ds:!!document.querySelector('#v5Return .v680-nba.ds-nba'),art:!!document.querySelector('#v5Return .ds-nba-art'),
     title:!!document.querySelector('#v5Return .ds-nba-title')})));
   });
   assert.deepEqual(decorated,{ds:true,art:true,title:true},'round '+round+': the rebuilt card is restyled by the next frame');
   console.log('  ok round',round);
  }
  // Decorating must settle: no endless self-triggered mutations once the card is restyled.
  const churn=await page.evaluate(()=>new Promise(r=>{let n=0;const o=new MutationObserver(m=>{for(const x of m)if(x.target.closest?.('#v5Return')||x.target.parentElement?.closest('#v5Return'))n++});
   o.observe(document.getElementById('learnScreen'),{subtree:true,childList:true,attributes:true,characterData:true});setTimeout(()=>{o.disconnect();r(n)},2000)}));
  assert.ok(churn<50,'the card settles (mutations in 2s: '+churn+')');
  assert.deepEqual(errors,[],'no page errors');
  console.log('PASS: home card keeps the design after #learnScreen is rebuilt');
 }finally{await browser.close();server.close()}
})().catch(e=>{console.error(e);process.exit(1)});

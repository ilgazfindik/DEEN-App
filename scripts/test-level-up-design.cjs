/* Level-up screen (assets/design/level.js, full screen; formerly motion.js dressLevel): the new level as a big gold medal, a "level up"
   kicker, the Sparkles reward as one chip (not repeated in the detail line), a gold continue button, and the title in the
   learner's language (the engine writes "Seviye 2 → 3"). */
const {chromium}=require('playwright'),http=require('node:http'),fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..');
const mime={'.html':'text/html','.js':'text/javascript','.json':'application/json','.webp':'image/webp','.png':'image/png','.css':'text/css','.svg':'image/svg+xml','.woff2':'font/woff2','.txt':'text/plain','.mp3':'audio/mpeg'};
const server=http.createServer((req,res)=>{let p=path.join(root,decodeURIComponent(req.url.split('?')[0]));if(p.endsWith('/'))p+='index.html';
 fs.readFile(p,(e,b)=>{if(e){res.writeHead(404);return res.end()}res.writeHead(200,{'content-type':mime[path.extname(p)]||'application/octet-stream'});res.end(b)})});
(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));const url='http://127.0.0.1:'+server.address().port+'/index.html';
 let browser;try{browser=await chromium.launch({channel:'chrome',headless:true,args:['--no-sandbox','--disable-dev-shm-usage']})}catch(_){browser=await chromium.launch({headless:true,args:['--no-sandbox']})}
 const want={tr:['SEVİYE ATLADIN',/^Seviye 3/],en:['LEVEL UP',/^Level 3/],ar:['ارتقيت مستوى',/^المستوى 3/]};
 for(const lang of Object.keys(want)){
  const ctx=await browser.newContext({viewport:{width:393,height:852},serviceWorkers:'block'});
  await ctx.addInitScript(l=>{localStorage.setItem('deen_app_language_v1',l);localStorage.setItem('deen_v4_1_state',JSON.stringify({onboarded:true,energy:30,xp:420,profile:{name:'QA',companion:'cat'},settings:{language:l,onboardingLanguageConfirmed:true},completed:[]}))},lang);
  const page=await ctx.newPage();await page.goto(url);await page.waitForSelector('.navbtn',{timeout:90000});await page.waitForTimeout(2500);
  await page.evaluate(()=>celebrate({type:'level_up',id:'L3',from:2,to:3,amount:5,title:'Seviye 2 → 3',detail:'Bir adım daha ilerledin. · +5 Pırıltı'}));await page.waitForTimeout(1500);
  const r=await page.evaluate(()=>{const d=document.querySelector('.lv-up');if(!d)return null;
   return {num:d.querySelector('.lv-up-medal b')?.textContent,kicker:d.querySelector('.lv-up-k')?.textContent,label:d.getAttribute('aria-label'),old:!!document.querySelector('dialog.gf-level[open]'),
    cards:[...d.querySelectorAll('.lv-up-card em')].map(x=>x.textContent.trim()),pet:!!d.querySelector('.lv-up-pet'),btn:getComputedStyle(d.querySelector('.lv-up-go')).backgroundImage.slice(0,30),bg:getComputedStyle(d).backgroundImage.slice(0,20)}});
  assert.ok(r,lang+': level-up screen open');assert.equal(r.old,false,lang+': the old modal is not shown');
  assert.equal(r.num,'3',lang+': the new level on the medal');assert.equal(r.kicker,want[lang][0],lang+': kicker');assert.match(r.label.split(' · ')[1]||'',want[lang][1],lang+': level in the learner\'s language: '+r.label);
  assert.equal(r.cards.filter(t=>/\+\s*5\b/.test(t)).length,1,lang+': the engine reward appears once: '+JSON.stringify(r.cards));assert.ok(r.cards.length>=2,lang+': level reward shown');
  assert.ok(r.pet,lang+': companion celebrates');assert.match(r.btn,/gradient/,lang+': continue button');assert.match(r.bg,/gradient/,lang+': full-screen background');
  const title={title:r.label,smalls:r.cards};
  console.log('  ok',lang,JSON.stringify(title));await ctx.close();
 }
 await browser.close();server.close();console.log('PASS: level-up screen design');
})().catch(e=>{console.error(e);process.exit(1)});

/* Companion step of onboarding: a large preview of the chosen companion (its outfit picture, name, trait and one line)
   and the six as round chips; the first open one starts chosen; a locked one previews with the level that opens it and
   stays locked, with the button held until an open one is chosen; open ones can be chosen; works in tr/en/ar. */
const {chromium}=require('playwright'),http=require('node:http'),fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..');
const mime={'.html':'text/html','.js':'text/javascript','.json':'application/json','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg','.mp4':'video/mp4','.css':'text/css','.svg':'image/svg+xml','.woff2':'font/woff2','.txt':'text/plain','.mp3':'audio/mpeg'};
const server=http.createServer((req,res)=>{let p=path.join(root,decodeURIComponent(req.url.split('?')[0]));if(p.endsWith('/'))p+='index.html';
 fs.readFile(p,(e,b)=>{if(e){res.writeHead(404);return res.end()}res.writeHead(200,{'content-type':mime[path.extname(p)]||'application/octet-stream'});res.end(b)})});
(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));const url='http://127.0.0.1:'+server.address().port+'/index.html';
 let browser;try{browser=await chromium.launch({channel:'chrome',headless:true,args:['--no-sandbox','--disable-dev-shm-usage']})}catch(_){browser=await chromium.launch({headless:true,args:['--no-sandbox']})}
 const LOCK={tr:'Seviye 3',en:'level 3',ar:'3'};
 for(const lang of ['tr','en','ar']){
  const ctx=await browser.newContext({viewport:{width:393,height:852},serviceWorkers:'block'});
  await ctx.addInitScript(l=>{localStorage.setItem('deen_app_language_v1',l)},lang);
  const page=await ctx.newPage();const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto(url);await page.waitForFunction(()=>window.DEEN_PREMIUM_ONBOARDING&&window.DEEN_DS_ONBOARDING,null,{timeout:90000});await page.waitForTimeout(3000);
  await page.evaluate(()=>{document.getElementById('v998Onboarding')?.remove();DEEN_PREMIUM_ONBOARDING.render(3)});
  await page.waitForSelector('#v998Onboarding.ds-ob-pick .ds-ob-hero',{timeout:10000});await page.waitForTimeout(900);
  const read=()=>page.evaluate(()=>{const h=document.querySelector('.ds-ob-hero'),g=document.querySelector('.v998-animal-grid');return{hero:h.querySelector('img').getAttribute('src'),name:h.querySelector('b').textContent,trait:h.querySelector('.ds-ob-trait').textContent,line:h.querySelector('p').textContent,locked:h.classList.contains('locked'),selected:g.querySelector('.v998-animal.selected')?.dataset.animal||'',chips:[...g.querySelectorAll('.v998-animal .ds-ob-chip')].length,badges:[...g.querySelectorAll('.ds-ob-lv')].map(b=>b.textContent.replace(/\D/g,'')).sort().join(','),heroAboveGrid:h.nextElementSibling===g,fits:document.querySelector('.v998-primary').getBoundingClientRect().top>g.getBoundingClientRect().bottom,primary:document.querySelector('.v998-primary').textContent.trim()}});
  let r=await read();
  assert.equal(r.selected,'lion',lang+': the first open companion starts chosen');assert.equal(r.hero,'assets/companions/lion/lion_avatar.png',lang+': lion preview');
  assert.equal(r.chips,6,lang+': six chips');assert.equal(r.badges,'2,3,5,7',lang+': level badges on locked chips');
  assert.ok(r.heroAboveGrid&&r.fits,lang+': preview above the chips, all above the button');assert.ok(r.name&&r.trait&&r.line.length>10,lang+': name, trait and line');assert.equal(r.locked,false);
  await page.click('.v998-animal[data-animal=owl]');await page.waitForTimeout(700);r=await read();
  assert.equal(r.hero,'assets/companions/owl/owl_avatar.png',lang+': locked owl previews');assert.equal(r.locked,true,lang+': shown as locked');
  assert.ok(r.line.includes(LOCK[lang]),lang+': says the level that opens it: '+r.line);assert.equal(r.selected,'lion',lang+': a locked one is not chosen');
  assert.equal(await page.evaluate(()=>document.querySelector('.v998-primary').getAttribute('aria-disabled')),'true',lang+': button held while a locked one is shown');
  await page.click('.v998-primary',{force:true});await page.waitForTimeout(600);
  assert.equal(await page.evaluate(()=>document.getElementById('v998Onboarding')?.dataset.step),'3',lang+': a tap on the held button does not move on');
  await page.click('.v998-animal[data-animal=cat]');await page.waitForTimeout(700);r=await read();
  assert.equal(r.selected,'cat',lang+': cat chosen');assert.notEqual(await page.evaluate(()=>document.querySelector('.v998-primary').getAttribute('aria-disabled')),'true',lang+': button free again');assert.equal(r.hero,'assets/companions/cat/cat_avatar.png',lang+': cat preview');assert.equal(r.locked,false);
  assert.deepEqual(errors,[],lang+': no page errors');
  console.log('  ok',lang,r.name,'·',r.trait,'·',r.primary);
  await ctx.close();
 }
 await browser.close();server.close();console.log('PASS: companion picker preview');
})().catch(e=>{console.error(e);process.exit(1)});

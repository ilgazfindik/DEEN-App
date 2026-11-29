/* Unit scenes: every one of the 30 units has its own scene; finishing a unit opens the engine's unit
   ceremony with that unit's scene, the unit number and name in the learner's language; a tap closes it and
   the ceremony carries on; with reduced motion the picture is still; soft haptics mark its beats unless
   the haptic setting is off. */
const {chromium}=require('playwright'),http=require('node:http'),fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..');
const mime={'.html':'text/html','.js':'text/javascript','.json':'application/json','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg','.mp4':'video/mp4','.css':'text/css','.svg':'image/svg+xml','.woff2':'font/woff2','.txt':'text/plain','.mp3':'audio/mpeg'};
const server=http.createServer((req,res)=>{let p=path.join(root,decodeURIComponent(req.url.split('?')[0]));if(p.endsWith('/'))p+='index.html';
 fs.readFile(p,(e,b)=>{if(e){res.writeHead(404);return res.end()}res.writeHead(200,{'content-type':mime[path.extname(p)]||'application/octet-stream'});res.end(b)})});
(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));const url='http://127.0.0.1:'+server.address().port+'/index.html';
 let browser;try{browser=await chromium.launch({channel:'chrome',headless:true,args:['--no-sandbox','--disable-dev-shm-usage']})}catch(_){browser=await chromium.launch({headless:true,args:['--no-sandbox']})}
 for(const [lang,unit,reduce,haptic] of [['tr',17,false,true],['en',15,false,false],['ar',30,false,true],['tr',1,true,true]]){
  const ctx=await browser.newContext({viewport:{width:393,height:852},serviceWorkers:'block'});
  await ctx.addInitScript(([l,r,h])=>{localStorage.setItem('deen_app_language_v1',l);localStorage.setItem('ilnura_haptic_default_v2','1');localStorage.setItem('deen_v4_1_state',JSON.stringify({onboarded:true,energy:30,xp:420,history:[{at:1}],profile:{name:'QA',companion:'cat'},settings:{language:l,onboardingLanguageConfirmed:true,reducedMotion:r,haptic:h},completed:[],mistakes:[]}))},[lang,reduce,haptic]);
  const page=await ctx.newPage();const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto(url);await page.waitForSelector('.navbtn',{timeout:90000});await page.waitForTimeout(2500);
  if(lang==='tr'&&!reduce){
   const all=await page.evaluate(()=>{const out=[];for(let n=1;n<=30;n++)out.push(DEEN_UNIT_SCENES.svgFor(n));return{count:DEEN_UNIT_SCENES.count,unique:new Set(out).size,ok:out.every(x=>x.startsWith('<svg')&&x.length>300)}});
   assert.deepEqual(all,{count:30,unique:30,ok:true},'30 different unit scenes');
  }
  await page.evaluate(()=>{window.__dsUnitHapticSpy=[]});
  await page.evaluate(n=>{session=null;celebrate({type:'unit_complete',unit:'U'+String(n).padStart(2,'0'),name:U[n-1],mastery:86,xp:350,perfect:3,unitTitle:UNIT_TITLES[n-1]});runCelebrations()},unit);
  await page.waitForSelector('dialog.v623-ceremony[open] .ds-unit-scene',{timeout:12000});await page.waitForTimeout(2800);
  const r=await page.evaluate(()=>{const o=document.querySelector('.ds-unit-scene'),b=o.getBoundingClientRect();return{unit:o.dataset.unit,kicker:o.querySelector('.us-kicker').textContent,name:o.querySelector('.us-name').textContent,pet:o.querySelector('.us-pet').getAttribute('src'),full:b.width>=380&&b.height>=840,still:o.classList.contains('us-still'),drawn:getComputedStyle(o.querySelector('.us-d')||o.querySelector('.us-f')).opacity}});
  assert.equal(r.unit,String(unit),lang+': scene of unit '+unit);assert.ok(r.full,lang+': covers the screen');
  assert.ok(r.kicker.includes(String(unit)),lang+': unit number '+r.kicker);assert.ok(r.name.length>2,lang+': unit name');
  assert.equal(r.pet,'assets/companions/cat/cat_celebrate.png',lang+': learner companion');
  assert.equal(r.still,reduce,lang+': reduced motion → still');
  const buzz=await page.evaluate(()=>window.__dsUnitHapticSpy);
  assert.deepEqual(buzz,!haptic?[]:reduce?['notification:SUCCESS']:['impact:MEDIUM','impact:LIGHT','notification:SUCCESS'],lang+': haptics '+buzz);
  if(lang==='en')assert.ok(/UNIT/.test(r.kicker),'en kicker');if(lang==='ar')assert.ok(/[؀-ۿ]/.test(r.kicker),'ar kicker');
  await page.click('.ds-unit-scene');await page.waitForTimeout(700);
  assert.equal(await page.evaluate(()=>!!document.querySelector('.ds-unit-scene')),false,lang+': a tap closes the scene');
  assert.equal(await page.evaluate(()=>!!document.querySelector('dialog.v623-ceremony[open]')),true,lang+': the ceremony carries on');
  assert.deepEqual(errors,[],lang+': no page errors');
  console.log('  ok',lang,unit,r.kicker,'·',r.name);
  await ctx.close();
 }
 await browser.close();server.close();console.log('PASS: unit scenes');
})().catch(e=>{console.error(e);process.exit(1)});

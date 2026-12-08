/* Stage intro per unit (assets/design/lesson.js DEEN_UNIT_INTRO + lesson.css): the sheet before a stage has a look of its
   own in every unit — accent colour, an emblem for the unit's subject, a pattern and a start button in the unit colour —
   not the one purple card. Checks units 1-15 in Turkish, two in Arabic, and that the start button still starts the stage.
   Run: node scripts/test-unit-intro.cjs */
const {chromium}=require('playwright'),http=require('node:http'),fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..');
const mime={'.html':'text/html','.js':'text/javascript','.json':'application/json','.css':'text/css','.txt':'text/plain','.svg':'image/svg+xml','.woff2':'font/woff2','.webp':'image/webp','.png':'image/png'};
const server=http.createServer((req,res)=>{let p=path.join(root,decodeURIComponent(req.url.split('?')[0]));if(p.endsWith('/'))p+='index.html';
 fs.readFile(p,(e,b)=>{if(e){res.writeHead(404);return res.end()}res.writeHead(200,{'content-type':mime[path.extname(p)]||'application/octet-stream'});res.end(b)})});
const PURPLE='rgb(144, 33, 220)';

async function open(browser,url,lang,units){
 const ctx=await browser.newContext({viewport:{width:390,height:844},serviceWorkers:'block'});
 await ctx.addInitScript(lang=>{if(sessionStorage.getItem('seeded'))return;sessionStorage.setItem('seeded','1');localStorage.clear();
  localStorage.setItem('deen_app_language_v1',lang);localStorage.setItem('deen_paywall_onboard_v1','1');localStorage.setItem('deen_admin_test_unlock','1');
  localStorage.setItem('deen_v4_1_state',JSON.stringify({onboarded:true,energy:30,xp:0,profile:{name:'A',companion:'cat'},settings:{language:lang,onboardingLanguageConfirmed:true},completed:[],mistakes:[]}))},lang);
 const page=await ctx.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto(url);await page.waitForSelector('.navbtn',{timeout:90000});await page.waitForTimeout(8500);
 const out=[];
 for(const u of units){
  const r=await page.evaluate(u=>{
   const d=window.DEEN_FIVE_STAGE.defs('U'+String(u).padStart(2,'0'))[0];try{closeSheet()}catch(_){}
   previewMacro(d.id);
   const box=document.querySelector('#v5Sheet.deen-intro-dialog .deen-stage-intro'),btn=box?.querySelector('.v5-primary');
   return {id:d.id,unit:box?.dataset.dsUnit,accent:box?.style.getPropertyValue('--ui-a'),emblem:box?.querySelector('.deen-intro-art>svg')?.innerHTML,
    steps:box?.querySelectorAll('.ds-ui-steps i').length,on:box?.querySelectorAll('.ds-ui-steps i.on').length,kind:box?.querySelector('.ds-ui-kind')?.textContent,
    btnBg:btn&&getComputedStyle(btn).backgroundImage,btnText:btn?.textContent.trim()};
  },u);
  out.push(r);
 }
 return {ctx,page,errors,out};
}
(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));const url='http://127.0.0.1:'+server.address().port+'/index.html';
 const browser=await chromium.launch();
 try{
  const units=[...Array(15)].map((_,i)=>i+1);
  const tr=await open(browser,url,'tr',units);
  for(const [i,r] of tr.out.entries()){
   assert.equal(r.unit,String(i+1),'unit '+(i+1)+' is themed');
   assert.ok(r.accent&&r.emblem,'unit '+(i+1)+' has an accent and an emblem');
   assert.equal(r.steps,5,'five stage dots');assert.equal(r.on,1,'one current dot');
   assert.equal(r.kind,'DERS','stage kind chip');
   assert.ok(r.btnBg&&!r.btnBg.includes(PURPLE),'unit '+(i+1)+': start button is not the old purple ('+r.btnBg+')');
   assert.equal(r.btnText,'BÖLÜME BAŞLA');
  }
  assert.equal(new Set(tr.out.map(r=>r.accent)).size,15,'15 different unit colours');
  assert.equal(new Set(tr.out.map(r=>r.emblem)).size,15,'15 different unit emblems');
  console.log('  ok 15 units: own colour, emblem, steps, kind chip, unit-coloured button');
  // The start button still starts the stage.
  await tr.page.evaluate(()=>{closeSheet();previewMacro(window.DEEN_FIVE_STAGE.defs('U01')[0].id)});
  await tr.page.click('#v5Sheet .deen-stage-intro .v5-primary');
  await tr.page.waitForFunction(()=>document.getElementById('lesson')?.classList.contains('active'),null,{timeout:10000});
  console.log('  ok start button opens the lesson');
  assert.deepEqual(tr.errors,[],'no page errors (tr)');await tr.ctx.close();
  const ar=await open(browser,url,'ar',[4,12]);
  for(const r of ar.out){assert.ok(r.unit&&r.emblem,'Arabic intro themed');assert.equal(r.kind,'درس','Arabic kind chip')}
  assert.deepEqual(ar.errors,[],'no page errors (ar)');await ar.ctx.close();
  console.log('  ok Arabic');
  console.log('PASS: stage intro has a look of its own in every unit');
 }finally{await browser.close();server.close()}
})().catch(e=>{console.error(e);process.exit(1)});

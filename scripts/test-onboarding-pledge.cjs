/* Onboarding depth: the "why" screen, the companion meeting scene and the hold-to-promise button. */
const {chromium}=require('playwright');const fs=require('fs'),http=require('http'),path=require('path'),assert=require('assert/strict');
const root=path.resolve(__dirname,'..');
const types={'.js':'text/javascript','.css':'text/css','.html':'text/html','.png':'image/png','.webp':'image/webp','.json':'application/json'};
const server=http.createServer((req,res)=>{const p=decodeURIComponent(req.url.split('?')[0]),file=path.join(root,p==='/'?'index.html':p);try{res.setHeader('Content-Type',types[path.extname(file)]||'application/octet-stream');res.end(fs.readFileSync(file))}catch(_){res.statusCode=404;res.end('')}});
(async()=>{await new Promise(r=>server.listen(0,'127.0.0.1',r));const url='http://127.0.0.1:'+server.address().port;
 let b;try{b=await chromium.launch({channel:'chrome',headless:true,args:['--no-sandbox']})}catch(_){b=await chromium.launch({args:['--no-sandbox']})}
 try{
  const ctx=await b.newContext({viewport:{width:390,height:844},hasTouch:true});
  await ctx.addInitScript(()=>{try{localStorage.setItem('deen_ob_test','1')}catch(_){}});
  const pg=await ctx.newPage();const errs=[];pg.on('pageerror',e=>errs.push(e.message));
  await pg.goto(url);await pg.waitForSelector('#deenLanguageGate');await pg.locator('[data-locale="tr"]').click();await pg.locator('.deen-language-continue').click();await pg.waitForSelector('#v998Onboarding');
  if(await pg.locator('#v998Onboarding[data-step="0"]').count())await pg.locator('#v998Onboarding .v998-primary').click();
  await pg.locator('#v998Name').fill('Ayşe');await pg.locator('#v998Onboarding .v998-primary').click();
  await pg.waitForSelector('#v998Onboarding[data-sub="why"]',{timeout:5000});
  assert.equal(await pg.locator('[data-reason]').count(),4,'four reasons');
  await pg.locator('#v998Onboarding .v998-primary').click();assert.ok(await pg.locator('#v998Onboarding[data-sub="why"]').count(),'cannot continue without a reason');
  await pg.locator('[data-reason="quran"]').click();await pg.waitForSelector('[onclick="DEEN_PREMIUM_ONBOARDING.age(\'adult\')"]',{timeout:5000});
  await pg.locator('[onclick="DEEN_PREMIUM_ONBOARDING.age(\'adult\')"]').click();await pg.locator('#v998Onboarding .v998-primary').click();
  await pg.locator('#v998Onboarding [data-animal="cat"]').click();await pg.locator('#v998Onboarding .v998-primary').click();
  await pg.waitForSelector('.v998-meet.on',{timeout:5000});
  await pg.waitForSelector('.v998-meet-go.show',{timeout:12000});
  const say=await pg.locator('.v998-meet-say').textContent();assert.match(say,/Ayşe/);assert.match(say,/Kedi/);assert.match(say,/Kur.an okumay/);
  await pg.locator('.v998-meet-go').click();await pg.waitForSelector('#v998Onboarding[data-step="4"]',{timeout:5000});
  await pg.locator('[onclick="DEEN_PREMIUM_ONBOARDING.minutes(10)"]').click();await pg.locator('#v998Onboarding .v998-primary').click();
  await pg.waitForSelector('.v998-hold',{timeout:5000});
  assert.match(await pg.locator('.v998-pledge-line').textContent(),/10 dakika/);
  const bx=await pg.locator('.v998-hold').boundingBox();await pg.mouse.move(bx.x+bx.width/2,bx.y+bx.height/2);
  await pg.mouse.down();await pg.waitForTimeout(300);await pg.mouse.up();await pg.waitForTimeout(1200);
  assert.equal(await pg.evaluate(()=>state.onboarded),false,'a quick tap does not promise');
  await pg.mouse.down();await pg.waitForTimeout(1700);await pg.mouse.up();
  await pg.waitForFunction(()=>state.onboarded===true,null,{timeout:10000});
  assert.equal(await pg.evaluate(()=>state.learningReason),'quran');
  assert.equal(errs.length,0,'page errors: '+errs.join(' | '));
  await ctx.close();
  console.log('PASS: onboarding why screen, companion meeting, hold-to-promise');
 }catch(e){console.error(e);process.exitCode=1}finally{await b.close();server.close()}
})();

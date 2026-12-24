/* "First, a quick look": facts before the first lesson of a stage, once per stage, in all five languages; the result screen
   offers a way home next to "next lesson". */
const {chromium}=require('playwright'),http=require('node:http'),fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..'),mime={'.html':'text/html','.js':'text/javascript','.mjs':'text/javascript','.json':'application/json','.css':'text/css','.webp':'image/webp','.png':'image/png','.woff2':'font/woff2','.txt':'text/plain'};
const server=http.createServer((q,r)=>{let p=path.join(root,decodeURIComponent(q.url.split('?')[0]));if(p.endsWith('/'))p+='index.html';fs.readFile(p,(e,b)=>{if(e){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':mime[path.extname(p)]||'application/octet-stream'});r.end(b)})});
(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));const url='http://127.0.0.1:'+server.address().port+'/index.html';
 const browser=await chromium.launch({args:['--no-sandbox']}),ctx=await browser.newContext({viewport:{width:320,height:640},serviceWorkers:'block'});
 await ctx.addInitScript(()=>{localStorage.setItem('deen_app_language_v1','tr');localStorage.setItem('deen_intro_test','1');localStorage.setItem('deen_v4_1_state',JSON.stringify({onboarded:true,energy:30,xp:0,profile:{name:'QA',companion:'cat'},settings:{language:'tr',onboardingLanguageConfirmed:true},completed:[]}))});
 const page=await ctx.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto(url);await page.waitForFunction(()=>window.DEEN_BOOT?.isReady?.()&&window.DEEN_INTRO_CARDS&&window.DEEN_SUBSCRIBE,null,{timeout:90000});await page.waitForTimeout(4000);
 const ids=await page.evaluate(()=>[DEEN_INTRO_CARDS.stages,DEEN_FIVE_STAGE.all().map(d=>d.id)]);assert.ok(ids[0].every(x=>ids[1].includes(x)),'every introduction belongs to a real stage');
 for(let u=1;u<=30;u++)assert.ok(ids[0].includes('U'+String(u).padStart(2,'0')+'-M01'),'unit '+u+' starts with facts');
 await page.evaluate(()=>startMacroStage('U01-M01'));await page.waitForSelector('.ds-intro');await page.waitForTimeout(700);
 const cards=await page.locator('.ds-intro li').count();assert.ok(cards>=3&&cards<=4);const told=await page.locator('.ds-intro li').first().textContent();
 const box=await page.locator('.ds-intro-go').boundingBox();assert.ok(box&&box.y+box.height<=640,'the button is reachable on a small phone');
 await page.locator('.ds-intro-go').click();await page.waitForSelector('.ds-intro',{state:'detached'});
 await page.evaluate(()=>{session.correct=session.questions.length;session.index=session.questions.length-1;showResult()});await page.waitForSelector('#dsResultHome',{timeout:5000});
 await page.waitForTimeout(1500);await page.locator('#dsResultHome').click();await page.waitForFunction(()=>!session,null,{timeout:5000});
 await page.evaluate(()=>document.querySelectorAll('dialog[open]').forEach(d=>d.close()));
 await page.evaluate(()=>startMacroStage('U01-M01'));await page.waitForTimeout(500);assert.ok(!(await page.locator('.ds-intro li p').allTextContents()).some(x=>told.endsWith(x)),'the stage facts are shown once; later lessons only tell what they ask anew');
 assert.deepEqual(errors,[]);await browser.close();server.close();console.log('PASS: introduction cards ('+ids[0].length+' stages) and the way home from the result');
})().catch(e=>{console.error(e);process.exit(1)});

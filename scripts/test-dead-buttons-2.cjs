/* Market, Quran arena, settings, account: controls that did nothing or answered wrongly. */
const {chromium}=require('playwright'),http=require('node:http'),fs=require('node:fs'),os=require('node:os'),path=require('node:path'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..'),mime={'.html':'text/html','.js':'text/javascript','.mjs':'text/javascript','.json':'application/json','.css':'text/css','.webp':'image/webp','.png':'image/png','.woff2':'font/woff2','.txt':'text/plain'};
const server=http.createServer((q,r)=>{let p=path.join(root,decodeURIComponent(q.url.split('?')[0]));if(p.endsWith('/'))p+='index.html';fs.readFile(p,(e,b)=>{if(e){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':mime[path.extname(p)]||'application/octet-stream'});r.end(b)})});
(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));const url='http://127.0.0.1:'+server.address().port+'/index.html';
 const browser=await chromium.launch({args:['--no-sandbox']}),ctx=await browser.newContext({viewport:{width:390,height:844},serviceWorkers:'block'});
 await ctx.addInitScript(()=>{localStorage.setItem('deen_app_language_v1','tr');if(!localStorage.getItem('deen_v4_1_state'))localStorage.setItem('deen_v4_1_state',JSON.stringify({onboarded:true,energy:30,xp:90,currency:500,profile:{name:'QA',companion:'cat'},settings:{language:'tr',onboardingLanguageConfirmed:true},completed:['U01-S01']}))});
 const page=await ctx.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('dialog',d=>d.accept());
 await page.goto(url);await page.waitForFunction(()=>window.DEEN_BOOT?.isReady?.()&&window.DEEN_MARKET&&window.DEEN_TESBIH&&window.DEEN_SUBSCRIBE,null,{timeout:90000});await page.waitForTimeout(4000);
 const ev=(f,a)=>page.evaluate(f,a),toastText=()=>ev(()=>document.getElementById('v5Toast').textContent),z=()=>ev(()=>{const t=document.getElementById('v5Toast');t.style.pointerEvents='auto';const r=t.getBoundingClientRect(),e=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);t.style.pointerEvents='';return e===t});
 // Animals in the Market
 await ev(()=>DEEN_MARKET.open('col'));await page.waitForTimeout(600);const cards=page.locator('#mkPanel-animals .mk-tall');
 const texts=[];for(let i=0;i<await cards.count();i++){await cards.nth(i).scrollIntoViewIfNeeded();await cards.nth(i).click();await page.waitForTimeout(350);const b=page.locator('.mk-sheet .mk-buy');const s=await b.innerText();texts.push(s);assert.ok(!/YAKINDA/i.test(s),'no "soon" on an animal: '+s);
  if(!/hayvan odası/.test(s.toLocaleLowerCase('tr'))){await b.click();await page.waitForTimeout(250);assert.match(await toastText(),/seviyede açılır/);assert.ok(await z(),'the message is above the sheet');await page.keyboard.press('Escape');await page.waitForTimeout(350);assert.equal(await page.locator('.mk-sheet').count(),0,'Escape closes the sheet')}
  else{await page.keyboard.press('Escape');await page.waitForTimeout(350)}}
 assert.ok(texts.length>=4);
 // Buying inside the tesbih screen shows in the Market
 await ev(()=>{DEEN_TESBIH.open();state.currency=123});await page.waitForTimeout(400);await page.locator('.tes-back').click();await page.waitForTimeout(400);assert.equal((await page.locator('.mk-bal b').innerText()).trim(),'123');
 // The app reads its own backup, and refuses an unrelated file
 const f=n=>path.join(os.tmpdir(),'ilnura-'+process.pid+'-'+n+'.json'),own=await ev(()=>JSON.stringify({app:'Ilnura',state:{...state,xp:4321}}));fs.writeFileSync(f('own'),own);fs.writeFileSync(f('bad'),'{"a":1}');
 const imp=async p=>{const b=fs.readFileSync(p,'utf8');await ev(async t=>{await importProgress(new File([t],'b.json'))},b);await page.waitForTimeout(300);return ev(()=>state.xp)};
 // The reward for the imported level may use the message line at that moment: every message is recorded.
 await ev(()=>{window.__msgs=[];const t=document.getElementById('v5Toast');new MutationObserver(()=>window.__msgs.push(t.textContent)).observe(t,{childList:true,characterData:true,subtree:true})});
 assert.equal(await imp(f('own')),4321,'own backup restored');assert.equal(await imp(f('bad')),4321,'an unrelated file changes nothing');assert.match(await ev(()=>window.__msgs.join('|')),/okunamadı/);
 // Empty name
 await ev(()=>{navigate('profileScreen');editProfile()});await page.fill('#v5Name','');await page.locator('#v5Sheet button',{hasText:'Kaydet'}).click();await page.waitForTimeout(200);assert.match(await toastText(),/bir ad yaz/);await ev(()=>{closeSheet();setGoal(3)});assert.equal(await ev(()=>state.minutes),15);
 // Quran challenge counts its answers
 const ok=await ev(()=>{DEEN_QURAN_CHALLENGE.start('easy');return DEEN_QURAN_CHALLENGE.state()});await page.waitForSelector('.deen-qarena-option',{timeout:15000}).catch(()=>{});await page.waitForTimeout(500);
 if(ok.active&&await page.locator('.deen-qarena-option').count()){assert.equal(await page.locator('.deen-qarena-pill').count(),0,'no filters during a challenge');await page.locator('.deen-qarena-option').first().click();await page.waitForTimeout(300);assert.equal(await ev(()=>DEEN_QURAN_CHALLENGE.state().answered),1,'a tapped answer counts')}else throw Error('challenge did not start '+JSON.stringify(ok));
 assert.deepEqual(errors,[]);await browser.close();server.close();console.log('PASS: Market animals, messages above sheets, own backup, empty name, Quran challenge');
})().catch(e=>{console.error(e);process.exit(1)});

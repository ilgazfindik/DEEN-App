/* Texts and pictures cannot be selected or copied by holding a finger on them; typing fields, the circle code and the
   contact address can.
   The app never zooms by accident: in the iPhone app and from the home screen a pinch does nothing; a browser tab keeps
   pinch zoom (accessibility). Text fields are at least 16px everywhere, because iPhone enlarges the page for smaller ones. */
const {chromium}=require('playwright'),http=require('node:http'),fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..');
const mime={'.html':'text/html','.js':'text/javascript','.json':'application/json','.webp':'image/webp','.png':'image/png','.css':'text/css','.svg':'image/svg+xml','.woff2':'font/woff2','.txt':'text/plain','.mp3':'audio/mpeg'};
const server=http.createServer((req,res)=>{let p=path.join(root,decodeURIComponent(req.url.split('?')[0]));if(p.endsWith('/'))p+='index.html';
 fs.readFile(p,(e,b)=>{if(e){res.writeHead(404);return res.end()}res.writeHead(200,{'content-type':mime[path.extname(p)]||'application/octet-stream'});res.end(b)})});
(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));const url='http://127.0.0.1:'+server.address().port+'/index.html';
 let browser;try{browser=await chromium.launch({channel:'chrome',headless:true,args:['--no-sandbox','--disable-dev-shm-usage']})}catch(_){browser=await chromium.launch({headless:true,args:['--no-sandbox']})}
 await Promise.all([true,false].map(async native=>{const ctx=await browser.newContext({viewport:{width:390,height:844},serviceWorkers:'block',isMobile:true,hasTouch:true}),n=native?'app':'browser tab';
  await ctx.addInitScript(nat=>{if(nat)window.Capacitor={isNativePlatform:()=>true,getPlatform:()=>'ios',Plugins:{}};localStorage.setItem('deen_app_language_v1','tr');localStorage.setItem('deen_v4_1_state',JSON.stringify({onboarded:true,energy:30,xp:90,profile:{name:'QA',companion:'cat'},settings:{language:'tr',onboardingLanguageConfirmed:true},completed:['U01-S01']}))},native);
  const page=await ctx.newPage();await page.goto(url);await page.waitForFunction(()=>window.DEEN_BOOT?.isReady?.()&&window.DEEN_IBADET&&document.getElementById('socRow'),null,{timeout:90000});await page.waitForTimeout(3000);
  const cdp=await ctx.newCDPSession(page),scale=()=>page.evaluate(()=>visualViewport.scale);
  assert.equal(await page.evaluate(()=>{const e=new Event('gesturestart',{cancelable:true,bubbles:true});document.body.dispatchEvent(e);return e.defaultPrevented}),native,n+': pinch event');
  for(const go of [()=>{},()=>DEEN_MARKET.open('deals'),()=>startMacroStage(DEEN_FIVE_STAGE.current().id,1)]){await page.evaluate(go);await page.waitForTimeout(1200);await cdp.send('Input.synthesizePinchGesture',{x:195,y:420,scaleFactor:2,relativeSpeed:1600});await page.waitForTimeout(250);
   if(native)assert.equal(await scale(),1,n+': stays at its size');else{assert.ok(await scale()>1.2,n+': pinch zoom works');break}}
  const small=await page.evaluate(async()=>{const box=document.createElement('div');box.innerHTML='<input type="text" style="font-size:12px"><select class="deen-app-language-setting"><option>a</option></select><textarea></textarea><input class="answer-input">';document.body.append(box);
   const out=[...document.querySelectorAll('input:not([type=checkbox]):not([type=radio]):not([type=range]),select,textarea')].filter(e=>parseFloat(getComputedStyle(e).fontSize)<16).map(e=>e.outerHTML.slice(0,80));box.remove();return out});assert.deepEqual(small,[],n+': fields are at least 16px');
  const sel=await page.evaluate(()=>{const box=document.createElement('div');box.innerHTML='<p class="deen-x">Yazı <b>kalın</b></p><p class="soc-hk-code">Kod <b>ABC123</b></p><input value="x"><textarea></textarea><a href="mailto:a@b.c">a@b.c</a>';document.body.append(box);const g=e=>getComputedStyle(e).userSelect||getComputedStyle(e).webkitUserSelect;
   const r={open:[...document.querySelectorAll('body *')].filter(e=>e.getClientRects().length&&!box.contains(e)&&!/^(INPUT|TEXTAREA)$/.test(e.tagName)&&!e.closest('svg')&&g(e)!=='none').map(e=>e.tagName+'.'+e.className).slice(0,5),p:g(box.querySelector('p')),b:g(box.querySelector('p b')),code:g(box.querySelector('.soc-hk-code b')),inp:g(box.querySelector('input')),ta:g(box.querySelector('textarea')),mail:g(box.querySelector('a'))};
   getSelection().removeAllRanges();getSelection().selectAllChildren(box.querySelector('p'));r.copied=getSelection().toString();const i=box.querySelector('input');i.focus();i.select();r.sel=i.selectionEnd-i.selectionStart;box.remove();return r});
  assert.deepEqual(sel,{open:[],p:'none',b:'none',code:'text',inp:'text',ta:'text',mail:'text',copied:'',sel:1},n+': selection '+JSON.stringify(sel));
  await ctx.close()}));
 await browser.close();server.close();console.log('PASS: no accidental zoom in the app; pinch zoom kept in a browser tab; fields 16px; no text selection');
})().catch(e=>{console.error(e);process.exit(1)});

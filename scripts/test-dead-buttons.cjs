/* Buttons that once did nothing or trapped the player: the energy sheet's Quran button, a failed lesson without energy, the
   home button after the daily plan, the locked final, silent League errors, a slow League over another sheet. */
const {chromium}=require('playwright'),http=require('node:http'),fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..'),mime={'.html':'text/html','.js':'text/javascript','.mjs':'text/javascript','.json':'application/json','.css':'text/css','.webp':'image/webp','.png':'image/png','.woff2':'font/woff2','.txt':'text/plain'};
const server=http.createServer((q,r)=>{let p=path.join(root,decodeURIComponent(q.url.split('?')[0]));if(p.endsWith('/'))p+='index.html';fs.readFile(p,(e,b)=>{if(e){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':mime[path.extname(p)]||'application/octet-stream'});r.end(b)})});
(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));const url='http://127.0.0.1:'+server.address().port+'/index.html';
 const browser=await chromium.launch({args:['--no-sandbox']}),ctx=await browser.newContext({viewport:{width:390,height:844},serviceWorkers:'block',hasTouch:true,isMobile:true});
 await ctx.addInitScript(()=>{localStorage.setItem('deen_app_language_v1','tr');localStorage.setItem('deen_league_v1','{"nick":"QA"}');if(!localStorage.getItem('deen_v4_1_state'))localStorage.setItem('deen_v4_1_state',JSON.stringify({onboarded:true,learningProfile:'adult',energy:30,xp:90,currency:30,profile:{name:'QA',companion:'cat'},settings:{language:'tr',onboardingLanguageConfirmed:true},completed:[]}));
  const d=new Date();localStorage.setItem('deen_free_lessons_v1',JSON.stringify({day:d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate(),n:3}));
  window.__net={fail:false,slow:0,out:false};
  const fake={auth:{getSession:async()=>{if(__net.slow)await new Promise(r=>setTimeout(r,__net.slow));return {data:{session:__net.out?null:{user:{id:'u1'}}}}},onAuthStateChange(){}},from:()=>({insert:async()=>({}),select:()=>({limit:async()=>({data:[]})})}),
   rpc:async f=>__net.fail?{data:null,error:{message:'boom'}}:{data:f==='league_board'?{week:'2026-W52',tier:0,rows:[{nickname:'QA',companion:'cat',xp:5,me:true,pid:'a'},{nickname:'Ali',companion:'owl',xp:3,pid:'b'}]}:f==='halka_board'?{halka:{code:'ABC123',name:'Aile',owner:true},week:'2026-W52',rows:[{nickname:'QA',companion:'cat',xp:5,me:true,pid:'a'}],total:5,goal:300}:{ok:true,nickname_ok:true},error:null}};
  Object.defineProperty(window,'DEEN_AUTH_GATE',{configurable:true,set(v){Object.defineProperty(window,'DEEN_AUTH_GATE',{value:Object.freeze({...v,configured:()=>true,sdk:async()=>fake}),configurable:true})},get(){return undefined}})});
 const page=await ctx.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto(url);await page.waitForFunction(()=>window.DEEN_BOOT?.isReady?.()&&window.DEEN_SOCIAL&&window.DEEN_SUBSCRIBE&&document.getElementById('socRow'),null,{timeout:90000});await page.waitForTimeout(4000);
 const ev=(f,a)=>page.evaluate(f,a),active=()=>ev(()=>document.querySelector('.screen.active')?.id||null);
 // Energy sheet > Quran section
 await ev(()=>{state.energy=0;state.lastEnergyAt=Date.now();showEnergy()});await page.locator('#energyModal [data-act="quran"]').tap();await page.waitForTimeout(500);
 assert.equal(await active(),'leagueScreen','the Quran tab opens');
 // A failed lesson without energy: there is a way home
 await ev(()=>{navigate('learnScreen');state.energy=30;startMacroStage('U01-M01');session.correct=0;session.index=session.questions.length-1;state.energy=0;state.lastEnergyAt=Date.now();showResult()});
 await page.waitForSelector('#dsResultHome',{timeout:5000});await page.waitForTimeout(1600);
 assert.match(await page.locator('#resultContinueBtn').innerText(),/TEKRARLA/i,'the main button still repeats the lesson');
 await ev(()=>showEnergy());await page.locator('#energyModal [data-act="quran"]').tap();await page.waitForTimeout(500);
 assert.deepEqual([await active(),await ev(()=>!!session)],['leagueScreen',false],'the Quran section also opens from a result');
 await ev(()=>{navigate('learnScreen');state.energy=30;startMacroStage('U01-M01');session.correct=0;session.index=session.questions.length-1;showResult()});
 await page.waitForSelector('#dsResultHome');await page.waitForTimeout(1600);await page.locator('#dsResultHome').tap();await page.waitForFunction(()=>!session,null,{timeout:5000});assert.equal(await active(),'learnScreen');
 await page.waitForTimeout(1500);assert.equal(await page.locator('#deenPremiumOffer[open]').count(),0,'no Premium offer after a lesson while nothing is sold');
 // Badge and streak screens that belong to the lesson are closed first
 const clear=async()=>{for(let i=0;i<6;i++){await ev(()=>{document.querySelectorAll('dialog[open]').forEach(d=>{d.close();if(!d.id)d.remove()});document.querySelectorAll('.ds-streak-moment,.lv-up').forEach(n=>n.remove())});await page.waitForTimeout(700)}};await clear();
 // Locked final explains itself
 const locked=page.locator('.section-final-card.locked').first();if(await locked.count()){await locked.scrollIntoViewIfNeeded();await locked.tap();await page.waitForTimeout(400);assert.match(await page.locator('#v5SheetTitle').innerText(),/kilitli/i);await ev(()=>closeSheet())}
 // The daily plan is done: the home button starts the next lesson, and the card keeps its compact form after a tab change
 await ev(()=>{const J=DEEN_DAILY_JOURNEY,o=J.status;window.__J={...J,status:(...a)=>({...o(...a),complete:true,reviewAvailable:false,due:0}),next:()=>null};try{Object.defineProperty(window,'DEEN_DAILY_JOURNEY',{value:__J,configurable:true,writable:true})}catch(_){window.DEEN_DAILY_JOURNEY=__J}state.energy=30;navigate('profileScreen')});
 await page.waitForTimeout(500);await ev(()=>navigate('learnScreen'));await page.waitForTimeout(900);
 assert.equal(await page.locator('#v5Return .v680-nba.v711-compact').count(),1,'the card is compact after a tab change');
 assert.ok(!/ÖĞRENME YOLUNA DÖN/.test(await page.locator('#v680HomeAction').innerText()),'the home button does not lead to the page it is on');
 await page.locator('#v680HomeAction').tap();await page.waitForFunction(()=>!!session,null,{timeout:5000});await ev(()=>finishLesson());
 // League: errors are said, an expired session leads to sign-in, a slow answer never replaces another sheet
 const said=()=>ev(()=>{const t=document.getElementById('v5Toast');if(!t.classList.contains('show'))return '';const r=t.getBoundingClientRect(),e=document.elementsFromPoint(r.x+r.width/2,r.y+r.height/2);t.style.pointerEvents='auto';const top=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);t.style.pointerEvents='';return top===t?t.textContent:'covered'});
 await ev(()=>DEEN_SOCIAL.openLeague('halka'));await page.waitForSelector('[data-soc="hkleave"]');await ev(()=>{__net.fail=true});await page.locator('[data-soc="hkleave"]').tap();await page.waitForTimeout(150);await page.locator('[data-soc="hkleave"]').tap();await page.waitForTimeout(500);
 assert.ok((await said()).length>8,'a failed leave says so: '+await said());
 await ev(()=>{__net.fail=false;__net.out=true});await page.locator('[data-soc="hkleave"]').tap();await page.waitForTimeout(150);await page.locator('[data-soc="hkleave"]').tap();await page.waitForSelector('[data-soc="signin"]',{timeout:4000});await ev(()=>{__net.out=false;DEEN_SOCIAL.close()});await page.waitForTimeout(400);
 await ev(()=>{__net.slow=1500;DEEN_SOCIAL.openLeague()});await page.waitForTimeout(200);await ev(()=>DEEN_SOCIAL.close());await page.waitForTimeout(300);await page.locator('#socRow [data-soc="season"]').tap();await page.waitForTimeout(3500);
 assert.equal(await page.locator('.soc-season').count(),1,'the Season stays');assert.equal(await page.locator('.soc-list').count(),0);
 assert.deepEqual(errors,[]);await browser.close();server.close();console.log('PASS: no dead ends — energy sheet, failed lesson, finished plan, locked final, League errors');
})().catch(e=>{console.error(e);process.exit(1)});

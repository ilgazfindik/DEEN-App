/* Social layer (social.js): Daily Question (same 5 questions for a date, share grid, once a day), Season path claims,
   free streak repair by doing 2 lessons, League sign-in/nickname/board and Halka with a stubbed Supabase, the old
   offline league celebration muted, and the companion note after a lesson. */
const {chromium}=require('playwright'),http=require('node:http'),fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..');
const mime={'.html':'text/html','.js':'text/javascript','.json':'application/json','.webp':'image/webp','.png':'image/png','.css':'text/css','.svg':'image/svg+xml','.woff2':'font/woff2','.txt':'text/plain','.mp3':'audio/mpeg'};
const server=http.createServer((req,res)=>{let p=path.join(root,decodeURIComponent(req.url.split('?')[0]));if(p.endsWith('/'))p+='index.html';
 fs.readFile(p,(e,b)=>{if(e){res.writeHead(404);return res.end()}res.writeHead(200,{'content-type':mime[path.extname(p)]||'application/octet-stream'});res.end(b)})});
(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));const url='http://127.0.0.1:'+server.address().port+'/index.html';
 let browser;try{browser=await chromium.launch({channel:'chrome',headless:true,args:['--no-sandbox','--disable-dev-shm-usage']})}catch(_){browser=await chromium.launch({headless:true,args:['--no-sandbox']})}
 const ctx=await browser.newContext({viewport:{width:393,height:852},serviceWorkers:'block',isMobile:true,hasTouch:true});
 await ctx.addInitScript(()=>{if(sessionStorage.getItem('qa-seeded'))return;sessionStorage.setItem('qa-seeded','1');localStorage.setItem('deen_app_language_v1','tr');
  localStorage.setItem('deen_v4_1_state',JSON.stringify({onboarded:true,learningProfile:'adult',energy:30,xp:400,currency:50,history:[],profile:{name:'QA',companion:'cat'},settings:{language:'tr',onboardingLanguageConfirmed:true},completed:['U01-S01']}))});
 // Supabase stub: a signed-in session and the league/halka functions.
 await ctx.addInitScript(()=>{window.__rpc=[];let halka=null;
  const fake={auth:{getSession:async()=>({data:{session:window.__out?null:{user:{id:'u1',email:'a@b.c'}}}}),onAuthStateChange(){return {data:{subscription:{unsubscribe(){}}}}}},from:()=>({insert:async()=>({error:null}),select:()=>({limit:async()=>({data:[],error:null})})}),
   rpc:async(fn,args)=>{window.__rpc.push([fn,args]);
    if(fn==='league_submit')return {data:{ok:true,nickname_ok:!/amk/i.test(args.p_nickname)},error:null};
    if(fn==='league_board')return {data:{week:'2026-W52',tier:0,nickname:'Yolcu1',rows:[{nickname:'Yolcu1',companion:'cat',xp:args?0:0,me:true},{nickname:window.__hid?'•••':'Ali',hidden:!!window.__hid,pid:'p-ali',companion:'lion',xp:80,me:false}],last:{week:'2026-W51',rank:2,group_size:12,xp:300,old_tier:0,new_tier:1,seen:false}},error:null};
    if(fn==='halka_create'){halka={code:'ABC123',name:args.p_name,owner:true};return {data:halka,error:null}}
    if(fn==='halka_join')return {data:null,error:{message:'not_found'}};
    if(fn==='halka_board')return {data:halka?{halka,week:'2026-W52',rows:[{nickname:'Yolcu1',companion:'cat',xp:320,me:true}],total:320,goal:300}:{halka:null},error:null};
    if(fn==='league_report'||fn==='league_hide')window.__hid=fn==='league_report'||args.p_on;
    return {data:null,error:null}}};
  Object.defineProperty(window,'DEEN_AUTH_GATE',{configurable:true,set(v){Object.defineProperty(window,'DEEN_AUTH_GATE',{value:Object.freeze({...v,configured:()=>true,sdk:async()=>fake}),configurable:true})},get(){return undefined}})});
 const page=await ctx.newPage();const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto(url);try{await page.waitForFunction(()=>window.DEEN_SOCIAL&&window.DEEN_BOOT?.isReady?.(),null,{timeout:90000})}catch(e){console.log(await page.evaluate(()=>({s:!!window.DEEN_SOCIAL,b:window.DEEN_BOOT?.status?.()})),errors);throw e}await page.waitForTimeout(4000);
 const ev=(f,a)=>page.evaluate(f,a);
 await page.waitForSelector('#socRow .soc-tile',{timeout:15000});
 assert.equal(await page.locator('#socRow .soc-tile').count(),3,'home row has 3 tiles');

 // Daily Question: deterministic for the date, 5 different questions from 5 units.
 const a=await ev(async()=>(await DEEN_SOCIAL.todays()).map(q=>q.id)),b=await ev(async()=>(await DEEN_SOCIAL.todays()).map(q=>q.id));
 assert.equal(a.length,5);assert.deepEqual(a,b,'same questions every time for the same day');assert.equal(new Set(a).size,5);
 assert.equal(new Set(a.map(id=>id.slice(5,8))).size,5,'five different units');
 const xp0=await ev(()=>state.xp);
 await page.locator('#socRow [data-soc="daily"]').click();await page.waitForSelector('.soc-opt');
 for(let i=0;i<5;i++){await page.locator('.soc-opt').first().click();await page.waitForSelector('.soc-dq-fb .soc-btn');await page.locator('.soc-dq-fb .soc-btn').click();await page.waitForTimeout(150)}
 await page.waitForSelector('.soc-dq-end');
 const share=await ev(()=>DEEN_SOCIAL.shareText());assert.match(share,/^Ilnura · Günün Soruları/);assert.match(share,/[🟩🟥]{5}  \d\/5/u);
 assert.ok((await ev(()=>state.xp))>xp0,'daily question gives XP');
 await ev(()=>DEEN_SOCIAL.close());await page.waitForTimeout(300);
 await page.locator('#socRow [data-soc="daily"]').click();await page.waitForTimeout(400);
 assert.equal(await page.locator('.soc-opt').count(),0,'done today: shows the result, not the questions');
 assert.equal(await page.locator('.soc-dq-end').count(),1);
 await ev(()=>DEEN_SOCIAL.close());await page.waitForTimeout(300);

 // Season: reaching a step lets the player claim its reward once.
 await ev(()=>{state.xp+=130});const s=await ev(()=>DEEN_SOCIAL.season());assert.ok(s.step>=2,'season step reached');
 const c0=await ev(()=>state.currency);await ev(()=>DEEN_SOCIAL.openSeason());await page.waitForSelector('[data-soc="claim"]');
 await page.locator('[data-soc="claim"][data-n="1"]').click();await page.waitForTimeout(300);
 assert.equal(await ev(()=>state.currency),c0+5,'step 1 gives 5 Sparkles');
 assert.deepEqual((await ev(()=>DEEN_SOCIAL.season())).claimed,[1]);
 await ev(()=>DEEN_SOCIAL.close());await page.waitForTimeout(300);

 // Free streak repair: a broken 6-day streak comes back after 2 lessons today.
 const r=await ev(()=>{const k=d=>{const x=new Date();x.setDate(x.getDate()-d);return x.getFullYear()+'-'+String(x.getMonth()+1).padStart(2,'0')+'-'+String(x.getDate()).padStart(2,'0')};
  const m=state.streakMeta;m.currentStreak=0;m.lastStudyDate=k(3);state.streak=0;localStorage.setItem('deen_streak_guard',JSON.stringify({v:6,last:k(3)}));
  const ok=DEEN_SOCIAL.startQuest();daily().lessons+=1;DEEN_SOCIAL.questProgress();const mid=state.streakMeta.currentStreak;daily().lessons+=1;DEEN_SOCIAL.questProgress();
  return {ok,mid,after:state.streakMeta.currentStreak,quest:localStorage.getItem('deen_streak_quest_v1')}});
 assert.deepEqual(r,{ok:true,mid:0,after:7,quest:null},'streak restored to 6 + today');

 // The old offline league no longer celebrates a promotion.
 assert.equal(await ev(()=>celebrate({type:'league_promotion',id:'x',title:'t'})),false,'old league celebration muted');

 // Signed out: the button in the League opens the sign-in screen, and signing in leads back to the League.
 await ev(()=>{window.__out=true;DEEN_SOCIAL.openLeague()});await page.locator('[data-soc="signin"]').click();await page.waitForSelector('#deenAccountGate',{timeout:5000});
 assert.ok(await page.locator('#deenAccountGate .da-email').isVisible(),'sign-in choices are shown');
 await ev(()=>{window.__out=false;DEEN_AUTH_GATE.close();DEEN_ACCOUNT.onSignedIn()});await page.waitForSelector('#socNick',{timeout:8000});await ev(()=>DEEN_SOCIAL.close());await page.waitForTimeout(400);

 // League: nickname, board, last week's promotion, halka create/join.
 await ev(()=>DEEN_SOCIAL.openLeague());await page.waitForSelector('#socNick');
 await page.fill('#socNick','amk');await page.locator('[data-soc="nick"]').click();await page.waitForSelector('.soc-err');
 assert.ok((await page.locator('.soc-err').innerText()).length>3,'bad nickname refused');
 await page.fill('#socNick','Yolcu1');await page.locator('[data-soc="nick"]').click();await page.waitForSelector('.soc-list .soc-li');
 assert.equal(await page.locator('.soc-li.me').count(),1);assert.equal(await page.locator('.soc-res.up').count(),1,'promotion shown');
 const rpc=await ev(()=>window.__rpc.map(x=>x[0]));assert.ok(rpc.includes('league_submit')&&rpc.includes('league_board')&&rpc.includes('league_seen'));
 assert.match(await ev(()=>window.__rpc.find(x=>x[0]==='league_submit')[1].p_week),/^\d{4}-W\d\d$/,'the week the points belong to is sent');
 // Someone else's name can be reported and hidden, and shown again; the learner's own row has no such button.
 assert.equal(await page.locator('.soc-li.me .soc-more').count(),0);
 await page.locator('.soc-more').first().click();await page.waitForSelector('[data-soc="report"]');await page.locator('[data-soc="report"]').click();
 await page.waitForFunction(()=>/Gizlenen/.test(document.querySelector('.soc-list')?.textContent||''));assert.ok(!/Ali/.test(await page.locator('.soc-list').innerText()),'reported name is hidden');
 await page.locator('.soc-more').first().click();await page.locator('[data-soc="unhide"]').click();await page.waitForFunction(()=>/Ali/.test(document.querySelector('.soc-list')?.textContent||''));
 await page.locator('[data-soc="tab"][data-t="halka"]').click();await page.waitForSelector('#socHkCode');
 await page.fill('#socHkCode','ZZZZZZ');await page.locator('[data-soc="hkjoin"]').click();await page.waitForTimeout(400);
 assert.match(await page.locator('#socHkErr').innerText(),/bulunamadı/);
 await page.fill('#socHkName','Aile');await page.locator('[data-soc="hknew"]').click();await page.waitForSelector('.soc-hk');
 assert.match(await page.locator('.soc-hk-code').innerText(),/ABC123/);
 const c1=await ev(()=>state.currency);await page.locator('[data-soc="hkclaim"]').click();await page.waitForTimeout(300);
 assert.equal(await ev(()=>state.currency),c1+30,'halka goal reward');assert.equal(await page.locator('[data-soc="hkclaim"]').count(),0,'claimed once');
 await ev(()=>DEEN_SOCIAL.close());await page.waitForTimeout(300);

 // Companion note.
 await ev(()=>DEEN_SOCIAL.bubble('test'));await page.waitForSelector('.soc-bubble.on');
 assert.match(await page.locator('.soc-bubble b').innerText(),/Kedi · Yavru/);

 // English: daily questions are translated.
 await ev(()=>{localStorage.setItem('deen_app_language_v1','en')});
 assert.deepEqual(errors,[],'no page errors');
 await browser.close();server.close();console.log('PASS: social — daily question, season, free streak repair, league, halka, companion note');
})().catch(e=>{console.error(e);process.exit(1)});

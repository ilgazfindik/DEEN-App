/* The sign-in screen right after the first set-up (placement.js offer, assets/i18n/auth.js {first:true}):
   guest -> the level question; child profile and offline -> no screen; e-mail sign-up -> the level question; a returning learner gets
   the account's progress without a question; the website's Google round trip goes on after the page is loaded again.
   Supabase is mocked. node scripts/test-first-account.cjs [part,...] [picture folder] */
const http=require('http'),fs=require('fs'),path=require('path'),assert=require('assert/strict');const {chromium}=require('playwright');
const root=path.resolve(__dirname,'..'),PIC=process.argv[3]||'';const types={'.js':'text/javascript','.html':'text/html','.css':'text/css','.json':'application/json','.txt':'text/plain','.webp':'image/webp','.png':'image/png','.woff2':'font/woff2','.svg':'image/svg+xml'};
const srv=http.createServer((q,r)=>{let p=decodeURIComponent(q.url.split('?')[0]);if(p.endsWith('/'))p+='index.html';const f=path.join(root,p);fs.readFile(f,(e,b)=>{if(e){r.writeHead(404);r.end();return}r.writeHead(200,{'content-type':types[path.extname(f)]||'application/octet-stream'});r.end(b)})});
const user={id:'u1',aud:'authenticated',role:'authenticated',email:'a@b.co',app_metadata:{},user_metadata:{},created_at:'2026-01-01T00:00:00Z'};
const session=()=>({access_token:'h.'+Buffer.from(JSON.stringify({sub:'u1',exp:Math.floor(Date.now()/1000)+3600})).toString('base64url')+'.s',refresh_token:'r1',expires_in:3600,expires_at:Math.floor(Date.now()/1000)+3600,token_type:'bearer',user});
let browser,base;const GATE='#deenAccountGate',ASK='.ib-place [data-pl="new"]';
async function start({lang='tr',profile='adult',row=null,offline=false,size=[393,852]}={}){
 const ctx=await browser.newContext({viewport:{width:size[0],height:size[1]},serviceWorkers:'block',isMobile:true,hasTouch:true}),p=await ctx.newPage();p.errs=[];p.calls=[];p.on('pageerror',e=>p.errs.push(e.message));
 await ctx.route('https://swlipzpxlyzemqxyhdho.supabase.co/**',async rt=>{const q=rt.request(),u=new URL(q.url()),h={'access-control-allow-origin':'*','access-control-allow-headers':'*','access-control-allow-methods':'*','content-type':'application/json'};
  if(q.method()==='OPTIONS')return rt.fulfill({status:204,headers:h});p.calls.push(q.method()+' '+u.pathname);const ok=o=>rt.fulfill({status:200,headers:h,body:JSON.stringify(o)});
  if(u.pathname==='/auth/v1/authorize')return rt.fulfill({status:302,headers:{location:u.searchParams.get('redirect_to')+'?code=abc'}});
  if(u.pathname==='/auth/v1/settings')return ok({external:{google:true,apple:true,email:true}});
  if(u.pathname==='/auth/v1/signup')return ok(user);if(['/auth/v1/verify','/auth/v1/token'].includes(u.pathname))return ok(session());if(u.pathname==='/auth/v1/user')return ok(user);
  if(u.pathname==='/rest/v1/progress'){if(q.method()==='GET')return ok(row?[row]:[]);return ok({revision:1,updated_at:new Date().toISOString()})}
  return ok(null)});
 await ctx.route('https://api.pwnedpasswords.com/**',rt=>rt.fulfill({status:200,headers:{'access-control-allow-origin':'*'},body:''}));
 await p.addInitScript(([l,f])=>{localStorage.setItem('deen_ob_test','1');if(localStorage.getItem('qa'))return;localStorage.setItem('qa','1');localStorage.setItem('deen_app_language_v1',l);localStorage.setItem('deen_v4_1_state',JSON.stringify({onboarded:false,onboardingAgeChosen:true,energy:30,xp:0,learningProfile:f,dailyGoal:2,profile:{name:'QA',companion:'lion'},settings:{language:l,onboardingLanguageConfirmed:true}}))},[lang,profile]);
 await p.goto(base);await p.waitForSelector('#v998Onboarding',{timeout:60000});await p.waitForFunction(()=>window.DEEN_PREMIUM_ONBOARDING,null,{timeout:60000});await p.waitForTimeout(1200);
 if(offline)await p.evaluate(()=>Object.defineProperty(navigator,'onLine',{get:()=>false}));
 await p.evaluate(()=>DEEN_PREMIUM_ONBOARDING.finish());
 p.pic=n=>PIC?p.screenshot({path:path.join(PIC,'first-'+n+'.png')}):null;p.shut=async()=>{assert.deepEqual(p.errs,[]);await ctx.close()};return p}
const T={
 async guest(){for(const [l,s] of [['tr',[393,852]],['tr',[375,667]],['en',[393,852]],['de',[375,667]],['fr',[375,667]],['ar',[393,852]],['tr',[820,1180]]]){const p=await start({lang:l,size:s});await p.waitForSelector(GATE+' [data-social="apple"]',{timeout:15000});await p.waitForTimeout(500);await p.pic(l+s[0]);
   assert.equal(await p.locator(ASK).count(),0,'the level question waits');assert.equal(await p.locator(GATE+' [data-social="google"]').count(),1);assert.equal(await p.locator(GATE+' .da-email').count(),1);assert.doesNotMatch(await p.locator(GATE).innerText(),/DEEN/);
   assert.ok(await p.evaluate(()=>document.querySelector('#deenAccountGate .da-guest').getBoundingClientRect().bottom<=innerHeight),l+s+': "continue as guest" is on screen');
   await p.locator(GATE+' .da-guest').tap();await p.waitForSelector(ASK,{timeout:6000});await p.locator(ASK).tap();await p.waitForTimeout(1500);assert.equal(await p.locator(GATE).count(),0);
   if(l==='tr'&&s[0]===393){await p.reload();await p.waitForFunction(()=>window.DEEN_BOOT?.isReady?.(),null,{timeout:90000});await p.waitForTimeout(3500);assert.equal(await p.locator(GATE+','+ASK).count(),0,'it is offered once')}await p.shut()}},
 async skip(){for(const o of [{profile:'child'},{offline:true}]){const p=await start(o);await p.waitForSelector(ASK,{timeout:15000});assert.equal(await p.locator(GATE).count(),0);await p.shut()}},
 async mail(){const p=await start();await p.locator(GATE+' .da-email').tap();await p.fill(GATE+' [name=email]','a@b.co');await p.fill(GATE+' [name=password]','Uzun-Sifre-91');await p.locator(GATE+' .da-submit').tap();await p.fill(GATE+' [name=code]','123456');await p.locator(GATE+' .da-submit').tap();
  await p.waitForSelector(ASK,{timeout:14000});assert.equal(await p.evaluate(()=>DEEN_ACCOUNT.signedIn()),true);assert.ok(p.calls.includes('POST /rest/v1/progress'),'the first copy is saved');await p.shut()},
 async back(){const st={onboarded:true,placementAsked:true,xp:900,currency:50,streak:4,learningProfile:'adult',profile:{name:'Eski',companion:'cat'},settings:{language:'tr',onboardingLanguageConfirmed:true},history:[{at:1,correct:5,total:5}],completed:['U01-S01']};
  const p=await start({row:{data:{deen_v4_1_state:JSON.stringify(st)},revision:7,updated_at:'2026-12-30T10:00:00Z',device_id:'other'}});await p.locator(GATE+' [data-social="google"]').tap();
  await p.waitForFunction(()=>{try{return state.xp===900&&DEEN_BOOT.isReady()}catch(_){return false}},null,{timeout:60000});await p.waitForTimeout(5000);
  assert.equal(await p.evaluate(()=>state.profile.name),'Eski');assert.equal(await p.locator(GATE+','+ASK).count(),0,'no level question for a returning learner');assert.equal(await p.evaluate(()=>!!document.getElementById('v5Sheet')?.open),false,'no "which copy" question');await p.shut()},
 async google(){const p=await start();await p.locator(GATE+' [data-social="google"]').tap();await p.waitForFunction(()=>{try{return DEEN_ACCOUNT.signedIn()}catch(_){return false}},null,{timeout:60000});await p.waitForSelector(ASK,{timeout:20000});assert.equal(await p.locator(GATE).count(),0);await p.shut()},
};
(async()=>{await new Promise(r=>srv.listen(0,r));base='http://localhost:'+srv.address().port+'/';browser=await chromium.launch();try{for(const k of (process.argv[2]||Object.keys(T).join()).split(',')){await T[k]();console.log('  ok '+k)}console.log('PASS: the sign-in screen after the first set-up')}finally{await browser.close();srv.close()}})().catch(e=>{console.error(e);process.exit(1)});

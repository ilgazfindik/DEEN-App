/* Admin test switch "Premium'dan hemen çık": in a TestFlight build with an active App Store subscription, the admin panel
   turns Premium off on this device at once (the free experience and paywall show) and back on to the App Store's answer;
   the Apple subscription is not touched. In an App Store build (no dev mode) the switch has no effect. */
const {chromium}=require('playwright'),http=require('node:http'),fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..'),SHOT=process.env.SHOT;
const mime={'.html':'text/html','.js':'text/javascript','.json':'application/json','.webp':'image/webp','.png':'image/png','.css':'text/css','.svg':'image/svg+xml','.woff2':'font/woff2','.txt':'text/plain','.mp3':'audio/mpeg','.avif':'image/avif'};
const server=http.createServer((req,res)=>{let p=path.join(root,decodeURIComponent(req.url.split('?')[0]));if(p.endsWith('/'))p+='index.html';
 fs.readFile(p,(e,b)=>{if(e){res.writeHead(404);return res.end()}res.writeHead(200,{'content-type':mime[path.extname(p)]||'application/octet-stream'});res.end(b)})});
const IPHONE='Mozilla/5.0 (iPhone; CPU iPhone OS 18_6 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148';
(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));const url='http://127.0.0.1:'+server.address().port+'/index.html';
 let browser;try{browser=await chromium.launch({channel:'chrome',headless:true,args:['--no-sandbox','--disable-dev-shm-usage']})}catch(_){browser=await chromium.launch({headless:true,args:['--no-sandbox']})}
 async function open(testflight){
  const ctx=await browser.newContext({viewport:{width:393,height:852},serviceWorkers:'block',userAgent:IPHONE});
  await ctx.addInitScript(tf=>{localStorage.setItem('deen_app_language_v1','tr');localStorage.setItem('deen_paywall_onboard_v1','1');
   if(!sessionStorage.getItem('s')){sessionStorage.setItem('s','1');localStorage.setItem('deen_v4_1_state',JSON.stringify({onboarded:true,energy:12,xp:420,profile:{name:'QA',companion:'cat'},settings:{language:'tr',onboardingLanguageConfirmed:true},completed:[],mistakes:[]}))}
   window.__ILNURA_TESTFLIGHT__=tf;window.__st={calls:[]};
   const ent={active:true,productId:'com.ilgazfindik.ilnura.premium.monthly',expires:Date.now()+30*864e5,inTrial:false,willRenew:true};
   const S={products:()=>({products:[]}),entitlement:()=>{__st.calls.push('entitlement');return ent},restore:()=>ent,manage:()=>{__st.calls.push('manage');return {shown:true}}};
   window.Capacitor={isNativePlatform:()=>true,getPlatform:()=>'ios',nativePromise:(pl,m,a)=>{if(pl==='DeenStore'&&S[m])return Promise.resolve(S[m](a));if(pl==='LocalNotifications'&&m==='checkPermissions')return Promise.resolve({display:'prompt'});return Promise.reject(new Error('n/a'))},addListener:()=>({remove:async()=>{}})};
  },testflight);
  const page=await ctx.newPage();const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto(url);await page.waitForSelector('.navbtn',{timeout:90000});await page.waitForTimeout(8000);
  return {ctx,page,errors};
 }
 const prem=p=>p.evaluate(()=>({premium:!!state.premium,active:DEEN_SUBSCRIBE.isActive(),crown:!!document.querySelector('.sub-crown.on')}));
 // TestFlight: dev mode on, the switch works.
 let {ctx,page,errors}=await open(true);
 assert.deepEqual(await prem(page),{premium:true,active:true,crown:true},'subscribed: Premium on');
 await page.evaluate(()=>{window.DEEN_ADMIN?.open?.()||document.getElementById('deenMobileAdminButton')?.click()});await page.waitForTimeout(800);
 const btn=await page.evaluate(()=>document.querySelector('[data-adm2="premoff"]')?.textContent||'');
 assert.ok(/PREMIUM/.test(btn),'admin panel has the Premium-off button: '+btn);
 await page.click('[data-adm2="premoff"]');await page.waitForTimeout(700);
 assert.deepEqual(await prem(page),{premium:false,active:false,crown:false},'switch: Premium off at once');
 await page.evaluate(()=>{document.querySelector('[data-adm2="premoff"]')});
 await page.reload();await page.waitForSelector('.navbtn',{timeout:90000});await page.waitForTimeout(8000);
 assert.deepEqual(await prem(page),{premium:false,active:false,crown:false},'stays off after a restart');
 await page.evaluate(()=>DEEN_SUBSCRIBE.setForcedOff(false));await page.waitForTimeout(800);
 assert.deepEqual(await prem(page),{premium:true,active:true,crown:true},'switch back: the App Store answer again');
 await page.evaluate(()=>DEEN_SUBSCRIBE.manage());await page.waitForTimeout(300);
 assert.ok(await page.evaluate(()=>__st.calls.includes('manage')),'Apple subscription settings open');
 assert.deepEqual(errors,[],'no page errors');await ctx.close();
 // App Store build: no dev mode, the switch does nothing.
 ({ctx,page,errors}=await open(false));
 await page.evaluate(()=>{localStorage.setItem('deen_admin_premium_off','1');DEEN_SUBSCRIBE.refresh()});await page.waitForTimeout(800);
 assert.deepEqual(await prem(page),{premium:true,active:true,crown:true},'App Store build: Premium follows Apple only');
 assert.equal(await page.evaluate(()=>!!document.getElementById('deenMobileAdminButton')),false,'App Store build: no admin button');
 await ctx.close();await browser.close();server.close();console.log('PASS: admin Premium-off test switch');
})().catch(e=>{console.error(e);process.exit(1)});

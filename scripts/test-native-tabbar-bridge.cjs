/* Native iOS tab bar bridge (assets/design/home.js ↔ ios/App/App/NativeTabBar.swift), with a stand-in for Capacitor's
   injected native bridge (no Capacitor.Plugins, only nativePromise/addListener, as in the real app): on iOS 26+ the web asks for the native bar with the five tabs, hides its own bar (kept as the router), opens
   the screen of a native selection (with the light haptic tap), mirrors web-side screen changes to the native bar, and
   hides the native bar while something covers the tab bar (a sheet, a lesson), never shows it during onboarding.
   Without the shell nothing changes. */
const {chromium}=require('playwright'),http=require('node:http'),fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..');
const mime={'.html':'text/html','.js':'text/javascript','.json':'application/json','.webp':'image/webp','.png':'image/png','.css':'text/css','.svg':'image/svg+xml','.woff2':'font/woff2','.txt':'text/plain','.mp3':'audio/mpeg'};
const server=http.createServer((req,res)=>{let p=path.join(root,decodeURIComponent(req.url.split('?')[0]));if(p.endsWith('/'))p+='index.html';
 fs.readFile(p,(e,b)=>{if(e){res.writeHead(404);return res.end()}res.writeHead(200,{'content-type':mime[path.extname(p)]||'application/octet-stream'});res.end(b)})});
const IPHONE='Mozilla/5.0 (iPhone; CPU iPhone OS 18_6 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148';
(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));const url='http://127.0.0.1:'+server.address().port+'/index.html';
 let browser;try{browser=await chromium.launch({channel:'chrome',headless:true,args:['--no-sandbox','--disable-dev-shm-usage']})}catch(_){browser=await chromium.launch({headless:true,args:['--no-sandbox']})}
 const ctx=await browser.newContext({viewport:{width:393,height:852},serviceWorkers:'block',userAgent:IPHONE});
 await ctx.addInitScript(()=>{localStorage.setItem('deen_app_language_v1','tr');localStorage.setItem('deen_v4_1_state',JSON.stringify({onboarded:true,learningProfile:'adult',energy:30,xp:420,profile:{name:'QA',companion:'cat'},settings:{language:'tr',onboardingLanguageConfirmed:true},completed:[],mistakes:[]}));
  window.__nt={calls:[],listeners:{}};window.__hap=[];const log=(n,a)=>{__nt.calls.push([n,a]);};
  // Like Capacitor's injected native bridge: no Capacitor.Plugins, only nativePromise / addListener by plugin name.
  const impl={Haptics:{impact:a=>{__hap.push('impact:'+(a&&a.style))},selectionStart:()=>{},selectionChanged:()=>{},selectionEnd:()=>{}},
   NativeTabBar:{isAvailable:()=>({available:true}),show:a=>{log('show',a);return {shown:true,height:83}},select:a=>{log('select',a)},setHidden:a=>{log('hidden',a.hidden)}}};
  window.Capacitor={isNativePlatform:()=>true,getPlatform:()=>'ios',
   nativePromise:(plugin,method,args)=>{const f=impl[plugin]&&impl[plugin][method];return f?Promise.resolve(f(args)):Promise.reject(new Error('not implemented '+plugin+'.'+method))},
   addListener:(plugin,event,cb)=>{if(plugin==='NativeTabBar')__nt.listeners[event]=cb;return {remove:async()=>{}}}};});
 const page=await ctx.newPage();await page.goto(url);await page.waitForSelector('.navbtn',{timeout:90000});
 await page.waitForFunction(()=>!document.getElementById('ilnura-veil'),null,{timeout:30000});await page.waitForTimeout(1500);
 const lastHidden=()=>page.evaluate(()=>{const h=__nt.calls.filter(c=>c[0]==='hidden');return h.length?h[h.length-1][1]:null});
 const s1=await page.evaluate(()=>{const show=__nt.calls.filter(c=>c[0]==='show');const a=show[show.length-1]&&show[show.length-1][1];
  return {cls:document.documentElement.classList.contains('native-tabbar'),shows:show.length,tabs:a&&a.tabs.map(t=>t.id+':'+t.title+':'+t.icon),selected:a&&a.selected,tint:a&&a.tint,webNavOpacity:getComputedStyle(document.querySelector('nav.bottomnav')).opacity,h:getComputedStyle(document.documentElement).getPropertyValue('--native-tabbar-h').trim()}});
 assert.equal(s1.cls,true,'native tab bar mode');assert.equal(s1.shows,1,'shown once');
 assert.deepEqual(s1.tabs,['learnScreen:Öğren:book','reviewScreen:Tekrar:arrow.clockwise.circle','leagueScreen:Kur’an:text.book.closed','marketScreen:Market:bag','profileScreen:Profil:person'],'five tabs with titles and SF Symbols');
 assert.equal(s1.selected,'learnScreen');assert.equal(s1.tint,'#f2cf84');assert.equal(s1.webNavOpacity,'0','web bar not drawn');assert.equal(s1.h,'83px','native bar height passed to CSS');
 assert.equal(await lastHidden(),false,'native bar visible on the home screen');
 // Native selection → web screen + haptic.
 await page.evaluate(()=>{__hap.length=0;__nt.listeners.tabSelected({id:'profileScreen'})});await page.waitForTimeout(800);
 const s2=await page.evaluate(()=>({screen:document.querySelector('.screen.active').id,hap:[...__hap]}));
 assert.equal(s2.screen,'profileScreen','native selection opens the screen');assert.deepEqual(s2.hap,['impact:LIGHT'],'light haptic tap');
 // Web-side change → native select.
 await page.evaluate(()=>{__nt.calls.length=0;navigate('reviewScreen')});await page.waitForTimeout(600);
 assert.ok(await page.evaluate(()=>__nt.calls.some(c=>c[0]==='select'&&c[1].id==='reviewScreen')),'web screen change selects the native tab');
 // A sheet covers the bar → hidden; closed → shown again.
 await page.evaluate(()=>settingsPanel());await page.waitForTimeout(900);assert.equal(await lastHidden(),true,'hidden under a sheet');
 await page.evaluate(()=>closeSheet());await page.waitForTimeout(900);assert.equal(await lastHidden(),false,'back after the sheet closes');
 // A lesson covers the bar → hidden.
 await page.evaluate(()=>{navigate('learnScreen');state.energy=30;startStage(STAGES[0].id)});await page.waitForTimeout(1500);
 assert.equal(await lastHidden(),true,'hidden during a lesson');
 console.log('  ok',JSON.stringify({s1,s2}));
 await ctx.close();
 // First launch: while onboarding covers the screen the native bar is never shown (it would sit invisibly over the
 // onboarding's bottom button and swallow taps).
 const ctx3=await browser.newContext({viewport:{width:393,height:852},serviceWorkers:'block',userAgent:IPHONE});
 await ctx3.addInitScript(()=>{localStorage.setItem('deen_app_language_v1','tr');
  window.__nt={calls:[]};const impl={Haptics:{impact:()=>{},selectionStart:()=>{},selectionChanged:()=>{},selectionEnd:()=>{}},NativeTabBar:{isAvailable:()=>({available:true}),show:a=>{__nt.calls.push(['show',a]);return {shown:true,height:83}},select:()=>{},setHidden:a=>{__nt.calls.push(['hidden',a.hidden])}}};
  window.Capacitor={isNativePlatform:()=>true,getPlatform:()=>'ios',nativePromise:(pl,m,a)=>{const f=impl[pl]&&impl[pl][m];return f?Promise.resolve(f(a)):Promise.reject(new Error('ni'))},addListener:()=>({remove:async()=>{}})};});
 const p3=await ctx3.newPage();await p3.goto(url);await p3.waitForSelector('#v998Onboarding',{timeout:90000});await p3.waitForTimeout(3500);
 await p3.evaluate(()=>{document.getElementById('v998Onboarding')?.remove();DEEN_PREMIUM_ONBOARDING.render(3)});await p3.waitForTimeout(1500);
 const ob=await p3.evaluate(()=>({onboarding:!!document.getElementById('v998Onboarding'),shows:__nt.calls.filter(c=>c[0]==='show').length}));
 assert.deepEqual(ob,{onboarding:true,shows:0},'no native bar during onboarding');console.log('  ok onboarding',JSON.stringify(ob));
 await ctx3.close();
 // iPhone Duo (no native bar) and any phone where the bar does not get its place: the app's own tabs stay to be seen and used.
 for(const mode of ['none','failed']){const c=await browser.newContext({viewport:{width:382,height:644},serviceWorkers:'block',userAgent:IPHONE});
  await c.addInitScript(mode=>{localStorage.setItem('deen_app_language_v1','tr');localStorage.setItem('deen_v4_1_state',JSON.stringify({onboarded:true,learningProfile:'adult',placementAsked:true,profile:{name:'QA',companion:'cat'},settings:{language:'tr',onboardingLanguageConfirmed:true},completed:[]}));
   const impl={isAvailable:()=>({available:mode!=='none'}),show:()=>({shown:false,height:0}),select:()=>{},setHidden:()=>{}};window.Capacitor={isNativePlatform:()=>true,getPlatform:()=>'ios',nativePromise:(pl,m,a)=>pl==='NativeTabBar'&&impl[m]?Promise.resolve(impl[m](a)):Promise.reject(new Error('ni')),addListener:()=>({remove:async()=>{}})}},mode);
  const p=await c.newPage();await p.goto(url);await p.waitForFunction(()=>window.DEEN_BOOT?.isReady?.(),null,{timeout:90000});await p.waitForTimeout(3000);await p.evaluate(()=>{try{closeSheet()}catch(_){}});await p.waitForTimeout(300);
  await p.click('nav.bottomnav [data-screen="profileScreen"]');await p.waitForTimeout(500);
  const own=await p.evaluate(()=>({cls:document.documentElement.classList.contains('native-tabbar'),op:getComputedStyle(document.querySelector('nav.bottomnav')).opacity,screen:document.querySelector('.screen.active').id}));assert.deepEqual(own,{cls:false,op:'1',screen:'profileScreen'},mode+': own tabs');console.log('  ok',mode,JSON.stringify(own));await c.close()}
 // Outside the iOS shell nothing changes.
 const ctx2=await browser.newContext({viewport:{width:393,height:852},serviceWorkers:'block',userAgent:IPHONE});
 await ctx2.addInitScript(()=>{localStorage.setItem('deen_app_language_v1','tr');localStorage.setItem('deen_v4_1_state',JSON.stringify({onboarded:true,learningProfile:'adult',profile:{name:'QA',companion:'cat'},settings:{language:'tr',onboardingLanguageConfirmed:true},completed:[]}))});
 const p2=await ctx2.newPage();await p2.goto(url);await p2.waitForSelector('.navbtn',{timeout:90000});await p2.waitForTimeout(2000);
 const web=await p2.evaluate(()=>({cls:document.documentElement.classList.contains('native-tabbar'),op:getComputedStyle(document.querySelector('nav.bottomnav')).opacity}));
 assert.deepEqual(web,{cls:false,op:'1'},'web build keeps its own bar');console.log('  ok web',JSON.stringify(web));
 await browser.close();server.close();console.log('PASS: native iOS tab bar bridge');
})().catch(e=>{console.error(e);process.exit(1)});

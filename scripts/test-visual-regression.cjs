/* Visual regression: 11 screens x 3 languages (tr, en, ar right-to-left) captured with a shifted clock (fixed start date), seeded randomness
   and no animations, compared pixel by pixel against qa/baseline/<lang>-<screen>.png.
     node scripts/test-visual-regression.cjs            compare (fails on a difference; writes qa/visual-diff/)
     node scripts/test-visual-regression.cjs --update   write the baseline
     --only tr-home,ar-settings   limit to some shots
     --baseline <dir>             use (or write) another baseline folder, e.g. one made from main in CI
     --viewport 375x667           another phone size (use with --baseline: qa/baseline is 393x852)
   A shot passes when at most 0.25 % of its pixels differ by more than a small colour tolerance (anti-aliasing). */
const shiftClock=require('./lib/shift-clock.cjs');
const {chromium}=require('playwright'),http=require('node:http'),fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..');
const argVal=n=>{const i=process.argv.indexOf(n);return i>0?process.argv[i+1]:null};
const BASE=argVal('--baseline')?path.resolve(argVal('--baseline')):path.join(root,'qa','baseline'),DIFF=path.join(root,'qa','visual-diff');
const UPDATE=process.argv.includes('--update');
const VIEW=(()=>{const v=(argVal('--viewport')||'393x852').split('x').map(Number);return{width:v[0],height:v[1]}})();
const onlyArg=(()=>{const i=process.argv.indexOf('--only');return i>0?process.argv[i+1].split(','):null})();
const mime={'.html':'text/html','.js':'text/javascript','.json':'application/json','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg','.css':'text/css','.svg':'image/svg+xml','.woff2':'font/woff2','.txt':'text/plain','.mp3':'audio/mpeg','.avif':'image/avif'};
const server=http.createServer((req,res)=>{let p=path.join(root,decodeURIComponent(req.url.split('?')[0]));if(p.endsWith('/'))p+='index.html';
 fs.readFile(p,(e,b)=>{if(e){res.writeHead(404);return res.end()}res.writeHead(200,{'content-type':mime[path.extname(p)]||'application/octet-stream'});res.end(b)})});
const IPHONE='Mozilla/5.0 (iPhone; CPU iPhone OS 18_6 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148';
const NOW=new Date('2026-06-15T09:00:00Z');
const MAX_RATIO=0.0025; // 0.25 %: text anti-aliasing can differ by ~0.1 % between runs under load; a real layout change moves far more

// The same start state for every shot: an onboarded learner, a few days in.
function seed([lang,onboarded,native]){
 if(sessionStorage.getItem('vr-seeded'))return;sessionStorage.setItem('vr-seeded','1');
 localStorage.clear();
 localStorage.setItem('deen_app_language_v1',lang);
 localStorage.setItem('deen_paywall_onboard_v1','1');localStorage.setItem('ilnura_haptic_default_v2','1');
 // The background follows the time of day (brand.js sky); these shots are all taken at night. test-sky.cjs covers the others.
 localStorage.setItem('deen_sky','night');
 if(onboarded)localStorage.setItem('deen_v4_1_state',JSON.stringify({onboarded:true,energy:24,xp:640,streak:4,
  streakMeta:{currentStreak:4,longestStreak:6,lastStudyDate:'2026-06-14'},history:[{at:1781168400000,xp:45,unit:'U01'}],
  profile:{name:'Ayşe',companion:'cat'},settings:{language:lang,onboardingLanguageConfirmed:true,reducedMotion:true},completed:[],mistakes:[]}));
 // seeded Math.random (mulberry32)
 let a=0x9e3779b9;Math.random=function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
 if(native){
  const P={products:[{id:'com.ilgazfindik.ilnura.premium.yearly',displayPrice:'$49.99',price:49.99,currency:'USD',period:'P1Y',trial:{period:'P1W'},eligibleForTrial:true},{id:'com.ilgazfindik.ilnura.premium.monthly',displayPrice:'$9.99',price:9.99,currency:'USD',period:'P1M',eligibleForTrial:false}]};
  const impl={DeenStore:{products:()=>P,entitlement:()=>({active:false}),restore:()=>({active:false}),manage:()=>({})},Haptics:{impact:()=>{},notification:()=>{},selectionStart:()=>{},selectionChanged:()=>{},selectionEnd:()=>{}},NativeTabBar:{isAvailable:()=>({available:false})},LocalNotifications:{checkPermissions:()=>({display:'prompt'})}};
  window.Capacitor={isNativePlatform:()=>true,getPlatform:()=>'ios',nativePromise:(p,m,x)=>{const f=impl[p]&&impl[p][m];return f?Promise.resolve(f(x)):Promise.reject(new Error('n/a'))},addListener:()=>({remove:async()=>{}})};
 }
}
const FREEZE=`*,*::before,*::after{animation:none!important;transition:none!important;caret-color:transparent!important}
#deenMobileAdminButton{display:none!important}`;

// Each screen: how to get there from a fresh start. `native` uses a stand-in for the iPhone shell (store prices).
const SCREENS=[
 {id:'onboarding',onboarded:false,go:async p=>{await p.waitForFunction(()=>window.DEEN_PREMIUM_ONBOARDING,null,{timeout:90000});await p.waitForTimeout(2500);await p.evaluate(()=>{document.getElementById('v998Onboarding')?.remove();DEEN_PREMIUM_ONBOARDING.render(3)})}},
 {id:'home',go:async p=>{await p.evaluate(()=>navigate('learnScreen'))}},
 {id:'question',go:async p=>startLesson(p)},
 {id:'correct',go:async p=>{await startLesson(p);await p.evaluate(()=>{completeQuestion(true,session.questions[session.index])})}},
 {id:'wrong',go:async p=>{await startLesson(p);await p.evaluate(()=>{completeQuestion(false,session.questions[session.index])})}},
 {id:'lesson-end',go:async p=>{await startLesson(p);await p.evaluate(async()=>{const w=ms=>new Promise(r=>setTimeout(r,ms));for(let i=0;i<40&&document.getElementById('quizView')?.style.display!=='none';i++){const q=session.questions[session.index];if(!q)break;try{completeQuestion(true,q)}catch(e){}await w(120);try{nextQuestion()}catch(e){}await w(150)}});await p.waitForSelector('#resultView.show',{timeout:20000});await p.waitForTimeout(2500);await p.evaluate(()=>document.querySelectorAll('.ds-unit-scene,dialog.v623-ceremony[open]').forEach(e=>e.remove()))}},
 {id:'quran',go:async p=>{await p.evaluate(()=>navigate('leagueScreen'))}},
 {id:'profile',go:async p=>{await p.evaluate(()=>navigate('profileScreen'))}},
 {id:'market',go:async p=>{await p.evaluate(()=>navigate('marketScreen'))}},
 {id:'premium',native:true,go:async p=>{await p.evaluate(()=>{document.querySelectorAll('dialog[open]').forEach(d=>{try{d.close()}catch(_){}});DEEN_SUBSCRIBE.open()})}},
 {id:'settings',go:async p=>{await p.evaluate(()=>settingsPanel())}},
];
async function startLesson(p){
 await p.evaluate(()=>{state.energy=24;startStage(STAGES[0].id)});
 for(let k=0;k<30;k++){await p.waitForTimeout(400);const s=await p.evaluate(()=>{const b=document.querySelector('.v910-overlay .v910-card-button');if(b){b.click();return 'intro'}return document.querySelector('#answerArea .option,#answerArea button')?'ready':'wait'});if(s==='ready')break}
}

// Pixel comparison in the browser (no extra npm packages): counts pixels whose colour differs by more than 24/255.
async function compare(page,aPng,bPng,diffPath){
 return page.evaluate(async([a,b,diff])=>{
  const load=src=>new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=no;i.src=src});
  const [ia,ib]=await Promise.all([load(a),load(b)]);
  if(ia.width!==ib.width||ia.height!==ib.height)return{size:true,ratio:1};
  const c=document.createElement('canvas');c.width=ia.width;c.height=ia.height;const x=c.getContext('2d');
  x.drawImage(ia,0,0);const da=x.getImageData(0,0,c.width,c.height).data;x.clearRect(0,0,c.width,c.height);x.drawImage(ib,0,0);const db=x.getImageData(0,0,c.width,c.height);
  let n=0;const d=db.data;for(let i=0;i<d.length;i+=4){const m=Math.max(Math.abs(da[i]-d[i]),Math.abs(da[i+1]-d[i+1]),Math.abs(da[i+2]-d[i+2]));if(m>24){n++;d[i]=255;d[i+1]=0;d[i+2]=255;d[i+3]=255}else{d[i+3]=60}}
  x.putImageData(db,0,0);return{ratio:n/(c.width*c.height),pixels:n,diff:diff?c.toDataURL('image/png'):null};
 },['data:image/png;base64,'+aPng.toString('base64'),'data:image/png;base64,'+bPng.toString('base64'),!!diffPath]);
}

(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));const url='http://127.0.0.1:'+server.address().port+'/index.html';
 let browser;try{browser=await chromium.launch({channel:'chrome',headless:true,args:['--no-sandbox','--disable-dev-shm-usage','--font-render-hinting=none']})}catch(_){browser=await chromium.launch({headless:true,args:['--no-sandbox','--font-render-hinting=none']})}
 fs.mkdirSync(BASE,{recursive:true});fs.mkdirSync(DIFF,{recursive:true});
 const cmpPage=await browser.newPage();
 const results=[];
 async function take(lang,sc){
  const ctx=await browser.newContext({viewport:VIEW,deviceScaleFactor:1,serviceWorkers:'block',reducedMotion:'reduce',locale:lang==='ar'?'ar':lang==='en'?'en-GB':'tr-TR',timezoneId:'Europe/Istanbul',userAgent:sc.native?IPHONE:undefined});
  await ctx.addInitScript(shiftClock,NOW.getTime());
  await ctx.addInitScript(seed,[lang,sc.onboarded!==false,!!sc.native]);
  const page=await ctx.newPage();const errors=[];page.on('pageerror',e=>errors.push(e.message));
  let shot=null,err=null;
  try{
   await page.goto(url);
   if(sc.onboarded!==false){await page.waitForSelector('.navbtn',{timeout:90000});await page.waitForFunction(()=>!document.getElementById('ilnura-veil'),null,{timeout:30000}).catch(()=>{});await page.waitForTimeout(3000);
    await page.evaluate(()=>{document.querySelectorAll('dialog[open]').forEach(d=>{try{d.close()}catch(_){}});document.querySelectorAll('.sub-sheet,.ds-ntf-ask,.mko').forEach(e=>e.remove())})}
   await sc.go(page);
   await page.addStyleTag({content:FREEZE});
   // Web fonts: wait until every face in use has loaded and the set stays the same, so text is never drawn with a
   // fallback face in one run and the web font in the next (seen once on the settings sheet under load).
   await page.waitForFunction(async()=>{if(!document.fonts)return true;await document.fonts.ready;
    const fams=new Set([...document.querySelectorAll('body *')].slice(0,4000).map(e=>getComputedStyle(e).fontFamily.split(',')[0].trim().replace(/["']/g,'')));
    await Promise.all([...fams].map(f=>document.fonts.load('16px "'+f+'"').catch(()=>{})));
    return document.fonts.status==='loaded'},null,{timeout:15000}).catch(()=>{});
   // Images: wait until every <img> and every CSS background image in use is loaded and decoded, so a slow runner
   // never shoots a picture half-painted (seen once on the Premium sheet in CI).
   await page.waitForFunction(async()=>{
    const inView=r=>r.width>0&&r.height>0&&r.bottom>0&&r.right>0&&r.top<innerHeight&&r.left<innerWidth;
    const urls=new Set();
    for(const e of [...document.querySelectorAll('body *')].slice(0,6000)){if(!inView(e.getBoundingClientRect()))continue;const bg=getComputedStyle(e).backgroundImage;
     if(bg&&bg!=='none')for(const m of bg.matchAll(/url\(["']?([^"')]+)["']?\)/g))urls.add(m[1])}
    const imgs=[...document.images].filter(i=>i.src&&inView(i.getBoundingClientRect()));
    await Promise.all([...imgs.map(i=>i.decode().catch(()=>{})),...[...urls].map(u=>{const i=new Image();i.src=u;return i.decode().catch(()=>{})})]);
    return imgs.every(i=>i.complete)},null,{timeout:15000}).catch(()=>{});
   await page.waitForTimeout(1500);
   // Settle: take shots until two in a row are the same (counters, late images), at most 6 tries.
   shot=await page.screenshot({animations:'disabled',caret:'hide'});
   for(let k=0;k<6;k++){await page.waitForTimeout(700);const next=await page.screenshot({animations:'disabled',caret:'hide'});if(next.equals(shot))break;shot=next}
  }catch(e){err=e.message.split('\n')[0]}
  await ctx.close();
  return {shot,err,errors};
 }
 for(const lang of ['tr','en','ar'])for(const sc of SCREENS){
  const name=lang+'-'+sc.id;if(onlyArg&&!onlyArg.includes(name))continue;
  let {shot,err,errors}=await take(lang,sc);
  const file=path.join(BASE,name+'.png');
  if(err){results.push({name,status:'error',detail:err});console.log('ERR ',name,err);continue}
  if(UPDATE||!fs.existsSync(file)){fs.writeFileSync(file,shot);results.push({name,status:UPDATE?'updated':'new'});console.log(UPDATE?'UPD ':'NEW ',name);continue}
  let r=await compare(cmpPage,fs.readFileSync(file),shot,true);
  let ok=!r.size&&r.ratio<=MAX_RATIO;
  // One fresh retake when a shot differs: text anti-aliasing noise under load lands on a random screen and does not
  // repeat, while a real change shows up again in the second shot. The second result is the one reported.
  if(!ok){const again=await take(lang,sc);if(!again.err){console.log('RETRY '+name+' '+(r.ratio*100).toFixed(3)+'%');shot=again.shot;errors=again.errors;r=await compare(cmpPage,fs.readFileSync(file),shot,true);ok=!r.size&&r.ratio<=MAX_RATIO}}
  if(!ok&&r.diff){fs.writeFileSync(path.join(DIFF,name+'-diff.png'),Buffer.from(r.diff.split(',')[1],'base64'));fs.writeFileSync(path.join(DIFF,name+'-actual.png'),shot)}
  results.push({name,status:ok?'same':'changed',ratio:r.ratio});
  console.log((ok?'ok  ':'DIFF')+' '+name+' '+(r.ratio*100).toFixed(3)+'%'+(errors.length?' (page errors: '+errors.length+')':''));
 }
 await browser.close();server.close();
 const bad=results.filter(r=>r.status==='changed'||r.status==='error');
 fs.writeFileSync(path.join(DIFF,'report.json'),JSON.stringify(results,null,1));
 console.log((bad.length?'FAIL':'PASS')+': visual regression · '+results.length+' shots, '+bad.length+' changed or failed'+(bad.length?' (see qa/visual-diff/)':''));
 process.exit(bad.length?1:0);
})().catch(e=>{console.error(e);process.exit(1)});

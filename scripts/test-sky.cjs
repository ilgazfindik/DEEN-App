/* Time-of-day sky (assets/design/brand.js + deen-ds.css --ds-sky): with the device clock at dawn, midday, sunset and
   night (Istanbul time), html[data-deen-sky] is fajr, day, maghrib and night, the screen background differs for each, and
   localStorage deen_sky pins one whatever the hour. Run: node scripts/test-sky.cjs */
const shiftClock=require('./lib/shift-clock.cjs');
const {chromium}=require('playwright'),http=require('node:http'),fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..');
const mime={'.html':'text/html','.js':'text/javascript','.json':'application/json','.css':'text/css','.txt':'text/plain','.svg':'image/svg+xml','.woff2':'font/woff2','.webp':'image/webp','.png':'image/png'};
const server=http.createServer((req,res)=>{let p=path.join(root,decodeURIComponent(req.url.split('?')[0]));if(p.endsWith('/'))p+='index.html';
 fs.readFile(p,(e,b)=>{if(e){res.writeHead(404);return res.end()}res.writeHead(200,{'content-type':mime[path.extname(p)]||'application/octet-stream'});res.end(b)})});
const CASES=[['05:30','fajr'],['12:00','day'],['18:30','maghrib'],['23:00','night'],['02:00','night']];

(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));const url='http://127.0.0.1:'+server.address().port+'/index.html';
 const browser=await chromium.launch();
 const look=async(time,pin)=>{
  const ctx=await browser.newContext({viewport:{width:393,height:852},serviceWorkers:'block',timezoneId:'Europe/Istanbul'});
  await ctx.addInitScript(shiftClock,new Date('2026-06-15T'+time+':00+03:00').getTime());
  await ctx.addInitScript(pin=>{localStorage.setItem('deen_app_language_v1','tr');localStorage.setItem('deen_paywall_onboard_v1','1');
   localStorage.setItem('deen_v4_1_state',JSON.stringify({onboarded:true,energy:24,xp:0,profile:{name:'A',companion:'cat'},settings:{language:'tr',onboardingLanguageConfirmed:true},completed:[],mistakes:[]}));
   if(pin)localStorage.setItem('deen_sky',pin)},pin||null);
  const page=await ctx.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto(url);await page.waitForSelector('.navbtn',{timeout:90000});await page.waitForTimeout(1500);
  const r=await page.evaluate(()=>({sky:document.documentElement.getAttribute('data-deen-sky'),bg:getComputedStyle(document.body).backgroundImage}));
  assert.deepEqual(errors,[],'no page errors');await ctx.close();return r;
 };
 try{
  const seen=new Map();
  for(const [time,want] of CASES){
   const r=await look(time);assert.equal(r.sky,want,time+' is '+want);
   assert.ok(/gradient/.test(r.bg),'the body has the sky background');
   if(seen.has(want))assert.equal(r.bg,seen.get(want),'the same sky looks the same');
   for(const [k,bg] of seen)if(k!==want)assert.notEqual(r.bg,bg,want+' differs from '+k);
   seen.set(want,r.bg);console.log('  ok',time,want);
  }
  const pinned=await look('12:00','maghrib');assert.equal(pinned.sky,'maghrib','deen_sky pins the sky');
  console.log('  ok pinned maghrib at noon');
  console.log('PASS: sky follows the time of day (fajr, day, maghrib, night) and can be pinned');
 }finally{await browser.close();server.close()}
})().catch(e=>{console.error(e);process.exit(1)});

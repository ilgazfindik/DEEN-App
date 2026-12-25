#!/usr/bin/env node
/* Opening "Arapça Öğren" and going back must never paint the legacy (undecorated) markup:
 * at every animation frame the Arabic landing must already carry .dsq-pathed and the
 * hub cards must already be decorated. */
'use strict';
const {chromium}=require('playwright'),http=require('node:http'),fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..');
const mime={'.html':'text/html','.js':'text/javascript','.json':'application/json','.css':'text/css','.txt':'text/plain','.svg':'image/svg+xml','.woff2':'font/woff2','.webp':'image/webp','.png':'image/png'};
const server=http.createServer((req,res)=>{let p=path.join(root,decodeURIComponent(req.url.split('?')[0]));if(p.endsWith('/'))p+='index.html';fs.readFile(p,(e,b)=>{if(e){res.writeHead(404);return res.end()}res.writeHead(200,{'content-type':mime[path.extname(p)]||'application/octet-stream'});res.end(b)})});
(async()=>{
 await new Promise(r=>server.listen(0,r));
 const b=await chromium.launch();
 try{
  const ctx=await b.newContext({viewport:{width:390,height:844},serviceWorkers:'block'});
  await ctx.addInitScript(()=>{if(sessionStorage.getItem('s'))return;sessionStorage.setItem('s','1');localStorage.clear();localStorage.setItem('deen_app_language_v1','tr');localStorage.setItem('deen_paywall_onboard_v1','1');localStorage.setItem('deen_v4_1_state',JSON.stringify({onboarded:true,learningProfile:'adult',energy:30,xp:0,profile:{name:'T',companion:'cat'},settings:{language:'tr',onboardingLanguageConfirmed:true},completed:[],mistakes:[]}))});
  const pg=await ctx.newPage();const errs=[];pg.on('pageerror',e=>errs.push(e.message));
  await pg.goto('http://127.0.0.1:'+server.address().port+'/index.html');
  await pg.waitForSelector('.navbtn',{timeout:90000});await pg.waitForTimeout(6000);
  await pg.evaluate(()=>[...document.querySelectorAll('.navbtn')].find(x=>/Kur/.test(x.textContent)).click());
  await pg.waitForTimeout(1500);
  const sample=()=>pg.evaluate(()=>{window.__bad=[];window.__frames=0;const t0=performance.now();
   const tick=()=>{window.__frames++;const body=document.getElementById('leagueScreenBody');
    const land=body.querySelector('.deen-path-arabic-landing');if(land&&!land.classList.contains('dsq-pathed'))window.__bad.push('landing@'+Math.round(performance.now()-t0));
    const home=body.querySelector('#deenQuranPathView .deen-path-home');if(home&&!home.querySelector('.dsq-go'))window.__bad.push('home@'+Math.round(performance.now()-t0));
    if(performance.now()-t0<1200)requestAnimationFrame(tick)};requestAnimationFrame(tick)});
  for(let i=0;i<3;i++){
   await sample();
   await pg.evaluate(()=>[...document.querySelectorAll('button,a')].find(x=>/Arapça Öğrenmeye Başla/.test(x.textContent)).click());
   await pg.waitForTimeout(1300);
   let r=await pg.evaluate(()=>({bad:window.__bad,frames:window.__frames}));
   assert.ok(r.frames>10,'sampler ran');assert.deepEqual(r.bad,[],'legacy Arabic landing painted: '+r.bad.join(','));
   await sample();
   await pg.evaluate(()=>document.querySelector('#leagueScreenBody .deen-path-arabic-landing .deen-path-back').click());
   await pg.waitForTimeout(1300);
   r=await pg.evaluate(()=>({bad:window.__bad}));
   assert.deepEqual(r.bad,[],'undecorated Quran hub painted: '+r.bad.join(','));
  }
  assert.deepEqual(errs,[]);
  console.log('PASS QURAN NO LEGACY FLASH: Arabic landing and hub decorated on every frame (3 round trips)');
 }finally{await b.close();server.close()}
})().catch(e=>{console.error(e);process.exit(1)});

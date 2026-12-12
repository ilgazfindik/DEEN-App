/* First-run companion guide: shows once for a player with no progress, highlights the home controls, only the
   highlighted button works on the "tap here" step, skip ends it for good, and players with progress never see it.
   node scripts/test-first-run-tour.cjs */
const {chromium}=require('playwright'),http=require('node:http'),fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..');
const mime={'.html':'text/html','.js':'text/javascript','.json':'application/json','.css':'text/css','.svg':'image/svg+xml','.woff2':'font/woff2','.webp':'image/webp','.png':'image/png','.avif':'image/avif','.mp3':'audio/mpeg','.txt':'text/plain','.jpg':'image/jpeg'};
const server=http.createServer((q,r)=>{let p=path.join(root,decodeURIComponent(q.url.split('?')[0]));if(p.endsWith('/'))p+='index.html';fs.readFile(p,(e,b)=>{if(e){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':mime[path.extname(p)]||'application/octet-stream'});r.end(b)})});
const fail=m=>{console.error('FAIL: first-run guide · '+m);process.exit(1)};
async function boot(b,url,{xp}){
 const ctx=await b.newContext({viewport:{width:390,height:844},serviceWorkers:'block',hasTouch:true,isMobile:true});
 await ctx.addInitScript(x=>{try{if(sessionStorage.getItem('seeded'))return;sessionStorage.setItem('seeded','1');localStorage.clear();localStorage.setItem('deen_tour_test','1');localStorage.setItem('deen_paywall_onboard_v1','1');localStorage.setItem('deen_app_language_v1','tr');localStorage.setItem('deen_v4_1_state',JSON.stringify({onboarded:true,energy:30,xp:x,profile:{name:'Ayşe',companion:'cat'},settings:{language:'tr',onboardingLanguageConfirmed:true},completed:[],mistakes:[]}))}catch(_){}},xp);
 const pg=await ctx.newPage();const errs=[];pg.on('pageerror',e=>errs.push(String(e)));
 await pg.goto(url+'/index.html');await pg.waitForSelector('.navbtn',{timeout:90000});
 return {ctx,pg,errs};
}
(async()=>{
 await new Promise(r=>server.listen(0,r));const url='http://127.0.0.1:'+server.address().port;
 const b=await chromium.launch();
 try{
  // New player: guide appears and walks to the lesson button.
  let {ctx,pg,errs}=await boot(b,url,{xp:0});
  await pg.waitForSelector('.dtour .dtour-card.in',{timeout:15000}).catch(()=>fail('guide did not appear for a new player'));
  const first=await pg.textContent('.dtour-text');if(!/Ayşe/.test(first)||!/Kedi/.test(first))fail('greeting misses name or companion: '+first);
  let guard=0;while(!(await pg.$eval('.dtour',r=>r.classList.contains('tap')))){if(++guard>8)fail('never reached the tap step');await pg.click('.dtour-next');await pg.waitForTimeout(450)}
  // A tap outside the highlighted button does nothing.
  await pg.mouse.click(20,800);await pg.waitForTimeout(400);
  if(!(await pg.$('.dtour')))fail('tap outside the highlight closed the guide');
  if(await pg.evaluate(()=>{const l=document.getElementById('lesson');return !!l&&l.getClientRects().length>0}))fail('tap outside the highlight started a lesson');
  const bb=await (await pg.$('#v680HomeAction')).boundingBox();await pg.mouse.click(bb.x+bb.width/2,bb.y+bb.height/2);
  await pg.waitForSelector('.dtour-tip.in',{timeout:8000}).catch(()=>fail('lesson tip did not appear'));
  if(await pg.$('.dtour'))fail('guide still open after the lesson started');
  if(await pg.evaluate(()=>localStorage.getItem('deen_tour_v1'))!=='1')fail('finished guide not remembered');
  if(!/cevap seç/.test(await pg.textContent('.dtour-tip p')))fail('coach does not ask for an answer');
  await pg.evaluate(()=>{const b=[...document.querySelectorAll('#lesson button')].find(b=>b.getClientRects().length&&/choice|option/.test(b.className));b&&b.click()});
  await pg.waitForFunction(()=>/kontrol et|Harika|Sorun değil/i.test(document.querySelector('.dtour-tip p')?.textContent||''),null,{timeout:4000}).catch(()=>fail('coach did not react to the answer'));
  // First lesson finished: welcome chest on the way home, then the starter tasks card.
  const before=await pg.evaluate(()=>Number(state.currency)||0);
  await pg.evaluate(()=>{const st=JSON.parse(localStorage.getItem('deen_starter_v1'));st.done.lesson=true;localStorage.setItem('deen_starter_v1',JSON.stringify(st));document.getElementById('lesson').style.display='none';navigate('learnScreen')});
  await pg.waitForSelector('.dchest.on',{timeout:8000}).catch(()=>fail('welcome chest did not appear'));
  await pg.click('.dch-open');await pg.waitForTimeout(500);await pg.click('.dch-open');await pg.waitForTimeout(2500);
  const after=await pg.evaluate(()=>[Number(state.currency)||0,state.streakMeta&&state.streakMeta.streakFreeze,!!document.querySelector('#dStarter')]);
  if(after[0]-before<20)fail('chest did not add Pırıltı: '+before+' -> '+after[0]);
  if(!(after[1]>=1))fail('chest did not add a streak freeze');
  if(!after[2])fail('starter tasks card missing');
  if(errs.length)fail('page errors: '+errs.join(' | '));
  await ctx.close();
  // Skip ends it.
  ({ctx,pg,errs}=await boot(b,url,{xp:0}));
  await pg.waitForSelector('.dtour .dtour-card.in',{timeout:15000}).catch(()=>fail('guide did not appear the second time'));
  await pg.click('.dtour-skip');await pg.waitForTimeout(500);
  if(await pg.$('.dtour'))fail('skip did not close the guide');
  if(await pg.evaluate(()=>localStorage.getItem('deen_tour_v1')+'|'+!!state.settings.tourV1)!=='1|true')fail('skip not remembered');
  await pg.reload();await pg.waitForTimeout(6000);
  if(await pg.$('.dtour'))fail('guide came back after skip');
  await ctx.close();
  // Player with progress: never.
  ({ctx,pg,errs}=await boot(b,url,{xp:120}));
  await pg.waitForTimeout(5000);
  if(await pg.$('.dtour'))fail('guide shown to a player with progress');
  await ctx.close();
  console.log('PASS: first-run guide (new player walk-through, tap-only highlight, first-lesson coach, welcome chest, starter tasks, skip, existing players)');
 }finally{await b.close();server.close()}
})().catch(e=>fail(e&&e.stack||String(e)));

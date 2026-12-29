/* The weak-ayah challenge asks from all 28 surahs: what the learner finds hard in the surahs added later counts too, in every
   language, every question has a right answer among at least two different ones
   and does not give it away above the question, no Turkish is left in the other languages, and the answers go back into the progress. */
const {chromium}=require('playwright'),http=require('node:http'),fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..'),mime={'.html':'text/html','.js':'text/javascript','.json':'application/json','.css':'text/css','.webp':'image/webp','.png':'image/png','.svg':'image/svg+xml','.woff2':'font/woff2','.txt':'text/plain','.mp3':'audio/mpeg'};
const server=http.createServer((q,r)=>{let p=path.join(root,decodeURIComponent(q.url.split('?')[0]));if(p.endsWith('/'))p+='index.html';fs.readFile(p,(e,b)=>{if(e){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':mime[path.extname(p)]||'application/octet-stream'});r.end(b)})});
const NEW=['qadr','takathur','humaza','duha','adiyat','qaria','shams','tariq','ala','alaq','balad','layl'];
(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));const browser=await chromium.launch({channel:'chrome',headless:true,args:['--no-sandbox','--disable-dev-shm-usage']}).catch(()=>chromium.launch({args:['--no-sandbox']}));
 const one=async lang=>{
  const ctx=await browser.newContext({viewport:{width:390,height:844},serviceWorkers:'block',hasTouch:true,isMobile:true});await ctx.route(u=>!String(u).startsWith('http://127.0.0.1'),r=>r.abort());
  await ctx.addInitScript(l=>{localStorage.setItem('deen_first_test','1');localStorage.setItem('deen_tour_v1','1');localStorage.setItem('deen_app_language_v1',l);localStorage.setItem('deen_v4_1_state',JSON.stringify({onboarded:true,placementAsked:true,energy:30,xp:0,learningProfile:'adult',profile:{name:'QA',companion:'cat'},settings:{language:l,onboardingLanguageConfirmed:true}}))},lang);
  const page=await ctx.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));await page.goto('http://127.0.0.1:'+server.address().port+'/index.html');
  await page.waitForFunction(()=>window.DEEN_BOOT?.isReady?.()&&window.DEEN_QURAN_PATH?.extra&&window.DEEN_QURAN_REWARDS&&window.DEEN_QURAN_CHALLENGE?.audit?.().installed,null,{timeout:90000});await page.waitForTimeout(2500);
  const ev=(f,a)=>page.evaluate(f,a),store=await ev(()=>DEEN_QURAN_PATH.store);
  const seed=ayah=>ev(([k,ayah])=>localStorage.setItem(k,JSON.stringify({schema:2,done:[],ayah,exam:{}})),[store,ayah]);
  assert.equal(await ev(()=>DEEN_QURAN_QUESTION_ARENA.weakRows().length),0,'nothing studied, nothing weak');
  // One missed ayah in each of the added surahs.
  const at=new Date().toISOString();await seed(Object.fromEntries(NEW.map(s=>[s+':2',{completedAt:at,correctRecalls:1,wrongRecalls:3}])));
  assert.deepEqual(await ev(()=>DEEN_QURAN_QUESTION_ARENA.weakRows().map(x=>x.id).sort()),[...NEW].sort());
  const play=(rounds)=>ev(async rounds=>{const w=t=>new Promise(r=>setTimeout(r,t)),bad=[],seen={},types={};let done=0;
   // The words written per language; the fixed sentences follow a moment later from the translation layer.
   const turkish=where=>{if(DEEN_APP_LOCALE.get()==='tr')return;const t=[...document.querySelectorAll('.deen-qarena-top small,.deen-qchallenge-banner,.deen-qarena-build,.deen-qchallenge-result,.deen-qmastery-list')].map(e=>e.innerText).join(' ');if(/[ğışİŞĞ]|soru|ayet|doğru|tekrar|seviye|seri\b/i.test(t))bad.push(where+' in Turkish: '+t.slice(0,300))};
   for(let k=0;k<rounds;k++)for(const l of['easy','medium','hard']){DEEN_QURAN_CHALLENGE.startWeak(l);
    for(let i=0;i<10;i++){await w(10);const q=DEEN_QURAN_QUESTION_ARENA.state().q,o=document.querySelectorAll('.deen-qarena-option');
     if(!q||o.length<2){bad.push(l+' '+(i+1)+' '+q?.type+': '+o.length+' answers');break}
     if(new Set(q.options.map(x=>x.text)).size!==q.options.length||q.options.filter(x=>x.value===q.answer).length!==1)bad.push('answers '+JSON.stringify(q.options));
     if(q.type==='audio'&&q.target.ext)bad.push('asked by ear without a recording: '+q.target.id);
     if(/undefined|null|NaN/.test(document.querySelector('.deen-qarena').innerText))bad.push('text '+document.querySelector('.deen-qarena').innerText.slice(0,200));
     const line=()=>document.querySelector('.deen-qarena-top small').textContent,name=DEEN_QURAN_QUESTION_ARENA.nameOf(q.target.id);
     if(['surah','ayah_number','audio'].includes(q.type)&&(line().includes(name)||line().includes(DEEN_QURAN_QUESTION_ARENA.say('ayah',q.target.ayah))))bad.push('the answer is above the question: '+q.type+' '+line());
     turkish('question');
     seen[q.target.id]=1;types[q.type]=1;DEEN_QURAN_QUESTION_ARENA.choose(q.answer);if(!line().includes(name))bad.push('the ayah is not named after the answer');turkish('answer');DEEN_QURAN_QUESTION_ARENA.next()}
    if(document.querySelector('.deen-qchallenge-result')){done++;turkish('result')}}
   DEEN_QURAN_CHALLENGE.openMastery();turkish('mastery');
   return{bad,done,seen:Object.keys(seen),types:Object.keys(types)}},rounds);
  const a=await play(3);assert.deepEqual(a.bad,[]);assert.equal(a.done,9,'every round ends with its result');assert.ok(a.seen.every(s=>NEW.includes(s))&&a.seen.length>=9,lang+' asks from the added surahs: '+a.seen);
  // An answer goes into the progress: a miss brings the ayah back tomorrow.
  const after=await ev(async k=>{const get=()=>JSON.parse(localStorage.getItem(k)).ayah;DEEN_QURAN_CHALLENGE.startWeak('easy');const q=DEEN_QURAN_QUESTION_ARENA.state().q,id=q.target.id+':'+q.target.ayah,b=get()[id];DEEN_QURAN_QUESTION_ARENA.choose('-');const c=get()[id];return{wrong:c.wrongRecalls-b.wrongRecalls,days:Math.round((Date.parse(c.nextReviewAt)-Date.now())/864e5),kept:c.completedAt===b.completedAt}},store);
  assert.deepEqual(after,{wrong:1,days:1,kept:true});
  // Very few weak ayahs, the last one of a surah among them: still real choices.
  await seed({'qadr:5':{completedAt:at,wrongRecalls:3},'layl:21':{completedAt:at,wrongRecalls:2}});
  const b=await play(3);assert.deepEqual(b.bad,[],lang+' two weak ayahs');assert.equal(b.done,9);
  // Old and new together.
  await ev(at=>DEEN_QURAN.updateAyah('fil',2,{completedAt:at,wrongRecalls:9}),at);
  assert.deepEqual(await ev(()=>[...new Set(DEEN_QURAN_QUESTION_ARENA.weakRows().map(x=>x.id))].sort()),['fil','layl','qadr']);
  await ev(()=>{DEEN_QURAN_CHALLENGE.startWeak('easy')});await page.waitForTimeout(900);
  assert.deepEqual(await ev(async()=>{const e=document.querySelector('.deen-qarena-ar');await document.fonts.load('25px "Amiri Quran"');return[getComputedStyle(e).fontFamily.startsWith('"Amiri Quran"'),document.fonts.check('25px "Amiri Quran"')]}),[true,true],'the Quran font');
  const shown=await ev(()=>document.querySelector('.deen-qarena').innerText);assert.doesNotMatch(shown,/16 |90 |١٦|٩٠/,'no old surah count');
  if(lang==='ar')assert.doesNotMatch(shown,/sorusu|üretmez|ayetlik/,'translated: '+shown);
  if(process.env.SHOTS)await page.screenshot({path:path.join(process.env.SHOTS,'weak-'+lang+'.png')});
  assert.equal(await ev(()=>{DEEN_QURAN_CHALLENGE.finish();DEEN_QURAN_CHALLENGE.openMastery();return document.querySelectorAll('.deen-qmastery-row').length}),28);
  assert.deepEqual(errors,[]);await ctx.close()};
 const langs=process.argv[2]?process.argv[2].split(','):['tr','en','ar','de','fr'];for(const l of langs)await one(l);
 await browser.close();server.close();console.log('PASS: weak ayahs from all 28 surahs, '+langs.join(' '))})().catch(e=>{console.error(e);process.exit(1)});

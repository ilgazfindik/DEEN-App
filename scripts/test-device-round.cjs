/* Findings of the four-device round (docs/deneme-raporu-2026-12-31.md) stay fixed. node scripts/test-device-round.cjs [part,…] [picture folder] */
const {chromium}=require('playwright'),http=require('node:http'),fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..'),PIC=process.argv[3]||'';
const mime={'.html':'text/html','.js':'text/javascript','.json':'application/json','.webp':'image/webp','.png':'image/png','.css':'text/css','.svg':'image/svg+xml','.woff2':'font/woff2','.txt':'text/plain'};
const server=http.createServer((req,res)=>{let p=path.join(root,decodeURIComponent(req.url.split('?')[0]));if(p.endsWith('/'))p+='index.html';fs.readFile(p,(e,b)=>{if(e){res.writeHead(404);return res.end()}res.writeHead(200,{'content-type':mime[path.extname(p)]||'application/octet-stream'});res.end(b)})});
let browser,url;
const open=async(lang='tr',state={},size=[393,852],fresh=false)=>{const ctx=await browser.newContext({viewport:{width:size[0],height:size[1]},serviceWorkers:'block',isMobile:true,hasTouch:true});
 await ctx.addInitScript(([l,s,fresh])=>{localStorage.setItem('deen_ob_test','1');if(fresh||localStorage.getItem('qa'))return;localStorage.setItem('qa','1');localStorage.setItem('deen_app_language_v1',l);localStorage.setItem('deen_v4_1_state',JSON.stringify({onboarded:true,placementAsked:true,energy:30,xp:640,currency:185,streak:3,dailyGoal:2,learningProfile:'adult',profile:{name:'QA',companion:'lion'},settings:{language:l},...s}))},[lang,state,fresh]);
 const page=await ctx.newPage();page.errors=[];page.on('pageerror',e=>page.errors.push(e.message));await page.goto(url);if(!fresh){await page.waitForFunction(()=>window.DEEN_BOOT?.isReady?.(),null,{timeout:90000});await page.waitForTimeout(2500)}page.shut=async()=>{assert.deepEqual(page.errors,[]);await ctx.close()};page.pic=n=>PIC?page.screenshot({path:path.join(PIC,n+'.png')}):null;return page};
const put=(page,find)=>page.evaluate(find=>{state.energy=30;const q=QUESTIONS.find(new Function('q','return '+find));startMacroStage('U01-M01',1);session.questions[0]=JSON.parse(JSON.stringify(q));session.index=0;renderQuestion();return q.id},find);
const T={
 async pin(){
  const p=await open('tr',{learningProfile:'child'}),type=async s=>{for(const c of String(s)){await p.locator('.ib-keys [data-key="'+c+'"]').tap();await p.waitForTimeout(30)}await p.waitForTimeout(450)},text=()=>p.evaluate(()=>document.querySelector('.ib-page')?.innerText||'');
  const sum=async wrong=>{const m=(await text()).match(/(\d+) × (\d+)/);await type(wrong?String(m[1]*m[2]).replace(/./g,'1'):m[1]*m[2])};
  await p.evaluate(()=>DEEN_AGE_PROFILE.choose?DEEN_AGE_PROFILE.choose('adult'):DEEN_PLACEMENT.adult(()=>{state.learningProfile='adult'}));await p.waitForTimeout(500);await p.pic('pin-1');
  for(let i=0;i<3;i++)await sum(true);
  assert.match(await text(),/Çok deneme oldu/);assert.equal(await p.locator('.ib-keys').count(),0,'no keys while waiting');assert.equal(await p.evaluate(()=>state.learningProfile),'child');await p.pic('pin-2');
  await p.evaluate(()=>{const o=JSON.parse(localStorage.getItem('deen_family_pin'));o.until=0;localStorage.setItem('deen_family_pin',JSON.stringify(o));DEEN_PLACEMENT.close();window.__left=0;DEEN_PLACEMENT.adult(()=>{window.__left++})});await p.waitForTimeout(300);
  await sum(false);assert.match(await text(),/PIN’i belirle/);await p.pic('pin-3');await type('4826');await type('4827');assert.match(await text(),/PIN’i belirle/);await type('4826');await type('4826');
  assert.equal(await p.evaluate(()=>window.__left),1,'the waiting action goes on once');
  await p.evaluate(()=>DEEN_PLACEMENT.parents());await p.waitForTimeout(300);assert.match(await text(),/PIN’ini yaz/);assert.doesNotMatch(await text(),/×/);await p.pic('pin-4');
  await type('1111');assert.equal(await p.locator('.ib-parents').count(),0);
  await p.locator('[data-pl="forgot"]').tap();await p.locator('[data-pl="clearpin"]').tap();await p.waitForTimeout(200);assert.match(await text(),/24 saat sonra silinecek/);await p.pic('pin-5');
  await type('4826');assert.equal(await p.locator('.ib-parents').count(),1,'the right PIN opens the parents page');assert.equal(await p.evaluate(()=>JSON.parse(localStorage.getItem('deen_family_pin')).clear),undefined,'and stops the clearing');await p.pic('pin-6');
  await p.evaluate(()=>{localStorage.setItem('deen_family_pin',JSON.stringify({pin:'4826',clear:Date.now()-1}));DEEN_PLACEMENT.close();DEEN_PLACEMENT.parents()});await p.waitForTimeout(200);assert.match(await text(),/×/,'a cleared PIN asks the grown-up question again');
  await p.shut()},
 async order(){
  const p=await open();const at=new Set();
  for(let i=0;i<14;i++){await put(p,"q.activity_type==='scenario'&&q.options_tr.indexOf(q.correct_answer)===0");await p.waitForTimeout(220);at.add(await p.evaluate(()=>[...document.querySelectorAll('.v857-decisions .option .option-label')].findIndex(e=>e.textContent.trim()===session.questions[0].correct_answer.trim())))}
  assert.ok(!at.has(-1)&&at.size>=3,'the right answer of a situation question moves: '+[...at]);
  for(let i=0;i<8;i++){await put(p,"q.activity_type==='build_sequence'&&JSON.stringify(q.items)===JSON.stringify(q.correct_order)");await p.waitForTimeout(220);assert.equal(await p.evaluate(()=>{const s=[...document.querySelectorAll('.v710-word-chip')].map(e=>e.textContent),c=session.questions[0].correct_order;return s.length===c.length&&!s.every((x,i)=>x===c[i])}),true,'the parts are not shown in the right order')}
  assert.match(await p.evaluate(()=>getComputedStyle(document.getElementById('questionText')).fontFamily),/^"?Nunito/);await p.pic('order');await p.shut()},
 async odd(){
  const p=await open();await put(p,"q.activity_type==='error_spotting'||q.activity_type==='odd_one_out'");await p.evaluate(()=>{const q=session.questions[0];q.activity_type='odd_one_out';renderQuestion()});await p.waitForTimeout(700);
  const right=await p.evaluate(()=>session.questions[0].correct_answer);const c=p.locator('.v858-odd-card'),n=await c.count();assert.ok(n>=3);
  for(let i=0;i<n;i++)if(await c.nth(i).evaluate((e,r)=>e.dataset.value!==r,right)){await c.nth(i).tap();break}
  await p.waitForTimeout(1200);const r=await p.evaluate(()=>({fb:document.getElementById('feedback').classList.contains('show'),bad:document.querySelectorAll('.v858-odd-card.wrong-pick').length,green:[...document.querySelectorAll('.v858-odd-card.target')].map(e=>e.dataset.value),text:document.getElementById('lesson').innerText}));
  assert.equal(r.fb,true,'a wrong pick is explained at once');assert.equal(r.bad,1);assert.deepEqual(r.green,[right]);assert.doesNotMatch(r.text,/BU İFADE DOĞRU|1 HEDEF/);await p.pic('odd');await p.shut()},
 async words(){
  const p=await open('tr',{learningProfile:'child'});
  const bad=await p.evaluate(()=>{const out=[];for(const q of QUESTIONS)for(const pr of ['child','teen']){const t=DEEN_AGE_PROFILE.presentExplanation(q.explanation_tr,pr,false);for(const m of t.matchAll(/[.!?] (\p{Ll}\S*)/gu)){const i=String(q.explanation_tr).indexOf('. '+m[1]);if(i<0)out.push(q.id+': '+t.slice(Math.max(0,m.index-30),m.index+30))}}return out});
  assert.deepEqual(bad.slice(0,5),[],'no sentence starts with a small letter');
  assert.equal(await p.evaluate(()=>DEEN_AGE_PROFILE.presentExplanation('Namaz önemli bir ibadettir; ibadet daha geniştir.','teen',false).includes('ibadettir. İbadet')),true);
  assert.equal(await p.evaluate(()=>/değil; İslam/.test(DEEN_AGE_PROFILE.presentExplanation('Müslümanlık bir millete değil; İslam’ı benimsemeye dayanır.','teen',false))),true);
  const seen=[];for(const s of ['learnScreen','profileScreen']){await p.evaluate(s=>navigate(s),s);await p.waitForTimeout(900);seen.push(await p.evaluate(()=>document.body.innerText))}
  await put(p,"q.activity_type==='multiple_choice'");await p.waitForTimeout(400);await p.evaluate(()=>completeQuestion(false,session.questions[0]));await p.waitForTimeout(300);seen.push(await p.evaluate(()=>document.querySelector('.v5-source')?.textContent||''));
  assert.match(seen[2],/bir hocaya danış/);assert.doesNotMatch(seen.join(' '),/uzman incelemesi/i);await p.shut()},
 async small(){
  for(const [l,s] of [['tr',[375,667]],['fr',[375,667]],['de',[375,667]],['fr',[466,678]]]){const p=await open(l,{},s);const r=await p.evaluate(()=>{const b=document.querySelector('.v680-main').getBoundingClientRect();return[b.top,b.height*.5,b.bottom].map(Math.round).concat(!!document.elementFromPoint(b.x+b.width/2,b.y+b.height/2)?.closest('.v680-main'),!!document.elementFromPoint(b.x+b.width/2,b.bottom-6)?.closest('.v680-main'))});await p.pic('small-'+l+s[0]);assert.deepEqual(r.slice(3),[true,true],l+' '+s+': the start button is free '+r);
   if(l!=='de'&&s[0]===375){await p.evaluate(()=>showReward({type:'achievement',id:'first',name:'x',detail:'y',amount:10},()=>{}));await p.waitForTimeout(1500);assert.ok(await p.evaluate(()=>document.querySelector('.bd-go').getBoundingClientRect().bottom<=innerHeight),l+': the badge button is on screen');await p.pic('badge-'+l)}await p.shut()}},
 async repeat(){
  for(const l of ['en','de','fr','ar']){const p=await open(l);await p.evaluate(()=>document.querySelector('.v680-main').click());await p.waitForSelector('#answerArea button');let t='';
   for(let i=0;i<5;i++){await p.evaluate(()=>completeQuestion(session.index>0,session.questions[session.index]));await p.waitForTimeout(200);await p.evaluate(()=>nextQuestion());await p.waitForTimeout(450)}
   const want={en:/REPEAT ROUND/,de:/WIEDERHOLUNG/,fr:/RÉVISION/,ar:/جولة مراجعة/}[l],seen=()=>p.evaluate(()=>{const o=[],w=document.createTreeWalker(document.querySelector('.question-frame'),4);while(w.nextNode()){const e=w.currentNode.parentElement;if(e.checkVisibility({visibilityProperty:true})&&e.getBoundingClientRect().width>2)o.push(w.currentNode.textContent)}return o.join(' ')});
   for(let i=0;i<20&&!want.test(t=await seen());i++)await p.waitForTimeout(250);assert.match(t,want,l+': repeat round');assert.doesNotMatch(t,/KALDI|× SERİ|pekiştir|Yanlış|kaçırdığın|soru\b/i,l);await p.pic('repeat-'+l);await p.shut()}},
 async streak(){
  for(const [l,z] of [['tr',[375,667]],['en',[393,852]],['ar',[393,852]],['tr',[820,1180]]]){const p=await open(l,{},z);
   for(const t of ['multiple_choice','scenario']){await put(p,"q.activity_type==='"+t+"'");await p.evaluate(()=>{session.combo=4;renderQuestion()});await p.waitForTimeout(2100);
    const r=await p.evaluate(()=>{const c=document.getElementById('gfCombo'),b=c.getBoundingClientRect(),g=document.getElementById('v9914MiniProgress').getBoundingClientRect(),hit=[],w=document.createTreeWalker(document.getElementById('lesson'),4);while(w.nextNode()){const n=w.currentNode;if(!n.textContent.trim()||c.contains(n)||!n.parentElement.checkVisibility({opacityProperty:true,visibilityProperty:true}))continue;const r=document.createRange();r.selectNodeContents(n);for(const q of r.getClientRects())if(q.width>2&&q.left<b.right&&q.right>b.left&&q.top<b.bottom-1&&q.bottom>b.top+1)hit.push(n.textContent.trim())}return{hidden:c.hidden,gap:Math.round(b.top-g.bottom),hit}});
    assert.equal(r.hidden,false);assert.deepEqual(r.hit,[],l+z+t+': the streak pill covers no text');assert.ok(r.gap>=0&&r.gap<=6,l+z+t+': the pill hangs under the progress bar '+r.gap)}await p.pic('streak-'+l+z[0]);await p.shut()}},
 async quran(){
  const p=await open();await p.evaluate(()=>document.fonts.load('30px "Amiri Quran"','يُسْرًۭا'));
  const r=await p.evaluate(()=>{const d=document.createElement('div');d.className='dac';d.innerHTML='<div class="dac-opts is-long is-quran"><button class="dac-opt" lang="ar">يُسْرًۭا</button></div><button class="dac-opt dac-tile is-quran">يُسْرًۭا</button>';document.body.append(d);const f=[...d.querySelectorAll('button')].map(b=>getComputedStyle(b).fontFamily);d.remove();return f});
  for(const f of r)assert.match(f,/^"?Amiri Quran/);await p.shut()},
 async age(){
  const p=await open('tr',{},[393,852],true);const go='#v998Onboarding .v998-primary';await p.waitForSelector('#deenLanguageGate',{timeout:60000});await p.locator('[data-locale="tr"]').click();await p.locator('.deen-language-continue').click();await p.waitForSelector('#v998Onboarding');
  if(await p.locator('#v998Onboarding[data-step="0"]').count())await p.locator(go).click();await p.locator('#v998Name').fill('Ayşe');await p.locator(go).click();await p.waitForSelector('#v998Onboarding[data-sub="why"]');await p.locator('[data-reason="quran"]').click();await p.waitForSelector('[onclick="DEEN_PREMIUM_ONBOARDING.age(\'adult\')"]');await p.waitForTimeout(600);const tap=async()=>{await p.locator(go).click();await p.waitForTimeout(900)};
  assert.match(await p.evaluate(()=>document.body.innerText),/Kaç yaşındasın/);await tap(/Devam/);assert.match(await p.evaluate(()=>document.body.innerText),/Kaç yaşındasın/,'the age cannot be passed over');await p.pic('age');await p.shut()}
};
(async()=>{await new Promise(r=>server.listen(0,'127.0.0.1',r));url='http://127.0.0.1:'+server.address().port+'/index.html';browser=await chromium.launch({headless:true,args:['--no-sandbox']});
 for(const k of (process.argv[2]||Object.keys(T).join()).split(',')){await T[k]();console.log('  ok',k)}
 await browser.close();server.close();console.log('PASS: the findings of the device round stay fixed')})().catch(e=>{console.error(e);process.exit(1)});

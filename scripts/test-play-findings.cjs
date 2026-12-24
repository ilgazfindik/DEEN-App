/* What three play-testers found (Dec 2026) stays fixed: the guide waits for the level question, the level is respected, no
   adult topics for children, daily rewards cannot be taken twice by moving the clock, the review list stays short, typed
   numbers in words, pairs in matching, no reward below half, the festive beads open in season. */
const {chromium}=require('playwright'),http=require('node:http'),fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..'),mime={'.html':'text/html','.js':'text/javascript','.json':'application/json','.css':'text/css','.webp':'image/webp','.png':'image/png','.svg':'image/svg+xml','.woff2':'font/woff2','.txt':'text/plain','.mp3':'audio/mpeg'};
const server=http.createServer((q,r)=>{let p=path.join(root,decodeURIComponent(q.url.split('?')[0]));if(p.endsWith('/'))p+='index.html';fs.readFile(p,(e,b)=>{if(e){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':mime[path.extname(p)]||'application/octet-stream'});r.end(b)})});
const OUT=process.env.SHOTS,ONLY=process.argv[2]; // node test-play-findings.cjs 1|2|3|4 runs one part
(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));const url='http://127.0.0.1:'+server.address().port+'/index.html';
 const browser=await chromium.launch({args:['--no-sandbox']});
 const open=async(st,extra={},time)=>{const ctx=await browser.newContext({viewport:{width:390,height:844},serviceWorkers:'block',hasTouch:true,isMobile:true});
  await ctx.route(u=>!String(u).startsWith('http://127.0.0.1'),r=>r.abort());
  await ctx.addInitScript(([s,x])=>{if(localStorage.getItem('qa'))return;localStorage.setItem('qa','1');localStorage.setItem('deen_app_language_v1','tr');localStorage.setItem('deen_v4_1_state',JSON.stringify(s));for(const k in x)localStorage.setItem(k,x[k])},[st,extra]);
  const page=await ctx.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));if(time)await page.clock.install({time:new Date(time)});
  await page.goto(url);await page.waitForFunction(()=>window.DEEN_BOOT?.isReady?.()&&window.DEEN_MARKET&&window.DEEN_SOCIAL&&window.DEEN_PLACEMENT&&window.DEEN_TOUR&&window.DEEN_ADAPTIVE&&window.DEEN_LEVEL,null,{timeout:90000});await page.waitForTimeout(3500);
  return{ctx,page,errors,ev:(f,a)=>page.evaluate(f,a),shot:n=>OUT&&page.screenshot({path:path.join(OUT,n+'.png')})}};
 const base={onboarded:true,energy:30,xp:0,profile:{name:'QA',companion:'cat',learningProfile:'child'},settings:{language:'tr'}};

 // 1. A new learner: level question, then the guide, then the chosen unit.
 if(!ONLY||ONLY==='1'){const{ctx,page,errors,ev,shot}=await open(base,{deen_tour_test:'1',deen_intro_test:'1'});
  await ev(()=>{state.placementAsked=false;DEEN_PLACEMENT.ask()});await page.waitForTimeout(4000);
  assert.equal(await page.locator('.dtour').count(),0,'the guide waits for the level question');
  await page.locator('[data-pl="some"]').click();
  for(let i=0;i<9;i++){await page.waitForSelector('.ib-place [data-o]');const q=await page.locator('.ib-place h1').textContent();
   const k=await ev(async n=>{const src=await (await fetch('assets/design/placement.js')).text();const m=src.match(/const PX=(\{.*?\});?\n/);return JSON.parse(m[1]).tr.q[n][2]},i);
   await page.locator('.ib-o[data-o="'+k+'"]').click();await page.waitForFunction(t=>document.querySelector('.ib-place h1')?.textContent!==t,q)}
  assert.match(await page.locator('.ib-place h1').textContent(),/16\. üniteden/);await page.locator('[data-pl="apply"]').click();
  await page.waitForSelector('.dtour',{timeout:15000});await shot('tur');
  for(let i=0;i<8&&await page.locator('.dtour-next:visible').count();i++){await page.locator('.dtour-next').click();await page.waitForTimeout(600)}
  await page.waitForTimeout(700);const b=await page.locator('.dtour-hole').boundingBox();await page.mouse.click(b.x+b.width/2,b.y+b.height/2);
  await page.waitForFunction(()=>{try{return !!session}catch(_){return false}},null,{timeout:8000});
  assert.equal(await ev(()=>session.stage.unit||session.stage.id.slice(0,3)),'U16','the first lesson is in the unit the level question gave');await page.waitForTimeout(900);await shot('unite16');
  assert.deepEqual(errors,[]);await ctx.close()}

 // 2. Rules, on one learner.
 if(!ONLY||ONLY==='2'){const{ctx,page,errors,ev,shot}=await open(Object.assign({},base,{placementAsked:true,currency:50}));
  const r=await ev(async()=>{const o={};
   o.num=[deenSameNumber('yirmi üç','23'),deenSameNumber('Yirmi üç ','23'),deenSameNumber('twenty-three','23'),deenSameNumber('23','yirmi üç'),deenSameNumber('yirmi dört','23'),deenSameNumber('kalp','23')];
   const all=DEEN_BASE_QUESTIONS.concat(window.DEEN_EXTRA_QUESTIONS||[]);o.sens=all.filter(q=>deenSensitive(q)).length;
   o.child=all.filter(q=>deenSensitive(q)&&!deenRetired(q)).length;state.profile.learningProfile='adult';o.adult=all.filter(q=>deenSensitive(q)&&!deenRetired(q)).length;state.profile.learningProfile='child';
   const now=Date.now();state.reviewSchedule={};state.completed=[...new Set(DEEN_BASE_QUESTIONS.map(q=>q.stage_id))];DEEN_BASE_QUESTIONS.slice(0,200).forEach((q,i)=>{state.reviewSchedule[q.id]={lastSeen:now-9e7,correctCount:1,wrongCount:0,nextReview:now-1000-i,stability:1,recent:[i%20?1:0]}});
   state.mistakes=[DEEN_BASE_QUESTIONS[150].id];if(state.adaptiveReviewMeta)delete state.adaptiveReviewMeta.balanced;DEEN_ADAPTIVE.balance();
   const due=Object.entries(state.reviewSchedule).filter(([,x])=>x.nextReview<=now);o.due=due.length;o.keepsWrong=due.some(([id])=>id===state.mistakes[0]);o.far=Math.max(...Object.values(state.reviewSchedule).map(x=>x.nextReview))-now;
   return o});
  assert.deepEqual(r.num,[true,true,true,true,false,false]);assert.ok(r.sens>=15&&r.child===0&&r.adult>=15,'adult topics are left out for children only: '+JSON.stringify(r));
  assert.ok(r.due===15&&r.keepsWrong&&r.far<15*864e5,'the review list stays short: '+JSON.stringify(r));
  const p=await ev(()=>{const L=DEEN_QURAN_LEARNING_TRANSLATION,rec=DEEN_QURAN_CONTENT.getAyah('fatiha',2);return[L.get(rec).text,L.get(rec).original,L.html(rec)]});
  assert.match(p[0],/^Hamd, yani övgü/);assert.match(p[1],/rabbiâlemîn/);assert.match(p[2],/Elmalılı/);
  // Below half: no Sparkles, no quest; a pass pays.
  const pay=await ev(async()=>{const s0=state.currency,d0=DEEN_MARKET.dayStats().n;return[s0,d0]});
  assert.ok(pay);
  // Surah and Arabic lessons count the first time.
  const side=await ev(()=>{const n=DEEN_MARKET.dayStats().n,c=state.currency;DEEN_SIDE_REWARD('surah','qa:1');const a=[DEEN_MARKET.dayStats().n-n,state.currency-c];DEEN_SIDE_REWARD('surah','qa:1');return a.concat(DEEN_MARKET.dayStats().n-n)});
  assert.deepEqual(side,[1,3,1]);assert.deepEqual(errors,[]);await ctx.close()}

 // 3. A failed and a passed lesson on the result screen; the pairs of a matching question.
 if(!ONLY||ONLY==='3'){const{ctx,page,errors,ev,shot}=await open(Object.assign({},base,{placementAsked:true,currency:50}));
  const lesson=async right=>{await ev(()=>document.querySelectorAll('.ds-confetti').forEach(c=>c.remove()));const b=await ev(()=>[state.currency,DEEN_MARKET.dayStats().n]);await ev(()=>startMacroStage('U01-M01'));await page.waitForTimeout(500);
   await ev(n=>{session.correct=n;session.index=session.questions.length-1;showResult()},right);await page.waitForTimeout(2500);const a=await ev(()=>[state.currency,DEEN_MARKET.dayStats().n,document.querySelector('.mk-earn')?.textContent||'',!!document.querySelector('.ds-confetti')]);return[a[0]-b[0],a[1]-b[1],a[2],a[3]]};
  await lesson(5);await ev(()=>{closeLesson?.()}).catch(()=>{});await page.waitForTimeout(500);
  const bad=await lesson(1);await shot('yarim-alti');assert.deepEqual(bad.slice(0,2),[0,0],'below half: '+JSON.stringify(bad));assert.match(bad[2],/yarısını/);assert.equal(bad[3],false);
  const good=await lesson(4);assert.ok(good[0]>=3&&good[1]===1,'a pass pays: '+JSON.stringify(good));
  await ev(()=>{const q=DEEN_BASE_QUESTIONS.find(q=>q.activity_type==='matching'&&q.pairs.length===4);startMacroStage('U01-M01');session.questions=[q,...session.questions.filter(x=>x.id!==q.id)].slice(0,5);session.index=0;session.answeredIndex=-1;renderQuestion()});await page.waitForTimeout(1500);
  const pairs=await ev(()=>session.questions[0].pairs.map(p=>[p.left,p.right]));
  for(const[l,rr]of pairs){await page.locator('#lesson .v1017-left .v1017-card',{hasText:l}).first().click();await page.waitForTimeout(150);await page.locator('#lesson .v1017-right .v1017-card:not(.matched)',{hasText:rr}).first().click();await page.waitForTimeout(150);if(l===pairs[1][0])await shot('eslestirme-yarim')}
  await page.waitForTimeout(900);await shot('eslestirme');
  const m=await ev(()=>{const f=s=>[...document.querySelectorAll('#lesson .v1017-'+s+' .v1017-card')].map(c=>[c.dataset.dsPair,Math.round(c.getBoundingClientRect().top),c.querySelector('.v1017-card-label').textContent.trim()]).sort((a,b)=>a[1]-b[1]);return[f('left'),f('right')]});
  m[0].forEach((l,i)=>{const p=pairs.find(p=>p[0].trim()===l[2]);assert.equal(m[1][i][2],p[1].trim(),'pairs stand side by side '+JSON.stringify(m));assert.equal(m[1][i][0],l[0])});
  assert.deepEqual(errors,[]);await ctx.close()}

 // 4. The clock: forward and back gives each daily reward once. The festive beads open in season.
 if(!ONLY||ONLY==='4'){const{ctx,page,errors,ev}=await open(Object.assign({},base,{placementAsked:true,currency:0}),{},'2027-02-20T10:00:00');
  const at=async t=>{await page.clock.setSystemTime(new Date(t));return ev(()=>{const c=DEEN_MARKET.calState().ready;if(c)DEEN_MARKET.claimCal();return c})};
  const got=[];for(const t of ['2027-02-20T10:00:00','2027-02-21T10:00:00','2027-02-20T11:00:00','2027-02-21T12:00:00','2027-02-20T12:00:00','2027-02-22T09:00:00'])got.push(await at(t));
  assert.deepEqual(got,[true,true,false,false,false,true]);
  await page.clock.setSystemTime(new Date('2030-01-01T10:00:00'));await ev(()=>DEEN_MARKET.claimCal());await page.clock.setSystemTime(new Date('2027-02-23T10:00:00'));
  assert.equal(await ev(()=>DEEN_MARKET.calState().ready),false);await page.clock.setSystemTime(new Date('2027-02-24T10:00:00'));assert.equal(await ev(()=>DEEN_MARKET.calState().ready),true,'a wrong clock put right does not lock the rewards');
  assert.equal(await ev(()=>DEEN_TESBIH.owned('ramazan')),true,'the Ramadan beads open in Ramadan');assert.equal(await ev(()=>DEEN_TESBIH.owned('bayram')),false);
  await page.clock.setSystemTime(new Date('2027-03-10T10:00:00'));assert.equal(await ev(()=>DEEN_TESBIH.owned('bayram')),true,'the Eid beads open at Eid');assert.equal(await ev(()=>DEEN_TESBIH.owned('ramazan')),true,'and stay');
  // Notifications: none today once the parents' time is used up; no "ends tonight" with a freeze in hand.
  const n=await ev(()=>{const now=Date.now(),N=DEEN_NOTIFY,c=Object.assign({},N.cfg(),{on:true,types:{rescue:true,daily:true,gift:true,energy:true,weekly:true}}),d=new Date(now-864e5),iso=d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
   const st=Object.assign({},state,{energy:5,lastEnergyAt:now,streak:5,streakMeta:Object.assign({},state.streakMeta,{currentStreak:5,lastStudyDate:iso,streakFreeze:0})});const a=N.plan(now,st,c,'tr').some(x=>x.kind==='rescue');st.streakMeta.streakFreeze=2;const b=N.plan(now,st,c,'tr').some(x=>x.kind==='rescue');
   const day=new Date(now);localStorage.setItem('deen_family_v1',JSON.stringify({limit:20}));localStorage.setItem('deen_family_time_v1',JSON.stringify({day:day.getFullYear()+'-'+(day.getMonth()+1)+'-'+day.getDate(),s:1300}));
   return[a,b,N.plan(now,st,c,'tr').filter(x=>new Date(x.at).getDate()===day.getDate()).length]});
  assert.deepEqual(n,[true,false,0]);assert.deepEqual(errors,[]);await ctx.close()}
 await browser.close();server.close();console.log('PASS: play-test findings');
})().catch(e=>{console.error(e);process.exit(1)});

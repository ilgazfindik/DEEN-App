/* Goals that last beyond the first ten days: the külliye built with Sparkles, the weekly goals, the longer season, and a daily
   gift that never brings something the learner has. */
const {chromium}=require('playwright'),http=require('node:http'),fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..'),mime={'.html':'text/html','.js':'text/javascript','.json':'application/json','.css':'text/css','.webp':'image/webp','.png':'image/png','.svg':'image/svg+xml','.woff2':'font/woff2','.txt':'text/plain','.mp3':'audio/mpeg'};
const server=http.createServer((q,r)=>{let p=path.join(root,decodeURIComponent(q.url.split('?')[0]));if(p.endsWith('/'))p+='index.html';fs.readFile(p,(e,b)=>{if(e){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':mime[path.extname(p)]||'application/octet-stream'});r.end(b)})});
const OUT=process.env.SHOTS,ONLY=process.argv[2]; // node test-long-goals.cjs 1|2 runs one part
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

 // 1. The külliye: pays first, in order, never without the Sparkles; readable on a small phone, in every language.
 if(!ONLY||ONLY==='1'){const{ctx,page,errors,ev,shot}=await open(Object.assign({},base,{placementAsked:true,currency:130}));
  assert.equal(await ev(()=>DEEN_KULLIYE.pieces.length),16);assert.deepEqual(await ev(()=>{const p=DEEN_KULLIYE.pieces.map(x=>x[1]);return p.every((x,i)=>!i||x>p[i-1])}),true);
  await ev(()=>navigate('marketScreen'));await page.locator('[data-kulliye]').click();await page.waitForSelector('.kl.in');
  await page.locator('[data-kl="build"]').click();await page.waitForTimeout(1200);assert.deepEqual(await ev(()=>[state.currency,DEEN_KULLIYE.built()]),[70,1]);assert.match(await page.locator('.kl-info').textContent(),/Avlu yapıldı/);
  assert.equal(await page.locator('[data-kl="build"]').count(),0,'80 is more than 70');assert.match(await page.locator('.kl-next').textContent(),/10 Pırıltı/);assert.equal(await ev(()=>DEEN_KULLIYE.build()),false);assert.equal(await ev(()=>state.currency),70);
  await page.reload();await page.waitForFunction(()=>window.DEEN_BOOT?.isReady?.()&&window.DEEN_KULLIYE,null,{timeout:90000});await page.waitForTimeout(2500);assert.deepEqual(await ev(()=>[state.currency,DEEN_KULLIYE.built()]),[70,1],'kept after a reload');
  for(const l of ['tr','en','de','fr','ar'])for(const [w,h] of [[320,568],[390,844]]){await page.setViewportSize({width:w,height:h});
   await ev(l=>{localStorage.setItem('deen_app_language_v1',l);DEEN_KULLIYE.close();document.querySelectorAll('.kl').forEach(x=>x.remove());state.marketMeta.kulliye.n=7;state.currency=20;DEEN_KULLIYE.open()},l);await page.waitForTimeout(450);const r=await ev(()=>{const k=document.querySelector('.kl:last-of-type'),q=s=>k.querySelector(s).getBoundingClientRect(),go=q('.kl-go'),sc=q('.kl-scene'),row=q('.kl-row');return{fits:go.right<=innerWidth+1&&go.left>=-1&&row.bottom<=innerHeight+1,scene:Math.round(sc.height),tx:k.textContent,b:[go.right,row.bottom]}});
   assert.ok(r.fits&&r.scene>=190,l+' '+w+' '+JSON.stringify([r.b,r.scene]));if(l!=='tr')assert.doesNotMatch(r.tx,/[ğışİŞ]/,l);if(w===320)await shot('kl-'+l)}
  await ev(()=>{localStorage.setItem('deen_app_language_v1','tr');DEEN_KULLIYE.close();state.marketMeta.kulliye.n=15;state.currency=600;DEEN_KULLIYE.open()});await page.locator('.kl:last-of-type [data-kl="build"]').click();await page.waitForTimeout(1200);
  assert.match(await page.locator('.kl:last-of-type .kl-next').textContent(),/tamamlandı/);assert.equal(await ev(()=>DEEN_KULLIYE.build()),false,'nothing after the last piece');
  assert.deepEqual(errors,[]);await ctx.close()}

 // 2. Weekly goals, the season's steps and the gift.
 if(!ONLY||ONLY==='2'){const{ctx,page,errors,ev,shot}=await open(Object.assign({},base,{placementAsked:true,currency:0}),{},'2027-01-04T10:00:00');
  const set=async t=>{await page.clock.setSystemTime(new Date(t));return ev(()=>DEEN_MARKET.weekly().map(x=>x.id).join())};
  const sets=[];for(const d of ['04','11','18','25'])sets.push(await set('2027-01-'+d+'T10:00:00'));assert.equal(new Set(sets).size,4,'another set each week '+sets);
  await set('2027-02-01T10:00:00');
  const r=await ev(()=>{const W=()=>DEEN_MARKET.weekly(),o={};o.early=DEEN_MARKET.claimWeek(W()[0].id);const now=Date.now();state.marketMeta.paidAt=now-1000;state.history=[];
   for(let i=0;i<14;i++)state.history.push({at:now+i,total:5,correct:5,perfect:true,stage:'U01-S01',unit:'U01'});for(let i=0;i<6;i++)state.history.push({at:now+20+i,total:5,correct:4,review:true,stage:'SMART'});DEEN_MARKET.payLessons();
   for(let i=0;i<3;i++)DEEN_MARKET.sideLesson(true);const w=state.marketMeta.wk;o.wk=[w.n,w.rv,w.sd,w.pf,w.days.length];w.days=['a','b','c','d','e'];
   o.all0=DEEN_MARKET.claimWeek('all');const c=state.currency;o.claims=W().map(x=>!!DEEN_MARKET.claimWeek(x.id));o.gain=state.currency-c;o.twice=DEEN_MARKET.claimWeek(W()[0].id);const n=DEEN_MARKET.slots().length;o.all=!!DEEN_MARKET.claimWeek('all');o.slots=DEEN_MARKET.slots().length-n;o.all2=DEEN_MARKET.claimWeek('all');return o});
  assert.deepEqual(r.wk,[14,6,3,14,1]);assert.equal(r.early,null);assert.equal(r.all0,null);assert.deepEqual(r.claims,[true,true,true]);assert.ok(r.gain>=60&&r.gain<=70);assert.equal(r.twice,null);assert.equal(r.all,true);assert.equal(r.slots,1);assert.equal(r.all2,null);
  await ev(()=>{DEEN_MARKET.open('quests')});await page.waitForTimeout(1200);await page.evaluate(()=>document.querySelector('.mk-week').scrollIntoView({block:'center'}));await shot('hafta');
  const y=await ev(()=>{const q=document.querySelector('.mk-scroll');q.scrollTo({top:200,behavior:'instant'});DEEN_MARKET.render();return document.querySelector('.mk-scroll').scrollTop});assert.equal(y,200,'the page keeps its place after a reward');
  const s=await ev(()=>{const S=DEEN_SOCIAL.season,o=[S().step],b=state.xp;for(const x of [60,600,1800,2100,4499,4500,9000]){state.xp=b+x;o.push(S().step)}state.xp=b+1800;return o});assert.deepEqual(s,[0,1,10,18,20,29,30,30],'the season lasts');
  await ev(()=>DEEN_SOCIAL.openSeason());await page.waitForTimeout(600);await shot('sezon');const c0=await ev(()=>state.currency);await page.locator('.soc-all').click();await page.waitForTimeout(400);assert.equal(await ev(()=>DEEN_SOCIAL.season().claimed.length),18);assert.ok(await ev(()=>state.currency)>c0);assert.equal(await page.locator('.soc-all').count(),0);
  const g=await ev(async()=>{const all=await (await fetch('assets/companions/outfits.json')).json();state.companionMeta=state.companionMeta||{};state.companionMeta.items=all.items.map(i=>i.id);const c=state.currency,x=await DEEN_MARKET.buyChest(DEEN_MARKET.gift);return[x.rewards.map(r=>r.kind),state.currency-c,x.rewards[0].n]});
  assert.deepEqual(g[0],['sp']);assert.equal(g[1],g[2]);assert.ok(g[1]>=13);
  assert.deepEqual(errors,[]);await ctx.close()}
 await browser.close();server.close();console.log('PASS: külliye, weekly goals, longer season, gift');
})().catch(e=>{console.error(e);process.exit(1)});

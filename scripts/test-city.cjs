/* The Ilnura city: buildings are paid once and kept, a closed quarter cannot be built in, its clouds part when it opens, the
   companion walks where it is sent, a tap on a plot selects it, every language fits, and a frame stays cheap. */
const {chromium}=require('playwright'),http=require('node:http'),fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..'),mime={'.html':'text/html','.js':'text/javascript','.json':'application/json','.css':'text/css','.webp':'image/webp','.png':'image/png','.svg':'image/svg+xml','.woff2':'font/woff2','.txt':'text/plain','.mp3':'audio/mpeg'};
const server=http.createServer((q,r)=>{let p=path.join(root,decodeURIComponent(q.url.split('?')[0]));if(p.endsWith('/'))p+='index.html';fs.readFile(p,(e,b)=>{if(e){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':mime[path.extname(p)]||'application/octet-stream'});r.end(b)})});
const OUT=process.env.SHOTS,ONLY=process.argv[2]; // node test-city.cjs 1|2|3 runs one part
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

 if(!ONLY||ONLY==='1'){const{ctx,page,errors,ev,shot}=await open(Object.assign({},base,{placementAsked:true,currency:200}));const w=t=>page.waitForTimeout(t),ready=()=>page.waitForFunction(()=>DEEN_CITY.ready(),null,{timeout:20000});
  await ev(()=>navigate('learnScreen'));await page.waitForSelector('#cityCard',{timeout:8000});await page.locator('#cityCard').dispatchEvent('click');await page.waitForSelector('.cty.in');await ready();await w(500);
  assert.equal(await ev(()=>DEEN_CITY.build('han')),false,'the bazaar is closed');assert.equal(await ev(()=>state.currency),200);
  // a tap on the plot of the first house: select, then build with the button
  const at=await ev(()=>{const c=DEEN_CITY.cam({x:-120,y:560,s:1.200}),r=document.querySelector('.cty-map').getBoundingClientRect(),U=26,x=(18.400-24.100)*U,y=(18.400+24.100)*U/2;return[r.left+r.width/2+(x-c.x)*c.s,r.top+r.height/2+(y-c.y)*c.s]});
  await page.mouse.click(at[0],at[1]);await w(700);assert.match(await page.locator('.cty-card').textContent(),/Cumbalı ev/);await page.locator('[data-c="build"]').dispatchEvent('click');await w(500);
  assert.deepEqual(await ev(()=>[state.currency,DEEN_CITY.built()]),[160,['ev']]);assert.match(await page.locator('.cty-card').textContent(),/yapıldı/);assert.equal(await ev(()=>DEEN_CITY.build('ev')),false,'only once');assert.equal(await ev(()=>DEEN_CITY.build('saat')&&DEEN_CITY.build('firin')),false,'not without the Sparkles');
  // the companion
  const h0=await ev(()=>DEEN_CITY.hero().at);await ev(()=>DEEN_CITY.go([28,26.500]));await w(2600);const h1=await ev(()=>DEEN_CITY.hero());assert.ok(Math.hypot(h1.at[0]-h0[0],h1.at[1]-h0[1])>1.500,'the companion walks');
  // dragging moves the map, and is not a tap
  const c0=await ev(()=>DEEN_CITY.cam());await page.mouse.move(200,300);await page.mouse.down();for(let i=1;i<9;i++)await page.mouse.move(200-i*12,300-i*8);await page.mouse.up();const c1=await ev(()=>DEEN_CITY.cam());assert.ok(c1.x>c0.x+40,'dragged');
  await page.reload();await page.waitForFunction(()=>window.DEEN_BOOT?.isReady?.()&&window.DEEN_CITY,null,{timeout:90000});await w(2500);assert.ok((await ev(()=>DEEN_CITY.built())).includes('ev'),'kept after a reload');
  assert.deepEqual(errors,[]);await ctx.close()}
 if(!ONLY||ONLY==='2'){const{ctx,page,errors,ev,shot}=await open(Object.assign({},base,{placementAsked:true,currency:2000}));const w=t=>page.waitForTimeout(t);
  await ev(()=>DEEN_CITY.open({units:2,hour:12}));await w(2600);assert.match(await page.locator('.cty-card').textContent(),/Çarşı açıldı/);await ev(()=>{DEEN_CITY.close();document.querySelectorAll('.cty').forEach(e=>e.remove());DEEN_CITY.open({units:2,hour:12})});await w(2200);assert.doesNotMatch(await page.locator('.cty-card').textContent(),/açıldı/,'greeted once');
  assert.equal(await ev(()=>DEEN_CITY.plots.filter(p=>p.q==='meydan'||p.q==='carsi').every(p=>DEEN_CITY.build(p.id))),true);assert.equal(await ev(()=>state.currency),350);
  for(const l of ['tr','en','de','fr','ar'])for(const[W,H]of[[320,568],[390,844]]){await page.setViewportSize({width:W,height:H});await ev(l=>{localStorage.setItem('deen_app_language_v1',l);DEEN_CITY.close();document.querySelectorAll('.cty').forEach(e=>e.remove());state.currency=5;delete state.marketMeta.city.b.kiraat;DEEN_CITY.open({units:2});DEEN_CITY.select('kiraat')},l);await w(350);
   const r=await ev(()=>{const c=document.querySelector('.cty-card').getBoundingClientRect(),b=document.querySelector('.cty-go').getBoundingClientRect(),t=document.querySelector('.cty-bal').getBoundingClientRect(),h=document.querySelector('.cty-ttl').getBoundingClientRect();return[c.left>=0&&c.right<=innerWidth&&c.bottom<=innerHeight&&b.right<=c.right&&b.left>=c.left&&t.right<=innerWidth&&t.left>=0,h.width,document.querySelector('.cty').textContent]});assert.ok(r[0]&&r[1]>90,l+' '+W+' '+r.slice(0,2));if(l==='en'||l==='fr')assert.doesNotMatch(r[2],/[ğışİŞ]/,l);if(W===320)await shot('cty-'+l)}
  // a frame must stay cheap: the whole town at night, counted over two seconds
  await page.setViewportSize({width:390,height:844});await ev(()=>{localStorage.setItem('deen_app_language_v1','tr');DEEN_CITY.close();document.querySelectorAll('.cty').forEach(e=>e.remove());DEEN_CITY.open({units:2,hour:22})});await page.waitForFunction(()=>DEEN_CITY.ready());await w(600);
  const ms=await ev(()=>new Promise(ok=>{const o=CanvasRenderingContext2D.prototype.clearRect;let n=0,t0=performance.now();CanvasRenderingContext2D.prototype.clearRect=function(...a){n++;return o.apply(this,a)};setTimeout(()=>{CanvasRenderingContext2D.prototype.clearRect=o;ok(Math.round(n/((performance.now()-t0)/1000)))},2000)}));console.log('  frames a second (software drawing):',ms);assert.ok(ms>=6);
  assert.deepEqual(errors,[]);await ctx.close()}
 // 3. The hidden chest once a day whatever the clock says; the shared mosque; a friend's city is only to look at.
 if(!ONLY||ONLY==='3'){const{ctx,page,errors,ev,shot}=await open(Object.assign({},base,{placementAsked:true,currency:100}),{},'2027-03-01T10:00:00');const w=t=>page.waitForTimeout(t);
  assert.equal(await ev(()=>new Set(DEEN_CITY.plots.map(p=>p.id)).size),30);
  const at=async t=>{await page.clock.setSystemTime(new Date(t));return ev(()=>{DEEN_CITY.close();DEEN_CITY.open({units:9,mosque:null,fest:''});return[DEEN_CITY.taken(),!!DEEN_CITY.spot()]})};
  assert.deepEqual(await at('2027-03-01T10:00:00'),[false,true]);await ev(()=>DEEN_CITY.ask());await page.waitForSelector('.cty-o');await page.locator('.cty-o').first().dispatchEvent('click');await page.waitForSelector('.cty-take');const c0=await ev(()=>state.currency);await page.locator('.cty-take').dispatchEvent('click');await w(300);const g=await ev(()=>state.currency)-c0;assert.ok(g===10||g===4,'paid '+g);
  assert.deepEqual(await at('2027-03-01T15:00:00'),[true,false]);assert.deepEqual(await at('2027-02-27T15:00:00'),[true,false],'the clock turned back');assert.deepEqual(await at('2027-03-02T09:00:00'),[false,true]);
  // the shared mosque, with the server played by the test
  const r=await ev(async()=>{const S=window.DEEN_SOCIAL,calls=[];let ok=true;window.DEEN_SOCIAL={...S,rpc:async(f,a)=>{calls.push([f,a]);if(f==='city_visit')return{nickname:'Zeynep',companion:'owl',b:['ev','saat','<b>x'],k:4};if(f!=='halka_give')return true;return ok?{halka:'Dostlar',total:300,left:25,members:3}:null}};
   DEEN_CITY.close();DEEN_CITY.open({units:9,mosque:{halka:'Dostlar',total:275,left:50}});state.currency=60;const o={};o.big=await DEEN_CITY.give(200);o.a=await DEEN_CITY.give(25);o.c1=state.currency;o.stage=DEEN_CITY.mosque().stage;ok=false;o.b=await DEEN_CITY.give(10);o.c2=state.currency;
   const own=JSON.stringify(state.marketMeta.city);o.v=await DEEN_CITY.visit('00000000-0000-0000-0000-000000000000');o.title=document.querySelector('.cty:last-of-type .cty-ttl').textContent;o.html=document.querySelector('.cty:last-of-type').innerHTML.includes('<b>x');o.built=DEEN_CITY.build('cesme');o.spot=DEEN_CITY.spot();o.tip=document.querySelector('.cty:last-of-type .cty-card').textContent;DEEN_CITY.close();await new Promise(z=>setTimeout(z,50));o.same=JSON.stringify(state.marketMeta.city)===own;o.mine=DEEN_CITY.built().length;return o});
  assert.equal(r.big,false);assert.equal(r.a,true);assert.equal(r.c1,35);assert.equal(r.stage,2);assert.equal(r.b,false);assert.equal(r.c2,35,'the Sparkles come back');assert.equal(r.v,true);assert.match(r.title,/Arkadaşının şehri.*2|6/);assert.match(r.tip,/Zeynep/);assert.equal(r.html,false);assert.equal(r.built,false);assert.equal(r.spot,null);assert.equal(r.same,true,'a visit changes nothing at home');
  assert.deepEqual(errors,[]);await ctx.close()}
 await browser.close();server.close();console.log('PASS: the Ilnura city');
})().catch(e=>{console.error(e);process.exit(1)});

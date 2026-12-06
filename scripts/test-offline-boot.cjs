/* Offline mode on the web, in a real browser with the service worker allowed (most browser tests block it).
   1. The loader registers sw.js?v=<BUILD> after it writes the page, and the worker becomes active.
   2. The worker has cached the release (index.html, every segment, the startup assets) under deen-offline-shell-<BUILD>.
   3. With the network off, a reload still boots the whole app (engine, design system, tab bar), with no page errors.
   Run: node scripts/test-offline-boot.cjs */
const http=require('http'),fs=require('fs'),path=require('path'),assert=require('assert');const {chromium}=require('playwright');
const root=path.resolve(__dirname,'..');
const types={'.js':'text/javascript','.mjs':'text/javascript','.html':'text/html','.css':'text/css','.json':'application/json','.txt':'text/plain','.png':'image/png','.webp':'image/webp','.svg':'image/svg+xml','.mp3':'audio/mpeg','.woff2':'font/woff2','.webmanifest':'application/manifest+json'};
const srv=http.createServer((q,r)=>{let p=decodeURIComponent(q.url.split('?')[0]);if(p.endsWith('/'))p+='index.html';fs.readFile(path.join(root,p),(e,b)=>{if(e){r.writeHead(404);r.end();return}r.writeHead(200,{'content-type':types[path.extname(p)]||'application/octet-stream'});r.end(b)})});
const BUILD=fs.readFileSync(path.join(root,'index.html'),'utf8').match(/const BUILD='([^']+)'/)[1];

(async()=>{
 await new Promise(r=>srv.listen(0,r));const url='http://localhost:'+srv.address().port+'/';
 const browser=await chromium.launch();
 try{
  const ctx=await browser.newContext({viewport:{width:390,height:844}}),pg=await ctx.newPage(),errors=[];
  pg.on('pageerror',e=>errors.push(e.message));
  await pg.addInitScript(()=>{localStorage.setItem('deen_app_language_v1','tr')});
  await pg.goto(url,{waitUntil:'load'});
  await pg.waitForFunction(()=>typeof window.startStage==='function',null,{timeout:60000});

  // 1. registered and active, for this release
  // (waitForFunction would treat an async predicate's promise as truthy, so poll from here)
  let reg=null;
  for(const end=Date.now()+120000;!reg&&Date.now()<end;await pg.waitForTimeout(500))reg=await pg.evaluate(async()=>(await navigator.serviceWorker.getRegistration())?.active?.scriptURL||null);
  assert(reg,'a service worker is registered and active');
  assert.strictEqual(new URL(reg).searchParams.get('v'),BUILD,'worker is for this release: '+reg);

  // 2. the release is cached
  const cached=await pg.evaluate(async b=>{const c=await caches.open('deen-offline-shell-'+b);return (await c.keys()).map(r=>new URL(r.url).pathname)},BUILD);
  assert(cached.includes('/index.html'),'index.html cached');
  assert.strictEqual(cached.filter(p=>/\/release\/v9\.9\.3-direct\/segment-\d\d\.txt$/.test(p)).length,67,'all 67 segments cached');
  assert(cached.some(p=>p.endsWith('/assets/design/home.js')),'startup assets cached');

  // 3. boots offline
  await ctx.setOffline(true);
  await pg.reload({waitUntil:'load'});
  await pg.waitForFunction(()=>typeof window.startStage==='function'&&document.documentElement.getAttribute('data-deen-design')==='ready',null,{timeout:60000});
  assert(await pg.locator('.navbtn').count()>0,'tab bar present offline');
  assert.deepStrictEqual(errors,[],'no page errors');
  console.log(`PASS: offline boot (worker ${BUILD}, ${cached.length} cached files, app starts with the network off)`);
 }finally{await browser.close();srv.close()}
})().catch(e=>{console.error(e);process.exit(1)});

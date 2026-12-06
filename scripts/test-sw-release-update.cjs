// The offline worker registers on the web, and a later release with changed segments and assets still opens for a
// returning user whose worker cached the old release.
//
// sw.js answers every request carrying ?v=<BUILD> from its cache. If a segment changed while BUILD stayed the same, the
// loader received the old copy, failed its SHA-256 check and the app did not open. BUILD now carries a digest of the
// files (scripts/build-release-manifest.mjs), so this test works on a copy of the site:
//   1. open it (language already chosen), wait for an active, controlling worker for BUILD 1;
//   2. change a segment and an asset; the manifest --check must refuse the old BUILD; rebuild gives BUILD 2;
//   3. open again: the old worker is retired, the new segments load, the app boots, a worker for BUILD 2 activates,
//      and localStorage is untouched.
const http=require('http'),fs=require('fs'),os=require('os'),path=require('path'),{execFileSync}=require('child_process');
const {chromium}=require('playwright');const assert=require('assert');
const repo=path.resolve(__dirname,'..');
const site=fs.mkdtempSync(path.join(os.tmpdir(),'ilnura-sw-'));
for(const rel of ['index.html','sw.js','manifest.webmanifest','assets','release','scripts/build-release-manifest.mjs'])
 fs.cpSync(path.join(repo,rel),path.join(site,rel),{recursive:true});
const types={'.js':'text/javascript','.mjs':'text/javascript','.html':'text/html','.css':'text/css','.json':'application/json','.txt':'text/plain; charset=utf-8','.webmanifest':'application/manifest+json','.png':'image/png','.webp':'image/webp','.svg':'image/svg+xml','.woff2':'font/woff2','.mp3':'audio/mpeg','.m4a':'audio/mp4'};
const srv=http.createServer((q,r)=>{let p=decodeURIComponent(q.url.split('?')[0]);if(p.endsWith('/'))p+='index.html';const f=path.join(site,path.normalize(p));
 if(!f.startsWith(site)){r.writeHead(403);r.end();return}
 fs.readFile(f,(e,b)=>{if(e){r.writeHead(404);r.end();return}r.writeHead(200,{'Content-Type':types[path.extname(f)]||'application/octet-stream','Cache-Control':'no-cache'});r.end(b)})});
const buildOf=()=>fs.readFileSync(path.join(site,'index.html'),'utf8').match(/const BUILD='([^']+)'/)[1];
const manifest=(...args)=>execFileSync(process.execPath,[path.join(site,'scripts/build-release-manifest.mjs'),...args],{cwd:site,stdio:'pipe'}).toString();

async function booted(pg,build){
 await pg.waitForFunction(b=>window.__DEEN_DEPLOY_ID__===b&&!document.getElementById('status'),build,{timeout:120000,polling:250});
}
async function activeWorker(pg,build){
 await pg.waitForFunction(async b=>{const r=await navigator.serviceWorker.getRegistration();
  return !!(r&&r.active&&r.active.state==='activated'&&new URL(r.active.scriptURL).searchParams.get('v')===b&&navigator.serviceWorker.controller);},build,{timeout:120000,polling:500});
}

(async()=>{
 await new Promise(r=>srv.listen(0,r));const base='http://localhost:'+srv.address().port+'/';
 const browser=await chromium.launch();
 try{
  const ctx=await browser.newContext();const pg=await ctx.newPage();
  const errs=[];pg.on('pageerror',e=>errs.push(e.message));
  await ctx.addInitScript(()=>{try{if(!localStorage.getItem('deen_app_language_v1'))localStorage.setItem('deen_app_language_v1','en')}catch(_){}});

  // 1) first visit registers the worker for this release
  manifest('--check');
  const build1=buildOf();
  await pg.goto(base,{waitUntil:'load'});
  await booted(pg,build1);
  await activeWorker(pg,build1);
  const shell1=await pg.evaluate(async b=>(await (await caches.open('deen-offline-shell-'+b)).keys()).length,build1);
  assert(shell1>=67+80,'offline shell cache holds the release ('+shell1+' entries)');
  await pg.evaluate(()=>localStorage.setItem('deen_sw_update_probe','kept'));
  const storage1=await pg.evaluate(()=>JSON.stringify(Object.keys(localStorage).sort().map(k=>[k,localStorage.getItem(k)])));

  // 2) a release with changed segments and an asset
  const marker='sw-update-test-'+Date.now();
  fs.appendFileSync(path.join(site,'release/v9.9.3-direct/segment-66.txt'),'<!-- '+marker+' -->\n');
  fs.appendFileSync(path.join(site,'release/v9.9.3-direct/segment-30.txt'),'\n');
  fs.appendFileSync(path.join(site,'assets/design/settings.css'),'\n/* '+marker+' */\n');
  assert.throws(()=>manifest('--check'),/stale/,'--check refuses changed files under the old BUILD');
  manifest();manifest('--check');
  const build2=buildOf();
  assert.notStrictEqual(build2,build1,'changed files give a new BUILD');
  assert.strictEqual(build2.replace(/-[0-9a-f]{12}$/,''),build1.replace(/-[0-9a-f]{12}$/,''),'the hand-written label is kept');

  // 3) the returning user still opens the app, on the new files
  await pg.goto(base,{waitUntil:'load'});
  await booted(pg,build2);
  assert(await pg.evaluate(m=>document.documentElement.outerHTML.includes(m),marker),'the new segment was loaded');
  assert(await pg.evaluate(m=>[...document.querySelectorAll('style')].some(s=>s.textContent.includes(m)),marker),'the new asset was loaded');
  await activeWorker(pg,build2);
  const keys=await pg.evaluate(()=>caches.keys());
  assert(!keys.includes('deen-offline-shell-'+build1)&&!keys.includes('deen-release-'+build1),'old release caches are removed: '+keys);
  const storage2=await pg.evaluate(()=>JSON.stringify(Object.keys(localStorage).filter(k=>k!=='deen_sw_update_probe').sort().map(k=>[k,localStorage.getItem(k)])));
  assert.strictEqual(await pg.evaluate(()=>localStorage.getItem('deen_sw_update_probe')),'kept','localStorage survives the update');
  assert(JSON.parse(storage2).length>=JSON.parse(storage1).length-1,'no localStorage keys were dropped');
  assert.deepStrictEqual(errs,[],'no page errors');
  console.log('SW release update ok: '+build1+' -> '+build2+', '+shell1+' files cached offline');
 }finally{await browser.close();srv.close();fs.rmSync(site,{recursive:true,force:true})}
})().catch(e=>{console.error(e);process.exit(1)});

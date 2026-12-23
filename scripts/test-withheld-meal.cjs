/* The Turkish meal is shown only where the original public-domain text of Elmalılı is used (Fatiha, Ikhlas, Kawthar, Falaq,
   Nas). In the other surahs no removed text is shipped, and reading, memorising, the ayah test, the final, the path and the
   arena all work without it. */
const {chromium}=require('playwright'),http=require('node:http'),fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..');
const mime={'.html':'text/html','.js':'text/javascript','.json':'application/json','.webp':'image/webp','.png':'image/png','.css':'text/css','.svg':'image/svg+xml','.woff2':'font/woff2','.txt':'text/plain','.mp3':'audio/mpeg'};
const server=http.createServer((req,res)=>{let p=path.join(root,decodeURIComponent(req.url.split('?')[0]));if(p.endsWith('/'))p+='index.html';
 fs.readFile(p,(e,b)=>{if(e){res.writeHead(404);return res.end()}res.writeHead(200,{'content-type':mime[path.extname(p)]||'application/octet-stream'});res.end(b)})});
(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));const url='http://127.0.0.1:'+server.address().port+'/index.html';
 let browser;try{browser=await chromium.launch({channel:'chrome',headless:true,args:['--no-sandbox','--disable-dev-shm-usage']})}catch(_){browser=await chromium.launch({headless:true,args:['--no-sandbox']})}
 const open=async(lang,st)=>{const ctx=await browser.newContext({viewport:{width:375,height:720},serviceWorkers:'block',isMobile:true,hasTouch:true});
  await ctx.addInitScript(([l,s])=>{localStorage.setItem('deen_app_language_v1',l);if(!localStorage.getItem('deen_v4_1_state'))localStorage.setItem('deen_v4_1_state',JSON.stringify(s))},[lang,Object.assign({onboarded:true,energy:30,xp:90,currency:50,profile:{name:'QA',companion:'cat'},settings:{language:lang,onboardingLanguageConfirmed:true},completed:[]},st||{})]);
  const page=await ctx.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));await page.goto(url);await page.waitForFunction(()=>window.DEEN_BOOT?.isReady?.()&&window.DEEN_IBADET&&document.getElementById('dayCard')&&document.getElementById('socRow'),null,{timeout:90000});await page.waitForTimeout(2500);return{ctx,page,errors,ev:(f,a)=>page.evaluate(f,a)}};
 const fsx=require('node:fs');for(const f of ['assets/quran/surah-pack.js',...fsx.readdirSync('src/features/kuran').filter(f=>/\.(js|css)$/.test(f)).map(f=>'src/features/kuran/'+f),...fsx.readdirSync('release/v9.9.3-direct').filter(f=>/\.txt$/.test(f)).map(f=>'release/v9.9.3-direct/'+f)]){const t=fsx.readFileSync(path.join(root,f),'utf8');for(const x of ['Sizin taptıklarınıza ben tapmam','öksüzü iter, kakar','İnsan mutlaka ziyandadır','Yer o yaman sarsıntı'])assert.ok(!t.includes(x),f+': '+x)}
 const {ctx,page,errors,ev}=await open('tr');const OK=['fatiha','ikhlas','kawthar','falaq','nas'],w=t=>page.waitForTimeout(t);
 const r=await ev(()=>['fatiha','ikhlas','kawthar','falaq','nas','asr','kafirun','nasr','masad','fil','quraysh','maun','sharh','tin','bayyina','zilzal'].map(id=>{const a=DEEN_QURAN_CONTENT.getSurah(id);DEEN_QURAN_JOURNEY_V2.open(id);const s=DEEN_QURAN_JOURNEY_V2.stats(id);return{id,n:a.length,tr:a.filter(x=>x.translation?.text).length,ready:s.sourceReady,meal:s.withMeal,html:document.getElementById('v5SheetBody').textContent,ayah:DEEN_QURAN_JOURNEY_V2.buildQuestions('ayah',1).length,final:DEEN_QURAN_JOURNEY_V2.buildQuestions('final',1)}}));
 for(const s of r){const has=OK.includes(s.id);assert.ok(s.n>=3&&s.ready,s.id+' is readable');assert.equal(s.tr,has?s.n:0,s.id);assert.equal(s.meal,has);assert.equal(/Anlam Testi/.test(s.html),has,s.id+' meaning test');assert.equal(s.ayah,5,s.id);assert.equal(s.final.length,8,s.id);if(!has)assert.ok(s.final.every(q=>!/meal/i.test(q.kind)&&q.answer))}
 // The final opens after the ayah test
 assert.deepEqual(await ev(()=>{const J=DEEN_QURAN_JOURNEY_V2,q=DEEN_QURAN.ensureState();J.stats('maun');const a=J.stats('maun').finalUnlocked;q.journeyV2.surahs.maun.ayah.passed=true;return [a,J.stats('maun').finalUnlocked]}),[false,true]);
 // The path has no meaning lesson there, the arena still gives ten questions
 const plan=await ev(()=>['fatiha','maun','duha'].map(id=>DEEN_QURAN_PATH.plan(id,DEEN_QURAN_CONTENT.getSurah(id).length||DEEN_SURAH_PACK.surahs.find(s=>s.id===id).ayahs.length,'tr').some(l=>l.kind==='meaning')));assert.deepEqual(plan,[true,false,false]);
 await ev(()=>closeSheet());assert.deepEqual(errors,[]);await ctx.close();await browser.close();server.close();console.log('PASS: withheld Turkish meals leave no gap');
})().catch(e=>{console.error(e);process.exit(1)});

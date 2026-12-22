/* The section finals open in every language and are asked in that language. In Arabic they used to be blocked ("translation in
   preparation"), which locked unit 6 and everything after it. Every eligible question must have its translation. */
const {chromium}=require('playwright'),http=require('node:http'),fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..'),mime={'.html':'text/html','.js':'text/javascript','.mjs':'text/javascript','.json':'application/json','.css':'text/css','.webp':'image/webp','.png':'image/png','.woff2':'font/woff2','.txt':'text/plain'};
const server=http.createServer((q,r)=>{let p=path.join(root,decodeURIComponent(q.url.split('?')[0]));if(p.endsWith('/'))p+='index.html';fs.readFile(p,(e,b)=>{if(e){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':mime[path.extname(p)]||'application/octet-stream'});r.end(b)})});
(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));const url='http://127.0.0.1:'+server.address().port+'/index.html';
 const browser=await chromium.launch({args:['--no-sandbox']});
 for(const lang of ['ar','de']){
  const ctx=await browser.newContext({viewport:{width:390,height:844},serviceWorkers:'block'});
  await ctx.addInitScript(l=>{localStorage.setItem('deen_app_language_v1',l);if(!localStorage.getItem('deen_v4_1_state'))localStorage.setItem('deen_v4_1_state',JSON.stringify({onboarded:true,energy:30,xp:700,profile:{name:'QA',companion:'owl'},settings:{language:l,onboardingLanguageConfirmed:true},completed:[]}))},lang);
  const page=await ctx.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto(url);await page.waitForFunction(()=>window.DEEN_BOOT?.isReady?.()&&window.DEEN_SOCIAL,null,{timeout:90000});await page.waitForTimeout(3500);
  const r=await page.evaluate(async l=>{
   const out=[];const run=(name,fn)=>{session=null;let err='';try{fn()}catch(e){err=e.message}out.push({name,n:session?.questions?.length||0,final:!!session?.final,err})};
   state.completed=STAGES.map(s=>s.id);
   run('final1',()=>startSectionFinal());await new Promise(z=>setTimeout(z,500));out[0].text=document.getElementById('questionText')?.innerText||'';
   state.sectionFinal.completed=true;run('final2',()=>startSection2Final());await new Promise(z=>setTimeout(z,500));out[1].text=document.getElementById('questionText')?.innerText||'';
   const tr=q=>l==='ar'?DEEN_ARABIC_PILOT.translateQuestion(q):DEEN_CONTENT_LOCALE.translateQuestion(q,l);
   const bad=QUESTIONS.filter(q=>/^U(0[1-9]|10)-/.test(q.stage_id)&&FINAL_ALLOWED_TYPES.has(q.activity_type)&&!deenRetired(q)&&!tr(q)).map(q=>q.id);
   return {out,bad};
  },lang);
  console.log(lang,JSON.stringify(r.out),'untranslated:',r.bad.length);
  assert.equal(r.out[0].n,20,lang+' first final has 20 questions');assert.ok(r.out[0].final);assert.ok(r.out[1].n>=20,lang+' second final opens');
  if(lang==='ar')for(const x of r.out)assert.match(x.text,/[\u0600-\u06ff]/,'question shown in Arabic');
  assert.deepEqual(r.bad,[],lang+': every question a final can ask is translated');assert.deepEqual(errors,[]);await ctx.close();
 }
 await browser.close();server.close();console.log('PASS: section finals open in Arabic and German');
})().catch(e=>{console.error(e);process.exit(1)});

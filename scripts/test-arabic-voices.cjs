/* The recorded Arabic voice in the real app: letter, syllable, sukun/shadda/madd and word cards speak with the
   right file, verses never use this voice, and both listening lessons can be opened, answered and completed. */
const {chromium}=require('playwright'),assert=require('node:assert/strict'),http=require('node:http'),fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..'),mime={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.mp3':'audio/mpeg','.png':'image/png','.webp':'image/webp','.svg':'image/svg+xml','.woff2':'font/woff2'};
const server=http.createServer((q,r)=>{let p=path.join(root,decodeURIComponent(q.url.split('?')[0]));if(p.endsWith('/'))p+='index.html';fs.readFile(p,(e,b)=>{if(e){r.writeHead(404);return r.end()}r.writeHead(200,{'Content-Type':mime[path.extname(p)]||'application/octet-stream'});r.end(b)})});
(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));const b=await chromium.launch({channel:'chrome',headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
 try{
  const p=await b.newPage({viewport:{width:390,height:844},serviceWorkers:'block'}),errors=[];await p.route(u=>!String(u).startsWith('http://127.0.0.1'),r=>r.abort());p.on('pageerror',e=>errors.push(e.message));
  await p.addInitScript(()=>{if(!localStorage.getItem('deen_v4_1_state')){localStorage.setItem('deen_app_language_v1','tr');localStorage.setItem('deen_v4_1_state',JSON.stringify({onboarded:true,learningProfile:'adult',placementAsked:true,energy:30,xp:400,streak:3,profile:{name:'QA',companion:'cat'},settings:{onboardingLanguageConfirmed:true}}))}});
  await p.addInitScript(()=>{window.__heard=[];const play=HTMLMediaElement.prototype.play;HTMLMediaElement.prototype.play=function(){if(/arabic-learning/.test(this.src))window.__heard.push(this.src.split('/').pop());return play.call(this).catch(()=>{})}});
  await p.goto('http://127.0.0.1:'+server.address().port+'/index.html');
  await p.waitForFunction(()=>window.DEEN_BOOT?.isReady?.()&&window.DEEN_QURAN_PATHS&&window.DEEN_ARABIC_CARDS,null,{timeout:60000});await p.waitForTimeout(800);await p.evaluate(()=>{navigate('leagueScreen');DEEN_QURAN_PATHS.enterArabic()});
  await p.evaluate(()=>{
   const put=(k,schema,m)=>localStorage.setItem(k,JSON.stringify({schema,completed:m.lessons.map(x=>x.id)}));
   put('deen_arabic_foundations_v2',2,DEEN_ARABIC_LETTERS);put('deen_arabic_harakat_v1',1,DEEN_ARABIC_HARAKAT);put('deen_arabic_reading_v1',1,DEEN_ARABIC_READING);put('deen_arabic_words_v1',1,DEEN_ARABIC_WORDS)});
  const start=async i=>{
   await p.evaluate(i=>{window.__heard=[];if(!DEEN_QURAN_PATHS.openLesson(i))throw Error('lesson '+i+' did not open')},i);
   await p.waitForFunction(()=>DEEN_ARABIC_CARDS.phase()==='intro');await p.click('#dsArabicCards .dac-cta');await p.waitForFunction(()=>DEEN_ARABIC_CARDS.phase()!=='intro')};
  // Every lesson with recorded items: walk the cards; "new" cards with a clip have a listen button and speak by themselves.
  const expected=await p.evaluate(()=>[7,8,9,10,11,12,13,14].map(i=>({i,glyphs:DEEN_QURAN_PATHS.unitItems(i)?.items?.map(x=>x.glyph.normalize('NFC'))||[]})));
  const clips=await p.evaluate(()=>DEEN_ARABIC_LETTER_AUDIO.clips);
  assert.ok(expected.some(x=>x.glyphs.includes('بَّ'.normalize('NFC')))&&expected.some(x=>x.glyphs.includes('قُلْ'.normalize('NFC'))));
  for(const index of [16,17]){
   await start(index);let heard=0;
   for(let n=0;n<12;n++){
    const c=await p.evaluate(()=>DEEN_ARABIC_CARDS.current());await p.waitForTimeout(450);
    const file=await p.evaluate(id=>{const it=DEEN_ARABIC_LISTENING.lessons.flatMap(l=>l.items).find(x=>x.id===id);return [it.clipId+'.mp3',window.__heard.at(-1)]},c.id);
    assert.equal(file[1],file[0],'the asked item is the one heard');
    if(c.kind==='card'){assert.equal(await p.locator('#dsArabicCards .dac-hear').count(),1);await p.click('#dsArabicCards .dac-cta');await p.waitForTimeout(80);continue}
    assert.equal(c.type,'listen');assert.equal(await p.locator('#dsArabicCards .dac-opt').count(),3);heard++;
    await p.click('#dsArabicCards .dac-opt[data-id="'+c.id+'"]');await p.click('#dsArabicCards .dac-cta');
    assert.equal(await p.locator('#dsArabicCards .dac-foot.is-ok').count(),1);if(heard===6)break;await p.click('#dsArabicCards .dac-cta');await p.waitForTimeout(80)}
   assert.equal(heard,6);await p.click('#dsArabicCards .dac-cta');
   await p.waitForFunction(n=>DEEN_QURAN_PATHS.status().listeningCompletedLessons===n,index-15,{timeout:8000});
   await p.evaluate(()=>window.DEEN_ARABIC_CARDS.close());
  }
  // First new card of the syllable, sukun, shadda, madd and word lessons.
  let spoken=0;
  for(const {i,glyphs} of expected){
   if(!glyphs.length||!clips[glyphs[0]])continue;await start(i);
   for(let n=0;n<3&&!await p.locator('#dsArabicCards .dac-big').count();n++){await p.click('#dsArabicCards .dac-cta');await p.waitForTimeout(60)}
   await p.waitForTimeout(480);assert.deepEqual(await p.evaluate(()=>window.__heard.slice(-1)),[clips[glyphs[0]]+'.mp3'],'lesson '+i);
   assert.equal(await p.locator('#dsArabicCards .dac-hear').count(),1);spoken++;
   const box=await p.locator('#dsArabicCards .dac-hear').boundingBox();assert.ok(box.height>=44&&box.y+box.height<844,'button fits');
   await p.evaluate(()=>window.DEEN_ARABIC_CARDS.close())}
  assert.ok(spoken>=5,'lessons that speak: '+spoken);
  // Verses are not spoken by this voice.
  const verse=await p.evaluate(()=>[19,20,21,22,23].flatMap(i=>DEEN_QURAN_PATHS.unitItems(i)?.items||[]).filter(x=>x.glyph.includes(' ')).map(x=>DEEN_ARABIC_LETTER_AUDIO.clipUrl(x.glyph)));
  assert.ok(verse.length>=5&&verse.every(x=>x===null));
  assert.deepEqual(errors,[]);
  console.log('PASS ARABIC VOICES: '+spoken+' lessons speak their first card, both listening lessons completed, verses keep the human recitation');
 }finally{await b.close();server.close()}
})().catch(e=>{console.error(e);server.close();process.exit(1)});

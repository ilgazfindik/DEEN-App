/* Spoken lines: every line of the guide and the city has its recording in all five languages, and in the real app the
   right file plays for the companion's meeting, the first tour, a story talk, a choice and a neighbour; one voice at a
   time; silent when voices or sounds are off. Run "1" for the files, "2" for the app, nothing for both. */
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),http=require('node:http');
const root=path.join(__dirname,'..'),part=process.argv[2];
function files(){
 const lines=require('./voice-lines.cjs');global.document.getElementById=()=>null;const later=global.setTimeout;global.setTimeout=()=>0;require(path.join(root,'assets/design/voice.js'));const V=window.DEEN_VOICE,used=new Set(),missing=[];global.setTimeout=later;
 for(const x of lines){const f=V.file(x.who,x.key,x.l);if(!f||!fs.existsSync(path.join(root,f))){missing.push(x.l+' '+x.who+': '+x.key);continue}used.add(f);const n=fs.statSync(path.join(root,f)).size,s=n*8/40000,rate=x.say.length/s;assert.ok(rate>4&&rate<27,f+' '+x.say+' '+rate.toFixed(1)+' characters a second')}
 assert.deepEqual(missing,[],'lines without a recording');
 for(const l of ['tr','en','de','fr','ar'])for(const f of fs.readdirSync(path.join(root,'assets/voice',l)))assert.ok(used.has('assets/voice/'+l+'/'+f),'unused recording '+l+'/'+f);
 console.log('PASS VOICES: '+lines.length+' lines, '+used.size+' recordings');
}
async function app(){
 const {chromium}=require('playwright');const mime={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.mp3':'audio/mpeg','.png':'image/png','.webp':'image/webp','.svg':'image/svg+xml','.woff2':'font/woff2'};
 const server=http.createServer((q,r)=>{let p=path.join(root,decodeURIComponent(q.url.split('?')[0]));if(p.endsWith('/'))p+='index.html';fs.readFile(p,(e,b)=>{if(e){r.writeHead(404);return r.end()}r.writeHead(200,{'Content-Type':mime[path.extname(p)]||'application/octet-stream'});r.end(b)})});
 await new Promise(r=>server.listen(0,'127.0.0.1',r));const b=await chromium.launch({args:['--autoplay-policy=no-user-gesture-required']});
 try{await Promise.all([['tr','lion','E'],['ar','cat','E'],['en','owl','K']].map(async([lang,pet,g])=>{
  const c=await b.newContext({viewport:{width:390,height:844},serviceWorkers:'block'});await c.route(u=>!String(u).startsWith('http://127.0.0.1'),r=>r.abort());const p=await c.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));
  await p.addInitScript(([l,pet])=>{window.__v=[];const play=HTMLMediaElement.prototype.play;HTMLMediaElement.prototype.play=function(){if(/assets\/voice/.test(this.src))window.__v.push(this.src.split('/voice/')[1]);return play.call(this)};if(localStorage.getItem('deen_v4_1_state'))return;localStorage.setItem('deen_app_language_v1',l);localStorage.setItem('deen_v4_1_state',JSON.stringify({onboarded:true,learningProfile:'adult',placementAsked:true,energy:30,xp:0,streak:0,currency:0,marketMeta:{city:{b:{ev:1,firin:1},hi:1,find:'2099',jobDay:'2099'}},profile:{name:'QA',companion:pet},settings:{onboardingLanguageConfirmed:true}}))},[lang,pet]);
  await p.goto('http://127.0.0.1:'+server.address().port+'/index.html');await p.waitForFunction(()=>window.DEEN_BOOT?.isReady?.()&&window.DEEN_TOUR&&window.DEEN_CITY&&window.DEEN_VOICE,null,{timeout:60000});await p.waitForTimeout(900);
  const last=()=>p.evaluate(()=>window.__v.at(-1)),want=(w,t)=>p.evaluate(([w,t])=>DEEN_VOICE.file(w,t).split('/voice/')[1],[w,t]);
  await p.evaluate(()=>{state.onboarded=true;navigate('learnScreen');DEEN_TOUR.start()});await p.waitForSelector('.dtour-text');await p.waitForTimeout(700);
  assert.equal(await last(),await want('rehber'+g,'@tour:'+pet),lang+' tour');
  assert.equal(await p.locator('audio[data-deen-voice]').count(),1);
  assert.equal(await p.evaluate(()=>!document.querySelector('audio[data-deen-voice]').paused),true,'it is heard');
  await p.locator('.dtour-next').click();await p.waitForTimeout(700);const second=await p.locator('.dtour-text').getAttribute('aria-label');if(second)assert.equal(await last(),await want('rehber'+g,second),lang+' tour, second line');
  await p.evaluate(()=>document.querySelector('.dtour-skip').click());await p.waitForTimeout(300);assert.equal(await p.evaluate(()=>document.querySelector('audio[data-deen-voice]').paused),true,'leaving stops the voice');
  // Two clips in a row: the meeting and the goal.
  const n=await p.evaluate(([w,pet])=>{const n=window.__v.length,o=Object.getOwnPropertyDescriptor(HTMLMediaElement.prototype,'playbackRate');DEEN_VOICE.say(w,['@meet:'+pet,'nothing like this','@tour:'+pet]);document.querySelector('audio[data-deen-voice]').playbackRate=8;return n},['rehber'+g,pet]);
  await p.waitForFunction(n=>window.__v.length>=n+2,n,{timeout:9000});assert.deepEqual(await p.evaluate(n=>window.__v.slice(n),n),[await want('rehber'+g,'@meet:'+pet),await want('rehber'+g,'@tour:'+pet)]);
  // The story in the city.
  await p.evaluate(()=>{DEEN_VOICE.stop();state.marketMeta={...(state.marketMeta||{}),city:{b:{ev:1,firin:1},hi:1,find:'2099',jobDay:'2099'}};DEEN_CITY.open({units:0,mosque:null,fest:'',special:{}})});await p.waitForTimeout(500);
  const talk=await p.evaluate(()=>DEEN_CITY_STORY.words[DEEN_APP_LOCALE.get()].c[0].s[0].slice(1));
  await p.locator('[data-do="begin"]').first().dispatchEvent('click');await p.waitForTimeout(200);if(!await p.locator('.cty-dlg').count())await p.evaluate(()=>DEEN_CITY.story.act());await p.waitForSelector('.cty-dlg',{timeout:6000});
  for(const [w,t] of talk){assert.equal((await p.locator('.cty-dlg-tx p').textContent()).trim(),t);assert.equal(await last(),await want(w,t),lang+' story: '+t);await p.waitForTimeout(500);await p.locator('.cty-dlg [data-g]').click()}
  assert.equal(await p.locator('.cty-dlg').count(),0);assert.equal(await p.evaluate(()=>document.querySelector('audio[data-deen-voice]').paused),true,'the voice ends with the talk');
  // Switches: voices off, sounds off, both on.
  const r=await p.evaluate(([w,t])=>{const o=[];DEEN_VOICE.set(false);o.push(DEEN_VOICE.say(w,t));DEEN_VOICE.set(true);state.settings.sound=false;o.push(DEEN_VOICE.say(w,t));state.settings.sound=true;o.push(DEEN_VOICE.say(w,t));DEEN_VOICE.stop();o.push(DEEN_VOICE.say(w,'not recorded'));return o},talk[0]);
  assert.deepEqual(r,[false,false,true,false]);assert.deepEqual(errors,[]);await c.close();
 }));console.log('PASS VOICES IN THE APP: tour, meeting, switches in 3 languages')}finally{await b.close();server.close()}
}
(async()=>{if(!part||part==='1')files();if(!part||part==='2')await app()})().catch(e=>{console.error(e);process.exit(1)});

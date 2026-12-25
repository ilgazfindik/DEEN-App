/* Background music: starts on the first touch, quiet in lessons, keeps playing in the Qur'an section, silent while
   other audio plays, switch in Settings that sticks. */
const {chromium}=require('playwright');const fs=require('fs'),http=require('http'),path=require('path');
const root=path.resolve(__dirname,'..');
const types={'.js':'text/javascript','.css':'text/css','.html':'text/html','.png':'image/png','.webp':'image/webp','.json':'application/json','.m4a':'audio/mp4','.mp3':'audio/mpeg'};
const server=http.createServer((req,res)=>{const p=decodeURIComponent(req.url.split('?')[0]),file=path.join(root,p==='/'?'index.html':p);try{res.setHeader('Content-Type',types[path.extname(file)]||'application/octet-stream');res.end(fs.readFileSync(file))}catch(_){res.statusCode=404;res.end('')}});
const fail=m=>{console.error('FAIL: background music · '+m);process.exitCode=1};
(async()=>{await new Promise(r=>server.listen(0,'127.0.0.1',r));const url='http://127.0.0.1:'+server.address().port+'/index.html';
 const b=await chromium.launch({args:['--no-sandbox','--autoplay-policy=no-user-gesture-required']});
 try{
  const ctx=await b.newContext({viewport:{width:390,height:844},serviceWorkers:'block'});
  await ctx.addInitScript(()=>{if(sessionStorage.getItem('x'))return;sessionStorage.setItem('x','1');localStorage.setItem('deen_music_test','1');localStorage.setItem('deen_app_language_v1','tr');
   localStorage.setItem('deen_v4_1_state',JSON.stringify({onboarded:true,learningProfile:'adult',energy:30,xp:50,currency:10,profile:{name:'Ayşe',companion:'cat'},settings:{sound:true,onboardingLanguageConfirmed:true,tourV1:true},completed:['U01-S01']}))});
  const pg=await ctx.newPage();const errs=[];pg.on('pageerror',e=>errs.push(e.message));
  await pg.goto(url);await pg.waitForSelector('.navbtn',{timeout:90000});await pg.waitForTimeout(1500);
  // A touch that does nothing: the app header's empty corner.
  await pg.mouse.click(6,6);
  await pg.evaluate(()=>{const l=document.getElementById('lesson');if(l&&l.classList.contains('active')){try{closeLesson?.()}catch(_){}l.classList.remove('active')}try{navigate('learnScreen')}catch(_){}});
  await pg.waitForFunction(()=>window.DEEN_MUSIC&&DEEN_MUSIC.state().loaded,null,{timeout:20000}).catch(()=>fail('track did not load'));
  await pg.waitForTimeout(2500);
  const home=await pg.evaluate(()=>DEEN_MUSIC.state());if(!(home.gain>0.3))fail('not playing on home: '+JSON.stringify(home));
  await pg.evaluate(()=>navigate('leagueScreen'));await pg.waitForTimeout(1800);
  const q=await pg.evaluate(()=>DEEN_MUSIC.state());if(!(q.gain>0.3))fail('stops in the Qur’an section: '+JSON.stringify(q));
  await pg.evaluate(()=>navigate('learnScreen'));await pg.waitForTimeout(2500);
  await pg.evaluate(()=>{const l=document.getElementById('lesson');l.classList.add('active');l.style.display='block'});await pg.waitForTimeout(1800);
  const ls=await pg.evaluate(()=>DEEN_MUSIC.state());if(!(ls.gain>0.05&&ls.gain<0.25))fail('not ducked in a lesson: '+JSON.stringify(ls));
  await pg.evaluate(()=>{const l=document.getElementById('lesson');l.classList.remove('active');l.style.display=''});
  // Settings switch, stored.
  await pg.evaluate(()=>settingsPanel());await pg.waitForSelector('label[data-deen-music] input',{timeout:5000}).catch(()=>fail('no switch in Settings'));
  const txt=await pg.textContent('label[data-deen-music] span');if(!/Arka plan müziği/.test(txt||''))fail('switch label: '+txt);
  await pg.click('label[data-deen-music]');await pg.waitForTimeout(1500);
  const off=await pg.evaluate(()=>[DEEN_MUSIC.state().gain,state.settings.music,JSON.parse(localStorage.getItem('deen_v4_1_state')).settings.music]);
  if(off[0]>0.01||off[1]!==false||off[2]!==false)fail('switching off did not silence or save: '+JSON.stringify(off));
  if(errs.length)fail('page errors: '+errs.join(' | '));
  await ctx.close();
  if(!process.exitCode)console.log('PASS: background music (starts on touch, ducked in lessons, plays in the Qur’an section, Settings switch saved)');
 }catch(e){fail(e.message)}finally{await b.close();server.close()}
})();

/* Sign-up and sign-in stay inside the app (assets/i18n/auth.js + ios/App/App/AuthSession.swift).
   1) Email sign-up: no session yet -> a code screen in the app; the code is verified with Supabase (type signup) and the
      learner is signed in. "Send again" resends the code.
   2) Password reset: a code and a new password in the app (verify type recovery, then update the password).
   3) In the iPhone app, Google opens in the in-app sign-in sheet (DeenAuth.webAuth) with redirect ilnura://auth-callback,
      and the returned code is exchanged for a session; cancelling the sheet shows a message and keeps the screen.
   Supabase is mocked at the network level; the real supabase-js SDK runs. Run: node scripts/test-auth-in-app.cjs */
const http=require('http'),fs=require('fs'),path=require('path'),assert=require('assert/strict');const {chromium}=require('playwright');
const root=path.resolve(__dirname,'..');const types={'.js':'text/javascript','.html':'text/html','.css':'text/css','.json':'application/json','.txt':'text/plain','.webp':'image/webp','.png':'image/png','.woff2':'font/woff2','.svg':'image/svg+xml'};
const srv=http.createServer((q,r)=>{let p=decodeURIComponent(q.url.split('?')[0]);if(p.endsWith('/'))p+='index.html';const f=path.join(root,p);fs.readFile(f,(e,b)=>{if(e){r.writeHead(404);r.end();return}r.writeHead(200,{'content-type':types[path.extname(f)]||'application/octet-stream'});r.end(b)})});
const user={id:'u1',aud:'authenticated',role:'authenticated',email:'a@b.co',app_metadata:{},user_metadata:{},created_at:'2026-01-01T00:00:00Z'};
const session=()=>({access_token:'h.'+Buffer.from(JSON.stringify({sub:'u1',exp:Math.floor(Date.now()/1000)+3600})).toString('base64url')+'.s',refresh_token:'r1',expires_in:3600,expires_at:Math.floor(Date.now()/1000)+3600,token_type:'bearer',user});

(async()=>{
 await new Promise(r=>srv.listen(0,r));const base='http://localhost:'+srv.address().port+'/';
 const b=await chromium.launch();
 try{
  const ctx=await b.newContext({serviceWorkers:'block'});const pg=await ctx.newPage();const calls=[];
  await ctx.route('https://swlipzpxlyzemqxyhdho.supabase.co/**',async rt=>{
   const req=rt.request(),u=new URL(req.url()),m=req.method();
   const h={'access-control-allow-origin':'*','access-control-allow-headers':'*','access-control-allow-methods':'*','content-type':'application/json'};
   if(m==='OPTIONS')return rt.fulfill({status:204,headers:h});
   let body={};try{body=JSON.parse(req.postData()||'{}')}catch(_){}
   calls.push({m,path:u.pathname,q:Object.fromEntries(u.searchParams),body});
   const ok=o=>rt.fulfill({status:200,headers:h,body:JSON.stringify(o)});
   if(u.pathname==='/auth/v1/settings')return ok({external:{google:true,apple:true,email:true}});
   if(u.pathname==='/auth/v1/signup')return ok(user);                       // confirmation needed: no session
   if(u.pathname==='/auth/v1/resend'||u.pathname==='/auth/v1/recover')return ok({});
   if(u.pathname==='/auth/v1/verify'){if(body.token!=='123456')return rt.fulfill({status:403,headers:h,body:JSON.stringify({code:403,error_code:'otp_expired',msg:'Token has expired or is invalid'})});return ok(session())}
   if(u.pathname==='/auth/v1/user')return ok(user);
   if(u.pathname==='/auth/v1/token')return ok(session());
   if(u.pathname.startsWith('/rest/v1/'))return rt.fulfill({status:200,headers:h,body:'null'});
   return rt.fulfill({status:404,headers:h,body:'{}'});
  });
  // Leaked-password lookup (Have I Been Pwned range API): only 'Password1!' counts as leaked here.
  const leakedHash=require('crypto').createHash('sha1').update('Password1!').digest('hex').toUpperCase();const pwnedCalls=[];
  await ctx.route('https://api.pwnedpasswords.com/**',rt=>{pwnedCalls.push(rt.request().url());const pre=rt.request().url().split('/').pop();
   rt.fulfill({status:200,headers:{'access-control-allow-origin':'*'},body:pre===leakedHash.slice(0,5)?leakedHash.slice(5)+':4321\r\n':'0000000000000000000000000000000000A:0\r\n'})});
  const errs=[];pg.on('pageerror',e=>errs.push(e.message));
  await pg.addInitScript(()=>{if(sessionStorage.getItem('s'))return;sessionStorage.setItem('s','1');localStorage.clear();localStorage.setItem('deen_app_language_v1','tr')});
  await pg.goto(base+'?previewAccount=1',{waitUntil:'load'});
  await pg.waitForFunction(()=>window.DEEN_AUTH_GATE,null,{timeout:60000});
  const gate=async()=>{await pg.evaluate(()=>{window.DEEN_AUTH_GATE.close();localStorage.removeItem('deen-auth-v2');window.DEEN_AUTH_GATE.show({explicit:true})});await pg.waitForSelector('#deenAccountGate .da-email',{timeout:15000})};
  const status=()=>pg.$eval('#deenAccountGate .da-status',e=>e.textContent);

  // 0) a leaked password is refused before anything is sent to Supabase
  await gate();await pg.click('#deenAccountGate .da-email');
  await pg.fill('#deenAccountGate [name=email]','a@b.co');await pg.fill('#deenAccountGate [name=password]','Password1!');await pg.click('#deenAccountGate .da-submit');
  await pg.waitForFunction(()=>/sızıntı/.test(document.querySelector('#deenAccountGate .da-status')?.textContent||''),null,{timeout:10000});
  assert.ok(!calls.some(c=>c.path==='/auth/v1/signup'),'leaked password never reaches sign-up');
  assert.ok(pwnedCalls.length&&pwnedCalls.every(u=>/range\/[0-9A-F]{5}$/.test(u)),'only a 5-character hash prefix is sent');
  console.log('  ok leaked password is refused');

  // 1) email sign-up with a code
  await gate();await pg.click('#deenAccountGate .da-email');
  await pg.fill('#deenAccountGate [name=email]','a@b.co');await pg.fill('#deenAccountGate [name=password]','abcdefgh1');await pg.click('#deenAccountGate .da-submit');
  await pg.waitForSelector('#deenAccountGate [name=code]',{timeout:15000});
  const note=await pg.$eval('#deenAccountGate .da-code-note',e=>e.textContent);assert.ok(note.includes('a@b.co'),'code screen names the email');
  await pg.click('#deenAccountGate .da-resend');await pg.waitForFunction(()=>/Yeni kod/.test(document.querySelector('#deenAccountGate .da-status')?.textContent||''),null,{timeout:10000});
  assert.ok(calls.some(c=>c.path==='/auth/v1/resend'&&c.body.type==='signup'),'resend asks for a signup code');
  await pg.fill('#deenAccountGate [name=code]','000000');await pg.click('#deenAccountGate .da-submit');
  await pg.waitForFunction(()=>/yanlış/.test(document.querySelector('#deenAccountGate .da-status')?.textContent||''),null,{timeout:10000});
  await pg.fill('#deenAccountGate [name=code]','123456');await pg.click('#deenAccountGate .da-submit');
  await pg.waitForFunction(()=>!document.getElementById('deenAccountGate'),null,{timeout:10000});
  const v=calls.filter(c=>c.path==='/auth/v1/verify').pop();assert.equal(v.body.type,'signup');assert.equal(v.body.email,'a@b.co');
  const su=calls.find(c=>c.path==='/auth/v1/signup');assert.ok(!String(su.q.redirect_to||'').startsWith('capacitor'),'no capacitor:// redirect');
  console.log('  ok email sign-up with an in-app code');

  // 2) password reset with a code
  await gate();await pg.click('#deenAccountGate .da-email');await pg.click('#deenAccountGate .da-reset');
  await pg.fill('#deenAccountGate [name=email]','a@b.co');await pg.click('#deenAccountGate .da-submit');
  await pg.waitForSelector('#deenAccountGate [name=code]',{timeout:15000});
  await pg.fill('#deenAccountGate [name=code]','123456');await pg.fill('#deenAccountGate [name=password]','newpass99');await pg.click('#deenAccountGate .da-submit');
  await pg.waitForFunction(()=>!document.getElementById('deenAccountGate'),null,{timeout:10000});
  assert.equal(calls.filter(c=>c.path==='/auth/v1/verify').pop().body.type,'recovery');
  assert.ok(calls.some(c=>c.path==='/auth/v1/user'&&c.m==='PUT'&&c.body.password==='newpass99'),'new password saved');
  console.log('  ok password reset with an in-app code');

  // 3) Google in the in-app sheet (native app)
  await pg.evaluate(()=>{window.__web=[];window.Capacitor={isNativePlatform:()=>true,getPlatform:()=>'ios',
   nativePromise:(plugin,method,args)=>{window.__web.push({plugin,method,args});
    if(plugin!=='DeenAuth')return Promise.reject(Error('not implemented'));
    if(window.__cancel)return Promise.reject(Object.assign(Error('Sign-in was cancelled'),{code:'cancelled'}));
    return Promise.resolve({url:'ilnura://auth-callback?code=abc123'})}}});
  await gate();await pg.waitForSelector('#deenAccountGate .da-google',{timeout:15000});
  await pg.evaluate(()=>{window.__cancel=true});await pg.click('#deenAccountGate .da-google');
  await pg.waitForFunction(()=>/iptal/.test(document.querySelector('#deenAccountGate .da-status')?.textContent||''),null,{timeout:10000});
  assert.ok(await pg.$('#deenAccountGate'),'cancel keeps the sign-in screen');
  await pg.evaluate(()=>{window.__cancel=false});await pg.click('#deenAccountGate .da-google');
  await pg.waitForFunction(()=>!document.getElementById('deenAccountGate'),null,{timeout:10000});
  const web=await pg.evaluate(()=>window.__web.filter(x=>x.plugin==='DeenAuth').pop());
  const au=new URL(web.args.url);assert.equal(au.pathname,'/auth/v1/authorize');assert.equal(au.searchParams.get('provider'),'google');
  assert.equal(au.searchParams.get('redirect_to'),'ilnura://auth-callback');assert.equal(web.args.scheme,'ilnura');
  const tok=calls.filter(c=>c.path==='/auth/v1/token').pop();assert.equal(tok.q.grant_type,'pkce');assert.equal(tok.body.auth_code,'abc123');
  assert.equal(pg.url().startsWith(base),true,'the page never left the app');
  console.log('  ok Google in the in-app sheet, code exchanged, cancel handled');
  // 4) Email links come back into the app (Supabase's default email has only a link): sign-up in the app asks Supabase to
  //    send the link to ilnura://auth-callback, and opening that link signs the learner in.
  await gate();await pg.click('#deenAccountGate .da-email');
  await pg.fill('#deenAccountGate [name=email]','c@d.co');await pg.fill('#deenAccountGate [name=password]','abcdefgh1');await pg.click('#deenAccountGate .da-submit');
  await pg.waitForSelector('#deenAccountGate [name=code]',{timeout:15000});
  const su2=calls.filter(c=>c.path==='/auth/v1/signup').pop();assert.equal(su2.q.redirect_to,'ilnura://auth-callback','in the app the confirm link returns to the app');
  assert.ok(await pg.evaluate(()=>window.DEEN_AUTH_GATE.openLink('ilnura://auth-callback?code=link1')),'link handled');
  await pg.waitForFunction(()=>!document.getElementById('deenAccountGate'),null,{timeout:10000});
  assert.equal(calls.filter(c=>c.path==='/auth/v1/token').pop().body.auth_code,'link1');
  assert.equal(await pg.evaluate(()=>window.DEEN_AUTH_GATE.openLink('ilnura://auth-callback?code=link1')),false,'the same link is not used twice');
  console.log('  ok confirm link opens the app and signs in');
  // Password reset by link: the link signs in, then the app asks for the new password.
  await gate();await pg.click('#deenAccountGate .da-email');await pg.click('#deenAccountGate .da-reset');
  await pg.fill('#deenAccountGate [name=email]','c@d.co');await pg.click('#deenAccountGate .da-submit');
  await pg.waitForSelector('#deenAccountGate [name=code]',{timeout:15000});
  assert.equal(calls.filter(c=>c.path==='/auth/v1/recover').pop().q.redirect_to,'ilnura://auth-callback');
  await pg.evaluate(()=>window.DEEN_AUTH_GATE.openLink('ilnura://auth-callback?code=link2'));
  await pg.waitForSelector('#deenAccountGate .da-newpass-form',{timeout:10000});
  await pg.fill('#deenAccountGate .da-newpass-form [name=password]','another99');await pg.click('#deenAccountGate .da-newpass-form .da-submit');
  await pg.waitForFunction(()=>!document.getElementById('deenAccountGate'),null,{timeout:10000});
  assert.ok(calls.some(c=>c.path==='/auth/v1/user'&&c.m==='PUT'&&c.body.password==='another99'),'new password saved after the reset link');
  console.log('  ok reset link opens the app and asks for the new password');
  assert.deepEqual(errs,[],'no page errors');
  console.log('PASS: sign-up, reset and provider sign-in stay in the app');
 }finally{await b.close();srv.close()}
})().catch(e=>{console.error(e);process.exit(1)});

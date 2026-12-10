// Temporary probe: scroll each tab in WebKit (iPhone 13 profile) and report frame times, with style variants.
const {webkit,devices}=require('playwright'),http=require('node:http'),fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..');const state=JSON.parse(fs.readFileSync(path.join(__dirname,'state.json'),'utf8'));
const mime={'.html':'text/html','.js':'text/javascript','.json':'application/json','.css':'text/css','.txt':'text/plain','.svg':'image/svg+xml','.woff2':'font/woff2','.webp':'image/webp','.png':'image/png','.avif':'image/avif','.mp3':'audio/mpeg','.jpg':'image/jpeg'};
const server=http.createServer((q,r)=>{let p=path.join(root,decodeURIComponent(q.url.split('?')[0]));if(p.endsWith('/'))p+='index.html';fs.readFile(p,(e,b)=>{if(e){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':mime[path.extname(p)]||'application/octet-stream'});r.end(b)})});
const VARIANTS={
 base:'',
 noBackdropAll:'*,*::before,*::after{-webkit-backdrop-filter:none!important;backdrop-filter:none!important}',
 noBgAll:'html,body,#phone,.screen,.screen *,html::before,html::after,body::before,body::after,#phone::before,#phone::after,.screen::before,.screen::after{background-image:none!important}',
 noPseudoPattern:'html::before,html::after,body::before,body::after,#phone::before,#phone::after,.screen::before,.screen::after{display:none!important}',
 noFilterAll:'*,*::before,*::after{filter:none!important}',
 noShadowAll:'*,*::before,*::after{box-shadow:none!important;text-shadow:none!important}',
 allOff:'*,*::before,*::after{-webkit-backdrop-filter:none!important;backdrop-filter:none!important;filter:none!important;box-shadow:none!important;text-shadow:none!important;background-image:none!important;animation:none!important}',
};
(async()=>{
 await new Promise(r=>server.listen(0,r));const url='http://127.0.0.1:'+server.address().port;
 const b=await webkit.launch();
 const results=[];
 for(const [vname,css] of Object.entries(VARIANTS)){
  const ctx=await b.newContext({...devices['iPhone 13'],serviceWorkers:'block'});
  await ctx.addInitScript(st=>{try{if(!localStorage.getItem('deen_v4_1_state'))for(const[k,v]of Object.entries(st))localStorage.setItem(k,v)}catch(_){}},state);
  const pg=await ctx.newPage();const errs=[];pg.on('pageerror',e=>errs.push(e.message));
  await pg.goto(url+'/index.html');await pg.waitForTimeout(9000);
  if(css)await pg.addStyleTag({content:css});
  for(const scr of ['profileScreen','marketScreen']){
   await pg.evaluate(s=>document.querySelector('nav.bottomnav button[data-screen="'+s+'"]')?.click(),scr);await pg.waitForTimeout(2500);
   const r=await pg.evaluate(async scr=>{
    const sc=document.getElementById(scr);let el=null;for(const e of [sc,...sc.querySelectorAll('*')]){const cs=getComputedStyle(e);if(/(auto|scroll)/.test(cs.overflowY)&&e.scrollHeight>e.clientHeight+50){el=e;break}}
    if(!el)return {err:'no scroller'};el.scrollTop=0;await new Promise(r=>setTimeout(r,300));
    const ts=[];let last=performance.now();const max=el.scrollHeight-el.clientHeight;
    for(let i=0;i<150&&el.scrollTop<max-2;i++){el.scrollTop+=22;await new Promise(r=>requestAnimationFrame(r));const n=performance.now();ts.push(n-last);last=n}
    const idle=[];last=performance.now();for(let i=0;i<60;i++){await new Promise(r=>requestAnimationFrame(r));const n=performance.now();idle.push(n-last);last=n}
    const st=a=>{const s=[...a].sort((x,y)=>x-y);return {n:a.length,avg:+(a.reduce((p,c)=>p+c,0)/a.length).toFixed(1),p90:+s[Math.floor(s.length*.9)].toFixed(1),max:+s[s.length-1].toFixed(1),slow:a.filter(x=>x>34).length}};
    return {scroller:el.id||String(el.className).slice(0,30),h:el.scrollHeight,scroll:st(ts),idle:st(idle),anims:document.getAnimations().length};
   },scr);
   results.push({variant:vname,screen:scr,...r});console.log(JSON.stringify({variant:vname,screen:scr,...r}));
  }
  if(errs.length)console.log('ERR',vname,errs.slice(0,3).join(' | '));
  if(vname==='base'){await pg.evaluate(()=>document.querySelector('nav.bottomnav button[data-screen="profileScreen"]').click());await pg.waitForTimeout(2000);await pg.screenshot({path:path.join(__dirname,'profile.png')})}
  await ctx.close();
 }
 await b.close();server.close();
})().catch(e=>{console.error(e);process.exit(1)});

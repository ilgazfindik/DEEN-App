/* Every line the app speaks, per language: speaker, the text on screen and what the recording says.
   Used by scripts/test-voices.cjs (is each line recorded?) and when lines are recorded again. */
'use strict';
global.window=global;global.addEventListener=()=>{};global.document={addEventListener(){},readyState:'loading',querySelector(){return null},documentElement:{},baseURI:'http://a/'};global.localStorage={getItem(){return null},setItem(){}};global.matchMedia=()=>({matches:true});
const F=require('node:fs');process.chdir(require('node:path').join(__dirname,'..'));for(const f of ['city-life','city-extra','city-story','city-more','city-live','city-world','city-biz','city-puzzle','kulliye'])try{(0,eval)(F.readFileSync('assets/design/'+f+'.js','utf8'))}catch(e){}
const L=['tr','en','de','fr','ar'],STORY=DEEN_CITY_STORY,EX=DEEN_CITY_EXTRA;
const src1=F.readFileSync('src/features/onboarding/0132-deen-v998-premium-onboarding-js.js','utf8'),loc=F.readFileSync('assets/i18n/locale.js','utf8'),home=F.readFileSync('assets/design/home.js','utf8');
const T=eval('('+home.match(/ const T=(\{\n  tr:\{hi:[\s\S]*?\n \});/)[1]+')'),PET=eval('('+home.match(/const PET=(\{.*?\}\});/)[1]+')');
const lang=l=>{const m=loc.match(new RegExp('^ '+l+':\\{.*$','m'))[0];return k=>(m.match(new RegExp('[{,]'+k+":'((?:[^'\\\\]|\\\\.)*)'"))||[])[1]};
const out=[];const add=(l,who,text,say)=>{text=String(text||'').trim();if(!text)return;if(!out.some(x=>x.l===l&&x.who===who&&x.key===text))out.push({l,who,key:text,say:(say||text).replace(/[“”«»„"]/g,'').replace(/\s+([!?:;])/g,'$1').trim()})};
const MALE={tr:['lion','eagle','wolf'],en:['lion','eagle','wolf'],de:['lion','eagle','wolf'],fr:['lion','eagle','wolf','cat'],ar:['lion','eagle','wolf','cat']};
for(const l of L){
 for(const [id,[n,t]] of Object.entries(EX.names[l]))add(l,id,t);
 const W=STORY.words[l];for(const c of W.c)for(const st of c.s){const rest=st.slice(1);let q=null;for(const r of rest){if(!Array.isArray(r))continue;const isLine=/^(sahaf|ev|saat|firin|aktar|kervan|rasat|balikci|fener|umut|sifa|medrese|gul|kiraat)$/.test(r[0]);if(isLine){q=r[0];add(l,r[0],r[1])}else if(q)add(l,q,r[1])}}
 for(const m of W.mem)add(l,'saat',m);for(const w of ['kervan','ev','rasat','balikci'])add(l,w,W.yes);
 for(const s of DEEN_CITY_LIFE.say[l]){add(l,'yolcuE',s);add(l,'yolcuK',s)}
 for(const s of DEEN_CITY_PLUS.words[l].mani)add(l,'davul',s);
 DEEN_CITY_LIVE.words[l].eidGo.forEach((s,i)=>add(l,i%2?'yolcuE':'yolcuK',s));
 const t=lang(l),h=T[l];
 for(const g of ['rehberE','rehberK']){for(const k of ['stats','crown','card','nav','go','cPick','cCheck','cGood','cBad','cDone','chestSay'])add(l,g,h[k]);
  for(const r of ['prayer','quran','faith','child'])add(l,g,t('meetGoal_'+r));}
 for(const p of Object.keys(PET[l])){const g=MALE[l].includes(p)?'rehberE':'rehberK';
  add(l,g,'@meet:'+p,t('meetSay').replace(/[ ]*\{name\}[ ]*/,'').replace('{pet}',t(p)));
  add(l,g,'@tour:'+p,h.hi('',PET[l][p]).replace(/ (?=[,،])/,'').replace(/^([^,،]+)[,،]/,'$1!'))}}
module.exports=out;
if(require.main===module)for(const l of L){const o=out.filter(x=>x.l===l);console.log(l,o.length,'lines',o.reduce((a,x)=>a+x.say.length,0),'characters')}

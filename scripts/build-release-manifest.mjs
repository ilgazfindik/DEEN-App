// Exact content hashes are embedded in the loader so an old index cannot execute new segments.
import {readFileSync,writeFileSync,readdirSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';
const root=fileURLToPath(new URL('../',import.meta.url));
const hashes=Array.from({length:67},(_,i)=>createHash('sha256').update(readFileSync(root+'release/v9.9.3-direct/segment-'+String(i).padStart(2,'0')+'.txt')).digest('hex'));
const file=root+'index.html',source=readFileSync(file,'utf8');
// Names with a folder (design/…) live under assets/, the rest under assets/i18n/ — same rule as loadAsset().
const assets=Object.fromEntries(['locale.js','locale.css','content.js','content-support.json','boot.js','boot.css','auth.js','auth.css','english-ui.js','premium-offer.js','premium-offer.css','premium-hub.js','premium-hub.css','quran-arabic-paths.js','quran-arabic-paths.css','quran-arabic-letters.js','quran-arabic-letter-audio.js','quran-arabic-questions-v2.js','quran-arabic-questions-pack-a.js','quran-arabic-questions-pack-b.js','quran-arabic-harakat.js','quran-arabic-questions-pack-c.js','quran-arabic-reading.js','quran-arabic-questions-pack-d.js','quran-arabic-words.js','quran-arabic-questions-pack-e.js','quran-arabic-listening.js','quran-arabic-meaning.js','quran-arabic-phrases.js','quran-arabic-patterns.js','quran-arabic-questions-pack-f.js','quran-arabic-mastery.js','quran-arabic-daily.js','quran-arabic-adaptive.js','quran-arabic-foundation-review.js','quran-arabic-checkpoint.js','quran-arabic-remediation.js','quran-arabic-weekly.js','quran-arabic-weekly-goals.js','design/deen-ds.css','design/home.css','design/home.js','design/review.css','design/review.js','design/profile.css','design/profile.js','design/quran.css','design/quran.js','design/makharij.js','design/lesson.css','design/lesson.js','design/motion.css','design/motion.js','design/sound.js','design/brand.js','design/onboarding.css','design/onboarding.js','design/arabic-cards.css','design/arabic-cards.js','design/arabic-marks.js','design/arabic-forms.js','design/arabic-review.js','quran/surah-pack.js','learn/extra-questions.js','learn/units-plus.js','design/legal.js','design/account.js','design/streak.js','design/tomorrow.js','design/quran-path.js','design/companions.js','design/admin-test.js','design/market.css','design/market.js','design/notify.css','design/notify.js','design/subscribe.css','design/subscribe.js','design/settings.css','design/settings.js'].map(name=>[name,createHash('sha256').update(readFileSync(root+'assets/'+(name.includes('/')?name:'i18n/'+name))).digest('hex')]));
// Locale game-UI scripts are pinned inline next to their language branch in the loader.
const pinLocale=(text,lang)=>{const hash=createHash('sha256').update(readFileSync(root+'assets/i18n/'+lang+'/runtime-ui.js')).digest('hex');return text.replace(new RegExp("if\\(actual!=='[0-9a-f]{64}'\\)throw Error\\('"+lang.toUpperCase()+"_UI_INTEGRITY_FAILED'\\)"),"if(actual!=='"+hash+"')throw Error('"+lang.toUpperCase()+"_UI_INTEGRITY_FAILED')")};
const built=pinLocale(pinLocale(source,'fr'),'de').replace(/\/\* DEEN_HASHES_START \*\/[\s\S]*?\/\* DEEN_HASHES_END \*\//,'/* DEEN_HASHES_START */'+JSON.stringify(hashes)+'/* DEEN_HASHES_END */').replace(/\/\* DEEN_ASSET_HASHES_START \*\/[\s\S]*?\/\* DEEN_ASSET_HASHES_END \*\//,'/* DEEN_ASSET_HASHES_START */'+JSON.stringify(assets)+'/* DEEN_ASSET_HASHES_END */');
// Release id. The offline worker (sw.js) answers every request that carries ?v=<BUILD> from its cache, so a segment or
// asset that changes under an unchanged BUILD reaches returning users as the old copy and fails its hash check. BUILD is
// therefore '<label>-<digest>': the label is free text you may change by hand, the digest (12 hex) is written here from the
// segments, every file under assets/ and sw.js. Any change to those files gives a new BUILD, so the old worker is retired.
const sha=b=>createHash('sha256').update(b).digest('hex');
const walk=dir=>readdirSync(root+dir,{withFileTypes:true}).filter(e=>!e.name.startsWith('.')).sort((a,b)=>a.name<b.name?-1:a.name>b.name?1:0).flatMap(e=>e.isDirectory()?walk(dir+'/'+e.name):[dir+'/'+e.name]);
const tracked=[...walk('assets'),'sw.js'].map(rel=>[rel,sha(readFileSync(root+rel))]);
const digest=sha(JSON.stringify({segments:hashes,files:tracked})).slice(0,12);
const buildRe=/const BUILD='([A-Za-z0-9_-]+)';/;
const buildMatch=source.match(buildRe);
if(!buildMatch||source.split(buildMatch[0]).length!==2)throw Error("index.html must hold exactly one const BUILD='…';");
const label=buildMatch[1].replace(/-[0-9a-f]{12}$/,'');
const buildId=label+'-'+digest;
if(!/^[a-zA-Z0-9_-]{8,80}$/.test(buildId))throw Error('BUILD "'+buildId+'" must be 8-80 letters, digits, - or _ (sw.js rejects anything else)');
const final=built.replace(buildRe,"const BUILD='"+buildId+"';");
if(process.argv.includes('--check')){
 if(source!==final){
  if(source===built)throw Error('Release BUILD is stale: index.html has '+buildMatch[1]+', the files give '+buildId+'. A changed segment or asset needs a new BUILD, or returning users get the old copy from the offline worker. Run node scripts/build-release-manifest.mjs');
  const assetMatch=source.match(/\/\* DEEN_ASSET_HASHES_START \*\/([\s\S]*?)\/\* DEEN_ASSET_HASHES_END \*\//);
  const segMatch=source.match(/\/\* DEEN_HASHES_START \*\/([\s\S]*?)\/\* DEEN_HASHES_END \*\//);
  const priorAssets=assetMatch?JSON.parse(assetMatch[1]):{};
  const priorSegments=segMatch?JSON.parse(segMatch[1]):[];
  const changedAssets=Object.keys(assets).filter(key=>priorAssets[key]!==assets[key]);
  const changedSegments=hashes.map((value,i)=>priorSegments[i]!==value?i:null).filter(i=>i!==null);
  const changedLocales=['fr','de'].filter(lang=>pinLocale(source,lang)!==source);
  throw Error('Release hashes are stale: assets='+JSON.stringify(changedAssets)+', segments='+JSON.stringify(changedSegments)+', locales='+JSON.stringify(changedLocales)+'. Run node scripts/build-release-manifest.mjs');
 }
 console.log('PASS: 67 segment, '+Object.keys(assets).length+' startup asset and 2 locale UI hashes; BUILD '+buildId+' matches '+tracked.length+' files');
}else{writeFileSync(file,final);console.log('BUILD '+buildId)}

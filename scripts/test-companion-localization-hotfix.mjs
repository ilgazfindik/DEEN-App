import assert from 'node:assert/strict';
import vm from 'node:vm';
import {blockText,releaseHtml} from './lib/release-source.mjs';
// The picker source; that the release segments match src/ and their hashes are current is checked by
// build-release.mjs --check and build-release-manifest.mjs --check.
const source=blockText('deen-v994-animal-companion-js');
assert(source,'Companion picker script missing');
assert(releaseHtml().includes('<script id="deen-v994-animal-companion-js">'+source+'</script>'),'Companion picker missing from the release');
function checkPicker(translator,expected){
 let html='';
 const ctx={
  state:{profile:{companion:'owl'},onboarded:false},
  window:{DEEN_I18N:translator?{t:translator}:undefined},
  document:{readyState:'loading',addEventListener(){},getElementById(){return null}},
  sheet:(title,body)=>{html=body;assert(title)},
  setTimeout(){},
 };
 vm.runInNewContext(source,ctx,{timeout:2500});
 assert.equal(typeof ctx.window.DEEN_COMPANION?.open,'function');
 assert.equal(ctx.window.DEEN_COMPANION.open('profile'),true);
 assert(html.includes(expected),'Companion selector failed to localize/fallback');
 assert(html.includes('v994-animal-card selected'),'Selected companion missing');
}
checkPicker(key=>({owl:'Eule',owlTrait:'Weisheit'})[key]||key,'Eule');
checkPicker(null,'Baykuş');
console.log(JSON.stringify({passed:true,translated_picker:true,early_boot_fallback:true}));

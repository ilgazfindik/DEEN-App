// The app can be installed: manifest, icons of the right size, and the tags in both the loader and the assembled page.
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {releaseHtml} from './lib/release-source.mjs';
const m=JSON.parse(readFileSync('manifest.webmanifest','utf8'));
assert(m.name&&m.short_name&&m.start_url&&m.scope&&m.display==='standalone','manifest basics');
assert(/^#[0-9a-f]{6}$/i.test(m.theme_color)&&/^#[0-9a-f]{6}$/i.test(m.background_color),'colours');
const png=f=>{const b=readFileSync(f);assert.equal(b.subarray(1,4).toString(),'PNG',f+' is a PNG');return [b.readUInt32BE(16),b.readUInt32BE(20)]};
const need={'192x192':false,'512x512':false,maskable:false};
for(const i of m.icons){const [w,h]=png(i.src);assert.equal(w+'x'+h,i.sizes,i.src+' is '+i.sizes);if(i.purpose==='maskable')need.maskable=true;else need[i.sizes]=true}
assert(need['192x192']&&need['512x512']&&need.maskable,'192, 512 and a maskable icon');
assert.deepEqual(png('assets/icons/apple-touch-icon.png'),[180,180],'apple touch icon is 180x180');
const tags=['rel="manifest" href="./manifest.webmanifest"','rel="apple-touch-icon"','name="theme-color"','name="apple-mobile-web-app-capable"'];
for(const [f,s] of [['index.html',readFileSync('index.html','utf8')],['assembled page',releaseHtml()]])for(const t of tags)assert(s.includes(t),f+' has '+t);
// The offline worker refuses a release name shorter than 8 characters (sw.js: /^[a-zA-Z0-9_-]{8,80}$/), which silently disables offline use.
const build=readFileSync('index.html','utf8').match(/const BUILD='([^']*)'/)[1];
assert(/^[a-zA-Z0-9_-]{8,80}$/.test(build),'BUILD "'+build+'" must be 8-80 letters, digits, - or _ (the service worker rejects anything else)');
console.log('PWA ok:',m.icons.length,'icons, display',m.display);

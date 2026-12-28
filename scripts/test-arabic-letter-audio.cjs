#!/usr/bin/env node
'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const {createHash}=require('node:crypto');
const base=path.join(__dirname,'..');
const source=path.join(base,'assets','i18n');
let plays=0,pauses=0;const sounds=[];
class MockAudio{
 constructor(url){this.src=url;this.handlers={};sounds.push(this)}
 addEventListener(event,callback){this.handlers[event]=callback}
 play(){plays++;return Promise.resolve()}
 pause(){pauses++}
 removeAttribute(){this.src=''}
 load(){}
}
const window={addEventListener(){}};
const context={window,URL,location:{origin:'http://127.0.0.1:8765',hostname:'127.0.0.1'},
 document:{baseURI:'http://127.0.0.1:8765/DEEN-App/'},Audio:MockAudio};
vm.runInNewContext(fs.readFileSync(path.join(source,'quran-arabic-letters.js'),'utf8'),context);
vm.runInNewContext(fs.readFileSync(path.join(source,'quran-arabic-letter-audio.js'),'utf8'),context);
const audio=window.DEEN_ARABIC_LETTER_AUDIO;
const expected=Object.fromEntries(Array.from(window.DEEN_ARABIC_LETTERS.all).map(x=>[x.id,x.glyph]));
assert.equal(Object.keys(audio.records).length,28);
for(const [id,glyph] of Object.entries(expected)){
 const record=audio.records[id],file=path.join(base,record.file);
 assert.equal(record.glyph,glyph);
 assert.equal(window.DEEN_ARABIC_LETTERS.get(id).glyph,glyph);
 assert.match(record.file,/^assets\/quran\/audio\/arabic-learning\/v2\/letter-[a-z]+\.mp3$/);
 assert.equal(fs.existsSync(file),true,record.file+' missing');
 const bytes=fs.readFileSync(file);
 assert.equal(bytes.length,record.size);
 assert.ok(bytes.slice(0,3).toString()==='ID3'||(bytes[0]===255&&(bytes[1]&224)===224),'MP3 header');
 assert.equal(createHash('sha256').update(bytes).digest('hex'),record.sha256);
 assert.equal(record.rights,'owner-attested','creator rights declaration must be recorded');
 assert.equal(record.rightsEvidence,'owner-elevenlabs-paid-plan-2026-12-28');
 assert.equal(record.pronunciation,'creator-confirmed','Creator has confirmed the letter names');
 assert.equal(record.creatorConfirmation,'owner-listened-2026-12-28');
 assert.equal(audio.approved(id),false,'independent review remains pending');
 assert.equal(audio.available(id),true,'preview must be enabled');
 assert.equal(audio.hasClip(id),true);
}
assert.equal(audio.available('nope'),false);
assert.equal(audio.hasClip('nope'),false);
// Lesson syllables and words: every written form has its file, and a verse never gets this voice.
const listed=JSON.parse(fs.readFileSync(path.join(base,'assets/quran/audio/arabic-learning/v2/clips.json'),'utf8'));
for(const c of listed.clips)assert.equal(createHash('sha256').update(fs.readFileSync(path.join(base,'assets/quran/audio/arabic-learning/v2',c.id+'.mp3'))).digest('hex'),c.sha256,c.id);
assert.equal(Object.keys(audio.clips).length,29);
for(const glyph of Object.keys(audio.clips))assert.ok(fs.existsSync(path.join(base,audio.clipUrl(glyph))),glyph);
assert.equal(audio.clipUrl('قُلْ هُوَ ٱللَّهُ أَحَدٌ'),null);assert.equal(audio.clipUrl('toString'),null);
assert.equal(audio.pendingCount(),28,'Independent review must remain pending');
assert.equal(audio.creatorConfirmedCount(),28);
assert.equal(audio.previewCount(),28);
assert.equal(audio.play('qaf'),true);
assert.equal(plays,1);
assert.ok(sounds[0].src.endsWith('/DEEN-App/assets/quran/audio/arabic-learning/v2/letter-qaf.mp3'));
assert.equal(audio.play('kaf'),true);
assert.equal(plays,2);
assert.equal(pauses,1,'previous clip should stop before another starts');
audio.stop();
assert.equal(pauses,2);
// Production allows ONLY creator-confirmed previews. No independent-approval claim.
const productionWindow={addEventListener(){}};
const production={
 window:productionWindow,URL,
 location:{origin:'https://ilgazfindik.github.io',hostname:'ilgazfindik.github.io'},
 document:{baseURI:'https://ilgazfindik.github.io/DEEN-App/'},Audio:MockAudio
};
vm.runInNewContext(fs.readFileSync(path.join(source,'quran-arabic-letters.js'),'utf8'),production);
vm.runInNewContext(fs.readFileSync(path.join(source,'quran-arabic-letter-audio.js'),'utf8'),production);
const prod=productionWindow.DEEN_ARABIC_LETTER_AUDIO;
assert.equal(prod.previewCount(),28,'Creator-confirmed recordings are available on production');
assert.equal(prod.creatorConfirmedCount(),28);
assert.equal(prod.pendingCount(),28,'Do not falsely claim independent pronunciation review');
for(const id of Object.keys(expected)){
 assert.equal(prod.available(id),true,'Creator-confirmed preview should work in production: '+id);
 assert.equal(prod.approved(id),false,'Not independent phonetic approval: '+id);
}
assert.equal(prod.play('qaf'),true,'Production should play creator-confirmed qaf');
assert.equal(prod.play('kaf'),true,'Production should play creator-confirmed kaf');
assert.equal(prod.available('nope'),false);
assert.equal(prod.play('nope'),false);
assert.equal(plays,4,'Exactly 2 live preview attempts should start');
prod.stop();
console.log('PASS: 28/28 letters and 29 syllable/word forms, MP3+SHA, owner-confirmed production previews, independent review pending, one voice');

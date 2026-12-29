
(()=>{
if(window.__deenV10963QuranQuestionArena)return;window.__deenV10963QuranQuestionArena=true;
const BUILD='9278quranarena1';
const META={
 fatiha:{name:'Fâtiha',count:7},ikhlas:{name:'İhlâs',count:4},falaq:{name:'Felak',count:5},nas:{name:'Nâs',count:6},
 kafirun:{name:'Kâfirûn',count:6},nasr:{name:'Nasr',count:3},masad:{name:'Tebbet',count:5},fil:{name:'Fîl',count:5},
 quraysh:{name:'Kureyş',count:4},maun:{name:'Mâûn',count:7},sharh:{name:'İnşirah',count:8},tin:{name:'Tîn',count:8},
 bayyina:{name:'Beyyine',count:8},zilzal:{name:'Zilzâl',count:8},kawthar:{name:'Kevser',count:3},asr:{name:'Asr',count:3}
};
const IDS=Object.keys(META);
// The surahs added later live in the surah path (assets/design/quran-path.js), text and progress alike. What the learner has
// studied or finds hard comes from all of them; they have no recording per ayah, so they are never asked by ear.
const extra=()=>{try{return window.DEEN_QURAN_PATH?.extra?.()||[]}catch(_){return[]}};
const infoOf=id=>META[id]||extra().find(x=>x.id===id)||null;
const locale=()=>{try{return String(window.DEEN_APP_LOCALE?.get?.()||'tr').slice(0,2)}catch(_){return'tr'}};
function extraRows(ids){const out=[],code=locale();for(const s of extra())if(!ids||ids.has(s.id))for(const i of window.DEEN_QURAN_PATH.items(s.id,code))out.push({id:s.id,ayah:i.num,name:s.name,arabic:i.glyph,translation:i.name||'',ext:true});return out}
function extraStudied(){
 let p={};try{p=window.DEEN_QURAN_PATH?.extraProgress?.()||{}}catch(_){}
 const ids=new Set(Object.keys(p).map(k=>k.split(':')[0]));if(!ids.size)return[];
 return extraRows(ids).filter(r=>p[r.id+':'+r.ayah]).map(r=>({row:r,a:p[r.id+':'+r.ayah]}))
}
const everySurah=()=>A.scope==='weak'||A.scope==='learned';
const TYPES=['mixed','fill_blank','continuation','meaning','surah','audio','next_ayah','ayah_number'];
const LABEL={mixed:'Karışık',fill_blank:'Boşluk',continuation:'Devamı',meaning:'Meali Bul',surah:'Hangi Sure?',audio:'Sesi Bul',next_ayah:'Sonraki Ayet',ayah_number:'Ayet No'};
const SCOPES=['all','current','learned','weak'];
const SCOPE_LABEL={all:'Tüm 90 Ayet',current:'Bu Sure',learned:'Öğrendiklerim',weak:'Zayıf Ayetler'};
let A={scope:'all',type:'mixed',score:0,wrong:0,streak:0,total:0,q:null,answered:false,choice:null};
const esc=v=>String(v??'').replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]));
const shuffle=a=>{const o=[...a];for(let i=o.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[o[i],o[j]]=[o[j],o[i]]}return o};
const uniqBy=(a,key)=>{const s=new Set();return a.filter(x=>{const k=key(x);if(s.has(k))return false;s.add(k);return true})};
function qs(){try{return DEEN_QURAN?.ensureState?.()||state?.quranJourney||{}}catch(_){return state?.quranJourney||{}}}
function row(id,n){const r=DEEN_QURAN_CONTENT?.getAyah?.(id,Number(n));if(!r)return null;return{id,ayah:Number(n),name:META[id]?.name||id,arabic:String(r.arabic?.text||''),translation:String(window.DEEN_QURAN_LEARNING_TRANSLATION?.get?.(r)?.text||''),record:r}}
function allRows(){const out=[];for(const id of IDS)for(let n=1;n<=META[id].count;n++){const r=row(id,n);if(r?.arabic)out.push(r)}return out}
function learnedRows(){const q=qs(),out=[];for(const id of IDS){const s=q.progress?.surahs?.[id];for(let n=1;n<=META[id].count;n++)if(s?.ayahs?.[n]?.completedAt){const r=row(id,n);if(r)out.push(r)}}for(const x of extraStudied())if(x.a.completedAt)out.push(x.row);return out}
function weakRows(){
 const q=qs(),now=Date.now(),rows=[];
 const weigh=(r,a)=>{
   const wrong=Math.max(0,Number(a.wrongRecalls)||0),correct=Math.max(0,Number(a.correctRecalls)||0);
   const due=Date.parse(a.nextReviewAt||'');const overdue=Number.isFinite(due)&&due<=now?2:0;
   const mem=Math.max(0,Math.min(5,Number(a.memorizationLevel)||0));
   const attempts=wrong+correct,accuracy=attempts?correct/attempts:1; if(!attempts&&!mem&&!a.completedAt&&!a.nextReviewAt)return; /* never studied: not weak yet */
   const risk=wrong*3+overdue+(5-mem)*.55+(attempts>=2?(1-accuracy)*5:0);
   if(risk>1.5)rows.push({...r,risk});
 };
 for(const id of IDS){
  const s=q.progress?.surahs?.[id];
  for(let n=1;n<=META[id].count;n++){
   const r=row(id,n);if(!r)continue;
   weigh(r,s?.ayahs?.[n]||{});
  }
 }
 for(const x of extraStudied())weigh(x.row,x.a);
 rows.sort((a,b)=>b.risk-a.risk);return rows.slice(0,24)
}
function scopeRows(){
 if(A.scope==='weak'){const x=weakRows();if(x.length>=2)return x}
 if(A.scope==='learned'){const x=learnedRows();if(x.length>=2)return x}
 if(A.scope==='current'){const id=IDS.includes(qs()?.profile?.currentSurah)?qs().profile.currentSurah:'fatiha';const x=[];for(let n=1;n<=META[id].count;n++){const r=row(id,n);if(r)x.push(r)}if(x.length)return x}
 return allRows();
}
function pick(a){return a[Math.floor(Math.random()*a.length)]||null}
function words(t){return String(t||'').trim().split(/\s+/).filter(Boolean)}
function option(id,text,value,kind){return{id,text:String(text||''),value,kind:kind||'text'}}
function makeFill(pool,target){
 const w=words(target.arabic);if(w.length<2)return makeSurah(pool,target);
 const bi=Math.min(w.length-1,Math.max(0,Math.floor(w.length/2)));
 const ans=w[bi];const candidates=[];
 for(const r of shuffle(pool))for(const x of words(r.arabic)){if(x!==ans&&!candidates.includes(x))candidates.push(x);if(candidates.length>=3)break}
 return{type:'fill_blank',target,prompt:w.map((x,i)=>i===bi?'__BLANK__':x),answer:ans,options:shuffle([option('c',ans,ans,'ar'),...candidates.slice(0,3).map((x,i)=>option('d'+i,x,x,'ar'))])};
}
function makeContinuation(pool,target){
 const w=words(target.arabic);if(w.length<3)return makeSurah(pool,target);
 const split=Math.max(1,Math.min(w.length-1,Math.floor(w.length/2)));
 const prompt=w.slice(0,split).join(' '),ans=w.slice(split).join(' ');const ds=[];
 for(const r of shuffle(pool)){if(r.id===target.id&&r.ayah===target.ayah)continue;const rw=words(r.arabic);const x=rw.slice(Math.max(1,Math.floor(rw.length/2))).join(' ');if(x&&x!==ans&&!ds.includes(x))ds.push(x);if(ds.length>=3)break}
 return{type:'continuation',target,prompt,answer:ans,options:shuffle([option('c',ans,ans,'ar'),...ds.map((x,i)=>option('d'+i,x,x,'ar'))])};
}
function makeMeaning(pool,target){
 if(!target.translation)return null;
 const others=uniqBy(shuffle(pool).filter(x=>x.translation&&x.translation!==target.translation),x=>x.translation).slice(0,3);
 return{type:'meaning',target,prompt:target.arabic,answer:target.translation,options:shuffle([option('c',target.translation,target.translation),...others.map((x,i)=>option('d'+i,x.translation,x.translation))])};
}
function makeSurah(pool,target){
 const names=shuffle([...IDS,...(everySurah()?extra().map(x=>x.id):[])].filter(x=>x!==target.id)).slice(0,3);
 return{type:'surah',target,prompt:target.arabic,answer:target.id,options:shuffle([option('c',target.name,target.id),...names.map((id,i)=>option('d'+i,infoOf(id).name,id))])};
}
function makeAudio(pool,target){
 const others=shuffle(pool.filter(x=>!(x.id===target.id&&x.ayah===target.ayah))).slice(0,3);
 return{type:'audio',target,prompt:'audio',answer:target.id+':'+target.ayah,options:shuffle([option('c',target.arabic,target.id+':'+target.ayah,'ar'),...others.map((x,i)=>option('d'+i,x.arabic,x.id+':'+x.ayah,'ar'))])};
}
function makeNext(pool,target){
 const next=target.ext?extraRows(new Set([target.id])).find(x=>x.ayah===target.ayah+1):row(target.id,target.ayah+1);if(!next)return makeSurah(pool,target);
 const others=shuffle(pool.filter(x=>x.arabic!==next.arabic&&!(x.id===target.id&&x.ayah===target.ayah))).slice(0,3);
 return{type:'next_ayah',target,prompt:target.arabic,answer:next.id+':'+next.ayah,options:shuffle([option('c',next.arabic,next.id+':'+next.ayah,'ar'),...others.map((x,i)=>option('d'+i,x.arabic,x.id+':'+x.ayah,'ar'))])};
}
function makeAyahNumber(pool,target){
 const count=infoOf(target.id).count,nums=[target.ayah];for(let i=1;nums.length<Math.min(4,count);i++){const n=((target.ayah-1+i)%count)+1;if(!nums.includes(n))nums.push(n)}
 return{type:'ayah_number',target,prompt:target.arabic,answer:String(target.ayah),options:shuffle(nums.map((n,i)=>option(i?'d'+i:'c','Ayet '+n,String(n))))};
}
function makeQuestion(){
 const pool=scopeRows();if(!pool.length)return null;
 // Two or three weak ayahs are not enough for wrong answers; those then come from the other surahs too.
 const wide=pool.length<8?uniqBy([...pool,...allRows()],x=>x.id+':'+x.ayah):pool;
 let target=pick(pool),type=A.type;
 // Meanings are withheld in some languages. A meaning question then takes an ayah that has one, and a challenge asks for the
 // surah instead when there are too few: it must never stand still without a question.
 if(type==='meaning'){const m=pool.filter(x=>x.translation);if(uniqBy(m,x=>x.translation).length>=4)target=pick(m);else if(window.DEEN_QURAN_CHALLENGE?.state?.()?.active)type='surah'}
 if(type==='mixed')type=pick(['fill_blank','continuation','surah','audio','next_ayah','ayah_number',...(pool.every(x=>x.translation)?['meaning']:[])]);
 if(type==='audio'&&target.ext){const heard=pool.filter(x=>!x.ext);if(heard.length)target=pick(heard);else type='continuation'}
 if(type==='next_ayah'&&target.ayah>=infoOf(target.id).count)target=pick(pool.filter(x=>x.ayah<infoOf(x.id).count))||target;
 const q=type==='fill_blank'?makeFill(wide,target):type==='continuation'?makeContinuation(wide,target):type==='meaning'?makeMeaning(wide,target):type==='surah'?makeSurah(wide,target):type==='audio'?makeAudio(wide,target):type==='next_ayah'?makeNext(wide,target):makeAyahNumber(wide,target);
 if(!q)return null; q.sourceCount=pool.length;return q;
}
function titleFor(q){return({fill_blank:'Eksik kelimeyi bul',continuation:'Ayetin devamını seç',meaning:'Doğru meali bul',surah:'Bu ayet hangi surede?',audio:'Dinlediğin ayeti bul',next_ayah:'Bundan sonra hangi ayet gelir?',ayah_number:'Bu kaçıncı ayet?'})[q.type]||'Kur’an sorusu'}
function kickerFor(q){return({fill_blank:'BOŞLUK DOLDURMA',continuation:'DEVAMINI BUL',meaning:'AYET · MEAL',surah:'SUREYİ BUL',audio:'SESİ BUL',next_ayah:'AYET SIRASI',ayah_number:'AYET NUMARASI'})[q.type]||'KUR’AN PRATİĞİ'}
function promptHtml(q){
 if(q.type==='audio')return'<button class="deen-qarena-audio" type="button" onclick="DEEN_QURAN_QUESTION_ARENA.play()">🔊 AYETİ DİNLE</button>';
 if(q.type==='fill_blank')return'<div class="deen-qarena-ar" lang="ar">'+q.prompt.map(x=>x==='__BLANK__'?'<span class="blank">_____</span>':esc(x)).join(' ')+'</div>';
 return'<div class="deen-qarena-ar" lang="ar">'+esc(q.prompt)+'</div>';
}
function optionsHtml(q){
 return'<div class="deen-qarena-options">'+q.options.map((o,i)=>{
  const cls=A.answered?(o.value===q.answer?' good':(A.choice===o.value?' bad':'')):'';
  return'<button class="deen-qarena-option'+(o.kind==='ar'?' ar':'')+cls+'" type="button" '+(A.answered?'disabled':'')+' data-qarena-choice-index="'+i+'">'+esc(o.text)+'</button>';
 }).join('')+'</div>';
}
function body(){
 const q=A.q;if(!q)return'<div class="deen-quran-pending">'+(A.type==='meaning'?'Seçilen dilde doğrulanmış meal henüz hazır değil.':'Soru havuzu hazırlanamadı.')+'</div>';
 const feedback=A.answered?'<div class="deen-qarena-feedback '+(A.choice===q.answer?'good':'bad')+'">'+(A.choice===q.answer?'Doğru. Devam edebilirsin.':'Doğru cevap işaretlendi. Bir sonraki soruda tekrar dene.')+'</div>':'';
 return'<div class="deen-qarena">'+
  '<div class="deen-qarena-top"><span><b>Soru Arenası</b><small>'+q.target.name+' · Ayet '+q.target.ayah+' · '+q.sourceCount+' ayetlik havuz</small></span><span class="deen-qarena-score">✓ '+A.score+' · 🔥 '+A.streak+'</span></div>'+
  // A challenge has its own fixed mix, so the filters are not offered during one.
  (window.DEEN_QURAN_CHALLENGE?.state?.()?.active?'':'<div class="deen-qarena-scroll">'+SCOPES.map(x=>'<button class="deen-qarena-pill'+(A.scope===x?' on':'')+'" onclick="DEEN_QURAN_QUESTION_ARENA.setScope(\''+x+'\')">'+SCOPE_LABEL[x]+'</button>').join('')+'</div>'+
  '<div class="deen-qarena-scroll">'+TYPES.map(x=>'<button class="deen-qarena-pill'+(A.type===x?' on':'')+'" onclick="DEEN_QURAN_QUESTION_ARENA.setType(\''+x+'\')">'+LABEL[x]+'</button>').join('')+'</div>')+
  '<div class="deen-qarena-card"><div class="deen-qarena-kicker">'+kickerFor(q)+'</div><h2>'+titleFor(q)+'</h2><p>Kaynaklı Arapça metin ve kayıtlı meal verisinden otomatik oluşturuldu.</p>'+
   promptHtml(q)+optionsHtml(q)+feedback+(A.answered?'<button class="deen-qarena-next" onclick="DEEN_QURAN_QUESTION_ARENA.next()">SONRAKİ SORU →</button>':'')+
  '</div><div class="deen-qarena-build">'+(everySurah()?'':'16 sure · 90 ayet · ')+'yorum/tefsir sorusu üretmez; yalnız kayıtlı metin, meal, sıra ve ses eşleşmesini kullanır.</div></div>';
}
function redraw(){const x=document.querySelector('.deen-qarena');if(!x)return false;const h=document.createElement('div');h.innerHTML=body();x.replaceWith(h.firstElementChild);return true}
function resetQuestion(){DEEN_QURAN_AYAH_AUDIO?.stop?.();A.q=makeQuestion();A.answered=false;A.choice=null;return A.q}
function open(type,scope){
 if(TYPES.includes(type))A.type=type;if(SCOPES.includes(scope))A.scope=scope;resetQuestion();DEEN_QURAN_ANALYTICS?.track?.('practice_open',{mode:'question_arena',type:A.type});sheet('Kur’an Soru Arenası',body());return true
}
function choose(value){
 if(A.answered||!A.q)return false;A.choice=String(value);A.answered=true;A.total++;
 const ok=A.choice===String(A.q.answer);if(ok){A.score++;A.streak++}else{A.wrong++;A.streak=0}
 const a=qs()?.progress?.surahs?.[A.q.target.id]?.ayahs?.[A.q.target.ayah];
 if(a&&typeof DEEN_QURAN?.updateAyah==='function')DEEN_QURAN.updateAyah(A.q.target.id,A.q.target.ayah,{correctRecalls:(Number(a.correctRecalls)||0)+(ok?1:0),wrongRecalls:(Number(a.wrongRecalls)||0)+(ok?0:1),repetitions:(Number(a.repetitions)||0)+1,lastStudiedAt:new Date().toISOString()});
 if(A.q.target.ext)window.DEEN_QURAN_PATH?.recall?.(A.q.target.id,A.q.target.ayah,ok);
 else DEEN_QURAN_SRS?.record?.(A.q.target.id,A.q.target.ayah,ok?'good':'again','question_arena');
 DEEN_QURAN_ANALYTICS?.track?.(ok?'correct':'wrong',{surahId:A.q.target.id,type:A.q.type,mode:'question_arena'});
 if(A.q.type==='audio')DEEN_QURAN_AYAH_AUDIO?.stop?.();redraw();return ok
}
function next(){resetQuestion();redraw();return true}
function setType(t){if(!TYPES.includes(t))return false;A.type=t;resetQuestion();redraw();return true}
function setScope(s){if(!SCOPES.includes(s))return false;A.scope=s;resetQuestion();redraw();return true}
function play(){if(!A.q||A.q.type!=='audio')return false;return DEEN_QURAN_AYAH_AUDIO?.play?.(A.q.target.ayah,A.q.target.id)}
function injectHub(){
 const shell=document.querySelector('#leagueScreenBody .deen-quran-dashboard');if(!shell)return false;
 shell.querySelector('[data-quran-practice]')?.remove();
 if(shell.querySelector('[data-qarena-hub]'))return true;
 const overview=shell.querySelector('.deen-quran-overview');if(!overview)return false;
 const sec=document.createElement('section');sec.className='deen-qarena-hub';sec.setAttribute('data-qarena-hub','1');
 sec.innerHTML='<div class="deen-qarena-hub-head"><h2>Soru & Oyunlar</h2><span>16 sure · 90 ayet</span></div><div class="deen-qarena-hub-grid">'+
  '<button class="deen-qarena-hub-card primary" onclick="DEEN_QURAN_QUESTION_ARENA.open(\'mixed\',\'all\')"><i>◇</i><b>Soru Arenası</b><small>7 soru türü · tüm surelerden karışık</small></button>'+
  '<button class="deen-qarena-hub-card" onclick="DEEN_QURAN_QUESTION_ARENA.open(\'audio\',\'all\')"><i>🔊</i><b>Sesi Bul</b><small>Dinlediğin ayeti seç</small></button>'+
  '<button class="deen-qarena-hub-card" onclick="DEEN_QURAN_QUESTION_ARENA.open(\'meaning\',\'all\')"><i>≋</i><b>Meali Bul</b><small>Ayet ile kayıtlı meali eşleştir</small></button>'+
  '<button class="deen-qarena-hub-card" onclick="DEEN_QURAN_QUESTION_ARENA.open(\'surah\',\'all\')"><i>؟</i><b>Hangi Sure?</b><small>Ayetin ait olduğu sureyi bul</small></button>'+
  '</div>';
 overview.insertAdjacentElement('afterend',sec);return true
}
const base=DEEN_QURAN.dashboardRender||DEEN_QURAN.render;
if(typeof base==='function'&&!base.__deenQuranArenaWrapped){const w=function(){const r=base.apply(this,arguments);setTimeout(injectHub,0);return r};w.__deenQuranArenaWrapped=true;DEEN_QURAN.dashboardRender=w;DEEN_QURAN.render=w;window.leagueView=w;try{leagueView=w}catch(_){}}
document.addEventListener('click',event=>{
 const button=event.target?.closest?.('.deen-qarena-option[data-qarena-choice-index]');
 if(!button||button.disabled||!button.closest('.deen-qarena')||!A.q||A.answered)return;
 const index=Number(button.dataset.qarenaChoiceIndex);
 if(!Number.isInteger(index)||index<0||index>=A.q.options.length)return;
 // Through the public function: the challenge counts its answers there.
 window.DEEN_QURAN_QUESTION_ARENA.choose(A.q.options[index].value);
});
document.addEventListener?.('deen:navigated',()=>setTimeout(injectHub,0));
window.DEEN_QURAN_QUESTION_ARENA={open,choose,next,setType,setScope,play,injectHub,state:()=>JSON.parse(JSON.stringify(A)),weakRows:()=>weakRows().map(x=>({id:x.id,ayah:x.ayah,risk:x.risk})),audit:()=>({build:BUILD,surahs:IDS.length,rows:allRows().length,learned:learnedRows().length,weak:weakRows().length,types:TYPES.length-1,scopes:[...SCOPES],audioReady:!!DEEN_QURAN_AYAH_AUDIO?.play})};
setTimeout(injectHub,0);document.documentElement.dataset.deenQuranQuestionArena='v10963';
})();

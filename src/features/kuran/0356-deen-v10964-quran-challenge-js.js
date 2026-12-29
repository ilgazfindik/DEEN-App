
(()=>{
if(window.__deenV10964QuranChallenge)return;window.__deenV10964QuranChallenge=true;
const BUILD='9279quranchallenge1';
const META={
 fatiha:'Fâtiha',ikhlas:'İhlâs',falaq:'Felak',nas:'Nâs',kafirun:'Kâfirûn',nasr:'Nasr',masad:'Tebbet',fil:'Fîl',
 quraysh:'Kureyş',maun:'Mâûn',sharh:'İnşirah',tin:'Tîn',bayyina:'Beyyine',zilzal:'Zilzâl',kawthar:'Kevser',asr:'Asr'
};
// With the surahs added later (assets/design/quran-path.js): the weak ayahs come from those too.
const names=()=>{const all={...META};try{for(const s of window.DEEN_QURAN_PATH?.extra?.()||[])all[s.id]=s.name}catch(_){}return all};
const ids=()=>Object.keys(names());
const LEVELS={
 easy:{name:'Kolay',tag:'Temel tanıma',types:['surah','ayah_number','meaning']},
 medium:{name:'Orta',tag:'Aktif hatırlama',types:['fill_blank','continuation','meaning','surah','audio']},
 hard:{name:'Zor',tag:'Ezber baskısı',types:['fill_blank','continuation','audio','next_ayah','meaning','ayah_number']}
};
let C={active:false,level:'medium',scope:'all',limit:10,answered:0,correct:0,wrong:0,streak:0,bestStreak:0,history:[],startedAt:null,finishedAt:null,reward:null};
const arena=()=>window.DEEN_QURAN_QUESTION_ARENA;
const qs=()=>{try{return DEEN_QURAN?.ensureState?.()||state?.quranJourney||{}}catch(_){return state?.quranJourney||{}}};
function persist(){try{DEEN_QURAN?.persistState?.()}catch(_){}}
function store(){
 const q=qs();q.questionArenaMastery=q.questionArenaMastery&&typeof q.questionArenaMastery==='object'?q.questionArenaMastery:{version:1,surahs:{},challenge:{plays:0,bestAccuracy:0,bestStreak:0}};
 q.questionArenaMastery.version=1;q.questionArenaMastery.surahs=q.questionArenaMastery.surahs||{};q.questionArenaMastery.challenge=q.questionArenaMastery.challenge||{plays:0,bestAccuracy:0,bestStreak:0};
 for(const id of ids()){const s=q.questionArenaMastery.surahs[id]=q.questionArenaMastery.surahs[id]||{};s.correct=Math.max(0,Number(s.correct)||0);s.wrong=Math.max(0,Number(s.wrong)||0);s.bestStreak=Math.max(0,Number(s.bestStreak)||0);s.lastAt=s.lastAt||null}
 return q.questionArenaMastery
}
function masteryScore(id){const s=store().surahs[id],attempts=s.correct+s.wrong;if(!attempts)return 50;const accuracy=s.correct/attempts;const confidence=Math.min(1,attempts/10);return Math.round((.5*(1-confidence)+accuracy*confidence)*100)}
function record(id,ok,streak){
 const root=store(),s=root.surahs[id];if(ok)s.correct++;else s.wrong++;s.bestStreak=Math.max(s.bestStreak,Number(streak)||0);s.lastAt=new Date().toISOString();persist();return masteryScore(id)
}
function levelType(){const pool=LEVELS[C.level]?.types||LEVELS.medium.types;const used=C.history.slice(-2).map(x=>x.type);const choices=pool.filter(x=>!used.includes(x));return (choices.length?choices:pool)[Math.floor(Math.random()*(choices.length?choices.length:pool.length))]}
function setupHtml(){return'<div class="deen-qchallenge-setup"><div class="deen-qchallenge-intro"><b>10 Soruluk Challenge</b><p>90 ayetlik mevcut havuzdan 10 soru. Zorluk arttıkça tanıma soruları azalır, aktif hatırlama ve ayet sırası soruları artar.</p></div>'+
 Object.entries(LEVELS).map(([id,x])=>'<button class="deen-qchallenge-level" type="button" onclick="DEEN_QURAN_CHALLENGE.start(\''+id+'\')"><b>'+x.name+'<em>'+x.tag+'</em></b><small>'+x.types.map(t=>({surah:'Hangi Sure',ayah_number:'Ayet No',meaning:'Meal',fill_blank:'Boşluk',continuation:'Devamı',audio:'Sesi Bul',next_ayah:'Sonraki Ayet'})[t]).join(' · ')+'</small></button>').join('')+
 '</div>'}
function openSetup(){sheet('Kur’an Challenge',setupHtml());return true}
function decorate(){
 const root=document.querySelector('.deen-qarena');if(!root)return false;
 const score=root.querySelector('.deen-qarena-score');if(score&&C.active)score.textContent='✓ '+C.correct+' · 🔥 '+C.streak;
 let banner=root.querySelector('.deen-qchallenge-banner');
 if(!C.active){banner?.remove();return false}
 const current=Math.min(C.limit,C.answered+1),pct=Math.round((C.answered/C.limit)*100);
 if(!banner){banner=document.createElement('div');banner.className='deen-qchallenge-banner';root.insertBefore(banner,root.firstChild)}
 banner.innerHTML='<div class="deen-qchallenge-banner-top"><span>10 SORULUK CHALLENGE · '+LEVELS[C.level].name.toUpperCase()+'</span><span>Soru '+current+' / '+C.limit+'</span></div><div class="deen-qchallenge-bar"><i style="width:'+pct+'%"></i></div>';return true
}
function start(level='medium',scope='all'){
 if(!LEVELS[level])level='medium';if(!['all','weak','current','learned'].includes(scope))scope='all';
 C={active:true,level,scope,limit:10,answered:0,correct:0,wrong:0,streak:0,bestStreak:0,history:[],startedAt:new Date().toISOString(),finishedAt:null,reward:null};
 const t=levelType();arena()?.open?.(t,scope);setTimeout(decorate,0);return true
}
function strongest(){
 const root=store();const N=names();let rows=Object.keys(N).map(id=>({id,name:N[id],score:masteryScore(id),attempts:root.surahs[id].correct+root.surahs[id].wrong})).filter(x=>x.attempts>0);
 if(!rows.length)rows=[{id:'fatiha',name:META.fatiha,score:50,attempts:0}];rows.sort((a,b)=>b.score-a.score||b.attempts-a.attempts);return rows[0]
}
function resultHtml(){
 const acc=C.answered?Math.round(C.correct/C.answered*100):0;const top=strongest();
 const label=acc>=90?'Çok güçlü':acc>=70?'İyi gidiyor':acc>=50?'Gelişiyor':'Tekrar gerekli';
 const reward=C.reward?'<p style="margin-top:8px;color:#9ce4cf;font-weight:850">+'+C.reward.xp+' XP'+(C.reward.sparkles?' · +'+C.reward.sparkles+' Pırıltı':'')+(C.reward.multiplier<1?' · tekrar katsayısı %'+Math.round(C.reward.multiplier*100):'')+'</p>':'';
 return'<div class="deen-qchallenge-result"><div class="deen-qchallenge-ring"><span><strong>%'+acc+'</strong><small>DOĞRULUK</small></span></div><h2>'+label+'</h2><p>'+LEVELS[C.level].name+(C.scope==='weak'?' · Zayıf Ayetler':'')+' challenge tamamlandı. Sonuçlar sure bazlı ustalık puanına işlendi.</p>'+reward+
 '<div class="deen-qchallenge-metrics"><div><strong>'+C.correct+'/10</strong><small>DOĞRU</small></div><div><strong>'+C.bestStreak+'</strong><small>EN İYİ SERİ</small></div><div><strong>'+top.score+'</strong><small>'+top.name.toUpperCase()+'</small></div></div>'+
 '<div class="deen-qchallenge-actions"><button class="deen-qchallenge-btn" onclick="DEEN_QURAN_CHALLENGE.start(\''+C.level+'\',\''+C.scope+'\')">TEKRAR OYNA</button><button class="deen-qchallenge-btn secondary" onclick="DEEN_QURAN_CHALLENGE.openMastery()">USTALIKLARIM</button></div></div>'
}
function finish(){
 C.active=false;C.finishedAt=new Date().toISOString();const acc=C.answered?Math.round(C.correct/C.answered*100):0;const root=store();root.challenge.plays=Math.max(0,Number(root.challenge.plays)||0)+1;root.challenge.bestAccuracy=Math.max(Number(root.challenge.bestAccuracy)||0,acc);root.challenge.bestStreak=Math.max(Number(root.challenge.bestStreak)||0,C.bestStreak);root.challenge.lastLevel=C.level;root.challenge.lastScope=C.scope;root.challenge.lastAt=C.finishedAt;
 try{C.reward=window.DEEN_QURAN_REWARDS?.challengeCompleted?.(JSON.parse(JSON.stringify(C)))||null}catch(_){C.reward=null}
 persist();sheet('Challenge Sonucu',resultHtml());return true
}
function surahLevel(id){
 const root=store(),s=root.surahs[id],attempts=s.correct+s.wrong,score=masteryScore(id);
 if(attempts>=25&&score>=90)return{n:5,name:'Usta'};
 if(attempts>=15&&score>=80)return{n:4,name:'Sağlam'};
 if(attempts>=10&&score>=70)return{n:3,name:'Hatırlama'};
 if(attempts>=6&&score>=60)return{n:2,name:'Tanıma'};
 if(attempts>=3)return{n:1,name:'Başlangıç'};
 return{n:0,name:'Yeni'}
}
function openMastery(){
 const root=store();const N=names();const rows=Object.keys(N).map(id=>({id,name:N[id],score:masteryScore(id),c:root.surahs[id].correct,w:root.surahs[id].wrong,level:surahLevel(id)})).sort((a,b)=>b.level.n-a.level.n||b.score-a.score||(b.c+b.w)-(a.c+a.w));
 const html='<div class="v5-kicker">SURE BAZLI USTALIK</div><p class="v5-muted">Seviye yalnız soru çözerek yükselir; yüksek puan kadar yeterli tekrar sayısı da gerekir.</p><div class="deen-qmastery-list">'+
 rows.map(x=>'<div class="deen-qmastery-row"><div class="deen-qmastery-top"><b>'+x.name+' · Seviye '+x.level.n+' '+x.level.name+'</b><strong>'+x.score+'/100</strong></div><small>'+(x.c+x.w)+' soru · '+x.c+' doğru · '+x.w+' yanlış</small><div class="deen-qmastery-bar"><i style="width:'+x.score+'%"></i></div></div>').join('')+'</div>';
 sheet('Kur’an Ustalığı',html);return true
}
function injectHub(){
 const hub=document.querySelector('[data-qarena-hub] .deen-qarena-hub-grid');if(!hub)return false;
 if(!hub.querySelector('[data-qchallenge]')){const b=document.createElement('button');b.className='deen-qarena-hub-card primary';b.type='button';b.dataset.qchallenge='1';b.innerHTML='<i>10</i><b>10 Soru Challenge</b><small>Kolay · Orta · Zor</small>';b.onclick=openSetup;hub.appendChild(b)}
 if(!hub.querySelector('[data-qmastery]')){const b=document.createElement('button');b.className='deen-qarena-hub-card';b.type='button';b.dataset.qmastery='1';b.innerHTML='<i>★</i><b>Ustalık</b><small>Sure bazlı performans</small>';b.onclick=openMastery;hub.appendChild(b)}
 return true
}
function install(){
 const a=arena();if(!a||a.__challengeWrapped)return false;
 const baseChoose=a.choose.bind(a),baseNext=a.next.bind(a),baseOpen=a.open.bind(a),baseSetType=a.setType.bind(a),baseSetScope=a.setScope.bind(a);
 a.open=function(){const r=baseOpen(...arguments);setTimeout(()=>{decorate();injectHub()},0);return r};
 a.choose=function(value){
   if(!C.active)return baseChoose(value);
   const before=a.state?.();const q=before?.q;if(!q||before?.answered)return false;
   const ok=baseChoose(value);C.answered++;if(ok){C.correct++;C.streak++;C.bestStreak=Math.max(C.bestStreak,C.streak)}else{C.wrong++;C.streak=0}
   const score=record(q.target.id,!!ok,C.streak);C.history.push({type:q.type,surahId:q.target.id,ayah:q.target.ayah,ok:!!ok,mastery:score});
   setTimeout(decorate,0);return ok
 };
 a.next=function(){
   if(!C.active)return baseNext();
   if(C.answered>=C.limit)return finish();
   const t=levelType();const r=baseSetType(t);setTimeout(decorate,0);return r
 };
 a.setType=function(t){if(C.active)return false;return baseSetType(t)};
 a.setScope=function(s){if(C.active)return false;return baseSetScope(s)};
 a.__challengeWrapped=true;return true
}
function audit(){const root=store();return{build:BUILD,installed:!!arena()?.__challengeWrapped,levels:Object.keys(LEVELS),limit:10,surahs:ids().length,masteryRows:Object.keys(root.surahs).length,plays:Number(root.challenge.plays)||0}}
window.DEEN_DOM_WATCH?.on?.(()=>{install();injectHub()});
document.addEventListener?.('deen:navigated',()=>setTimeout(()=>{install();injectHub()},0));
window.DEEN_QURAN_CHALLENGE={openSetup,start,startWeak:(level='hard')=>start(level,'weak'),finish,openMastery,masteryScore,surahLevel,state:()=>JSON.parse(JSON.stringify(C)),audit};
setTimeout(()=>{install();injectHub()},0);document.documentElement.dataset.deenQuranChallenge='v10964';
})();

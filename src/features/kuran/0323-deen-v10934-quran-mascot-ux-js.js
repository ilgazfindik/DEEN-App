
(()=>{if(window.__deenV10934QuranMascotUx)return;window.__deenV10934QuranMascotUx=true;
const A={lion:'./assets/companions/lion/lion_avatar.png',wolf:'./assets/companions/wolf/wolf_avatar.png',owl:'./assets/companions/owl/owl_avatar.png',turtle:'./assets/companions/turtle/turtle_avatar.png',eagle:'./assets/companions/eagle/eagle_avatar.png',cat:'./assets/companions/cat/cat_avatar.png'},L={lion:'Aslan',wolf:'Kurt',owl:'Baykuş',turtle:'Kaplumbağa',eagle:'Kartal',cat:'Kedi'};
function selected(){const id=String(state?.profile?.companion||'').toLowerCase();return A[id]?id:'owl'}
function html(){const id=selected();return'<div class="deen-qmascot" data-qmascot="'+id+'"><img src="'+A[id]+'?v=9239" alt=""><span><b>'+L[id]+'</b><span>Kur’an çalışmanda sakin şekilde sana eşlik ediyor.</span></span></div>'}
function decorate(){const roots=document.querySelectorAll?.('#v5Sheet .deen-ikhlas-session,#v5Sheet .deen-mem-session,#v5Sheet .deen-practice-session,#v5Sheet .deen-srs-session,#v5Sheet .deen-dailyverse,#v5Sheet .deen-wbw,#v5Sheet .deen-qprog')||[];for(const r of roots){if(r.querySelector('.deen-qmascot'))continue;r.insertAdjacentHTML('afterbegin',html())}return roots.length}
function react(){decorate();const x=document.querySelector?.('#v5Sheet .deen-qmascot');if(!x)return false;x.classList.remove('deen-qmascot-react');void x.offsetWidth;x.classList.add('deen-qmascot-react');return true}
let t=null;const schedule=()=>{clearTimeout(t);t=setTimeout(decorate,60)};
document.addEventListener?.('click',e=>{if(e.target?.closest?.('#v5Sheet'))schedule()},true);document.addEventListener?.('deen:navigated',schedule);
if(typeof MutationObserver!=='undefined'){const o=new MutationObserver(schedule);o.observe(document.body,{childList:true,subtree:true})}
window.DEEN_QURAN_MASCOT={decorate,react,selected};schedule();document.documentElement.dataset.deenQuranMascot='v10934';
})();

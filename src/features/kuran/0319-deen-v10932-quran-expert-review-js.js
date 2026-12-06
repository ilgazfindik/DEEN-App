
(()=>{
if(window.__deenV10932QuranExpertReview)return;window.__deenV10932QuranExpertReview=true;
const IDS=['fatiha','ikhlas','falaq','nas','kafirun','nasr','masad','fil','quraysh','maun','sharh','tin','bayyina','zilzal','kawthar','asr'],NAMES={fatiha:'Fâtiha',ikhlas:'İhlâs',falaq:'Felak',nas:'Nâs',kafirun:'Kâfirûn',nasr:'Nasr',masad:'Tebbet',fil:'Fîl',quraysh:'Kureyş',maun:'Mâûn',sharh:'İnşirah',tin:'Tîn',bayyina:'Beyyine',zilzal:'Zilzâl',kawthar:'Kevser',asr:'Asr'},COUNTS={fatiha:7,ikhlas:4,falaq:5,nas:6,kafirun:6,nasr:3,masad:5,fil:5,quraysh:4,maun:7,sharh:8,tin:8,bayyina:8,zilzal:8,kawthar:3,asr:3};let sel={id:'fatiha',n:1};
const qs=()=>DEEN_QURAN.ensureState(),esc=v=>String(v??'').replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x])),clone=v=>JSON.parse(JSON.stringify(v)),K=(id,n)=>id+':'+n;
function store(){const q=qs();q.expertReview=q.expertReview&&typeof q.expertReview==='object'?q.expertReview:{};q.expertReview.records=q.expertReview.records&&typeof q.expertReview.records==='object'?q.expertReview.records:{};q.expertReview.history=Array.isArray(q.expertReview.history)?q.expertReview.history:[];q.expertReview.defaultReviewer=String(q.expertReview.defaultReviewer||'');return q.expertReview}
function row(id,n){const e=store(),k=K(id,n);e.records[k]=e.records[k]||{status:'pending',reviewer:'',reviewedAt:null,notes:'',checks:{arabic:false,translation:false,sources:false,audio:false,recitation:false,note:false,words:false}};const r=e.records[k];r.status=['pending','approved','review'].includes(r.status)?r.status:'pending';r.checks=r.checks||{};for(const x of ['arabic','translation','sources','audio','recitation','note','words'])r.checks[x]=r.checks[x]===true;return r}
const rec=(id,n)=>DEEN_QURAN_CONTENT?.internalGet?.(id,n)||null;
function audioReady(id,n){
  try{return !!DEEN_QURAN_AUDIO?.verifiedAudio?.(id,Number(n))}catch(_){return false}
}
function req(id,n){
  let words=false;
  try{words=!!DEEN_QURAN_AYAH_AUDIO?.timing?.().exactAyahs}catch(_){}
  return{arabic:true,translation:true,sources:true,audio:true,recitation:true,note:!!rec(id,n)?.learning_note?.text,words:false}
}
function sourcesOk(r){return !!(r?.arabic?.source&&(r.arabic.source.provider||r.arabic.source.reference||r.arabic.source.url)&&r?.translation?.source&&(r.translation.source.provider||r.translation.source.reference||r.translation.source.url))}
function checksOk(id,n,c){const x=req(id,n);return Object.keys(x).every(k=>!x[k]||c[k]===true)}
function apply(id,n){const r=row(id,n),b=rec(id,n);if(!b)return false;if(r.status==='review')DEEN_QURAN_CONTENT.register({...b,verification:{...b.verification,verification_status:'needs_review',religious_release_ready:false,verified_by:null,verified_at:null}});if(r.status==='approved')DEEN_QURAN_CONTENT.register({...b,verification:{...b.verification,verification_status:'production_ready',religious_release_ready:true,verified_by:r.reviewer,verified_at:r.reviewedAt,review_notes:[...(b.verification?.review_notes||[]),'Expert panel approved: '+r.reviewer+(r.notes?' · '+r.notes:'')]}});return true}
function reapply(){
 let x=0;
 for(const [k,r] of Object.entries(store().records)){
   if(!['approved','review'].includes(r.status))continue;
   const [id,rawN]=k.split(':'),n=Number(rawN);
   if(!IDS.includes(id))continue;
   row(id,n);
   if(r.status==='approved'&&(!r.reviewer||!checksOk(id,n,r.checks)||!audioReady(id,n))){
     r.status='pending';r.reviewedAt=null;
   }
   if(apply(id,n))x++;
 }
 return x
}
function counts(){
 let live=0,approved=0,pending=0,blocked=0,audio=0;
 for(const id of IDS)for(let n=1;n<=COUNTS[id];n++){
   const r=row(id,n);
   if(r.status==='approved')approved++;else if(r.status==='review')blocked++;else pending++;
   if(DEEN_QURAN_CONTENT?.getAyah?.(id,n))live++;
   if(audioReady(id,n))audio++;
 }
 return{live,approved,pending,blocked,audio,total:90}
}
function certification(){
 const c=counts(),issues=[];
 if(c.approved!==c.total)issues.push('expert_approval_incomplete');
 if(c.audio!==c.total)issues.push('audio_verification_incomplete');
 const productionCertified=!issues.length;
 document.documentElement.dataset.deenQuranExpertRelease=productionCertified?'certified':'blocked';
 return{productionCertified,...c,issues}
}
function statusText(s){return s==='approved'?'UZMAN ONAYLI':s==='review'?'İNCELEMEDE':'UZMAN ONAYI BEKLİYOR'}
function check(name,label,required,r){return'<label class="qra-check"><input type="checkbox" data-qra-check="'+name+'" '+(r.checks[name]?'checked':'')+'><span>'+label+(required?' · zorunlu':' · opsiyonel')+'</span></label>'}
function history(){const e=store(),k=K(sel.id,sel.n),a=e.history.filter(x=>x.key===k).slice(-6).reverse();return a.length?a.map(x=>'<div>'+esc(x.at)+' · '+esc(x.action)+' · '+esc(x.reviewer||'—')+'</div>').join(''):'<div>Henüz uzman işlemi yok.</div>'}
function editor(){const b=rec(sel.id,sel.n),r=row(sel.id,sel.n),rq=req(sel.id,sel.n),shownTranslation=window.DEEN_APP_LOCALE?.get?.()==='en'?window.DEEN_QURAN_LEARNING_TRANSLATION?.get?.(b):b?.translation;if(!b)return'<div class="qra-status review">Kayıt bulunamadı.</div>';return'<div class="qra-card"><div class="qra-ar">'+esc(b.arabic?.text||'—')+'</div><div class="qra-label">TÜRKÇE MEAL</div><div class="qra-value">'+esc(shownTranslation?.text||'—')+'</div><div class="qra-label">ÖĞRENME NOTU</div><div class="qra-value">'+esc(b.learning_note?.text||'Tanımlı değil')+'</div><div class="qra-label">KAYNAKLAR</div><div class="qra-value">AR: '+esc(b.arabic?.source?.provider||'—')+' · '+esc(b.arabic?.source?.reference||'—')+'<br>'+ (window.DEEN_APP_LOCALE?.get?.()==='en'?'EN':'TR')+': '+esc(shownTranslation?.source?.provider||'—')+' · '+esc(shownTranslation?.source?.reference||'—')+'</div><div class="qra-checks">'+check('arabic','Arapça metin',rq.arabic,r)+check('translation','Meal',rq.translation,r)+check('sources','Kaynaklar',rq.sources,r)+check('audio','Ses dosyası / ayet eşleşmesi',rq.audio,r)+check('recitation','Telaffuz / kıraat dinleme kontrolü',rq.recitation,r)+check('note','Öğrenme notu',rq.note,r)+check('words','Kelime zamanları',rq.words,r)+'</div><input id="qraReviewer" class="qra-input" placeholder="Uzman adı / kurul (gerçek kişi/kurum)" value="'+esc(r.reviewer||store().defaultReviewer)+'"><textarea id="qraNotes" class="qra-notes" placeholder="İnceleme notu">'+esc(r.notes)+'</textarea><div class="qra-status '+r.status+'">'+statusText(r.status)+' · Kaynak katmanı: '+(DEEN_QURAN_CONTENT?.getAyah?.(sel.id,sel.n)?'GÖRÜNÜR':'BLOKLU')+' · Uzman release: '+(r.status==='approved'?'ONAYLI':'BEKLİYOR')+'</div><div class="qra-actions"><button class="deen-admin-btn" data-qra="save">TASLAĞI KAYDET</button><button class="deen-admin-btn primary" data-qra="approve">YAYINA ONAYLA</button><button class="deen-admin-btn warn" data-qra="return">İNCELEMEYE GERİ AL</button><button class="deen-admin-btn dark" data-qra="next">SONRAKİ BEKLEYEN</button></div><div class="qra-history">'+history()+'</div></div>'}
function html(){const c=counts(),cert=certification();return'<section class="deen-admin-section" id="deenQuranReviewAdmin"><h3>KUR’AN · UZMAN DOĞRULAMA</h3><div class="qra-sum"><div><b>'+c.live+'/90</b><span>KAYNAK GÖRÜNÜR</span></div><div><b>'+c.audio+'/90</b><span>SES KAYDI HAZIR</span></div><div><b>'+c.approved+'</b><span>UZMAN ONAYLI</span></div><div><b>'+c.pending+'</b><span>BEKLEYEN</span></div><div><b>'+c.blocked+'</b><span>İNCELEMEDE</span></div></div><div class="qra-cert '+(cert.productionCertified?'ok':'')+'">'+(cert.productionCertified?'PRODUCTION CERTIFIED · 90/90 uzman onayı tamamlandı':'PRODUCTION RELEASE BLOKLU · Kaynak çapraz kontrolü uzman onayı değildir. '+c.approved+'/90 ayet uzman tarafından onaylandı.')+'</div><p class="deen-admin-note">Kaynak çapraz kontrolü uygulama içinde provisional içerik gösterebilir; production sertifikası yalnız gerçek uzman incelemesi, ses/ayet eşleşmesi ve kıraat kontrolü tamamlandığında açılır.</p><div class="qra-selects"><select class="deen-admin-select" id="qraSurah">'+IDS.map(id=>'<option value="'+id+'" '+(sel.id===id?'selected':'')+'>'+NAMES[id]+'</option>').join('')+'</select><select class="deen-admin-select" id="qraAyah">'+Array.from({length:COUNTS[sel.id]},(_,i)=>'<option value="'+(i+1)+'" '+(sel.n===i+1?'selected':'')+'>Ayet '+(i+1)+'</option>').join('')+'</select></div>'+editor()+'</section>'}
function bind(){const s=document.getElementById('qraSurah'),a=document.getElementById('qraAyah');if(s)s.onchange=()=>{sel={id:s.value,n:1};render()};if(a)a.onchange=()=>{sel.n=Number(a.value)||1;render()}}
function inject(){const b=document.getElementById('deenAdminBody');if(!b||document.getElementById('deenQuranReviewAdmin'))return false;b.insertAdjacentHTML('beforeend',html());bind();return true}
function render(){document.getElementById('deenQuranReviewAdmin')?.remove();inject()}
function form(){const checks={};for(const x of ['arabic','translation','sources','audio','recitation','note','words'])checks[x]=!!document.querySelector('[data-qra-check="'+x+'"]')?.checked;return{checks,reviewer:String(document.getElementById('qraReviewer')?.value||'').trim(),notes:String(document.getElementById('qraNotes')?.value||'').trim()}}
function log(action,r){const e=store();e.history.push({key:K(sel.id,sel.n),action,reviewer:r.reviewer||null,at:new Date().toISOString()});if(e.history.length>500)e.history=e.history.slice(-500)}
function save(){const f=form(),r=row(sel.id,sel.n);Object.assign(r,{checks:f.checks,reviewer:f.reviewer,notes:f.notes});if(f.reviewer)store().defaultReviewer=f.reviewer;log('Taslak',r);DEEN_QURAN.persistState();render();return clone(r)}
function approve(){const f=form(),r=row(sel.id,sel.n),b=rec(sel.id,sel.n);Object.assign(r,{checks:f.checks,reviewer:f.reviewer,notes:f.notes});if(!r.reviewer)throw Error('Uzman adı gerekli.');if(!b?.arabic?.text||!b?.translation?.text||!sourcesOk(b))throw Error('Metin veya kaynak eksik.');if(!audioReady(sel.id,sel.n))throw Error('Doğrulanmış ayet ses kaydı registry içinde hazır değil.');if(!checksOk(sel.id,sel.n,r.checks))throw Error('Zorunlu kontroller tamamlanmadı.');r.status='approved';r.reviewedAt=new Date().toISOString();store().defaultReviewer=r.reviewer;log('Yayına onaylandı',r);apply(sel.id,sel.n);DEEN_QURAN.persistState();render();return clone(r)}
function back(){const f=form(),r=row(sel.id,sel.n);Object.assign(r,{checks:f.checks,reviewer:f.reviewer||r.reviewer,notes:f.notes,status:'review',reviewedAt:new Date().toISOString()});log('İncelemeye geri alındı',r);apply(sel.id,sel.n);DEEN_QURAN.persistState();render();return clone(r)}
function next(){const a=[];for(const id of IDS)for(let n=1;n<=COUNTS[id];n++)a.push({id,n});const i=Math.max(0,a.findIndex(x=>x.id===sel.id&&x.n===sel.n));for(let d=1;d<=a.length;d++){const x=a[(i+d)%a.length];if(row(x.id,x.n).status!=='approved'){sel=x;render();return clone(x)}}return null}
function model(id=sel.id,n=sel.n){const r=row(id,n),b=rec(id,n);return{id,n,status:r.status,reviewer:r.reviewer,checks:clone(r.checks),requirements:req(id,n),live:!!DEEN_QURAN_CONTENT?.getAyah?.(id,n),sourcesOk:sourcesOk(b),audioReady:audioReady(id,n),expertReleaseReady:r.status==='approved'}}
function audit(){const issues=[];for(const id of IDS)for(let n=1;n<=COUNTS[id];n++){const m=model(id,n);if(m.status==='approved'&&(!m.reviewer||!checksOk(id,n,m.checks)||!m.audioReady))issues.push(K(id,n)+':bad approval')}const cert=certification();return{ok:!issues.length,counts:counts(),certification:cert,issues}}
reapply();
const br=DEEN_ADMIN?.render?.bind(DEEN_ADMIN),bo=DEEN_ADMIN?.open?.bind(DEEN_ADMIN);if(br)DEEN_ADMIN.render=()=>{const x=br();setTimeout(inject,0);return x};if(bo)DEEN_ADMIN.open=()=>{const x=bo();setTimeout(inject,0);return x};
document.addEventListener('click',e=>{const b=e.target.closest?.('[data-qra]');if(!b)return;e.preventDefault();try{if(b.dataset.qra==='save')save();if(b.dataset.qra==='approve')approve();if(b.dataset.qra==='return')back();if(b.dataset.qra==='next')next()}catch(err){const m=document.getElementById('deenAdminMessage');if(m){m.textContent=String(err.message||err);m.classList.add('show')}}},true);
if(typeof MutationObserver!=='undefined'){new MutationObserver(()=>{if(document.getElementById('deenAdminBody')&&!document.getElementById('deenQuranReviewAdmin'))setTimeout(inject,0)}).observe(document.body,{childList:true,subtree:true})}
window.DEEN_QURAN_EXPERT_REVIEW={inject,save,approve,returnToReview:back,nextPending:next,model,counts,certification,audit,reapply,select:(id,n)=>{if(!IDS.includes(id))return false;sel={id,n:Math.max(1,Math.min(COUNTS[id],Number(n)||1))};render();return true}};
document.documentElement.dataset.deenQuranExpertReview='v10963';certification();
})();

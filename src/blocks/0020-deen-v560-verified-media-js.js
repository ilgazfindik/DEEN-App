
/* DEEN v5.6.0
   Official-publisher media provenance for U03-S03.
   No TTS, no generated religious pronunciation, no downloaded/repackaged audio. */
(() => {
  window.DEEN_MEDIA_VERSION='5.6.0';

  const SHAHADA_MEDIA = {
    id:'audio_shahada_verified',
    kind:'youtube_embed',
    verified:true, // provenance verified to official publisher; NOT a religious expert approval flag.
    remote:true,
    publisher:'DiyanetTV',
    title:'Kelime-i Şehadet - Sessiz - Sureler ve Dualar 2.Bölüm',
    videoId:'i69jHL5nSUk',
    sourcePage:'https://www.diyanet.tv/sessiz-sureler-ve-dualar/video/kelime-i-sehadet--sessiz--sureler-ve-dualar-2-bolum',
    youtubePage:'https://www.youtube.com/watch?v=i69jHL5nSUk',
    embedBase:'https://www.youtube-nocookie.com/embed/i69jHL5nSUk?rel=0&modestbranding=1&playsinline=1',
    provenance:'official_publisher',
    expertReviewed:false,
    religiousReleaseReady:false
  };

  function mediaOnline(){
    return typeof navigator==='undefined'||navigator.onLine!==false;
  }
  function syncAsset(){
    const online=mediaOnline();
    window.DEEN_AUDIO_ASSETS.audio_shahada_verified={
      ...SHAHADA_MEDIA,
      src:online?SHAHADA_MEDIA.embedBase:'',
      online
    };
    return online;
  }
  syncAsset();
  addEventListener?.('online',()=>{syncAsset();try{updateUI()}catch(e){}});
  addEventListener?.('offline',()=>{syncAsset();try{updateUI()}catch(e){}});

  function verifiedMediaPanel(q){
    const p=document.createElement('div');
    p.className='audio-panel deen-verified-media';
    p.dataset.asset=q.asset_requirement||'audio_shahada_verified';
    const asset=window.DEEN_AUDIO_ASSETS[q.asset_requirement]||window.DEEN_AUDIO_ASSETS.audio_shahada_verified;
    const online=asset?.verified===true&&asset?.src;
    p.innerHTML=`
      <div class="deen-media-head">
        <div>
          <b>Kelime-i Şehadet · Resmî yayın kaynağı</b>
          <small>DiyanetTV · Dinleyerek soruyu cevapla</small>
        </div>
        <span class="deen-media-badge">KAYNAK DOĞRULANDI</span>
      </div>
      ${online?`
        <div class="deen-media-frame">
          <iframe
            src="${asset.embedBase}"
            title="DiyanetTV — Kelime-i Şehadet"
            loading="lazy"
            allow="accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture"
            allowfullscreen
            referrerpolicy="strict-origin-when-cross-origin"></iframe>
        </div>
      `:`
        <div class="deen-media-offline">
          <b>İnternet bağlantısı gerekiyor</b>
          Bu aşamada yapay telaffuz kullanılmaz. Bağlantı geldiğinde resmî DiyanetTV kaydı kullanılabilir.
        </div>
      `}
      <div class="deen-media-meta">
        <small>Kaynak: DiyanetTV · resmî yayın provenance’ı doğrulandı.</small>
        <a href="${asset.sourcePage}" target="_blank" rel="noopener noreferrer">DiyanetTV ↗</a>
      </div>
      <div class="deen-media-integrity">
        Bu işaret “kaynağın resmî yayıncıya ait olduğunu” belirtir; dinî uzman incelemesinin tamamlandığı anlamına gelmez.
      </div>`;
    return p;
  }

  // Replace the generic <audio> renderer with the official embedded source.
  renderAudioPanel=function(q,area){
    const panel=verifiedMediaPanel(q);
    area.append(panel);
  };

  // Ensure EVERY U03-S03 question shows the listening source, not only listening_* activity types.
  function v560SyncVerifiedMedia(){
    const q=session?.questions?.[session.index],area=$('answerArea');
    if(!q||!area||q.asset_requirement!=='audio_shahada_verified')return;

    // Remove stale pre-integration blocker copy, if an older layer inserted it.
    [...area.querySelectorAll('.v5-muted')].forEach(el=>{
      if(/Doğrulanmış ses kaydı henüz bağlı değil|Doğrulanmış medya kaynağı şu anda kullanılamıyor/i.test(el.textContent||''))el.remove();
    });

    let panel=area.querySelector('.deen-verified-media');
    if(!panel){
      panel=verifiedMediaPanel(q);
      area.prepend(panel);
    }else if(area.firstElementChild!==panel){
      area.prepend(panel);
    }
  }
  document.addEventListener('deen:question-rendered',v560SyncVerifiedMedia);

  // Kısım 1 Final remains fully self-contained/offline: remote-media questions stay out.
  const V560_FINAL_ORIGINAL=chooseSectionFinal;
  chooseSectionFinal=function(){
    const selected=[],used=new Set(),unitCounts={U01:0,U02:0,U03:0,U04:0,U05:0},typeCounts={},conceptCounts={},weak=finalWeakConceptCounts();
    const unitOf=q=>q.stage_id.slice(0,3);
    const eligible=QUESTIONS.filter(q=>
      FINAL_ALLOWED_TYPES.has(q.activity_type)&&
      FINAL_UNIT_QUOTAS[unitOf(q)]&&
      q.asset_requirement!=='audio_shahada_verified'&&
      !audioBlocked(q)&&!deenRetired(q)
    );
    function add(q){
      if(!q||used.has(q.id))return false;
      const u=unitOf(q);if(unitCounts[u]>=FINAL_UNIT_QUOTAS[u])return false;
      selected.push(q);used.add(q.id);unitCounts[u]++;
      typeCounts[q.activity_type]=(typeCounts[q.activity_type]||0)+1;
      conceptCounts[q.concept_id]=(conceptCounts[q.concept_id]||0)+1;
      return true;
    }
    for(const type of FINAL_REQUIRED_TYPES){
      const cand=eligible.filter(q=>q.activity_type===type&&!used.has(q.id)&&unitCounts[unitOf(q)]<FINAL_UNIT_QUOTAS[unitOf(q)]);
      add(weightedChoice(cand,x=>finalQuestionWeight(x,unitOf(x),typeCounts,conceptCounts,weak)));
    }
    for(const u of Object.keys(FINAL_UNIT_QUOTAS)){
      while(unitCounts[u]<FINAL_UNIT_QUOTAS[u]){
        const cand=eligible.filter(q=>unitOf(q)===u&&!used.has(q.id));
        if(!add(weightedChoice(cand,x=>finalQuestionWeight(x,u,typeCounts,conceptCounts,weak))))break;
      }
    }
    return shuffle(selected).slice(0,20);
  };

  window.DEEN_VERIFIED_MEDIA={
    metadata:()=>({...SHAHADA_MEDIA,src:window.DEEN_AUDIO_ASSETS.audio_shahada_verified?.src||''}),
    online:()=>mediaOnline(),
    sync:()=>syncAsset(),
    isReady:()=>!audioBlocked(QUESTIONS.find(q=>q.asset_requirement==='audio_shahada_verified')),
    officialSource:SHAHADA_MEDIA.sourcePage,
    youtubeSource:SHAHADA_MEDIA.youtubePage
  };

  try{updateUI()}catch(e){}
})();

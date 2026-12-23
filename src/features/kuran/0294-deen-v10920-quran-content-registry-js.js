
(()=>{
  if(window.__deenV10920QuranContentRegistry)return;
  window.__deenV10920QuranContentRegistry=true;

  const SCHEMA_VERSION=1;
  const STATUS=['draft','needs_review','verified','production_ready','rejected'];
  const SURAH_META={
    fatiha:{number:1,name:'Fâtiha',ayahs:7},
    asr:{number:103,name:'Asr',ayahs:3},
    kawthar:{number:108,name:'Kevser',ayahs:3},
    kafirun:{number:109,name:'Kâfirûn',ayahs:6},
    nasr:{number:110,name:'Nasr',ayahs:3},
    masad:{number:111,name:'Tebbet',ayahs:5},
    fil:{number:105,name:'Fîl',ayahs:5},
    quraysh:{number:106,name:'Kureyş',ayahs:4},
    maun:{number:107,name:'Mâûn',ayahs:7},
    sharh:{number:94,name:'İnşirah',ayahs:8},
    tin:{number:95,name:'Tîn',ayahs:8},
    bayyina:{number:98,name:'Beyyine',ayahs:8},
    zilzal:{number:99,name:'Zilzâl',ayahs:8},
    ikhlas:{number:112,name:'İhlâs',ayahs:4},
    falaq:{number:113,name:'Felak',ayahs:5},
    nas:{number:114,name:'Nâs',ayahs:6}
  };

  const store={};
  const isObj=v=>!!v&&typeof v==='object'&&!Array.isArray(v);
  const clone=v=>JSON.parse(JSON.stringify(v));
  const trim=v=>typeof v==='string'?v.trim():'';
  const iso=v=>{
    if(typeof v!=='string'||!v)return null;
    const t=Date.parse(v);
    return Number.isFinite(t)?new Date(t).toISOString():null;
  };
  const cleanStatus=v=>STATUS.includes(v)?v:'needs_review';
  const validSurah=id=>Object.prototype.hasOwnProperty.call(SURAH_META,id);
  const ayahCount=id=>SURAH_META[id]?.ayahs||0;
  const validAyah=(id,n)=>validSurah(id)&&Number.isInteger(Number(n))&&Number(n)>=1&&Number(n)<=ayahCount(id);
  const key=(id,n)=>id+':'+Number(n);

  function blankSource(){
    return {
      provider:null,
      edition:null,
      reference:null,
      url:null,
      license:null,
      rights_reference:null
    };
  }
  function normalizeSource(raw){
    const s=isObj(raw)?raw:{};
    return {
      provider:trim(s.provider)||null,
      edition:trim(s.edition)||null,
      reference:trim(s.reference)||null,
      url:trim(s.url)||null,
      license:trim(s.license)||null,
      rights_reference:trim(s.rights_reference)||null
    };
  }
  function blankVerification(){
    return {
      verification_status:'needs_review',
      religious_release_ready:false,
      verified_by:null,
      verified_at:null,
      review_notes:[]
    };
  }
  function normalizeVerification(raw){
    const v=isObj(raw)?raw:{};
    return {
      verification_status:cleanStatus(v.verification_status),
      religious_release_ready:v.religious_release_ready===true,
      verified_by:trim(v.verified_by)||null,
      verified_at:iso(v.verified_at),
      review_notes:Array.isArray(v.review_notes)?v.review_notes.map(x=>trim(x)).filter(Boolean):[]
    };
  }
  function blankAyah(id,n){
    const meta=SURAH_META[id];
    return {
      schema_version:SCHEMA_VERSION,
      surah_id:id,
      surah_number:meta.number,
      surah_name:meta.name,
      ayah_number:Number(n),
      arabic:{
        text:null,
        source:blankSource(),
        verification_status:'needs_review'
      },
      translation:{
        language:'tr',
        text:null,
        source:blankSource(),
        verification_status:'needs_review'
      },
      recitation:{
        audio_url:null,
        qari:null,
        riwayah:null,
        source:blankSource(),
        verification_status:'needs_review',
        rights_status:'unknown'
      },
      learning_note:{
        text:null,
        source:blankSource(),
        verification_status:'needs_review'
      },
      verification:blankVerification(),
      updated_at:new Date().toISOString()
    };
  }
  function normalizeAyah(raw){
    if(!isObj(raw))throw new Error('Kur’an içerik kaydı nesne olmalı');
    const id=trim(raw.surah_id);
    const n=Number(raw.ayah_number);
    if(!validAyah(id,n))throw new Error('Geçersiz sure/ayet anahtarı');
    const base=blankAyah(id,n);
    const arabic=isObj(raw.arabic)?raw.arabic:{};
    const translation=isObj(raw.translation)?raw.translation:{};
    const recitation=isObj(raw.recitation)?raw.recitation:{};
    const learning=isObj(raw.learning_note)?raw.learning_note:{};
    return {
      ...base,
      arabic:{
        text:trim(arabic.text)||null,
        source:normalizeSource(arabic.source),
        verification_status:cleanStatus(arabic.verification_status)
      },
      translation:{
        language:trim(translation.language)||'tr',
        withheld:translation.withheld===true,
        text:trim(translation.text)||null,
        source:normalizeSource(translation.source),
        verification_status:cleanStatus(translation.verification_status)
      },
      recitation:{
        audio_url:trim(recitation.audio_url)||null,
        qari:trim(recitation.qari)||null,
        riwayah:trim(recitation.riwayah)||null,
        source:normalizeSource(recitation.source),
        verification_status:cleanStatus(recitation.verification_status),
        rights_status:['unknown','cleared','restricted'].includes(recitation.rights_status)?recitation.rights_status:'unknown'
      },
      learning_note:{
        text:trim(learning.text)||null,
        source:normalizeSource(learning.source),
        verification_status:cleanStatus(learning.verification_status)
      },
      verification:normalizeVerification(raw.verification),
      updated_at:iso(raw.updated_at)||new Date().toISOString()
    };
  }

  function sourcePresent(src){
    return !!(src&&(src.provider||src.reference||src.url||src.edition));
  }
  function sourceGate(record){
    const reasons=[];
    if(!record)reasons.push('missing_record');
    if(!record)return {ready:false,reasons};

    if(!record.arabic?.text)reasons.push('arabic_text_missing');
    if(!sourcePresent(record.arabic?.source))reasons.push('arabic_source_missing');
    if(record.arabic?.verification_status!=='production_ready')reasons.push('arabic_not_source_ready');

    // A withheld meal (its use is not cleared) does not hold the ayah back: it is read, heard and memorised without one.
    if(record.translation?.withheld!==true){
      if(!record.translation?.text)reasons.push('translation_text_missing');
      if(!sourcePresent(record.translation?.source))reasons.push('translation_source_missing');
      if(record.translation?.verification_status!=='production_ready')reasons.push('translation_not_source_ready');
    }

    return {ready:reasons.length===0,reasons};
  }
  function expertReleaseGate(record){
    const source=sourceGate(record);
    const reasons=[...source.reasons];
    if(!record)return {ready:false,reasons};
    if(record.verification?.religious_release_ready!==true)reasons.push('religious_release_ready_false');
    if(record.verification?.verification_status!=='production_ready')reasons.push('record_not_production_ready');
    if(!record.verification?.verified_by)reasons.push('verified_by_missing');
    if(!record.verification?.verified_at)reasons.push('verified_at_missing');
    return {ready:reasons.length===0,reasons};
  }
  function recitationGate(record){
    const reasons=[];
    if(!record?.recitation?.audio_url)reasons.push('recitation_audio_missing');
    if(!record?.recitation?.source||!sourcePresent(record.recitation.source))reasons.push('recitation_source_missing');
    if(record?.recitation?.verification_status!=='production_ready')reasons.push('recitation_not_production_ready');
    if(record?.recitation?.rights_status!=='cleared')reasons.push('recitation_rights_not_cleared');
    if(!record?.recitation?.source?.license)reasons.push('recitation_license_missing');
    if(!record?.recitation?.source?.rights_reference)reasons.push('recitation_rights_reference_missing');
    return {ready:reasons.length===0,reasons};
  }
  function learningNoteGate(record){
    const reasons=[];
    if(!record?.learning_note?.text)reasons.push('learning_note_missing');
    if(!sourcePresent(record?.learning_note?.source))reasons.push('learning_note_source_missing');
    if(record?.learning_note?.verification_status!=='production_ready')reasons.push('learning_note_not_production_ready');
    return {ready:reasons.length===0,reasons};
  }

  function register(raw){
    const normalized=normalizeAyah(raw);
    store[key(normalized.surah_id,normalized.ayah_number)]=normalized;
    return clone(normalized);
  }
  function internalGet(id,n){
    if(!validAyah(id,Number(n)))return null;
    const rec=store[key(id,n)];
    return rec?clone(rec):null;
  }
  function productionGet(id,n){
    const rec=internalGet(id,n);
    if(!rec)return null;
    const result=sourceGate(rec);
    if(!result.ready)return null;
    const safe=clone(rec);
    if(!recitationGate(rec).ready)safe.recitation=blankAyah(id,n).recitation;
    if(!learningNoteGate(rec).ready)safe.learning_note=blankAyah(id,n).learning_note;
    return safe;
  }
  function productionSurah(id){
    if(!validSurah(id))return [];
    const out=[];
    for(let n=1;n<=ayahCount(id);n++){
      const rec=productionGet(id,n);
      if(rec)out.push(rec);
    }
    return out;
  }
  function hasPayload(rec){
    return !!(
      rec?.arabic?.text||
      rec?.translation?.text||
      rec?.recitation?.audio_url||
      rec?.learning_note?.text||
      sourcePresent(rec?.arabic?.source)||
      sourcePresent(rec?.translation?.source)||
      sourcePresent(rec?.recitation?.source)||
      sourcePresent(rec?.learning_note?.source)
    );
  }
  function readiness(id,n){
    const rec=internalGet(id,n);
    return sourceGate(rec);
  }
  function expertReadiness(id,n){
    const rec=internalGet(id,n);
    return expertReleaseGate(rec);
  }
  function audioReadiness(id,n){
    const rec=internalGet(id,n);
    const source=sourceGate(rec);
    if(!source.ready)return {ready:false,reasons:[...source.reasons]};
    return recitationGate(rec);
  }
  function learningNoteReadiness(id,n){
    const rec=internalGet(id,n);
    const source=sourceGate(rec);
    if(!source.ready)return {ready:false,reasons:[...source.reasons]};
    return learningNoteGate(rec);
  }
  function inventory(){
    const all=[];
    for(const id of Object.keys(SURAH_META)){
      for(let n=1;n<=ayahCount(id);n++){
        const rec=internalGet(id,n);
        const source=sourceGate(rec);
        const expert=expertReleaseGate(rec);
        all.push({
          surah_id:id,
          ayah_number:n,
          exists:hasPayload(rec),
          source_ready:source.ready,
          production_ready:source.ready,
          expert_release_ready:expert.ready,
          verification_status:rec?.verification?.verification_status||'missing',
          religious_release_ready:rec?.verification?.religious_release_ready===true,
          reasons:[...source.reasons],
          expert_reasons:[...expert.reasons]
        });
      }
    }
    return all;
  }
  function summary(){
    const inv=inventory();
    return {
      schema_version:SCHEMA_VERSION,
      total_slots:inv.length,
      registered:inv.filter(x=>x.exists).length,
      production_ready:inv.filter(x=>x.source_ready).length,
      source_ready:inv.filter(x=>x.source_ready).length,
      expert_release_ready:inv.filter(x=>x.expert_release_ready).length,
      blocked:inv.filter(x=>!x.source_ready).length
    };
  }

  // Pre-create no user-facing text. The six-surah pack starts entirely blocked.
  for(const id of Object.keys(SURAH_META)){
    for(let n=1;n<=ayahCount(id);n++){
      store[key(id,n)]=blankAyah(id,n);
    }
  }

  const api={
    schemaVersion:SCHEMA_VERSION,
    statuses:[...STATUS],
    surahs:clone(SURAH_META),
    register,
    internalGet,
    getAyah:productionGet,
    getSurah:productionSurah,
    readiness,
    expertReadiness,
    audioReadiness,
    learningNoteReadiness,
    inventory,
    summary,
    canRender:(id,n)=>readiness(id,n).ready,
    assertProductionReady:(id,n)=>{
      const r=expertReadiness(id,n);
      if(!r.ready)throw new Error('Kur’an içeriği uzman release onaylı değil: '+r.reasons.join(', '));
      return true;
    }
  };

  window.DEEN_QURAN_CONTENT=api;
  window.DEEN_QURAN=window.DEEN_QURAN||{};
  window.DEEN_QURAN.content=api;
  window.DEEN_QURAN.getVerifiedAyah=productionGet;
  window.DEEN_QURAN.getVerifiedSurah=productionSurah;
  window.DEEN_QURAN.contentReadiness=readiness;
  window.DEEN_QURAN.expertReleaseReadiness=expertReadiness;
  window.DEEN_QURAN.audioReadiness=audioReadiness;

  // User-facing guard: content renderers use source-verified Arabic + translation; expert release certification is tracked separately.
  window.DEEN_QURAN.renderVerifiedAyah=function(id,n,renderer){
    const record=productionGet(id,n);
    if(!record)return false;
    if(typeof renderer!=='function')return false;
    renderer(clone(record));
    return true;
  };

  document.documentElement.dataset.deenQuranContent='v10920';
})();

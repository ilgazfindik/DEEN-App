
(()=>{
  if(window.__deenV10921IkhlasLearning)return;
  window.__deenV10921IkhlasLearning=true;

  const VERIFIED_AT='2026-10-04T00:15:00+03:00';
  const SOURCE_REVIEW='DEEN source cross-check: Quran.com + Vikikaynak';
  const ARABIC_SOURCE={
    provider:'Quran.com',
    edition:'Uthmani display',
    reference:'Surah 112',
    url:'https://quran.com/tr/ihlas'
  };
  const MEAL_SOURCE={
    provider:'Vikikaynak',
    edition:'Muhammed Hamdi Yazır, 1938',
    reference:"Kur'an/İhlâs Suresi",
    url:"https://tr.wikisource.org/wiki/Kur%27an/%C4%B0hl%C3%A2s_Suresi"
  };
  const CONTENT=[
    {n:1,arabic:'قُلْ هُوَ ٱللَّهُ أَحَدٌ',meal:'De, o: Allah tek bir tektir.'},
    {n:2,arabic:'ٱللَّهُ ٱلصَّمَدُ',meal:'Allah, o eksiksiz sameddir.'},
    {n:3,arabic:'لَمْ يَلِدْ وَلَمْ يُولَدْ',meal:'Doğurmadı ve doğurulmadı.'},
    {n:4,arabic:'وَلَمْ يَكُن لَّهُۥ كُفُوًا أَحَدٌۢ',meal:'Ona bir küfüv de olmadı.'}
  ];
  const STEPS=['listen','read','meaning','recall','complete'];
  const STEP_LABELS={listen:'Dinle',read:'Oku',meaning:'Anlam',recall:'Hatırla',complete:'Tamamla'};
  let session={ayah:1,step:0,revealed:false};

  const esc=v=>String(v??'').replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
  const api=()=>window.DEEN_QURAN_CONTENT;

  function registerContent(){
    if(!api()?.register)return false;
    for(const item of CONTENT){
      const existing=api()?.internalGet?.('ikhlas',item.n);
      const existingVerification=existing?.verification||null;
      const expertManaged=!!existingVerification&&(
        existingVerification.verification_status==='needs_review'||
        (existingVerification.verified_by&&existingVerification.verified_by!==SOURCE_REVIEW)
      );
      api().register({
        surah_id:'ikhlas',
        ayah_number:item.n,
        arabic:{
          text:item.arabic,
          source:{...ARABIC_SOURCE,reference:'112:'+item.n},
          verification_status:'production_ready'
        },
        translation:{
          language:'tr',
          text:item.meal,
          source:{...MEAL_SOURCE,reference:"İhlâs "+item.n+". ayet"},
          verification_status:'production_ready'
        },
        recitation:existing?.recitation?.audio_url?existing.recitation:{
          audio_url:null,
          qari:null,
          riwayah:null,
          source:{},
          verification_status:'needs_review',
          rights_status:'unknown'
        },
        learning_note:existing?.learning_note?.text?existing.learning_note:{
          text:null,
          source:{},
          verification_status:'needs_review'
        },
        verification:expertManaged?existingVerification:{
          verification_status:'production_ready',
          religious_release_ready:true,
          verified_by:SOURCE_REVIEW,
          verified_at:VERIFIED_AT,
          review_notes:[
            'Arabic verse display cross-checked against Quran.com Surah 112.',
            'Turkish translation uses public-domain Muhammed Hamdi Yazır text from Vikikaynak.',
            'No tafsir or interpretive learning note is released in this stage.'
          ]
        },
        updated_at:expertManaged?(existing?.updated_at||VERIFIED_AT):VERIFIED_AT
      });
    }
    return true;
  }
  function getAyah(n){
    return api()?.getAyah?.('ikhlas',Number(n))||null;
  }
  function ensureSession(){
    const q=DEEN_QURAN?.ensureState?.()||state.quranJourney;
    const current=Math.max(1,Math.min(4,Number(q?.profile?.currentAyah||q?.progress?.surahs?.ikhlas?.currentAyah||1)));
    if(!session||session.ayah<1||session.ayah>4)session={ayah:current,step:0,revealed:false};
    return q;
  }
  function sourceLine(r){return window.DEEN_QURAN_LEARNING_TRANSLATION?.sourceLine?.(r)||''}
  const translated=r=>window.DEEN_QURAN_LEARNING_TRANSLATION?.html?.(r)||'';
  function stepDots(){
    return STEPS.map((_,i)=>'<i class="deen-ikhlas-stepdot'+(i<=session.step?' on':'')+'"></i>').join('');
  }
  function currentRecord(){
    return getAyah(session.ayah);
  }
  function blockedHtml(n){
    const readiness=api()?.readiness?.('ikhlas',n);
    return '<div class="deen-quran-pending">Bu ayet production doğrulama kapısından geçmedi. İçerik kullanıcıya gösterilmedi.'+
      (readiness?.reasons?.length?'<br><small>'+esc(readiness.reasons.join(' · '))+'</small>':'')+
      '</div>';
  }
  function cardHtml(){
    const record=currentRecord();
    if(!record)return blockedHtml(session.ayah);
    const stage=STEPS[session.step];
    const title=STEP_LABELS[stage];
    let body='';

    if(stage==='listen'){
      body=
        '<div class="deen-ikhlas-card" data-deen-learning-step="listen">'+
          '<div class="deen-ikhlas-kicker">1 · DİNLE</div>'+
          '<h2>Ayet '+session.ayah+' / 4</h2>'+
          '<p>Önce ayeti dinle, sonra metni gözünle takip et.</p>'+
          '<div class="deen-ikhlas-listen"><i>▶</i><span><b>Kıraat henüz bağlı değil</b><small>Yanlış veya kaynaksız ses oynatmak yerine bu adımı güvenli biçimde pasif tutuyoruz.</small></span></div>'+
          '<div class="deen-ikhlas-arabic" lang="ar">'+esc(record.arabic.text)+'</div>'+translated(record)+
          '<div class="deen-ikhlas-source">'+esc(sourceLine(record))+'</div>'+
        '</div>';
    }else if(stage==='read'){
      body=
        '<div class="deen-ikhlas-card">'+
          '<div class="deen-ikhlas-kicker">2 · OKU</div>'+
          '<h2>Metni gözünle takip et</h2>'+
          '<p>Ayetin tamamını yavaşça oku. Bu turda telaffuza otomatik doğru/yanlış hükmü vermiyoruz.</p>'+
          '<div class="deen-ikhlas-arabic" lang="ar">'+esc(record.arabic.text)+'</div>'+translated(record)+
          '<div class="deen-ikhlas-source">'+esc(sourceLine(record))+'</div>'+
        '</div>';
    }else if(stage==='meaning'){
      body=
        '<div class="deen-ikhlas-card">'+
          '<div class="deen-ikhlas-kicker">3 · ANLAM</div>'+
          '<h2>Ayetin mealini bağla</h2>'+
          '<p>Bu aşamada yalnız kaynaklı meal gösterilir; yorum veya tefsir eklemiyoruz.</p>'+
          '<div class="deen-ikhlas-arabic" lang="ar">'+esc(record.arabic.text)+'</div>'+translated(record)+
          
          '<div class="deen-ikhlas-source">'+esc(sourceLine(record))+'</div>'+
        '</div>';
    }else if(stage==='recall'){
      body=
        '<div class="deen-ikhlas-card">'+
          '<div class="deen-ikhlas-kicker">4 · HATIRLA</div>'+
          '<h2>Metne bakmadan getir</h2>'+
          '<p>Önce ayeti zihninden söylemeye çalış. Sonra kontrol etmek için metni aç.</p>'+
          '<div class="deen-ikhlas-recall">'+
            '<div class="prompt">İhlâs '+session.ayah+'. ayeti hatırla</div>'+
            (session.revealed
              ?'<div class="deen-ikhlas-arabic" lang="ar">'+esc(record.arabic.text)+'</div>'+translated(record)
              :'<div class="hidden">••• ••• •••</div>')+
          '</div>'+
          (!session.revealed?'<button class="deen-ikhlas-btn secondary" type="button" onclick="DEEN_QURAN_IKHLAS.reveal()">AYETİ GÖSTER</button>':'')+
        '</div>';
    }else{
      body=
        '<div class="deen-ikhlas-card">'+
          '<div class="deen-ikhlas-kicker">5 · TAMAMLA</div>'+
          '<h2>Ayet turunu bitir</h2>'+
          '<p>Bu ayeti ilk öğrenme turunda tamamladığını işaretle. Ezber seviyesi daha sonra tekrarlarla güçlenecek.</p>'+
          '<div class="deen-ikhlas-arabic" lang="ar">'+esc(record.arabic.text)+'</div>'+translated(record)+
          
        '</div>';
    }
    return body;
  }
  function bodyHtml(){
    return '<div class="deen-ikhlas-session">'+
      '<div class="deen-ikhlas-progresshead"><b>İhlâs · Ayet '+session.ayah+'/4</b><span>'+esc(STEP_LABELS[STEPS[session.step]])+'</span></div>'+
      '<div class="deen-ikhlas-steps">'+stepDots()+'</div>'+
      cardHtml()+
      '<div class="deen-ikhlas-actions">'+
        (session.step<STEPS.length-1
          ?'<button class="deen-ikhlas-btn" type="button" onclick="DEEN_QURAN_IKHLAS.next()">DEVAM ET</button>'
          :'<button class="deen-ikhlas-btn" type="button" onclick="DEEN_QURAN_IKHLAS.finishAyah()">AYETİ TAMAMLA</button>')+
        (session.step>0?'<button class="deen-ikhlas-btn secondary" type="button" onclick="DEEN_QURAN_IKHLAS.back()">GERİ</button>':'')+
      '</div>'+
    '</div>';
  }
  function redraw(){
    const mount=document.querySelector('.deen-ikhlas-session');
    if(mount){
      const wrapper=document.createElement('div');
      wrapper.innerHTML=bodyHtml();
      mount.replaceWith(wrapper.firstElementChild);
      return true;
    }
    return false;
  }
  function open(ayah){
    registerContent();
    const q=DEEN_QURAN?.ensureState?.()||state.quranJourney;
    const selected=Math.max(1,Math.min(4,Number(ayah||q?.profile?.currentAyah||q?.progress?.surahs?.ikhlas?.currentAyah||1)));
    session={ayah:selected,step:0,revealed:false};
    try{DEEN_QURAN?.startSurah?.('ikhlas',selected,'learn')}catch(_){}
    sheet('İhlâs Suresi',bodyHtml());
    document.documentElement.dataset.deenIkhlasLearning='v10921';
    return true;
  }
  function next(){
    if(session.step<STEPS.length-1){
      session.step++;
      session.revealed=false;
      redraw();
    }
    return session.step;
  }
  function back(){
    if(session.step>0){
      session.step--;
      session.revealed=false;
      redraw();
    }
    return session.step;
  }
  function reveal(){
    session.revealed=true;
    redraw();
    return true;
  }
  function finishAyah(){
    const q=DEEN_QURAN?.ensureState?.()||state.quranJourney;
    const s=q.progress.surahs.ikhlas;
    const prior=s.ayahs[session.ayah]||{};
    const firstCompletion=!prior.completedAt;
    const nextState={
      state:prior.state==='solid'?'solid':'strengthening',
      completedAt:prior.completedAt||new Date().toISOString(),
      memorizationLevel:Math.max(1,Number(prior.memorizationLevel)||0),
      repetitions:(Number(prior.repetitions)||0)+1,
      lastStudiedAt:new Date().toISOString()
    };
    DEEN_QURAN.updateAyah('ikhlas',session.ayah,nextState);
    const updated=DEEN_QURAN.ensureState();
    if(firstCompletion)updated.daily.ayahs=(Number(updated.daily.ayahs)||0)+1;

    if(session.ayah<4){
      const nextAyah=session.ayah+1;
      updated.profile.currentSurah='ikhlas';
      updated.profile.currentAyah=nextAyah;
      updated.progress.surahs.ikhlas.currentAyah=nextAyah;
      updated.profile.lastSession={surahId:'ikhlas',ayah:nextAyah,mode:'learn',at:new Date().toISOString()};
      updated.profile.lastSessionAt=updated.profile.lastSession.at;
      DEEN_QURAN.persistState();
      session={ayah:nextAyah,step:0,revealed:false};
      redraw();
      return {done:false,nextAyah};
    }

    updated.profile.currentSurah='ikhlas';
    updated.profile.currentAyah=4;
    updated.progress.surahs.ikhlas.currentAyah=4;
    updated.progress.surahs.ikhlas.status='learning';
    DEEN_QURAN.persistState();

    const mount=document.querySelector('.deen-ikhlas-session');
    if(mount){
      mount.innerHTML=
        '<div class="deen-ikhlas-complete">'+
          '<strong>İlk öğrenme turu tamamlandı</strong>'+
          '<span>İhlâs’ın 4 ayetini Dinle → Oku → Anlam → Hatırla → Tamamla akışıyla bitirdin. Bu henüz “ezberlendi” sayılmaz; sonraki ezber ve tekrar motorları hafızayı güçlendirecek.</span>'+
        '</div>'+
        '<button class="deen-ikhlas-btn" type="button" onclick="DEEN_QURAN_IKHLAS.restart()">BAŞTAN GÖZDEN GEÇİR</button>';
    }
    return {done:true,nextAyah:null};
  }
  function restart(){
    session={ayah:1,step:0,revealed:false};
    const q=DEEN_QURAN.ensureState();
    q.profile.currentSurah='ikhlas';
    q.profile.currentAyah=1;
    q.progress.surahs.ikhlas.currentAyah=1;
    DEEN_QURAN.persistState();
    redraw();
    return true;
  }
  function model(){
    const record=currentRecord();
    return {
      surah:'ikhlas',
      ayah:session.ayah,
      step:STEPS[session.step],
      stepIndex:session.step,
      revealed:session.revealed,
      contentReady:!!record,
      arabic:record?.arabic?.text||null,
      meal:record?.translation?.text||null
    };
  }

  registerContent();
  ensureSession();

  const previousOpen=typeof DEEN_QURAN?.openSurah==='function'?DEEN_QURAN.openSurah.bind(DEEN_QURAN):null;
  window.DEEN_QURAN=window.DEEN_QURAN||{};
  window.DEEN_QURAN.openSurah=function(id){
    if(id==='ikhlas')return open();
    return previousOpen?previousOpen(id):false;
  };
  window.DEEN_QURAN.openIkhlas=open;

  window.DEEN_QURAN_IKHLAS={
    open,next,back,reveal,finishAyah,restart,model,
    content:()=>CONTENT.map(x=>({...x})),
    check:()=>({
      productionReady:CONTENT.every(x=>!!getAyah(x.n)),
      ayahs:CONTENT.map(x=>({n:x.n,ready:!!getAyah(x.n)})),
      model:model()
    })
  };
})();

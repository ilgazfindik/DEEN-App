
(()=>{
  let lessonBefore=null;
  let sectionBefore=null;
  let lastResultBadges=[];

  function achievements(){
    try{return Array.isArray(state?.achievements)?[...state.achievements]:[]}
    catch(_){return[]}
  }
  function snapshot(){return new Set(achievements())}
  function diff(before){
    const b=before||new Set();
    return achievements().filter(id=>!b.has(id)&&window.DEEN_BADGE_ART?.known?.(id));
  }
  function clearResultArt(){
    const medal=document.getElementById('resultMedal');
    if(!medal)return;
    medal.classList.remove('deen-result-badge-art','deen-badge-art');
    delete medal.dataset.badgeId;
    medal.style.removeProperty('background-image');
    medal.style.removeProperty('background-position');
    medal.style.removeProperty('background-size');
    medal.style.removeProperty('background-repeat');
    medal.removeAttribute('role');
    medal.removeAttribute('aria-label');
  }
  function renderResultBadge(ids){
    const id=(ids||[])[0];
    if(!id||!window.DEEN_BADGE_ART?.known?.(id))return false;
    const medal=document.getElementById('resultMedal');
    if(!medal)return false;
    medal.classList.add('deen-result-badge-art');
    medal.dataset.badgeId=id;
    medal.setAttribute('role','img');
    let label=id;
    try{label=badges().find(b=>b.id===id)?.name||id}catch(_){}
    medal.setAttribute('aria-label','Yeni rozet · '+label);
    window.DEEN_BADGE_ART.apply(medal,id,{size:118});
    lastResultBadges=[...ids];
    return true;
  }

  document.addEventListener('deen:lesson-result-before',()=>{
    lessonBefore=snapshot();
    lastResultBadges=[];
    clearResultArt();
  },true);
  document.addEventListener('deen:lesson-result',()=>{
    const ids=diff(lessonBefore);
    lessonBefore=null;
    if(ids.length)requestAnimationFrame(()=>renderResultBadge(ids));
  },true);

  document.addEventListener('deen:section-result-before',()=>{
    sectionBefore=snapshot();
    lastResultBadges=[];
    clearResultArt();
  },true);
  document.addEventListener('deen:section-result',()=>{
    const ids=diff(sectionBefore);
    sectionBefore=null;
    if(ids.length)requestAnimationFrame(()=>renderResultBadge(ids));
  },true);

  function audit(){
    const registry=window.DEEN_BADGE_ART;
    let defined=[];
    try{defined=badges().map(b=>String(b.id))}catch(_){}
    const atlas=registry?.ids?[...registry.ids]:[];
    const missingAchievementArt=defined.filter(id=>!registry?.known?.(id));
    const orphanAtlas=atlas.filter(id=>!defined.includes(id));
    const savedUnknown=achievements().filter(id=>!registry?.known?.(id));
    let unitTitles=[];
    try{unitTitles=Array.isArray(UNIT_TITLES)?[...UNIT_TITLES]:[]}catch(_){}
    const openPopup=document.querySelector('.gf-reward-modal[open],.gf-reward-modal');
    const popupArt=openPopup?.querySelector('.deen-reward-badge-art[data-badge-id]')||null;
    const popupMissing=openPopup?.querySelector('.deen-reward-badge-missing')||null;
    const resultArt=document.querySelector('#resultMedal.deen-result-badge-art[data-badge-id]');
    const profile=registry?.check?.()||null;
    const issues=[];
    if(!registry)issues.push('achievement_registry_missing');
    if(missingAchievementArt.length)issues.push('achievement_art_missing');
    if(savedUnknown.length)issues.push('saved_achievement_unknown');
    if(popupMissing)issues.push('open_reward_badge_missing_art');
    return{
      version:'10.9.11',
      build:'9212badgecleanup1',
      achievement:{
        defined,
        atlas,
        missingAchievementArt,
        orphanAtlas,
        savedUnknown,
        profile,
        popup:popupArt?.dataset.badgeId||null,
        result:resultArt?.dataset.badgeId||null,
        lastResultBadges:[...lastResultBadges]
      },
      unitTitles:{
        expected:unitTitles.length,
        values:[...unitTitles],
        collectible:false,
        note:'Unit completion labels are progression titles, not collectible badges. They intentionally have no badge artwork.'
      },
      issues,
      pass:issues.length===0
    };
  }

  window.DEEN_BADGE_AUDIT={version:'10.9.11',build:'9212badgecleanup1',run:audit,snapshot:audit};
  document.documentElement.dataset.deenBadgeSurfaces='v10910';
})();

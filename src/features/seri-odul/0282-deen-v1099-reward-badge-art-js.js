
window.DEEN_REWARD_BADGE_ART={
  version:'10.9.11',
  build:'9212badgecleanup1',
  asset:'assets/badges/deen-badges-atlas.webp',
  ids:['first','streak7','lessons25','master','final','xp1000','perfect10','reviews10','lessons50','xp5000','streak30','streak100','lessons100','perfect25','xp10000','correct1000','reviews50','city5','city20','story1'],
  check:()=>({
    css:!!document.getElementById('deen-v1099-reward-badge-art-css'),
    openReward:!!document.querySelector('.gf-reward-modal[open]'),
    art:!!document.querySelector('.gf-reward-modal .deen-reward-badge-art[data-badge-id]')
  })
};

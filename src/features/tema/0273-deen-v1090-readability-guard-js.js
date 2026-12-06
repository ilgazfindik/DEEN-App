
(()=>{
  if(window.__deenV1090Readability)return;
  window.__deenV1090Readability=true;
  document.documentElement.dataset.deenReadability='v1';
  window.DEEN_READABILITY={
    version:'10.9.0',
    build:'9191readability1',
    check:()=>({
      css:!!document.getElementById('deen-v1090-readability-guard-css'),
      stat:getComputedStyle(document.querySelector('.stat-copy small')||document.body).fontSize,
      path:getComputedStyle(document.querySelector('.lp-label small')||document.body).fontSize,
      nav:getComputedStyle(document.querySelector('.bottomnav .navbtn')||document.body).fontSize
    })
  };
})();

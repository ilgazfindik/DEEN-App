
(()=>{
if(window.__deenV10973QuranMobileIntegration)return;
window.__deenV10973QuranMobileIntegration=true;
document.documentElement.dataset.deenQuranMobileIntegration='v10973';
window.DEEN_QURAN_MOBILE_INTEGRATION={
  audit:()=>({
    build:'9290quranmobile1',
    viewport:{w:window.innerWidth,h:window.innerHeight},
    phone:!!document.querySelector?.('.phone'),
    quran:!!document.querySelector?.('#leagueScreenBody .deen-quran-dashboard'),
    bottomNav:!!document.querySelector?.('.bottomnav')
  })
};
})();

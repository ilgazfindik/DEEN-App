
(()=>{
 if(window.__deenV9912AuthMock)return;window.__deenV9912AuthMock=true;
 function notice(provider){
  const msg=provider+' ile hesap girişi sonraki backend aşamasında aktif edilecek.';
  try{toast?.(msg)}catch(e){alert(msg)}
 }
 window.DEEN_AUTH_MOCK={version:'9.9.12-AUTH-MOCK',notice};
})();

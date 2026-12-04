
(()=>{
  function verify(){
    const root=document.querySelector('#v998Onboarding[data-step="0"]');
    if(!root)return null;
    const hero=root.querySelector('.v9912-login-hero');
    const sep=root.querySelector('.v9912-or');
    return{
      hero:!!hero,
      separator:!!sep,
      authButtons:root.querySelectorAll('.v9912-authbtn').length,
      dots:root.querySelectorAll('.v998-dots i').length,
      appleSvg:!!root.querySelector('.v9912-authico.applemark svg')
    };
  }
  window.DEEN_WELCOME_FINAL={version:'10.6.6',verify};
})();

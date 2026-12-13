
(()=>{
  if(window.__deenV1089Typography)return;
  window.__deenV1089Typography=true;

  const RTL=new Set(['ar','fa','ur','he']);
  const normalize=locale=>String(locale||'tr').trim().toLowerCase().replace('_','-');

  function setLocale(locale){
    const value=normalize(locale);
    const base=value.split('-')[0]||'tr';
    document.documentElement.lang=value;
    document.documentElement.dir=RTL.has(base)?'rtl':'ltr';
    document.documentElement.dataset.deenLocale=value;
    return {locale:value,dir:document.documentElement.dir};
  }

  const current=normalize(document.documentElement.lang||'tr');
  if(!document.documentElement.dir){
    document.documentElement.dir=RTL.has(current.split('-')[0])?'rtl':'ltr';
  }
  document.documentElement.dataset.deenTypography='multilingual-v1';

  if(document.fonts?.ready){
    document.fonts.ready.then(()=>{
      document.documentElement.dataset.deenFontsReady='1';
    }).catch(()=>{});
  }

  // Right-to-left pages: a counter written "3 / 8" is shown as "8 / 3", because the spaces around the slash split it into
  // separate runs. Isolate every "n / m" left-to-right (LRI … PDI) in text added while the page is right-to-left.
  (()=>{
    const RE=/(^|[^⁦\d])(\d+\s*\/\s*\d+)(?!\d|⁩)/g;
    // Turkish screens: the stage title "Ünite Challenge" is a translation key in every language; only its Turkish face changes.
    const tr=()=>/^tr/.test(document.documentElement.lang||'tr'),rtl=()=>document.documentElement.dir==='rtl',on=()=>rtl()||tr();
    const fix=n=>{const d=n.data;let v=d;
      if(tr()&&v.indexOf('Challenge')>=0)v=v.replace(/Ünite Challenge/g,'Ünite Meydan Okuması');
      if(rtl()&&v.indexOf('/')>=0&&!/[A-Za-zÇĞİÖŞÜçğıöşü]{2}/.test(v)){RE.lastIndex=0;v=v.replace(RE,(m,p,c)=>p+'\u2066'+c+'\u2069')}
      if(v!==d)n.data=v};
    const walk=root=>{if(!root)return;if(root.nodeType===3){fix(root);return}if(root.nodeType!==1||/^(SCRIPT|STYLE|TEXTAREA|INPUT)$/.test(root.nodeName))return;const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);while(w.nextNode())fix(w.currentNode)};
    let queue=new Set(),raf=0;
    const flush=()=>{raf=0;if(!on()){queue.clear();return}const q=queue;queue=new Set();for(const n of q)if(n.isConnected)walk(n)};
    const mo=new MutationObserver(list=>{if(!on())return;for(const m of list){if(m.type==='characterData')queue.add(m.target);else for(const n of m.addedNodes)queue.add(n)}if(!raf&&queue.size)raf=requestAnimationFrame(flush)});
    const start=()=>{if(!document.body)return setTimeout(start,50);mo.observe(document.body,{childList:true,subtree:true,characterData:true});if(on())walk(document.body)};
    start();
    new MutationObserver(()=>{if(on()&&document.body)walk(document.body)}).observe(document.documentElement,{attributes:true,attributeFilter:['dir','lang']});
  })();

  window.DEEN_TYPOGRAPHY={
    version:'10.8.9',
    build:'9190multitype1',
    primary:'Nunito Sans',
    fallback:'Noto Sans',
    arabic:'Noto Sans Arabic',
    setLocale,
    check:()=>({
      locale:document.documentElement.lang,
      dir:document.documentElement.dir,
      font:getComputedStyle(document.body).fontFamily,
      ready:document.documentElement.dataset.deenFontsReady||'0',
      css:!!document.getElementById('deen-v1089-multilingual-typography-css')
    })
  };
})();

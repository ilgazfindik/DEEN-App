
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
    // Turkish screens: "Ünite Challenge" and the like are translation keys in every language; only their Turkish face changes.
    const tr=()=>/^tr/.test(document.documentElement.lang||'tr'),rtl=()=>document.documentElement.dir==='rtl',on=()=>rtl()||tr();
    const fix=n=>{const d=n.data;let v=d;
      if(tr()&&/Challenge|Daily Journey|Smart Review/.test(v))v=v.replace(/10 Soru(?:luk)? Challenge/g,'10 Soruluk Meydan Okuma').replace(/([\wçğıöşüÇĞİÖŞÜ’'.]) Challenge(?=$|[\s.,·!?:)])/g,'$1 Meydan Okuması').replace(/Challenge (?=öncesi|ödülü|hazır|XP)/g,'Meydan okuma ').replace(/\bChallenge\b/g,'Meydan Okuma').replace(/Daily Journey/g,'Bugünkü Yolculuk').replace(/Smart Review/g,'Akıllı Tekrar');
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

  // Arabic counts its nouns in five ways: 1, 2, 3-10, 11-99 and whole hundreds. The third argument asks for the form after a
  // preposition or a verb (بعد يومين), which differs for two.
  const NOUN={'يوم':['يوم واحد','يومان','يومين','أيام','يومًا'],'درس':['درس واحد','درسان','درسين','دروس','درسًا'],'سؤال':['سؤال واحد','سؤالان','سؤالين','أسئلة','سؤالًا'],'آية':['آية واحدة','آيتان','آيتين','آيات','آية'],'نقطة':['نقطة واحدة','نقطتان','نقطتين','نقاط','نقطة'],'بطاقة':['بطاقة واحدة','بطاقتان','بطاقتين','بطاقات','بطاقة']};
  window.DEEN_AR=(n,noun,after)=>{const f=NOUN[noun],k=Number(n),r=k%100;if(!f||!Number.isFinite(k))return n+' '+noun;if(k===1)return f[0];if(k===2)return f[after?2:1];return n+' '+(r>=3&&r<=10?f[3]:r>=11?f[4]:noun)};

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

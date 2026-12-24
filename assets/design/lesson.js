/* Lesson answer choices on the design system.
   The lesson engine still renders and grades every question; this layer only adds
   presentation to the choice-based types (multiple choice, card choice, scenario,
   odd one out, error spotting, listening, next word, true/false): A/B/C/D answer cards in a 2×2 grid when every option is
   short (a single column otherwise) and a heading in the reference style (learning-style
   chip, title with a gold accent, star rule). Letters come from a data attribute drawn by
   CSS, so option text, order and state classes stay exactly as the engine set them.
   Sequence building keeps its own tap-to-place flow and only gets the heading and card styling. */
(()=>{
 'use strict';
 if(window.DEEN_DS_LESSON)return;
 const L={
  tr:{hidden:n=>n+' HATA SAKLANIYOR',hint:'TEK DOKUNUŞTA CEVAPLA',rapid:'HATIRLA · BASKI YOK',style:{child:'ÇOCUK ANLATIMI',teen:'GENÇ ANLATIMI',adult:'YETİŞKİN ANLATIMI'},
   title:{choice:['Doğru ','cevabı',' seç'],odd:['Uymayanı ','bul',''],error:['Hatayı ','bul',''],fix:['Hatayı ','düzelt',''],scenario:['En doğru ','davranışı',' seç'],
    tf:['Doğru mu, ','yanlış',' mı?'],word:['Eksik ','kelimeyi',' seç'],order:['Doğru ','sıraya',' diz'],listen:['Dinle ve ','doğru',' cevabı seç']}},
  en:{hidden:n=>n===1?'1 MISTAKE HIDDEN':n+' MISTAKES HIDDEN',hint:'ANSWER WITH ONE TAP',rapid:'RECALL · NO PRESSURE',style:{child:'CHILD LEARNING STYLE',teen:'TEEN LEARNING STYLE',adult:'ADULT LEARNING STYLE'},
   title:{choice:['Choose the ','correct',' answer'],odd:['Find the one that ','doesn’t fit',''],error:['Spot the ','mistake',''],fix:['','Correct',' the mistake'],scenario:['Choose the ','best',' response'],
    tf:['True or ','false','?'],word:['Choose the ','missing',' word'],order:['Put them in the ','right',' order'],listen:['Listen and choose the ','right',' answer'],match:['Find the ','matching',' pairs']}},
  ar:{hidden:n=>'يوجد '+n+' خطأ مخفي',hint:'أجب بلمسة واحدة',rapid:'تذكّر · بلا ضغط',style:{child:'أسلوب الأطفال',teen:'أسلوب الشباب',adult:'أسلوب البالغين'},
   title:{choice:['اختر الإجابة ','الصحيحة',''],odd:['ابحث عن ','المختلف',''],error:['اكتشف ','الخطأ',''],fix:['صحّح ','الخطأ',''],scenario:['اختر ','التصرّف الأفضل',''],
    tf:['صحيح أم ','خطأ','؟'],word:['اختر الكلمة ','الناقصة',''],order:['رتّبها ','بالترتيب الصحيح',''],listen:['استمع واختر ','الإجابة الصحيحة',''],match:['ابحث عن ','الأزواج المتطابقة','']}},
  de:{hidden:n=>n===1?'1 FEHLER VERSTECKT':n+' FEHLER VERSTECKT',hint:'MIT EINEM TIPP ANTWORTEN',rapid:'ERINNERN · OHNE DRUCK',style:{child:'LERNSTIL FÜR KINDER',teen:'LERNSTIL FÜR JUGENDLICHE',adult:'LERNSTIL FÜR ERWACHSENE'},
   title:{choice:['Wähle die ','richtige',' Antwort'],odd:['Finde, was ','nicht passt',''],error:['Finde den ','Fehler',''],fix:['Berichtige den ','Fehler',''],scenario:['Wähle die ','beste',' Reaktion'],
    tf:['Richtig oder ','falsch','?'],word:['Wähle das ','fehlende',' Wort'],order:['Bring sie in die ','richtige',' Reihenfolge'],listen:['Hör zu und wähle die ','richtige',' Antwort'],match:['Finde die ','passenden',' Paare']}},
  fr:{hidden:n=>n===1?'1 ERREUR CACHÉE':n+' ERREURS CACHÉES',hint:'RÉPONDS EN UN GESTE',rapid:'MÉMOIRE · SANS PRESSION',style:{child:'STYLE ENFANT',teen:'STYLE ADO',adult:'STYLE ADULTE'},
   title:{choice:['Choisis la ','bonne',' réponse'],odd:['Trouve ce qui ','ne va pas',''],error:['Repère l’','erreur',''],fix:['','Corrige',' l’erreur'],scenario:['Choisis la ','meilleure',' réaction'],
    tf:['Vrai ou ','faux',' ?'],word:['Choisis le mot ','manquant',''],order:['Remets-les dans le ','bon',' ordre'],listen:['Écoute et choisis la ','bonne',' réponse'],match:['Trouve les ','paires',' assorties']}}
 };
 // [container, option] pairs of the choice-based question types.
 const TYPES=[
  {kind:'choice',list:'.options.mc-standard',opt:'.option'},
  {kind:'choice',list:'.options.v852-card-grid',opt:'.option'},
  {kind:'scenario',list:'.v857-decisions',opt:'.option'},
  {kind:'odd',list:'.v858-odd-wrap',opt:'.v858-odd-card'},
  {kind:'error',list:'.v710-clues',opt:'.v710-clue'},
  {kind:'listen',list:'.v710-listen-options',opt:'.v710-listen-option'},
  {kind:'tf',list:'.v710-binary',opt:'button'},
  // The word bank is a single pick for "next word" but a tap-to-place sequence when a builder
  // zone is present; sequences get no letters (blocks move between zones).
  {kind:'order',list:'.v710-word-bank',opt:null,need:'.v710-builder-zone'},
  {kind:'word',list:'.v710-word-bank',opt:'.v710-word-chip'}
 ];
 // True/false shows a check and a cross (engine order: true first) instead of letters.
 const TF_MARKS=['✓','✕'];
 // Options longer than this (characters) do not fit a half-width card at 320–390px.
 const GRID_MAX=40; // longer answers read better full width than squeezed into half-width cards
 const COMPACT_MAX=24;
 const LETTERS='ABCDEFGH';
 function lang(){
  let code='';try{code=window.DEEN_APP_LOCALE?.get?.()||''}catch(_){}
  code=String(code||document.documentElement.lang||'tr').slice(0,2).toLowerCase();
  return L[code]?code:'tr';
 }
 // classList.add/toggle report a mutation even when nothing changes; write only real changes.
 const setClass=(el,c,on=true)=>{if(el.classList.contains(c)!==on)el.classList.toggle(c,on)};
 const visible=el=>!!el&&el.getClientRects().length>0&&getComputedStyle(el).display!=='none'&&getComputedStyle(el).visibility!=='hidden';

 function heading(kind,T){
  const head=document.createElement('div');head.className='ds-mc-head';head.dataset.dsKind=kind;
  // Most of these questions want the right statement, some want the error itself: the title says which.
  if(kind==='error'){try{const id=session.questions[session.index]?.id,src=(window.DEEN_BASE_QUESTIONS||QUESTIONS).concat(window.DEEN_EXTRA_QUESTIONS||[]).find(q=>q.id===id);if(/düzelt/i.test(src?.question_tr||''))kind='fix'}catch(_){}}
  const [a,b,c]=T.title[kind]||T.title.choice,title=document.createElement('h3');title.className='ds-mc-title';
  const em=document.createElement('em');em.textContent=b;title.append(document.createTextNode(a),em,document.createTextNode(c));
  const rule=document.createElement('span');rule.className='ds-mc-rule';rule.setAttribute('aria-hidden','true');rule.innerHTML='<i></i><b>✦</b><i></i>';
  head.append(title,rule);
  return head;
 }

 // Legacy lesson chrome goes down to 7px; lift anything below 12px to 12px.
 // Each element is checked once (again only when its classes change), and without forcing a
 // layout: the lesson DOM changes constantly and a full rescan was costly on slow phones.
 const floored=new WeakMap();
 function textFloor(root){
  for(const n of root.querySelectorAll('*')){
   const cls=n.getAttribute('class')||'';if(floored.get(n)===cls)continue;
   if(n.closest('svg')){floored.set(n,cls);continue}
   if(![...n.childNodes].some(c=>c.nodeType===3&&c.data.trim()))continue;
   floored.set(n,cls);
   const size=parseFloat(getComputedStyle(n).fontSize);
   if(size&&size<12)n.style.setProperty('font-size','12px','important');
  }
 }

 // German and French: the locale layers skip #answerArea so answers keep their content-pack
 // text, which also leaves the engine's Turkish controls there untranslated. Translate those
 // controls with the layers' own reviewed tables; answer text itself is never touched.
 const CHROME={
  de:{pair:'Gegenstück',concept:'Begriff',target:n=>n+(n===1?' ZIEL':' ZIELE')},
  fr:{pair:'Correspondance',concept:'Notion',target:n=>n+(n===1?' CIBLE':' CIBLES')}
 };
 const ANSWER='.ds-opt,.option,.option-label,.v710-word-chip,.v710-builder-piece,.v1017-card,.v710-clue,.v858-odd-card,.v710-listen-option,.v710-case,.v857-scene-story,#questionText';
 function translator(code){
  const api=code==='de'?window.DEEN_GERMAN_UI:code==='fr'?window.DEEN_FRENCH_UI:code==='ar'?window.DEEN_ARABIC_UI:null;
  if(!api?.translate)return null;
  return key=>{let v=null;try{v=api.translate(key)}catch(_){}return v&&v!==key?v:null};
 }
 // Write only real changes, so the lesson observer settles after one pass.
 const setText=(node,value)=>{if(value!=null&&node.data!==value)node.data=value};
 const setAttr=(el,name,value)=>{if(value!=null&&el.getAttribute(name)!==value)el.setAttribute(name,value)};
 // The narration buttons ("Soruyu dinle", "Açıklamayı dinle") are added after the locale layers
 // have run, so their Turkish label can stay; translate the label, its aria-label and the idle
 // label the button restores after playback, with the active layer's own table.
 function localizeSpeak(code){
  const tx=translator(code);if(!tx)return;
  for(const b of document.querySelectorAll('#lesson .v960-speak')){
   const label=b.querySelector('[data-v960-label]')||b.querySelector('span:last-child');
   const n=label&&[...label.childNodes].find(c=>c.nodeType===3&&c.data.trim());
   if(n){const v=tx(n.data.trim());if(v)setText(n,v)}
   for(const name of ['aria-label','data-idle-label']){const value=b.getAttribute(name);if(value){const v=tx(value.trim());if(v)setAttr(b,name,v)}}
  }
 }
 // Arabic translates the lesson controls itself, but the matching counter ("0 / 3 eşleşme") and the
 // odd-one-out target ("1 HEDEF") are redrawn on every tap and can land after its pass. Only those
 // two counters are handled here; everything else stays with the Arabic layer.
 function localizeCounters(area){
  const tx=translator('ar')||(()=>null),pairs=tx('eşleşme')||'تطابقات';
  for(const root of [area,document.querySelector('#quizView .v1017-hero')].filter(Boolean)){
   const walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);let n;
   while((n=walker.nextNode())){
    const key=n.data.trim();if(!key||n.parentElement.closest(ANSWER))continue;
    let m=key.match(/^(\d+) \/ (\d+) eşleşme$/);
    if(m){setText(n,n.data.replace(key,m[1]+' / '+m[2]+' '+pairs));continue}
    m=key.match(/^(\d+) HEDEF$/);
    if(m)setText(n,n.data.replace(key,m[1]+' هدف'));
   }
  }
 }
 function localizeChrome(area,code){
  const C=CHROME[code],tx=C&&translator(code);if(!tx)return;
  const colon=code==='fr'?' : ':': ';
  // The matching hero sits in the question frame, outside #answerArea.
  const roots=[area,document.getElementById('feedback'),document.querySelector('#quizView .v1017-hero')].filter(Boolean);
  for(const root of roots){
   const walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);let n;
   while((n=walker.nextNode())){
    const raw=n.data,key=raw.trim();if(!key)continue;
    const el=n.parentElement;
    // Feedback starts with a Turkish lead-in ("Doğru cevap: …", "Kısaca: …") before content text.
    if(el.closest('.feedback-text,#feedbackText')){
     const m=raw.match(/^(\s*)(Doğru cevap|Kısaca|Birlikte düşün):\s*/);
     if(m){const lead=tx(m[2]+':')||(tx(m[2])&&tx(m[2])+colon.trimEnd());if(lead)setText(n,m[1]+lead.trimEnd()+' '+raw.slice(m[0].length))}
     continue;
    }
    if(el.closest(ANSWER))continue;
    // Matching title: the layer translates "<span>Eşleri</span>" but leaves the Turkish verb.
    if(key==='bul'&&el.closest('.v1017-title')){setText(n,'');continue}
    let m=key.match(/^(\d+) \/ (\d+) eşleşme$/);
    if(m){const w=tx('eşleşme');if(w)setText(n,raw.replace(key,m[1]+' / '+m[2]+' '+w));continue}
    m=key.match(/^(\d+) HEDEF$/);
    if(m){setText(n,raw.replace(key,C.target(Number(m[1]))));continue}
    const v=tx(key);if(v)setText(n,raw.replace(key,v));
   }
  }
  // The child profile prefixes translated questions with a Turkish lead-in ("Birlikte düşün: …").
  for(const q of document.querySelectorAll('#quizView #questionText,#quizView .deen-character-question-text')){
   const n=[...q.childNodes].find(c=>c.nodeType===3&&c.data.trim());if(!n)continue;
   const m=n.data.match(/^(\s*)(Birlikte düşün:|Boşluğu doldur:|Hatırla ve tamamla:|Kavramları doğru açıklamalarla eşleştir:)\s*/);
   if(m){const lead=tx(m[2]);setText(n,m[1]+(lead?lead.trimEnd()+' ':'')+n.data.slice(m[0].length))}
  }
  for(const el of area.querySelectorAll('[placeholder],[aria-label],[title]')){
   for(const name of ['placeholder','aria-label','title']){
    const value=el.getAttribute(name);if(!value)continue;
    // Odd one out and matching name their cards "İfade 2: …", "Eş: …", "Kavram: …".
    const m=value.match(/^(İfade) (\d+): (.*)$/)||value.match(/^(Eş|Kavram): (.*)$/);
    if(m){const label=m[1]==='İfade'?tx('İfade'):m[1]==='Eş'?C.pair:C.concept;
     if(label)setAttr(el,name,m.length===4?label+' '+m[2]+': '+m[3]:label+': '+m[2]);continue}
    const v=tx(value.trim());if(v)setAttr(el,name,v);
   }
  }
 }

 // Instructions at the start of a question ("Boşluğu tamamla: …", "Cevabı görmeden önce … tamamla: …", "Quick review: …",
 // "Vrai ou faux ? …") are moved out of the speech bubble into a small heading above it, so the bubble holds only the question.
 // Display only: the question data, grading and narration source are untouched.
 const LEAD_START=/^(?:boşluğu|ipucu|hızlı|kısa kontrol|temel kavram|kavram kontrolü|kavramları|eşleştirme|uygulama|challenge|aktif|akıllı|eksik|cevabı (?:görmeden|açmadan)|cümleyi|hatırla|tamamla|aşağıdaki kavramları|şu kavramları|complete|fill|remember|recall|choose|select|match|quick|review|concept|basic concept|key concept|practice|apply|challenge|active|smart|before|without|check|ergänze|vervollständige|fülle|erinnere|wähle|ordne|verbinde|kurzer|kurze|schnell|wiederholung|begriff|grundbegriff|anwendung|herausforderung|aktives|bevor|ohne|zuordnung|complète|complete|remplis|rappelle|choisis|associe|relie|révision|vérification|vérifie|contrôle|notion|mise en pratique|défi|rappel|avant|sans|association|أكمل|اكمل|املأ|تذكّر|تذكر|اختر|طابق|صِل|صل|مراجعة|فحص|مفهوم|تطبيق|تحدٍّ|تحد|قبل|بدون|توصيل|تدريب|مطابقة|استرجاع)/i;
 const LEAD_END=/(?:tamamla|doldur|hatırla|seç|eşleştir|tekrar|kontrolü|hatırlama|boşluğu yaz)$/i;
 const LEAD_TF=/^((?:Doğru mu,? yanlış mı|True or false|Richtig oder falsch|Vrai ou faux|صواب أم خطأ|صح أم خطأ)\s*[?؟])\s*/i;
 function splitLead(text){
  let t=String(text||'').trim();const leads=[];
  for(let k=0;k<3;k++){
   let m=t.match(/^\(([^()]{2,40})\)\s*/);
   if(m&&LEAD_START.test(m[1].trim())){leads.push(m[1].trim());t=t.slice(m[0].length);continue}
   m=t.match(LEAD_TF);if(m){leads.push(m[1].trim());t=t.slice(m[0].length);continue}
   m=t.match(/^([^:：«»"“”„\n]{2,90}?)\s*[:：]\s+(?=\S)/);
   if(m){const p=m[1].trim();if(LEAD_START.test(p)||LEAD_END.test(p)){leads.push(p);t=t.slice(m[0].length);continue}}
   break;
  }
  if(!leads.length||t.length<6)return null;
  return {lead:leads.join(' · '),rest:t.charAt(0).toLocaleUpperCase(lang()==='tr'?'tr':undefined)+t.slice(1)};
 }
 function leadQuestion(){
  const frame=document.querySelector('#quizView .question-frame');if(!frame)return;
  const nodes=[document.querySelector('#quizView #questionText'),frame.querySelector('.deen-character-question-text')].filter(Boolean);
  let lead=frame.querySelector(':scope > .ds-q-lead'),found=null;
  for(const q of nodes){
   const n=[...q.childNodes].find(c=>c.nodeType===3&&c.data.trim());if(!n)continue;
   const sp=splitLead(n.data);if(!sp)continue;
   const raw=n.data,lead0=raw.match(/^\s*/)[0];
   // Keep any blank-marker elements that follow the text node; only the leading instruction is removed.
   const rebuilt=lead0+sp.rest+(raw.trim().length<raw.length-lead0.length?raw.slice(lead0.length+raw.trim().length):'');
   if(n.data!==rebuilt)n.data=rebuilt;
   found=found||sp;
  }
  const current=nodes.map(q=>q.textContent.trim()).find(Boolean)||'';
  if(found){
   if(!lead){lead=document.createElement('div');lead.className='ds-q-lead';lead.setAttribute('role','note')}
   if(lead.textContent!==found.lead)lead.textContent=found.lead;
   lead.dataset.rest=found.rest.slice(0,60);
   const anchor=frame.querySelector(':scope > .deen-character-question-row')||frame.querySelector(':scope > #questionText');
   if(anchor&&lead.nextElementSibling!==anchor)anchor.before(lead);
  }else if(lead&&!current.startsWith(lead.dataset.rest||'\u0000')){lead.remove()}
 }
 function decorate(){
  leadQuestion();
  // The matching screen writes its heading as three separate nodes, which the word-level locale layers
  // turn into "Matching pairs Find". Write the whole phrase in the learner's language instead.
  {const T0=L[lang()],mt=T0&&T0.title&&T0.title.match,mh=document.querySelector('#quizView .v9916-task-title');
   if(mt&&mh&&mh.querySelector('.v1013-mint')&&mh.textContent!==mt.join('')){
    mh.textContent='';mh.append(document.createTextNode(mt[0]));
    const em=document.createElement('span');em.className='v1013-mint';em.textContent=mt[1];mh.append(em,document.createTextNode(mt[2]));
   }}
  const area=document.getElementById('answerArea');if(!area)return;
  const frame=area.closest('.question-frame')||document.querySelector('#quizView .question-frame');
  const code=lang(),T=L[code];
  let type=null,list=null;
  for(const t of TYPES){const l=area.querySelector(t.list);if(l&&(!t.need||area.querySelector(t.need))){type=t;list=l;break}}
  if(frame)setClass(frame,'ds-choice-frame',!!list);
  if(list){
   // Cards sit directly in the list for most types; odd-one-out wraps them one level deeper.
   const options=type.opt?[...list.querySelectorAll(type.opt)].filter(o=>!o.parentElement.closest(type.opt)):[];
   // The grid goes on the cards' own parent, so headers inside the list (odd one out) stay above.
   const parent=options[0]?.parentElement;
   if(parent&&options.every(o=>o.parentElement===parent))list=parent;
   setClass(list,'ds-order',type.kind==='order');
   if(options.length>=2||type.kind==='order'){
    setClass(list,'ds-choice');
    options.forEach((o,i)=>{
     const mark=type.kind==='tf'?TF_MARKS[i]||LETTERS[i]:LETTERS[i];
     setClass(o,'ds-opt');if(o.dataset.dsLetter!==mark)o.dataset.dsLetter=mark;
     // Types without the engine's letter badge get a real one (no CSS generated text, which the
     // locale audits forbid). Answers are matched by data-value or .option-label, never by the
     // card's full text, so the extra letter does not affect grading.
     const badge=o.querySelector(':scope>.option-badge');
     if(!badge){const b=document.createElement('span');b.className='option-badge ds-letter';b.setAttribute('aria-hidden','true');b.textContent=mark;o.prepend(b)}
     else if(badge.classList.contains('ds-letter')&&badge.textContent!==mark)badge.textContent=mark;
    });
    const longest=Math.max(...options.map(o=>(o.querySelector('.option-label')?.textContent||o.textContent).trim().length));
    const layout=(options.length===4||options.length===2)&&longest<=GRID_MAX?'grid':'list';
    if(options.length&&list.dataset.dsLayout!==layout)list.dataset.dsLayout=layout;
    // Single words or short phrases get shorter cards, so the check button stays clear of the footer.
    const compact=String(longest<=COMPACT_MAX);if(options.length&&list.dataset.dsCompact!==compact)list.dataset.dsCompact=compact;
    setClass(list,'ds-tf',type.kind==='tf');
    // The German layer skips #answerArea (answer text must come from the content packs), so
    // the one-tap hint is localized here for every language.
    const tag=area.querySelector('.v859-speed-tag');if(tag&&tag.textContent!==T.hint)tag.textContent=T.hint;
    // Error spotting labels its case card in Turkish only ("⌕ 1 HATA SAKLANIYOR").
    const caseTag=area.querySelector('.v710-case .tag'),m=caseTag?.textContent.match(/^(\W*)(\d+) HATA SAKLANIYOR$/);
    // Write only on change: in Turkish the label is already final, and rewriting it would
    // re-trigger the observer forever.
    const label=m&&m[1]+T.hidden(Number(m[2]));
    if(label&&caseTag.textContent!==label)caseTag.textContent=label;
    // True/false ships a Turkish "recall, no pressure" label that English only half translates.
    const rapid=area.querySelector('.v710-rapid-top b');if(rapid&&rapid.textContent!==T.rapid)rapid.textContent=T.rapid;
    // With the classic header (title visible) the heading replaces it above the question;
    // in companion mode (speech bubble) it sits between the question and the options.
    const legacyTitle=frame?.querySelector('.v9916-task-title');
    const classic=frame&&(frame.classList.contains('ds-classic')||visible(legacyTitle));
    if(frame)setClass(frame,'ds-classic',!!classic);
    // One heading per question: rebuild it when the question (or its translation) changes.
    const question=frame?.querySelector('#questionText'),qkey=type.kind+'|'+(question?.textContent||'').trim();
    const existing=document.querySelector('#quizView .ds-mc-head');
    if(existing&&existing.dataset.dsQuestion!==qkey)existing.remove();
    if(!document.querySelector('#quizView .ds-mc-head')){
     const head=heading(type.kind,T);head.dataset.dsQuestion=qkey;
     if(classic&&question)question.before(head);else (type.kind==='order'&&area.querySelector('.v710-builder-zone')||list).before(head);
    }
   }
  }else document.querySelectorAll('#quizView .ds-mc-head').forEach(n=>n.remove());
  if(code==='de'||code==='fr')localizeChrome(area,code);
  else if(code==='ar')localizeCounters(area);
  if(code==='de'||code==='fr'||code==='ar')localizeSpeak(code);
  floor();
 }
 // Some lesson chrome (energy, progress, reactions) is added after the question renders.
 let floorTimer=0;
 function floor(){
  const lesson=document.getElementById('lesson');if(!lesson?.classList.contains('active'))return;
  // Throttled: lesson animations mutate the DOM continuously.
  if(floorTimer)return;
  floorTimer=setTimeout(()=>{floorTimer=0;textFloor(lesson)},250);
 }
 let queued=false;
 const schedule=()=>{if(queued)return;queued=true;queueMicrotask(()=>{queued=false;decorate()})};
 function install(){
  const lesson=document.getElementById('lesson');
  if(!lesson){setTimeout(install,300);return}
  // Locale layers may replace #answerArea or the question text, so watch the whole lesson;
  // decorate() is idempotent and only writes when something is missing.
  new MutationObserver(schedule).observe(lesson,{childList:true,subtree:true,characterData:true});
  decorate();
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',install,{once:true});else install();
 window.DEEN_DS_LESSON=Object.freeze({decorate,version:'ds-lesson-choice-v2',strings:L});
})();

/* Info envelope ("bilgi zarfı"). A sealed envelope appears as soon as a lesson starts, on its first question (after the
   stage's own intro card). A tap breaks the seal, the flap opens, the letter rises and becomes a card in the middle of the
   screen; a tap anywhere shows the next note, or closes the envelope when there is none (swiping works too). When it comes
   and how many notes: see the lesson watcher below. Content is only existing, translated text — explanations of bank
   questions of the same stage (topped up from the same unit), never from questions drawn into this lesson, so no answers
   are given away; a note without a translation in the learner's language is never shown. Automated browsers do not get it
   (it would sit on top of the questions) unless localStorage ilnura_envelope=1 asks for it; ilnura_envelope=0 turns it off. */
(()=>{
 'use strict';
 if(window.DEEN_DS_ENVELOPE)return;
 const T={
  tr:{stage:'Bu aşamanın bilgi zarfı',tap:'Açmak için dokun',skip:'Geç',ok:'Anladım',next:'Devam etmek için ekrana dokun',dyk:'Biliyor muydun?',again:'Bu kavrama bir de böyle bak',kicker:'BİLGİ ZARFI',of:(a,b)=>a+' / '+b},
  en:{stage:'This stage’s envelope',tap:'Tap to open',skip:'Skip',ok:'Got it',next:'Tap anywhere to continue',dyk:'Did you know?',again:'Another look at this idea',kicker:'INFO ENVELOPE',of:(a,b)=>a+' / '+b},
  de:{stage:'Der Umschlag dieser Etappe',tap:'Zum Öffnen tippen',skip:'Überspringen',ok:'Verstanden',next:'Tippe irgendwo, um weiterzumachen',dyk:'Wusstest du schon?',again:'Noch ein Blick auf diesen Begriff',kicker:'INFO-UMSCHLAG',of:(a,b)=>a+' / '+b},
  fr:{stage:'L’enveloppe de cette étape',tap:'Touche pour ouvrir',skip:'Passer',ok:'Compris',next:'Touche l’écran pour continuer',dyk:'Le savais-tu ?',again:'Un autre regard sur cette notion',kicker:'ENVELOPPE',of:(a,b)=>a+' / '+b},
  ar:{stage:'رسالة هذه المرحلة',tap:'المس للفتح',skip:'تخطَّ',ok:'فهمت',next:'المس الشاشة للمتابعة',dyk:'هل تعلم؟',again:'نظرة أخرى إلى هذا المفهوم',kicker:'رسالة معرفية',of:(a,b)=>a+' / '+b}
 };
 const lang=()=>{const l=String(document.documentElement.lang||'tr').slice(0,2).toLowerCase();return T[l]?l:'tr'};
 const t=()=>T[lang()];
 const S=()=>{try{return typeof session==='object'&&session?session:null}catch(_){return null}};
 const pref=()=>{try{return localStorage.getItem('ilnura_envelope')}catch(_){return null}};
 const allowed=()=>{const p=pref();if(p==='0')return false;if(p==='1')return true;return !navigator.webdriver};
 const SEEN='ilnura_envelope_seen';
 const seen=()=>{try{return new Set(JSON.parse(localStorage.getItem(SEEN)||'[]'))}catch(_){return new Set()}};
 const mark=keys=>{try{const s=seen();keys.forEach(k=>s.add(k));localStorage.setItem(SEEN,JSON.stringify([...s].slice(-1500)))}catch(_){}};
 const reduced=()=>document.documentElement.classList.contains('v5-reduce')||matchMedia('(prefers-reduced-motion: reduce)').matches;
 const haptic=k=>{try{window.DEEN_DS_HAPTIC&&DEEN_DS_HAPTIC[k]&&DEEN_DS_HAPTIC[k]()}catch(_){}};

 // The learner's-language explanation of a bank question, or null when there is none to show.
 function note(q){
  if(!q||!q.explanation_tr)return null;
  let e=q.explanation_tr;const l=lang();
  if(l!=='tr'){let tq=null;try{tq=window.DEEN_CONTENT_LOCALE&&DEEN_CONTENT_LOCALE.translateQuestion(q)}catch(_){tq=null}
   if(!tq||!tq.explanation_tr||tq.explanation_tr===q.explanation_tr)return null;e=tq.explanation_tr}
  e=String(e).trim();if(e.length<30||e.length>320)return null;
  if(l!=='tr'&&/[ğışĞİŞ]/.test(e))return null;
  return {id:q.id,concept:q.concept_id||'',text:e};
 }
 const bank=stageId=>{try{return (typeof QUESTIONS!=='undefined'?QUESTIONS:[]).filter(q=>q&&q.stage_id===stageId&&!q.retired)}catch(_){return []}};
 // The lesson's stage. A lesson started from a stage carries its id (U01-S02); the mini lessons that the home screen's
 // "next mini lesson" button and the path cards open carry a mini-lesson id (U01-M02) and mix questions of several stages,
 // so their stage is the one most of their questions come from.
 const STAGE_ID=/^U\d\d-S\d\d$/;
 const stageOf=s=>{
  const own=String(s&&(s.stage&&(s.stage.id||s.stage))||'');if(STAGE_ID.test(own))return own;
  if(!/^U\d\d-M\d\d$/.test(own))return ''; // review sessions and other courses get no envelope
  const count=new Map();
  for(const q of (s&&s.questions)||[]){if(!q)continue;const m=String(q.stage_id||'').match(/^U\d\d-S\d\d$/)||String(q.id||'').match(/U\d\d-S\d\d/);
   if(m){const k=m[0];count.set(k,(count.get(k)||0)+1)}}
  let best='',n=0;for(const [k,v] of count)if(v>n||(v===n&&k<best)){best=k;n=v}
  return best;
 };
 // Notes the learner has not seen come first; once a stage's notes have all been seen they come round again (as a
 // review), so envelopes do not dry up. A note is never repeated within one lesson, and stage-start notes never come
 // from questions drawn into this lesson (no answers are given away).
 function ranked(qs,used){const done=seen();return qs.filter(q=>!used.has(q.id)).sort((x,y)=>(done.has('n:'+x.id)?1:0)-(done.has('n:'+y.id)?1:0))}
 // A stage whose own bank has too few notes (the pilot stages run on their own question set) is topped up from the other
 // stages of the same unit: earlier stages first (a review), then later ones.
 function unitStages(id){try{const u=String(id).slice(0,3);const list=STAGES.filter(x=>String(x.id).slice(0,3)===u).map(x=>x.id);const k=list.indexOf(id);
  return [id,...list.slice(0,Math.max(0,k)).reverse(),...list.slice(k+1)]}catch(_){return [id]}}
 // Notes for a lesson are hints for its own questions: notes on the concepts this lesson asks about (the concept asked
 // most often first), taken from other questions of the stage or unit — so they point towards the answers without giving
 // a question of this lesson away. Only when the lesson's concepts have no such note does a general note of the stage fill
 // in. One note per concept.
 // A question asks for concept knowledge when it is a recall or recognition question (what a term means, true/false,
 // matching, filling in a term). Application questions (a scenario to read and judge, a statement whose mistake is to be
 // corrected, steps to put in order) are reading comprehension: the answer is worked out from the text in front of the
 // learner, so they get no envelope.
 const READING=/^(scenario|error_spotting|build_sequence|odd_one_out)$/;
 function conceptQuestion(q){
  if(!q)return false;const c=String(q.cognitive_level||'');
  if(c)return c==='recall'||c==='recognition';
  return !READING.test(String(q.activity_type||q.type||''));
 }
 // A definition question asks only what a term means: "Tevekkülün en doğru anlamı hangisidir?", "… inanmaya ___ denir.",
 // "Tevekkülü tek cümleyle tanımla.", "Tevhid kavramı neyi ifade eder?". Its importance, purpose, examples, relations,
 // verse quotations and spot-the-mistake questions are not definitions. Judged on the question's Turkish source text.
 const DEF_TYPES=/^(multiple_choice|fill_blank|missing_item|progressive_recall)$/;
 const DEF=new RegExp(['anlam(ı|ına)(?![a-zçğıöşü])[^?]{0,30}(hangisi|nedir|gelir)','\\btanım(la|lar|ı)','(_{2,}|kime|neye|\\bne)\\W{0,3}\\s*(denir|denilir|adı verilir|ad verilir)','\\bne demek','\\bne ad verilir',
  '(kavramı|kelimesi|terimi)(?![a-zçğıöşü])[^?]{0,50}(açıklanır|ifade eder|anlatır|karşılar|neyi ifade eder|nasıl açıklanır|tanımlanır)','hangi ifadeyle tanımlanır',
  '^\\W?\\S+(\\s\\S+)?\\s(nedir|ne demektir)\\?','^[A-ZÇĞİÖŞÜ][^\\s,]{2,}(\\s[^\\s,]+)?,\\s.*(mektir|maktır)\\W*$'].map(p=>'(?:'+p+')').join('|'),'i');
 const NOT_DEF=/(\d+:\d+|önemi|rolü|amacı|farkı|hikmeti|faydası|örne[kğ]|ilişki|yanlış|değildir|sorunlu|hata)/i;
 function definitionQuestion(q){
  if(!q||!DEF_TYPES.test(String(q.activity_type||q.type||'')))return false;
  // In another language the lesson's question is a translated copy; the Turkish source decides.
  let src=q.__deenSourceQuestion;if(!src||typeof src!=='object'){try{src=(typeof QUESTIONS!=='undefined'?QUESTIONS:[]).find(x=>x&&x.id===q.id)}catch(_){src=null}}
  const x=String((src&&src.question_tr)||q.question_tr||'').trim();return !!x&&DEF.test(x)&&!NOT_DEF.test(x);
 }
 // A lesson gets an envelope only when it asks at least one definition question; too many envelopes would lose their worth.
 function conceptLesson(s){return ((s&&s.questions)||[]).some(definitionQuestion)}
 function stageNotes(s,max,used){
  const id=stageOf(s);if(!/^U\d\d-S\d\d$/.test(id))return [];used=used||new Set();max=max||2;
  const qs=(s.questions||[]).filter(Boolean),inSession=new Set(qs.map(q=>q.id));
  const freq=new Map();qs.filter(definitionQuestion).forEach(q=>{if(q.concept_id)freq.set(q.concept_id,(freq.get(q.concept_id)||0)+1)});
  const order=[...freq.keys()].sort((a,b)=>freq.get(b)-freq.get(a));
  const pool=[];for(const sid of unitStages(id))for(const q of bank(sid))if(!inSession.has(q.id))pool.push(q);
  const out=[],concepts=new Set();
  for(const c of order){
   for(const q of ranked(pool.filter(q=>q.concept_id===c),used)){const n=note(q);if(!n)continue;concepts.add(c);out.push(n);break}
   if(out.length>=max)return out;
  }
  // Only the concepts the lesson's definition questions ask about: no general note fills in.
  return out;
 }
 // The first and the last stage of a unit (kept for the stage-kind checks; every stage now gets an envelope).
 function important(id){try{const u=String(id).slice(0,3);const list=STAGES.filter(x=>String(x.id).slice(0,3)===u).map(x=>x.id);return list.length>1&&(list[0]===id||list[list.length-1]===id)}catch(_){return false}}

 let open=null;
 function show(kind,title,notes){
  if(open||!notes.length)return false;
  const L=t(),rtl=lang()==='ar';
  const ov=document.createElement('div');ov.className='ds-env-overlay';ov.setAttribute('role','dialog');ov.setAttribute('aria-modal','true');ov.setAttribute('aria-label',title);if(rtl)ov.dir='rtl';
  const SEAL='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.5l2.1 6.4 6.4 2.1-6.4 2.1L12 19.5l-2.1-6.4L3.5 11l6.4-2.1z"/></svg>';
  const BULB='<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.6 10.8c.6.5 1.1 1.3 1.1 2.2h5c0-.9.5-1.7 1.1-2.2A6 6 0 0 0 12 3z"/></svg>';
  const TAP='<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M9 11V5.5a1.5 1.5 0 0 1 3 0V10m0-1.5a1.5 1.5 0 0 1 3 0V11m0-1a1.5 1.5 0 0 1 3 0v4.5A6.5 6.5 0 0 1 11.5 21h-.3a6 6 0 0 1-4.6-2.2L4 15.5a1.6 1.6 0 0 1 2.4-2.1L9 15"/></svg>';
  ov.innerHTML='<div class="ds-env-backdrop"></div>'+
   '<div class="ds-env-stage"><div class="ds-env-aura" aria-hidden="true"><i></i><i></i><i></i></div>'+
    '<div class="ds-env-sparks" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i><i></i></div>'+
    '<button type="button" class="ds-env-envelope" aria-label="'+L.tap+'">'+
    '<span class="ds-env-back"></span><span class="ds-env-letter"><i></i><i></i><i></i></span><span class="ds-env-front"></span>'+
    '<span class="ds-env-flap"></span><span class="ds-env-seal">'+SEAL+'</span></button>'+
    '<span class="ds-env-pill"></span><p class="ds-env-title"></p><p class="ds-env-hint">'+TAP+'<span></span></p><button type="button" class="ds-env-skip"></button></div>'+
   '<div class="ds-env-card" aria-live="polite"><div class="ds-env-dots"></div>'+
    '<div class="ds-env-head"><span class="ds-env-icon">'+BULB+'</span><div class="ds-env-headtext"><div class="ds-env-kicker"></div><h3 class="ds-env-h"></h3></div></div>'+
    '<div class="ds-env-pages"></div><p class="ds-env-next"></p></div>';
  ov.querySelector('.ds-env-title').textContent=title;ov.querySelector('.ds-env-hint span').textContent=L.tap;ov.querySelector('.ds-env-pill').textContent=L.kicker;
  ov.querySelector('.ds-env-skip').textContent=L.skip;ov.querySelector('.ds-env-kicker').textContent=L.kicker;
  ov.querySelector('.ds-env-h').textContent=title;ov.querySelector('.ds-env-next').textContent=L.next;
  const pages=ov.querySelector('.ds-env-pages'),dots=ov.querySelector('.ds-env-dots');
  notes.forEach((n,i)=>{const p=document.createElement('article');p.className='ds-env-page';const tx=document.createElement('p');tx.textContent=n.text;p.append(tx);pages.append(p);
   if(notes.length>1){const d=document.createElement('i');if(!i)d.className='on';dots.append(d)}});
  if(notes.length<2)dots.remove();
  (document.getElementById('phone')||document.body).append(ov);open={ov,kind,notes};
  requestAnimationFrame(()=>requestAnimationFrame(()=>ov.classList.add('in')));
  let page=0;
  pages.addEventListener('scroll',()=>{const w=pages.clientWidth||1;const i=Math.round(Math.abs(pages.scrollLeft)/w);if(i!==page){page=i;haptic('select');[...dots.children].forEach((d,k)=>d.classList.toggle('on',k<=i))}},{passive:true});
  const env=ov.querySelector('.ds-env-envelope'),skip=ov.querySelector('.ds-env-skip');
  const openIt=()=>{if(ov.classList.contains('opening'))return;ov.classList.add('opening');haptic('tap');mark(notes.map(n=>'n:'+n.id));
   setTimeout(()=>ov.classList.add('opened'),reduced()?0:820)};
  const close=()=>{if(!open||open.ov!==ov||ov.classList.contains('out'))return;ov.classList.add('out');setTimeout(()=>{ov.remove();if(open&&open.ov===ov)open=null;setTimeout(tick,50)},reduced()?0:360)};
  skip.addEventListener('click',e=>{e.stopPropagation();close()});
  // A tap anywhere: on the sealed envelope screen it opens it; on the open card it shows the next note, or closes the
  // envelope after the last one.
  ov.addEventListener('click',e=>{
   if(!ov.classList.contains('opening')){openIt();return}
   if(!ov.classList.contains('opened'))return;
   const w=pages.clientWidth||1,dir=rtl?-1:1;
   if(page<notes.length-1){page++;pages.scrollTo({left:dir*w*page,behavior:reduced()?'auto':'smooth'});haptic('select');[...dots.children].forEach((d,k)=>d.classList.toggle('on',k<=page))}
   else close();
  });
  ov.addEventListener('keydown',e=>{if(e.key==='Escape')close()});
  return true;
 }

 // Concept stages teach the unit's ideas: S01–S05 and any "Kavram…" stage; S06/S07 review and test them (kept for the
 // stage-kind checks; every stage now gets an envelope).
 function conceptStage(id){
  const k=+String(id).slice(5,7);if(k>=1&&k<=5)return true;
  try{const st=STAGES.find(x=>x.id===id);return /kavram/i.test(String(st&&st.title||''))}catch(_){return false}
 }
 // Lesson watcher: a lesson on the learning path that asks a definition question opens with an
 // envelope as soon as the learner enters (on the first question, after the stage's own intro card), with one or two hint
 // notes; none in the middle of a lesson, and none in reading-comprehension lessons.
 const done=new WeakMap();
 function tick(){
  if(!allowed()||open)return;
  const lesson=document.getElementById('lesson');if(!lesson||!lesson.classList.contains('active'))return;
  const s=S();if(!s||!Array.isArray(s.questions)||!s.questions.length)return;
  // Wait while the stage's own intro card or a dialog is actually on screen (a hidden intro layer can stay in the DOM).
  const onScreen=e=>{if(!e)return false;const r=e.getBoundingClientRect(),c=getComputedStyle(e);return r.width>2&&r.height>2&&c.display!=='none'&&c.visibility!=='hidden'&&+c.opacity>0.05};
  if([...document.querySelectorAll('.v910-overlay, dialog[open]')].some(onScreen))return;
  // One introduction is enough: a lesson that began with the cards of its stage does not open an envelope as well.
  if(document.querySelector('.ds-intro')){done.set(s,{});return}
  const id=stageOf(s);if(!/^U\d\d-S\d\d$/.test(id))return;
  if(done.has(s))return;
  done.set(s,{});
  if((s.index|0)!==0)return;
  if(!conceptLesson(s))return;
  const notes=stageNotes(s,2,new Set());
  if(notes.length){mark(['s:'+id]);show('stage',t().stage,notes)}
 }
 function install(){
  const lesson=document.getElementById('lesson');if(!lesson){setTimeout(install,400);return}
  let q=0;new MutationObserver(()=>{if(q)return;q=setTimeout(()=>{q=0;tick()},450)}).observe(lesson,{subtree:true,childList:true,attributes:true,attributeFilter:['class']});
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',install,{once:true});else install();
 window.DEEN_DS_ENVELOPE=Object.freeze({show,stageNotes,important,conceptStage,conceptQuestion,conceptLesson,definitionQuestion,note,isOpen:()=>!!open,version:'ds-envelope-5'});
})();

/* Listening questions (Unit 3, "Dinle ve Tanı": the Kelime-i Şehadet recording). They were tied to a remote DiyanetTV
   video embed, which the lesson screens never showed (only a silent wave) and which an app page cannot reliably play.
   Only an approved recording the app carries itself counts now (LOCAL_AUDIO below; no device voice is ever used for
   it). Until one is added, the listening questions are not asked and the stage is passed over so the unit does not
   stall — marked as skipped, with no XP — and the skip is undone by itself once the recording is there. With a
   recording, every listening question gets a real play / pause control in place of the wave. */
(()=>{
 'use strict';
 const KEY='audio_shahada_verified',STAGE='U03-S03';
 // The approved recording, carried in the app (e.g. 'assets/audio/kelime-i-sehadet.mp3'). Empty until it is added.
 const LOCAL_AUDIO={[KEY]:''};
 const localSrc=()=>String((window.DEEN_LOCAL_AUDIO&&window.DEEN_LOCAL_AUDIO[KEY])||LOCAL_AUDIO[KEY]||'');
 const app=()=>{try{return state||null}catch(_){return null}};
 function guard(){
  const store=window.DEEN_AUDIO_ASSETS;if(!store||typeof store!=='object')return;
  let held=store[KEY];
  const view=()=>{const src=localSrc();if(src)return {...(held||{}),id:KEY,kind:'local_audio',verified:true,remote:false,src,online:true};return held?{...held,src:'',verified:false,blockedReason:'no_local_recording'}:held};
  try{Object.defineProperty(store,KEY,{configurable:true,enumerable:true,get:view,set:v=>{held=v}})}catch(_){}
 }
 guard();
 // Skip (or un-skip) the listening stage depending on whether the recording is there.
 function syncSkip(){
  const st=app();if(!st||!Array.isArray(st.completed))return;
  const skip=st.audioStageSkip=st.audioStageSkip&&typeof st.audioStageSkip==='object'?st.audioStageSkip:{};
  const has=!!localSrc();let changed=false;
  if(!has&&!st.completed.includes(STAGE)&&st.completed.includes('U03-S02')){st.completed.push(STAGE);skip[STAGE]=Date.now();changed=true}
  if(has&&skip[STAGE]){st.completed=st.completed.filter(x=>x!==STAGE);delete skip[STAGE];try{const m=st.macroStageMeta&&st.macroStageMeta['U03-M03'];if(m)m.completedLessons=0}catch(_){}changed=true}
  if(changed){try{saveState()}catch(_){}try{updateUI()}catch(_){}}
 }
 // A real play / pause control for listening questions, in place of the wave.
 let audio=null;
 function stopAudio(){if(audio){try{audio.pause()}catch(_){}audio=null}}
 function decorate(){
  stopAudio();const src=localSrc();if(!src)return;
  const shell=document.querySelector('#lesson .question-frame .v710-listen-shell');if(!shell||shell.querySelector('.ds-listen-play'))return;
  const wave=shell.querySelector('.v710-wave');
  const b=document.createElement('button');b.type='button';b.className='ds-listen-play';b.setAttribute('aria-label','Kaydı dinle');
  b.innerHTML='<span class="ds-listen-icon" aria-hidden="true"></span><span class="ds-listen-label">Kaydı dinle</span>';
  const a=new Audio();a.preload='auto';a.src=src;audio=a;
  const set=on=>{b.classList.toggle('playing',on);wave&&wave.classList.toggle('playing',on)};
  a.addEventListener('playing',()=>set(true));a.addEventListener('pause',()=>set(false));a.addEventListener('ended',()=>{set(false);b.classList.add('heard')});
  a.addEventListener('error',()=>{set(false);b.classList.add('error')});
  b.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();if(!a.paused){a.pause();return}try{a.currentTime=a.ended?0:a.currentTime}catch(_){}const p=a.play();if(p&&p.catch)p.catch(()=>b.classList.add('error'))});
  shell.prepend(b);
  // Keep the heading where it is on every question: above the companion's speech bubble.
  const fix=()=>{const head=document.querySelector('#quizView .ds-mc-head'),row=document.querySelector('#lesson .question-frame .deen-character-question-row');
   if(head&&row&&(head.compareDocumentPosition(row)&Node.DOCUMENT_POSITION_PRECEDING))row.before(head)};
  fix();[120,400].forEach(ms=>setTimeout(fix,ms));
 }
 document.addEventListener('deen:question-rendering',stopAudio);
 document.addEventListener('deen:question-rendered',()=>setTimeout(decorate,160));
 function install(){syncSkip();[400,1500,4000].forEach(ms=>setTimeout(syncSkip,ms))}
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',install,{once:true});else install();
 window.DEEN_LISTENING=Object.freeze({version:'listening-2',source:localSrc,syncSkip,decorate});
})();

/* Stage intro sheet (previewMacro, src/features/ders/0038): every unit gets its own look — its colours, an emblem drawn for
   the unit's subject, a background pattern and a matching start button — instead of the one purple card for all units.
   The legacy elements stay (locale layers translate them in place; motion.js animates .v5-primary); this only adds a theme
   to them right after the sheet is written, before it is painted. Units 16+ reuse the 15 themes in turn. */
(()=>{
 'use strict';
 if(window.DEEN_UNIT_INTRO)return;
 const P={ // background pattern tiles (white, faint; the unit colour comes from the card gradient under them)
  stars:'<path d="M18 4l3.5 8.5L30 16l-8.5 3.5L18 28l-3.5-8.5L6 16l8.5-3.5Z" fill="none" stroke="#fff" stroke-width="1.1" opacity=".08"/>',
  dots:'<circle cx="6" cy="6" r="1.6" fill="#fff" opacity=".09"/><circle cx="24" cy="24" r="1.6" fill="#fff" opacity=".07"/>',
  arches:'<path d="M4 34V18a14 14 0 0 1 28 0v16" fill="none" stroke="#fff" stroke-width="1.1" opacity=".07"/>',
  waves:'<path d="M0 12q9-8 18 0t18 0M0 30q9-8 18 0t18 0" fill="none" stroke="#fff" stroke-width="1.1" opacity=".07"/>',
  hex:'<path d="M18 3l13 7.5v15L18 33 5 25.5v-15Z" fill="none" stroke="#fff" stroke-width="1.1" opacity=".07"/>',
  rays:'<path d="M18 0v36M0 18h36M5 5l26 26M31 5 5 31" stroke="#fff" stroke-width=".8" opacity=".05"/>'
 };
 const tile=k=>'url("data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="36" height="36">'+P[k]+'</svg>')+'")';
 const E={
  crescent:'<path d="M29 8a16 16 0 1 0 11 26A13 13 0 0 1 29 8Z"/><path d="m35 13 1.5 3.3 3.6.4-2.7 2.4.8 3.5-3.2-1.8-3.2 1.8.8-3.5-2.7-2.4 3.6-.4Z"/>',
  oneness:'<rect x="13" y="13" width="22" height="22" rx="2"/><rect x="13" y="13" width="22" height="22" rx="2" transform="rotate(45 24 24)"/><circle cx="24" cy="24" r="4"/>',
  scroll:'<path d="M15 9h20a4 4 0 0 1 0 8h-4"/><path d="M15 9a4 4 0 0 0-4 4v22a4 4 0 0 0 4 4h20a4 4 0 0 0 4-4V17"/><path d="M18 23h13M18 29h9"/>',
  pillars:'<path d="M7 17 24 7l17 10Z"/><path d="M11 21v16M17.5 21v16M24 21v16M30.5 21v16M37 21v16"/><path d="M6 41h36"/>',
  six:'<path d="M24 5l16.5 9.5v19L24 43 7.5 33.5v-19Z"/><circle cx="24" cy="15" r="2.2"/><circle cx="31.8" cy="19.5" r="2.2"/><circle cx="31.8" cy="28.5" r="2.2"/><circle cx="24" cy="33" r="2.2"/><circle cx="16.2" cy="28.5" r="2.2"/><circle cx="16.2" cy="19.5" r="2.2"/>',
  wings:'<path d="M24 31C18 19 10 14 4 14c2 9 9 17 20 17Z"/><path d="M24 31c6-12 14-17 20-17-2 9-9 17-20 17Z"/><path d="M10 20c3 3 7 5 11 6M38 20c-3 3-7 5-11 6"/><circle cx="24" cy="37" r="3"/>',
  book:'<path d="M8 12c6-2 11-1 16 2v25c-5-3-10-4-16-2zM40 12c-6-2-11-1-16 2v25c5-3 10-4 16-2zM24 14v25"/>',
  path:'<path d="M15 43 21 25M33 43 27 25"/><path d="M24 31v3M24 38v3"/><path d="m24 5 2.2 4.8 5.2.6-3.9 3.5 1.1 5.1L24 16.4 19.4 19l1.1-5.1-3.9-3.5 5.2-.6Z"/>',
  dawn:'<path d="M5 34h38M11 40h26"/><path d="M14 34a10 10 0 0 1 20 0"/><path d="M24 13v6M12.5 18.5l4 4M35.5 18.5l-4 4M6 27h4M38 27h4"/>',
  quill:'<rect x="7" y="12" width="22" height="29" rx="3"/><path d="M12 20h12M12 26h12M12 32h7"/><path d="M42 5 29 25l-2 6 5-4L44 8Z"/>',
  beads:'<circle cx="18.5" cy="28.5" r="2.4"/><circle cx="14.2" cy="23.9" r="2.4"/><circle cx="13.1" cy="17.7" r="2.4"/><circle cx="15.6" cy="11.9" r="2.4"/><circle cx="20.8" cy="8.5" r="2.4"/><circle cx="27.2" cy="8.5" r="2.4"/><circle cx="32.4" cy="11.9" r="2.4"/><circle cx="34.9" cy="17.7" r="2.4"/><circle cx="33.8" cy="23.9" r="2.4"/><circle cx="29.5" cy="28.5" r="2.4"/><path d="M24 30v6M24 36l-3 7M24 36l3 7"/>',
  drop:'<path d="M24 5c7 10 12 16 12 24a12 12 0 0 1-24 0c0-8 5-14 12-24Z"/><path d="M18 30a6 6 0 0 0 6 6"/><path d="M6 44h8M34 44h8"/>',
  rug:'<rect x="10" y="5" width="28" height="35" rx="2"/><path d="M16 34V21a8 8 0 0 1 16 0v13Z"/><path d="M12 40v4M18 40v4M24 40v4M30 40v4M36 40v4"/>',
  mosque:'<path d="M9 40V29a13 13 0 0 1 26 0v11"/><path d="M22 10v6M20 10a3 3 0 0 0 4 0"/><path d="M4 40h40"/><path d="M41 40V17M39 17h4M41 17v-6"/><path d="M18 40v-6a4 4 0 0 1 8 0v6"/>',
  lantern:'<path d="M24 4v4"/><path d="M18 8h12l3 6H15Z"/><path d="M15 14h18v17l-4 6H19l-4-6Z"/><path d="M24 18c-3 4-3 8 0 12 3-4 3-8 0-12Z"/><path d="M20 42h8"/>'
 };
 // a: accent, b: light accent, d: deep card tint, e: emblem, p: pattern
 const T=[
  {a:'#3fd6b4',b:'#a6f2df',d:'#0c3a3a',e:'crescent',p:'stars'},   // 1 İslam Nedir?
  {a:'#f2cf84',b:'#fff0c4',d:'#33290f',e:'oneness',p:'rays'},     // 2 Allah'a İman
  {a:'#7cc4ff',b:'#cbe7ff',d:'#0f2c4f',e:'scroll',p:'dots'},      // 3 Kelime-i Şehadet
  {a:'#f2a65a',b:'#ffd8ae',d:'#3a2412',e:'pillars',p:'arches'},   // 4 İslam'ın Beş Şartı
  {a:'#a58bff',b:'#d9ceff',d:'#241c4f',e:'six',p:'hex'},          // 5 İmanın Esasları
  {a:'#bcd6ff',b:'#eef5ff',d:'#1c2a4a',e:'wings',p:'stars'},      // 6 Meleklere İman
  {a:'#e7c38b',b:'#f8e6c6',d:'#34260f',e:'book',p:'waves'},       // 7 Kitaplara İman
  {a:'#ef8f6c',b:'#ffcdb9',d:'#3a1d16',e:'path',p:'dots'},        // 8 Peygamberlere İman
  {a:'#ff9db0',b:'#ffd6de',d:'#3a1a2a',e:'dawn',p:'rays'},        // 9 Ahiret Gününe İman
  {a:'#c39bff',b:'#e6d6ff',d:'#2a1a46',e:'quill',p:'waves'},      // 10 Kader ve Kazaya İman
  {a:'#5fd38b',b:'#bdf1cf',d:'#12361f',e:'beads',p:'hex'},        // 11 İbadet Bilinci
  {a:'#5ad0f0',b:'#c2f0fb',d:'#0b3446',e:'drop',p:'waves'},       // 12 Temizlik ve Abdest
  {a:'#d9c25e',b:'#f3e7b0',d:'#2e2a10',e:'rug',p:'arches'},       // 13 Namaza Hazırlık
  {a:'#6f9cff',b:'#c9d9ff',d:'#13235a',e:'mosque',p:'arches'},    // 14 Namazın Yapısı
  {a:'#ffb35c',b:'#ffe0b8',d:'#2e1840',e:'lantern',p:'stars'}     // 15 Oruç ve Ramazan
 ];
 const KIND={
  tr:{lesson:'DERS',special:'ÖZEL',scenario:'SENARYO',review:'TEKRAR',challenge:'MEYDAN OKUMA',audio:'DİNLE'},
  en:{lesson:'LESSON',special:'SPECIAL',scenario:'SCENARIO',review:'REVIEW',challenge:'CHALLENGE',audio:'LISTEN'},
  de:{lesson:'LEKTION',special:'SPEZIAL',scenario:'SZENARIO',review:'WIEDERHOLEN',challenge:'HERAUSFORDERUNG',audio:'HÖREN'},
  fr:{lesson:'LEÇON',special:'SPÉCIAL',scenario:'SCÉNARIO',review:'RÉVISION',challenge:'DÉFI',audio:'ÉCOUTER'},
  ar:{lesson:'درس',special:'خاص',scenario:'موقف',review:'مراجعة',challenge:'تحدٍّ',audio:'استماع'}
 };
 const lang=()=>{try{return window.DEEN_APP_LOCALE?.get?.()||'tr'}catch(_){return 'tr'}};
 const theme=n=>T[((Math.max(1,n)-1)%T.length+T.length)%T.length];
 const svg=k=>'<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">'+E[k]+'</svg>';
 function decorate(id){
  const box=document.querySelector('#v5Sheet .deen-stage-intro');if(!box||box.dataset.dsUnit)return;
  const d=window.DEEN_FIVE_STAGE?.all?.().find(x=>x.id===id);if(!d)return;
  const n=Number(String(d.unit).slice(1))||1,t=theme(n);
  box.dataset.dsUnit=String(n);box.classList.add('ds-unit-intro');
  box.style.setProperty('--ui-a',t.a);box.style.setProperty('--ui-b',t.b);box.style.setProperty('--ui-d',t.d);
  box.style.setProperty('--ui-pattern',tile(t.p));
  box.style.setProperty('--deen-intro-accent',t.a);box.style.setProperty('--deen-intro-soft',t.b);
  document.getElementById('v5Sheet')?.style.setProperty('--ui-a',t.a);
  document.getElementById('v5Sheet')?.style.setProperty('--ui-d',t.d);
  const art=box.querySelector('.deen-intro-art');
  if(art){
   const old=art.querySelector(':scope>svg');if(old)old.outerHTML=svg(t.e);
   if(!art.querySelector('.ds-ui-ring'))art.insertAdjacentHTML('afterbegin','<span class="ds-ui-ring" aria-hidden="true"></span>');
  }
  const title=box.querySelector('.deen-intro-title');
  if(title&&!box.querySelector('.ds-ui-steps')){
   const done=(i)=>{try{return !!window.DEEN_FIVE_STAGE.state(window.DEEN_FIVE_STAGE.defs(d.unit)[i].id).done}catch(_){return false}};
   let dots='';for(let i=0;i<5;i++)dots+='<i class="'+(i===d.index?'on':done(i)?'done':'')+'"></i>';
   title.insertAdjacentHTML('afterend','<div class="ds-ui-steps" aria-hidden="true">'+dots+'</div>');
  }
  const reward=box.querySelector('.deen-intro-reward');
  const L=KIND[lang()]||KIND.tr,label=L[d.kind]||L.lesson;
  if(!box.querySelector('.ds-ui-kind')){
   const chip='<span class="ds-ui-kind">'+label+'</span>';
   if(reward)reward.insertAdjacentHTML('afterbegin',chip);
   else (box.querySelector('.deen-intro-desc')||title)?.insertAdjacentHTML('beforebegin','<div class="ds-ui-kindrow">'+chip+'</div>');
  }
 }
 function wrap(){
  const orig=window.previewMacro;if(typeof orig!=='function'||orig.__dsUnit)return false;
  const next=function(id){const r=orig.apply(this,arguments);try{decorate(id)}catch(_){}return r};
  next.__dsUnit=true;window.previewMacro=next;return true;
 }
 if(!wrap())[300,1200,3000].forEach(ms=>setTimeout(wrap,ms));
 window.DEEN_UNIT_INTRO=Object.freeze({version:'unit-intro-1',themes:T.length,theme,decorate,wrap});
})();

/* Accessibility: the lesson is a full-screen modal. While it is open, screen readers and the keyboard stay inside it
   (the header, tab bar and screens underneath are inert), and it is announced as a dialog. Custom overlays that mark
   themselves aria-modal="true" (not native <dialog>, which the browser already handles) keep Tab focus inside. */
(()=>{
 'use strict';
 if(window.DEEN_A11Y_MODAL)return;
 const under=les=>[...document.querySelectorAll('header.app-header,nav.bottomnav,.screen')].filter(el=>!el.contains(les)&&!les.contains(el));
 let inerted=[];
 function sync(){
  const les=document.getElementById('lesson');if(!les)return;
  const on=les.classList.contains('active');
  if(on){
   les.setAttribute('role','dialog');les.setAttribute('aria-modal','true');
   if(!les.hasAttribute('aria-label'))les.setAttribute('aria-label',document.documentElement.lang==='ar'?'الدرس':document.documentElement.lang==='en'?'Lesson':document.documentElement.lang==='de'?'Lektion':document.documentElement.lang==='fr'?'Leçon':'Ders');
   for(const el of under(les))if(!el.inert){el.inert=true;inerted.push(el)}
  }else{
   les.removeAttribute('aria-modal');
   for(const el of inerted)el.inert=false;inerted=[];
  }
 }
 const start=()=>{const les=document.getElementById('lesson');if(!les)return setTimeout(start,300);sync();new MutationObserver(sync).observe(les,{attributes:true,attributeFilter:['class']})};
 start();
 const FOCUSABLE='a[href],button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])';
 document.addEventListener('keydown',e=>{
  if(e.key!=='Tab')return;
  if(document.activeElement?.closest?.('dialog[open]')||document.querySelector('dialog[open]'))return;
  const boxes=[...document.querySelectorAll('[aria-modal="true"]:not(dialog)')].filter(b=>b.getClientRects().length&&!b.inert);
  const box=boxes[boxes.length-1];if(!box)return;
  const items=[...box.querySelectorAll(FOCUSABLE)].filter(x=>x.getClientRects().length);if(!items.length)return;
  const first=items[0],last=items[items.length-1],cur=document.activeElement;
  if(!box.contains(cur)){e.preventDefault();first.focus();return}
  if(e.shiftKey&&cur===first){e.preventDefault();last.focus()}else if(!e.shiftKey&&cur===last){e.preventDefault();first.focus()}
 },true);
 window.DEEN_A11Y_MODAL=Object.freeze({version:'a11y-modal-1',sync});
})();

/* "Bu soruda hata var": a small link under the answer feedback opens a sheet with reasons and an optional note.
   Reports go to the Supabase table public.question_reports (insert-only for players); unsent reports wait in
   localStorage and are retried. Question ids listed in public.retired_questions are taken out of play at start
   (added to window.DEEN_RETIRED_IDS, which the lesson engine already skips), cached for offline use. */
(()=>{
 'use strict';
 if(window.DEEN_QREPORT)return;
 const QKEY='deen_qreport_queue_v1',RKEY='deen_retired_remote_v1',SENT='deen_qreport_sent_v1';
 const T={
  tr:{link:'Bu soruda hata var',title:'Hatayı bildir',sub:'Ne yanlış? Kontrol edip düzelteceğiz.',r:{wrong_answer:'Doğru cevap yanlış',two_correct:'Birden fazla şık doğru',typo:'Yazım hatası',translation:'Çeviri hatası',other:'Başka bir sorun'},note:'Not (isteğe bağlı)',send:'Gönder',cancel:'Vazgeç',thanks:'Teşekkürler, bildirimin alındı.',already:'Bu soruyu zaten bildirdin.'},
  en:{link:'Report a problem',title:'Report a problem',sub:'What is wrong? We will check and fix it.',r:{wrong_answer:'The answer is wrong',two_correct:'More than one option is right',typo:'Typo',translation:'Translation error',other:'Something else'},note:'Note (optional)',send:'Send',cancel:'Cancel',thanks:'Thank you, your report was received.',already:'You already reported this question.'},
  de:{link:'Fehler melden',title:'Fehler melden',sub:'Was stimmt nicht? Wir prüfen und korrigieren es.',r:{wrong_answer:'Die Antwort ist falsch',two_correct:'Mehr als eine Option ist richtig',typo:'Tippfehler',translation:'Übersetzungsfehler',other:'Etwas anderes'},note:'Notiz (optional)',send:'Senden',cancel:'Abbrechen',thanks:'Danke, deine Meldung ist angekommen.',already:'Du hast diese Frage schon gemeldet.'},
  fr:{link:'Signaler une erreur',title:'Signaler une erreur',sub:'Qu’est-ce qui ne va pas ? Nous allons vérifier et corriger.',r:{wrong_answer:'La réponse est fausse',two_correct:'Plusieurs options sont justes',typo:'Faute de frappe',translation:'Erreur de traduction',other:'Autre chose'},note:'Note (facultatif)',send:'Envoyer',cancel:'Annuler',thanks:'Merci, ton signalement a été reçu.',already:'Tu as déjà signalé cette question.'},
  ar:{link:'الإبلاغ عن خطأ',title:'الإبلاغ عن خطأ',sub:'ما الخطأ؟ سنراجعه ونصحّحه.',r:{wrong_answer:'الإجابة الصحيحة خاطئة',two_correct:'أكثر من خيار صحيح',typo:'خطأ إملائي',translation:'خطأ في الترجمة',other:'مشكلة أخرى'},note:'ملاحظة (اختيارية)',send:'إرسال',cancel:'إلغاء',thanks:'شكرًا، تم استلام بلاغك.',already:'سبق أن أبلغت عن هذا السؤال.'}
 };
 const lang=()=>{const l=String(document.documentElement.lang||'tr').slice(0,2).toLowerCase();return T[l]?l:'tr'};
 const t=()=>T[lang()];
 const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const read=(k,d)=>{try{const v=JSON.parse(localStorage.getItem(k));return v==null?d:v}catch(_){return d}};
 const write=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(_){}};
 const say=m=>{try{if(typeof toast==='function')return toast(m)}catch(_){}};
 const curQ=()=>{try{return session?.questions?.[session?.index]||null}catch(_){return null}};
 const build=()=>{try{return String(window.DEEN_BUILD||document.documentElement.dataset.build||'').slice(0,40)}catch(_){return ''}};
 let client=null;
 async function sb(){if(client)return client;const g=window.DEEN_AUTH_GATE;if(!g||!g.configured||!g.configured())return null;try{client=await g.sdk()}catch(_){client=null}return client}
 async function flush(){const q=read(QKEY,[]);if(!q.length||!navigator.onLine)return;const c=await sb();if(!c)return;
  const left=[];for(const r of q){try{const {error}=await c.from('question_reports').insert({...r,user_id:null});if(error&&!/violates|check constraint/i.test(error.message||''))left.push(r)}catch(_){left.push(r)}}
  write(QKEY,left.slice(-50))}
 async function report(qid,reason,note,text){
  const sent=read(SENT,[]);if(sent.includes(qid))return {already:true};
  const row={question_id:String(qid).slice(0,80),reason,note:note?String(note).slice(0,500):null,question_text:text?String(text).slice(0,600):null,lang:lang(),app_build:build()||null,user_id:null}; // never linked to the account (privacy policy)
  const q=read(QKEY,[]);q.push(row);write(QKEY,q.slice(-50));write(SENT,sent.concat(qid).slice(-500));
  flush();return {ok:true}}
 function applyRetired(ids){const set=window.DEEN_RETIRED_IDS;if(!set||!ids)return;ids.forEach(id=>{if(typeof id==='string')set.add(id)})}
 async function loadRetired(){applyRetired(read(RKEY,[]));const c=await sb();if(!c)return;
  try{const {data,error}=await c.from('retired_questions').select('question_id').limit(5000);if(!error&&Array.isArray(data)){const ids=data.map(r=>r.question_id);write(RKEY,ids);applyRetired(ids)}}catch(_){}}

 function openSheet(){
  const q=curQ();if(!q||!q.id)return;const L=t();
  if(read(SENT,[]).includes(q.id)){say(L.already);return}
  document.querySelector('.qr-sheet')?.remove();
  const s=document.createElement('div');s.className='qr-sheet';s.setAttribute('role','dialog');s.setAttribute('aria-modal','true');s.setAttribute('aria-label',L.title);
  s.innerHTML='<div class="qr-back"></div><form class="qr-card"><h3>'+esc(L.title)+'</h3><p>'+esc(L.sub)+'</p><div class="qr-reasons">'+
   Object.entries(L.r).map(([k,v],i)=>'<label class="qr-r"><input type="radio" name="qr" value="'+k+'"'+(i===0?' checked':'')+'><span>'+esc(v)+'</span></label>').join('')+
   '</div><textarea class="qr-note" maxlength="500" rows="2" placeholder="'+esc(L.note)+'"></textarea><div class="qr-btns"><button type="button" class="qr-cancel">'+esc(L.cancel)+'</button><button type="submit" class="qr-send">'+esc(L.send)+'</button></div></form>';
  document.body.append(s);
  const close=()=>{document.activeElement?.blur?.();s.remove()};
  s.querySelector('.qr-back').onclick=close;s.querySelector('.qr-cancel').onclick=close;
  s.querySelector('form').onsubmit=async e=>{e.preventDefault();const reason=s.querySelector('input[name=qr]:checked')?.value||'other';
   const r=await report(q.id,reason,s.querySelector('.qr-note').value.trim(),q.question_tr||q.question||'');close();say(r.already?L.already:L.thanks);
   document.querySelectorAll('#feedback .qr-link').forEach(b=>{b.disabled=true})};
 }
 function addLink(){const fb=document.getElementById('feedback');if(!fb||!fb.classList.contains('show'))return;const q=curQ();if(!q||!q.id)return;
  let b=fb.querySelector('.qr-link');if(!b){b=document.createElement('button');b.type='button';b.className='qr-link';b.addEventListener('click',e=>{e.stopPropagation();openSheet()});fb.querySelector('#continueBtn')?.after(b)}
  b.textContent='⚑ '+t().link;b.disabled=read(SENT,[]).includes(q.id)}
 function watch(){const fb=document.getElementById('feedback');if(!fb){setTimeout(watch,800);return}
  new MutationObserver(()=>addLink()).observe(fb,{attributes:true,attributeFilter:['class']});addLink()}
 window.addEventListener('online',flush);
 setTimeout(()=>{loadRetired();flush();watch()},1500);
 window.DEEN_QREPORT=Object.freeze({open:openSheet,report,flush,queue:()=>read(QKEY,[]),loadRetired,_T:T});
})();

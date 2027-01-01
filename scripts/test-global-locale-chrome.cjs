/* Actual Google Chrome integration test; all profiles are disposable. */
const {chromium}=require('playwright');
const fs=require('node:fs'),http=require('node:http'),path=require('node:path'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..'),out=process.env.DEEN_QA_OUTPUT||path.join(root,'qa/global-locale');fs.mkdirSync(out,{recursive:true});
const server=http.createServer((req,res)=>{const p=decodeURIComponent(req.url.split('?')[0]),file=path.join(root,p==='/'?'index.html':p);try{res.setHeader('Content-Type',file.endsWith('.js')?'text/javascript':file.endsWith('.css')?'text/css':file.endsWith('.html')?'text/html':file.endsWith('.json')?'application/json':'application/octet-stream');res.end(fs.readFileSync(file));}catch(_){res.statusCode=404;res.end('missing');}});
(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));const url='http://127.0.0.1:'+server.address().port;
 const browser=await chromium.launch({channel:'chrome',headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
 const report={browser:'Google Chrome',version:browser.version(),languages:{},fullSupport:false};
 for(const lang of ['tr','ar','en','de','fr']){
  const context=await browser.newContext({viewport:{width:390,height:844}}),page=(await context.addInitScript(()=>{try{localStorage.setItem('deen_sales_preview','1')}catch(_){}}),await context.newPage()),errors=[]; // the Premium entry is checked as it will be once it is sold
 
  // Deterministic: the sign-in screen asks the project which providers are enabled; answer with all of them.
  await context.route('https://swlipzpxlyzemqxyhdho.supabase.co/**',route=>route.fulfill({status:200,contentType:'application/json',headers:{'access-control-allow-origin':'*','access-control-allow-headers':'*'},body:JSON.stringify({external:{google:true,apple:true,email:true}})}));page.on('pageerror',e=>errors.push(e.message));
  await page.goto(url+'?previewAccount=1');await page.waitForSelector('#deenLanguageGate');assert.equal(await page.locator('.phone').count(),0);assert.equal(await page.locator('.v9912-authbtn').count(),0);
  assert.equal(await page.locator('[data-locale]').count(),5);assert.equal(await page.locator('[data-locale="es"]').count(),0);assert(!await page.locator('.deen-language-continue').isEnabled());
  await page.locator('[data-locale="'+lang+'"]').click();assert.equal(await page.locator('#deenLanguageGate').getAttribute('lang'),lang);
  await page.screenshot({path:path.join(out,'chrome-'+lang+'-language.png')});
  await page.locator('.deen-language-continue').click();await page.waitForSelector('#deenAccountGate');
  assert.equal(await page.locator('#deenAccountGate').getAttribute('lang'),lang);
  const adminShortcut=page.locator('#deenMobileAdminButton');
  assert.equal(await adminShortcut.getAttribute('aria-label'),{"tr":"Admin panelini aç","ar":"فتح لوحة الإدارة","en":"Open admin panel","de":"Admin-Panel öffnen","fr":"Ouvrir le panneau d’administration"}[lang],'Mobile admin shortcut label must match selected language');
  assert.equal(await adminShortcut.isVisible(),false,'P shortcut must stay hidden during account selection');
  await page.waitForSelector('#deenAccountGate [data-social="apple"]');
  assert.equal(await page.locator('#deenAccountGate [data-social]').count(),2);
  assert.equal(await page.locator('#deenAccountGate .da-email').count(),1);
  // All provider buttons carry a real inline SVG, with label visually centered.
  const providerLayout=await page.evaluate(()=>{
   const gate=document.querySelector('#deenAccountGate');
   return [...gate.querySelectorAll('.da-provider')].map(button=>{
    const svg=button.querySelector('.da-provider-icon svg'),label=button.querySelector('.da-provider-label');
    const b=button.getBoundingClientRect(),l=label.getBoundingClientRect(),i=svg?.getBoundingClientRect();
    return {icon:!!svg,hidden:svg?.getAttribute('aria-hidden'),svgWidth:i?.width,
     labelOffset:Math.abs((l.left+l.width/2)-(b.left+b.width/2)),
     overflow:label.scrollWidth>label.clientWidth+1,dir:getComputedStyle(button).direction};
   });
  });
  assert.equal(providerLayout.length,3);
  for(const row of providerLayout){assert(row.icon&&row.hidden==='true','Decorative provider SVG missing');
   assert.equal(row.svgWidth,20);assert(row.labelOffset<4,'Provider label must stay centered '+JSON.stringify(row));
   assert(!row.overflow,'Provider label must not overflow '+JSON.stringify(row));}
  if(lang==='ar')assert(providerLayout.every(x=>x.dir==='rtl'),'Arabic icon/label layout must be RTL');
  if(lang==='tr'){
   await page.locator('#deenAccountGate .da-email').click();
   assert.equal(await page.locator('#deenAccountGate form input[type="email"]').count(),1);
   assert.equal(await page.locator('#deenAccountGate form input[type="password"]').count(),1);
   await page.locator('#deenAccountGate [data-mode="signin"]').click();
   await page.locator('#deenAccountGate .da-reset').click();
   assert.equal(await page.locator('#deenAccountGate form input[type="password"]').count(),0);
  }
  await page.locator('#deenAccountGate .da-guest').click();await page.waitForSelector('#v998Onboarding');await page.evaluate(()=>history.replaceState(null,'',location.pathname));
  assert.equal(await page.locator('#deenAccountGate').count(),0);
  assert.equal(await page.locator('#deenLanguageGate').count(),0);assert.equal(await page.locator('.v9912-authbtn').count(),0);
  assert.equal(await page.locator('#v998Onboarding').getAttribute('lang'),lang);
  const screens=[];
  async function capture(step){assert.equal(await page.locator('#v998Onboarding .v998-hero').count(),0,'No decorative hero on onboarding step '+step);const motion=await page.locator('#v998Onboarding').getAttribute('data-deen-motion');assert(['initial','forward','backward','steady'].includes(motion),'Unexpected onboarding motion: '+motion);if(step===0)assert.equal(motion,'initial');if(step===1||step===5)assert.equal(motion,'forward');if(step===2||step===3||step===4)assert.equal(motion,'steady');if(motion!=='steady')await page.waitForTimeout(350);const text=await page.locator('#v998Onboarding').innerText();if(lang!=='tr')assert(!/Yol arkadaşını|Kaplumbağa|Günlük hedef|Sana nasıl|Kısa, sade/.test(text),lang+':'+step);screens.push({step,text});assert(!await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1));await page.screenshot({path:path.join(out,'chrome-'+lang+'-onboarding-'+step+'.png')});}
  await capture(0);
  assert.equal(await page.locator('#v998Onboarding').getAttribute('data-deen-motion'),'initial');
  assert.equal(await page.evaluate(()=>DEEN_PREMIUM_ONBOARDING.transitions.type),'soft-slide');
  assert.equal(await page.evaluate(()=>DEEN_PREMIUM_ONBOARDING.transitions.finish),'mint-liquid');
  async function assertWelcomeCentered(label){
   const box=await page.evaluate(()=>{
    const rect=selector=>document.querySelector(selector).getBoundingClientRect();
    const copy=rect('#v998Onboarding .v998-copy'),logo=rect('#v998Onboarding .v998-top');
    const dots=rect('#v998Onboarding .v998-dots'),bottom=rect('#v998Onboarding .v998-bottom');
    return {viewport:innerHeight,copyCenter:(copy.top+copy.bottom)/2,copyTop:copy.top,logoBottom:logo.bottom,dotsBottom:dots.bottom,buttonTop:bottom.top,buttonBottom:bottom.bottom};
   });
   assert(box.copyCenter/box.viewport>0.36&&box.copyCenter/box.viewport<0.64,lang+':'+label+': welcome text is not vertically centered '+JSON.stringify(box));
   assert(box.copyTop>box.logoBottom+25,lang+':'+label+': welcome title crowds logo');
   assert(box.buttonTop>box.dotsBottom+25,lang+':'+label+': dots crowd CTA');
   assert(box.buttonBottom<=box.viewport+1,lang+':'+label+': bottom CTA is clipped');
  }
  await assertWelcomeCentered('390x844');
  if(lang==='tr'){
   await page.evaluate(()=>onboarding(1));assert.equal(await page.locator('#v998Onboarding').getAttribute('data-deen-motion'),'forward');
   await page.evaluate(()=>onboarding(0));assert.equal(await page.locator('#v998Onboarding').getAttribute('data-deen-motion'),'backward');
   const direction=await page.locator('#v998Onboarding .v998-copy').evaluate(el=>getComputedStyle(el).animationName);
   assert(direction.includes('deenOnboardBackward'),'Back transition must animate from left');
   await page.emulateMedia({reducedMotion:'reduce'});
   await page.evaluate(()=>onboarding(1));
   const reduced=await page.locator('#v998Onboarding .v998-copy').evaluate(el=>getComputedStyle(el).animationName);
   assert.equal(reduced,'none','Reduced motion must disable entrance transitions');
   await page.evaluate(()=>onboarding(0));
   await page.emulateMedia({reducedMotion:'no-preference'});
   await page.waitForTimeout(350);
   await assertWelcomeCentered('after-back-navigation');
  }
  if(lang==='tr'||lang==='fr'){
   await page.setViewportSize({width:320,height:700});
   await assertWelcomeCentered('320x700');
   await page.screenshot({path:path.join(out,'chrome-'+lang+'-welcome-centered-320x700.png')});
   await page.setViewportSize({width:390,height:844});
  }
  await page.locator('#v998Onboarding .v998-primary').click();await page.locator('#v998Name').fill('QA');await capture(1);
  await page.locator('#v998Onboarding .v998-primary').click();await page.locator('[onclick="DEEN_PREMIUM_ONBOARDING.age(\'adult\')"]').click();await capture(2);
  await page.locator('#v998Onboarding .v998-primary').click();assert.equal(await page.locator('#v998Onboarding [data-animal]').count(),6);await page.locator('#v998Onboarding [data-animal="cat"]').click();await capture(3);
  await page.locator('#v998Onboarding .v998-primary').click();await page.locator('[onclick="DEEN_PREMIUM_ONBOARDING.minutes(15)"]').click();await capture(4);
  await page.locator('#v998Onboarding .v998-primary').click();await capture(5);await page.locator('#v998Onboarding .v998-primary').click();
  if(['tr','ar','en','fr','de'].includes(lang)){
   await page.waitForFunction(()=>window.DEEN_BOOT?.isReady()&&state.onboarded);await page.waitForSelector('#v998Onboarding',{state:'detached'});await page.locator('#deenAccountGate .da-guest').click({timeout:15000}); /* the one-time sign-in offer */
   const before=await page.evaluate(()=>({locale:DEEN_APP_LOCALE.get(),xp:state.xp,completed:state.completed,profile:state.profile,minutes:state.minutes}));assert.equal(before.locale,lang);assert.equal(before.profile.companion,'cat');assert.equal(before.minutes,15);
   if(lang==='tr'){
    const pButton=page.locator('#deenMobileAdminButton');
    assert.equal(await pButton.count(),1,'Mobile P shortcut must be mounted');
    assert(await pButton.isVisible(),'Mobile P shortcut must be visible after game boot');
    // A new player is first asked how much they know; the question covers the page until it is answered.
    const place=page.locator('.ib-place [data-pl="new"]');await place.waitFor({timeout:15000}).catch(()=>{});if(await place.count())await place.click();
    await pButton.click();
    assert.equal(await page.locator('#deenAdminPanelV2').evaluate(el=>el.open),true,'P button must open the existing admin dialog');
    await page.locator('#deenAdminPanelV2 .deen-admin-close').click();
    assert.equal(await page.locator('#deenAdminPanelV2').evaluate(el=>el.open),false,'Admin dialog must close');
    // Profile Premium offer is above statistics and is the only profile paywall entry.
    assert.equal(await page.evaluate(()=>window.DEEN_PREMIUM_HUB?.version),'premium-profile-hub-v2');
    await page.evaluate(()=>navigate('profileScreen'));
    await page.locator('#profileScreenBody .deen-hub-profile').waitFor();
    assert.equal(await page.locator('#profileScreenBody .deen-hub-profile').count(),1,'Exactly one premium hero');
    assert.equal(await page.locator('#profileScreenBody .v5-premium').count(),0,'Old footer premium card must be removed');
    const pos=await page.evaluate(()=>{
      const card=document.querySelector('#profileScreenBody .deen-hub-profile'),head=document.querySelector('#profileScreenBody .v5-profilehead'),metrics=document.querySelector('#profileScreenBody .v5-profilemetrics');
      return {aboveMetrics:card&&metrics&&card.compareDocumentPosition(metrics)&Node.DOCUMENT_POSITION_FOLLOWING,afterAvatar:head&&card&&head.compareDocumentPosition(card)&Node.DOCUMENT_POSITION_FOLLOWING};
    });
    assert(pos.aboveMetrics&&pos.afterAvatar,'Premium entry must be directly below profile identity and before stats');
    assert.equal((await page.locator('#profileScreenBody .dh-main-label').innerText()).trim(),'Avantajları karşılaştır');
    assert.equal(await page.locator('#profileScreenBody .dh-compare').innerText(),'3 Gün Ücretsiz Başlat');
    await page.screenshot({path:path.join(out,'chrome-premium-profile-top.png')});
    await page.locator('#profileScreenBody .dh-main').click();
    await page.locator('#v5Sheet[open] .deen-hub-compare').waitFor();
    assert.equal(await page.locator('#v5Sheet .dh-tier').count(),2,'Two premium plan options');
    assert.equal(await page.locator('#v5Sheet .dh-tier-full .dh-tier-price strong').innerText(),'10');
    assert.equal(await page.locator('#v5Sheet .dh-tier-ads .dh-tier-price strong').innerText(),'5');
    assert.match(await page.locator('#v5Sheet .dh-tier-ads').innerText(),/Reklamlar gösterilmeye devam eder/);
    await page.screenshot({path:path.join(out,'chrome-premium-two-plans.png')});
    assert.equal(await page.locator('#v5Sheet [data-deen-hub-action="start"]').count(),1,'Comparison must point to trial, not simulation');
    assert(!/Premium simülasyonunu aç/.test(await page.locator('#v5SheetBody').innerText()),'Obsolete simulation CTA must be gone');
    await page.screenshot({path:path.join(out,'chrome-premium-comparison-new.png')});
    await page.locator('#v5Sheet [data-deen-hub-action="start"]').click();
    await page.locator('#deenPremiumOffer.dp-visible').waitFor({timeout:6000});
    await page.locator('#deenPremiumOffer [data-dp-action="later"]').click();
    await page.waitForFunction(()=>!document.querySelector('#deenPremiumOffer')?.open);
    await page.evaluate(()=>navigate('learnScreen'));
    assert.equal(await page.evaluate(()=>window.DEEN_PREMIUM_OFFER?.version),'premium-fade-trial-v1');
    assert.equal(await page.evaluate(()=>window.DEEN_PREMIUM_OFFER.open()),true,'Premium offer must open after game is ready');
    assert.equal(await page.locator('#deenPremiumOffer [data-dp="trial"]').innerText(),'İlk 3 gün ücretsiz');
    await page.waitForTimeout(380);
    assert(Number(await page.locator('#deenPremiumOffer').evaluate(el=>getComputedStyle(el).opacity))>.90,'Premium modal must fade in');
    await page.screenshot({path:path.join(out,'chrome-premium-offer-fade.png')});
    await page.locator('#deenPremiumOffer [data-dp-action="later"]').click();
    await page.waitForFunction(()=>!document.querySelector('#deenPremiumOffer')?.open);
    assert.equal(await page.evaluate(()=>window.DEEN_PREMIUM_OFFER.isTrialUsed()),false,'Skipping must never activate the trial');
    await page.evaluate(()=>window.DEEN_PREMIUM_OFFER.open());
    await page.locator('#deenPremiumOffer [data-dp-action="start"]').click();
    assert.equal(await page.evaluate(()=>window.DEEN_PREMIUM_OFFER.isTrialActive()&&state.premium),true,'72h trial activates locally');
    assert.equal(await page.evaluate(()=>window.DEEN_PREMIUM_ENTITLEMENT?.source),'local-device-trial-preview');
     console.log('PREMIUM_PRE_RELOAD '+lang+' '+JSON.stringify(await page.evaluate(()=>({count:QUESTIONS.length,base:DEEN_BASE_QUESTIONS.length,tail:QUESTIONS.slice(-50).map(q=>q.id)}))));
    assert.equal(await page.evaluate(()=>localStorage.getItem('deen_premium_trial_v1')!==null),true);
    await page.reload();try{await page.waitForFunction(()=>window.DEEN_BOOT?.isReady(),null,{timeout:30000})}catch(err){const diag=await page.evaluate(async()=>({boot:window.DEEN_BOOT?.status?.(),build:window.__DEEN_DEPLOY_ID__,html:document.body?.innerText?.slice(0,320),qCount:typeof QUESTIONS==='undefined'?-1:QUESTIONS.length,qTail:typeof QUESTIONS==='undefined'?[]:QUESTIONS.slice(-55).map(q=>q.id),baseCount:window.DEEN_BASE_QUESTIONS?.length,qOutlier:typeof QUESTIONS==='undefined'?[]:QUESTIONS.filter(q=>!window.DEEN_BASE_QUESTIONS?.some(b=>b.id===q.id)).slice(0,60).map(q=>q.id),controller:navigator.serviceWorker?.controller?.scriptURL,caches:await (window.caches?.keys?.()||Promise.resolve([]))}));throw Error('GLOBAL_LOCALE_RELOAD_1 '+lang+': '+JSON.stringify(diag)+' '+err.message)}
    assert.equal(await page.evaluate(()=>window.DEEN_PREMIUM_OFFER.isTrialActive()&&state.premium),true,'Trial persists across reload');
    await page.evaluate(()=>{
      const record=JSON.parse(localStorage.getItem('deen_premium_trial_v1'));
      record.startedAt=Date.now()-4*24*60*60*1000;
      localStorage.setItem('deen_premium_trial_v1',JSON.stringify(record));
      DEEN_PREMIUM_OFFER.sync();
    });
    assert.equal(await page.evaluate(()=>state.premium),false,'Expired device trial must revoke local premium');
    assert.equal(await page.evaluate(()=>window.DEEN_PREMIUM_OFFER.isTrialUsed()),true,'Trial must not be usable twice');
    await page.evaluate(()=>window.DEEN_PREMIUM_OFFER.open());
    assert.equal(await page.locator('#deenPremiumOffer [data-dp-action="start"]').isDisabled(),true,'No unconfigured billing CTA');
    await page.locator('#deenPremiumOffer [data-dp-action="later"]').click();
    await page.waitForFunction(()=>!document.querySelector('#deenPremiumOffer')?.open);
   }
   await page.screenshot({path:path.join(out,'chrome-'+lang+'-home.png')});await page.reload();try{await page.waitForFunction(()=>window.DEEN_BOOT?.isReady(),null,{timeout:30000})}catch(err){const diag=await page.evaluate(async()=>({boot:window.DEEN_BOOT?.status?.(),build:window.__DEEN_DEPLOY_ID__,html:document.body?.innerText?.slice(0,320),qCount:typeof QUESTIONS==='undefined'?-1:QUESTIONS.length,qTail:typeof QUESTIONS==='undefined'?[]:QUESTIONS.slice(-55).map(q=>q.id),baseCount:window.DEEN_BASE_QUESTIONS?.length,qOutlier:typeof QUESTIONS==='undefined'?[]:QUESTIONS.filter(q=>!window.DEEN_BASE_QUESTIONS?.some(b=>b.id===q.id)).slice(0,60).map(q=>q.id),controller:navigator.serviceWorker?.controller?.scriptURL,caches:await (window.caches?.keys?.()||Promise.resolve([]))}));throw Error('GLOBAL_LOCALE_RELOAD_2 '+lang+': '+JSON.stringify(diag)+' '+err.message)}
   assert.equal(await page.locator('#deenLanguageGate').count(),0);assert.equal(await page.locator('#v998Onboarding').count(),0);
   const after=await page.evaluate(()=>({locale:DEEN_APP_LOCALE.get(),xp:state.xp,completed:state.completed,profile:state.profile,minutes:state.minutes}));assert.deepEqual(after,before);
   if(lang==='tr'){
    await page.goto(url+'?previewAccount=1');await page.waitForSelector('#deenAccountGate');
    await page.waitForSelector('#deenAccountGate [data-social="apple"]');
    assert.equal(await page.locator('#deenAccountGate [data-social]').count(),2);
    assert.equal(await page.evaluate(()=>window.DEEN_AUTH_GATE.configured()),true);
    assert.equal(await page.locator('#v998Onboarding').count(),0);
    await page.screenshot({path:path.join(out,'chrome-returning-user-account-preview.png')});
    await page.locator('#deenAccountGate .da-guest').click();
    await page.waitForSelector('#deenAccountGate',{state:'detached'});
    const preserved=await page.evaluate(()=>({locale:DEEN_APP_LOCALE.get(),xp:state.xp,completed:state.completed,profile:state.profile,minutes:state.minutes}));
    assert.deepEqual(preserved,before,'Preview must not alter returning user progress');
    assert.equal(await page.evaluate(()=>state.onboarded),true);
    // Full reset is destructive for DEEN data, but must retain unrelated origin data.
    await page.evaluate(()=>{
     state.xp=789;state.completed=['U01-S01'];saveState();
     localStorage.setItem('deen_reset_probe','delete me');
     sessionStorage.setItem('deen_reset_probe','delete me');
     localStorage.setItem('unrelated_app_reset_probe','preserve me');
    });
    page.once('dialog',dialog=>dialog.accept());
    await page.evaluate(()=>window.DEEN_ADMIN.open());
    assert.equal(await page.locator('#deenAdminPanelV2 [data-admin="fullReset"]').innerText(),'HER ŞEYİ SIFIRLA');
    await page.locator('#deenAdminPanelV2 [data-admin="fullReset"]').click();
    await page.waitForSelector('#deenLanguageGate',{timeout:45000});
    assert.equal(await page.locator('#deenAccountGate').count(),0,'Account screen must follow language choice');
    assert.equal(await page.locator('[data-locale]').count(),5);
    const cleared=await page.evaluate(()=>({
     lang:localStorage.getItem('deen_app_language_v1'),
     oldState:localStorage.getItem('deen_v4_1_state'),
     lastGood:localStorage.getItem('deen_v57_last_good_state'),
     reset:localStorage.getItem('deen_reset_probe'),
     session:sessionStorage.getItem('deen_reset_probe'),
     sessionLang:sessionStorage.getItem('deen_boot_language'),
     unrelated:localStorage.getItem('unrelated_app_reset_probe')
    }));
    for(const key of ['lang','oldState','lastGood','reset','session','sessionLang'])assert.equal(cleared[key],null,'Reset must clear '+key);
    assert.equal(cleared.unrelated,'preserve me','Do not delete unrelated app data');
    await page.locator('[data-locale="tr"]').click();
    await page.locator('.deen-language-continue').click();
    await page.waitForSelector('#deenAccountGate .da-guest, #v998Onboarding');
    if(await page.locator('#deenAccountGate').count()){
     assert.equal(await page.locator('#deenAccountGate [data-social]').count(),2);
     await page.locator('#deenAccountGate .da-guest').click();
    }
    await page.waitForSelector('#v998Onboarding');
    const fresh=await page.evaluate(()=>({xp:state.xp,completed:state.completed,onboarded:state.onboarded}));
    assert.notEqual(fresh.xp,789,'XP must reset');
    assert(!fresh.completed.includes('U01-S01'),'Completed stages must reset');
    assert.equal(fresh.onboarded,false,'Onboarding must restart');
   }
   report.languages[lang]={entry:'PASS Chrome',onboarding:'PASS Chrome',reload:'PASS Chrome',resources:'PASS validated',globalUI:lang==='en'?'English release CI separately verified':lang==='fr'?'French game-only UI smoke; Quran meanings excluded':lang==='de'?'German staged game UI smoke; global QA blocked':'NOT fully certified',adminFullReset:lang==='tr'?'PASS language -> account -> welcome':'NOT RUN',screens,errors};
  }else{
   await page.waitForFunction(()=>window.DEEN_BOOT?.status().phase==='blocked');assert.equal(await page.evaluate(()=>state.onboarded),false);assert.equal(await page.locator('html').getAttribute('lang'),lang);
   await page.screenshot({path:path.join(out,'chrome-'+lang+'-blocked.png')});
   report.languages[lang]={entry:'PASS Chrome',onboarding:'PASS Chrome',resources:'BLOCKED missing question pack',globalUI:'INCOMPLETE',screens,errors};
  }
  console.log('CHROME RESULT',JSON.stringify({locale:lang,browser:report.browser,version:report.version,...Object.fromEntries(Object.entries(report.languages[lang]).filter(([k])=>k!=='screens'))}));
  assert.deepEqual(errors,[]);fs.writeFileSync(path.join(out,'global-locale-chrome.json'),JSON.stringify(report,null,2));await context.close();
 }
 await browser.close();server.close();console.log('PASS entry and resource gates; full five-language support remains INCOMPLETE');
})().catch(e=>{console.error(e);server.close();process.exit(1);});

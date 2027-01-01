
(()=>{
  if(window.__deenV711HomeDeclutterApplied)return;window.__deenV711HomeDeclutterApplied=true;
  const VERSION='7.1.1';
  window.DEEN_RELEASE_VERSION=VERSION;window.DEEN_HOME_DECLUTTER_VERSION=VERSION;document.title='DEEN v7.1.1 — Home Screen Declutter';
  const esc711=s=>String(s??'').replace(/[&<>\"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','\"':'&quot;',"'":'&#39;'}[c]));
  function milestone(n){const list=[3,7,14,30,50,100];return list.find(x=>n<x)||(Math.ceil((n+1)/25)*25)}
  function compactNBA(){
    const card=document.querySelector('#v5Return .v680-nba');if(!card)return false;card.classList.add('v711-compact');
    card.querySelector('.v680-why')?.remove();card.querySelector('.v680-soft')?.remove();
    const steps=card.querySelector('.v680-steps');
    if(steps&&!steps.closest('.v711-progress-row')){
      const items=[...steps.querySelectorAll('.v680-step')],done=items.filter(x=>x.classList.contains('done')).length,total=items.length;
      const cur=items.find(x=>x.classList.contains('current'));
      const curLabel=cur?.querySelector('b')?.textContent?.trim()||((done>=total&&total)?'Tamamlandı':'Sıradaki adım');
      const row=document.createElement('div');row.className='v711-progress-row';
      const copy=document.createElement('div');copy.className='v711-progress-copy';
      // The goal the player chose (lessons a day); the short review after it is named, not counted as a lesson.
      let j=null;try{j=window.DEEN_DAILY_JOURNEY?.status?.()}catch(e){}
      const n=Number(j?.lessons)||0,goal=Number(j?.lessonTarget)||0;
      const main=!goal?`${done}/${total} · ${curLabel}`:n>=goal&&!j.reviewDone?deenL('Son adım: kısa tekrar','Last step: short review','Letzter Schritt: kurz wiederholen','Dernière étape : révision','الخطوة الأخيرة: مراجعة قصيرة'):deenL(`${n}/${goal} ders`,`${n}/${goal} lessons`,`${n}/${goal} Lektionen`,`${n}/${goal} leçons`,`${n}/${goal} دروس`);
      copy.innerHTML=`<b>${esc711(main)}</b><small>${esc711(deenL('Bugünkü hedefin','Your goal today','Dein Ziel heute','Ton objectif du jour','هدفك اليوم'))}</small>`;
      steps.before(row);row.append(steps,copy);
    }
    const meta=card.querySelector('.v680-meta');if(meta){
      const labels=['Görev','Haftalık','Tekrar'];
      [...meta.children].forEach((x,i)=>{
        const b=x.querySelector('b'),sm=x.querySelector('small');
        if(b){
          b.style.setProperty('font-family','var(--deen-font-ui)','important');
          b.style.setProperty('font-size','11.5px','important');
          b.style.setProperty('font-weight','900','important');
          b.style.setProperty('line-height','1','important');
          b.style.setProperty('color','#f7fbf8','important');
          b.style.setProperty('-webkit-text-stroke','.16px currentColor','important');
        }
        if(sm){
          sm.textContent=labels[i]||sm.textContent;
          sm.style.setProperty('font-family','var(--deen-font-ui)','important');
          sm.style.setProperty('font-size','10.5px','important');
          sm.style.setProperty('font-weight','900','important');
          sm.style.setProperty('line-height','1','important');
          sm.style.setProperty('color','#dce7e1','important');
          sm.style.setProperty('-webkit-text-stroke','.16px currentColor','important');
        }
      });
      meta.dataset.deenMetaTypography='bold';
    }
    return true;
  }
  function compactStreak(){
    const panel=document.getElementById('v622StreakPanel');if(!panel)return false;
    const m=state?.streakMeta||{},current=Number(m.currentStreak??state?.streak??0)||0,next=milestone(current),currency=Number(state?.currency)||0;
    panel.className='v622-streak-panel v711-streak-strip';
    panel.innerHTML=`<button class="v711-streak-main" type="button" aria-label="Seri detayları"><span class="v711-streak-fire">♨</span><span class="v711-streak-copy"><b>${current} günlük seri</b><small>Sonraki ödül ${next} gün</small></span><span class="v711-streak-arrow">›</span></button><button class="v711-currency" type="button" aria-label="Pırıltı mağazası">◇ ${currency}</button>`;
    panel.querySelector('.v711-streak-main').onclick=()=>typeof streakPanel==='function'&&streakPanel();
    panel.querySelector('.v711-currency').onclick=()=>typeof storePanel==='function'&&storePanel();
    return true;
  }
  function cleanHome(){
    try{compactNBA();compactStreak();const tools=document.querySelector('.restored-tools');if(tools)tools.setAttribute('aria-hidden','true')}catch(e){console.warn('V7.1.1 home declutter',e)}
  }
  document.addEventListener('deen:ui-updated',()=>queueMicrotask(cleanHome));
  document.addEventListener('deen:return-card-rendered',()=>queueMicrotask(cleanHome));
  // The card is drawn again when a tab is opened (0050, one timeout after the event); it gets its compact form right after.
  document.addEventListener('deen:navigated',()=>setTimeout(()=>setTimeout(cleanHome,0),0));
  document.addEventListener('deen:profile-rendered',()=>{try{const f=document.querySelector('#profileScreenBody .v5-footer-note');if(f)f.innerHTML=deenL('Öğrenme oyunlaştırılır; ibadet puanlanmaz.','Learning is a game here; worship is never scored.','Hier wird das Lernen zum Spiel; Gottesdienst wird nie bewertet.','L’apprentissage est un jeu ; l’adoration n’est jamais notée.','التعلّم هنا لعبة، والعبادة لا تُقيَّم.')+'<br>'+deenL('Dinî sorularında bir hocaya danış.','For religious questions, ask a scholar.','Frag bei religiösen Fragen eine kundige Fachperson.','Pour tes questions religieuses, consulte un spécialiste.','لأسئلتك الدينية استشر عالمًا.')}catch(e){}});
  window.DEEN_HOME_DECLUTTER_QA={version:VERSION,summary:()=>({compactNBA:!!document.querySelector('#v5Return .v680-nba.v711-compact'),streakStrip:!!document.querySelector('#v622StreakPanel.v711-streak-strip'),floatingCurrencyHidden:getComputedStyle(document.querySelector('.restored-tools')||document.body).display==='none',mainCTA:document.querySelectorAll('#v5Return .v680-main').length,metaChips:document.querySelectorAll('#v5Return .v680-meta>div').length,unitTop:Math.round(document.querySelector('#v5Paths .restored-unit')?.getBoundingClientRect().top||0),homeBottom:Math.round(document.querySelector('#v622StreakPanel')?.getBoundingClientRect().bottom||0)})};
  cleanHome();setTimeout(cleanHome,50);setTimeout(cleanHome,180);
})();

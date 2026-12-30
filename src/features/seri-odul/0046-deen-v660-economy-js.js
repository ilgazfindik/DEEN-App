
(() => {
  if(window.__deenV660Applied)return; window.__deenV660Applied=true;
  const VERSION='6.6.0', STATE_VERSION=14, MAX_LEDGER=300; window.DEEN_RELEASE_VERSION=VERSION; window.DEEN_ECONOMY_VERSION=VERSION;
  const DAILY_REWARD={sparkles:5}, WEEKLY_REWARD={xp:25,sparkles:12,freeze:1};
  const STREAK_REWARDS={3:{sparkles:2,freeze:0},7:{sparkles:5,freeze:1},14:{sparkles:8,freeze:0},30:{sparkles:15,freeze:1},50:{sparkles:20,freeze:0},100:{sparkles:30,freeze:1},365:{sparkles:50,freeze:1}};
  const BASE_DAILY=window.daily, BASE_SAVE=window.saveState, BASE_MIGRATE=typeof window.migrate==='function'?window.migrate:null;
  // leagueView decoration is lifecycle-driven; no wrapper capture is required.
  const safe=x=>x&&typeof x==='object'&&!Array.isArray(x)?x:{};
  const clone=x=>{try{return JSON.parse(JSON.stringify(x))}catch(e){return x}};
  const num=(x,d=0,min=0,max=1e9)=>{x=Number(x);return Number.isFinite(x)?Math.max(min,Math.min(max,x)):d};
  const unique=a=>[...new Set(Array.isArray(a)?a:[])];
  function hash(s){let h=2166136261>>>0;for(const c of String(s)){h^=c.charCodeAt(0);h=Math.imul(h,16777619)>>>0}return h>>>0}
  function ordered(a,seed){a=[...a];let x=seed>>>0;for(let i=a.length-1;i>0;i--){x=(Math.imul(x,1664525)+1013904223)>>>0;const j=x%(i+1);[a[i],a[j]]=[a[j],a[i]]}return a}
  function econ(s=state){
    const e={version:VERSION,daily:{},weekly:{},streakClaims:[],attempts:{},ledger:[],totals:{dailyChests:0,weeklyChests:0,questSeals:0},...safe(s.retentionEconomy)};
    e.daily=safe(e.daily);e.weekly=safe(e.weekly);e.attempts=safe(e.attempts);e.totals={dailyChests:0,weeklyChests:0,questSeals:0,...safe(e.totals)};
    e.streakClaims=unique(e.streakClaims.map(Number).filter(Number.isFinite));e.ledger=Array.isArray(e.ledger)?e.ledger.filter(x=>x&&typeof x==='object').slice(-MAX_LEDGER):[];
    // Migration: rewards already paid by the legacy economy never pay a second time.
    for(const [date,d0] of Object.entries(safe(s.dailyQuests))){
      const d=safe(d0), r=e.daily[date]=Object.assign({questDoneIds:[],chestClaimed:false,chestReadyNotified:false,migratedLegacy:false},safe(e.daily[date]));
      r.questDoneIds=unique(r.questDoneIds.filter(x=>typeof x==='string'));
      if(d.allQuestsClaimed===true && !r.migratedLegacy){r.chestClaimed=true;r.migratedLegacy=true;r.questDoneIds=unique([...r.questDoneIds,...(d.claimedQuestIds||[])]);}
    }
    for(const wk of (s.retention?.weeklyClaims||[])){const w=e.weekly[wk]=Object.assign({claimed:false,readyNotified:false,migratedLegacy:false},safe(e.weekly[wk]));if(!w.migratedLegacy){w.claimed=true;w.migratedLegacy=true}}
    e.streakClaims=unique([...e.streakClaims,...(s.retention?.streakRewards||[]).map(Number).filter(Number.isFinite)]);
    s.retentionEconomy=e;s.retentionEconomyVersion=VERSION;s.stateVersion=Math.max(STATE_VERSION,Number(s.stateVersion)||0);return s;
  }
  function er(date=day()){econ();return state.retentionEconomy.daily[date]??=( {questDoneIds:[],chestClaimed:false,chestReadyNotified:false,migratedLegacy:false} )}
  function wr(key=week()){econ();return state.retentionEconomy.weekly[key]??=( {claimed:false,readyNotified:false,migratedLegacy:false} )}
  function addLedger(type,id,reward){econ();state.retentionEconomy.ledger.push({at:Date.now(),date:day(),type,id,...reward});state.retentionEconomy.ledger=state.retentionEconomy.ledger.slice(-MAX_LEDGER)}
  function hasReview(){try{return (window.DEEN_ADAPTIVE?.plan?.('quick',null,5)?.summary?.count||0)>0}catch(e){return Object.keys(state.reviewSchedule||{}).length>0||!!state.mistakes?.length}}
  function questLabel(id,target){return({correct:`${target} doğru cevap`,answers:`${target} soru cevapla`,combo:`${target} doğru seri`,review:'1 adaptif tekrar',perfect:'1 kusursuz ders',l1:deenL("1 ders bitir","Finish 1 lesson","1 Lektion abschließen","Termine 1 leçon","أنهِ درسًا واحدًا"),pf:deenL("Bir dersi hatasız bitir","Finish a lesson with no mistakes","Eine Lektion fehlerfrei abschließen","Termine une leçon sans faute","أنهِ درسًا بلا أخطاء"),l3:deenL("3 ders bitir","Finish 3 lessons","3 Lektionen abschließen","Termine 3 leçons","أنهِ 3 دروس")}[id]||id)}
  function makeQuest(id,target){return{id,target,label:questLabel(id,target),reward:0}}
  function freshQuestSet(date){
    return [makeQuest('l1',1),makeQuest('pf',1),makeQuest('l3',3)];
  }
  // The day has one list of tasks: the same three on the home page, in the market and in the profile.
  const ONE_LIST='l1,pf,l3';
  function activeDaily(d){return ['correct','answers','reviews','xp','perfect','bestCombo'].some(k=>num(d[k])>0)||num(d.lessons)>0||(d.claimedQuestIds||[]).length>0||d.allQuestsClaimed===true}
  window.daily=function(date=day()){
    const d=BASE_DAILY(date);
    if(!activeDaily(d) && (!d.v660QuestSet || !Array.isArray(d.questSet) || d.questSet.some(q=>q?.id==='lessons'))){d.questSet=freshQuestSet(date);d.v660QuestSet=true;d.claimedQuestIds=[];d.allQuestsClaimed=false;}
    if(date===day()&&(d.questSet||[]).map(q=>q&&q.id).join()!==ONE_LIST){d.questSet=freshQuestSet(date);const r=state.retentionEconomy?.daily?.[date];if(r&&!r.chestClaimed)r.questDoneIds=[]}
    return d;
  };
  function progressionCount(date=day()){try{return window.DEEN_DAILY_JOURNEY?.progressionKeys?.(date)?.length||0}catch(e){return 0}}
  function qvalue(q,d,date){if(q.id==='correct')return num(d.correct);if(q.id==='answers')return num(d.answers);if(q.id==='combo')return num(d.bestCombo);if(q.id==='review')return num(d.reviews);if(q.id==='perfect')return num(d.perfect);if(q.id==='l1'||q.id==='l3')return num(d.lessons);if(q.id==='pf')return num(d.perfect);if(q.id==='lessons')return progressionCount(date);return 0}
  function questStatus(date=day()){
    const d=daily(date),r=er(date),rows=(d.questSet||[]).map(q=>{q={...q,label:questLabel(q.id,q.target)};const value=qvalue(q,d,date);return{...q,value,done:value>=q.target,sealed:r.questDoneIds.includes(q.id)}});
    const done=r.questDoneIds.length,complete=rows.length===3&&rows.every(x=>x.done);return{date,rows,seals:done,done,complete,all:complete,allBonus:r.chestClaimed,chestClaimed:r.chestClaimed};
  }
  function journeyComplete(date=day()){try{return !!window.DEEN_DAILY_JOURNEY?.status?.(date)?.complete}catch(e){return false}}
  function syncQuests(date=day(),notify=false){
    const st=questStatus(date),r=er(date),newIds=st.rows.filter(q=>q.done&&!r.questDoneIds.includes(q.id)).map(q=>q.id);
    if(newIds.length){r.questDoneIds=unique([...r.questDoneIds,...newIds]);state.retentionEconomy.totals.questSeals+=newIds.length;if(notify&&typeof toast==='function')toast(`Günlük sandık · ${Math.min(3,r.questDoneIds.length)}/3 mühür`)}
    return questStatus(date);
  }
  function dailyChest(date=day()){const q=syncQuests(date,false),r=er(date),ready=q.seals>=3&&journeyComplete(date)&&!r.chestClaimed;return{date,seals:Math.min(3,q.seals),ready,claimed:r.chestClaimed,reward:{...DAILY_REWARD}}}
  function weekDates(key=week()){const out=[];for(let i=0;i<7;i++){const d=new Date(key+'T12:00:00');d.setDate(d.getDate()+i);out.push(day(d))}return out}
  function weeklyChest(key=week()){econ();const dates=weekDates(key),completeDates=dates.filter(d=>state.dailyJourneyMeta?.claimedDates?.includes(d)),r=wr(key);return{key,days:completeDates.length,goal:5,ready:completeDates.length>=5&&!r.claimed,claimed:r.claimed,reward:{...WEEKLY_REWARD},dates}}
  function grantSparkles(n){n=Math.max(0,Math.round(n));state.currency=(state.currency||0)+n;return n}
  function grantFreeze(n){n=Math.max(0,Math.round(n));if(!n)return 0;const before=num(state.streakMeta?.streakFreeze,0,0,2);state.streakMeta.streakFreeze=Math.min(2,before+n);return state.streakMeta.streakFreeze-before}
  function claimDailyChest(date=day()){
    const c=dailyChest(date),r=er(date);if(!c.ready)return{claimed:false,status:c};r.chestClaimed=true;r.claimedAt=Date.now();const p=grantSparkles(c.reward.sparkles);state.retentionEconomy.totals.dailyChests++;addLedger('daily_chest',date,{xp:0,sparkles:p,freeze:0});saveState();try{updateUI();returnCard()}catch(e){};if(typeof toast==='function')toast(`Günlük sandık açıldı · +${p} Pırıltı`);return{claimed:true,reward:{xp:0,sparkles:p,freeze:0},status:dailyChest(date)};
  }
  function claimWeeklyChest(key=week()){
    const c=weeklyChest(key),r=wr(key);if(!c.ready)return{claimed:false,status:c};r.claimed=true;r.claimedAt=Date.now();const xp=typeof award==='function'?award(c.reward.xp):0,p=grantSparkles(c.reward.sparkles),f=grantFreeze(c.reward.freeze);state.retentionEconomy.totals.weeklyChests++;addLedger('weekly_chest',key,{xp,sparkles:p,freeze:f});saveState();try{updateUI();returnCard()}catch(e){};if(typeof toast==='function')toast(`Haftalık sandık açıldı · +${xp} XP · +${p} Pırıltı${f?' · +'+f+' seri koruma':''}`);return{claimed:true,reward:{xp,sparkles:p,freeze:f},status:weeklyChest(key)};
  }
  function nextStreakMilestone(n=Number(state.streak)||0){return Object.keys(STREAK_REWARDS).map(Number).sort((a,b)=>a-b).find(x=>x>n)||null}
  function syncStreakMilestone(notify=false){
    econ();if(!journeyComplete(day()))return null;const n=Number(state.streak)||0,rw=STREAK_REWARDS[n];if(!rw||state.retentionEconomy.streakClaims.includes(n))return null;
    state.retentionEconomy.streakClaims.push(n);const p=grantSparkles(rw.sparkles),f=grantFreeze(rw.freeze);addLedger('streak_milestone','S'+n,{xp:0,sparkles:p,freeze:f});if(notify&&typeof toast==='function')toast(`${n} günlük seri kilometre taşı · +${p} Pırıltı${f?' · +'+f+' seri koruma':''}`);return{milestone:n,sparkles:p,freeze:f};
  }
  function evaluate(date=day(),notify=false){
    econ();const q=syncQuests(date,notify),c=dailyChest(date),w=weeklyChest();if(c.ready&&!er(date).chestReadyNotified){er(date).chestReadyNotified=true;if(notify&&typeof toast==='function')toast('Günlük sandığın hazır · 3/3 mühür')}if(w.ready&&!wr(w.key).readyNotified){wr(w.key).readyNotified=true;if(notify&&typeof toast==='function')toast('Haftalık sandığın hazır · 5 günlük ritim')}const streak=syncStreakMilestone(notify);if(journeyComplete(date))daily(date).goalClaimed=true;saveState();return{quests:q,dailyChest:c,weeklyChest:w,streak};
  }
  function attemptKey(s){if(s?.macroStage)return `${day()}:${s.macroId||s.stage?.id}:L${s.lessonNo||1}`;if(s?.review)return `${day()}:SMART:${s.adaptiveMode||'smart'}`;return `${day()}:${s?.stage?.id||'UNKNOWN'}`}
  function attemptMultiplier(n,s){if(s?.final)return 1;if(s?.review)return n===0?1:n===1?.25:0;return n===0?1:n===1?.35:0}
  // One authoritative reward commit. Legacy daily-goal, per-quest, all-quest and league currency payouts are intentionally retired.
  window.commit=function(base){
    if(session?.committed)return 0;session.committed=true;econ();const s=session,d=daily(),k=attemptKey(s),n=num(state.retentionEconomy.attempts[k]);state.retentionEconomy.attempts[k]=n+1;const beforeLevel=level().n;
    let earned=award(base*attemptMultiplier(n,s));const passed=!!s.review||Math.round(s.correct/Math.max(1,s.questions.length)*100)>=(s.final?80:50);if(passed)d.lessons++;if(s.review)d.reviews++;if(s.correct===s.questions.length)d.perfect++;d.bestCombo=Math.max(d.bestCombo||0,s.bestCombo||0);study();
    const mastery=s.stage?.unit?masteryFor(s.stage.unit):null;state.history.push({date:day(),at:Date.now(),stage:s.stage?.id||null,unit:s.stage?.unit||null,correct:s.correct,total:s.questions.length,xp:earned,seconds:Math.max(1,Math.round((Date.now()-(s.startedAt||Date.now()))/1000)),review:!!s.review,passed,perfect:s.correct===s.questions.length,mastery});
    const newBadges=badges().filter(b=>b.ok&&!state.achievements.includes(b.id));for(const b of newBadges){state.achievements.push(b.id);grantSparkles(10);addLedger('achievement',b.id,{xp:0,sparkles:10,freeze:0});celebrate({type:'achievement',id:b.id,name:b.name,amount:10,title:'Yeni rozet · '+b.name,detail:b.desc+' · +10 Pırıltı'})}
    const afterLevel=level().n;if(afterLevel>beforeLevel){const amount=(afterLevel-beforeLevel)*5;grantSparkles(amount);addLedger('level_up','L'+afterLevel,{xp:0,sparkles:amount,freeze:0});celebrate({type:'level_up',id:'L'+afterLevel,from:beforeLevel,to:afterLevel,amount,title:'Seviye '+beforeLevel+' → '+afterLevel,detail:`Bir adım daha ilerledin. · +${amount} Pırıltı`})}
    evaluate(day(),false);saveState();return earned;
  };
  // League is motivational simulation only; no Pırıltı is minted by promotion.
  window.rollWeek=function(){
    const w=week();if(w===state.league.week)return;const oldWeek=state.league.week,oldTier=state.league.tier,rank=ranks().findIndex(x=>!x.npc)+1;state.league.history.push({week:oldWeek,xp:state.league.xp,rank,tier:oldTier});state.league.history=state.league.history.slice(-20);if(state.league.xp>0)state.league.tier=Math.max(0,Math.min(5,oldTier+(rank<=5?1:rank>=17?-1:0)));state.league.week=w;state.league.xp=0;if(state.league.tier>oldTier)celebrate({type:'league_promotion',id:w,amount:0,title:TIERS[state.league.tier]+' ligine yükseldin',detail:'Haftalık öğrenme performansın · Yerel simülasyon'});
  };
  window.quests=function(){
    const st=syncQuests(day(),false),c=dailyChest();const rows=st.rows.map(q=>`<div class="v660-quest ${q.sealed?'done':''}"><div class="head"><b>${q.sealed?'✓ ':''}${esc(q.label)}</b><span>${Math.min(q.value,q.target)}/${q.target}</span></div>${bar(q.value/q.target*100)}<p>${q.sealed?'<span class="v660-seal">✦ Sandık mührü kazanıldı</span>':'Tamamlandığında günlük sandığa 1 mühür ekler. Doğrudan para/XP basmaz.'}</p></div>`).join('');const locked=!c.ready&&!c.claimed;
    return rows+`<div class="v660-chest-card ${locked?'locked':''}"><div class="row"><div><strong>${c.claimed?'✓ Günlük sandık açıldı':c.ready?'Günlük sandık hazır':'Günlük sandık'}</strong><small>${c.claimed?'Bugünün yan hedef ödülü toplandı.':'3 görev mührü + Bugünkü Yolculuk tamamlaması gerekir.'}</small></div><b>${c.seals}/3 ✦</b></div>${c.claimed?'':`<button ${c.ready?'':'disabled'} onclick="DEEN_ECONOMY.openDailyChest()">${c.ready?'SANDIĞI AÇ':'SANDIK KİLİTLİ'}</button>`}</div>`;
  };
  function chestSheet(kind){
    const c=kind==='weekly'?weeklyChest():dailyChest(),title=kind==='weekly'?'Haftalık ritim sandığı':'Günlük sandık',copy=kind==='weekly'?`${c.days}/5 tamamlanmış günlük yolculuk · +${c.reward.xp} XP · +${c.reward.sparkles} Pırıltı · +${c.reward.freeze} seri koruma`:`${c.seals}/3 görev mührü · +${c.reward.sparkles} Pırıltı`;
    if(c.claimed)return sheet(title,`<p>${copy}</p><div class="v660-policy">Bu sandık daha önce açıldı. Aynı dönem içinde ikinci kez ödül vermez.</div>`);
    if(!c.ready)return sheet(title,`<p>${copy}</p><div class="v660-policy">Sandık henüz hazır değil. Dini içerik veya Premium erişim bu mekanizma tarafından kilitlenmez.</div>`);
    const fn=kind==='weekly'?'DEEN_ECONOMY.claimWeeklyChest()':'DEEN_ECONOMY.claimDailyChest()';sheet(title,`<div class="v622-chest"><div class="v622-chest-head"><div class="v622-chest-icon">🎁</div><div><small>${kind==='weekly'?'ORTA SANDIK':'KÜÇÜK SANDIK'}</small><b>${copy}</b></div></div><p>Ödül yalnız öğrenme/hatırlama davranışına aittir; ibadetin kendisi puanlanmaz.</p></div>${primary('SANDIĞI AÇ',fn)}`);
  }
  function totals(){const l=state.retentionEconomy?.ledger||[];return l.reduce((a,x)=>{a.xp+=num(x.xp);a.sparkles+=num(x.sparkles);a.freeze+=num(x.freeze);return a},{xp:0,sparkles:0,freeze:0})}
  function economyStrip(){const c=dailyChest(),w=weeklyChest();return `<div class="v660-economy-strip"><div class="v660-economy-chip ${c.ready?'ready':''}" ${c.ready?'onclick="DEEN_ECONOMY.openDailyChest()"':''}><div class="v660-economy-icon">🎁</div><div><b>${c.claimed?'Günlük sandık alındı':c.ready?'Günlük sandık hazır':'Günlük sandık '+c.seals+'/3'}</b><small>${c.claimed?'Yarın yeniden dolar':c.ready?'+5 Pırıltı':'Quest → mühür'}</small></div></div><div class="v660-economy-chip ${w.ready?'ready':''}" ${w.ready?'onclick="DEEN_ECONOMY.openWeeklyChest()"':''}><div class="v660-economy-icon">✦</div><div><b>${w.claimed?'Haftalık sandık alındı':w.ready?'Haftalık sandık hazır':'Haftalık ritim '+Math.min(w.days,5)+'/5'}</b><small>${w.claimed?'Yeni hafta bekleniyor':w.ready?'Orta sandık':'Tam günlük yolculuklar'}</small></div></div></div>`}
  // Final home renderer owns returnCard from this point onward.
  // This removes the legacy generic CTA from every later updateUI cycle.
  // The later Next Action module installs its own renderHome within its scope.
  document.addEventListener('deen:return-card-rendered',()=>{try{evaluate(day(),false);const host=$('v5Return')?.querySelector('.v650-journey');if(host&&!host.querySelector('.v660-economy-strip')){const soft=host.querySelector('.v650-soft');soft?.insertAdjacentHTML('beforebegin',economyStrip())}}catch(e){console.warn('V6.6.0 economy return',e)}});
  window.streakPanel=function(){
    const m=state.streakMeta,w=weeklyChest(),next=nextStreakMilestone(Number(state.streak)||0),rw=next?STREAK_REWARDS[next]:null;sheet('Her gün bir adım',metrics([[m.currentStreak,'mevcut seri'],[m.longestStreak,'en uzun seri'],[m.streakFreeze,'seri koruması']])+'<div class="v5-calendar">'+Array.from({length:7},(_,i)=>{const d=new Date();d.setDate(d.getDate()-6+i);const key=day(d);return `<div class="${m.weeklyActivity[key]?'active':m.freezeDates.includes(key)?'frozen':''}"><small>${d.toLocaleDateString('tr',{weekday:'short'})}</small><span>${m.weeklyActivity[key]?'✓':m.freezeDates.includes(key)?'❄':'·'}</span></div>`}).join('')+'</div>'+`<div class="v54-streak-next"><b>Sıradaki seri kilometre taşı</b><small>${next?`${next} güne ${next-m.currentStreak} gün · +${rw.sparkles} Pırıltı${rw.freeze?' · +'+rw.freeze+' seri koruma':''}`:'365 günlük kilometre taşını tamamladın.'}</small>${next?bar(m.currentStreak/next*100):''}</div>`+`<div class="v660-chest-card ${w.ready?'':'locked'}"><div class="row"><div><strong>${w.claimed?'✓ Haftalık sandık açıldı':w.ready?'Haftalık sandık hazır':'Haftalık ritim sandığı'}</strong><small>5 farklı günde Bugünkü Yolculuk'u tamamla.</small></div><b>${Math.min(w.days,5)}/5</b></div>${w.claimed?'<div class="v660-policy">Bu haftanın ödülü toplandı.</div>':`<button ${w.ready?'':'disabled'} onclick="DEEN_ECONOMY.openWeeklyChest()">${w.ready?'SANDIĞI AÇ':`+${w.reward.xp} XP · +${w.reward.sparkles} ${deenL("PIRILTI","SPARKLES","FUNKELN","ÉCLATS","بريق")}`}</button>`}</div>`+'<div class="v660-policy">Seri ilk öğrenme oturumuyla korunur; ödül kilometre taşları yalnız Bugünkü Yolculuk tamamlandığında verilir. Seri koruması ibadet puanı değildir.</div>');
  };
  document.addEventListener('deen:profile-rendered',()=>{try{evaluate(day(),false);const body=$('profileScreenBody');if(body){const weeklyCards=[...body.querySelectorAll('.v54-week-card')];for(const card of weeklyCards){const w=weeklyChest();card.classList.toggle('claimed',w.claimed);card.innerHTML=`<div class="v5-row"><div><strong>Haftalık ritim sandığı</strong><small>5 farklı günde Bugünkü Yolculuk'u tamamla</small></div><b>${Math.min(w.days,5)}/5</b></div><div class="v54-week-dots">${Array.from({length:5},(_,i)=>`<i class="${i<w.days?'on':''}"></i>`).join('')}</div><small>${w.claimed?'✓ Bu haftanın sandığı açıldı':w.ready?'🎁 Sandık hazır · Seri panelinden aç':`Ödül: +${w.reward.xp} XP · +${w.reward.sparkles} Pırıltı · +${w.reward.freeze} seri koruma`}</small>`}const footer=body.querySelector('.v5-footer-note');if(footer)footer.innerHTML='DEEN 6.6.0 · Retention Economy<br>XP ve Pırıltı yalnız öğrenme sistemini oyunlaştırır; ibadet puanlanmaz.'}}catch(e){console.warn('V6.6.0 profile',e)}});
  // Unit ceremony must reflect the user-facing 5-stage macro architecture, not the old 7 technical stages.
  document.addEventListener('deen:ceremony-opened',event=>{const e=event?.detail?.event;if(e?.type==='unit_complete')setTimeout(()=>{const d=document.querySelector('dialog.v623-ceremony');const first=d?.querySelector('.v623-metric strong');if(first)first.textContent='5 / 5'},0)});
  document.addEventListener('deen:lesson-result',()=>{try{evaluate(day(),true)}catch(e){}});
  if(BASE_MIGRATE)window.migrate=function(...args){return econ(BASE_MIGRATE.apply(this,args))};
  window.saveState=function(...args){econ();return BASE_SAVE.apply(this,args)};
  window.DEEN_ECONOMY={version:VERSION,stateVersion:STATE_VERSION,status:(date=day())=>clone({quests:questStatus(date),dailyChest:dailyChest(date),weeklyChest:weeklyChest(),nextStreak:nextStreakMilestone()}),evaluate:(date=day(),notify=false)=>clone(evaluate(date,notify)),claimDailyChest:()=>claimDailyChest(day()),claimWeeklyChest:()=>claimWeeklyChest(week()),openDailyChest:()=>chestSheet('daily'),openWeeklyChest:()=>chestSheet('weekly'),ledger:()=>clone(state.retentionEconomy.ledger),totals:()=>clone(totals()),rewards:{daily:{...DAILY_REWARD},weekly:{...WEEKLY_REWARD},streak:clone(STREAK_REWARDS)}};
  window.DEEN_RETENTION={...(window.DEEN_RETENTION||{}),daily:()=>questStatus(),weekly:()=>weeklyChest(),evaluateDaily:()=>evaluate(day(),false),evaluateWeekly:()=>weeklyChest(),nextStreak:()=>nextStreakMilestone(),questSet:(date=day())=>clone(daily(date).questSet||[])};
  window.DEEN_ECONOMY_QA={version:VERSION,stateVersion:STATE_VERSION,snapshot:()=>clone({economy:state.retentionEconomy,status:DEEN_ECONOMY.status(),currency:state.currency,xp:state.xp,streak:state.streak}),questIds:()=>daily().questSet.map(q=>q.id),questHasJourneyDuplicate:()=>daily().questSet.some(q=>q.id==='lessons'),attemptMultiplier:(n,kind='lesson')=>attemptMultiplier(n,{review:kind==='review',final:kind==='final'}),weeklyDays:()=>weeklyChest().days};
  econ();daily();try{saveState()}catch(e){}setTimeout(()=>{try{evaluate(day(),false);updateUI();returnCard()}catch(e){console.warn('V6.6.0 init',e)}},110);
})();

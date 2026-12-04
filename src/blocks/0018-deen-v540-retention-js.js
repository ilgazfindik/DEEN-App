
/* DEEN v5.4.0
   Deterministic retention/reward loop:
   - varied daily missions
   - all-missions bonus
   - weekly 5-day rhythm
   - streak milestone rewards
   - level and achievement rewards
   - league promotion reward
   Religious learning content remains untouched. */
(() => {
  window.DEEN_RETENTION_VERSION='5.4.0';

  const V540_BASE_MIGRATE=migrate;
  migrate=function(s,existing=true){
    s=V540_BASE_MIGRATE(s,existing);
    const r=s.retention&&typeof s.retention==='object'?s.retention:{};
    r.version=1;
    if(!Array.isArray(r.weeklyClaims))r.weeklyClaims=[];
    if(!Array.isArray(r.streakRewards))r.streakRewards=[];
    if(!Number.isFinite(r.lifetimeQuestsCompleted))r.lifetimeQuestsCompleted=0;
    if(!Number.isFinite(r.lifetimeWeeklyGoals))r.lifetimeWeeklyGoals=0;
    s.retention=r;
    s.stateVersion=6;
    return s;
  };

  state=migrate(state,true);

  const V540_BASE_DAILY=daily;
  function hashText(x){
    let h=2166136261>>>0;
    for(const c of String(x)){h^=c.charCodeAt(0);h=Math.imul(h,16777619)>>>0}
    return h>>>0;
  }
  function seededOrder(items,seed){
    const a=[...items];let x=seed>>>0;
    for(let i=a.length-1;i>0;i--){
      x=(Math.imul(x,1664525)+1013904223)>>>0;
      const j=x%(i+1);[a[i],a[j]]=[a[j],a[i]];
    }
    return a;
  }
  function questLabel(id,target){
    return {
      lessons:`${target} ders tamamla`,
      correct:`${target} doğru cevap ver`,
      answers:`${target} soru cevapla`,
      xp:`${target} XP kazan`,
      combo:`${target} doğru seri yap`,
      review:`${target} tekrar dersi yap`,
      perfect:`${target} kusursuz ders tamamla`
    }[id]||id;
  }
  function makeQuest(id,target,reward=5){return{id,target,label:questLabel(id,target),reward}}
  function generatedQuestSet(date){
    const g=state.dailyGoal||2;
    const scale={1:0,2:1,3:2}[g]??1;
    const mandatory=makeQuest('lessons',g);
    const pool=[
      makeQuest('correct',[8,10,12][scale]),
      makeQuest('answers',[14,18,24][scale]),
      makeQuest('xp',[60,90,120][scale]),
      makeQuest('combo',[3,4,5][scale])
    ];
    if(Object.keys(state.reviewSchedule||{}).length||state.mistakes?.length)pool.push(makeQuest('review',1));
    if((state.history?.length||0)>=2)pool.push(makeQuest('perfect',1));
    const picks=seededOrder(pool,hashText(date+'|DEEN')).slice(0,2);
    return[mandatory,...picks];
  }
  function normalizeDailyRecord(d,date){
    for(const[k,v]of Object.entries({lessons:0,correct:0,answers:0,reviews:0,xp:0,perfect:0,bestCombo:0})){
      if(!Number.isFinite(d[k]))d[k]=v;
    }
    if(!Array.isArray(d.claimed))d.claimed=[];
    if(!Array.isArray(d.claimedQuestIds))d.claimedQuestIds=[];
    if(typeof d.goalClaimed!=='boolean')d.goalClaimed=false;

    if(!Array.isArray(d.questSet)||d.questSet.length!==3){
      const legacyActive=d.lessons>0||d.answers>0||d.correct>0||d.reviews>0||d.xp>0||d.claimed.length>0;
      d.questSet=legacyActive?[
        makeQuest('lessons',2),
        makeQuest('correct',10),
        makeQuest('review',1)
      ]:generatedQuestSet(date);

      if(legacyActive&&d.claimed.length){
        const ids=['lessons','correct','review'];
        d.claimedQuestIds=[...new Set([...d.claimedQuestIds,...d.claimed.map(i=>ids[i]).filter(Boolean)])];
        if(d.claimedQuestIds.length===3&&typeof d.allQuestsClaimed!=='boolean')d.allQuestsClaimed=true;
      }
    }
    if(typeof d.allQuestsClaimed!=='boolean')d.allQuestsClaimed=false;
    return d;
  }
  daily=function(date=day()){
    const d=V540_BASE_DAILY(date);
    return normalizeDailyRecord(d,date);
  };

  function questValue(q,d=daily()){
    if(q.id==='lessons')return d.lessons;
    if(q.id==='correct')return d.correct;
    if(q.id==='answers')return d.answers;
    if(q.id==='xp')return d.xp;
    if(q.id==='combo')return d.bestCombo;
    if(q.id==='review')return d.reviews;
    if(q.id==='perfect')return d.perfect;
    return 0;
  }
  function dailyQuestStatus(d=daily()){
    const rows=d.questSet.map(q=>({...q,value:questValue(q,d),done:questValue(q,d)>=q.target,claimed:d.claimedQuestIds.includes(q.id)}));
    return{rows,done:rows.filter(x=>x.claimed).length,complete:rows.every(x=>x.claimed),allBonus:d.allQuestsClaimed};
  }
  function weekDates(){
    const start=week(),out=[];
    for(let i=0;i<7;i++){const d=new Date(start+'T12:00:00');d.setDate(d.getDate()+i);out.push(day(d))}
    return out;
  }
  function weeklyStatus(){
    const key=week(),dates=weekDates(),days=dates.filter(d=>state.streakMeta.weeklyActivity?.[d]).length;
    return{key,days,goal:5,claimed:state.retention.weeklyClaims.includes(key),dates};
  }
  const STREAK_REWARDS={3:5,7:10,14:15,30:25,50:35,100:50,365:100};
  function nextStreakMilestone(n=state.streak){
    return[3,7,14,30,50,100,365].find(x=>x>n)||null;
  }

  function evaluateDailyRetention(d=daily()){
    let xpBonus=0;
    const completedNow=[];
    for(const q of d.questSet){
      if(questValue(q,d)>=q.target&&!d.claimedQuestIds.includes(q.id)){
        d.claimedQuestIds.push(q.id);
        state.currency+=q.reward;
        state.retention.lifetimeQuestsCompleted++;
        completedNow.push(q);
      }
    }
    if(completedNow.length===1){
      const q=completedNow[0];
      celebrate({type:'quest_complete',id:day()+':'+q.id,amount:q.reward,title:'Görev tamamlandı',detail:q.label+` · +${q.reward} Pırıltı`});
    }else if(completedNow.length>1){
      const amount=completedNow.reduce((a,q)=>a+q.reward,0);
      celebrate({type:'quest_bundle',id:day()+':'+completedNow.map(q=>q.id).sort().join('-'),amount,title:completedNow.length+' görev tamamlandı',detail:completedNow.map(q=>q.label).join(' · ')+` · +${amount} Pırıltı`});
    }
    if(d.questSet.every(q=>d.claimedQuestIds.includes(q.id))&&!d.allQuestsClaimed){
      d.allQuestsClaimed=true;
      state.currency+=5;
      xpBonus+=award(20);
      celebrate({type:'daily_all',id:day(),amount:5,title:'Günün görevleri tamamlandı',detail:'3 / 3 görev · +20 XP · +5 Pırıltı'});
    }
    return xpBonus;
  }
  function evaluateWeeklyRetention(){
    const w=weeklyStatus();
    if(w.days>=w.goal&&!w.claimed){
      state.retention.weeklyClaims.push(w.key);
      state.retention.lifetimeWeeklyGoals++;
      state.currency+=20;
      const xp=award(60);
      celebrate({type:'weekly_complete',id:w.key,amount:20,title:'Haftalık ritim tamamlandı',detail:'5 aktif gün · +60 XP · +20 Pırıltı'});
      return xp;
    }
    return 0;
  }

  // League rollover now rewards a real weekly promotion while staying a local simulation.
  rollWeek=function(){
    const w=week();if(w===state.league.week)return;
    const oldWeek=state.league.week,oldTier=state.league.tier;
    const rank=ranks().findIndex(x=>!x.npc)+1;
    state.league.history.push({week:oldWeek,xp:state.league.xp,rank,tier:oldTier});
    state.league.history=state.league.history.slice(-20);
    if(state.league.xp>0)state.league.tier=Math.max(0,Math.min(5,oldTier+(rank<=5?1:rank>=17?-1:0)));
    state.league.week=w;state.league.xp=0;
    if(state.league.tier>oldTier){
      state.currency+=20;
      celebrate({type:'league_promotion',id:w,amount:20,title:TIERS[state.league.tier]+' ligine yükseldin',detail:'Haftalık öğrenme yolculuğun · +20 Pırıltı · Yerel simülasyon'});
    }
  };

  const V540_BASE_BADGES=badges;
  badges=function(){
    const base=V540_BASE_BADGES();
    const extra=[
      {id:'perfect10',name:'Keskin Odak',desc:'10 kusursuz ders tamamla',ok:state.history.filter(x=>x.perfect).length>=10},
      {id:'reviews10',name:'Hatırlama Ritmi',desc:'10 tekrar dersi tamamla',ok:state.history.filter(x=>x.review).length>=10},
      {id:'lessons50',name:'Uzun Yol',desc:'50 ders tamamla',ok:state.history.length+state.legacyCompletedCount>=50},
      {id:'xp5000',name:'Bilgi Birikimi',desc:'Öğrenerek 5000 XP kazan',ok:state.xp>=5000}
    ];
    const seen=new Set();return[...base,...extra].filter(b=>!seen.has(b.id)&&seen.add(b.id));
  };

  // Replace only reward accounting. Lesson scoring/progression stays in showResult/showSectionFinalResult.
  commit=function(base){
    if(session.committed)return 0;
    session.committed=true;
    const s=session,d=daily(),key=day()+':'+s.stage.id,n=state.stageAttempts[key]||0,beforeLevel=level().n;
    state.stageAttempts[key]=n+1;

    let earned=award(base*(n===0?1:n===1?.5:n===2?.25:0));
    d.lessons++;
    if(s.review)d.reviews++;
    if(s.correct===s.questions.length)d.perfect++;
    d.bestCombo=Math.max(d.bestCombo||0,s.bestCombo||0);

    study();

    if(d.lessons>=state.dailyGoal&&!d.goalClaimed){
      d.goalClaimed=true;
      earned+=award(25);
      state.currency+=10;
      celebrate({type:'goal_complete',id:day(),amount:10,title:'Bugünkü hedef tamamlandı',detail:state.dailyGoal+'/'+state.dailyGoal+' ders · +25 XP · +10 Pırıltı'});
    }

    earned+=evaluateWeeklyRetention();
    earned+=evaluateDailyRetention(d);

    const mastery=s.stage.unit?masteryFor(s.stage.unit):null;
    state.history.push({
      date:day(),at:Date.now(),stage:s.stage.id,unit:s.stage.unit||null,
      correct:s.correct,total:s.questions.length,xp:earned,
      seconds:Math.max(1,Math.round((Date.now()-(s.startedAt||Date.now()))/1000)),
      review:!!s.review,perfect:s.correct===s.questions.length,mastery
    });

    const newBadges=badges().filter(b=>b.ok&&!state.achievements.includes(b.id));
    for(const b of newBadges){
      state.achievements.push(b.id);
      state.currency+=10;
      celebrate({type:'achievement',id:b.id,name:b.name,amount:10,title:'Yeni rozet · '+b.name,detail:b.desc+' · +10 Pırıltı'});
    }

    const afterLevel=level().n;
    if(afterLevel>beforeLevel){
      const amount=(afterLevel-beforeLevel)*5;
      state.currency+=amount;
      celebrate({type:'level_up',id:'L'+afterLevel,from:beforeLevel,to:afterLevel,amount,title:'Seviye '+beforeLevel+' → '+afterLevel,detail:`Bir adım daha ilerledin. · +${amount} Pırıltı`});
    }

    const milestone=Number(state.streak);
    if(STREAK_REWARDS[milestone]&&!state.retention.streakRewards.includes(milestone)){
      const amount=STREAK_REWARDS[milestone];
      state.retention.streakRewards.push(milestone);
      state.currency+=amount;
      celebrate({type:'streak',id:'S'+milestone,amount,title:milestone+' günlük seri',detail:`Öğrenme ritmin güçleniyor. · +${amount} Pırıltı`});
    }

    saveState();
    return earned;
  };

  // New celebration types slot into the existing controlled queue.
  Object.assign(CELEBRATION_PRIORITY,{
    league_promotion:3,
    streak:4,
    goal_complete:5,
    quest_complete:6,
    quest_bundle:6,
    daily_all:7,
    weekly_complete:8
  });

  quests=function(){
    const d=daily(),st=dailyQuestStatus(d);
    const rows=st.rows.map(q=>`<div class="v5-quest ${q.claimed?'v54-complete':''}"><div class="v5-row"><b>${q.claimed?'✓ ':''}${esc(q.label)}</b><span>${Math.min(q.value,q.target)}/${q.target}</span></div>${bar(q.value/q.target*100)}<small>+${q.reward} Pırıltı ${q.claimed?'· Kazanıldı':''}</small></div>`).join('');
    const bonus=`<div class="v54-quest-bonus ${d.allQuestsClaimed?'done':''}"><b>${d.allQuestsClaimed?'✓ Günün görev bonusu':'3 görevi de tamamla'}</b><br>${d.allQuestsClaimed?'Kazanıldı':'Ek ödül: +20 XP · +5 Pırıltı'}</div>`;
    return rows+bonus;
  };

  returnCard=function(){
    const d=daily(),qs=dailyQuestStatus(d),w=weeklyStatus();
    const next=STAGES.find(s=>stageState(s.unit,unitStages(s.unit).indexOf(s)).current),due=reviewPool('due').length;
    let title='Bilgine bugün bir şey kat.';
    if(d.lessons===0&&state.streak>0)title='Serini bugün de sürdür.';
    if(d.lessons>=state.dailyGoal&&due>0)title='Hedef tamam. Şimdi hatırla.';
    if(d.goalClaimed&&qs.complete)title='Bugünün yolculuğu tamam.';
    const useReview=d.lessons>=state.dailyGoal&&due>0;
    const action=useReview?"startSmartReview('due')":next?`scrollToCurrent('${next.unit}');preview('${next.id}')`:finalUnlocked()&&!state.sectionFinal.completed?'startSectionFinal()':final2Unlocked()?'startSection2Final()':"startSmartReview('quick')";
    const label=useReview?'KISA TEKRAR':'DEVAM ET';
    const detail=next?'Ünite '+Number(next.unit.slice(1))+' · Aşama '+Number(next.id.slice(-2))+' — '+esc(next.title):'Bilgini bir araya getirme zamanı.';
    $('v5Return').innerHTML=`<section class="lp-return"><div class="v5-row"><span class="v5-kicker">BUGÜNKÜ HEDEF</span><b>${Math.min(d.lessons,state.dailyGoal)} / ${state.dailyGoal}</b></div><h1>${title}</h1><p>${detail}</p>${primary(label,action)}<small>Görevler ${qs.done}/3 · Haftalık ritim ${Math.min(w.days,w.goal)}/${w.goal} gün${due?' · '+due+' tekrar':''}</small></section>`;
  };

  xpPanel=function(){
    const l=level();
    sheet('Seviye '+l.n,`<span class="v5-big">${state.xp} XP</span><p>Sonraki seviyeye ${l.left} XP</p>${bar(l.progress)}<div class="v54-level-reward">Bir sonraki seviyede <b>+5 Pırıltı</b> kazanırsın.</div><p>XP yalnızca öğrenme, quiz ve tekrar etkinliklerini ölçer. İbadetlere puan verilmez.</p><p>Aynı ders aynı gün tekrarlandığında baz XP: %100 → %50 → %25 → %0.</p>`);
  };

  streakPanel=function(){
    const m=state.streakMeta,w=weeklyStatus(),next=nextStreakMilestone(m.currentStreak);
    const nextText=next?`${next} güne ${next-m.currentStreak} gün kaldı · +${STREAK_REWARDS[next]} Pırıltı`:'365 günlük kilometre taşını tamamladın.';
    sheet('Her gün bir adım',
      metrics([[m.currentStreak,'mevcut seri'],[m.longestStreak,'en uzun seri'],[m.streakFreeze,'seri koruması']])+
      '<div class="v5-calendar">'+Array.from({length:7},(_,i)=>{const d=new Date();d.setDate(d.getDate()-6+i);const key=day(d);return `<div class="${m.weeklyActivity[key]?'active':m.freezeDates.includes(key)?'frozen':''}"><small>${d.toLocaleDateString('tr',{weekday:'short'})}</small><span>${m.weeklyActivity[key]?'✓':m.freezeDates.includes(key)?'❄':'·'}</span></div>`}).join('')+'</div>'+
      `<div class="v54-streak-next"><b>Sıradaki seri kilometre taşı</b><small>${nextText}</small>${next?bar(m.currentStreak/next*100):''}</div>`+
      `<div class="v54-week-card ${w.claimed?'claimed':''}"><div class="v5-row"><div><strong>Haftalık ritim</strong><small>5 farklı günde öğren</small></div><b>${Math.min(w.days,5)}/5</b></div><div class="v54-week-dots">${Array.from({length:5},(_,i)=>`<i class="${i<w.days?'on':''}"></i>`).join('')}</div><small>${w.claimed?'✓ Bu haftanın ödülü kazanıldı':'+60 XP · +20 Pırıltı'}</small></div>`+
      '<p>Bir günde tamamladığın ilk ders seriyi artırır. Aynı gün daha fazla ders seriyi tekrar artırmaz.</p><p>Seri koruması tek bir kaçırılan günü korur. Korunan gün aktif öğrenme günü sayılmaz.</p>'+
      primary('Seri koruması mağazası →','storePanel()')
    );
  };

  const V540_BASE_PROFILE=profileView;
  profileView=function(){
    V540_BASE_PROFILE();
    const body=$('profileScreenBody'),w=weeklyStatus();
    const dailyHeader=[...body.querySelectorAll('h2')].find(x=>x.textContent.includes('Günlük görevler'));
    if(dailyHeader){
      dailyHeader.insertAdjacentHTML('beforebegin',`<h2 class="v5-section-label">Haftalık ritim</h2><div class="v54-week-card ${w.claimed?'claimed':''}"><div class="v5-row"><div><strong>5 farklı günde öğren</strong><small>Oturum sayısı değil, düzenli geri dönüş ödüllendirilir.</small></div><b>${Math.min(w.days,5)}/5</b></div><div class="v54-week-dots">${Array.from({length:5},(_,i)=>`<i class="${i<w.days?'on':''}"></i>`).join('')}</div><small>${w.claimed?'✓ Bu haftanın +60 XP · +20 Pırıltı ödülü kazanıldı':'Ödül: +60 XP · +20 Pırıltı'}</small></div>`);
    }
    const footer=body.querySelector('.v5-footer-note');if(footer)footer.innerHTML='DEEN 5.4.0 · Yerel, çevrimdışı deneyim<br>XP bir dinî yeterlilik veya ibadet ölçüsü değildir.';
  };

  const V540_BASE_LEAGUE=leagueView;
  leagueView=function(){
    V540_BASE_LEAGUE();
    const rs=ranks(),rank=rs.findIndex(x=>!x.npc)+1,hero=$('leagueScreenBody')?.querySelector('.v5-leaguehero');
    if(!hero)return;
    let msg='';
    if(rank<=5){
      const sixth=rs[5]?.xp??0,margin=Math.max(0,state.league.xp-sixth);
      msg=state.league.tier===TIERS.length-1?`Elmas ligindesin · İlk 5'te kal${margin?' · '+margin+' XP avantaj':''}.`:`Yükselme bölgesindesin${margin?' · '+margin+' XP avantaj':''}.`;
    }else{
      const fifth=rs[4]?.xp??0,need=Math.max(1,fifth-state.league.xp+1);
      msg=`İlk 5 için yaklaşık ${need} XP daha gerekiyor.`;
    }
    hero.insertAdjacentHTML('beforeend',`<div class="v54-league-target">${msg}<br>Hafta yükselmesi: <b>+20 Pırıltı</b> · Yerel simülasyon</div>`);
  };

  function v540DecorateLessonResult(){
    const el=$('v5ResultExtra');if(!el||el.querySelector('.v54-result-loop'))return;
    const q=dailyQuestStatus(),w=weeklyStatus();
    el.insertAdjacentHTML('beforeend',`<div class="v54-result-loop">Günlük görevler <b>${q.done}/3</b> · Haftalık ritim <b>${Math.min(w.days,5)}/5 gün</b></div>`);
  }
  document.addEventListener('deen:lesson-result',v540DecorateLessonResult);

  window.DEEN_RETENTION={
    daily:()=>dailyQuestStatus(),
    weekly:()=>weeklyStatus(),
    evaluateDaily:()=>evaluateDailyRetention(daily()),
    evaluateWeekly:()=>evaluateWeeklyRetention(),
    nextStreak:()=>nextStreakMilestone(),
    questSet:(date=day())=>daily(date).questSet.map(x=>({...x}))
  };

  // Normalize current state/day now; imported/reset states use wrapped migrate/daily later.
  daily();
  saveState();
})();

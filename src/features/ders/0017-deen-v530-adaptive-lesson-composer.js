
/* DEEN v5.3.0
   Adaptive Lesson Composer.
   Visual theme, question data, sound/game-feel and final selectors are preserved. */
(() => {
  const V530 = {
    version: '5.3.0',
    maxRecentPerStage: 10,
    profileFor(stageId){
      const st=STAGES.find(s=>s.id===stageId);
      const unit=stageId.slice(0,3);
      const score=Number(state.stageScores?.[stageId]);
      const mastery=Number(masteryFor(unit)||0);
      const challenge=stageId.endsWith('S07');
      const support=(Number.isFinite(score)&&score<72)||mastery<42;
      const stretch=(Number.isFinite(score)&&score>=92&&mastery>=78)||challenge;
      return {challenge,support,stretch,score:Number.isFinite(score)?score:null,mastery,stage:st};
    },
    slotProfiles(target, profile){
      if(target===10){
        return [
          {cog:['recognition'],diff:['easy','medium'],role:'warmup'},
          {cog:['recall','recognition'],diff:['easy','medium'],role:'recall'},
          {types:['matching','fill_blank','missing_item','true_false','speed_review','build_sequence'],role:'interaction'},
          {cog:['application'],types:['scenario','error_spotting','multiple_choice'],role:'apply'},
          {cog:['recall','application'],types:['progressive_recall','fill_blank','build_sequence','matching','missing_item'],role:'retrieve'},
          {cog:['application','recall'],diff:['medium','hard'],role:'mixed'},
          {priority:true,role:'weakness'},
          {diff:['medium','hard'],cog:['recall','application'],role:'stretch'},
          {diff:['hard','medium'],cog:['application','recall'],role:'challenge'},
          {diff:['hard','medium'],cog:['application','recall'],priority:true,role:'finish'}
        ];
      }
      return [
        {cog:['recognition'],diff:profile.support?['easy']:['easy','medium'],role:'warmup'},
        {cog:['recognition','recall'],diff:['easy','medium'],role:'recognize'},
        {types:['matching','fill_blank','missing_item','true_false','speed_review','build_sequence'],role:'interaction'},
        {cog:['recall','application'],types:['progressive_recall','fill_blank','matching','build_sequence','scenario','multiple_choice'],role:'retrieve'},
        {cog:['application','recall'],types:['scenario','error_spotting','multiple_choice','missing_item'],role:'apply'},
        {priority:true,cog:['recall','application','recognition'],role:'adaptive'},
        {cog:['application','recall'],diff:profile.stretch?['hard','medium']:['medium','hard','easy'],role:'finish'}
      ];
    },
    recent(stageId){
      const h=state.lessonHistory?.[stageId];
      return Array.isArray(h)?h:[];
    },
    ensureState(){
      if(!state.lessonHistory||typeof state.lessonHistory!=='object'||Array.isArray(state.lessonHistory)) state.lessonHistory={};
    },
    remember(stageId, ids){
      this.ensureState();
      const prev=this.recent(stageId);
      const next=[...ids,...prev.filter(id=>!ids.includes(id))].slice(0,this.maxRecentPerStage);
      state.lessonHistory[stageId]=next;
    },
    priorityBoost(q){
      const r=state.reviewSchedule?.[q.id];
      let b=1;
      if(state.mistakes?.includes(q.id)) b*=3.4;
      if(r?.nextReview<=Date.now()) b*=2.1;
      const ss=Number(state.stageScores?.[q.stage_id]);
      if(Number.isFinite(ss)&&ss<75) b*=1.25;
      return b;
    },
    fit(q,slot,ctx){
      let f=1;
      const profile=ctx.profile;
      if(slot.cog?.length){
        const idx=slot.cog.indexOf(q.cognitive_level);
        f*=idx<0?.52:(1.85-idx*.25);
      }
      if(slot.diff?.length){
        const idx=slot.diff.indexOf(q.difficulty);
        f*=idx<0?.60:(1.65-idx*.18);
      }
      if(slot.types?.length){
        const idx=slot.types.indexOf(q.activity_type);
        f*=idx<0?.58:(1.7-idx*.08);
      }
      if(slot.priority) f*=this.priorityBoost(q);

      // Adapt difficulty without making struggling users feel punished.
      if(profile.support){
        if(q.difficulty==='easy')f*=1.35;
        if(q.difficulty==='hard')f*=.55;
      }else if(profile.stretch){
        if(q.difficulty==='hard')f*=1.35;
        else if(q.difficulty==='medium')f*=1.15;
      }

      const tc=ctx.typeCounts[q.activity_type]||0;
      const cc=ctx.conceptCounts[q.concept_id]||0;
      const vg=q.variant_group_id||'';
      const vc=vg?(ctx.variantCounts[vg]||0):0;

      // Avoid monotonous lessons.
      f/=1+tc*.48;
      f/=1+Math.max(0,cc-1)*.70;
      if(vc)f*=.20;

      const last=ctx.out[ctx.out.length-1];
      const prev=ctx.out[ctx.out.length-2];
      if(last?.activity_type===q.activity_type)f*=.40;
      if(last?.activity_type===q.activity_type&&prev?.activity_type===q.activity_type)f*=.08;
      if(last?.concept_id===q.concept_id)f*=.58;

      // Replays should feel fresh, but weak/mistake questions can still return.
      if(ctx.recent.has(q.id)){
        f*=state.mistakes?.includes(q.id)?.72:.18;
      }

      return Math.max(.005, f);
    },
    pick(pool,slot,ctx){
      let candidates=pool.filter(q=>!ctx.used.has(q.id));
      if(!candidates.length)return null;

      // Hard constraints are applied only when the pool can satisfy them.
      if(slot.forceHard){
        const hard=candidates.filter(q=>q.difficulty==='hard');
        if(hard.length)candidates=hard;
      }
      if(slot.newType){
        const freshType=candidates.filter(q=>!(ctx.typeCounts[q.activity_type]||0));
        if(freshType.length)candidates=freshType;
      }

      // Never allow three identical interaction types consecutively when an alternative exists.
      const last=ctx.out[ctx.out.length-1],prev=ctx.out[ctx.out.length-2];
      if(last&&prev&&last.activity_type===prev.activity_type){
        const alternate=candidates.filter(q=>q.activity_type!==last.activity_type);
        if(alternate.length)candidates=alternate;
      }

      // Normal lesson replays strongly prefer unseen questions.
      // Smart Review is allowed to intentionally repeat due/mistake items.
      if(!ctx.reviewMode&&ctx.recent?.size){
        const unseen=candidates.filter(q=>!ctx.recent.has(q.id));
        if(unseen.length)candidates=unseen;
      }

      return weightedChoice(candidates,q=>Math.max(.01,weight(q))*this.fit(q,slot,ctx));
    },
    compose(stageId){
      const target=stageId.endsWith('S07')?10:7;
      const pool=poolFor(stageId).filter(q=>!audioBlocked(q)&&!deenRetired(q));
      if(pool.length<target)return [];
      const profile=this.profileFor(stageId);
      const slots=this.slotProfiles(target,profile);
      const ctx={
        out:[],used:new Set(),recent:new Set(this.recent(stageId)),
        typeCounts:{},conceptCounts:{},variantCounts:{},profile,reviewMode:false
      };
      const desiredDiversity=Math.min(target===10?5:3,new Set(pool.map(q=>q.activity_type)).size);
      const hardAvailable=profile.challenge&&pool.some(q=>q.difficulty==='hard');
      for(let si=0;si<slots.length;si++){
        const slot={...slots[si]};
        const distinct=Object.keys(ctx.typeCounts).length;
        const remaining=slots.length-si;
        const diversityNeeded=desiredDiversity-distinct;
        if(diversityNeeded>=remaining)slot.newType=true;
        if(hardAvailable&&si===slots.length-1&&!ctx.out.some(q=>q.difficulty==='hard'))slot.forceHard=true;

        let q=this.pick(pool,slot,ctx);
        if(!q)q=this.pick(pool,{newType:slot.newType,forceHard:slot.forceHard},ctx);
        if(!q)break;
        ctx.out.push(q);ctx.used.add(q.id);
        ctx.typeCounts[q.activity_type]=(ctx.typeCounts[q.activity_type]||0)+1;
        ctx.conceptCounts[q.concept_id]=(ctx.conceptCounts[q.concept_id]||0)+1;
        if(q.variant_group_id)ctx.variantCounts[q.variant_group_id]=(ctx.variantCounts[q.variant_group_id]||0)+1;
      }
      while(ctx.out.length<target){
        const q=this.pick(pool,{priority:true},ctx);
        if(!q)break;
        ctx.out.push(q);ctx.used.add(q.id);
        ctx.typeCounts[q.activity_type]=(ctx.typeCounts[q.activity_type]||0)+1;
        ctx.conceptCounts[q.concept_id]=(ctx.conceptCounts[q.concept_id]||0)+1;
        if(q.variant_group_id)ctx.variantCounts[q.variant_group_id]=(ctx.variantCounts[q.variant_group_id]||0)+1;
      }
      return this.repairSequence(ctx.out,pool,target,profile);
    },
    repairSequence(out,pool,target,profile){
      const arr=[...out];
      const ids=new Set(arr.map(q=>q.id));
      const typeCounts=()=>arr.reduce((m,q)=>(m[q.activity_type]=(m[q.activity_type]||0)+1,m),{});
      const desired=Math.min(target===10?5:3,new Set(pool.map(q=>q.activity_type)).size);

      // Guarantee minimum activity diversity when the stage pool supports it.
      let guard=0;
      while(new Set(arr.map(q=>q.activity_type)).size<desired&&guard++<12){
        const present=new Set(arr.map(q=>q.activity_type));
        const candidates=pool.filter(q=>!ids.has(q.id)&&!present.has(q.activity_type));
        if(!candidates.length)break;
        const q=weightedChoice(candidates,x=>Math.max(.01,weight(x)));
        const tc=typeCounts();
        let idx=-1;
        for(let i=arr.length-1;i>=1;i--)if(tc[arr[i].activity_type]>1){idx=i;break}
        if(idx<0)break;
        ids.delete(arr[idx].id);arr[idx]=q;ids.add(q.id);
      }

      // Challenge lessons must contain a hard item when the source pool has one.
      if(profile.challenge&&pool.some(q=>q.difficulty==='hard')&&!arr.some(q=>q.difficulty==='hard')){
        const candidates=pool.filter(q=>q.difficulty==='hard'&&!ids.has(q.id));
        if(candidates.length){
          const q=weightedChoice(candidates,x=>Math.max(.01,weight(x)));
          const tc=typeCounts();
          let idx=-1;
          for(let i=arr.length-1;i>=1;i--)if(arr[i].difficulty!=='hard'&&tc[arr[i].activity_type]>1){idx=i;break}
          if(idx<0)idx=arr.length-1;
          ids.delete(arr[idx].id);arr[idx]=q;ids.add(q.id);
        }
      }

      // Reorder the selected set so no interaction type appears 3 times consecutively.
      // This preserves the chosen questions (and therefore weakness/difficulty priorities)
      // while distributing dominant activity types more naturally.
      const grouped={};
      arr.forEach(q=>(grouped[q.activity_type]??=[]).push(q));
      const reordered=[];
      while(reordered.length<arr.length){
        const last=reordered[reordered.length-1]?.activity_type;
        const prev=reordered[reordered.length-2]?.activity_type;
        const blocked=(last&&prev&&last===prev)?last:null;
        let types=Object.keys(grouped).filter(t=>grouped[t].length&&t!==blocked);
        if(!types.length)types=Object.keys(grouped).filter(t=>grouped[t].length);
        types.sort((a,b)=>grouped[b].length-grouped[a].length);
        const chosen=types[0];
        reordered.push(grouped[chosen].shift());
      }
      return reordered;
    },
    reviewCompose(pool,target){
      const clean=[...pool].filter(q=>!audioBlocked(q)&&!deenRetired(q));
      if(clean.length<=target)return clean;
      const ctx={
        out:[],used:new Set(),recent:new Set(state.lastReviewIds||[]),
        typeCounts:{},conceptCounts:{},variantCounts:{},
        profile:{support:false,stretch:false,challenge:false},reviewMode:true
      };
      const slots=[
        {priority:true,role:'due'},
        {priority:true,cog:['recall','application'],role:'mistake'},
        {types:['matching','fill_blank','missing_item','progressive_recall','build_sequence'],role:'retrieve'},
        {cog:['application'],types:['scenario','error_spotting','multiple_choice'],role:'apply'},
        {priority:true,role:'weak'},
        {cog:['recall','application'],role:'mixed'},
        {diff:['medium','hard','easy'],priority:true,role:'finish'}
      ].slice(0,target);
      for(const slot of slots){
        const q=this.pick(clean,slot,ctx);
        if(!q)continue;
        ctx.out.push(q);ctx.used.add(q.id);
        ctx.typeCounts[q.activity_type]=(ctx.typeCounts[q.activity_type]||0)+1;
        ctx.conceptCounts[q.concept_id]=(ctx.conceptCounts[q.concept_id]||0)+1;
        if(q.variant_group_id)ctx.variantCounts[q.variant_group_id]=(ctx.variantCounts[q.variant_group_id]||0)+1;
      }
      while(ctx.out.length<target){
        const q=this.pick(clean,{priority:true},ctx);
        if(!q)break;
        ctx.out.push(q);ctx.used.add(q.id);
        ctx.typeCounts[q.activity_type]=(ctx.typeCounts[q.activity_type]||0)+1;
        ctx.conceptCounts[q.concept_id]=(ctx.conceptCounts[q.concept_id]||0)+1;
      }
      return this.repairSequence(ctx.out,clean,target,{challenge:false,support:false,stretch:false});
    }
  };

  window.DEEN_LESSON_COMPOSER=V530;

  // Replace only the lesson composition strategy. Finals remain untouched.
  chooseQuestions=function(stageId){
    return V530.compose(stageId);
  };

  // Remember a real lesson only after the authoritative start boundary succeeds.
  function v530RememberStartedLesson(event){
    const id=event?.detail?.stageId;
    const active=event?.detail?.session;
    if(active&&active.stage?.id===id&&Array.isArray(active.questions)&&active.questions.length){
      V530.remember(id,active.questions.map(q=>q.id));
      active.lessonComposer={
        version:V530.version,
        profile:V530.profileFor(id),
        roles:V530.slotProfiles(active.questions.length,V530.profileFor(id)).map(x=>x.role)
      };
      try{saveState()}catch(e){}
    }
  }
  document.addEventListener('deen:lesson-started',v530RememberStartedLesson);

  // Upgrade Smart Review sequencing while keeping the existing UI/energy/state logic.
  startSmartReview=function(mode='smart',unit=null){
    if(typeof mode!=='string')mode='smart';
    let p=reviewPool(mode,unit);
    if(!p.length){
      sheet('Tekrar listen hazır değil','<p>Bu listede henüz soru yok. Yeni bir ders tamamladığında tekrar planın oluşur.</p>'+primary('Öğrenmeye dön',"closeSheet();navigate('learnScreen')"));
      return;
    }
    refillEnergy();
    const cost=mode==='quick'?0:3;
    if(!state.premium&&state.energy<cost){showEnergy();return}
    if(!state.premium)state.energy-=cost;
    const target=mode==='quick'?5:7;
    const qs=V530.reviewCompose(p,target);
    if(!qs.length)return;
    state.lastReviewIds=qs.map(q=>q.id);
    session={
      stage:{id:'SMART',title:mode==='quick'?'Hızlı Tekrar':'Akıllı Tekrar',xp:45,energy:cost},
      questions:qs,index:0,correct:0,combo:0,bestCombo:0,review:true,
      startedAt:Date.now(),v5responses:[],
      lessonComposer:{version:V530.version,mode:'review'}
    };
    openQuiz();
    saveState();
    updateUI();
  };

  window.DEEN_V530_TEST={
    compose:id=>V530.compose(id).map(q=>({id:q.id,type:q.activity_type,cog:q.cognitive_level,diff:q.difficulty,concept:q.concept_id,variant:q.variant_group_id})),
    recent:id=>V530.recent(id),
    profile:id=>V530.profileFor(id)
  };
})();


(()=>{
 if(window.__deenV9950CompanionStreak)return;
 window.__deenV9950CompanionStreak=true;

 const VERSION='9.9.60-COMPANION-STREAK-ASSET-REPAIR';
 const IDS=['lion','wolf','owl','turtle','eagle','cat'];
 const LABELS={lion:'Aslan',wolf:'Kurt',owl:'Baykuş',turtle:'Kaplumbağa',eagle:'Kartal',cat:'Kedi'};
 const POSES={
   lion:[[0,0],[0,1]],
   wolf:[[1,0],[1,1]],
   owl:[[2,0],[2,1]],
   turtle:[[3,0],[3,1]],
   eagle:[[4,0],[4,1]],
   cat:[[5,0],[5,1]]
 };
 const COPY={
   3:'Harika gidiyorsun!',
   5:'Mükemmel seri!',
   10:'İnanılmaz odak!'
 };
 const DIRECT_ASSETS={
   lion:{3:'assets/companions/lion/lion_combo_3.webp?v=9292lioncatrepaired1',5:'assets/companions/lion/lion_combo_5.webp?v=9292lioncatrepaired1'},
   cat:{3:'assets/companions/cat/cat_combo_3.webp?v=9292lioncatrepaired1',5:'assets/companions/cat/cat_combo_5.webp?v=9292lioncatrepaired1'}
 };

 function assetFor(id,combo){
   const set=DIRECT_ASSETS[id];
   if(!set)return null;
   const pose=Number(combo)>=5?5:3;
   return{key:id+pose,url:set[pose],pose};
 }

 let lastKey='';
 let lastCombo=-1;
 let busy=false;

 function selected(){
   let id='';
   try{id=String(window.DEEN_COMPANION_ASSETS?.selected?.()||'').toLowerCase()}catch(_){}
   if(!IDS.includes(id)){
     try{id=String(state?.profile?.companion||'').toLowerCase()}catch(_){}
   }
   return IDS.includes(id)?id:'owl';
 }

 function keyFor(q){
   return String(q?.id||q?.question_id||q?.prompt||q?.question||q?.text||session?.index||'');
 }

 function shouldCelebrate(n){
   return n===3||n===5||n===10||(n>10&&n%5===0);
 }

 function bgPos(row,col){
   return (col*100)+'% '+((row/5)*100)+'%';
 }

 function close(ov){
   if(!ov||!ov.isConnected)return;
   ov.classList.add('closing');
   setTimeout(()=>{ov.remove();busy=false},220);
 }

 function celebrate(combo){
   if(busy)return false;
   busy=true;

   document.getElementById('deenStreakOverlay')?.remove();

   const id=selected();
   const pair=POSES[id]||POSES.owl;
   const pose=pair[combo>=5?1:0];

   const ov=document.createElement('div');
   ov.id='deenStreakOverlay';
   ov.setAttribute('aria-hidden','true');

   const card=document.createElement('div');
   card.className='deen9950-card';

   const mascot=document.createElement('div');
   mascot.className='deen9950-mascot';
   const direct=assetFor(id,combo);
   if(direct){
     mascot.dataset.directAsset=direct.key;
   }else{
     mascot.style.backgroundPosition=bgPos(pose[0],pose[1]);
   }

   const count=document.createElement('div');
   count.className='deen9950-count';
   count.textContent=combo+' SERİ';

   const copy=document.createElement('div');
   copy.className='deen9950-copy';
   copy.textContent=(COPY[combo]||'Seri devam ediyor!')+' '+LABELS[id]+' seninle.';

   card.append(mascot,count,copy);
   ov.appendChild(card);

   for(let i=0;i<12;i++){
     const p=document.createElement('i');
     p.className='deen9950-particle p'+i;
     ov.appendChild(p);
   }

   document.body.appendChild(ov);
   window.__DEEN_COMPANION_REACTION_LOCK=Date.now()+1400;

   try{window.DEEN_NO_HUMAN_GUIDE?.apply?.()}catch(_){}
   try{navigator.vibrate?.(combo>=10?[18,30,18,30,24]:[14,22,14])}catch(_){}

   setTimeout(()=>close(ov),combo>=10?1400:1150);
   return true;
 }

 function onGrade(correct,officialCombo,q){
   if(typeof correct!=='boolean')return false;

   const combo=correct?Math.max(0,Number(officialCombo)||0):0;
   const key=keyFor(q);

   // completeQuestion is authoritative. This only rejects accidental duplicate calls.
   if(key===lastKey && combo===lastCombo)return false;
   lastKey=key;
   lastCombo=combo;

   if(!correct)return true;

   if(shouldCelebrate(combo)){
     setTimeout(()=>celebrate(combo),180);
   }
   return true;
 }

 // Preload before the first milestone.
 try{
   const img=new Image();
   img.src='assets/combo/companions-sheet.png?v=9958assetcache1';
   Object.values(DIRECT_ASSETS).flatMap(x=>Object.values(x)).forEach(src=>{const p=new Image();p.src=src});
 }catch(_){}

 window.DEEN_COMPANION_STREAK={
   version:VERSION,
   onGrade,
   celebrate,
   selected,
   assetFor,
   get value(){try{return Number(session?.combo||0)||0}catch(_){return 0}},
   snapshot:()=>({
     combo:(()=>{try{return Number(session?.combo||0)||0}catch(_){return 0}})(),
     selected:selected(),
     busy,
     lastKey,
     lastCombo
   })
 };

 window.DEEN_COMBO=window.DEEN_COMPANION_STREAK;
 try{window.DEEN_NO_HUMAN_GUIDE?.apply?.()}catch(_){}
})();

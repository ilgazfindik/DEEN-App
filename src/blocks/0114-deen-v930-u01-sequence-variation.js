(function runtime(config){
  if(window.__deenV930SequenceVariation)return;window.__deenV930SequenceVariation=true;
  const VERSION=config.version,BUILD=config.build,ORDERS=config.orders,TARGETS=Object.keys(ORDERS);
  const clone=value=>JSON.parse(JSON.stringify(value));let plans=0,lastAudit=null;
  function format(q){return String(q?.activity_type||q?.question_type||q?.type||'unknown')}
  function plan(stage,questions){
   const order=ORDERS[stage];if(!order||!Array.isArray(questions)||questions.length!==12)return questions||[];
   const byOriginal=new Map();
   questions.forEach((question,index)=>{
    const item=clone(question),source=Number(item.sequence_source_order||item.pilot_order)||index+1;
    item.sequence_source_order=source;byOriginal.set(source,item);
   });
   const result=order.map((source,index)=>{
    const item=byOriginal.get(source);if(!item)return null;
    item.pilot_order=index+1;item.sequence_position=index+1;item.sequence_version=VERSION;return item;
   }).filter(Boolean);
   if(result.length!==12)return questions;
   plans++;return result;
  }
  const previousChoose=typeof chooseQuestions==='function'?chooseQuestions:window.chooseQuestions;
  const choose=function(id){const questions=previousChoose?.(id)||[];return TARGETS.includes(id)?plan(id,questions):questions};
  try{window.chooseQuestions=choose;chooseQuestions=choose}catch(_){window.chooseQuestions=choose}
  function audit(){
   const stages={},signatures=new Set();let pass=true;
   TARGETS.forEach(stage=>{
    const base=previousChoose?.(stage)||[],questions=plan(stage,base),types=questions.map(format),issues=[];
    const sourceOrder=questions.map(q=>q.sequence_source_order),expected=ORDERS[stage];
    if(questions.length!==12)issues.push('question_count');
    if(JSON.stringify(sourceOrder)!==JSON.stringify(expected))issues.push('order');
    for(let index=1;index<types.length;index++)if(types[index]===types[index-1])issues.push('repeat:'+index);
    if(!sourceOrder.slice(0,4).every(n=>n>=1&&n<=4))issues.push('learn_phase');
    if(!sourceOrder.slice(4,8).every(n=>n>=5&&n<=8))issues.push('apply_phase');
    if(!sourceOrder.slice(8,12).every(n=>n>=9&&n<=12))issues.push('recall_phase');
    const signature=types.join('>');signatures.add(signature);
    stages[stage]={sourceOrder,types,signature,issues,pass:issues.length===0};if(issues.length)pass=false;
   });
   if(signatures.size!==TARGETS.length)pass=false;
   lastAudit={version:VERSION,build:BUILD,uniqueSequences:signatures.size,stages,pass};return clone(lastAudit);
  }
  setTimeout(()=>{lastAudit=audit();document.documentElement.dataset.deenSequenceVariation=lastAudit.pass?'ready':'check'},80);
  window.DEEN_U01_SEQUENCE_VARIATION={version:VERSION,build:BUILD,targets:[...TARGETS],orders:clone(ORDERS),plan,audit,check:()=>({version:VERSION,build:BUILD,plans,...(lastAudit||audit())})};
 })({"version":"9.3.0-U01-SEQUENCE-VARIATION","build":"930sequence1","orders":{"U01-S01":[1,2,3,4,5,6,7,8,9,10,11,12],"U01-S02":[2,4,1,3,6,8,5,7,10,12,9,11],"U01-S03":[3,1,4,2,7,5,8,6,11,9,12,10],"U01-S04":[4,3,2,1,8,7,6,5,12,11,10,9],"U01-S05":[1,3,2,4,5,7,6,8,9,11,10,12],"U01-S06":[2,1,4,3,6,5,8,7,10,9,12,11],"U01-S07":[3,4,1,2,7,8,5,6,11,12,9,10]}});
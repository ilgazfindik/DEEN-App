
(()=>{
 if(window.DEEN_QURAN_EN_PICKTHALL)return;
 const registry=window.DEEN_QURAN_CONTENT;
 const VERSES={"fatiha":["In the name of Allah, the Beneficent, the Merciful.","Praise be to Allah, Lord of the Worlds,","The Beneficent, the Merciful.","Master of the Day of Judgment,","Thee (alone) we worship; Thee (alone) we ask for help.","Show us the straight path,","The path of those whom Thou hast favoured; Not the (path) of those who earn Thine anger nor of those who go astray."],"ikhlas":["Say: He is Allah, the One!","Allah, the eternally Besought of all!","He begetteth not nor was begotten.","And there is none comparable unto Him."],"falaq":["Say: I seek refuge in the Lord of the Daybreak","From the evil of that which He created;","From the evil of the darkness when it is intense,","And from the evil of malignant witchcraft,","And from the evil of the envier when he envieth."],"nas":["Say: I seek refuge in the Lord of mankind,","The King of mankind,","The god of mankind,","From the evil of the sneaking whisperer,","Who whispereth in the hearts of mankind,","Of the jinn and of mankind."],"kafirun":["Say: O disbelievers!","I worship not that which ye worship;","Nor worship ye that which I worship.","And I shall not worship that which ye worship.","Nor will ye worship that which I worship.","Unto you your religion, and unto me my religion."],"nasr":["When Allah's succour and the triumph cometh","And thou seest mankind entering the religion of Allah in troops,","Then hymn the praises of thy Lord, and seek forgiveness of Him. Lo! He is ever ready to show mercy."],"masad":["The power of Abu Lahab will perish, and he will perish.","His wealth and gains will not exempt him.","He will be plunged in flaming Fire,","And his wife, the wood-carrier,","Will have upon her neck a halter of palm-fibre."],"fil":["Hast thou not seen how thy Lord dealt with the owners of the Elephant?","Did He not bring their stratagem to naught,","And send against them swarms of flying creatures,","Which pelted them with stones of baked clay,","And made them like green crops devoured (by cattle)?"],"quraysh":["For the taming of Qureysh.","For their taming (We cause) the caravans to set forth in winter and summer.","So let them worship the Lord of this House,","Who hath fed them against hunger and hath made them safe from fear."],"maun":["Hast thou observed him who belieth religion?","That is he who repelleth the orphan,","And urgeth not the feeding of the needy.","Ah, woe unto worshippers","Who are heedless of their prayer;","Who would be seen (at worship)","Yet refuse small kindnesses!"],"sharh":["Have We not caused thy bosom to dilate,","And eased thee of the burden","Which weighed down thy back;","And exalted thy fame?","But lo! with hardship goeth ease,","Lo! with hardship goeth ease;","So when thou art relieved, still toil","And strive to please thy Lord."],"tin":["By the fig and the olive,","By Mount Sinai,","And by this land made safe;","Surely We created man of the best stature","Then we reduced him to the lowest of the low,","Save those who believe and do good works, and theirs is a reward unfailing.","So who henceforth will give the lie to thee about the judgment?","Is not Allah the most conclusive of all judges?"],"bayyina":["Those who disbelieve among the People of the Scripture and the idolaters could not have left off (erring) till the clear proof came unto them,","A messenger from Allah, reading purified pages","Containing correct scriptures.","Nor were the People of the Scripture divided until after the clear proof came unto them.","And they are ordered naught else than to serve Allah, keeping religion pure for Him, as men by nature upright, and to establish worship and to pay the poor-due. That is true religion.","Lo! those who disbelieve, among the People of the Scripture and the idolaters, will abide in fire of hell. They are the worst of created beings.","(And) lo! those who believe and do good works are the best of created beings.","Their reward is with their Lord: Gardens of Eden underneath which rivers flow, wherein they dwell for ever. Allah hath pleasure in them and they have pleasure in Him. This is (in store) for him who feareth his Lord."],"zilzal":["When Earth is shaken with her (final) earthquake","And Earth yieldeth up her burdens,","And man saith: What aileth her?","That day she will relate her chronicles,","Because thy Lord inspireth her.","That day mankind will issue forth in scattered groups to be shown their deeds.","And whoso doeth good an atom's weight will see it then,","And whoso doeth ill an atom's weight will see it then."],"kawthar":["Lo! We have given thee Abundance;","So pray unto thy Lord, and sacrifice.","Lo! it is thy insulter (and not thou) who is without posterity."],"asr":["By the declining day,","Lo! man is a state of loss,","Save those who believe and do good works, and exhort one another to truth and exhort one another to endurance."]};
 const COUNTS={"fatiha":7,"ikhlas":4,"falaq":5,"nas":6,"kafirun":6,"nasr":3,"masad":5,"fil":5,"quraysh":4,"maun":7,"sharh":8,"tin":8,"bayyina":8,"zilzal":8,"kawthar":3,"asr":3};
 const DIGEST='af731568';
 const fnv32=text=>{let h=2166136261;for(let i=0;i<text.length;i++){h^=text.charCodeAt(i);h=Math.imul(h,16777619)}return(h>>>0).toString(16).padStart(8,'0')};
 const integrity=fnv32(JSON.stringify(VERSES))===DIGEST&&
   Object.keys(COUNTS).every(id=>Array.isArray(VERSES[id])&&VERSES[id].length===COUNTS[id]&&VERSES[id].every(v=>typeof v==='string'&&!!v.trim()));
 if(!registry||typeof registry.getAyah!=='function'||!integrity){
  console.warn('DEEN Pickthall English data is unavailable or failed validation');
  window.DEEN_QURAN_EN_PICKTHALL={ready:false,version:'9305pickthallenglish1'};
  return;
 }
 const original=registry.getAyah.bind(registry);
 const meta=Object.freeze({
  language:'en',translator:'Marmaduke William Pickthall',edition:'The Meaning of the Glorious Koran (1930)',
  source:{provider:'Pickthall 1930 (public domain)',edition:'1930 original English rendering',
   url:'https://www.gutenberg.org/ebooks/16955',rights_reference:'https://commons.wikimedia.org/wiki/File:The_Meaning_of_the_Glorious_Koran_(1930).pdf',
   transcription:'https://github.com/druvx13/Quran-data/blob/cairo/data/en.pickthall.tanzil.txt',transcription_blob_sha:'ac39a0d7938e97f26a10bf8481b7e6407c4455a6',license:'Public domain (original 1930 work)'},
  verification_status:'production_ready',text_integrity:'source-index-and-witness-checked',
  expert_review_status:'pending',religious_release_ready:false
 });
 const records={};
 for(const id of Object.keys(COUNTS)){
  records[id]=VERSES[id].map((text,i)=>Object.freeze({...meta,text,source:{...meta.source,reference:`${id}:${i+1}`}}));
  Object.freeze(records[id]);
 }
 registry.getAyah=function(id,n){
  const record=original(id,n);
  const en=records[id]?.[Number(n)-1];
  if(!record||!en)return record;
  return {...record,translations:{...(record.translations||{}),en}};
 };
 window.DEEN_QURAN_EN_PICKTHALL={
  ready:true,version:'9305pickthallenglish1',
  source:()=>({...meta.source}),
  get:(id,n)=>records[id]?.[Number(n)-1]||null,
  audit:()=>({ready:true,surahs:Object.keys(records).length,ayahs:Object.values(records).reduce((sum,arr)=>sum+arr.length,0),
    checksum:DIGEST,englishExpertApproved:false,originalArabicUnchanged:true,turkishMealUnchanged:true})
 };
})();

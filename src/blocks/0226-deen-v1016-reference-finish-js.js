
(()=>{
 if(window.__deenV1016ReferenceFinish)return;window.__deenV1016ReferenceFinish=true;

 function mosqueSvg(){
   const ns='http://www.w3.org/2000/svg';
   const svg=document.createElementNS(ns,'svg');
   svg.setAttribute('class','v1016-mosque');
   svg.setAttribute('viewBox','0 0 300 240');
   svg.setAttribute('aria-hidden','true');
   svg.innerHTML=
    '<g fill="#0a2a34">'+
      '<rect x="112" y="126" width="116" height="82" rx="3"/>'+
      '<path d="M124 126 Q170 73 216 126 Z"/>'+
      '<rect x="92" y="91" width="16" height="117" rx="2"/>'+
      '<path d="M92 91 L100 68 L108 91 Z"/>'+
      '<rect x="235" y="65" width="15" height="143" rx="2"/>'+
      '<path d="M235 65 L242.5 42 L250 65 Z"/>'+
      '<rect x="68" y="125" width="12" height="83" rx="2"/>'+
      '<path d="M68 125 L74 108 L80 125 Z"/>'+
      '<rect x="258" y="118" width="11" height="90" rx="2"/>'+
      '<path d="M258 118 L263.5 101 L269 118 Z"/>'+
    '</g>'+
    '<g fill="#e8ad61" opacity=".82">'+
      '<rect x="143" y="151" width="8" height="16" rx="4"/>'+
      '<rect x="173" y="151" width="8" height="16" rx="4"/>'+
      '<rect x="157" y="179" width="10" height="29" rx="5"/>'+
      '<rect x="96" y="108" width="7" height="10" rx="3"/>'+
      '<rect x="239" y="88" width="7" height="10" rx="3"/>'+
    '</g>'+
    '<g fill="#0b3038" opacity=".92">'+
      '<path d="M0 208 Q38 182 83 207 T166 207 T250 204 T320 210 V240 H0Z"/>'+
    '</g>';
   return svg;
 }

 function apply(){
   const f=document.querySelector('#lesson .question-frame.v1013-match-ref');
   if(!f)return false;
   const scene=f.querySelector('.v1013-match-scenery');
   if(scene&&!scene.querySelector('.v1016-mosque'))scene.appendChild(mosqueSvg());
   /* Legacy fit residue is never allowed on the reference matching screen. */
   f.style.transform='';
   f.style.width='100%';
   f.style.maxWidth='none';
   document.getElementById('lesson')?.classList.remove('v9913-fitted');
   return true;
 }
 const schedule=()=>[0,80,180,320].forEach(ms=>setTimeout(()=>{try{apply()}catch(_){}},ms));
 document.addEventListener('deen:question-rendered',schedule);
 document.addEventListener('deen:question-graded',schedule);
 window.DEEN_MATCHING_REFERENCE_FINISH={version:'10.1.6',apply};
})();

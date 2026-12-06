
window.DEEN_ONBOARDING_INLINE_ATLAS={
 version:'10.7.3',
 bytes:73976,
 b64:98636,
 checksum:'0x723440df',
 verify:()=>({
   step:document.getElementById('v998Onboarding')?.dataset?.step||null,
   cards:document.querySelectorAll('#v998Onboarding[data-step="3"] .v998-animal').length,
   css:!!document.getElementById('deen-v1073-onboarding-inline-atlas-css'),
   lionImage:getComputedStyle(document.querySelector('#v998Onboarding[data-step="3"] .v998-animal[data-animal="lion"]')||document.documentElement,'::before').backgroundImage
 })
};

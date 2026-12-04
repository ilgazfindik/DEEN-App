
window.DEEN_ONBOARDING_ANIMAL_HQ={
 version:'10.6.9',
 atlas:'800x675-webp',
 cell:'400x225',
 ids:['lion','wolf','owl','turtle','eagle','cat'],
 check:()=>({
  cards:document.querySelectorAll('#v998Onboarding[data-step="3"] .v998-animal').length,
  selected:document.querySelector('#v998Onboarding[data-step="3"] .v998-animal.selected')?.dataset?.animal||null,
  ready:!!document.getElementById('deen-v1069-onboarding-animal-hq-css')
 })
};

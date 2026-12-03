/* A page clock moved to a chosen moment that keeps running (Playwright's fixed clock stops the app's loader, which waits
   on elapsed time). addInitScript(shiftClock, isoOrMs) before loading: Date and Date.now() start at that moment. */
module.exports=function shiftClock(at){
 const target=typeof at==='number'?at:new Date(at).getTime();
 const R=Date,off=target-R.now();
 class ShiftedDate extends R{constructor(...a){super(...(a.length?a:[R.now()+off]))}static now(){return R.now()+off}}
 ShiftedDate.UTC=R.UTC;ShiftedDate.parse=R.parse;
 window.Date=ShiftedDate;
};

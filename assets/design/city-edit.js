/* Arranging the Ilnura city (city-edit-1): move the buildings and put decorations wherever there is room. city.js draws the
   map and asks here in edit mode. State: marketMeta.city.pos = {building:[x,y]}, .deco = [[kind,x,y,turned]]. Roads, water,
   the külliye, closed quarters, the places of the story and plots that are still for sale stay free. */
(()=>{
 'use strict';
 if(window.DEEN_CITY_EDIT)return;
 const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 // [kind, price, width, depth, can be turned]
 const KINDS=[['flowers',10,1.500,1.500],['lamp',10,.6,.6],['d_cit',10,2,.4,1],['tree',15,1,1],['cypress',15,.8,.8],['d_bank',15,1.500,.7,1],['fanus',15,.7,.7],['blossom',20,1,1],['d_bayrak',20,.6,.6],['cinar',30,1.400,1.400],['d_kemer',30,1.800,.6,1],['d_fiskiye',50,1.500,1.500],['d_kameriye',60,2,2]],MAX=60;
 // Buildings that belong to the water stay where they are.
 const FIXED=['iskele','gemi','fener'];
 const T={
  tr:{edit:'Şehri düzenle',editS:'Yapıları taşı, süs ekle',tip:'Bir yapıya dokun ve taşı ya da aşağıdan bir süs seç.',move:'Parmağınla sürükle ya da yeni yerine dokun.',put:'Yerleştir',home:'Eski yeri',drop:'Kaldır',turn:'Çevir',cancel:'Vazgeç',done:'Bitti',full:'En fazla '+MAX+' süs koyabilirsin.',poor:'Pırıltın yetmiyor.',fixed:'Bu yapı denize bağlı, taşınamaz.',why:{ok:'Burası uygun.',road:'Burası yol.',water:'Burası su.',built:'Burada başka bir şey var.',closed:'Burası henüz kapalı.',edge:'Burası şehrin dışı.',story:'Burası hikâye için boş kalmalı.'},
   k:{flowers:'Çiçekler',lamp:'Sokak lambası',d_cit:'Çit',tree:'Ağaç',cypress:'Selvi',d_bank:'Bank',fanus:'Fener',blossom:'Bahar dalı',d_bayrak:'Flama',cinar:'Çınar',d_kemer:'Güllü kemer',d_fiskiye:'Fıskiye',d_kameriye:'Kameriye'}},
  en:{edit:'Arrange the city',editS:'Move buildings, add decorations',tip:'Tap a building to move it, or choose a decoration below.',move:'Drag it, or tap its new place.',put:'Place',home:'Old place',drop:'Remove',turn:'Turn',cancel:'Cancel',done:'Done',full:'You can place up to '+MAX+' decorations.',poor:'Not enough Sparkles.',fixed:'This building belongs to the water and cannot be moved.',why:{ok:'There is room here.',road:'This is a road.',water:'This is water.',built:'Something else stands here.',closed:'This place is still closed.',edge:'This is outside the city.',story:'This place must stay free for the story.'},
   k:{flowers:'Flowers',lamp:'Street lamp',d_cit:'Fence',tree:'Tree',cypress:'Cypress',d_bank:'Bench',fanus:'Lantern',blossom:'Blossom tree',d_bayrak:'Pennant',cinar:'Plane tree',d_kemer:'Rose arch',d_fiskiye:'Water jet',d_kameriye:'Pavilion'}},
  de:{edit:'Stadt gestalten',editS:'Gebäude versetzen, Schmuck aufstellen',tip:'Tippe auf ein Gebäude, um es zu versetzen, oder wähle unten Schmuck aus.',move:'Zieh es oder tippe auf den neuen Platz.',put:'Aufstellen',home:'Alter Platz',drop:'Entfernen',turn:'Drehen',cancel:'Abbrechen',done:'Fertig',full:'Du kannst höchstens '+MAX+' Schmuckstücke aufstellen.',poor:'Nicht genug Funkeln.',fixed:'Dieses Gebäude gehört ans Wasser und bleibt hier.',why:{ok:'Hier ist Platz.',road:'Hier ist ein Weg.',water:'Hier ist Wasser.',built:'Hier steht schon etwas.',closed:'Hier ist noch geschlossen.',edge:'Das ist außerhalb der Stadt.',story:'Dieser Platz bleibt für die Geschichte frei.'},
   k:{flowers:'Blumen',lamp:'Straßenlampe',d_cit:'Zaun',tree:'Baum',cypress:'Zypresse',d_bank:'Bank',fanus:'Laterne',blossom:'Blütenbaum',d_bayrak:'Wimpel',cinar:'Platane',d_kemer:'Rosenbogen',d_fiskiye:'Springbrunnen',d_kameriye:'Pavillon'}},
  fr:{edit:'Aménager la ville',editS:'Déplace les bâtiments, ajoute des décorations',tip:'Touche un bâtiment pour le déplacer, ou choisis une décoration en bas.',move:'Fais-le glisser ou touche sa nouvelle place.',put:'Placer',home:'Ancienne place',drop:'Enlever',turn:'Tourner',cancel:'Annuler',done:'Terminé',full:'Tu peux placer '+MAX+' décorations au maximum.',poor:'Pas assez d’Éclats.',fixed:'Ce bâtiment est lié à l’eau, il ne bouge pas.',why:{ok:'Il y a de la place ici.',road:'C’est une route.',water:'C’est de l’eau.',built:'Il y a déjà quelque chose ici.',closed:'Cet endroit est encore fermé.',edge:'C’est en dehors de la ville.',story:'Cette place doit rester libre pour l’histoire.'},
   k:{flowers:'Fleurs',lamp:'Lampadaire',d_cit:'Clôture',tree:'Arbre',cypress:'Cyprès',d_bank:'Banc',fanus:'Lanterne',blossom:'Arbre en fleurs',d_bayrak:'Fanion',cinar:'Platane',d_kemer:'Arche de roses',d_fiskiye:'Jet d’eau',d_kameriye:'Pavillon'}},
  ar:{edit:'رتّب المدينة',editS:'انقل المباني وأضف الزينة',tip:'المس مبنى لتنقله، أو اختر زينة من الأسفل.',move:'اسحبه بإصبعك أو المس مكانه الجديد.',put:'ضعه',home:'مكانه القديم',drop:'أزِل',turn:'أدِر',cancel:'إلغاء',done:'تم',full:'يمكنك وضع '+MAX+' قطعة زينة على الأكثر.',poor:'البريق لا يكفي.',fixed:'هذا المبنى مرتبط بالماء ولا يُنقل.',why:{ok:'المكان مناسب.',road:'هنا طريق.',water:'هنا ماء.',built:'يوجد شيء آخر هنا.',closed:'هذا المكان ما زال مغلقًا.',edge:'هذا خارج المدينة.',story:'يجب أن يبقى هذا المكان خاليًا للحكاية.'},
   k:{flowers:'أزهار',lamp:'مصباح شارع',d_cit:'سياج',tree:'شجرة',cypress:'سرو',d_bank:'مقعد',fanus:'فانوس',blossom:'شجرة مزهرة',d_bayrak:'راية',cinar:'دلب',d_kemer:'قوس ورد',d_fiskiye:'نافورة',d_kameriye:'عريشة'}}};
 function attach(C,G,story){
  // G: PLOTS, foot(id), N, EDGE, open(q), QUARTERS, NODEQ, river, K, P, hit(mx,my)
  const L=()=>T[C.lang()],kind=k=>KINDS.find(x=>x[0]===k),M=()=>C.meta();let on=false,pick=null,msg='',drag=null;
  for(const p of G.PLOTS){p.x0=p.x;p.y0=p.y}
  const num=v=>Array.isArray(v)&&v.length>=2&&v.slice(0,2).every(n=>Number.isFinite(Number(n))&&Math.abs(n)<60);
  const deco=()=>{const m=M();if(!Array.isArray(m.deco))m.deco=[];return m.deco};
  // Put the plots where the owner wants them; somebody else's city keeps the usual places.
  function apply(){const pos=M().pos||{};for(const p of G.PLOTS){const v=pos[p.id],ok=num(v)&&!FIXED.includes(p.id)&&M().b[p.id];p.x=ok?Number(v[0]):p.x0;p.y=ok?Number(v[1]):p.y0}}
  const size=o=>o.id?G.foot(o.id):(k=>o.r?[k[3],k[2]]:[k[2],k[3]])(kind(o.k));
  const seg=(px,py,a,b)=>{const dx=b[0]-a[0],dy=b[1]-a[1],k=Math.max(0,Math.min(1,((px-a[0])*dx+(py-a[1])*dy)/(dx*dx+dy*dy||1)));return Math.hypot(px-a[0]-dx*k,py-a[1]-dy*k)};
  const over=(x,y,w,d,X,Y,W,D,m=0)=>x<X+W+m&&x+w+m>X&&y<Y+D+m&&y+d+m>Y;
  function why(o,x,y){const [w,d]=size(o),big=!!o.id;if(big){const p=G.PLOTS.find(q=>q.id===o.id);if(x===p.x0&&y===p.y0&&!others(o,x,y,w,d))return'ok'}
   const pts=[];const n=Math.max(1,Math.ceil(w*2)),m=Math.max(1,Math.ceil(d*2));for(let i=0;i<=n;i++)for(let j=0;j<=m;j++)pts.push([x+w*i/n,y+d*j/m]);
   for(const[a,b]of pts){const [mx,my]=G.P(a,b);if(mx<-1180||mx>1180||my<-90||my>1010)return'edge';if(G.river.some((q,j)=>j&&seg(a,b,G.river[j-1],q)<1.900)||((mx+20)/640)**2+((my-1056)/214)**2<1)return'water';for(const q in G.QUARTERS)if(q!=='ortak'&&!G.open(q)){const Q=G.QUARTERS[q],[cx,cy]=G.P(...(Q.f||Q.c));if(Math.hypot(mx-cx,(my-cy)*1.700)<210)return'closed'}if(window.DEEN_CITY_WORLD.taken(a,b,.1))return'edge';
    const gap=big?.75:.55;if(G.EDGE.some(([i,j])=>!(G.NODEQ[i]&&!G.open(G.NODEQ[i]))&&!(G.NODEQ[j]&&!G.open(G.NODEQ[j]))&&seg(a,b,G.N[i],G.N[j])<gap))return'road';if(big&&((mx)/128)**2+((my-580)/68)**2<1)return'road'}
   const [KX,KY]=G.K;if(over(x,y,w,d,KX-.6,KY-.6,11.200,11.200)||over(x,y,w,d,KX-3.800,KY+4.600,3.400,3.400)||over(x,y,w,d,KX+4.400,KY-4.200,3.600,3.600)||over(x,y,w,d,KX+11,KY+.2,3.600,3))return big||over(x,y,w,d,KX+.8,KY+.8,7,7)?'built':'ok2';if(G.open('ortak')&&over(x,y,w,d,-3,15,9.200,9.200))return'built';
   for(const c of story.plan)if(over(x,y,w,d,c.at[0],c.at[1],c.size[0],c.size[1],.2))return'story';if(big)for(const a of story.points)if(a[0]>x-.7&&a[0]<x+w+.7&&a[1]>y-.7&&a[1]<y+d+.7)return'story';
   if(M().puz?.c&&over(x,y,w,d,12.200,26.200,3.100,.6))return'built';
   return others(o,x,y,w,d)?'built':'ok'}
  function others(o,x,y,w,d){for(const p of G.PLOTS){if(p.id===o.id||!G.open(p.q))continue;const f=G.foot(p.id);if(over(x,y,w,d,p.x,p.y,f[0],f[1],.1))return true}return deco().some((q,i)=>{if(i===o.i)return false;const s=size({k:q[0],r:q[3]});return over(x,y,w,d,q[1]-s[0]/2,q[2]-s[1]/2,s[0],s[1],.02)})}
  const state=()=>{const r=pick?why(pick,...corner()):'ok';return r==='ok2'?'ok':r};
  // a decoration is kept by its middle, a building by its back corner
  const corner=()=>{const [w,d]=size(pick);return pick.id?[pick.x,pick.y]:[pick.x-w/2,pick.y-d/2]};
  const snap=v=>Math.round(v*4)/4;
  function to(tx,ty){const [w,d]=size(pick);if(pick.id){pick.x=snap(tx-w/2);pick.y=snap(ty-d/2)}else{pick.x=snap(tx);pick.y=snap(ty)}msg=''}
  function start(){story.clear?.();on=true;pick=null;msg='';C.layout();C.panel()}
  function stop(){C.grown();on=false;pick=null;msg='';drag=null;C.layout();C.panel()}
  function choose(o){if(o.id&&FIXED.includes(o.id)){msg=L().fixed;C.hap('error');C.panel();return}pick=o;msg='';C.hap('select');C.snd('pop');C.layout();C.panel()}
  function commit(){if(!pick||state()!=='ok'){C.hap('error');C.snd('softWrong');return false}const m=M();if(pick.id){m.pos=m.pos&&typeof m.pos==='object'?m.pos:{};const p=G.PLOTS.find(q=>q.id===pick.id);if(pick.x===p.x0&&pick.y===p.y0)delete m.pos[p.id];else m.pos[p.id]=[pick.x,pick.y];apply()}
   else if(pick.i===undefined){if(deco().length>=MAX){msg=L().full;C.panel();return false}if(!C.pay(kind(pick.k)[1])){msg=L().poor;C.hap('error');C.panel();return false}deco().push([pick.k,pick.x,pick.y].concat(pick.r?1:[]))}
   else deco()[pick.i]=[pick.k,pick.x,pick.y].concat(pick.r?1:[]);
   const again=!pick.id&&pick.i===undefined&&/^(flowers|lamp|d_cit|tree|cypress)$/.test(pick.k)?{...pick}:null;C.save();C.hap('success');C.snd('correct');pick=null;C.layout();if(again){again.x+=again.k==='d_cit'&&!again.r?2:again.r?0:1.500;again.y+=again.r?2:0;pick=again}C.panel();return true}
  function remove(){if(!pick||pick.id||pick.i===undefined)return;const q=deco().splice(pick.i,1)[0];C.give(kind(q[0])[1]);C.save();C.hap('tap');C.snd('pop');pick=null;C.layout();C.panel()}
  function click(k,v){if(k==='start')start();else if(k==='done'){C.hap('tap');stop()}else if(k==='put')commit();else if(k==='cancel'){C.hap('tap');pick=null;msg='';C.layout();C.panel()}else if(k==='drop')remove();else if(k==='turn'){pick.r=pick.r?0:1;C.hap('select');C.panel()}else if(k==='home'){const p=G.PLOTS.find(q=>q.id===pick.id);pick.x=p.x0;pick.y=p.y0;C.fly(p.x0+1,p.y0+1,C.cam().s,500);commit()}else if(k==='new'){const c=C.center();choose({k:v,x:snap(c[0]),y:snap(c[1]),r:0})}}
  function tap(mx,my,tx,ty){if(pick){to(tx,ty);C.hap('select');C.panel();return}const o=G.hit(mx,my);if(o?.deco!==undefined){const q=deco()[o.deco];choose({i:o.deco,k:q[0],x:q[1],y:q[2],r:q[3]?1:0});return}if(o?.plot&&!o.empty){choose({id:o.plot.id,x:o.plot.x,y:o.plot.y});return}msg='';C.panel()}
  const mid=()=>{const [w,d]=size(pick);return pick.id?[pick.x+w/2,pick.y+d/2]:[pick.x,pick.y]};
  function card(){const l=L(),s=pick&&state();if(!pick)return'<p class="cty-ed-tip" aria-live="polite">'+esc(msg||l.tip)+'</p><div class="cty-tray">'+KINDS.map(k=>'<button type="button" data-c="edit" data-do="new" data-v="'+k[0]+'"'+(C.bal()<k[1]?' class="poor"':'')+'>'+C.art(k[0])+'<b>'+esc(l.k[k[0]])+'</b><small>'+C.gem()+k[1]+'</small></button>').join('')+'</div><button type="button" class="cty-build cty-ed-done" data-c="edit" data-do="done">'+esc(l.done)+'</button>';
   const p=pick.id&&G.PLOTS.find(q=>q.id===pick.id),moved=p&&(p.x!==p.x0||p.y!==p.y0),B=(k,t,c='cty-ed-b')=>'<button type="button" class="'+c+'" data-c="edit" data-do="'+k+'"'+(k==='put'&&s!=='ok'?' aria-disabled="true"':'')+'>'+t+'</button>';
   return'<div class="cty-tx"><b>'+esc(pick.id?C.title(pick.id):l.k[pick.k])+'</b><p class="cty-ed-why '+(s==='ok'?'ok':'no')+'" aria-live="polite">'+esc(msg||(s==='ok'?l.move:l.why[s]))+'</p></div><div class="cty-ed-row">'+B('cancel',esc(l.cancel))+(!pick.id&&kind(pick.k)[4]?B('turn',esc(l.turn)):'')+(moved?B('home',esc(l.home)):'')+(!pick.id&&pick.i!==undefined?B('drop',esc(l.drop)):'')+B('put',esc(l.put)+(!pick.id&&pick.i===undefined?' <span>'+C.gem()+kind(pick.k)[1]+'</span>':''),'cty-build')+'</div>'}
  // the ground under the thing in hand: green where it fits
  function draw(g,time){if(!on||!pick)return;const [x,y]=corner(),[w,d]=size(pick),ok=state()==='ok';g.save();g.beginPath();[[x-.12,y-.12],[x+w+.12,y-.12],[x+w+.12,y+d+.12],[x-.12,y+d+.12]].forEach((p,i)=>g[i?'lineTo':'moveTo'](...G.P(...p)));g.closePath();g.fillStyle=ok?'rgba(70,214,140,.5)':'rgba(236,72,72,.5)';g.strokeStyle=ok?'#1fae6c':'#d92f2f';g.lineWidth=3;g.fill();g.setLineDash([9,6]);g.lineDashOffset=-time*18;g.stroke();g.setLineDash([]);g.globalAlpha=ok?.95:.65;const o=pick.k==='flowers'?.8:0,[a,b]=G.P(pick.x-o,pick.y-o);C.drawArt(pick.id||pick.k,{r:pick.r},a,b-5-Math.abs(Math.sin(time*3))*3);g.restore()}
  return{on:()=>on,start,stop,click,tap,card,draw,apply,why,commit,choose,picked:()=>pick&&{...pick,state:state()},place:(x,y)=>{pick.x=x;pick.y=y;C.panel()},
   put(put){deco().forEach((q,i)=>{if(!Array.isArray(q)||!kind(q[0])||!num(q.slice(1,3)))return;const o=q[0]==='flowers'?.8:0;put(q[0],q[1]-o,q[2]-o,{deco:i,arg:kind(q[0])[4]?{r:q[3]?1:0}:undefined,z:q[1]+q[2]-o})})},
   skip:o=>on&&pick&&(o.deco!==undefined?o.deco===pick.i:!!o.plot&&o.plot.id===pick.id),
   covers:(x,y)=>G.PLOTS.some(p=>{if(p.x===p.x0&&p.y===p.y0)return false;const f=G.foot(p.id);return x>p.x-.5&&x<p.x+f[0]+.6&&y>p.y-.5&&y<p.y+f[1]+.6})||deco().some(q=>{if(!Array.isArray(q)||!kind(q[0])||!num(q.slice(1,3)))return false;const z=size({k:q[0],r:q[3]});return Math.abs(x-q[1])<z[0]/2+.5&&Math.abs(y-q[2])<z[1]/2+.5}),
   grab(mx,my){if(!on||!pick)return false;const [cx,cy]=G.P(...mid());if(Math.hypot(mx-cx,(my-cy+(pick.id?22:12))*1.100)<(pick.id?70:42)){const t=G.tile(mx,my),m=mid();drag=[m[0]-t[0],m[1]-t[1]];return true}return false},
   drag(tx,ty){if(!drag)return;const b=pick.x+','+pick.y;to(tx+drag[0],ty+drag[1]);if(pick.x+','+pick.y!==b){C.hap('select');C.panel()}},release(){drag=null},held:()=>!!drag}
 }
 window.DEEN_CITY_EDIT=Object.freeze({version:'city-edit-1',words:T,kinds:KINDS.map(k=>k.slice()),max:MAX,attach});
})();

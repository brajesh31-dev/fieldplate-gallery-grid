import {timing,layoutBoxes,subset,nextSpotlight} from './gallery-core.mjs';
const photos=[
 ['cliff','Headland watch','Nature','Basalt coast','Lighthouse above a dark headland and surf',.66,'tall'],
 ['break','Blue water break','Nature','Open Atlantic','White foam across a long teal wave',1.48,'wide'],
 ['red','The red breakwater','Urban','Lower harbor','Rust-red harbor building under cloud',.69,'tall'],
 ['stair','Salt stair','Urban','Breakwater station','Concrete stair and amber reflected daylight',.81,'square'],
 ['worker','Before the tide','Portrait','Working quay','Fishing worker on the pier in an ochre jacket',.67,'tall'],
 ['ferry','Across the sound','Travel','Outer crossing','Small ferry between green slopes',1.45,'wide'],
 ['street','Water Street','Urban','Old harbor','Wet cobbled street with a pool of reflected light',.7,'tall'],
 ['gaze','At the seawall','Portrait','North pier','Traveler in blue cap above the seawall',.77,'square'],
 ['estuary','Watermarks','Nature','Tidal flats','Turquoise channels through pale tidal sand',.83,'tall'],
 ['boat','By the quay','Travel','East anchorage','Small orange boat at the stone quay',1.35,'wide'],
 ['lock','Copper tide','Travel','Sea lock','Red bollard at an industrial sea lock',.74,'square'],
 ['field','Air and salt','Portrait','Weather station','Marine field researcher in a rust scarf',.73,'tall']
].map(([id,title,category,place,alt,ratio,shape])=>({id,title,category,place,alt,ratio,shape}));
const photosrc=(id)=>globalThis.__FIELDPLATE_IMAGES__?.[id]??new URL('assets/'+id+'.webp',document.baseURI).href;
const unique=['All',...new Set(photos.map(x=>x.category))].sort((a,b)=>['All','Nature','Urban','Portrait','Travel'].indexOf(a)-['All','Nature','Urban','Portrait','Travel'].indexOf(b));
const $=(s)=>document.querySelector(s),grid=$('.grid'),dialog=$('#viewer'),large=$('#large'),nav=$('.filters'),motion=matchMedia('(prefers-reduced-motion: reduce)');
let filter='All',layout='masonry',shown=[],cells=[],selected=0,opener=null,loopOn=true,loopIndex=-1,timer=0,inside=false,focused=false,intersecting=true,lastWidth=0,dragX=null;
const node=(t,c,v)=>{const e=document.createElement(t);if(c)e.className=c;if(v)e.textContent=v;return e};
const ready=()=>loopOn&&!motion.matches&&intersecting&&!inside&&!focused&&!document.hidden&&!dialog.open;
function applyLayout(animate=false){
 const w=grid.clientWidth; if(!w)return;
 const B=layoutBoxes(shown,w,layout);
 cells.forEach((cell,i)=>{const r=B.boxes[i],old=cell.getBoundingClientRect(),was=Boolean(cell.style.height);Object.assign(cell.style,{left:r.x+'px',top:r.y+'px',width:r.w+'px',height:r.h+'px'});
 if(animate&&was&&!motion.matches){const next=cell.getBoundingClientRect();const x=old.left-next.left,y=old.top-next.top;
 if(x||y)cell.animate([{transform:'translate('+x+'px,'+y+'px)'},{transform:'none'}],{duration:timing.filter,easing:'cubic-bezier(.2,.7,.25,1)'});}
 });
 grid.style.height=Math.max(0,B.height)+'px';
}
function showPhotos(intro=false){
 const previous=new Map(cells.map(c=>[c.dataset.id,c]));
 shown=subset(photos,filter);
 const old=new Map(cells.map(c=>[c.dataset.id,c.getBoundingClientRect()]));
 cells=shown.map((x,i)=>{
  let li=previous.get(x.id);
  if(!li){li=node('li','cell');li.dataset.id=x.id;const b=node('button','tile');b.type='button';b.setAttribute('aria-label','Open '+x.title);
  const im=new Image();im.src=photosrc(x.id);im.alt=x.alt;im.decoding='async';if(i>7)im.loading='lazy';
  const c=node('span','caption');c.setAttribute('aria-hidden','true');c.append(node('strong','',x.title),node('small','',x.category));b.append(im,c);b.onclick=()=>open(x.id,b);li.append(b);}
  return li;
 });
 grid.replaceChildren(...cells);applyLayout();$('#results').textContent=shown.length+' photographs in '+filter;
 if(!motion.matches){
  cells.forEach((cell,i)=>{const r=cell.getBoundingClientRect(),o=old.get(cell.dataset.id);
  const dx=o?o.left-r.left:0,dy=o?o.top-r.top:8;
  if(!o||dx||dy)cell.animate([{opacity:o?1:0,transform:'translate('+dx+'px,'+dy+'px)'},{opacity:1,transform:'none'}],
   {duration:intro?timing.intro:timing.filter,delay:o?0:Math.min(i,8)*timing.stagger,easing:'cubic-bezier(.2,.7,.25,1)',fill:'backwards'});
  });
 }
 loopIndex=-1;reschedule()
}
function reschedule(){
 clearTimeout(timer);grid.querySelectorAll('.is-playing').forEach(e=>e.classList.remove('is-playing'));
 if(!ready()||!cells.length)return;
 timer=setTimeout(advanceLoop,timing.loopHold);
}
function advanceLoop(){
 if(!ready()||!cells.length)return;
 grid.querySelectorAll('.is-playing').forEach(e=>e.classList.remove('is-playing'));
 const visible=cells.map((c,i)=>[c.getBoundingClientRect(),i]).filter(([r])=>r.bottom>100&&r.top<innerHeight-40).map(x=>x[1]);
 if(visible.length){loopIndex=nextSpotlight(visible,loopIndex);cells[loopIndex].querySelector('.tile').classList.add('is-playing')}
 timer=setTimeout(advanceLoop,timing.loopHold);
}
function selectCategory(n){
 if(filter===n)return;filter=n;nav.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b.textContent===n)));showPhotos();
}
unique.forEach(n=>{const b=node('button','',n);b.type='button';b.setAttribute('aria-pressed',String(filter===n));b.onclick=()=>selectCategory(n);nav.append(b)});
function renderViewer(first=false){
 const x=shown[selected];if(!x)return;
 large.src=photosrc(x.id);large.alt=x.alt;$('#viewerTitle').textContent=x.title;$('.place').textContent=x.place;$('.counter').textContent=(selected+1)+' / '+shown.length;
 $('.prev').disabled=selected===0;$('.next').disabled=selected===shown.length-1;
 if(!motion.matches&&!first)large.animate([{opacity:.24,transform:'translateX(6px)'},{opacity:1,transform:'none'}],{duration:timing.viewer,easing:'ease-out'});
}
function open(id,b){
 const idx=shown.findIndex(x=>x.id===id);if(idx<0)return;selected=idx;opener=b;renderViewer(true);dialog.showModal();reschedule();
}
function step(d){const next=selected+d;if(next<0||next>=shown.length)return;selected=next;renderViewer()}
$('.prev').onclick=()=>step(-1);$('.next').onclick=()=>step(1);$('.close').onclick=()=>dialog.close();
dialog.addEventListener('click',e=>{if(e.target===$('.light')||e.target===dialog)dialog.close()});
dialog.addEventListener('keydown',e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();step(e.key==='ArrowRight'?1:-1)}});
dialog.addEventListener('close',()=>{opener?.focus({preventScroll:true});reschedule()});
large.addEventListener('touchstart',e=>{dragX=e.changedTouches[0].clientX},{passive:true});
large.addEventListener('touchend',e=>{if(dragX==null)return;const d=e.changedTouches[0].clientX-dragX;dragX=null;if(Math.abs(d)>45)step(d<0?1:-1)},{passive:true});
$('#theme').onclick=e=>{const dark=document.documentElement.dataset.theme!=='dark';document.documentElement.dataset.theme=dark?'dark':'light';e.currentTarget.textContent=dark?'Light':'Dark';e.currentTarget.setAttribute('aria-pressed',String(dark))};
function syncLoop(){
 const b=$('#loop');b.disabled=motion.matches;b.setAttribute('aria-pressed',String(loopOn&&!motion.matches));$('[data-loop-label]').textContent=motion.matches?'Motion off':loopOn?'Pause loop':'Play loop';reschedule();
}
$('#loop').onclick=()=>{loopOn=!loopOn;syncLoop()};
$('.layoutLabel select').onchange=e=>{layout=e.target.value;applyLayout(true);reschedule()};
grid.addEventListener('pointerenter',()=>{inside=true;reschedule()});
grid.addEventListener('pointerleave',()=>{inside=false;reschedule()});
$('.page').addEventListener('focusin',e=>{focused=e.target!==$('#loop');reschedule()});
$('.page').addEventListener('focusout',()=>queueMicrotask(()=>{focused=$('.page').contains(document.activeElement)&&document.activeElement!==$('#loop');reschedule()}));
new IntersectionObserver(es=>{intersecting=es[0].isIntersecting;reschedule()}).observe(grid);
new ResizeObserver(()=>{if(lastWidth!==grid.clientWidth){lastWidth=grid.clientWidth;applyLayout()}}).observe(grid);
document.addEventListener('visibilitychange',reschedule);motion.addEventListener('change',syncLoop);
showPhotos(true);syncLoop();

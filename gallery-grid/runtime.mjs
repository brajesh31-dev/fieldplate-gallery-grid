import {timing,layoutBoxes,subset} from './engine.mjs';
export function mountGallery(host,root,photos){
const direct=host.getAttribute('view')==='full', demoEnabled=host.hasAttribute('autoplay')&&!direct, revealEnabled=true;
const photosrc=(id)=>photos.find(x=>x.id===id)?.src;
const unique=['All',...new Set(photos.map(x=>x.category))].sort((a,b)=>['All','Nature','Urban','Portrait','Travel'].indexOf(a)-['All','Nature','Urban','Portrait','Travel'].indexOf(b));
const $=(s)=>root.querySelector(s),grid=$('.grid'),dialog=$('#viewer'),large=$('#large'),nav=$('.filters'),motion=matchMedia('(prefers-reduced-motion: reduce)'),full=$('#full'),stage=$('#stage'),dock=$('#dock'),scroller=$('.scroller');
(direct?root:dock).append(stage);
let filter='All',layout=['masonry','uniform','mixed'].includes(host.getAttribute('layout'))?host.getAttribute('layout'):'masonry',shown=[],cells=[],selected=0,opener=null,loopOn=demoEnabled,timer=0,inside=false,focused=false,intersecting=true,lastWidth=0,dragX=null,phase=0,autoViewer=false,restoreFull=false;
const node=(t,c,v)=>{const e=document.createElement(t);if(c)e.className=c;if(v)e.textContent=v;return e};
const ready=()=>photos.length>=3&&loopOn&&!motion.matches&&intersecting&&!inside&&!focused&&!document.hidden&&!direct&&!full.open&&(!dialog.open||autoViewer);
function applyLayout(animate=false){
 const w=grid.clientWidth; if(!w)return;
 const B=layoutBoxes(shown,w,layout);
 cells.forEach((cell,i)=>{const r=B.boxes[i],old=cell.getBoundingClientRect(),was=Boolean(cell.style.height);Object.assign(cell.style,{left:r.x+'px',top:r.y+'px',width:r.w+'px',height:r.h+'px'});
 if(animate&&was&&!motion.matches){const next=cell.getBoundingClientRect();const x=old.left-next.left,y=old.top-next.top;
 if(x||y)cell.animate([{transform:'translate('+x+'px,'+y+'px)'},{transform:'none'}],{duration:timing.filter,easing:'cubic-bezier(.2,.7,.25,1)'});}
 });
 grid.style.height=Math.max(0,B.height)+'px';
}
const aborter=new AbortController(), signal=aborter.signal;
const discovered=new Set();
const scrollReveal=new IntersectionObserver(entries=>{
 if(!revealEnabled)return;
 for(const {target,isIntersecting} of entries){
  if(!isIntersecting)continue;
  scrollReveal.unobserve(target);discovered.add(target.dataset.id);delete target.dataset.pending;
  if(!motion.matches)target.dataset.onEntry='';
 }
},{root:scroller,threshold:.16});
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
 scrollReveal.disconnect();grid.replaceChildren(...cells);applyLayout();$('#results').textContent=shown.length+' photographs in '+filter;
  cells.forEach((cell,i)=>{
   if(revealEnabled&&!motion.matches&&!discovered.has(cell.dataset.id)){
    cell.style.setProperty('--entry-delay',Math.min(i,5)*timing.stagger+'ms');
    cell.dataset.pending='';scrollReveal.observe(cell);
   }else delete cell.dataset.pending;
  });
 if(!motion.matches){
  cells.forEach((cell,i)=>{const r=cell.getBoundingClientRect(),o=old.get(cell.dataset.id);
  const dx=o?o.left-r.left:0,dy=o?o.top-r.top:8;
  if((o&& (dx||dy))||(!o&&!revealEnabled))cell.animate([{opacity:o?1:0,transform:'translate('+dx+'px,'+dy+'px)'},{opacity:1,transform:'none'}],
   {duration:intro?timing.intro:timing.filter,delay:o?0:Math.min(i,8)*timing.stagger,easing:'cubic-bezier(.2,.7,.25,1)',fill:'backwards'});
  });
 }

}
function highlight(id){
 grid.querySelectorAll('.is-playing').forEach(e=>e.classList.remove('is-playing'));
 if(id)cells.find(c=>c.dataset.id===id)?.querySelector('.tile')?.classList.add('is-playing')
}
function resetDemo(){
 clearTimeout(timer);highlight(null);delete stage.dataset.demoAction;
 if(autoViewer){autoViewer=false;dialog.close()}
 phase=0
}
function reschedule(){
 clearTimeout(timer);
 if(ready())timer=setTimeout(advanceLoop,850);
}
function advanceLoop(){
 if(!ready())return;
 let hold=timing.loopHold;
 stage.dataset.demoAction=['reveal','inspect','filter','inspect-filter','open','next','next','close','reset'][phase]??'reset';
 const group=unique.slice(1).find(category=>subset(photos,category).length>=3)||'All';
 const lead=subset(photos,group)[0].id;
 switch(phase++){
  case 0: selectCategory('All',true);scroller.scrollTop=0;showPhotos(true);hold=1000;break;
  case 1: highlight(lead);hold=1200;break;
  case 2: highlight(null);selectCategory(group,true);hold=1100;break;
  case 3: highlight(lead);hold=850;break;
  case 4: autoViewer=true;open(lead,null);hold=1600;break;
  case 5: step(1);hold=1650;break;
  case 6: step(1);hold=1650;break;
  case 7: autoViewer=false;dialog.close();hold=650;break;
  case 8: selectCategory('All',true);highlight(null);phase=0;hold=1800;break;
 }
 timer=setTimeout(advanceLoop,hold)
}
function selectCategory(n,auto=false){
 if(!auto)takeOver();
 if(filter===n)return;
 filter=n;nav.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b.textContent===n)));showPhotos();
 if(!auto)scroller.scrollTop=0
}
unique.forEach(n=>{const b=node('button','',n);b.type='button';b.setAttribute('aria-pressed',String(filter===n));b.onclick=()=>selectCategory(n);nav.append(b)});
function renderViewer(first=false){
 const x=shown[selected];if(!x)return;
 large.style.setProperty('--photo-ratio',x.ratio??1);large.src=photosrc(x.id);large.alt=x.alt;$('#viewerTitle').textContent=x.title;$('.place').textContent=x.place;$('.counter').textContent=(selected+1)+' / '+shown.length;
 $('.prev').disabled=selected===0;$('.next').disabled=selected===shown.length-1;
 if(!motion.matches&&!first)large.animate([{opacity:.24,transform:'translateX(6px)'},{opacity:1,transform:'none'}],{duration:timing.viewer,easing:'ease-out'});
}
function open(id,b){
 const idx=shown.findIndex(x=>x.id===id);if(idx<0)return;if(b)takeOver();selected=idx;opener=b;renderViewer(true);if(full.open||direct)dialog.showModal();else if(autoViewer)dialog.setAttribute('open','');else dialog.show();if(b)$('.close').focus({preventScroll:true});
}
function step(d){const next=selected+d;if(next<0||next>=shown.length)return;selected=next;renderViewer()}
$('.prev').onclick=()=>step(-1);$('.next').onclick=()=>step(1);$('.close').onclick=()=>dialog.close();
dialog.addEventListener('click',e=>{if(e.target===$('.light')||e.target===dialog)dialog.close()});
dialog.addEventListener('keydown',e=>{if(e.key==='Escape'&&!full.open&&!direct){e.preventDefault();dialog.close();return}if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();step(e.key==='ArrowRight'?1:-1)}});
dialog.addEventListener('close',()=>{opener?.focus({preventScroll:true});opener=null;});
large.addEventListener('touchstart',e=>{dragX=e.changedTouches[0].clientX},{passive:true});
large.addEventListener('touchend',e=>{if(dragX==null)return;const d=e.changedTouches[0].clientX-dragX;dragX=null;if(Math.abs(d)>45)step(d<0?1:-1)},{passive:true});
function syncLoop(){
 const b=$('#loop');b.disabled=motion.matches;b.textContent=motion.matches?'Motion off':loopOn?'Pause':'Resume';b.setAttribute('aria-label',motion.matches?'Reduced motion on':loopOn?'Pause showcase':'Resume showcase');
}
function takeOver(){loopOn=false;resetDemo();syncLoop()}
host.addEventListener('fieldplate:pause',takeOver,{signal});
$('#loop').onclick=()=>{if(loopOn){takeOver()}else{loopOn=true;resetDemo();syncLoop();reschedule()}};
$('#expand').onclick=()=>{
 const href=host.getAttribute('full-preview-url');if(href){const dest=new URL(href,document.baseURI);if(['https:','http:','file:'].includes(dest.protocol)){location.assign(dest.href);return}}
 restoreFull=loopOn;resetDemo();if(dialog.open)dialog.close();$('#fullDock').append(stage);
 full.showModal();scroller.scrollTop=0;applyLayout();syncLoop();
};
$('#collapse').onclick=()=>full.close();
full.addEventListener('close',()=>{
 if(dialog.open)dialog.close();dock.append(stage);applyLayout();$('#expand').focus({preventScroll:true});
 loopOn=restoreFull;syncLoop();reschedule();
});
dock.addEventListener('pointerenter',()=>{inside=true;clearTimeout(timer);highlight(null)});
dock.addEventListener('pointerleave',()=>{inside=false;reschedule()});
dock.addEventListener('focusin',()=>{focused=true;clearTimeout(timer)});
dock.addEventListener('focusout',()=>queueMicrotask(()=>{focused=dock.contains(root.activeElement);if(!focused)reschedule()}));
stage.addEventListener('pointerdown',e=>{
 if(autoViewer&&dialog.contains(e.target)){autoViewer=false;loopOn=false;clearTimeout(timer);syncLoop();$('.close').focus({preventScroll:true})}
});
scroller.addEventListener('wheel',takeOver,{passive:true});
scroller.addEventListener('touchmove',takeOver,{passive:true});
const inView=new IntersectionObserver(es=>{intersecting=es[0].isIntersecting;reschedule()},{threshold:.12});if(!direct)inView.observe(dock);
const resize=new ResizeObserver(()=>{if(lastWidth!==grid.clientWidth){lastWidth=grid.clientWidth;applyLayout()}});resize.observe(grid);
document.addEventListener('visibilitychange',reschedule,{signal});motion.addEventListener('change',()=>{resetDemo();syncLoop();showPhotos();reschedule()},{signal});
showPhotos(true);syncLoop();reschedule();
return ()=>{resetDemo();aborter.abort();scrollReveal.disconnect();inView.disconnect();resize.disconnect();if(dialog.open)dialog.close();if(full.open)full.close();};
}

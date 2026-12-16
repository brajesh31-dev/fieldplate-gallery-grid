const wrap=(v,n)=>((v%n)+n)%n;
function make(doc,tag,text=''){const e=doc.createElement(tag);e.textContent=text;return e}
function view(host,photos,options,name,css){
 const doc=host.ownerDocument,node=make(doc,'div'),s=node.attachShadow({mode:'open'}),style=make(doc,'style'),stage=make(doc,'section'),bar=make(doc,'footer'),title=make(doc,'span'),art=make(doc,'div');
 const full=options.mode==='full';stage.dataset.mode=full?'full':'showcase';stage.tabIndex=0;stage.setAttribute('aria-label',name);stage.className='stage';art.className='art';title.className='caption';title.setAttribute('aria-live','polite');bar.append(title);stage.append(art,bar);s.append(style,stage);host.append(node);
 style.textContent=':host{display:block;--ink:#26332a;--paper:#f8f6ef;color:var(--ink);font:13px system-ui}*{box-sizing:border-box}[hidden]{display:none!important}.stage{position:relative;background:var(--paper);overflow:hidden;outline-offset:-4px;touch-action:pan-y}.art{height:clamp(200px,31vw,360px);position:relative;overflow:hidden}.stage[data-mode=full] .art{height:clamp(275px,75vh,840px)}footer{position:relative;min-height:45px;padding:6px 12px;border-top:1px solid #b8c0b2;display:flex;gap:6px;align-items:center;background:var(--paper)}.caption{margin-right:auto;min-width:0}.caption strong{font-weight:650}img{width:100%;height:100%;object-fit:cover;display:block;user-select:none}button{border:1px solid #8b988b;min-width:36px;min-height:34px;color:inherit;font:inherit;background:#f8f6ef;cursor:pointer}button:focus-visible,.stage:focus-visible{outline:3px solid #9b563e;outline-offset:-3px}.tag{font:10px ui-monospace,monospace;letter-spacing:.12em;text-transform:uppercase;color:#6a725e}@media(prefers-reduced-motion:reduce){*,*::before,*::after{animation:none!important;transition:none!important;scroll-behavior:auto!important}}'+css;
 const controls=new AbortController(),cleanups=[];let active=false,manual=false,last=0;
 const mq=doc.defaultView.matchMedia('(prefers-reduced-motion: reduce)');
 const watch=new IntersectionObserver(([e])=>{active=e.isIntersecting},{threshold:.12});watch.observe(stage);
 const on=(x,t,f,opts={})=>x.addEventListener(t,f,{...opts,signal:controls.signal});
 const btn=(label,action,parent=bar)=>{const b=make(doc,'button',label);b.type='button';on(b,'click',action);parent.append(b);return b};
 const image=x=>{const img=make(doc,'img');img.alt=x.alt||x.title||'';img.draggable=false;if(x.src)img.src=x.src;return img};
 const cap=(prefix,x)=>{const tag=make(doc,'span',prefix+' / ');tag.className='tag';const label=make(doc,'strong',x||'');title.replaceChildren(tag,label)};
 const hold=()=>{manual=true};
 on(stage,'pointerdown',hold);on(stage,'keydown',hold);on(stage,'wheel',hold,{passive:true});on(stage,'input',hold);
 const allow=()=>active&&!doc.hidden&&!mq.matches&&!manual&&!stage.matches(':hover,:focus-within');
 function demo(actions,interval=1450){
  if(full||options.autoplay===false||photos.length<2)return;
  let paused=false,step=0,wasActive=false;
  const pause=btn('Pause motion',()=>{paused=!paused;manual=false;last=performance.now();pause.textContent=paused?'Resume motion':'Pause motion'});pause.hidden=mq.matches;
  on(mq,'change',()=>{pause.hidden=mq.matches});
  const timer=setInterval(()=>{if(!active||doc.hidden){wasActive=false;return}
   const t=performance.now();if(!wasActive){wasActive=true;last=t-interval+450}
   if(!paused&&allow()&&t-last>=interval){last=t;actions[step++%actions.length]()}},140);
  cleanups.push(()=>clearInterval(timer));
 }
 function keys(step){on(stage,'keydown',e=>{if(!['ArrowLeft','ArrowRight'].includes(e.key)||e.target.matches('input,select,textarea'))return;e.preventDefault();step(e.key==='ArrowRight'?1:-1)})}
 function swipe(target,step,preview=()=>{}){
  let drag=null;
  on(target,'pointerdown',e=>{if(e.isPrimary&&e.button===0)drag={id:e.pointerId,x:e.clientX,y:e.clientY,d:0}});
  on(target,'pointermove',e=>{if(drag?.id!==e.pointerId)return;const delta=e.clientX-drag.x;if(!drag.d&&Math.abs(delta)<Math.max(8,Math.abs(e.clientY-drag.y)))return;if(!drag.d)target.setPointerCapture(e.pointerId);drag.d=delta;preview(delta)});
  for(const event of ['pointerup','pointercancel'])on(target,event,e=>{if(drag?.id!==e.pointerId)return;const delta=drag.d;drag=null;preview(0);if(event==='pointerup'&&Math.abs(delta)>26)step(-Math.sign(delta))});
 }
 const end=()=>{watch.disconnect();controls.abort();cleanups.forEach(fn=>fn());node.remove()};
 if(!photos.length)cap(name,'No photographs');
 return {doc,stage,art,bar,btn,image,cap,on,keys,swipe,demo,end,mq,hold,cleanups};
}
export function mount(host,photos=[],options={}){
 const a=view(host,photos,options,'Horizontal parallax',`
 .art{background:#ebe9de;isolation:isolate;overflow:hidden}.far{position:absolute;inset:-12% 0;background:#d4e0cf;filter:blur(20px);opacity:.40;will-change:transform}.track{height:100%;display:flex;overflow:auto;scroll-snap-type:x mandatory;scrollbar-width:thin;position:relative;align-items:center;padding:7px 22%;gap:12px}.sheet{flex:0 0 56%;height:87%;overflow:hidden;position:relative;scroll-snap-align:center;border:1px solid #777d70;background:#dedfd3}.sheet img{width:116%;margin-left:-8%;max-width:none}.sheet b{position:absolute;bottom:7px;left:7px;padding:4px 8px;background:#f3f3e7;font:13px Georgia}.ruler{width:clamp(54px,15vw,145px);accent-color:#496750}
 `);if(!photos.length)return a.end;
 const track=make(a.doc,'div'),far=make(a.doc,'div');track.className='track';far.className='far';a.art.append(far,track);const slides=photos.map((x,i)=>{const p=make(a.doc,'article');p.className='sheet';p.append(a.image(x),make(a.doc,'b',String(i+1).padStart(2,'0')+' / '+x.title));track.append(p);return p});
 const range=make(a.doc,'input');range.type='range';range.className='ruler';range.min=0;range.max=photos.length-1;range.step=1;range.value=0;range.setAttribute('aria-label','Scrub panorama');a.bar.append(range);let i=0;
 function go(k,behavior){i=wrap(k,slides.length);const p=slides[i];track.scrollTo({left:p.offsetLeft+p.offsetWidth/2-track.clientWidth/2,behavior:behavior??(a.mq.matches?'auto':'smooth')});a.cap('Parallax',photos[i].title);range.value=i}
 function paint(){const midpoint=track.scrollLeft+track.clientWidth/2;let closest=0,distance=Infinity;slides.forEach((p,index)=>{const d=p.offsetLeft+p.offsetWidth/2-midpoint;if(Math.abs(d)<distance){distance=Math.abs(d);closest=index}p.firstChild.style.transform=a.mq.matches?'none':'translateX('+Math.max(-7,Math.min(7,d/track.clientWidth*16))+'%)'});far.style.transform=a.mq.matches?'none':'translateX('+(-track.scrollLeft*.03)+'px)';i=closest;range.value=i;a.cap('Parallax',photos[i].title)}
 const step=d=>go(i+d);a.on(track,'scroll',paint,{passive:true});a.on(range,'input',()=>{a.hold();go(Number(range.value),'auto')});a.keys(step);a.btn('Previous',()=>step(-1));a.btn('Next',()=>step(1));const reset=()=>go(0,'auto');a.btn('Reset',reset);reset();a.demo([()=>go(Math.min(1,photos.length-1)),()=>go(Math.floor(photos.length/2)),()=>go(photos.length-1),reset],1850);return a.end;
}


// Declarative Web Component adapter. The mount API remains available for programmatic use.
const FieldplateHostTag = "fp-horizontal-parallax";
if (globalThis.customElements && !customElements.get(FieldplateHostTag)) {
  customElements.define(FieldplateHostTag, class extends HTMLElement {
    #records = [];
    #unmount = null;
    static observedAttributes = ['view', 'autoplay'];
    connectedCallback() { this.#render(); }
    disconnectedCallback() { this.#unmount?.(); this.#unmount = null; }
    attributeChangedCallback() { if (this.isConnected) this.#render(); }
    get photos() { return this.#records.slice(); }
    set photos(records) { this.#records = Array.isArray(records) ? records.slice() : []; if (this.isConnected) this.#render(); }
    #render() {
      this.#unmount?.();
      this.style.display = 'block';
      this.#unmount = mount(this, this.#records, {mode: this.getAttribute('view') === 'full' ? 'full' : 'showcase', autoplay: this.hasAttribute('autoplay')});
    }
  });
}

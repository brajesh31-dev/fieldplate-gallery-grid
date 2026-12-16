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
 const a=view(host,photos,options,'Endless contact grid',`
 .art{background:#e7e9e0;display:grid;align-content:space-around;gap:18px;padding:14px;overflow:hidden}.band{min-height:0;display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:clamp(15px,6vw,65px);justify-items:center}.band button{border:0;position:relative;padding:0;overflow:hidden;min-width:0;width:clamp(35px,7vw,90px);aspect-ratio:1;background:#e7e9e0}.band button:hover img{transform:scale(1.28)}.band img{transition:transform .3s}.band span{position:absolute;bottom:4px;left:4px;color:#273729;background:#f8f6ede6;padding:2px 5px;font:10px monospace}.selected{position:absolute;inset:7% 15%;padding:0;z-index:2;box-shadow:0 2px 22px #25302499;border:1px solid #213d2c}.selected img{object-fit:contain;background:#e6e9e0}@media(max-width:490px){.band{grid-template-columns:repeat(3,minmax(0,1fr))}.band button:nth-child(n+4){display:none}}
 `);if(!photos.length)return a.end;
 let cursor=0,close=null;const bands=[0,1].map(()=>{const r=make(a.doc,'div');r.className='band';a.art.append(r);return r});let focused=null;
 function inspect(k,trigger,focus=true){close?.remove();const x=photos[k];focused=trigger;close=a.btn('',()=>{close.remove();close=null;focused?.focus()},a.art);close.className='selected';close.append(a.image(x));close.setAttribute('aria-label','Close enlarged photograph');if(focus)close.focus();a.cap('Selected contact',x.title)}
 function paint(d=0){cursor=wrap(cursor+d,photos.length);bands.forEach((r,j)=>{r.replaceChildren();for(let k=0;k<5;k++){const idx=wrap(cursor+(j?6-k:k),photos.length),x=photos[idx];const b=a.btn('',()=>inspect(idx,b),r);b.setAttribute('aria-label',x.title||'Open contact');b.append(a.image(x),make(a.doc,'span',String(idx+1).padStart(2,'0')))}if(d&&!a.mq.matches)r.animate([{transform:'translateX('+d*(j?-14:14)+'%)',opacity:.45},{transform:'translateX(0)',opacity:1}],{duration:440,easing:'ease-out'})});a.cap('Contact strip',photos[cursor].title)}
 let x0=0,y0=0;function steer(x,y){bands.forEach((b,r)=>b.style.translate=(x*(r?-.75:1))+'px '+(y*(r?1:-.8))+'px')}
 a.on(a.art,'pointermove',e=>{if(e.pointerType!=='mouse'||a.mq.matches||close)return;const r=a.art.getBoundingClientRect();x0=(e.clientX-r.left-r.width/2)*.08;y0=(e.clientY-r.top-r.height/2)*.15;steer(x0,y0)});
 a.on(a.art,'pointerleave',()=>steer(0,0));
 const step=d=>{if(close){close.remove();close=null}paint(d)};const reset=()=>{steer(0,0);cursor=0;step(0)};
 a.btn('Previous strip',()=>step(-1));a.btn('Next strip',()=>step(1));a.keys(step);a.swipe(a.art,step);a.on(a.stage,'keydown',e=>{if(e.key==='Escape'&&close)close.click()});a.btn('Reset',reset);paint();a.demo([()=>{steer(23,13);step(1)},()=>inspect(cursor,null,false),()=>step(-1),()=>step(2),reset],1550);return a.end;
}


// Declarative Web Component adapter. The mount API remains available for programmatic use.
const FieldplateHostTag = "fp-endless-contact-grid";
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

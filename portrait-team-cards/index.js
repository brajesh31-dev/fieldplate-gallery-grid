const wrap=(v,n)=>((v%n)+n)%n;
function make(doc,tag,text=''){const e=doc.createElement(tag);e.textContent=text;return e}
function view(host,photos,options,name,css){
 const doc=host.ownerDocument,node=make(doc,'div'),s=node.attachShadow({mode:'open'}),style=make(doc,'style'),stage=make(doc,'section'),bar=make(doc,'footer'),title=make(doc,'span'),art=make(doc,'div');
 const full=options.mode==='full';stage.dataset.mode=full?'full':'showcase';stage.tabIndex=0;stage.setAttribute('aria-label',name);stage.className='stage';art.className='art';title.className='caption';title.setAttribute('aria-live','polite');bar.append(title);stage.append(art,bar);s.append(style,stage);host.append(node);
 style.textContent=':host{display:block;--ink:#26332a;--paper:#f8f6ef;color:var(--ink);font:13px system-ui}*{box-sizing:border-box}[hidden]{display:none!important}.stage{position:relative;background:var(--paper);overflow:hidden;outline-offset:-4px;touch-action:pan-y}.art{height:clamp(200px,31vw,360px);position:relative;overflow:hidden}.stage[data-mode=full] .art{height:clamp(275px,75vh,840px)}footer{position:relative;min-height:45px;padding:6px 12px;border-top:1px solid #b8c0b2;display:flex;gap:6px;align-items:center;background:var(--paper)}.caption{margin-right:auto;min-width:0}.caption strong{font-weight:650}img{width:100%;height:100%;object-fit:cover;display:block;user-select:none}button{border:1px solid #8b988b;min-width:36px;min-height:34px;color:inherit;font:inherit;background:#f8f6ef;cursor:pointer}button:focus-visible,.stage:focus-visible{outline:3px solid #9b563e;outline-offset:-3px}.tag{font:10px ui-monospace,monospace;letter-spacing:.12em;text-transform:uppercase;color:#6a725e}@media(prefers-reduced-motion:reduce){*,*::before,*::after{animation:none!important;transition:none!important;scroll-behavior:auto!important}}'+css;
 const controls=new AbortController(),cleanups=[];let active=false,userHold=0,last=0;
 const mq=doc.defaultView.matchMedia('(prefers-reduced-motion: reduce)');
 const watch=new IntersectionObserver(([e])=>{active=e.isIntersecting},{threshold:.12});watch.observe(stage);
 const on=(x,t,f,opts={})=>x.addEventListener(t,f,{...opts,signal:controls.signal});
 const btn=(label,action,parent=bar)=>{const b=make(doc,'button',label);b.type='button';on(b,'click',action);parent.append(b);return b};
 const image=x=>{const img=make(doc,'img');img.alt=x.alt||x.title||'';img.draggable=false;if(x.src)img.src=x.src;return img};
 const cap=(prefix,x)=>{const tag=make(doc,'span',prefix+' / ');tag.className='tag';const label=make(doc,'strong',x||'');title.replaceChildren(tag,label)};
 const hold=()=>{userHold=performance.now()+5500};
 on(stage,'pointerdown',hold);on(stage,'keydown',hold);
 const allow=()=>active&&!doc.hidden&&!mq.matches&&performance.now()>userHold&&!stage.matches(':hover,:focus-within');
 function demo(run,interval=4100){
  if(options.autoplay===false||photos.length<2)return;
  let paused=false;
  const pause=btn('Pause motion',()=>{paused=!paused;pause.textContent=paused?'Resume motion':'Pause motion'});pause.hidden=mq.matches;
  on(mq,'change',()=>{pause.hidden=mq.matches});
  const timer=setInterval(()=>{if(!paused&&allow()){const t=performance.now();if(t-last>=interval){last=t;run()}}},Math.min(interval,500));last=performance.now();cleanups.push(()=>clearInterval(timer));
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
 const a=view(host,photos,options,'Portrait team cards',`
 .art{display:grid;grid-template-columns:minmax(135px,29%) minmax(0,1fr);background:#f3f1ea;padding:12px;gap:12px}.people{min-width:0;overflow:auto;display:grid;align-content:start;gap:4px}.people button{text-align:left;padding:5px;display:flex;align-items:center;gap:7px;background:transparent;border-color:#b8bbad}.people button[aria-current=true]{background:#e1e7d7;border-color:#5c725f}.people img{width:39px;height:40px;border-radius:1px}.profile{min-width:0;display:grid;grid-template-columns:58% 42%;overflow:hidden;background:#e8e7d9}.profile img{height:100%;min-height:0}.facts{display:flex;padding:10px;flex-direction:column;justify-content:end;gap:8px}.facts h2{font:normal clamp(16px,3vw,36px)/1 Georgia;margin:0}.facts p{margin:0;font-size:11px;color:#4f6652}@media(max-width:560px){.art{grid-template-columns:110px minmax(0,1fr);gap:7px;padding:6px}.people img{width:26px;height:34px}.people button{font-size:10px}.profile{grid-template-columns:1fr;grid-template-rows:minmax(0,1fr) auto}.facts{gap:2px;padding:6px}}
 `);if(!photos.length)return a.end;
 const rail=make(a.doc,'div'),profile=make(a.doc,'article');rail.className='people';profile.className='profile';a.art.append(rail,profile);let i=0;
 const list=photos.map((x,k)=>{const b=a.btn('',()=>select(k),rail);b.append(a.image(x),make(a.doc,'span',x.title??'Profile '+(k+1)));return b});
 function select(k){i=wrap(k,photos.length);const x=photos[i],facts=make(a.doc,'div');facts.className='facts';const index=make(a.doc,'span','PROFILE '+String(i+1).padStart(2,'0'));index.className='tag';facts.append(index,make(a.doc,'h2',x.title),make(a.doc,'p',[x.category,x.place].filter(Boolean).join(' · ')));profile.replaceChildren(a.image(x),facts);list.forEach((b,p)=>b.setAttribute('aria-current',String(i===p)));a.cap('Team study',x.title)}
 const step=d=>select(i+d);a.keys(step);a.btn('Previous',()=>step(-1));a.btn('Next',()=>step(1));select(0);a.demo(()=>step(1));return a.end;
}


// Declarative Web Component adapter. The mount API remains available for programmatic use.
const FieldplateHostTag = "fp-portrait-team-cards";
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

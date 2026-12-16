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
const hues=['#a16651','#718275','#4a7062','#b59667','#767e92','#997b90'];
const group=['Terracotta','Moss','Pine','Oat','Slate','Heather'];
export function mount(host,photos=[],options={}){
 const a=view(host,photos,options,'Color focus gallery',`
 .art{display:grid;grid-template-columns:minmax(0,1fr) 25%;background:#edf0e5;gap:9px;padding:8px}.mat{min-width:0;display:grid;grid-template-columns:repeat(4,minmax(0,1fr));height:100%;background:#e2e8df;gap:4px;align-content:stretch;position:relative;overflow:hidden;grid-auto-rows:minmax(0,1fr)}.mat figure{margin:0;min-width:0;min-height:0;overflow:hidden;transition:opacity .27s;position:relative}.mat figure::after{content:"";position:absolute;inset:auto 0 0;background:var(--sw);height:4px}.mat figure.dim{opacity:.15}.mat figure:only-child{grid-column:1/-1}.swatches{align-self:center;display:grid;gap:5px;max-height:100%;overflow:auto}.swatches button{display:flex;align-items:center;text-align:left;gap:6px;padding:4px;font-size:11px}.dot{display:block;flex:0 0 17px;height:17px;background:var(--sw);border:1px solid #505f53}.swatches button[aria-pressed=true]{border-color:#3d6247;background:#e0e9d9}@media(max-width:510px){.art{grid-template-columns:minmax(0,1fr) 95px}.mat{grid-template-columns:repeat(2,minmax(0,1fr))}.swatches button{font-size:10px}.dot{flex-basis:12px;height:12px}}
 `);if(!photos.length)return a.end;
 const mat=make(a.doc,'div'),palette=make(a.doc,'div');mat.className='mat';palette.className='swatches';a.art.append(mat,palette);const max=Math.min(photos.length,8);const assign=(x,i)=>typeof x.color==='string'&&/^#[0-9a-f]{6}$/i.test(x.color)?x.color:hues[i%hues.length];
 let current=-1;
 const figures=photos.slice(0,max).map((x,i)=>{const fig=make(a.doc,'figure');fig.style.setProperty('--sw',assign(x,i));fig.append(a.image(x));mat.append(fig);return fig});
 const buttons=Array.from({length:Math.min(max,hues.length)},(_,i)=>{const b=a.btn('',()=>set(i===current?-1:i),palette),dot=make(a.doc,'span');dot.className='dot';dot.style.setProperty('--sw',assign(photos[i],i));b.append(dot,make(a.doc,'span',group[i]));b.setAttribute('aria-label','Focus '+group[i]);return b});
 function set(i){current=i;figures.forEach((f,k)=>f.classList.toggle('dim',i>=0&&k%hues.length!==i));buttons.forEach((b,k)=>b.setAttribute('aria-pressed',String(k===i)));a.cap(i<0?'Palette index':'Color focus',i<0?'All photographs':photos[i].title)}
 const step=d=>set(wrap(current+d,buttons.length));a.keys(step);a.btn('Show all',()=>set(-1));set(-1);a.demo(()=>step(1));return a.end;
}


// Declarative Web Component adapter. The mount API remains available for programmatic use.
const FieldplateHostTag = "fp-color-focus-gallery";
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

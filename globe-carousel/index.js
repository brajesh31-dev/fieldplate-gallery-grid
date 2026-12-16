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
 const a=view(host,photos,options,'Globe carousel',`
 .art{background:radial-gradient(ellipse at 50% 38%,#eaf2e4,#dce6d6 63%,#edf0e4);perspective:850px;isolation:isolate}.globe{position:absolute;left:50%;top:50%;width:min(49%,320px);aspect-ratio:1;border-radius:50%;transform:translate(-50%,-50%);background:#dce7d567;border:1px solid #aabca674;box-shadow:none}.globe::before,.globe::after{content:"";position:absolute;inset:2% 28%;border:1px solid #a4b4a2;border-radius:50%}.globe::after{inset:35% 3%}.tile{position:absolute;left:50%;top:50%;width:clamp(52px,13%,120px);height:33%;padding:3px;background:#f6f8ed;border:1px solid #73947e;transition:transform .56s cubic-bezier(.2,.82,.3,1),opacity .45s;box-shadow:0 5px 18px #35584155}.tile[aria-current=true]{border:2px solid #355c43}.art.reading .globe,.art.reading .tile{display:none}.inspect{height:100%;padding:10px;display:grid;place-items:center}.inspect img{max-width:100%;max-height:100%;object-fit:contain;min-height:0} @media(max-width:500px){.tile{width:22%;height:33%}}
 `);if(!photos.length)return a.end;
 const planet=make(a.doc,'div');planet.className='globe';planet.setAttribute('aria-hidden','true');a.art.append(planet);let i=0,inspect=null,pitch=0;const orbit=photos.length<16?Array.from({length:photos.length*2},(_,k)=>photos[k%photos.length]):photos.slice(0,36);
 const show=()=>{if(inspect)return;inspect=make(a.doc,'div');inspect.className='inspect';inspect.append(a.image(orbit[i]));a.art.classList.add('reading');a.art.append(inspect);open.textContent='Back to orbit'};
 const back=()=>{inspect?.remove();inspect=null;a.art.classList.remove('reading');open.textContent='View photo'};
 const cards=orbit.map((x,k)=>{const b=a.btn('',()=>{if(i===k)show();else set(k)},a.art);b.className='tile';b.setAttribute('aria-label',x.title||'Orbit item');b.append(a.image(x));return b});
 function set(k){
  i=wrap(k,orbit.length);const radius=Math.min(a.art.clientWidth*.25,a.art.clientHeight*.40),gold=Math.PI*(3-Math.sqrt(5)),orbitAngle=i*gold;
  cards.forEach((b,j)=>{const y=1-(j+.5)*2/orbit.length,pr=Math.sqrt(1-y*y),angle=j*gold-orbitAngle,sx=Math.sin(angle)*pr,sz=Math.cos(angle)*pr,sy=y*Math.cos(pitch)-sz*Math.sin(pitch),z=y*Math.sin(pitch)+sz*Math.cos(pitch),f=(1+z)/2;b.style.transform='translate(-50%,-50%) translate3d('+sx*radius+'px,'+sy*radius+'px,'+((z-1)*85)+'px) rotateY('+(-sx*34)+'deg) scale('+(.52+f*.49)+')';b.style.opacity=.35+f*.65;b.style.zIndex=Math.round(f*100+1);b.tabIndex=j===i?0:-1;b.setAttribute('aria-current',String(j===i))});if(inspect)inspect.replaceChildren(a.image(orbit[i]));a.cap('Orbit',orbit[i].title)}
 const step=d=>set(i+d);a.keys(step);a.swipe(a.art,step);a.btn('Previous',()=>step(-1));a.btn('Next',()=>step(1));const open=a.btn('View photo',()=>inspect?back():show());a.on(a.stage,'keydown',e=>{if(e.key==='Escape'&&inspect){back();open.focus()}});const size=new ResizeObserver(()=>set(i));size.observe(a.art);a.cleanups.push(()=>size.disconnect());a.btn('Tilt',()=>{pitch+=.42;set(i)});const reset=()=>{back();pitch=0;set(0)};a.btn('Reset',reset);set(0);a.demo([()=>step(1),()=>{pitch=.6;step(1)},show,()=>{back();step(-1)},reset],1570);return a.end;
}


// Declarative Web Component adapter. The mount API remains available for programmatic use.
const FieldplateHostTag = "fp-globe-carousel";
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

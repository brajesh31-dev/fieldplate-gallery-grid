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
 const a=view(host,photos,options,'Motion gallery',`
 .art{background:#edf0e9;display:grid;grid-template-columns:1fr;gap:5px;padding:8px;align-items:center}.frame{height:82%;position:relative;overflow:hidden;background:#e4e8e0;display:grid;grid-template-columns:24% 52% 24%;gap:5px}.frame .side{position:static;filter:grayscale(.82);height:100%;opacity:.73}.frame .lead{position:absolute;left:24%;width:52%;filter:grayscale(.55)}.frame img{position:absolute;inset:0}.plate{display:none;align-content:center;justify-items:start;padding:12px;gap:9px;background:#dde5d4}.plate h2{font:normal clamp(17px,4vw,53px)/.93 Georgia;margin:0;overflow-wrap:anywhere}.plate small{color:#516351;font:10px monospace}.plate select{max-width:100%;color:#253a29;background:#f7f5ed;font:11px system-ui;min-height:32px;border:1px solid #839283}@media(max-width:465px){.art{grid-template-columns:minmax(0,1fr)}.plate{padding:7px;gap:5px}}
 `);if(!photos.length)return a.end;
 const frame=make(a.doc,'div'),plate=make(a.doc,'aside'),heading=make(a.doc,'h2'),meta=make(a.doc,'small','MOTION STUDY'),choice=make(a.doc,'select');choice.setAttribute('aria-label','Motion transition');for(const name of ['Wipe','Dissolve','Shutter']){const o=make(a.doc,'option',name);o.value=name;choice.append(o)}frame.className='frame';plate.className='plate';plate.append(meta,heading);a.art.append(frame,plate);a.bar.append(choice);
 let i=0;
 function advance(d){i=wrap(i+d,photos.length);const x=photos[i];const img=a.image(x),before=a.image(photos[wrap(i-1,photos.length)]),after=a.image(photos[wrap(i+1,photos.length)]);img.className='lead';before.className=after.className='side';after.style.gridColumn='3';frame.replaceChildren(before,after,img);heading.textContent=x.title;a.cap(choice.value,x.title);
  if(d&&!a.mq.matches){const frames=choice.value==='Wipe'?[{clipPath:'inset(0 100% 0 0)'},{clipPath:'inset(0)'}]:choice.value==='Shutter'?[{clipPath:'inset(49% 0)',filter:'brightness(1.5)'},{clipPath:'inset(0)',filter:'brightness(1)'}]:[{opacity:0,transform:'scale(1.08)'},{opacity:1,transform:'scale(1)'}];const sequence=img.animate(frames,{duration:640,easing:'cubic-bezier(.2,.75,.32,1)'});sequence.finished.catch(()=>{})}}
 a.on(choice,'change',()=>{a.hold();a.cap(choice.value,photos[i].title)});a.keys(advance);a.swipe(frame,advance);a.btn('Previous',()=>advance(-1));a.btn('Next',()=>advance(1));a.btn('Reset',()=>{choice.value='Wipe';i=0;advance(0)});let wheelAt=0;a.on(frame,'wheel',e=>{if(Math.abs(e.deltaX)<7)return;e.preventDefault();if(performance.now()-wheelAt>260){wheelAt=performance.now();advance(Math.sign(e.deltaX))}},{passive:false});advance(0);a.demo([()=>advance(1),()=>{choice.value='Shutter';advance(1)},()=>{choice.value='Dissolve';advance(-1)},()=>{choice.value='Wipe';i=0;advance(0)}]);return a.end;
}


// Declarative Web Component adapter. The mount API remains available for programmatic use.
const FieldplateHostTag = "fp-motion-gallery";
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

// Independent dependency-free component.
const NAME="Swipe Gallery";
const CSS="\n:host{display:block;font:500 13px/1.4 system-ui,sans-serif;color:#2d2d28}\n*,*::before,*::after{box-sizing:border-box}\n.shell{--paper:#f6f1e7;--ink:#252923;--line:#aca799;--accent:#9b3f2c;padding:clamp(9px,2vw,16px);background:var(--paper);color:var(--ink);min-width:0;overflow:hidden;isolation:isolate;container-type:inline-size}\n.shell[data-mode=full]{max-width:1500px;margin-inline:auto}\n.stage{position:relative;min-width:0;touch-action:pan-y;user-select:none}\n.foot{display:flex;align-items:center;justify-content:space-between;gap:7px;min-height:45px;padding-top:9px;border-top:1px solid var(--line);margin-top:8px;flex-wrap:wrap}\n.desc{min-width:0;flex:1 1 190px;font-size:.78rem;letter-spacing:.015em}\nbutton{font:inherit;color:inherit;border:0;background:none;cursor:pointer}\nbutton:focus-visible,.stage:focus-visible{outline:2px solid var(--accent);outline-offset:2px}\n.ctrl{border:1px solid #666954;padding:0 9px;min-height:36px;min-width:36px;background:#fffcf6}\n.ctrl:hover{background:#e6dcc8}\n.tile{padding:0;background:#d5ccbb;display:block;position:relative;min-width:0;overflow:hidden}\n.tile img{width:100%;height:100%;display:block;object-fit:cover;pointer-events:none}\n.counter{font-variant-numeric:tabular-nums;letter-spacing:.06em;font-family:monospace;color:#554a42}\n.empty{padding:1.5rem}\n.dialog{border:1px solid #5f6254;padding:12px;background:#f6f1e7;color:#252923;width:min(86vw,760px);max-height:90vh}\n.dialog img{display:block;width:100%;height:min(65vh,650px);object-fit:contain;background:#e1dbcf}\n.dialog::backdrop{background:#22251eb0}.dialog-top{display:flex;align-items:center;justify-content:space-between;gap:10px;padding-bottom:8px}\n@media(prefers-reduced-motion:reduce){*,*::before,*::after{animation:none!important;transition:none!important;scroll-behavior:auto!important}}\n\n.shell{--paper:#f3f0e8}.stage{display:flex;overflow-x:auto;overflow-y:hidden;scroll-snap-type:x mandatory;scrollbar-width:none;touch-action:pan-x pan-y;overscroll-behavior-inline:contain;gap:8px;padding-inline:12.5%}\n.stage::-webkit-scrollbar{display:none}\n.tile{flex:0 0 100%;scroll-snap-align:center;height:clamp(210px,31vw,415px);border:1px solid #79796d;border-radius:3px}\n.tile img{object-fit:cover}.tile:focus-visible{outline-offset:-4px}\n@container(max-width:480px){.stage{padding-inline:7%}}\n";
const el=(tag,name='',value='')=>Object.assign(document.createElement(tag),{className:name,textContent:value});
const clamp=(n,l,h)=>Math.max(l,Math.min(h,n));
const wrap=(n,size)=>((n%size)+size)%size;
const text=(v,f='')=>typeof v==='string'&&v.trim()?v:f;
export function mount(host,photos=[],{mode='showcase',autoplay=false}={}){
 const outer=el('div','fieldplate-study');host.replaceChildren(outer);
 const dom=outer.attachShadow({mode:'open'});
 const style=el('style','',CSS), shell=el('section','shell'), stage=el('div','stage'), foot=el('div','foot'), desc=el('span','desc');
 shell.dataset.mode=mode==='full'?'full':'showcase';
 shell.setAttribute('aria-label',NAME);
 stage.tabIndex=0; stage.setAttribute('aria-label',NAME+' images');
 desc.setAttribute('aria-live','polite');
 const abort=new AbortController(), signal=abort.signal;
 const on=(n,t,f,o={})=>n.addEventListener(t,f,{...o,signal});
 const rm=window.matchMedia('(prefers-reduced-motion: reduce)');
 const safe=Array.isArray(photos)?photos.filter(p=>p&&typeof p.src==='string').slice(0,100):[];
 const makeTile=(p,i,name='tile')=>{
  const b=el('button',name);b.type='button';b.setAttribute('aria-label',text(p.title,'Image '+(i+1)));
  const image=el('img');image.alt=text(p.alt);image.draggable=false;image.decoding='async';
  image.src=p.src;b.append(image);return b;
 };
 const control=(name,value,handler)=>{const b=el('button','ctrl',value);b.type='button';b.setAttribute('aria-label',name);on(b,'click',handler);return b};
 let dead=false,busy=false,inView=false,timer=0,observer;
 const stop=()=>{busy=true;clearInterval(timer);timer=0;desc.setAttribute('aria-live','polite')};
 for(const type of ['pointerdown','keydown','focusin'])on(shell,type,stop,{capture:true});
 let teardown=()=>{};
 const cleanup=()=>{if(dead)return;dead=true;clearInterval(timer);observer?.disconnect();abort.abort();teardown();outer.remove()};
 dom.append(style,shell);shell.append(stage,foot);
 if(!safe.length){stage.append(el('p','empty','No photos available.'));return cleanup}
 const engage=fn=>{stop();fn()};
 const schedule=advance=>{
  if(!autoplay||typeof IntersectionObserver!=='function')return;
  const adjust=()=>{
   clearInterval(timer);
   if(!busy&&inView&&!rm.matches&&!document.hidden&&safe.length>1){
    desc.setAttribute('aria-live','off');timer=setInterval(()=>{if(!shell.matches(':hover,:focus-within'))advance()},3200);
   }else desc.setAttribute('aria-live','polite');
  };
  observer=new IntersectionObserver(([e])=>{inView=e.isIntersecting&&e.intersectionRatio>=.3;adjust()},{threshold:[0,.3]});
  observer.observe(shell);on(document,'visibilitychange',adjust);on(rm,'change',adjust);
 };
 function navKeys(e,advance){if(['ArrowLeft','ArrowRight','Home','End'].includes(e.key)){e.preventDefault();advance(e.key)}}
 function pan(target,callback){
  let data=null,mute=0;
  on(target,'pointerdown',e=>{if(e.isPrimary&&e.button===0)data={id:e.pointerId,x:e.clientX,y:e.clientY,held:false}});
  on(target,'pointermove',e=>{if(!data||data.id!==e.pointerId||data.held)return;const x=e.clientX-data.x,y=e.clientY-data.y;if(Math.abs(x)>12&&Math.abs(x)>Math.abs(y)*1.2){data.held=true;target.setPointerCapture(e.pointerId)}});
  on(target,'pointerup',e=>{if(!data||data.id!==e.pointerId)return;const dx=e.clientX-data.x;if(data.held){mute=performance.now()+360;if(Math.abs(dx)>28)callback(Math.sign(-dx))}data=null});
  on(target,'pointercancel',()=>{data=null});
  return e=>e.detail&&performance.now()<mute;
 }
 function preview(p,from){
  const d=el('dialog','dialog'), image=el('img'), top=el('div','dialog-top');
  image.src=p.src;image.alt=text(p.alt);const title=el('strong','',text(p.title,'Selected image'));top.append(title,control('Close image','×',()=>d.close()));d.append(top,image);shell.append(d);
  on(d,'close',()=>{d.remove();if(from?.isConnected)from.focus({preventScroll:true})});d.showModal();
 }
 
 let current=0,pointer,queued=0;const status=el('span','counter');
 const tiles=safe.map((p,i)=>{const b=makeTile(p,i);stage.append(b);on(b,'click',()=>preview(p,b));return b});
 function paint(i){const changed=i!==current;current=i;tiles.forEach((b,j)=>b.setAttribute('aria-current',String(j===i)));if(changed||!desc.textContent){desc.textContent=text(safe[i].title);status.textContent=(i+1)+' / '+safe.length}}
 function go(i,smooth=true){i=wrap(i,safe.length);const b=tiles[i];const x=b.getBoundingClientRect().left-stage.getBoundingClientRect().left+stage.scrollLeft+b.offsetWidth/2-stage.clientWidth/2;stage.scrollTo({left:x,behavior:smooth&&!rm.matches?'smooth':'instant'});paint(i)}
 on(stage,'scroll',()=>{if(queued)return;queued=requestAnimationFrame(()=>{queued=0;const c=stage.getBoundingClientRect().left+stage.clientWidth/2;let best=Infinity,index=current;tiles.forEach((b,i)=>{const r=b.getBoundingClientRect(),d=Math.abs(r.left+r.width/2-c);if(d<best){best=d;index=i}});paint(index)})},{passive:true});
 on(stage,'pointerdown',e=>{if(e.pointerType==='mouse'&&e.button===0)pointer=e.clientX});
 on(stage,'pointerup',e=>{if(pointer!=null&&Math.abs(pointer-e.clientX)>35)go(current+Math.sign(pointer-e.clientX));pointer=null});
 on(stage,'pointercancel',()=>{pointer=null});
 on(stage,'keydown',e=>navKeys(e,k=>go(k==='Home'?0:k==='End'?safe.length-1:current+(k==='ArrowLeft'?-1:1))));
 foot.append(desc,status,control('Previous slide','←',()=>go(current-1)),control('Next slide','→',()=>go(current+1)));
 paint(0);go(0,false);schedule(()=>go(current+1));teardown=()=>cancelAnimationFrame(queued);

 return cleanup;
}


// Declarative Web Component adapter. The mount API remains available for programmatic use.
const FieldplateHostTag = "fp-swipe-gallery";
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

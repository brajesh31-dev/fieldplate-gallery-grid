// Independent dependency-free component.
const NAME="Asymmetrical Grid";
const CSS="\n:host{display:block;font:500 13px/1.4 system-ui,sans-serif;color:#2d2d28}\n*,*::before,*::after{box-sizing:border-box}\n.shell{--paper:#f6f1e7;--ink:#252923;--line:#aca799;--accent:#9b3f2c;padding:clamp(9px,2vw,16px);background:var(--paper);color:var(--ink);min-width:0;overflow:hidden;isolation:isolate;container-type:inline-size}\n.shell[data-mode=full]{max-width:1500px;margin-inline:auto}\n.stage{position:relative;min-width:0;touch-action:pan-y;user-select:none}\n.foot{display:flex;align-items:center;justify-content:space-between;gap:7px;min-height:45px;padding-top:9px;border-top:1px solid var(--line);margin-top:8px;flex-wrap:wrap}\n.desc{min-width:0;flex:1 1 190px;font-size:.78rem;letter-spacing:.015em}\nbutton{font:inherit;color:inherit;border:0;background:none;cursor:pointer}\nbutton:focus-visible,.stage:focus-visible{outline:2px solid var(--accent);outline-offset:2px}\n.ctrl{border:1px solid #666954;padding:0 9px;min-height:36px;min-width:36px;background:#fffcf6}\n.ctrl:hover{background:#e6dcc8}\n.tile{padding:0;background:#d5ccbb;display:block;position:relative;min-width:0;overflow:hidden}\n.tile img{width:100%;height:100%;display:block;object-fit:cover;pointer-events:none}\n.counter{font-variant-numeric:tabular-nums;letter-spacing:.06em;font-family:monospace;color:#554a42}\n.empty{padding:1.5rem}\n.dialog{border:1px solid #5f6254;padding:12px;background:#f6f1e7;color:#252923;width:min(86vw,760px);max-height:90vh}\n.dialog img{display:block;width:100%;height:min(65vh,650px);object-fit:contain;background:#e1dbcf}\n.dialog::backdrop{background:#22251eb0}.dialog-top{display:flex;align-items:center;justify-content:space-between;gap:10px;padding-bottom:8px}\n@media(prefers-reduced-motion:reduce){*,*::before,*::after{animation:none!important;transition:none!important;scroll-behavior:auto!important}}\n\n.shell{--paper:#f8f3e8}.stage{display:grid;gap:6px;grid-template-columns:1.65fr 1fr 1fr;grid-template-rows:repeat(2,clamp(96px,14vw,205px))}\n.tile{min-width:0;overflow:hidden}.tile.lead{grid-column:1;grid-row:span 2}.tile img{transition:transform .4s}.tile:hover img,.tile:focus-visible img{transform:scale(1.07)}\n.badge{position:absolute;bottom:0;left:0;padding:5px 8px;background:#fff9e8;font:700 11px monospace;color:#334030}\n@container(max-width:480px){.stage{grid-template-columns:1.4fr 1fr;grid-template-rows:repeat(2,90px)}.tile:nth-child(n+4){display:none}}\n\n.demo-inset{position:absolute;inset:0;pointer-events:none;display:grid;place-items:center;z-index:501;background:#2a30269a;padding:12px;text-align:center}.demo-inset img{width:auto;height:auto;max-width:90%;max-height:78%;object-fit:contain;box-shadow:0 8px 35px #10110c65}.demo-note{position:absolute;bottom:5%;left:50%;transform:translateX(-50%);padding:4px 10px;background:#fbf8ec;color:#242822;white-space:nowrap;font-size:12px}.toolbar{display:flex;gap:5px;margin-bottom:10px}.toolbar .ctrl[aria-pressed=true]{background:#3b4637;color:#fffaf0}.stage{align-items:start;overflow:hidden;padding:7px 4px}.tile:nth-child(2n){margin-top:8px;height:calc(100% - 8px)}.tile:nth-child(3n){transform:translateY(-4px)}.tile:not(.lead){height:96%}.tile.lead{height:100%}.tile{transition:translate .2s}";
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
 const stop=()=>{busy=true;clearInset();delete shell.dataset.demoMode;clearTimeout(timer);timer=0;desc.setAttribute('aria-live','polite')};
 for(const type of ['pointerdown','keydown','focusin'])on(shell,type,stop,{capture:true});
 let teardown=()=>{};
 const cleanup=()=>{if(dead)return;dead=true;clearInterval(timer);observer?.disconnect();abort.abort();teardown();outer.remove()};
 dom.append(style,shell);shell.append(stage,foot);
 if(!safe.length){stage.append(el('p','empty','No photos available.'));return cleanup}
 const engage=fn=>{stop();fn()};
 let resetAuto=()=>{};
 const schedule=sequence=>{
  if(!autoplay||mode==='full'||typeof IntersectionObserver!=='function'||safe.length<2)return;
  let step=0;
  const eligible=()=>!dead&&!busy&&inView&&!rm.matches&&!document.hidden;
  const sync=()=>{
   clearTimeout(timer);timer=0;
   if(!eligible()){desc.setAttribute('aria-live','polite');return}
   desc.setAttribute('aria-live','off');
   const [wait,act]=sequence[step];
   timer=setTimeout(()=>{if(!eligible())return;step=(step+1)%sequence.length;act();sync()},wait);
  };
  observer=new IntersectionObserver(([e])=>{inView=e.isIntersecting&&e.intersectionRatio>=.3;sync()},{threshold:[0,.3]});
  observer.observe(shell);on(document,'visibilitychange',sync);
  on(rm,'change',()=>{if(rm.matches&&!busy){step=0;resetAuto()}sync()});
 };
 function inset(p){
  if(!p)return;
  const front=el('div','demo-inset');front.setAttribute('aria-hidden','true');
  const picture=el('img'); picture.src=p.src;picture.alt='';
  front.append(picture,el('span','demo-note',text(p.title,'Detail preview')));
  stage.append(front);
 }
 function clearInset(){stage.querySelector('.demo-inset')?.remove()}
 on(shell,'wheel',stop,{capture:true,passive:true});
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
 
 let current=0;let filter=null;const toolbar=el('div','toolbar');stage.before(toolbar);const kinds=[null,...new Set(safe.map(x=>x.category||'Archive'))].slice(0,4);const pills=kinds.map(k=>control(k||'All photos',k||'All',()=>apply(k)));toolbar.append(...pills);
 function apply(k){filter=k;const first=safe.findIndex(x=>!k||(x.category||'Archive')===k);current=Math.max(0,first);pills.forEach((b,i)=>b.setAttribute('aria-pressed',String(k===kinds[i])));render()}
 function render(focus=false){const selected=safe[current];const ids=[current,...safe.map((_,i)=>i).filter(i=>i!==current&&(!filter||(safe[i].category||'Archive')===filter))].slice(0,5);const live=[];
 ids.forEach((i,j)=>{const p=safe[i],b=makeTile(p,i,'tile'+(j?'':' lead'));b.setAttribute('aria-current',String(j===0));if(!j)b.append(el('span','badge','FEATURED'));on(b,'click',()=>{if(i===current)preview(p,b);else{current=i;render(true)}});live.push(b)});
 stage.replaceChildren(...live);desc.textContent=text(selected.title)+(selected.place?' / '+selected.place:'');if(focus)live[0]?.focus({preventScroll:true});
 }
 function next(k){const ids=safe.map((_,i)=>i).filter(i=>!filter||(safe[i].category||'Archive')===filter);current=ids[wrap(ids.indexOf(current)+k,ids.length)];render()}
 on(stage,'keydown',e=>navKeys(e,k=>{current=k==='Home'?0:k==='End'?safe.length-1:wrap(current+(k==='ArrowLeft'?-1:1),safe.length);render(true)}));
 foot.append(desc,control('Feature previous photo','←',()=>next(-1)),control('Feature next photo','→',()=>next(1)));apply(null);resetAuto=()=>{clearInset();apply(null)};
 on(stage,'pointermove',e=>{if(rm.matches||e.pointerType!=='mouse')return;const x=(e.clientX-stage.getBoundingClientRect().left)/stage.clientWidth-.5;stage.querySelectorAll('.tile').forEach((b,i)=>{b.style.translate=(x*(i%2?-1:1)*7)+'px 0'})});
 schedule([[950,()=>{kinds.length>2?apply(kinds[2]):next(1)}],[1050,()=>inset(safe[current])],[1080,()=>{clearInset();apply(null);next(2)}],[1350,resetAuto]]);

 return cleanup;
}


// Declarative Web Component adapter. The mount API remains available for programmatic use.
const FieldplateHostTag = "fp-asymmetrical-grid";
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

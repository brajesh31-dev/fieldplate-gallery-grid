// Independent dependency-free component.
const NAME="Motion Index Gallery";
const CSS="\n:host{display:block;font:500 13px/1.4 system-ui,sans-serif;color:#2d2d28}\n*,*::before,*::after{box-sizing:border-box}\n.shell{--paper:#f6f1e7;--ink:#252923;--line:#aca799;--accent:#9b3f2c;padding:clamp(9px,2vw,16px);background:var(--paper);color:var(--ink);min-width:0;overflow:hidden;isolation:isolate;container-type:inline-size}\n.shell[data-mode=full]{max-width:1500px;margin-inline:auto}\n.stage{position:relative;min-width:0;touch-action:pan-y;user-select:none}\n.foot{display:flex;align-items:center;justify-content:space-between;gap:7px;min-height:45px;padding-top:9px;border-top:1px solid var(--line);margin-top:8px;flex-wrap:wrap}\n.desc{min-width:0;flex:1 1 190px;font-size:.78rem;letter-spacing:.015em}\nbutton{font:inherit;color:inherit;border:0;background:none;cursor:pointer}\nbutton:focus-visible,.stage:focus-visible{outline:2px solid var(--accent);outline-offset:2px}\n.ctrl{border:1px solid #666954;padding:0 9px;min-height:36px;min-width:36px;background:#fffcf6}\n.ctrl:hover{background:#e6dcc8}\n.tile{padding:0;background:#d5ccbb;display:block;position:relative;min-width:0;overflow:hidden}\n.tile img{width:100%;height:100%;display:block;object-fit:cover;pointer-events:none}\n.counter{font-variant-numeric:tabular-nums;letter-spacing:.06em;font-family:monospace;color:#554a42}\n.empty{padding:1.5rem}\n.dialog{border:1px solid #5f6254;padding:12px;background:#f6f1e7;color:#252923;width:min(86vw,760px);max-height:90vh}\n.dialog img{display:block;width:100%;height:min(65vh,650px);object-fit:contain;background:#e1dbcf}\n.dialog::backdrop{background:#22251eb0}.dialog-top{display:flex;align-items:center;justify-content:space-between;gap:10px;padding-bottom:8px}\n@media(prefers-reduced-motion:reduce){*,*::before,*::after{animation:none!important;transition:none!important;scroll-behavior:auto!important}}\n\n.shell{--paper:#f8f5ec}.stage{display:grid;grid-template-columns:1fr minmax(130px,.67fr);gap:10px;height:clamp(230px,30vw,445px)}\n.img-panel{width:100%;height:100%;border:1px solid #989382}.index{overflow:auto;min-width:0}.row{width:100%;display:grid;grid-template-columns:auto 1fr;gap:8px;text-align:left;padding:8px 3px;border-bottom:1px solid #c5c2b1;font-size:12px}.row[aria-current=true]{color:#843723;background:#efe5d3}\n.seq{font:11px monospace;color:#625546;padding-top:2px}.caption{overflow:hidden;text-overflow:ellipsis}.chip{font-size:10px;display:block;color:#65574b}\n.filters{display:flex;gap:5px;flex-wrap:wrap;align-items:center}.filters label{display:flex;gap:4px;align-items:center}.filters select{color:inherit;border:1px solid #96937f;padding:5px;background:#fbf8ef;max-width:125px;font:inherit}\n@container(max-width:470px){.stage{grid-template-columns:1fr .7fr}.row{gap:3px;padding:6px 2px}}\n\n.demo-inset{position:absolute;inset:0;pointer-events:none;display:grid;place-items:center;z-index:501;background:#2a30269a;padding:12px;text-align:center}.demo-inset img{width:auto;height:auto;max-width:90%;max-height:78%;object-fit:contain;box-shadow:0 8px 35px #10110c65}.demo-note{position:absolute;bottom:5%;left:50%;transform:translateX(-50%);padding:4px 10px;background:#fbf8ec;color:#242822;white-space:nowrap;font-size:12px}.stage{display:grid;grid-template-columns:1fr;grid-template-rows:minmax(140px,1fr) 47px;gap:7px}.panel{min-height:0}.index{display:flex;gap:5px;overflow-x:auto;overflow-y:hidden}.row{width:80px;flex:0 0 80px;padding:1px;min-width:0;border:1px solid #a19c89;display:block}.row img{width:100%;height:100%;object-fit:cover}.row[aria-current=true]{border:2px solid #843723}.index{scrollbar-width:thin}";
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
 
 const panel=el('div','panel'), list=el('div','index');stage.append(panel,list);
 const toolbar=el('div','filters');const group=el('select'),sort=el('select');toolbar.append(el('label','','Set '),el('label','','Order '));toolbar.children[0].append(group);toolbar.children[1].append(sort);
 const values=['All',...new Set(safe.map(p=>text(p.category)).filter(Boolean))];values.forEach(v=>group.append(new Option(v,v)));
 for(const [n,label] of [['default','Sequence'],['title','Title A–Z'],['date','Newest first']])sort.append(new Option(label,n));
 const dated=p=>{if(!p.date)return 0;const t=Date.parse(p.date);return Number.isFinite(t)?t:0};
 const hasDates=safe.some(dated);if(!hasDates){sort.options[2].disabled=true;sort.options[2].textContent='Newest first (no dates)'}
 let filtered=[],index=0;
 function refilter(){filtered=safe.filter(p=>group.value==='All'||p.category===group.value);if(sort.value==='title')filtered.sort((a,b)=>text(a.title).localeCompare(text(b.title)));if(sort.value==='date')filtered.sort((a,b)=>dated(b)-dated(a));index=0;render()}
 function render(focus=false){
 const p=filtered[index];if(!p){panel.replaceChildren();list.replaceChildren();desc.textContent='No matching photos';return}
 const img=makeTile(p,index,'tile img-panel');on(img,'click',()=>preview(p,img));panel.replaceChildren(img);
 const rows=filtered.map((x,i)=>{const b=el('button','row');b.type='button';b.setAttribute('aria-current',String(i===index));const t=el('span','caption',text(x.title,'Untitled'));t.append(el('span','chip',[x.place,x.date].filter(Boolean).join(' / ')));b.append(makeTile(x,i).firstChild);b.setAttribute('aria-label',text(x.title,'Photo '+(i+1)));on(b,'click',()=>{index=i;render(true)});return b});
 list.replaceChildren(...rows);desc.textContent=filtered.length+' photos · '+text(p.title);if(focus)rows[index]?.focus({preventScroll:true});
 }
 const step=(delta,focus=false)=>{if(!filtered.length)return;index=wrap(index+delta,filtered.length);render(focus)};
 on(group,'change',refilter);on(sort,'change',refilter);on(stage,'keydown',e=>navKeys(e,k=>{if(k==='Home'||k==='End'){index=k==='Home'?0:filtered.length-1;render(true)}else step(k==='ArrowLeft'?-1:1,true)}));
 foot.append(desc,toolbar,control('Previous indexed image','←',()=>step(-1)),control('Next indexed image','→',()=>step(1)));refilter();resetAuto=()=>{clearInset();group.value='All';sort.value='default';refilter()};
 schedule([[970,()=>step(1)],[1050,()=>{if(values.length>1){group.value=values[1];refilter()}else step(2)}],[1100,()=>{sort.value='title';refilter();if(filtered.length>1)step(1)}],[1200,resetAuto]]);

 return cleanup;
}


// Declarative Web Component adapter. The mount API remains available for programmatic use.
const FieldplateHostTag = "fp-motion-index-gallery";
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

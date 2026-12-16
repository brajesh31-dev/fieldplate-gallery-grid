// Independent dependency-free component.
const NAME="Contact Sheet Pro";
const CSS="\n:host{display:block;font:500 13px/1.4 system-ui,sans-serif;color:#2d2d28}\n*,*::before,*::after{box-sizing:border-box}\n.shell{--paper:#f6f1e7;--ink:#252923;--line:#aca799;--accent:#9b3f2c;padding:clamp(9px,2vw,16px);background:var(--paper);color:var(--ink);min-width:0;overflow:hidden;isolation:isolate;container-type:inline-size}\n.shell[data-mode=full]{max-width:1500px;margin-inline:auto}\n.stage{position:relative;min-width:0;touch-action:pan-y;user-select:none}\n.foot{display:flex;align-items:center;justify-content:space-between;gap:7px;min-height:45px;padding-top:9px;border-top:1px solid var(--line);margin-top:8px;flex-wrap:wrap}\n.desc{min-width:0;flex:1 1 190px;font-size:.78rem;letter-spacing:.015em}\nbutton{font:inherit;color:inherit;border:0;background:none;cursor:pointer}\nbutton:focus-visible,.stage:focus-visible{outline:2px solid var(--accent);outline-offset:2px}\n.ctrl{border:1px solid #666954;padding:0 9px;min-height:36px;min-width:36px;background:#fffcf6}\n.ctrl:hover{background:#e6dcc8}\n.tile{padding:0;background:#d5ccbb;display:block;position:relative;min-width:0;overflow:hidden}\n.tile img{width:100%;height:100%;display:block;object-fit:cover;pointer-events:none}\n.counter{font-variant-numeric:tabular-nums;letter-spacing:.06em;font-family:monospace;color:#554a42}\n.empty{padding:1.5rem}\n.dialog{border:1px solid #5f6254;padding:12px;background:#f6f1e7;color:#252923;width:min(86vw,760px);max-height:90vh}\n.dialog img{display:block;width:100%;height:min(65vh,650px);object-fit:contain;background:#e1dbcf}\n.dialog::backdrop{background:#22251eb0}.dialog-top{display:flex;align-items:center;justify-content:space-between;gap:10px;padding-bottom:8px}\n@media(prefers-reduced-motion:reduce){*,*::before,*::after{animation:none!important;transition:none!important;scroll-behavior:auto!important}}\n\n.shell{--paper:#f3eee1}.stage{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:7px;min-height:200px}\n.frame{display:grid;grid-template-rows:1fr auto;gap:3px;min-width:0}.tile{height:clamp(71px,12vw,155px);width:100%;border:1px solid #88836a;outline-offset:-3px}.tile:hover img{filter:brightness(1.12)}.keyline{display:flex;align-items:center;justify-content:space-between;gap:3px;font:700 10px monospace}.star{font:16px system-ui;color:#746359;padding:1px 5px;min-height:28px;min-width:32px;border:1px solid #989279}.star[aria-pressed=true]{background:#873d2c;color:#fff}\n@container(max-width:450px){.stage{grid-template-columns:repeat(2,minmax(0,1fr))}}\n\n.demo-inset{position:absolute;inset:0;pointer-events:none;display:grid;place-items:center;z-index:501;background:#2a30269a;padding:12px;text-align:center}.demo-inset img{width:auto;height:auto;max-width:90%;max-height:78%;object-fit:contain;box-shadow:0 8px 35px #10110c65}.demo-note{position:absolute;bottom:5%;left:50%;transform:translateX(-50%);padding:4px 10px;background:#fbf8ec;color:#242822;white-space:nowrap;font-size:12px}.stage{display:grid;grid-template-rows:minmax(155px,1fr) 51px;grid-template-columns:1fr;min-height:clamp(230px,32vw,415px);gap:7px}.hero{position:relative;min-height:0;display:grid;align-items:center}.hero>.tile{position:absolute;inset:0;width:100%;height:100%;border:1px solid #aea48f}.hero .ctrl{z-index:1;border-radius:50%;position:absolute;top:50%;transform:translateY(-50%);left:9px;box-shadow:0px 1px 6px #332e2450}.hero .ctrl:nth-last-child(2){left:auto;right:9px}.hero .ctrl:last-child{top:8px;right:9px;left:auto;transform:none;border-radius:6px}.thumbs{display:flex;gap:6px;overflow:auto}.frame{display:block;width:70px;flex:0 0 70px;position:relative;height:49px}.frame .tile{height:49px}.frame .tile[aria-current=true]{border:2px solid #873d2c}.keyline{display:block;position:absolute;right:2px;bottom:2px}.keyline>span{display:none}.star{background:#fbf8ef;min-height:21px;min-width:23px;font-size:12px;padding:1px}.shell[data-demo-mode=zoom] .demo-inset img{scale:1.25;transition:scale .42s}";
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
 
 const marks=new Set();const size=6;const pageCount=Math.ceil(safe.length/size);let page=0;let active=0;
 function render(focus=false){const items=safe.slice(page*size,(page+1)*size);active=clamp(active,0,items.length-1);const links=[];
 const hero=el('div','hero'), thumbs=el('div','thumbs');const photo=items[active];const main=makeTile(photo,active);on(main,'click',()=>preview(photo,main));hero.append(main,control('Previous product photo','←',()=>photoStep(-1)),control('Next product photo','→',()=>photoStep(1)),control('Expand image','⤢',()=>preview(photo,main))); stage.replaceChildren(hero,thumbs);thumbs.append(...items.map((p,i)=>{const key=String(page*size+i), frame=el('div','frame'), b=makeTile(p,i), stripe=el('div','keyline'), star=el('button','star',marks.has(key)?'★':'☆');b.setAttribute('aria-current',String(i===active));b.tabIndex=i===active?0:-1;links.push(b);on(b,'click',()=>{active=i;render(true)});star.type='button';star.setAttribute('aria-label','Shortlist '+text(p.title,'photo '+key));star.setAttribute('aria-pressed',String(marks.has(key)));on(star,'click',()=>{marks.has(key)?marks.delete(key):marks.add(key);star.textContent=marks.has(key)?'★':'☆';star.setAttribute('aria-pressed',String(marks.has(key)));status()});stripe.append(el('span','','FRAME '+String(page*size+i+1).padStart(2,'0')),star);frame.append(b,stripe);return frame}));
 status();if(focus)links[active]?.focus({preventScroll:true});
 }
 function status(){desc.textContent='Sheet '+(page+1)+' / '+pageCount+' · Frame '+(page*size+active+1)+' / '+safe.length+' · '+marks.size+' shortlisted'}
 function photoStep(d){const k=wrap(page*size+active+d,safe.length);page=Math.floor(k/size);active=k%size;render()}
 function step(d){if(pageCount>1){page=wrap(page+d,pageCount);active=0}else active=wrap(active+d,safe.length);render()}
 pageCount>1&&foot.setAttribute('aria-label','Sheet navigation');
 foot.append(desc,control('Previous sheet or frame','←',()=>step(-1)),control('Next sheet or frame','→',()=>step(1)));on(stage,'keydown',e=>{if(e.key==='PageUp'||e.key==='PageDown'){e.preventDefault();step(e.key==='PageDown'?1:-1);return}navKeys(e,k=>{const count=Math.min(size,safe.length-page*size);active=k==='Home'?0:k==='End'?count-1:wrap(active+(k==='ArrowLeft'?-1:1),count);render(true)})});
 render();resetAuto=()=>{clearInset();delete shell.dataset.demoMode;page=0;active=0;render()};
 schedule([[950,()=>photoStep(1)],[1000,()=>inset(safe[page*size+active])],[720,()=>{shell.dataset.demoMode='zoom'}],[1150,resetAuto]]);

 return cleanup;
}


// Declarative Web Component adapter. The mount API remains available for programmatic use.
const FieldplateHostTag = "fp-contact-sheet-pro";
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

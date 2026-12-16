// Independent dependency-free component.
const NAME="Swipe Gallery";
const CSS="\n:host{display:block;font:500 13px/1.4 system-ui,sans-serif;color:#2d2d28}\n*,*::before,*::after{box-sizing:border-box}\n.shell{--paper:#f6f1e7;--ink:#252923;--line:#aca799;--accent:#9b3f2c;padding:clamp(9px,2vw,16px);background:var(--paper);color:var(--ink);min-width:0;overflow:hidden;isolation:isolate;container-type:inline-size}\n.shell[data-mode=full]{max-width:1500px;margin-inline:auto}\n.stage{position:relative;min-width:0;touch-action:pan-y;user-select:none}\n.foot{display:flex;align-items:center;justify-content:space-between;gap:7px;min-height:45px;padding-top:9px;border-top:1px solid var(--line);margin-top:8px;flex-wrap:wrap}\n.desc{min-width:0;flex:1 1 190px;font-size:.78rem;letter-spacing:.015em}\nbutton{font:inherit;color:inherit;border:0;background:none;cursor:pointer}\nbutton:focus-visible,.stage:focus-visible{outline:2px solid var(--accent);outline-offset:2px}\n.ctrl{border:1px solid #666954;padding:0 9px;min-height:36px;min-width:36px;background:#fffcf6}\n.ctrl:hover{background:#e6dcc8}\n.tile{padding:0;background:#d5ccbb;display:block;position:relative;min-width:0;overflow:hidden}\n.tile img{width:100%;height:100%;display:block;object-fit:cover;pointer-events:none}\n.counter{font-variant-numeric:tabular-nums;letter-spacing:.06em;font-family:monospace;color:#554a42}\n.empty{padding:1.5rem}\n.dialog{border:1px solid #5f6254;padding:12px;background:#f6f1e7;color:#252923;width:min(86vw,760px);max-height:90vh}\n.dialog img{display:block;width:100%;height:min(65vh,650px);object-fit:contain;background:#e1dbcf}\n.dialog::backdrop{background:#22251eb0}.dialog-top{display:flex;align-items:center;justify-content:space-between;gap:10px;padding-bottom:8px}\n@media(prefers-reduced-motion:reduce){*,*::before,*::after{animation:none!important;transition:none!important;scroll-behavior:auto!important}}\n\n.shell{--paper:#f3f0e8;padding-inline:0}.stage{height:clamp(220px,32vw,435px);overflow:hidden;touch-action:pan-y;cursor:grab}.stage.dragging{cursor:grabbing}\n.tile{position:absolute;left:50%;top:50%;background:#a69d8d;overflow:visible;display:block;will-change:transform,width,height;cursor:inherit;border-radius:2px}\n.tile img{position:absolute;inset:0;border-radius:inherit;object-fit:cover}\n.film-name{position:absolute;top:100%;left:0;white-space:nowrap;font-size:9px;line-height:13px;color:#413d35;opacity:var(--caption,0);pointer-events:none}\n.foot{margin-inline:14px}\n.demo-inset{position:absolute;inset:0;pointer-events:none;display:grid;place-items:center;z-index:501;background:#2a30269a;padding:12px;text-align:center}.demo-inset img{width:auto;height:auto;max-width:90%;max-height:78%;object-fit:contain;box-shadow:0 8px 35px #10110c65}.demo-note{position:absolute;bottom:5%;left:50%;transform:translateX(-50%);padding:4px 10px;background:#fbf8ec;color:#242822;white-space:nowrap;font-size:12px}";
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
 
 let current=0,pos=0,goal=0,frame=0,drag=null,mute=0;
 const count=safe.length,status=el('span','counter');
 const span=count*Math.ceil(9/count),slots=Array.from({length:span},(_,i)=>{
  const index=i%count,p=safe[index],b=makeTile(p,index);b.append(el('span','film-name',text(p.title)));stage.append(b);
  on(b,'click',e=>{if(e.detail&&performance.now()<mute)return;if(wrap(current,span)===i)preview(p,b);else go(Math.round(pos)+delta(i,Math.round(pos)))});return b;
 });
 const delta=(i,c)=>wrap(i-c+span/2,span)-span/2;
 function shape(distance){return .39+.61*Math.exp(-Math.pow(Math.abs(distance)/1.58,2))}
 function draw(){
  const w=stage.clientWidth,h=stage.clientHeight;if(!w||!h)return;
  const tall=Math.min(h*.62,w*.31), wide=tall*.71, gap=Math.max(4,w*.006);
  const size=d=>wide*shape(d);
  const center=d=>{const a=Math.abs(d);let x=0;for(let p=0;p<a;p+=1){const q=Math.min(a,p+1);x+=(q-p)*(size(p)/2+size(q)/2+gap)}return Math.sign(d)*x};
  slots.forEach((b,i)=>{const d=delta(i,pos),weight=shape(d),active=wrap(current,span)===i,visible=Math.abs(center(d))<w*.5+wide;
   b.style.width=wide*weight+'px';b.style.height=tall*weight+'px';b.style.transform='translate(-50%,-50%) translateX('+center(d)+'px)';
   b.style.setProperty('--caption',String(Math.max(0,1-Math.abs(d)*.44)));b.style.visibility=visible?'visible':'hidden';
   b.style.opacity=String(.67+.33*weight);b.tabIndex=active?0:-1;b.setAttribute('aria-current',String(active));b.setAttribute('aria-hidden',String(!visible&&!active));
  });
 }
 function selected(n){current=Math.round(n);const i=wrap(current,span)%count;desc.textContent=text(safe[i].title);status.textContent=(i+1)+' / '+count;}
 function go(n,smooth=true){goal=n;selected(n);cancelAnimationFrame(frame);if(!smooth||rm.matches){pos=n;draw();return}function loop(){pos+=(goal-pos)*.19;if(Math.abs(goal-pos)<.008){pos=goal;draw();frame=0;return}draw();frame=requestAnimationFrame(loop)}frame=requestAnimationFrame(loop)}
 function stride(){return Math.max(60,Math.min(stage.clientHeight*.5,stage.clientWidth*.20))}
 on(stage,'pointerdown',e=>{if(e.button!==0||!e.isPrimary)return;drag={id:e.pointerId,x:e.clientX,y:e.clientY,origin:pos,active:false}});
 on(stage,'pointermove',e=>{if(!drag||e.pointerId!==drag.id)return;const dx=e.clientX-drag.x;if(!drag.active){if(Math.abs(dx)<9||Math.abs(dx)<Math.abs(e.clientY-drag.y))return;drag.active=true;cancelAnimationFrame(frame);stage.setPointerCapture(e.pointerId);stage.classList.add('dragging')}pos=drag.origin-dx/stride();draw()});
 const end=e=>{if(!drag||e.pointerId!==drag.id)return;if(drag.active){mute=performance.now()+350;go(Math.round(pos));stage.classList.remove('dragging')}drag=null};
 on(stage,'pointerup',end);on(stage,'pointercancel',end);
 on(stage,'keydown',e=>navKeys(e,k=>go(k==='Home'?0:k==='End'?count-1:current+(k==='ArrowLeft'?-1:1))));
 foot.append(desc,status,control('Previous slide','←',()=>go(current-1)),control('Next slide','→',()=>go(current+1)));
 const resize=new ResizeObserver(draw);resize.observe(stage);
 selected(0);draw();
 resetAuto=()=>{clearInset();go(0)};
 schedule([[700,()=>go(1)],[880,()=>go(3)],[920,()=>go(1)],[1050,()=>inset(safe[wrap(current,span)%count])],[1280,resetAuto]]);
 teardown=()=>{resize.disconnect();cancelAnimationFrame(frame)};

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

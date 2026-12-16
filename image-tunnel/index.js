const NAME="Image Tunnel";
const CSS="\n:host{display:block;color:#262622;background:#f6f1e7;font:14px/1.45 system-ui}\n*{box-sizing:border-box}button{font:inherit;color:inherit;cursor:pointer}button:focus-visible,input:focus-visible{outline:2px solid #9c3e29;outline-offset:3px}\n.stage{position:relative;isolation:isolate;min-height:360px;overflow:hidden;display:grid;place-items:center;padding:20px;background:radial-gradient(ellipse at 48% 36%,#fcf8ec,#e8e2d3);touch-action:pan-y}\n.full .stage{min-height:calc(100svh - 58px)}\nimg{display:block;object-fit:cover;width:100%;height:100%;background:#c4c4b4}\nnav{min-height:56px;display:flex;align-items:center;gap:7px;border-top:1px solid #423d343f;padding:7px 12px}\n.status{margin-right:auto;min-width:0;font:17px Georgia,serif}.status small{font:10px monospace;color:#775c4f;letter-spacing:.1em;display:block}\nnav button,.chip{min-height:42px;border:1px solid #827363;background:#faf4e6;border-radius:2px;padding:4px 10px}\nnav button:hover,.chip:hover{background:#ddd0b6}button[disabled]{opacity:.45;cursor:default}\n.note{font:10px/1.5 monospace;letter-spacing:.12em;text-transform:uppercase;color:#625449}\n@media (max-width:550px){.stage{min-height:305px;padding:10px}nav{padding-inline:6px}nav button{padding-inline:7px}}\n@media(prefers-reduced-motion:reduce){*,*::before,*::after{animation-duration:.01ms!important;transition-duration:.01ms!important;scroll-behavior:auto!important}}\n\n.camera{width:min(930px,100%);height:280px;position:relative;perspective:690px;background:conic-gradient(from 45deg at 50% 50%,#d3c1a4 0 25%,#e8d6b1 25% 50%,#d3c1a4 50% 75%,#efe5cb 75%);overflow:hidden;border:1px solid #9f8765}.wall{position:absolute;top:48%;left:50%;transform-style:preserve-3d;width:32%;height:68%;padding:4px;background:#faf3dd;border:1px solid #82674c}.vanish{position:absolute;inset:43% 45%;background:#b19c79}.depth{display:grid;gap:4px;width:min(600px,100%);padding-top:8px}.depth input{width:100%;accent-color:#a64831}\n.wall{transition:transform .55s,filter .55s}.camera{outline:1px solid #8e724b;background:repeating-radial-gradient(ellipse at center,#8f785425 0 2px,transparent 3px 23px),conic-gradient(from 45deg,#d0bd98 0 25%,#ebe0c4 25% 50%,#d0bd98 50% 75%,#f6edd8 75%)}.camera.tilt .wall{rotate:3deg}.camera.tilt .vanish{transform:translateY(13px)}.vanish{transition:transform .5s}.wall img{object-position:center}";

export function mount(host, photos, {mode='showcase',autoplay=false}={}) {
 photos=Array.isArray(photos)?photos.filter(p=>p&&typeof p.src==='string'&&p.src.trim()):[];
 const doc=host.ownerDocument, E=(tag,cls='',txt='')=>{const el=doc.createElement(tag);if(cls)el.className=cls;if(txt)el.textContent=txt;return el};
 const outer=E('div',mode==='full'?'full':'showcase');host.append(outer);const sh=outer.attachShadow({mode:'open'}),style=E('style');style.textContent=CSS;
 if(mode==='full'){const style2=E('style');style2.textContent=':host .stage{min-height:calc(100svh - 58px)}';sh.append(style2)}
 const stage=E('section','stage'),nav=E('nav'),status=E('span','status');status.setAttribute('aria-live','polite');stage.tabIndex=0;stage.setAttribute('aria-label',NAME);sh.append(style,stage,nav);
 if(!photos.length){stage.append(E('p','','No photos available.'));return ()=>outer.remove()}
 const motion=doc.defaultView.matchMedia('(prefers-reduced-motion: reduce)'), wrap=n=>((n%photos.length)+photos.length)%photos.length, photo=(i=index)=>photos[wrap(i)];
 const setImage=(im,p)=>{const next=p.poster||p.src;if(im.getAttribute('src')!==next)im.src=next;im.alt=p.alt||p.title||''};
 const image=p=>{const im=E('img');im.draggable=false;im.decoding='async';setImage(im,p);return im};
 const button=(txt,fn)=>{const b=E('button','',txt);b.type='button';b.setAttribute('aria-label',txt);b.addEventListener('click',fn);return b};
 const announce=()=>status.replaceChildren(E('small','',String(index+1).padStart(2,'0')+' / '+String(photos.length).padStart(2,'0')),E('span','',photo().title||NAME));
 let index=0, engaged=false, visible=false, render=()=>{},release=()=>{}, autoAction=()=>select(index+1,false,false);
 const select=(n,user=true,announceChange=true)=>{if(user){engaged=true;syncAutoplay()}const old=index;index=wrap(n);render(old,n<old?-1:1);status.setAttribute('aria-live',user?'polite':'off');if(announceChange)announce()};
 nav.setAttribute('aria-label',NAME+' navigation');const prev=button('Previous',()=>select(index-1)),next=button('Next',()=>select(index+1));prev.disabled=next.disabled=photos.length<2;nav.append(status,prev,next);

const cam=E('div','camera'),fade=E('div','vanish'),depth=E('label','depth'),slider=E('input');cam.append(fade);slider.type='range';slider.min='0';slider.max=String(photos.length-1);slider.step='1';depth.append(E('span','note','Scene depth'),slider);stage.append(cam,depth);slider.addEventListener('input',()=>select(Number(slider.value)));
const panels=Array.from({length:12},(_,i)=>{const b=button('Advance to plate '+(i+1),()=>select(index+1));b.className='wall';const im=image(photo());b.replaceChildren(im);cam.append(b);return [b,im]});
let travel=[];release=()=>travel.forEach(a=>a.cancel());render=(old,dir)=>{release();travel=[];slider.value=String(index);panels.forEach(([b,im],i)=>{const d=Math.floor(i/4),side=i%4;const x=side===0?-99:side===1?99:0,y=side===2?-89:side===3?89:0;setImage(im,photo(index+d*4+side));b.style.transform='translate(-50%,-50%) translate3d('+x+'%,'+y+'%,'+(-d*240)+'px) '+(side<2?'rotateY('+(side===0?61:-61)+'deg)':'rotateX('+(side===2?57:-57)+'deg)');b.style.zIndex=String(5-d);b.style.filter='brightness('+(1-d*.14)+')';b.tabIndex=d?-1:0;if(old!==index&&!motion.matches&&b.animate){const end=b.style.transform;travel.push(b.animate([{transform:'translateZ('+(dir*125)+'px) '+end,opacity:.55},{transform:end,opacity:1}],{duration:610,easing:'cubic-bezier(.19,.64,.25,1)'}))}});cam.style.setProperty('--travel',String(index%4));};

 stage.addEventListener('keydown',e=>{if(e.target.matches('input'))return;if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();select(index+(e.key==='ArrowLeft'?-1:1))}});
 let touch=null,suppress=0;
 stage.addEventListener('pointerdown',e=>{if(e.button!==0||e.target.matches('input'))return;touch={x:e.clientX,y:e.clientY,id:e.pointerId,moved:false}});
 stage.addEventListener('pointermove',e=>{if(!touch||touch.id!==e.pointerId||touch.moved)return;const x=Math.abs(e.clientX-touch.x),y=Math.abs(e.clientY-touch.y);if(x>10&&x>y){touch.moved=true;stage.setPointerCapture(e.pointerId)}});
 stage.addEventListener('pointerup',e=>{if(!touch||e.pointerId!==touch.id)return;if(touch.moved&&Math.abs(e.clientX-touch.x)>35){select(index+(e.clientX<touch.x?1:-1));suppress=performance.now()+160}touch=null});
 stage.addEventListener('pointercancel',()=>touch=null);
 stage.addEventListener('click',e=>{if(performance.now()<suppress){e.preventDefault();e.stopImmediatePropagation()}},true);
 const sequence=[()=>{select(index+1,false);return 1150},()=>{select(index+2,false);return 1250},()=>{cam.classList.toggle('tilt');return 1500},()=>{cam.classList.remove('tilt');select(index-2,false);return 1450}];
 let ticker=0, step=0;
 const allowed=()=>mode==='showcase'&&autoplay&&!engaged&&visible&&!motion.matches&&!doc.hidden;
 function runDemo(){ticker=0;if(!allowed())return;stage.dataset.demoStep=String(step%sequence.length+1); const delay=sequence[step++%sequence.length]();ticker=setTimeout(runDemo,delay)}
 function syncAutoplay(){if(engaged)cam.classList.remove('tilt');stage.dataset.visible=String(visible&&!doc.hidden);if(allowed()&&!ticker)ticker=setTimeout(runDemo,720);if(!allowed()&&ticker){clearTimeout(ticker);ticker=0}}
 
 const observer=typeof IntersectionObserver==='function'?new IntersectionObserver(x=>{visible=x.at(-1)?.isIntersecting??false;syncAutoplay()},{threshold:.25}):null;observer?.observe(stage);
 outer.addEventListener('pointerdown',()=>{engaged=true;syncAutoplay()});outer.addEventListener('focusin',()=>{engaged=true;syncAutoplay()});outer.addEventListener('pointerenter',()=>{engaged=true;syncAutoplay()});
 doc.addEventListener('visibilitychange',syncAutoplay);motion.addEventListener('change',syncAutoplay);
 render(index,1);announce();
 return ()=>{clearTimeout(ticker);observer?.disconnect();doc.removeEventListener('visibilitychange',syncAutoplay);motion.removeEventListener('change',syncAutoplay);release();outer.remove()};
}


// Declarative Web Component adapter. The mount API remains available for programmatic use.
const FieldplateHostTag = "fp-image-tunnel";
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

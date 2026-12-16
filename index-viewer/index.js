const NAME="Index Viewer";
const CSS="\n:host{display:block;color:#262622;background:#f6f1e7;font:14px/1.45 system-ui}\n*{box-sizing:border-box}button{font:inherit;color:inherit;cursor:pointer}button:focus-visible,input:focus-visible{outline:2px solid #9c3e29;outline-offset:3px}\n.stage{position:relative;isolation:isolate;min-height:360px;overflow:hidden;display:grid;place-items:center;padding:20px;background:radial-gradient(ellipse at 48% 36%,#fcf8ec,#e8e2d3);touch-action:pan-y}\n.full .stage{min-height:calc(100svh - 58px)}\nimg{display:block;object-fit:cover;width:100%;height:100%;background:#c4c4b4}\nnav{min-height:56px;display:flex;align-items:center;gap:7px;border-top:1px solid #423d343f;padding:7px 12px}\n.status{margin-right:auto;min-width:0;font:17px Georgia,serif}.status small{font:10px monospace;color:#775c4f;letter-spacing:.1em;display:block}\nnav button,.chip{min-height:42px;border:1px solid #827363;background:#faf4e6;border-radius:2px;padding:4px 10px}\nnav button:hover,.chip:hover{background:#ddd0b6}button[disabled]{opacity:.45;cursor:default}\n.note{font:10px/1.5 monospace;letter-spacing:.12em;text-transform:uppercase;color:#625449}\n@media (max-width:550px){.stage{min-height:305px;padding:10px}nav{padding-inline:6px}nav button{padding-inline:7px}}\n@media(prefers-reduced-motion:reduce){*,*::before,*::after{animation-duration:.01ms!important;transition-duration:.01ms!important;scroll-behavior:auto!important}}\n\n.book{width:min(900px,100%);display:grid;grid-template-columns:minmax(145px,.65fr) 1.35fr;gap:14px}.tabs{background:#eee6d5;border:1px solid #ae9c82;padding:9px;max-height:290px;overflow:auto}.tabs h3{font:23px Georgia;margin:4px 5px 9px}.tabs button{width:100%;display:grid;grid-template-columns:21px minmax(0,1fr);gap:3px;border:0;border-top:1px solid #9e907867;padding:7px 5px;text-align:left;background:none}.tabs button[aria-current=true]{background:#a5432f;color:white}.proof{height:290px;min-width:0;background:#fff9ec;padding:7px;border:1px solid #aa9b84}.proof img{object-fit:contain;background:#dad8ca}@media(max-width:550px){.book{grid-template-columns:118px 1fr;gap:5px}.tabs{padding:4px}.proof{height:265px}}\n.proof img{transition:transform .52s}.proof{overflow:hidden}.inspect .proof img{transform:scale(1.14)}.book{display:block;width:min(850px,100%)}.proof{height:clamp(240px,53vh,620px);position:relative;background:none;border:0;padding:0}.proof img{object-fit:contain;background:transparent}.zones{position:absolute;inset:0;display:grid;grid-template-columns:1fr 1fr}.zones button{border:0;background:transparent;color:transparent;padding:0}.zones button:first-child{cursor:w-resize}.zones button:last-child{cursor:e-resize}.zones button:focus-visible{outline-offset:-4px}.preview-cursor{pointer-events:none;position:absolute;top:50%;left:75%;opacity:0;translate:-50% -50%;padding:3px 11px;border-radius:50%;background:#faf3e4e0;border:1px solid #9d876d;color:#5a372a;font-size:25px;transition:left .28s,opacity .3s}.proof[data-gesture] .preview-cursor{opacity:1}.proof[data-gesture=left] .preview-cursor{left:25%}nav:not(:focus-within){position:absolute;width:1px;height:1px;clip-path:inset(50%);overflow:hidden;padding:0;border:0}";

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

const book=E('div','book'),proof=E('div','proof'),picture=image(photo()),zones=E('div','zones'),cursor=E('span','preview-cursor','›');
const previousZone=button('Previous image zone',()=>select(index-1)),nextZone=button('Next image zone',()=>select(index+1));
zones.append(previousZone,nextZone);proof.append(picture,zones,cursor);book.append(proof);stage.append(book);
cursor.setAttribute('aria-hidden','true');render=()=>setImage(picture,photo());
const gesture=(side,n)=>{proof.dataset.gesture=side;cursor.textContent=side==='left'?'‹':'›';select(index+n,false)};
const sequence=[()=>{gesture('right',1);return 1400},()=>{gesture('right',1);return 1500},()=>{gesture('left',-1);return 1450},()=>{delete proof.dataset.gesture;return 850}];
 let ticker=0, step=0;
 const allowed=()=>mode==='showcase'&&autoplay&&!engaged&&visible&&!motion.matches&&!doc.hidden;
 function runDemo(){ticker=0;if(!allowed())return;stage.dataset.demoStep=String(step%sequence.length+1);const delay=sequence[step++%sequence.length]();ticker=setTimeout(runDemo,delay)}
 function syncAutoplay(){stage.dataset.visible=String(visible&&!doc.hidden);if(!allowed())delete proof.dataset.gesture;if(allowed()&&!ticker)ticker=setTimeout(runDemo,720);if(!allowed()&&ticker){clearTimeout(ticker);ticker=0}}
 stage.addEventListener('keydown',e=>{if(e.target.matches('input'))return;if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();select(index+(e.key==='ArrowLeft'?-1:1))}});
 let touch=null,suppress=0;
 stage.addEventListener('pointerdown',e=>{if(e.button!==0||e.target.matches('input'))return;touch={x:e.clientX,y:e.clientY,id:e.pointerId,moved:false}});
 stage.addEventListener('pointermove',e=>{if(!touch||touch.id!==e.pointerId||touch.moved)return;const x=Math.abs(e.clientX-touch.x),y=Math.abs(e.clientY-touch.y);if(x>10&&x>y){touch.moved=true;stage.setPointerCapture(e.pointerId)}});
 stage.addEventListener('pointerup',e=>{if(!touch||e.pointerId!==touch.id)return;if(touch.moved&&Math.abs(e.clientX-touch.x)>35){select(index+(e.clientX<touch.x?1:-1));suppress=performance.now()+160}touch=null});
 stage.addEventListener('pointercancel',()=>touch=null);
 stage.addEventListener('click',e=>{if(performance.now()<suppress){e.preventDefault();e.stopImmediatePropagation()}},true);
 const observer=typeof IntersectionObserver==='function'?new IntersectionObserver(x=>{visible=x.at(-1)?.isIntersecting??false;syncAutoplay()},{threshold:.25}):null;observer?.observe(stage);
 outer.addEventListener('pointerdown',()=>{engaged=true;syncAutoplay()});outer.addEventListener('focusin',()=>{engaged=true;syncAutoplay()});outer.addEventListener('pointerenter',()=>{engaged=true;syncAutoplay()});
 doc.addEventListener('visibilitychange',syncAutoplay);motion.addEventListener('change',syncAutoplay);
 render(index,1);announce();
 return ()=>{clearTimeout(ticker);observer?.disconnect();doc.removeEventListener('visibilitychange',syncAutoplay);motion.removeEventListener('change',syncAutoplay);release();outer.remove()};
}


// Declarative Web Component adapter. The mount API remains available for programmatic use.
const FieldplateHostTag = "fp-index-viewer";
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

const NAME="Glass Folder";
const CSS="\n:host{display:block;color:#262622;background:#f6f1e7;font:14px/1.45 system-ui}\n*{box-sizing:border-box}button{font:inherit;color:inherit;cursor:pointer}button:focus-visible,input:focus-visible{outline:2px solid #9c3e29;outline-offset:3px}\n.stage{position:relative;isolation:isolate;min-height:360px;overflow:hidden;display:grid;place-items:center;padding:20px;background:radial-gradient(ellipse at 48% 36%,#fcf8ec,#e8e2d3);touch-action:pan-y}\n.full .stage{min-height:calc(100svh - 58px)}\nimg{display:block;object-fit:cover;width:100%;height:100%;background:#c4c4b4}\nnav{min-height:56px;display:flex;align-items:center;gap:7px;border-top:1px solid #423d343f;padding:7px 12px}\n.status{margin-right:auto;min-width:0;font:17px Georgia,serif}.status small{font:10px monospace;color:#775c4f;letter-spacing:.1em;display:block}\nnav button,.chip{min-height:42px;border:1px solid #827363;background:#faf4e6;border-radius:2px;padding:4px 10px}\nnav button:hover,.chip:hover{background:#ddd0b6}button[disabled]{opacity:.45;cursor:default}\n.note{font:10px/1.5 monospace;letter-spacing:.12em;text-transform:uppercase;color:#625449}\n@media (max-width:550px){.stage{min-height:305px;padding:10px}nav{padding-inline:6px}nav button{padding-inline:7px}}\n@media(prefers-reduced-motion:reduce){*,*::before,*::after{animation-duration:.01ms!important;transition-duration:.01ms!important;scroll-behavior:auto!important}}\n\n.folder{position:relative;width:min(470px,95%);height:259px;perspective:820px;background:#d4dcca80;border:1px solid #668073;border-radius:10px;box-shadow:0 13px 30px #20382e28}.folder::before{content:\"FIELD NEGATIVES\";position:absolute;left:8px;top:-20px;font:10px monospace;letter-spacing:.12em;padding:4px 15px;background:#d4dcca;border:1px solid #668073;border-radius:8px 8px 0 0}.pocket{position:absolute;inset:0;padding:10px;display:grid;grid-template-columns:minmax(0,1fr) 75px;gap:6px}.folder .pocket img{border-radius:6px}.contact{overflow:auto;display:grid;gap:5px;grid-auto-rows:48px}.contact button{padding:2px;background:#fff8df;border:1px solid #8a9b85}.contact button[aria-current=true]{border:2px solid #a64731}.flap{position:absolute;inset:0;transform-origin:bottom;transition:transform .55s,opacity .35s;background:linear-gradient(135deg,#f5ffeeaa,#b3d7c4bf);backdrop-filter:blur(12px);border:1px solid #667e77;border-radius:10px;display:grid;place-items:center;font:22px Georgia;color:#293f37;box-shadow:inset 0 0 30px #fff7}.open .flap{transform:rotateX(-104deg);opacity:0;pointer-events:none}\n.fan{inset:-25px 12px auto;position:absolute;display:flex;justify-content:center;pointer-events:none;z-index:-1}.fan img{width:30%;height:99px;opacity:0;border:4px solid #fdf2d9;border-radius:6px;transition:transform .55s,opacity .42s;transform:translateY(60px)}.open .fan img{opacity:1}.open .fan img:first-child{transform:translate(25px,-31px) rotate(-12deg)}.open .fan img:nth-child(2){transform:translateY(-43px) rotate(2deg)}.open .fan img:nth-child(3){transform:translate(-25px,-31px) rotate(12deg)}";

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

const folder=E('div','folder'),pocket=E('div','pocket'),flap=button('Open glass folder',()=>toggle(true)),picture=image(photo()),thumbs=E('div','contact');flap.className='flap';flap.setAttribute('aria-expanded','false');pocket.append(picture,thumbs);folder.append(pocket,flap);stage.append(folder);
const close=button('Close folder',()=>toggle(false));close.hidden=true;nav.append(close);
const thumbnails=photos.map((p,i)=>{const b=button('Read '+(p.title||('print '+(i+1))),()=>select(i));b.replaceChildren(image(p));thumbs.append(b);return b});
let opened=false;const toggle=(x,user=true)=>{opened=x;folder.classList.toggle('open',x);pocket.inert=!x;close.hidden=!x;flap.inert=x;flap.setAttribute('aria-expanded',String(x));if(user){engaged=true;syncAutoplay();if(x)thumbnails[index]?.focus();else flap.focus()}};pocket.inert=true;
render=()=>{setImage(picture,photo());thumbnails.forEach((b,i)=>b.setAttribute('aria-current',String(i===index)))};
const fan=E('div','fan');fan.setAttribute('aria-hidden','true');[0,1,2].forEach(i=>fan.append(image(photo(i))));folder.prepend(fan);

 stage.addEventListener('keydown',e=>{if(e.target.matches('input'))return;if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();select(index+(e.key==='ArrowLeft'?-1:1))}});
 let touch=null,suppress=0;
 stage.addEventListener('pointerdown',e=>{if(e.button!==0||e.target.matches('input'))return;touch={x:e.clientX,y:e.clientY,id:e.pointerId,moved:false}});
 stage.addEventListener('pointermove',e=>{if(!touch||touch.id!==e.pointerId||touch.moved)return;const x=Math.abs(e.clientX-touch.x),y=Math.abs(e.clientY-touch.y);if(x>10&&x>y){touch.moved=true;stage.setPointerCapture(e.pointerId)}});
 stage.addEventListener('pointerup',e=>{if(!touch||e.pointerId!==touch.id)return;if(touch.moved&&Math.abs(e.clientX-touch.x)>35){select(index+(e.clientX<touch.x?1:-1));suppress=performance.now()+160}touch=null});
 stage.addEventListener('pointercancel',()=>touch=null);
 stage.addEventListener('click',e=>{if(performance.now()<suppress){e.preventDefault();e.stopImmediatePropagation()}},true);
 const sequence=[()=>{toggle(true,false);return 1250},()=>{select(index+1,false);return 1250},()=>{select(index+1,false);return 1350},()=>{toggle(false,false);return 1250}];
 let ticker=0, step=0;
 const allowed=()=>mode==='showcase'&&autoplay&&!engaged&&visible&&!motion.matches&&!doc.hidden;
 function runDemo(){ticker=0;if(!allowed())return;stage.dataset.demoStep=String(step%sequence.length+1); const delay=sequence[step++%sequence.length]();ticker=setTimeout(runDemo,delay)}
 function syncAutoplay(){stage.dataset.visible=String(visible&&!doc.hidden);if(allowed()&&!ticker)ticker=setTimeout(runDemo,720);if(!allowed()&&ticker){clearTimeout(ticker);ticker=0}}
 
 const observer=typeof IntersectionObserver==='function'?new IntersectionObserver(x=>{visible=x.at(-1)?.isIntersecting??false;syncAutoplay()},{threshold:.25}):null;observer?.observe(stage);
 outer.addEventListener('pointerdown',()=>{engaged=true;syncAutoplay()});outer.addEventListener('focusin',()=>{engaged=true;syncAutoplay()});outer.addEventListener('pointerenter',()=>{engaged=true;syncAutoplay()});
 doc.addEventListener('visibilitychange',syncAutoplay);motion.addEventListener('change',syncAutoplay);
 render(index,1);announce();
 return ()=>{clearTimeout(ticker);observer?.disconnect();doc.removeEventListener('visibilitychange',syncAutoplay);motion.removeEventListener('change',syncAutoplay);release();outer.remove()};
}


// Declarative Web Component adapter. The mount API remains available for programmatic use.
const FieldplateHostTag = "fp-glass-folder";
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

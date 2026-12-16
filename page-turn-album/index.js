const NAME="Page Turn Album";
const CSS="\n:host{display:block;color:#262622;background:#f6f1e7;font:14px/1.45 system-ui}\n*{box-sizing:border-box}button{font:inherit;color:inherit;cursor:pointer}button:focus-visible,input:focus-visible{outline:2px solid #9c3e29;outline-offset:3px}\n.stage{position:relative;isolation:isolate;min-height:360px;overflow:hidden;display:grid;place-items:center;padding:20px;background:radial-gradient(ellipse at 48% 36%,#fcf8ec,#e8e2d3);touch-action:pan-y}\n.full .stage{min-height:calc(100svh - 58px)}\nimg{display:block;object-fit:cover;width:100%;height:100%;background:#c4c4b4}\nnav{min-height:56px;display:flex;align-items:center;gap:7px;border-top:1px solid #423d343f;padding:7px 12px}\n.status{margin-right:auto;min-width:0;font:17px Georgia,serif}.status small{font:10px monospace;color:#775c4f;letter-spacing:.1em;display:block}\nnav button,.chip{min-height:42px;border:1px solid #827363;background:#faf4e6;border-radius:2px;padding:4px 10px}\nnav button:hover,.chip:hover{background:#ddd0b6}button[disabled]{opacity:.45;cursor:default}\n.note{font:10px/1.5 monospace;letter-spacing:.12em;text-transform:uppercase;color:#625449}\n@media (max-width:550px){.stage{min-height:305px;padding:10px}nav{padding-inline:6px}nav button{padding-inline:7px}}\n@media(prefers-reduced-motion:reduce){*,*::before,*::after{animation-duration:.01ms!important;transition-duration:.01ms!important;scroll-behavior:auto!important}}\n\n.album{width:min(830px,98%);height:clamp(215px,39vh,560px);position:relative;perspective:1150px;display:grid;grid-template-columns:1fr 1fr;background:#6c6651;border:1px solid #766d5a;gap:1px;border-radius:4px;box-shadow:0 20px 36px #5b4b3850}.paper{background:#fef5df;padding:7%;min-width:0;display:grid;min-height:0}.leaf{position:absolute;inset:0 0 0 50%;transform-style:preserve-3d;transform-origin:left center;pointer-events:none;z-index:2}.leaf.rev{inset:0 50% 0 0;transform-origin:right center}.face{position:absolute;inset:0;backface-visibility:hidden}.back{transform:rotateY(180deg)}.turn .leaf{animation:leaf .58s ease-in-out both}.turn .leaf.rev{animation-name:backleaf}@keyframes leaf{to{transform:rotateY(-180deg)}}@keyframes backleaf{to{transform:rotateY(180deg)}}\n.album{transition:transform .55s}.album.thumbed{transform:rotateX(9deg) rotateY(-12deg) translateY(-5px)}.paper img{outline:3px double #836b4f51}.paper:first-child{background:linear-gradient(90deg,#faf4e5 84%,#d9c3a1)}.paper:nth-child(2){background:linear-gradient(90deg,#d9c3a1,#fff7e4 15%)}";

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

const album=E('div','album'),left=E('div','paper'),right=E('div','paper'),li=image(photo()),ri=image(photo());left.append(li);right.append(ri);album.append(left,right);stage.append(album);let leaf=null,flipTimer=0;
render=(old,dir)=>{clearTimeout(flipTimer);leaf?.remove();album.classList.remove('turn');setImage(li,photo(index-1));setImage(ri,photo());
 if(old===index||motion.matches)return;leaf=E('div','leaf'+(dir<0?' rev':''));const front=E('div','paper face'),rear=E('div','paper face back');front.append(image(photo(dir<0?old-1:old)));rear.append(image(photo(dir<0?index:index-1)));leaf.append(front,rear);album.append(leaf);album.getBoundingClientRect();album.classList.add('turn');flipTimer=setTimeout(()=>{album.classList.remove('turn');leaf?.remove()},600);
};release=()=>clearTimeout(flipTimer);

 stage.addEventListener('keydown',e=>{if(e.target.matches('input'))return;if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();select(index+(e.key==='ArrowLeft'?-1:1))}});
 let touch=null,suppress=0;
 stage.addEventListener('pointerdown',e=>{if(e.button!==0||e.target.matches('input'))return;touch={x:e.clientX,y:e.clientY,id:e.pointerId,moved:false}});
 stage.addEventListener('pointermove',e=>{if(!touch||touch.id!==e.pointerId||touch.moved)return;const x=Math.abs(e.clientX-touch.x),y=Math.abs(e.clientY-touch.y);if(x>10&&x>y){touch.moved=true;stage.setPointerCapture(e.pointerId)}});
 stage.addEventListener('pointerup',e=>{if(!touch||e.pointerId!==touch.id)return;if(touch.moved&&Math.abs(e.clientX-touch.x)>35){select(index+(e.clientX<touch.x?1:-1));suppress=performance.now()+160}touch=null});
 stage.addEventListener('pointercancel',()=>touch=null);
 stage.addEventListener('click',e=>{if(performance.now()<suppress){e.preventDefault();e.stopImmediatePropagation()}},true);
 const sequence=[()=>{select(index+1,false);return 1650},()=>{select(index+1,false);return 1800},()=>{album.classList.add('thumbed');return 1050},()=>{album.classList.remove('thumbed'); select(index-1,false);return 1550}];
 let ticker=0, step=0;
 const allowed=()=>mode==='showcase'&&autoplay&&!engaged&&visible&&!motion.matches&&!doc.hidden;
 function runDemo(){ticker=0;if(!allowed())return;stage.dataset.demoStep=String(step%sequence.length+1); const delay=sequence[step++%sequence.length]();ticker=setTimeout(runDemo,delay)}
 function syncAutoplay(){if(engaged)album.classList.remove('thumbed');stage.dataset.visible=String(visible&&!doc.hidden);if(allowed()&&!ticker)ticker=setTimeout(runDemo,720);if(!allowed()&&ticker){clearTimeout(ticker);ticker=0}}
 
 const observer=typeof IntersectionObserver==='function'?new IntersectionObserver(x=>{visible=x.at(-1)?.isIntersecting??false;syncAutoplay()},{threshold:.25}):null;observer?.observe(stage);
 outer.addEventListener('pointerdown',()=>{engaged=true;syncAutoplay()});outer.addEventListener('focusin',()=>{engaged=true;syncAutoplay()});outer.addEventListener('pointerenter',()=>{engaged=true;syncAutoplay()});
 doc.addEventListener('visibilitychange',syncAutoplay);motion.addEventListener('change',syncAutoplay);
 render(index,1);announce();
 return ()=>{clearTimeout(ticker);observer?.disconnect();doc.removeEventListener('visibilitychange',syncAutoplay);motion.removeEventListener('change',syncAutoplay);release();outer.remove()};
}


// Declarative Web Component adapter. The mount API remains available for programmatic use.
const FieldplateHostTag = "fp-page-turn-album";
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

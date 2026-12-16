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
const hues=['#a16651','#718275','#4a7062','#b59667','#767e92','#997b90'];
const group=['Terracotta','Moss','Pine','Oat','Slate','Heather'];
export function mount(host,photos=[],options={}){
 const a=view(host,photos,options,'Color focus gallery',`
 .art{display:grid;grid-template-rows:minmax(0,1fr) auto;background:#f4f3ed;gap:7px;padding:8px}.mat{min-width:0;display:flex;gap:6px;position:relative;overflow:hidden}.mat button{position:relative;flex:1 1 0;min-width:0;min-height:0;overflow:hidden;padding:0;border:0;border-radius:6px;background:var(--sw);transition:flex .54s cubic-bezier(.2,.7,.3,1)}.mat button[aria-expanded=true]{flex:3.4}.mat img{position:absolute;inset:0;object-position:50% 50%}.mat .num{position:absolute;top:6px;left:6px;background:#f9f7ef;color:#344335;border-radius:99px;padding:3px 5px;font:10px monospace}.mat .label{position:absolute;inset:auto 0 0;color:white;background:linear-gradient(transparent,#233227ac);text-align:left;padding:22px 7px 5px;font-size:12px;opacity:0}.mat button[aria-expanded=true] .label{opacity:1}.swatches{display:flex;gap:4px;justify-content:center}.swatches button{padding:2px 5px;min-width:27px;min-height:26px}.dot{display:block;width:15px;height:15px;background:var(--sw);border:1px solid #505f53}.swatches button[aria-pressed=true]{border:2px solid #3d6247;background:#e0e9d9}@media(max-width:520px){.mat{flex-direction:column}.art{gap:4px;padding:5px}.mat .num{top:3px}.mat img{object-position:center 48%}}
 `);if(!photos.length)return a.end;
 const mat=make(a.doc,'div'),palette=make(a.doc,'div');mat.className='mat';palette.className='swatches';a.art.append(mat,palette);const data=photos.slice(0,5);let current=0;
 const assign=(x,i)=>typeof x.color==='string'&&/^#[0-9a-f]{6}$/i.test(x.color)?x.color:hues[i%hues.length];
 const cards=data.map((x,i)=>{const b=a.btn('',e=>set(e.pointerType!=='mouse'&&i===current?-1:i),mat),num=make(a.doc,'span',String(i+1).padStart(2,'0')),label=make(a.doc,'span',x.title);num.className='num';label.className='label';b.style.setProperty('--sw',assign(x,i));b.setAttribute('aria-label',x.title??'Expand photo '+(i+1));b.append(a.image(x),num,label);a.on(b,'pointerenter',e=>{if(e.pointerType==='mouse'){a.hold();set(i)}});return b});
 const buttons=data.map((x,i)=>{const b=a.btn('',()=>set(i===current?-1:i),palette),dot=make(a.doc,'span');dot.className='dot';dot.style.setProperty('--sw',assign(x,i));b.append(dot);b.setAttribute('aria-label','Focus '+group[i]);return b});
 function set(i){current=i;cards.forEach((b,k)=>b.setAttribute('aria-expanded',String(k===i)));buttons.forEach((b,k)=>b.setAttribute('aria-pressed',String(k===i)));a.cap(i<0?'Palette index':'Color focus',data[i]?.title??'All photographs')}
 const step=d=>set(wrap(current+d,data.length));a.keys(step);a.btn('Show all',()=>set(-1));set(0);a.demo([()=>set(Math.min(1,data.length-1)),()=>set(Math.min(3,data.length-1)),()=>set(-1),()=>set(0)]);return a.end;
}

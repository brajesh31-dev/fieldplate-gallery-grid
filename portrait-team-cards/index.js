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
export function mount(host,photos=[],options={}){
 const a=view(host,photos,options,'Portrait team cards',`
 .art{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));grid-auto-rows:minmax(0,1fr);background:#efeee8;padding:8px;gap:8px;perspective:1000px}
 .person{position:relative;min-width:0;min-height:0;padding:0;border:0;border-radius:5px;isolation:isolate;overflow:hidden;text-align:left;background:var(--panel,#e4ebd6);color:#273328}
 .person img{position:absolute;inset:0;transform-origin:0 50%;transition:transform .58s cubic-bezier(.25,.68,.27,1),opacity .32s;z-index:1}
 .person .veil{position:absolute;inset:auto 0 0;z-index:2;background:linear-gradient(transparent,#171c14a0);color:white;padding:22px 10px 7px;font-size:clamp(9px,1.45vw,16px);transition:opacity .2s}
 .person .facts{height:100%;padding:9px 13px;display:flex;flex-direction:column;justify-content:end;gap:4px}.person strong{font:600 clamp(12px,2vw,24px)/1 Georgia}
 .person[aria-expanded=true] img{transform:perspective(350px) rotateY(-70deg) translateX(-115%);opacity:0}.person[aria-expanded=true] .veil{opacity:0}.person small{font-size:clamp(8px,1.2vw,13px);color:#4a5c4a}.person .facts::after{content:'';border-bottom:1px solid #51604d70;margin-top:4px}
 @media(max-width:550px){.art{grid-template-columns:repeat(2,minmax(0,1fr));gap:5px}.person .facts{padding:5px}}
 `);if(!photos.length)return a.end;
 const palette=['#e7ecd7','#f4dfdd','#e9e4cf','#dce9e5','#ece4ef','#e8dfd3'];let i=-1;
 const data=photos.slice(0,6);
 const cards=data.map((x,k)=>{const b=a.btn('',e=>select(e.pointerType!=='mouse'&&i===k?-1:k),a.art),facts=make(a.doc,'span'),veil=make(a.doc,'span',x.title??'Profile '+(k+1));b.className='person';facts.className='facts';veil.className='veil';b.style.setProperty('--panel',palette[k]);b.setAttribute('aria-label',x.title??'Profile '+(k+1));facts.append(make(a.doc,'small','0'+(k+1)+' / PROFILE'),make(a.doc,'strong',x.title),make(a.doc,'small',[x.category,x.place].filter(Boolean).join(' · ')));b.append(facts,a.image(x),veil);a.on(b,'pointerenter',e=>{if(e.pointerType==='mouse'){a.hold();select(k)}});return b});
 function select(k){i=k;cards.forEach((b,j)=>b.setAttribute('aria-expanded',String(j===k)));a.cap('Team study',data[k]?.title??'All profiles')}
 const step=d=>select(wrap(i+d,data.length));a.keys(step);a.btn('Previous',()=>step(-1));a.btn('Next',()=>step(1));a.btn('Reset',()=>select(-1));select(-1);a.demo([()=>select(0),()=>select(Math.min(1,data.length-1)),()=>select(-1),()=>select(Math.min(2,data.length-1)),()=>select(-1)]);return a.end;
}

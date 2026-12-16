const assert=require('node:assert/strict');
const path=require('node:path');
const {pathToFileURL}=require('node:url');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const file=pathToFileURL(path.resolve(__dirname,'../../Fieldplate-All-20-Live-Previews.html')).href;
function snapshot(container){
 const read=(element,depth=0)=>{
  if(depth>12||element.tagName==='STYLE')return '';
  const attrs=element.getAttributeNames().filter(x=>x.startsWith('aria-')||x.startsWith('data-')||['style','open','hidden','src','alt','disabled','class','value'].includes(x));
  const pieces=[element.tagName,attrs.map(x=>x+':'+element.getAttribute(x).slice(0,105)).join(';'),element.matches('input')?element.value:''];
  for(const n of element.childNodes){if(n.nodeType===1)pieces.push(read(n,depth+1));if(n.nodeType===3)pieces.push(n.textContent.trim())}
  if(element.shadowRoot)for(const n of element.shadowRoot.children)pieces.push(read(n,depth+1));
  return pieces.join('|');
 };
 return read(container);
}
(async()=>{const b=await chromium.launch({executablePath:process.env.FIELDPLATE_CHROMIUM,args:['--no-sandbox']});
try{
 const p=await b.newPage({viewport:{width:1300,height:910}}),errors=[];
 p.on('pageerror',e=>errors.push(e.message));
 await p.clock.install();
 await p.goto(file);
 await p.waitForFunction(()=>document.querySelectorAll('.card').length===20);
 const ids=await p.locator('.card').evaluateAll(nodes=>nodes.map(x=>x.id));
 for(const id of ids){
  const card=p.locator('#'+id),demo=card.locator('.demo');
  await demo.scrollIntoViewIfNeeded();
  await card.locator('.demo[data-ready=true]').waitFor({timeout:7000});
  let states=new Set([await demo.evaluate(snapshot)]);
  for(let k=0;k<8&&states.size<3;k++){
   await p.clock.runFor(710);
   states.add(await demo.evaluate(snapshot));
  }
  assert.ok(states.size>=3,id+' did not visibly demonstrate at least two actions');
  assert.equal(await p.evaluate(()=>document.activeElement.tagName),'BODY',id+' moved focus during autoplay');
  console.log('PASS',id,states.size-1,'automatic transitions');
 }
 assert.deepEqual(errors,[]);
 const mobile=await b.newPage({reducedMotion:'reduce',viewport:{width:390,height:844},isMobile:true,hasTouch:true});
 await mobile.goto(file);const stack=mobile.locator('#gallery-stack .demo');await stack.scrollIntoViewIfNeeded();await mobile.locator('#gallery-stack .demo[data-ready=true]').waitFor();
 await mobile.clock.install();const initial=await stack.evaluate(snapshot);await mobile.clock.runFor(4300);assert.equal(await stack.evaluate(snapshot),initial,'reduced motion must remain still');
 console.log('PASS mobile reduced motion');
}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1})

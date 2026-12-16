const assert=require('node:assert/strict');
const path=require('node:path');
const {pathToFileURL}=require('node:url');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const file=pathToFileURL(path.resolve(__dirname,'../../Fieldplate-All-20-Live-Previews.html')).href;
(async()=>{const b=await chromium.launch({executablePath:process.env.FIELDPLATE_CHROMIUM,args:['--no-sandbox']});
try{
 const p=await b.newPage({viewport:{width:1280,height:900},reducedMotion:'reduce'}),errors=[];
 p.on('pageerror',e=>errors.push(e.message));await p.goto(file);
 await p.waitForFunction(()=>document.querySelectorAll('.card').length===20);
 const cards=p.locator('.card'),full=p.locator('#fullPreview');
 for(let i=0;i<20;i++){
   const card=cards.nth(i);await card.scrollIntoViewIfNeeded();
   await card.locator('.demo[data-ready=true]').waitFor({timeout:6000});
   assert.ok(await card.locator('.install').textContent().then(x=>/^npm install @brajesh31-dev\/fieldplate-[a-z-]+@0\.2\.1$/.test(x)));
   assert.equal(await card.getByRole('button',{name:'Copy shadcn'}).count(),1);
   assert.equal(await card.getByRole('button',{name:'Copy archive'}).count(),1);
   await card.getByRole('button',{name:'Show Preview'}).click();
   await full.waitFor({state:'visible'});
   await p.waitForFunction(()=>{const n=document.querySelector('.fullContent');return !!(n?.firstElementChild||n?.shadowRoot?.firstElementChild)});
   await p.getByRole('button',{name:'Close full preview'}).click();
   await full.waitFor({state:'hidden'});
 }
 assert.deepEqual(errors,[]);
 const phone=await b.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true,reducedMotion:'reduce'});
 await phone.goto(file);
 await phone.locator('.card').first().locator('.demo[data-ready=true]').waitFor();
 assert.equal(await phone.evaluate(()=>document.documentElement.scrollWidth),390);
 await phone.locator('.card').first().getByRole('button',{name:'Show Preview'}).tap();
 await phone.getByRole('button',{name:'Close full preview'}).tap();
 console.log('PASS 20 standalone live cards, 20 full previews, install labels, mobile and no JS errors');
}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1})

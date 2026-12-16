const assert=require('node:assert/strict');
const path=require('node:path');
const {pathToFileURL}=require('node:url');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const file=pathToFileURL(path.resolve(__dirname,'../../Fieldplate-Showcase.html')).href;
(async()=>{const browser=await chromium.launch({executablePath:process.env.FIELDPLATE_CHROMIUM,args:['--no-sandbox']});
try{
 const p=await browser.newPage({viewport:{width:1420,height:960}});const errors=[];p.on('pageerror',e=>errors.push(e.message));
 await p.goto(file);
 assert.equal(await p.locator('#full').evaluate(x=>x.open),false);
 assert.ok(await p.locator('#dock').evaluate(x=>x.offsetHeight<=550));
 assert.equal(await p.locator('.tile').count(),12);
 await p.waitForFunction(()=>[...document.querySelectorAll('.cell:nth-child(-n+4) img')].every(x=>x.complete&&x.naturalWidth>0));
 if(process.env.SHOTS){const still=await browser.newPage({viewport:{width:1420,height:960},reducedMotion:'reduce'});await still.goto(file);await still.waitForFunction(()=>[...document.querySelectorAll('.cell:nth-child(-n+4) img')].every(x=>x.complete&&x.naturalWidth>0));await still.screenshot({path:path.join(process.env.SHOTS,'Fieldplate-Compact.png')});await still.close();}
 await p.locator('.tile.is-playing').waitFor({timeout:4500});
 await p.waitForFunction(()=>document.querySelector('.filters [aria-pressed=true]')?.textContent==='Nature');
 await p.waitForFunction(()=>document.querySelector('#viewer').open);
 assert.equal(await p.locator('.counter').textContent(),'1 / 3');
 assert.equal(await p.evaluate(()=>document.activeElement.tagName),'BODY');
 await p.waitForFunction(()=>document.querySelector('.counter').textContent==='2 / 3');
 await p.waitForFunction(()=>!document.querySelector('#viewer').open);
 await p.waitForFunction(()=>document.querySelector('.filters [aria-pressed=true]')?.textContent==='All');
 await p.getByRole('button',{name:'Show Preview'}).click();
 assert.ok(await p.locator('#full').evaluate(x=>x.open&&x.getBoundingClientRect().height===innerHeight));
 if(process.env.SHOTS)await p.screenshot({path:path.join(process.env.SHOTS,'Fieldplate-Full-Preview.png')});
 await p.getByRole('button',{name:'Nature',exact:true}).click();assert.equal(await p.locator('.tile').count(),3);
 await p.getByRole('button',{name:'Open Granite at first light',exact:true}).click();
 assert.equal(await p.locator('.counter').textContent(),'1 / 3');
 await p.keyboard.press('ArrowRight');assert.equal(await p.locator('#viewerTitle').textContent(),'Red squirrel');
 if(process.env.SHOTS){await p.waitForFunction(()=>document.querySelector('#large').complete&&document.querySelector('#large').naturalWidth>0);await p.waitForFunction(()=>document.querySelector('#large').getAnimations().every(x=>x.playState==='finished'));await p.screenshot({path:path.join(process.env.SHOTS,'Fieldplate-Full-Lightbox.png')});}
 await p.keyboard.press('Escape');assert.equal(await p.locator('#viewer').evaluate(x=>x.open),false);
 await p.waitForFunction(()=>document.activeElement?.getAttribute('aria-label')==='Open Granite at first light');
 await p.getByRole('button',{name:'Back to showcase'}).click();
 assert.equal(await p.locator('#full').evaluate(x=>x.open),false);
 await p.waitForFunction(()=>document.activeElement.id==='expand');
 await p.getByRole('button',{name:'Open Granite at first light',exact:true}).click();assert.ok(await p.locator('#viewer').evaluate(x=>x.open&&x.getBoundingClientRect().height<innerHeight));await p.keyboard.press('Escape');await p.waitForFunction(()=>!document.querySelector('#viewer').open);
 const mob=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true,reducedMotion:'reduce'});await mob.goto(file);
 assert.equal(await mob.locator('#loop').isDisabled(),true);assert.equal(await mob.locator('.tile.is-playing').count(),0);
 assert.equal(await mob.evaluate(()=>document.documentElement.scrollWidth),390);
 assert.equal(await mob.locator('.cell').evaluateAll(es=>new Set(es.map(x=>x.style.left)).size),1);
 await mob.getByRole('button',{name:'Show Preview'}).tap();
 await mob.getByRole('button',{name:'Portrait',exact:true}).tap();assert.equal(await mob.locator('.tile').count(),3);
 await mob.getByRole('button',{name:'Open Before the tide',exact:true}).tap();
 assert.equal(await mob.locator('#viewer').evaluate(x=>x.open),true);
 await mob.getByRole('button',{name:'Next photograph',exact:true}).tap();assert.equal(await mob.locator('#viewerTitle').textContent(),'At the seawall');
 await mob.getByRole('button',{name:'Close photograph',exact:true}).tap();
 assert.equal(await mob.locator('#viewer').evaluate(x=>x.open),false);
 assert.deepEqual(errors,[]);console.log('PASS full autoplay sequence, compact and full-screen surfaces, filters, keyboard, focus, mobile and reduced motion');
}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})

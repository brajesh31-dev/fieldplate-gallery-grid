import {components} from './collection-data.mjs';
import {photoStudies} from './collection-photos.mjs';
import {samplePhotos} from './gallery-grid/sample.mjs';
import './gallery-grid/index.js';

const encoded = globalThis.FIELDPLATE_BUNDLE;
const photos=samplePhotos.map(x=>({...x,src:encoded?.photos[x.id]??new URL('./gallery-grid/assets/'+x.id+'.webp',import.meta.url).href}));
function photosFor(slug){
 const entries=photoStudies[slug];if(!entries)return photos;
 return entries.map(([id,title,alt])=>({
   id,title,alt,category:'Editorial',place:'Fieldplate / Original studies',ratio:.75,shape:'tall',
   src:encoded?.studies?.[id]??new URL('./studies/'+id+'.webp',import.meta.url).href
 }));
}
const $=id=>document.getElementById(id),full=$('fullPreview'),docs=$('docsPreview');
const element=(tag,cls='',text='')=>Object.assign(document.createElement(tag),{className:cls,textContent:text});
const release='0.2.1';
const distribution='https://brajesh31-dev.github.io/fieldplate-gallery-grid/';
const namedInstall=slug=>'npm install @brajesh31-dev/fieldplate-'+slug+'@'+release;
const sourceInstall=slug=>'npx shadcn@latest add '+distribution+'r/'+slug+'-'+release+'.json';
const archiveInstall=slug=>'npm install '+distribution+'packages/fieldplate-'+slug+'-'+release+'.tgz';
const message=(text)=>{$('notice').textContent=text;};
const prompts = item => 'Add the Fieldplate '+item.name+' component to my page. '+item.description+' Keep the light theme, real pointer and keyboard interaction, and honor reduced motion.';
async function clip(text,button){
 try{await navigator.clipboard.writeText(text)}catch{
   const f=element('textarea');f.value=text;f.setAttribute('readonly','');f.style.position='fixed';f.style.opacity='0';document.body.append(f);f.select();try{if(!document.execCommand('copy'))throw Error('not copied')}catch{window.prompt('Copy this text:',text);f.remove();return}finally{f.remove()}
 }
 const title=button.textContent;button.textContent='Copied';message(title+' copied.');setTimeout(()=>{button.textContent=title},900)
}
const modCache=new Map();
async function mount(slug,host,{mode,autoplay}){
 const selection=photosFor(slug);
 if(slug==='gallery-grid'){
  const view=document.createElement('fieldplate-gallery-grid');view.setAttribute('embedded','');if(mode==='full')view.setAttribute('view','full');if(autoplay)view.setAttribute('autoplay','');
  view.photos=selection;host.replaceChildren(view);return ()=>view.remove()
 }
 let pending=modCache.get(slug);
 if(!pending){pending=import(encoded?.modules[slug]??new URL('./'+slug+'/index.js',import.meta.url).href);modCache.set(slug,pending)}
 const m=await pending;
 const tag='fp-'+slug;
 if(!customElements.get(tag))return m.mount(host,selection,{mode,autoplay});
 const preview=document.createElement(tag);preview.photos=selection;if(mode==='full')preview.setAttribute('view','full');if(autoplay)preview.setAttribute('autoplay','');
 host.replaceChildren(preview);return ()=>preview.remove();
}
let closeFull=null,activeButton=null,rev=0;
async function expand(item,button){
 activeButton=button;const thisRev=++rev;
 $('fullName').textContent=item.name;$('fullMount').replaceChildren();full.showModal();
 try{const place=element('div','fullContent');$('fullMount').append(place);const end=await mount(item.slug,place,{mode:'full',autoplay:false});
 if(thisRev!==rev){end?.();place.remove()}else closeFull=end
 }catch{$('fullMount').textContent='This preview could not load.'}
}
full.addEventListener('close',()=>{rev++;closeFull?.();closeFull=null;$('fullMount').replaceChildren();activeButton?.focus()});
$('closeFull').onclick=()=>full.close();
$('closeDocs').onclick=()=>docs.close();
let seen=0;
const lazy=new IntersectionObserver(entries=>{
 for(const {target,isIntersecting} of entries){
 if(!isIntersecting)continue;
 lazy.unobserve(target);
 mount(target.dataset.slug,target,{mode:'showcase',autoplay:true}).then(()=>{
  target.dataset.ready='true';$('componentCount').textContent=components.length+' components';seen++
 }).catch(()=>{target.textContent='This component preview could not load.';target.dataset.error='true'})
 }
},{rootMargin:'110px'});
for(const [i,item] of components.entries()){
 const card=element('article','card');card.id=item.slug;const head=element('header','cardHead'),copy=element('div');
 const tag=item.slug==='gallery-grid'?'fieldplate-gallery-grid':'fp-'+item.slug;
 copy.append(element('div','chapter',String(i+1).padStart(2,'0')+' / '+item.kind.split(' / ')[1]),element('h2','',item.name),element('p','',item.description));
 head.append(copy,element('code','tag','<'+tag+'>'));card.append(head);
 const stage=element('div','stageWrap'),demo=element('div','demo');demo.dataset.slug=item.slug;stage.append(demo);card.append(stage);lazy.observe(demo);
 const foot=element('footer','cardFoot'),actions=element('div','actions'),install=namedInstall(item.slug);
 const button=(label,fn,cls='')=>{const b=element('button',cls,label);b.type='button';b.onclick=()=>fn(b);actions.append(b);return b};
 button('Show Preview',b=>expand(item,b),'primary');
 button('Copy npm',b=>clip(install,b));
 button('Copy shadcn',b=>clip(sourceInstall(item.slug),b));
 button('Copy archive',b=>clip(archiveInstall(item.slug),b));
 button('Copy HTML',b=>{
  const markup='<'+tag+' autoplay></'+tag+'>';
  const open='<script type="module">';
  const close='</scr'+'ipt>';
  const module='./'+item.slug+'/index.js';
  if(item.slug==='gallery-grid')return clip(open.replace('>',' src="'+module+'">')+close+'\n'+markup,b);
  const sample=photoStudies[item.slug]
    ?'import {photoStudies} from "./collection-photos.mjs";\nconst source=photoStudies['+JSON.stringify(item.slug)+'].map(([id,title,alt])=>({id,title,alt,category:"Editorial",ratio:.75,src:new URL("./studies/"+id+".webp",location.href).href}));'
    :'import {samplePhotos} from "./gallery-grid/sample.mjs";\nconst source=samplePhotos.map(p=>({...p,src:new URL("./gallery-grid/assets/"+p.id+".webp",location.href).href}));';
  return clip(markup+'\n'+open+'\nimport "'+module+'";\n'+sample+'\ndocument.querySelector("'+tag+'").photos=source;\n'+close,b);
 });
 button('AI prompt',b=>clip(prompts(item),b));
 button('Docs',()=>{$('docsName').textContent=item.name;$('docsBody').textContent=item.description;$('docsInstall').textContent=install;$('docsFile').textContent=item.slug+'/README.md';docs.showModal()});
 foot.append(element('code','install',install),actions);card.append(foot);$('cards').append(card)
}

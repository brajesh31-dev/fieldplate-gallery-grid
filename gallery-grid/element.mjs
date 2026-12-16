import { mountGallery } from './runtime.mjs';
import { samplePhotos } from './sample.mjs';
import { template, css } from './presentation.mjs';

const assetPath = id => new URL('./assets/'+id+'.webp', import.meta.url).href;
function validatePhotos(values) {
  if (!Array.isArray(values)) throw new TypeError('photos must be an array');
  const ids = new Set();
  return values.map(({id,title,category,place='',alt='',ratio=1,shape='square',src}) => {
    if (typeof id!=='string' || !id || ids.has(id)) throw new TypeError('photos must have unique non-empty string ids');
    if (!src || typeof title!=='string' || !title || typeof category!=='string' || !category || category==='All') throw new TypeError('photos need a src, title, and category other than All');
    const url = new URL(src, document.baseURI);
    if (!['https:','http:','blob:','file:'].includes(url.protocol) && !/^data:image\/(webp|png|jpeg|gif|avif);base64,/i.test(src)) throw new TypeError('Unsupported photo URL');
    ids.add(id);
    return Object.freeze({id,title,category,place:String(place),alt:String(alt),ratio:typeof ratio==='number'&&Number.isFinite(ratio)?Math.max(.33,Math.min(3,ratio)):1,shape,src:url.href});
  });
}
const Base=globalThis.HTMLElement??class {};
export class FieldplateGalleryGrid extends Base {
  #photos=null;
  #cleanup=null;
  #root=this.attachShadow({mode:'open'});
  static observedAttributes=['view','layout','autoplay'];
  connectedCallback(){this.#render()}
  attributeChangedCallback(){if(this.isConnected)this.#render()}
  disconnectedCallback(){this.#cleanup?.();this.#cleanup=null}
  set photos(items){this.#photos=validatePhotos(items);if(this.isConnected)this.#render()}
  get photos(){return (this.#photos??this.#defaults()).slice()}
  #defaults(){return samplePhotos.map(x=>Object.freeze({...x,src:this.assetResolver?.(x.id)??assetPath(x.id)}))}
  #render(){
    this.#cleanup?.();
    const shell=document.createElement('template');shell.innerHTML=template;
    const style=document.createElement('style');style.textContent=css;
    this.#root.replaceChildren(style,shell.content.cloneNode(true));
    this.#cleanup=mountGallery(this,this.#root,this.photos);
  }
}
if(globalThis.customElements&&!customElements.get('fieldplate-gallery-grid')) customElements.define('fieldplate-gallery-grid',FieldplateGalleryGrid);

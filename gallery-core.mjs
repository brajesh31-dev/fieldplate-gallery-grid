export const timing=Object.freeze({intro:460,stagger:43,filter:350,hover:440,viewer:320,loopHold:2850});
export function subset(photos,filter){
 return filter==='All'?photos.slice():photos.filter(x=>x.category===filter);
}
export function layoutBoxes(photos,w,mode='masonry'){
 const columns=w>=960?3:w>=560?2:1,gap=w>=560?15:12,heights=Array(columns).fill(0),cw=(w-gap*(columns-1))/columns;
 const frames=photos.map(x=>{
  const col=heights.indexOf(Math.min(...heights));
  const ratio=mode==='uniform'?1:mode==='mixed'?({tall:.71,wide:1.5,square:1}[x.shape]||1):(x.ratio||1);
  const h=cw/ratio;const y=heights[col];heights[col]+=h+gap;
  return {x:col*(cw+gap),y,w:cw,h};
 });
 return {columns,boxes:frames,height:Math.max(0,Math.max(...heights)-gap)};
}
export function nextSpotlight(visible,previous){
 if(!visible.length)return -1;
 return visible[(visible.indexOf(previous)+1)%visible.length];
}

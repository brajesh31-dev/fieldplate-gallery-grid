import test from 'node:test';
import assert from 'node:assert/strict';
import {subset,layoutBoxes,nextSpotlight,timing} from '../gallery-grid/engine.mjs';
const sample=[
 {id:'a',category:'Nature',ratio:.66,shape:'tall'},
 {id:'b',category:'Urban',ratio:1.5,shape:'wide'},
 {id:'c',category:'Nature',ratio:.71,shape:'tall'},
 {id:'d',category:'Portrait',ratio:1,shape:'square'}
];
test('category selection only exposes matching items',()=>assert.deepEqual(subset(sample,'Nature').map(x=>x.id),['a','c']));
test('responsive columns and masonry do not overlap',()=>{
 for(const [w,n] of [[390,1],[700,2],[1250,3]]){
  const {columns,boxes,height}=layoutBoxes(sample,w);
  assert.equal(columns,n);assert.ok(boxes.every(x=>x.x>=0&&x.x+x.w<=w+.1&&x.y+x.h<=height+.1));
  assert.ok(boxes.every((a,i)=>boxes.slice(i+1).every(b=>a.x+a.w<=b.x+.05||b.x+b.w<=a.x+.05||a.y+a.h<=b.y+.05||b.y+b.h<=a.y+.05)));
 }
});
test('uniform mode produces square photos and empty sets occupy zero height',()=>{const b=layoutBoxes(sample,1250,'uniform');assert.ok(b.boxes.every(x=>x.h===x.w));assert.equal(layoutBoxes([],1250).height,0)});
test('spotlight wraps within what is visibly in view',()=>{assert.equal(nextSpotlight([2,4,9],4),9);assert.equal(nextSpotlight([2,4,9],9),2);assert.equal(nextSpotlight([2,4,9],0),2);assert.equal(nextSpotlight([],4),-1);assert.ok(timing.loopHold>timing.hover*3)});

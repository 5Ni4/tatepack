import {layout} from './layout.mjs';import assert from 'node:assert/strict';import {test} from 'node:test';
test('空の選択',()=>assert.equal(layout([]),null));
for(const ratio of ['fit','4:5','3:4','1:1'])test(`切らずに並ぶ ${ratio}`,()=>{
 const images=[{width:1179,height:389},{width:1600,height:900},{width:400,height:700}];
 const c=layout(images,{ratio});assert.equal(c.rects.length,3);
 for(const [i,r] of c.rects.entries()){assert.ok(r.x>=-1e-9&&r.y>=-1e-9);assert.ok(r.x+r.width<=c.width+1e-8&&r.y+r.height<=c.height+1e-8);assert.ok(Math.abs(r.height/r.width-images[i].height/images[i].width)<1e-8);if(i)assert.ok(r.y>=c.rects[i-1].y+c.rects[i-1].height);}
 if(ratio==='fit')assert.equal(c.rects[0].width,c.width);
});
test('大量の縦長画像の出力上限',()=>{const c=layout(Array(12).fill({width:100,height:2000}));assert.ok(c.height<=4096&&c.width*c.height<=12e6)});
test('横長のスクショ2枚でも自動で縦長',()=>{const c=layout(Array(2).fill({width:1179,height:389}));assert.ok(c.height>c.width);assert.equal(c.rects[0].width,c.width)});

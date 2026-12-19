import {test} from 'node:test';
import assert from 'node:assert/strict';
import {patternColor,renderBackground} from './background.mjs';
test('pattern ink contrasts with light, dark and sampled colors',()=>{
 assert.equal(patternColor('#ffffff'),'#dbdbdb');
 assert.equal(patternColor('#171717'),'#373737');
 assert.equal(patternColor('#73bdd4'),'#63a3b6');
});
test('background is painted first and only requested geometry is drawn',()=>{
 for(const [pattern,op] of [['solid',null],['stripes','stroke'],['diagonal','stroke'],['stars','closePath'],['dots','arc']]){
  const calls=[];
  const ctx=new Proxy({}, {get:(_,key)=>(...args)=>calls.push([key,...args])});
  renderBackground(ctx,1440,1800,'#73bdd4',pattern);
  assert.deepEqual(calls[0],['fillRect',0,0,1440,1800]);
  if(op){assert.ok(calls.some(([key])=>key===op));assert.deepEqual(calls.at(-1),['restore'])}
  else assert.equal(calls.length,1);
 }
});

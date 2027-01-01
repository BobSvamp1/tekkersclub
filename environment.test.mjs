import test from 'node:test';
import assert from 'node:assert/strict';
import {client} from './tools/lab/lab.mjs';
const run=client();
const resolve=(environment={},weather='day',load=0,lv=2,sd=0)=>JSON.parse(run(
 'JSON.stringify(groundProfile(stGet({st:'+JSON.stringify({environment,ar:{lv,sd}})+'}),"'+weather+'",{load:'+load+'}))'
));
test('all 180 stadium combinations resolve repeatably and keep the prototype opt-in',()=>{
 for(let lv=0;lv<3;lv++)for(let sd=0;sd<60;sd++){
  const p=resolve({},'day',0,lv,sd);
  assert.deepEqual(p,resolve({},'day',0,lv,sd));
  assert.equal(p.local,false);
  assert.equal(p.tier,lv===2?'grassroots':lv===1?'regional':sd%3===1?'professional':'elite');
 }
 assert.ok(resolve({site:'asmyra'}).local);
 assert.ok(!resolve({site:'asmyra'},'day',0,2,1).local);
 assert.equal(run('stGet({}).environment'),undefined);
});
test('small ground can be well maintained and overrides do not leak',()=>{
 const p=resolve(),q=resolve({quality:1,maintenance:1,wear:0,pattern:'checks'});
 assert.ok(q.loss<p.loss && q.traffic<p.traffic);
 assert.equal(q.pattern,'checks');assert.deepEqual(resolve(),p);
});
test('drainage, rain and heavy use, including a worn elite pitch',()=>{
 const a=resolve({drainage:0},'rain'),b=resolve({drainage:1},'rain');
 assert.ok(a.water>b.water && a.slurry>b.slurry && a.slurry>resolve().slurry);
 assert.ok(resolve({tier:'elite'},'rain',1).traffic>resolve({tier:'elite'}).traffic);
});
test('reject invalid inputs, clamp values and prevent soil on synthetic surfaces',()=>{
 const p=resolve({surface:'synthetic',tier:'constructor',soil:8,maintenance:-1,wear:'invalid',pattern:'oops'},'rain',1);
 assert.equal(p.tier,'grassroots');assert.equal(p.soil,1);assert.equal(p.maintenance,0);
 assert.equal(p.wear,resolve().wear);assert.equal(p.pattern,'stripes');
 assert.equal(p.slurry,0);assert.equal(p.exposed,0);
});

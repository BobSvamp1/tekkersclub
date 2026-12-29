import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const html=fs.readFileSync(new URL('./public/index.html',import.meta.url),'utf8'),src=fs.readFileSync(new URL('./public/studio.js',import.meta.url),'utf8');
/* the pure part of the studio, without a page */
const pure=()=>{const a=src.indexOf('const KEY='),b=src.indexOf('/* ---------- scenes'),c=src.indexOf('const has='),d=src.indexOf('/* ---------- where everybody'),e=src.indexOf('function at(L,t)'),f=src.indexOf('/* ---------- the engine');
  return new Function('api','S',src.slice(a,b)+'const ID=()=>0;'+src.slice(c,d)+src.slice(e,f)+';return{check,at,evalCam}')};
const api={P:[{look:{}},{look:{}}],CLUBS:[{n:'A'},{n:'B'}]};

test('the studio is fetched for ?studio and for nobody else',()=>{
  assert.equal(html.split('/studio.js').length-1,2);/* the comment and the one place that fetches it */
  assert.match(html,/if\(\/\[\?&\]studio\\b\/\.test\(location\.search\)\)\{/);
});
test('a scene code from outside: wrong numbers are put right, unknown movements and broken cameras are left out',()=>{
  const{check}=pure()(api,null);
  for(const x of[null,{},{v:2,men:[]},{v:1},{v:1,men:'x'}])assert.equal(check(x),null);
  const s=check({v:1,len:1e9,name:'x'.repeat(500),men:[{id:-4,path:'no',acts:[{t:1,k:'__proto__'},{t:2,k:'roar',s:NaN}]},{id:1,path:[{t:3,x:1e9,z:5},{t:1,x:2,z:3}]}],cams:[{t:0,e:[1],a:2},{t:0,e:[1,2,3],a:[4,5,6],v:999,fl:7}],fx:[{k:'constructor'},{k:'conf',t:1,s:2}]});
  assert.equal(s.len,40);assert.equal(s.name.length,60);assert.deepEqual(s.men[0].acts,[{t:2,k:'roar',s:2}]);assert.deepEqual(s.men[1].path.map(k=>k.t),[1,3]);assert.equal(s.men[1].path[1].x,80);
  assert.equal(s.cams.length,1);assert.equal(s.cams[0].v,80);assert.equal(s.cams[0].fl,undefined);assert.deepEqual(s.fx,[{t:1,k:'conf',s:2}]);assert.deepEqual(check(s),s,'a second time changes nothing');
});
test('a path goes through its places without a jerk, and a camera that follows keeps its distance',()=>{
  const men=[{path:[{t:0,x:10,z:10},{t:1,x:16,z:12},{t:2,x:20,z:18},{t:4,x:20,z:18}]}],S={men,cams:[{t:0,e:[10,2,20],a:[10,1,10],v:30,fl:0}]},{at,evalCam}=pure()(api,S),L=men[0].path;
  for(const k of L){const q=at(L,k.t);assert.ok(Math.hypot(q.x-k.x,q.z-k.z)<1e-6)}
  let v=null;for(let t=0;t<4;t+=1/60){const q=at(L,t);if(v)assert.ok(Math.hypot(q.vx-v.vx,q.vz-v.vz)<.8,'jerk at '+t);v=q;const c=evalCam(t);assert.ok(Math.abs(c.e[0]-q.x)<1e-6&&Math.abs(c.e[2]-q.z-10)<1e-6)}
});

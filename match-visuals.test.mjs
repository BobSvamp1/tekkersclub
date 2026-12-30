import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {client} from './tools/lab/lab.mjs';

test('mowing follows the match light, plain grass stays neutral and the pitch is repeatable',()=>{
  const run=client();
  const result=run(`(()=>{
    window.setup(714);
    const create=document.createElement;
    try{
      let pixels;
      const image=(w,h)=>({data:new Uint8ClampedArray(w*h*4).fill(120)});
      const ctx={getImageData:(x,y,w,h)=>image(w,h),createImageData:image,
        putImageData:d=>{pixels=d.data},drawImage(){}};
      document.createElement=()=>({getContext:()=>ctx});
      const dst={save(){},restore(){},beginPath(){},rect(){},clip(){},drawImage(){}};
      function sample(pattern,sun){
        M.g3={W:{sun:[sun,.8,-.25]}};
        softCut(dst,0,0,810,1180,pattern);
        let hash=0;
        for(let i=1;i<pixels.length;i+=124)hash=(Math.imul(hash,31)+pixels[i])|0;
        return hash;
      }
      return ST_GR.map(gr=>[gr,sample(gr,-.6),sample(gr,.6),sample(gr,-.6)]);
    }finally{document.createElement=create}
  })()`);
  for(const [gr,a,b,c] of result){
    assert.equal(a,c,gr);
    assert.equal(a===b,gr==='plain',gr);
  }
  assert.equal(new Set(result.map(r=>r[1])).size,result.length);
});

test('static shading respects covered, open and missing stands in every stadium',()=>{
  const run=client();
  const values=run(`ARV.flat().flatMap(A=>[A.W,A.E,A.N,A.S].map((q,i)=>{
    const d=.5+.82*q.r;
    const at=v=>standAO(A,...[[-9-v,52],[77+v,52],[34,-9-v],[34,114+v]][i]);
    return [q.r,q.f,at(0),at(d)];
  }))`);
  for(const [rows,roof,front,back] of values){
    assert.equal(front,1);
    if(!rows)assert.equal(back,1);
    else assert.ok(back>=.7 && back<front && (roof?back<.85:back>.85));
  }
});

test('the glow after the picture: one copy and one pass, never with "Smooth", on a phone that cannot, or over a picture that must be see-through; and it goes before anything else',()=>{
  const post=readFileSync(new URL('src/graphics/post.js',import.meta.url),'utf8'),frame=readFileSync(new URL('src/graphics/frame.js',import.meta.url),'utf8');
  assert.match(post,/if\(g\.noPost\|\|!g\.q\|\|GFX\.v==='smooth'\|\|M\.solo\|\|M\.wall\)return/);
  assert.match(post,/catch\(e\)\{[^}]*g\.noPost=1/);
  assert.equal((post.match(/drawArrays\(/g)||[]).length,1);
  assert.match(frame,/if\(g\.po&&!g\.noPost\)g\.poOut=g\.poOut\|\|now;else if\(g\.q\)g\.q=0/);
  assert.ok(frame.indexOf('postDraw(g)')<frame.lastIndexOf('g3Over(now,rigs)'),'names and arrows are drawn on top, without glow');
});

test('the walk-out goes dark once, at its start: not in the middle of a picture that stands still',()=>{
  const run=client(),r=run(`(()=>{window.setup(3,75,75,1);const add=[],g0=M.g3,i0=M.intro;M.g3={sk:1};M.geo=M.geo||{W:400,H:800};M.cam=M.cam||{};M.el={classList:{add(){},remove(){},toggle(){}}};M.shot=null;M.cutT=undefined;M.introE=5000;M.intro={t:0};
    let last;for(let t=0;t<12100;t+=33){M.intro.t=t;if(t>8900)M.intro.l=1;g3Shot(1000+t);if(M.cutT!==last){last=M.cutT;add.push(t)}}
    M.g3=g0;M.intro=i0;return add})()`);
  assert.deepEqual(JSON.parse(JSON.stringify(r)),[0]);
});

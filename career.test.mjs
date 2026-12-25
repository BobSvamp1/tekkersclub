/* the player career: the world, whole careers played without a screen, and matches in the engine with one man steered by hand */
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {webcrypto} from 'node:crypto';
const file=p=>readFileSync(new URL('./'+p,import.meta.url),'utf8');
const script=file('public/index.html').split('<script>')[1].split('</script>')[0];
function client(){
 const noop=()=>{},store=new Map();
 const node=new Proxy(function(){},{get(_,k){if(k===Symbol.toPrimitive)return()=>0;if(k==='getContext')return t=>t==='webgl2'?null:node;if(k==='querySelectorAll')return()=>[];if(k==='contains'||k==='matches')return()=>false;return node},set(){return true},apply(){return node},construct(){return node}});
 const doc={documentElement:node,body:node,head:node,createElement:()=>node,querySelector:s=>s.includes('.sh.in')?null:node,querySelectorAll:()=>[],getElementById:()=>null,addEventListener:noop};
 const ctx={document:doc,navigator:{userAgent:''},location:{search:'',hostname:'test.invalid',reload:noop},localStorage:{getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,v),removeItem:k=>store.delete(k)},sessionStorage:{getItem:()=>null,setItem:noop},matchMedia:node,requestAnimationFrame:noop,addEventListener:noop,ResizeObserver:node,MutationObserver:node,URLSearchParams,performance,crypto:webcrypto,setInterval:noop,clearInterval:noop,setTimeout:()=>0,clearTimeout:noop,fetch:()=>new Promise(()=>{}),innerWidth:390,innerHeight:844,devicePixelRatio:1,history:node,console};
 ctx.window=ctx;ctx.Math=Object.create(Math);const end=script.lastIndexOf('ntLoad();');
 new Function(...Object.keys(ctx),script.slice(0,end)+'\nwindow.runTest=source=>eval(source);\n'+script.slice(end))(...Object.values(ctx));return ctx.runTest}
const run=client();
run(`S.snd=0;endMatch=()=>{M.over=1};globalThis.K=CR._;
globalThis.born=(seed,cn=0,p='ST')=>{const w=K.newWorld(cn,seed);K.C=w;w.my=w.div[2][4];w.me=K.addMan(w,w.my,K.newMe({f:'Test',l:'Man',n:0,p,fc:3,num:9}));w.cl[w.my].f=K.FPOS[p];Object.assign(w,{trust:46,rl:1,cash:0,focus:1,form:[],susp:0,st:{m:0,xi:0,g:0,a:0,r:0,mom:0}});return w}`);
const J=s=>JSON.parse(run(`JSON.stringify((()=>{${s}})())`));
test('a new world: thirty clubs in three divisions, full squads, no face twice, and every club meets every other twice',()=>{
 for(const cn of[0,1,2,3,4]){const r=J(`const w=born(${50+cn},${cn}),f=Object.entries(w.pl).filter(([i])=>+i!==w.me).map(([,m])=>m.fc);return{cl:w.cl.length,n:new Set(w.cl.map(c=>c.n)).size,sq:w.cl.map(c=>c.sq.length),ok:w.fx.every((F,d)=>F.length===18&&F.every(R0=>new Set(R0.flat()).size===10)&&new Set(F.flat().map(m=>m.join())).size===90),f:f.length-new Set(f).size,str:w.div.map(D=>D.reduce((s,k)=>s+K.strOf(k),0)/10),bad:w.cl.filter(c=>badName(c.n)).map(c=>c.n),size:JSON.stringify(w).length}`);
  assert.equal(r.cl,30);assert.equal(r.n,30);assert.ok(r.sq.every(n=>n===20||n===21),r.sq.join());assert.ok(r.ok);assert.equal(r.f,0);assert.ok(r.str[0]>r.str[1]+6&&r.str[1]>r.str[2]+6,r.str.join());assert.deepEqual(r.bad,[]);assert.ok(r.size<200000,'save '+r.size)}
});
test('fifteen seasons: the divisions keep their level, squads stay whole, the cup has a winner every year and the career counts',()=>{
 const r=J(`const out=[];for(const sd of[7,8,9]){const w=born(sd,sd%5),lv=[],cups=[];let seasons=0,big=0,moves=0;for(let s=0;s<15;s++){let g=0;while(w.t<K.CAL.length&&g++<60){const n=K.next();if(!n)break;const ro=K.role(),rat=6.2+Math.random()*2.2;w.st.m++;w.st.r+=rat;w.trust=Math.min(100,Math.max(5,w.trust+(rat-6.55)*6));K.grow(rat,ro.start?1:.5);K.play(K.simOne(n.h,n.a,n.k==='C'))}
   K.finish();cups.push(w.cup.w!=null);lv.push(w.div.map(D=>D.reduce((a,k)=>a+K.strOf(k),0)/10));if(w.end.off.length&&Math.random()<.6){K.turn(0);moves++}else K.turn(null);seasons++;}
  out.push({seasons,lv:lv[14].map(x=>+x.toFixed(1)),first:lv[0].map(x=>+x.toFixed(1)),cups:cups.every(Boolean),sq:Math.min(...w.cl.map(c=>c.sq.length)),gk:w.cl.every(c=>c.sq.some(i=>w.pl[i].p==='GK')),me:Math.round(w.pl[w.me].o),age:w.pl[w.me].a,peak:Math.max(...w.hist.map(h=>h.o)),div:w.hist.map(h=>h.d).join(''),moves,top:Math.round(Math.max(...Object.values(w.pl).map(m=>m.o))),stars:Object.values(w.pl).filter(m=>m.o>=88).length,mine:w.cl.filter(c=>c.sq.includes(w.me)).length,size:JSON.stringify(w).length})}return out`);console.log(JSON.stringify(r));
 for(const x of r){assert.equal(x.seasons,15);assert.ok(x.cups&&x.gk&&x.sq>=19,JSON.stringify(x));assert.equal(x.mine,1);assert.equal(x.age,32);assert.ok(Math.abs(x.lv[0]-78)<5&&Math.abs(x.lv[2]-58)<5&&x.lv[0]>x.lv[1]+5,x.lv.join());assert.ok(x.peak>72&&x.peak<=99,'peak '+x.peak);assert.ok(x.stars<40,'stars '+x.stars);assert.ok(x.size<260000)}
});
/* somebody who plays decently: runs at goal, passes on, asks for the ball and tackles when he is close */
run(`globalThis.bot=(C,E,i,s)=>{const me=C.me,o=E.own;C.press=E.dead?(i%40?null:'b'):null;C.jx=C.jy=0;if(!me||E.dead)return;
 if(o===me){const gx=34-me.e.x,gy=-me.e.y,l=Math.hypot(gx,gy)||1;C.jx=gx/l*.6+Math.sin(E.t)*.4;C.jy=gy/l;const h=E.t-(me.e.got||0);if(l<20&&h>.4)C.press='b';else if(h>1.3)C.press='a'}
 else if(o&&o.side===0){if(E.t-(s.c||-9)>2.5&&!e2IsOff(E,me)){C.press=me.e.y<40?'b':'a';s.c=E.t}}
 else if(o){const dx=o.e.x-me.e.x,dy=o.e.y+1-me.e.y,d=Math.hypot(dx,dy)||1;if(d<14){C.jx=dx/d;C.jy=dy/d}if(d<1.6&&E.t-(s.p||-9)>1.2){C.press='a';s.p=E.t}}};
globalThis.playOne=(seed,idle)=>{Math.random=_rng=mulberry(seed);const w=K.C,t=w.t,bench=!K.role().start;K.kick();const crI=M.crI;M.q.at(-1).fn();M.paused=0;const s={},m0=M.min;let i=0,oth=0,mates=0;const T0=e2TackleRes;e2TackleRes=function(E,q,o,oa,kt,hu){if(q.side===0){if(M.ctl&&q===M.ctl.me){if(!kt)oth++}else mates++}return T0(E,q,o,oa,kt,hu)};
 try{for(;i<60*420&&!M.over;i++){const E=M.e2;if(E.dead&&E.dead.k==='ht')e2Resume();if(M.ctl&&!idle)bot(M.ctl,E,i,s);e2Tick(1000/60,1000+i*16.67);if(!isFinite(E.ball.x))throw Error('NaN')}}finally{e2TackleRes=T0}
 const id=M.cr.id,inn=M.sq[0].xi.includes(id),lock=M.ctl&&M.ctl.lock===id,all=[];M.sq.forEach((q,sd)=>q.xi.forEach(x=>all.push({s:sd,id:x,r:Math.min(10,Math.max(4,(M.rat[sd+'-'+x]??6.4)))})));
 const g=M.g.slice(),h=M.cb({ga:g[0],gb:g[1],pen:g[0]===g[1]&&M.opt.ko?[5,4]:null,w:g[0]>g[1]?0:g[1]>g[0]?1:-1,all}).html,o={over:M.over,bench,m0,sec:i/60,g,touch:M.cr.touch,ok:M.cr.ok,ps:M.cr.ps,rat:w.last.rat,goals:w.last.g,oth,mates,inn,lock,t:w.t-t,home:crI.home,html:h.includes('Continue'),n:P.length>640};CR.unload();o.len=P.length;o.left=Object.keys(P).length;M=null;return o}`);
test('your matches: one man in your hands, the others defend by themselves, and everything is put back afterwards',()=>{
 const r=J(`const out=[];for(const p of['ST','CAM','LW'])for(const sd of[1,2]){const w=born(100+sd,sd,p);w.trust=sd===1?90:46;w.pl[w.me].o+=sd===1?6:-6;K.next();out.push({p,...playOne(sd*10+p.length)})}return out`);console.table(r);
 for(const x of r){assert.ok(x.over&&x.inn&&x.lock&&x.n&&x.html,JSON.stringify(x));assert.equal(x.t,1);assert.equal(x.len,640);assert.equal(x.left,640);assert.equal(x.oth,0,'he never tackles unless you press');assert.ok(x.rat>=4&&x.rat<=10);if(!x.bench)assert.ok(x.touch>=8&&x.sec<360,JSON.stringify(x));else assert.ok(x.m0===60&&x.sec<140,JSON.stringify(x))}
 assert.ok(r.reduce((a,x)=>a+x.mates,0)>4,'team-mates tackle');assert.ok(r.some(x=>x.bench)&&r.some(x=>!x.bench));
});
test('the ordinary matches are as before: nobody is locked, and one stick still speaks for the whole side',()=>{
 const r=J(`M={sq:[{},{}],pl:[],ctl:{jx:0,jy:0,me:null,press:null,mode:''}};const a={side:0,slot:4},b={side:0,slot:9};M.ctl.me=a;const x=[!!e2Mine(a),!!e2Mine(b),e2Lone(a)];M.ctl.lock=7;M.ctl.jx=1;const y=[!!e2Mine(a),!!e2Mine(b),e2Lone(a),e2Lone(b)];M=null;return[x,y]`);
 assert.deepEqual(r,[[true,true,false],[true,false,true,false]]);
});

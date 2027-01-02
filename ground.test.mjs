/* the training ground: everything stands where its light was baked, he can walk all the way, and nobody says what he must not say */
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
globalThis.born=(seed,cn=0,p='ST')=>{const w=K.newWorld(cn,seed);K.C=w;w.my=w.div[2][4];w.me=K.addMan(w,w.my,K.newMe({f:'Test',l:'Man',n:0,p,fc:3,num:9}));w.cl[w.my].f=K.FPOS[p];K.begin({});return w}`);
const J=s=>JSON.parse(run(`JSON.stringify((()=>{${s}})())`));
const bin=(()=>{const b=readFileSync(new URL('./public/rooms/ground.bin',import.meta.url)),n=b.readUInt32LE(0);return JSON.parse(b.subarray(4,4+n))})();
test('the light that is baked belongs to the building as it stands now',()=>{
 const r=J(`const B=grBuild();return{S:B.S,H:B.H,n:B.Q.length,out:B.Q.filter(q=>q.lw&&(q.lx+q.lw>B.S||q.ly+q.lh>B.H)).length}`);
 assert.equal(bin.S,r.S);assert.equal(bin.H,Math.ceil(r.H/4)*4,'a piece has been moved: bake again, see scripts/ground');assert.equal(r.out,0);assert.ok(bin.pr.length>90&&bin.pr.every(p=>p[1].every(v=>v>=0&&v<12)))});
test('he can walk from the dressing room into every room and out to the pitch, and through no wall',()=>{
 const r=J(`const pl=K.GRPL.ground,p={x:2.1,z:.15},go=(x,z)=>{for(let i=0;i<900;i++){const d=Math.hypot(x-p.x,z-p.z);if(d<.1)return 1;p.x+=(x-p.x)/d*.03;p.z+=(z-p.z)/d*.03;K.grPush(pl,p,.25,[])}return 0};const a=[go(3.6,0),go(6.1,0),go(6.1,3.6),go(8.6,3.7),go(6.1,3.6),go(6.1,9.3),go(2,9.3),go(1.7,6.8),go(1.7,9.3),go(6.1,9.3),go(6.1,12),go(6.1,18),go(6.1,26)];p.x=0;p.z=0;const w=[go(0,-9),go(-9,0),go(0,9)];return{a,w,p}`);
 assert.ok(r.a.every(v=>v===1),r.a.join());assert.deepEqual(r.w,[0,0,0])});
test('there is a way between all the places where somebody can be',()=>{
 const r=J(`const bad=[];for(const pl of Object.values(K.GRPL)){const ids=new Set();for(const s of pl.spots){if(ids.has(s.id))bad.push('twice '+s.id);ids.add(s.id);if(s.k==='stand'){const a={x:s.x,z:s.z};K.grPush(pl,a,.15,[]);if(Math.hypot(a.x-s.x,a.z-s.z)>.01)bad.push('in a wall '+s.id)}if(s.id==='t4'||s.id==='t5')continue;for(const from of[[2.4,.1],[6.1,9.3],[6.1,22.5]])if(!K.grPath(pl,from,K.grDoor(s)))bad.push('no way to '+s.id)}for(const q of GRSEAT){const d=[q.x+Math.sin(q.a)*.80,q.z+Math.cos(q.a)*.80];if(!K.grPath(pl,[6.1,9.3],d))bad.push('seat '+q.x+','+q.z)}for(let z=0;z<pl.rooms.length;z++)if(!pl.sees[z].includes(z))bad.push('sees '+z)}return[...new Set(bad)]`);assert.deepEqual(r,[])});
/* weeks at the training ground without a picture: every day, before and after */
run(`globalThis.visit=(slot)=>{const N=K.grNow();N.slot=slot;const pl=K.GRPL.ground,G={pl,N,K:K.grCast(N),p:{x:2.1,z:.15,a:0,v:0},t:0,rnd:mulberry(7+N.d),L:[],C:BIN.c};G.ev=K.grEvent(N,G.K);G.L=K.grPeople(G);return G}`);run('globalThis.BIN='+JSON.stringify({c:bin.c}));
test('everybody is somebody from his club and has something to say; nothing is given away, and nothing is a number',()=>{
 const r=J(`const bad=[],words=new Map(),ev={};let n=0;for(const[sd,p]of[[3,'ST'],[4,'CM'],[5,'CB'],[6,'LW']]){const w=born(sd,sd%5,p);for(let g=0;g<30;g++){const nx=K.next();if(!nx)break;if(!nx.wait){const W=K.weekOf();for(let d=0;d<Math.min(W.i,5);d++){if(!w.dy||w.dy.d===0&&d)w.dy={k:K.wkKey(),d,f:90,p:2};w.dy.d=d;if(w.gr){w.gr.s=0;w.gr.d=-1}for(const slot of[0,1]){K.grDay().s=slot;const G=visit(slot),sq=w.cl[w.my].sq.map(Number);if(G.ev)ev[G.ev.k]=(ev[G.ev.k]||0)+1;
   const S=G.K.seats.filter(i=>i!=null);if(new Set(S).size!==S.length)bad.push('seat');if(new Set(G.L.map(q=>q.k)).size!==G.L.length)bad.push('key');if(G.L.filter(q=>q.boss).length!==1)bad.push('boss');if(new Set(G.L.map(q=>q.sp.id)).size!==G.L.length)bad.push('spot '+G.L.map(q=>q.sp.id));
   for(const q of G.L){if(q.i!=null&&!sq.includes(q.i))bad.push('who');for(let k=0;k<4;k++){const T=K.grTalk(q,G.N,G.K);n++;const all=[T.t,...(T.r||[]).flatMap(o=>[o[0],o[1]])];for(const s of all){if(k===0)words.set(s,(words.get(s)||0)+1);if(!s||typeof s!=='string'||/undefined|NaN|null|[{}|]|\\\\w>/.test(s)||/ahead of you|overall|rated/i.test(s)||s.length>430)bad.push(q.k+(q.ev?q.ev.k:'')+': '+s)}if(!T.r||!T.r.length)break;T.r[(g+d+k)%T.r.length][2]?.()}}}}}
  K.auto(6+g%4*.6,{g:g%3?0:2})}}const top=[...words].sort((a,b)=>b[1]-a[1]).slice(0,4);return{bad:[...new Set(bad)].slice(0,8),n,words:words.size,ev,top}`);
 assert.deepEqual(r.bad,[]);assert.ok(r.n>6000&&r.words>500,r.n+' '+r.words);for(const k of['boss','extra','advice','party'])assert.ok(r.ev[k],k+' never happens: '+JSON.stringify(r.ev));if(process.env.SHOW)console.log(r)});
test('they live their day: they walk, sit down and get up, go out to the pitch before training, and nobody ends up in a wall',()=>{
 const r=J(`const bad=[];let out=0,all=0,sat=0,conv=0;const w=born(11,1,'ST');for(let g=0;g<5;g++)K.auto(7,{g:1});for(const kind of['tr','ro','ta'])for(const slot of[0,1]){const G=visit(slot);G.N.kind=kind;G.ev=null;G.L=K.grPeople(G);const was=new Map(G.L.map(q=>[q,[q.x,q.z]]));for(let i=0;i<60*300;i++){G.t+=16.7;K.grLive(G,1/60);if(i%20===0)for(const q of G.L){if(!isFinite(q.x+q.z+q.a))bad.push('nan '+q.k);if(q.cv)conv++;if(q.st==='walk'){const a={x:q.x,z:q.z};K.grPush(G.pl,a,.06,[]);if(Math.hypot(a.x-q.x,a.z-q.z)>.05)bad.push('wall '+q.k+' '+q.x.toFixed(2)+','+q.z.toFixed(2)+' to '+(q.to&&q.to.id))}const o=was.get(q),d=Math.hypot(q.x-o[0],q.z-o[1]);if(d>.9)bad.push('jump '+q.k+' '+d.toFixed(2)+' '+q.st);was.set(q,[q.x,q.z])}}for(const q of G.L)if(q.i!=null){if(q.s)sat++;if(kind!=='ro'&&!slot){all++;if(G.pl.room(q.x,q.z)===G.pl.out)out++}}}return{bad:[...new Set(bad)].slice(0,8),out,all,sat,conv}`);
 assert.deepEqual(r.bad,[]);assert.ok(r.out>=r.all*.75,r.out+' of '+r.all+' on the pitch');assert.ok(r.sat>4&&r.conv>1000,JSON.stringify(r))});
test('what is between them lasts: it grows with matches and talks, cools without them, and a man who has been asked to stay remembers it',()=>{
 const r=J(`const w=born(21,0,'ST');for(let g=0;g<4;g++)K.auto(7,{g:1});const i=+w.cl[w.my].sq.find(i=>+i!==w.me&&K.grNat(+i)==='open'),s=K.grSo(i),a=s.w;for(let k=0;k<12;k++){w.gr=null;K.grMeet(i,'warm','win')}const b=K.grSo(i).w;s.u=s.t-60;const c=K.grSo(i).w;w.gr=null;K.grMeet(i,'edge','loss');const d=K.grSo(i).w;return{a,b,c,d,m:s.m,size:JSON.stringify(w.so).length}`);
 assert.ok(r.b>r.a+3,JSON.stringify(r));assert.ok(r.c<r.b&&r.c>r.a-1);assert.ok(r.d<r.c);assert.equal(r.m[0][0],'loss');assert.ok(r.size<9000)});

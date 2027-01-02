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
test('he can walk from the dressing room to the pitch, and through no wall',()=>{
 const r=J(`const p={x:2.1,z:.15},go=(x,z)=>{for(let i=0;i<900;i++){const d=Math.hypot(x-p.x,z-p.z);if(d<.1)return 1;p.x+=(x-p.x)/d*.03;p.z+=(z-p.z)/d*.03;K.grPush(p,.27,[])}return 0};const a=[go(3.6,0),go(6.1,0),go(6.1,12),go(6.1,18),go(6.1,26)];p.x=0;p.z=0;const w=[go(0,-9),go(-9,0),go(0,9)];return{a,w,p}`);
 assert.deepEqual(r.a,[1,1,1,1,1]);assert.deepEqual(r.w,[0,0,0])});
test('everybody is somebody from his club, sits at his own place and has something to say that gives nothing away',()=>{
 const r=J(`const bad=[],words=new Set();let n=0;for(const[sd,p]of[[3,'ST'],[4,'CM'],[5,'CB'],[6,'CB'],[7,'LW']]){const w=born(sd,sd%5,p);for(let g=0;g<26;g++){const nx=K.next();if(!nx)break;if(!nx.wait){const C0=K.grCast(),L=K.grPlaces(C0),sq=w.cl[w.my].sq;if(new Set(C0.seats.filter(i=>i!=null)).size!==C0.seats.filter(i=>i!=null).length)bad.push('seat');const nums=Object.values(C0.num);if(new Set(nums).size!==nums.length)bad.push('number');if(L.filter(q=>q.boss).length!==1)bad.push('boss');if(new Set(L.map(q=>q.k)).size!==L.length)bad.push('key');
  for(const q of L){if(!q.boss&&!sq.some(i=>+i===q.i))bad.push('who');if(!q.s){const a={x:q.x,z:q.z};K.grPush(a,.2,[]);if(Math.hypot(a.x-q.x,a.z-q.z)>.01)bad.push('in a wall '+q.k)}const T=K.grTalk(q);n++;const all=[T.t,...(T.r||[]).flatMap(o=>[o[0],o[1]])];for(const s of all){words.add(s);if(typeof s!=='string'||/undefined|NaN|null|\\$\\{/.test(s)||/better player|ahead of you|first choice|overall|rated/i.test(s)||s.length>190)bad.push(s)}(T.r||[]).forEach(o=>o[2]&&o[2]());K.grWeek().d[q.k]=1;if(K.grTalk(q).r&&q.k!=='boss')bad.push('twice '+q.k)}}
  K.auto(6+g%4,{g:g%3?0:2})}}return{bad:[...new Set(bad)].slice(0,8),n,words:words.size}`);
 assert.deepEqual(r.bad,[]);assert.ok(r.n>600&&r.words>60,r.n+' '+r.words)});

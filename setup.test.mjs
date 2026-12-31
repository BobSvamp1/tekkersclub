/* setting up a career, and several of them on one device */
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
const A=async s=>JSON.parse(await run(`(async()=>JSON.stringify(await (async()=>{${s}})()))()`));
test('a career is set up step by step: the same clubs stay while he goes back, a new country starts them over, and what he chose is in the career',async()=>{
 const r=await A(`ACT.close=()=>{};root0=0;K.C=null;K.slotSet(0);K.suNew(0);const d=K.draft,o={};d.f='Emil';d.l='Test';d.fc=3;d.k=K.lookOf(3);o.steps=K.STP.join();await K.suWorld(d);const w=K.C0;d.kc=7;const kn=w.cl[7].n;await K.suOffers(d);const c1=d.club.join(),n1=d.club.map(k=>K.C0.cl[k].n).join();d.pick=1;
  d.p='CB';d.a=24;await K.suOffers(d);o.same=d.club.join()===c1&&d.club.map(k=>K.C0.cl[k].n).join()===n1&&d.pick===1&&K.C0.cl[7].n===kn;o.vet=d.me.a===24&&d.me.p==='CB';o.whole=K.C0.cl.every(c=>c.sq.length>=16);
  d.cn=1;await K.suWorld(d);o.reset=d.pick===null&&d.kc===null;await K.suOffers(d);d.pick=0;d.kc=d.club[0];d.dm='home';d.dif=1;d.num=5;d.l='Ny';const club=K.C0.cl[d.club[0]].n;o.html=['world','story','club','match','done'].every(s=>{const h=K.SUO[s](d);return h.length>200&&!/undefined|NaN/.test(h)});
  await K.suSign();const v=K.C;K.pz=null;o.in=[v.cl[v.my].n===club,v.dif,v.dm,v.kc===v.my,v.pl[v.me].l,v.pl[v.me].num,K.supV(v.my)];o.hard=[K.hardC(.65),K.hardC(1.2)];while(!v.dmd&&K.next()&&v.t<12)K.auto(7);o.dream=!!v.dmd&&v.mo.some(q=>q.k==='dream');const back=K.wire(JSON.parse(JSON.stringify(v)));o.kept=[back.dif,back.dm,back.kc===v.kc];return o`);
 assert.equal(r.steps,'world,you,look,play,story,club,match,done');assert.ok(r.same&&r.vet&&r.whole&&r.reset&&r.html,JSON.stringify(r));assert.deepEqual(r.in,[true,1,'home',true,'Ny',5,58]);assert.ok(Math.abs(r.hard[0]-.9)<1e-9&&r.hard[1]===1.3);assert.ok(r.dream,JSON.stringify(r));assert.deepEqual(r.kept,[1,'home',true]);
});
test('three careers live side by side: each keeps its own, the old one stays where it was, and one that is deleted takes nothing with it',async()=>{
 const r=await A(`const L=[],o={},mk=(s,seed,l)=>{K.slotSet(s);const w=K.newWorld(s,seed);K.C=w;w.my=w.div[2][4];w.me=K.addMan(w,w.my,K.newMe({f:'Man',l,n:0,p:'ST',fc:3,num:9}));w.cl[w.my].f='433';K.begin({});for(let i=0;i<=s;i++)K.auto(7);K.keep();return w};
  mk(0,11,'Ett');mk(1,12,'Tva');mk(2,13,'Tre');o.key=!!localStorage.getItem('tekkers-career:'+(AC.user&&AC.user.id||'guest'));o.all=K.svList().map(q=>q&&q.l);K.SV={L:K.svList()};await K.svGo(0);o.a=[K.C.pl[K.C.me].l,K.C.log.length,K.slotOf()];K.auto(8);await K.svGo(2);o.b=[K.C.pl[K.C.me].l,K.C.log.length];await K.svGo(0);o.c=[K.C.pl[K.C.me].l,K.C.log.length];
  await K.svDel(1);o.left=K.svList().map(q=>q&&q.l);o.cur=K.C&&K.C.pl[K.C.me].l;await K.svDel(0);o.end=K.svList().map(q=>q&&q.l);o.sl=K.slotOf();o.keys=[...new Set([0,1,2].map(K.KEYC))].length;o.ph=[0,1].map(K.PHKEY);return o`);
 assert.ok(r.key);assert.deepEqual(r.all,['Ett','Tva','Tre']);assert.deepEqual(r.a,['Ett',1,0]);assert.deepEqual(r.b,['Tre',3]);assert.deepEqual(r.c,['Ett',2]);assert.deepEqual(r.left,['Ett',null,'Tre']);assert.deepEqual(r.end,[null,null,'Tre']);assert.equal(r.sl,2);assert.equal(r.keys,3);assert.deepEqual(r.ph,['tekkers-photos','tekkers-photos:1']);
});

test('the printed look: words can be read on every club\'s sheet, no opponent comes in the yellow of the house, and the list of players is whole after a picture',async()=>{
 const r=await A(`const L=h=>{const n=parseInt(h.slice(1),16),f=v=>{v/=255;return v<=.03928?v/12.92:Math.pow((v+.055)/1.055,2.4)};return .2126*f(n>>16)+.7152*f(n>>8&255)+.0722*f(n&255)},cr=(a,b)=>{const x=L(a),y=L(b);return(Math.max(x,y)+.05)/(Math.min(x,y)+.05)};
  const w=K.newWorld(0,77);K.C=w;const S0=w.cl.map((c,k)=>K.sheetC(k)),low=S0.map(h=>[h,cr(h,tkInk(h))]).filter(x=>x[1]<4.45),O=[...CLUBS,...w.cl].map(c=>tkOther(c)),lo2=O.map(h=>[h,cr(h,tkInk(h))]).filter(x=>x[1]<4.45),yl=O.filter(h=>{const n=parseInt(h.slice(1),16);return Math.hypot((n>>16)-255,(n>>8&255)-214,(n&255)-10)<=95});
  const n=P.length;try{await K.hrTake('team','x',K.hrTeam([1,2,3],CLUBS[0]))}catch(e){}return{low,lo2,yl,n:P.length===n,w:[tkW('AB')>0,/--fw:/.test(tkPrint('Emil'))]}`);
 assert.deepEqual(r.low,[]);assert.deepEqual(r.lo2,[]);assert.deepEqual(r.yl,[]);assert.ok(r.n&&r.w.every(Boolean));
});

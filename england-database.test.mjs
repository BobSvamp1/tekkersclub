/* custom databases: the file format, what a bad file can do (nothing), the ids, the career's own copy, and that none of it is ever uploaded */
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {webcrypto,createHash} from 'node:crypto';
const script=readFileSync(new URL('./public/index.html',import.meta.url),'utf8').split('<script>')[1].split('</script>')[0];
function client(seed){
 const noop=()=>{},store=new Map();
 const node=new Proxy(function(){},{get(_,k){if(k===Symbol.toPrimitive)return()=>0;if(k==='getContext')return t=>t==='webgl2'?null:node;if(k==='querySelectorAll')return()=>[];if(k==='contains'||k==='matches')return()=>false;return node},set(){return true},apply(){return node},construct(){return node}});
 const doc={documentElement:node,body:node,head:node,createElement:()=>node,querySelector:s=>s.includes('.sh.in')?null:node,querySelectorAll:()=>[],getElementById:()=>null,addEventListener:noop};
 const ctx={sent:[],document:doc,navigator:{userAgent:''},location:{search:'',hostname:'test.invalid',reload:noop},localStorage:{getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,v),removeItem:k=>store.delete(k)},sessionStorage:{getItem:()=>null,setItem:noop},matchMedia:node,requestAnimationFrame:noop,addEventListener:noop,ResizeObserver:node,MutationObserver:node,URLSearchParams,performance,crypto:webcrypto,setInterval:noop,setTimeout:()=>0,clearTimeout:noop,clearInterval:noop,TextEncoder,innerWidth:390,innerHeight:844,devicePixelRatio:1,history:node,console};
 ctx.fetch=(u,o)=>{ctx.sent.push([String(u),o&&o.method||'GET',o&&o.body||'']);return Promise.resolve({ok:true,status:200,json:async()=>({}),headers:{get:()=>null}})};
 ctx.window=ctx;ctx.Math=Object.create(Math);if(seed)ctx.Date=class extends Date{static now(){return 17e11}};if(seed)ctx.Math.random=()=>{seed=(seed*1103515245+12345)&0x7fffffff;return seed/0x7fffffff};const end=script.lastIndexOf('ntLoad();');
 new Function(...Object.keys(ctx),script.slice(0,end)+'\nwindow.runTest=source=>eval(source);\n'+script.slice(end))(...Object.values(ctx));ctx.runTest.sent=ctx.sent;ctx.runTest.seed=v=>{seed=v};return ctx.runTest}
const run=client();run(`S.snd=0;globalThis.K=CR._`);
const J=s=>JSON.parse(run(`JSON.stringify((()=>{${s}})())`)),A=async s=>JSON.parse(await run(`(async()=>JSON.stringify(await (async()=>{${s}})()))()`));
const base=JSON.parse(run('JSON.stringify(K.dbOfficial())')),copy=()=>structuredClone(base),parse=d=>{const t=typeof d==='string'?d:JSON.stringify(d);return JSON.parse(run(`JSON.stringify(K.dbParse(${JSON.stringify(t)}))`))};
const text=readFileSync(new URL('./public/databases/Sverige-England-2026-27.tekkers.json',import.meta.url),'utf8'),data=JSON.parse(text);
test('combined Sweden and England database passes the game parser with intact references',()=>{
 const r=parse(text);assert.ok(r.ok,JSON.stringify(r.errors));const d=r.db;
 assert.equal(d.countries.length,2);assert.equal(d.clubs.length,124);assert.equal(d.players.length,data.players.length);assert.equal(d.managers.length,124);
 for(const k of ['clubs','players','managers'])assert.equal(new Set(d[k].map(x=>x.id)).size,d[k].length,k);
 assert.deepEqual(d.countries.find(x=>x.id==='n1').divisions.map(x=>d.clubs.filter(c=>c.division===x.id).length),[20,24,24,24]);
 for(const c of d.clubs){const p=d.players.filter(p=>p.club===c.id);assert.ok(p.length>=16&&p.length<=30,c.name);assert.ok(p.some(p=>p.position==='GK'),c.name);assert.equal(d.managers.filter(m=>m.club===c.id).length,1,c.name)}
 assert.equal(d.managers.find(m=>m.club===d.clubs.find(c=>c.name==='Norwich City').id).last,'Dahl Tomasson');
});
test('both countries can start a career, all player and manager IDs survive pack/unpack, and career copies are isolated',async()=>{
 const r=await A(`const d=K.dbParse(${JSON.stringify(text)}).db;const res=[];
 for(let cn=0;cn<2;cn++){const w=K.dbWorld(d,cn,71);K.C=w;w.my=w.div[0][0];w.me=K.addMan(w,w.my,K.newMe({f:'Test',l:'Man',n:0,p:'ST',fc:3,num:9}));K.begin({});
 const u=K.unpack(JSON.parse(JSON.stringify(K.pack(w))));const cid=await K.dbCareer(d);const snapshot=await K.DBS.get('careers',cid);
 res.push({valid:!!K.okSave(u),ids:d.players.every(p=>!!u.pl[+p.id.slice(1)]),managers:d.managers.every(m=>Object.values(u.co).some(c=>c.d===m.id)),clubids:d.clubs.every(c=>u.cl.some(x=>x.id===c.id)),clubs:u.cl.length,fixtures:w.na.map(n=>n.div.map(x=>x.length)),snapshot:snapshot.db.players.length===d.players.length});
 }return res`);
 assert.equal(r.length,2);for(const q of r){assert.ok(q.valid&&q.ids&&q.managers&&q.clubids&&q.snapshot,JSON.stringify(q));assert.equal(q.clubs,124)}
});
test('importing combined database creates a separate copy and leaves official world unchanged',async()=>{
 const q=await A(`const old=K.dbOfficial();const s=await K.dbSums(old);const imp=await K.dbImport(${JSON.stringify(text)});const after=await K.dbSums(K.dbOfficial());return{ok:imp.ok,unchanged:s.core===after.core&&s.look===after.look,count:imp.db.clubs.length}`);
 assert.deepEqual(q,{ok:true,unchanged:true,count:124});
});
test('a 46-round Championship career completes and advances without losing IDs or promotion places',()=>{
 const r=J(`const d=K.dbParse(${JSON.stringify(text)}).db,w=K.dbWorld(d,1,71);K.C=w;w.my=w.div[1][0];w.me=K.addMan(w,w.my,K.newMe({f:'Test',l:'Man',n:0,p:'ST',fc:3,num:9}));K.begin({});
 const n=w.na.find(n=>n.cn===1),before=n.div.map(x=>x.length),rounds=n.fx.map(x=>x.length);let games=0;while(K.next()&&games++<70)K.auto(7);K.finish();K.turn(w.end.old?w.end.ren?'ren':0:null);
 const u=K.unpack(JSON.parse(JSON.stringify(K.pack(w))));return{games,before,after:w.na.find(n=>n.cn===1).div.map(x=>x.length),rounds,season:w.season,ok:!!K.okSave(u),ids:new Set(w.cl.map(c=>c.id)).size}`);
 assert.deepEqual(r.rounds,[38,46,46,46]);assert.deepEqual(r.before,[20,24,24,24]);assert.deepEqual(r.after,r.before);assert.ok(r.games>=46&&r.season===2&&r.ok&&r.ids===124,JSON.stringify(r));
});
test('the original Swedish records and IDs have not changed',()=>{
 const snapshots={countries:[1,'dee9c56e6e87bb30b59c2c7891143fccdbb9d98fef87b19688034adfe0c8f2d1'],clubs:[32,'445ec5d9a124f88a022832b4b59a481495f83ebd69a8a92a4951dcfc8a81a6f7'],players:[856,'a8d0406ab4ff0362b39c2165a86ff13c91f97167d3b72e78fb8396199ce200d5'],managers:[32,'331b0025f5bdcbf6cac0a0db972a8e077a3fe67c620275bb49322d137a05ab81']};
 for(const [k,[n,sha]] of Object.entries(snapshots))assert.equal(createHash('sha256').update(JSON.stringify(data[k].slice(0,n))).digest('hex'),sha,k);
});

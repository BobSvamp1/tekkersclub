/* football worlds of any shape: other numbers of countries, divisions and clubs, from the smallest that is allowed to the largest, played for many seasons */
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {webcrypto} from 'node:crypto';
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
run(`/* a database out of [nation, sizes of the divisions, {up, mt, cup, lv}] */
globalThis.xShape=(L,seed=5)=>{const o=K.dbOfficial(),d={format:o.format,version:2,id:'db-shape',name:'Shape',rev:1,created:0,updated:0,countries:[],clubs:[],players:[]},r=mulberry(seed);L.forEach(([nat,Z,q={}],b)=>{const n={id:'n'+(b+1),nation:nat,name:nat,league:nat.slice(0,8)+' L',divisions:[]};d.countries.push(n);K.deFit(d,n,{cup:q.cup===false?0:1,D:Z.map((z,i)=>({id:null,name:'Div '+(i+1),level:(q.lv||[80,71,62,56,51,47,43,40])[i],z,up:i?(q.up?q.up[i]:K.dbProm(Z[i-1],z)):0,mt:q.mt?q.mt[i]:K.dbMeet(z)}))},r)});return d};
globalThis.xGo=(d,cn=0,seed=7,p='ST')=>{const w=K.dbWorld(d,cn,seed);K.C=w;const D=w.div[w.div.length-1];w.my=D[Math.floor(D.length/2)];w.me=K.addMan(w,w.my,K.newMe({f:'Test',l:'Man',n:0,p,fc:3,num:9}));w.cl[w.my].f=K.FPOS[p];K.begin({});return w};
/* whole seasons, and everything that has to be true after each of them */
globalThis.xYears=(w,S,q=7)=>{const bad=[],say=t=>{if(bad.length<8)bad.push(t)},rows=[],size=w.na.map(N=>N.div.map(D=>D.length).join()),ids=w.na.map(N=>N.div.flat().sort((a,b)=>a-b).join());for(let s=0;s<S;s++){let g=0,mine=0,cups=0;const c0=K.cal().length,K1=w.div.findIndex(D=>D.includes(w.my)),want=(w.div[K1].length-1)*(w.na[K.naOf(w.my)].mt?w.na[K.naOf(w.my)].mt[K1]:2),my0=w.my;let mv=0;
 while(g++<120){const n=K.next();if(!n)break;if(n.wait)continue;if(n.h!==w.my&&n.a!==w.my)say('not his match');if(n.k==='L')mine++;else cups++;K.auto(Math.min(9.5,Math.max(4,q+(Math.random()-.5)*2)),{g:Math.random()<.3?1:0});if(w.my!==my0)mv=1}
 if(w.t<c0)say('stopped at '+w.t+' of '+c0);if(!mv&&mine!==want)say('he played '+mine+' of '+want+' in '+K1);
 w.na.forEach((N,b)=>K.inNa(b,()=>{N.div.forEach((D,d)=>{const T=K.table(d),w1=(D.length-1)*(N.mt?N.mt[d]:2);if(T.some(x=>x.p!==w1))say('matches '+b+'.'+d+': '+T.map(x=>x.p)+' want '+w1);for(const F of N.fx[d])if(new Set(F.flat()).size!==F.length*2)say('twice in one round')});const n=N.div.flat().length;if(N.nc?N.cup.w!=null:N.cup.w==null||N.cup.r.length!==K.cupN(N)||N.cup.r.flat().length!==n-1)say('cup '+b+' '+N.cup.r.map(x=>x.length)+' '+N.cup.w)}));
 K.finish();const e=w.end,T0=w.na.map((N,b)=>K.inNa(b,()=>N.div.map((_,d)=>K.table(d).map(x=>x.i))));rows.push([e.row.d,e.row.pos,Math.round(e.row.o),e.row.m,cups,Math.round(K.strOf(w.my)),e.row.min]);if(K.turn(e.old&&!w.loan?(e.ren?'ren':0):null)===false)say('stuck');
 w.na.forEach((N,b)=>{for(let d=1;d<N.div.length;d++){const u=K.upN(d,N),p=N.to?N.to[d]:d-1,up=T0[b][d].slice(0,u);if(!up.every(k=>N.div[p].includes(k)))say('up '+b+'.'+d)}for(let d=0;d<N.div.length;d++){const u=N.div.reduce((a,_,i)=>a+(i>0&&(N.to?N.to[i]:i-1)===d?K.upN(i,N):0),0),children=N.div.flatMap((D,i)=>i>0&&(N.to?N.to[i]:i-1)===d?D:[]);if(u&&!T0[b][d].slice(-u).every(k=>children.includes(k)))say('down '+b+'.'+d)}});
 if(w.na.map(N=>N.div.map(D=>D.length).join()).join('|')!==size.join('|'))say('sizes');if(w.na.map(N=>N.div.flat().sort((a,b)=>a-b).join()).join('|')!==ids.join('|'))say('clubs moved country');
 for(const c of w.cl)if(c.sq.length<18||c.sq.length>31||!c.sq.some(i=>w.pl[i].p==='GK'))say(c.n+' has '+c.sq.length);if(w.cl.filter(c=>c.sq.includes(w.me)).length!==1)say('he is lost')}
 return{bad,rows,cal:K.cal().length}}`);
const J=s=>JSON.parse(run(`JSON.stringify((()=>{${s}})())`)),A=async s=>JSON.parse(await run(`(async()=>JSON.stringify(await (async()=>{${s}})()))()`));
const SHAPES={
 'one small league':[['Iceland',[4]]],
 'one league of twenty':[['Sweden',[20]]],
 'two countries, not alike':[['Norway',[16,14,7]],['Wales',[5,6]]],
 'odd numbers and no cup':[['Brazil',[11,9,13,5],{cup:false}],['Japan',[7]]],
 'eight divisions':[['England',[12,12,10,10,8,8,6,4]]],
 'nobody goes up, everybody meets four times':[['Scotland',[8,10],{up:[0,0],mt:[4,2]}],['Ireland',[6,6],{up:[0,3],mt:[4,4]}]],
 'the largest leagues':[['Italy',[24,24]],['Spain',[20,22]],['Sweden',[10,10,10]]]};
for(const nm in SHAPES)test('six seasons: '+nm,()=>{
 const r=J(`const d=xShape(${JSON.stringify(SHAPES[nm])}),w=xGo(d,0),x=xYears(w,6);x.size=JSON.stringify(K.pack(w)).length;x.nx=Object.values(w.pl).filter(m=>m.nx).length;return x`);console.log(nm,JSON.stringify(r));assert.deepEqual(r.bad,[]);
});
test('twenty-five seasons in a world of three unlike countries: the divisions keep their order, squads stay whole, the save opens again',()=>{
 const r=J(`const d=xShape([['Sweden',[14,12,10,8]],['Norway',[12,9]],['Ghana',[16],{up:[0]}]]),w=xGo(d,0),x=xYears(w,25),t=JSON.stringify(K.pack(w)),q=K.unpack(JSON.parse(t));x.lv=w.na.map(N=>N.div.map(D=>+(D.reduce((a,k)=>a+K.strOf(k),0)/D.length).toFixed(1)));x.want=w.na.map(N=>N.lv);x.size=t.length;x.ok=!!K.okSave(JSON.parse(t));x.h=JSON.stringify(q.cl.map(c=>c.h))===JSON.stringify(w.cl.map(c=>c.h));x.deep=Math.max(...w.cl.flatMap(c=>c.h.map(h=>h[1])));x.clubs=w.cl.length;return x`);console.log(JSON.stringify(r));
 assert.deepEqual(r.bad,[]);assert.ok(r.ok&&r.h);assert.equal(r.deep,3);r.lv.forEach((L,b)=>L.forEach((v,d)=>{assert.ok(Math.abs(v-r.want[b][d])<6,'level '+b+'.'+d+' '+v);if(d)assert.ok(L[d-1]>v+2,L.join())}));
});
test('the calendar: the same as always for the game’s own world, in order and without two matches on one day for any other',()=>{
 const r=J(`const w=xGo(K.dbOfficial(),4),a=K.cal(w).map(x=>x.join('')).join(' '),out=[];for(const L of ${JSON.stringify(Object.values(SHAPES))}){const v=xGo(xShape(L),0),D=[];for(let t=0;t<K.cal().length;t++)D.push(+K.dOf(2,t));out.push([D.every((x,i)=>!i||x>D[i-1]),(D[D.length-1]-D[0])/864e5|0,K.cal()[K.cal().length-1][0]])}return[a,out]`);
 assert.equal(r[0],'L0 L1 L2 C0 L3 L4 L5 C1 L6 L7 L8 C2 L9 L10 L11 C3 L12 L13 L14 C4 L15 L16 L17');for(const[o,days,last]of r[1]){assert.ok(o);assert.ok(days>=200&&days<=310,'days '+days);assert.equal(last,'L')}
});
test('every screen can be drawn in every shape, at the start, in the middle and when the season is over',()=>{
 for(const nm in SHAPES)for(const cn of SHAPES[nm].length>1?[0,1]:[0]){const r=J(`const w=xGo(xShape(${JSON.stringify(SHAPES[nm])}),${cn}),out=[],see=()=>{w.mq=[];K.pz=null;const H=[K.homeHTML(),K.squadHTML(),K.agentHTML(),K.natHTML()];for(let b=0;b<w.na.length;b++){ACT.crWo(b);for(const v of[...w.na[b].div.keys(),'cup','yr']){ACT.crDiv(String(v));H.push(K.tableHTML())}for(const k of w.na[b].div.map(D=>D[0])){K.view={k,o:null};H.push(K.clubHTML());K.view=null}}for(const h of H)if(!h||/undefined|NaN|\\[object/.test(h))out.push((h||'nothing').match(/.{0,60}(undefined|NaN|\\[object).{0,30}|nothing/)[0])};
  K.next();see();for(let i=0;i<5&&K.next();i++)K.auto(7);see();while(K.next())K.auto(7);K.finish();const e=K.endHTML();if(/undefined|NaN/.test(e))out.push(e.slice(0,80));K.turn(w.end.old?(w.end.ren?'ren':0):null);see();return out`);assert.deepEqual(r,[],nm+' '+cn)}
});
test('a new career starts in the lowest league, whatever it looks like, and there are three clubs to choose from',()=>{
 for(const nm in SHAPES){const r=J(`const d=xShape(${JSON.stringify(SHAPES[nm])}),w=K.dbWorld(d,0,3),q=K.C;K.C0=w;const dr={f:'A',l:'B',n:0,p:'ST',fc:3,num:9,cn:0};K.firstClubs(dr);return[new Set(dr.club).size,dr.club.every(k=>w.na[0].div[w.na[0].div.length-1].includes(k)),dr.me.o]`);assert.equal(r[0],3,nm);assert.ok(r[1]);assert.ok(r[2]>35&&r[2]<76,nm+' '+r[2])}
});
/* ---------- the file ---------- */
const parse=t=>JSON.parse(run(`JSON.stringify(K.dbParse(${JSON.stringify(typeof t==='string'?t:JSON.stringify(t))}))`));
test('version 2: what is left out is worked out, what is wrong is turned away with a reason',()=>{
 const d0=J(`return xShape([['Wales',[6,5]]])`),cp=()=>structuredClone(d0);let d=cp();for(const x of d.countries[0].divisions){delete x.level;delete x.promoted;delete x.meetings}delete d.countries[0].cup;let r=parse(d);assert.ok(r.ok,JSON.stringify(r.errors));const D=r.db.countries[0].divisions;assert.deepEqual(D.map(x=>[x.promoted,x.meetings]),[[undefined,4],[1,4]]);const m=id=>{const L=r.db.clubs.filter(c=>c.division===id);return+(L.reduce((a,c)=>a+c.strength,0)/L.length).toFixed(1)};assert.deepEqual(D.map(x=>x.level),D.map(x=>m(x.id)));
 assert.deepEqual(parse(r.db).db,r.db);
 const bad=(f,re)=>{const q=cp();f(q);const x=parse(q);assert.equal(x.ok,false,re);assert.match(x.errors.join(' '),re)};
 bad(q=>{const c=q.clubs.filter(c=>c.division==='n1d2').slice(0,2).map(c=>c.id);q.clubs=q.clubs.filter(x=>!c.includes(x.id));q.players=q.players.filter(p=>!c.includes(p.club))},/has 3 clubs. A division needs 4 to 24/);
 bad(q=>{q.countries[0].divisions[1].promoted=6},/At least one has to stay/);bad(q=>{q.countries[0].divisions[1].promoted=1.5},/must be from 0 to 12/);bad(q=>{q.countries[0].divisions[0].meetings=9},/can meet from 1 to 6 times/);bad(q=>{q.countries=[]},/at least one country/);bad(q=>{q.countries[0].divisions=[]},/from 1 to 8 divisions/);bad(q=>{q.countries[0].divisions=Array.from({length:9},(_,i)=>({id:'n1d'+(i+1),name:'x'}))},/from 1 to 8 divisions/);bad(q=>{q.countries[0].nation='Narnia'},/needs a nation the game knows/);bad(q=>{q.countries[0].divisions[1].id='n1d1'},/not complete/);bad(q=>{q.countries[0].divisions[0].id='__proto__'},/not complete/);bad(q=>{q.countries=Array(25).fill(q.countries[0])},/24 countries at most/);bad(q=>{q.version=4},/newer version/);
 const big=J(`const d=xShape([['Wales',[24]]]);d.countries[0].divisions[0].meetings=3;return K.dbParse(JSON.stringify(d)).errors`);assert.match(big[0],/would have 69 rounds/);
});
test('version 1 files are still read: a whole export gives the same world as before, and a short one lands on the official world',async()=>{
 const full=readFileSync(new URL('./examples/old/Exported-version-1.zip',import.meta.url)),f=await (async()=>{globalThis.BUF=new Blob([full]);return A(`const o=await K.packScan(BUF),q=o.db,s=await K.dbSums(q.db,1);return{ok:q.ok,v0:q.v0,v:q.db.version,same:s.core===q.sum.core&&s.look===q.sum.look,n:q.db.countries.map(n=>[n.nation,n.divisions.map(x=>[x.level,x.promoted||0,x.meetings]).join('|')]),slot:'slot' in q.db.countries[0]}`)})();
 assert.deepEqual([f.ok,f.v0,f.v,f.same,f.slot],[true,1,3,true,false]);assert.deepEqual(f.n[4],['Sweden','72,0,2|62,2,2|53,2,2']);assert.deepEqual(f.n[0],['England','83,0,2|73,2,2|63,2,2']);
 const s=parse(readFileSync(new URL('./examples/old/Database-version-1.json',import.meta.url),'utf8'));assert.ok(s.ok,JSON.stringify(s.errors));assert.equal(s.db.countries[4].league,'Norrsken');assert.deepEqual(s.db.countries[4].divisions.map(x=>x.name),['Aurora','Polar','Fjord']);assert.equal(s.db.players.length,3003);
 const v1=J(`const o=K.dbOfficial();return{...o,version:1,countries:o.countries.map((n,i)=>({...n,slot:i,divisions:n.divisions.map(({id,name})=>({id,name}))}))}`);const q=structuredClone(v1);q.countries.pop();assert.equal(parse(q).ok,false);assert.ok(parse(v1).ok);
 /* one that was already stored on the device is read as version 3 */assert.deepEqual(J(`const x=K.dbUp(${JSON.stringify({...v1,players:v1.players.slice(0,0)})});return[x.version,x.countries[1].nation,x.countries[1].divisions[2].level]`),[3,'Spain',62]);
});
test('a short version 2 file can add and take away countries, divisions and clubs',()=>{
 const sq=J(`return K.dbOfficial().players.slice(0,16).map((p,i)=>({...p,id:'p'+(9000+i),club:'c900'}))`);
 const r=parse({format:'tekkers-database',version:2,name:'x',base:'official',countries:[{id:'n5',cup:'Midnight Cup'}],clubs:[{id:'c900',name:'Eleventh',short:'ELV',division:'n5d1',color1:'#112233',color2:'#ffffff',strength:70}],players:sq,remove:['n1','n2','n3','n4','n5d3','c130']});
 assert.ok(r.ok,JSON.stringify(r.errors));assert.deepEqual([r.db.countries.length,r.db.countries[0].cup,r.db.countries[0].divisions.length,r.db.clubs.length,r.db.players.length],[1,'Midnight Cup',2,20,19*20+16]);
 const x=J(`const w=xGo(${JSON.stringify(r.db)},0);return[...xYears(w,2).bad,K.cupN(w.na[0])]`);assert.deepEqual(x,[5]);
});
test('the editor’s own tools: a country can change shape and come out as a file the game accepts',()=>{
 const r=J(`const d=JSON.parse(JSON.stringify(K.dbOfficial())),n=d.countries[4],r=mulberry(4);d.id='x-1';K.deFit(d,n,{cup:0,D:[...n.divisions.map((x,i)=>({id:x.id,name:x.name,level:x.level,z:[14,8,10][i],up:i?2:0,mt:2})),{id:null,name:'Fourth',level:45,z:6,up:1,mt:4}]},r);const q=K.dbParse(JSON.stringify(d)),c=i=>d.clubs.filter(c=>c.division===n.divisions[i].id).length;return{e:q.errors||[],n:[0,1,2,3].map(c),cup:n.cup,ids:new Set(d.clubs.map(c=>c.id)).size===d.clubs.length&&new Set(d.players.map(p=>p.id)).size===d.players.length,names:new Set(d.clubs.map(c=>c.name)).size===d.clubs.length,bad:xYears(xGo(q.db,4),1).bad}`);
 assert.deepEqual(r,{e:[],n:[14,8,10,6],cup:false,ids:true,names:true,bad:[]});
});
test('the example of a world of its own can be imported and played',()=>{
 const t=readFileSync(new URL('./examples/Structure-example.json',import.meta.url),'utf8'),r=parse(t);assert.ok(r.ok,JSON.stringify(r.errors));assert.deepEqual(r.db.countries.map(n=>[n.nation,n.cup,n.divisions.map(x=>r.db.clubs.filter(c=>c.division===x.id).length)]),[['Norway','Fjord Cup',[12,10,8]],['Wales',undefined,[6]],['Iceland',false,[16]]]);
 assert.deepEqual(J(`return xYears(xGo(${JSON.stringify(r.db)},1),2).bad`),[]);
});

test('regional groups play whole seasons, promote to a shared parent, and survive save/load',()=>{
 const r=J(`const d=xShape([['Sweden',[6,6,6,6],{up:[0,1,1,1]}]]);d.countries[0].divisions[3].upTo=d.countries[0].divisions[1].id;const parsed=K.dbParse(JSON.stringify(d));if(!parsed.ok)return{errors:parsed.errors};const w=xGo(parsed.db,0),x=xYears(w,3),v=K.unpack(JSON.parse(JSON.stringify(K.pack(w))));return{bad:x.bad,topology:v.na[0].to,sizes:v.na[0].div.map(D=>D.length),pref:!!v.na[0].pref}`);
 assert.deepEqual(r,{bad:[],topology:[-1,0,1,1],sizes:[6,6,6,6],pref:true});
});

/* the feed in the phone: what people write after a match, who writes it, and what it may not do */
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
const TOK='won draw lost big heavy goal two hat shs assist top mom good ok bad miss red sub start cup home away derby tm late clean def att won3 new first young old loved booed drought waited streakw streakl topt bottomt season rested cold mated fed ijd susp still win'.split(' ');
test('every line in the feed asks for something that exists, has the words it needs, and there are a great many of them',()=>{
 const r=J(`const cond=new Set(),words=new Set();let n=0;const rows=[...Object.values(K.POSTS),K.HEAD,...Object.values(K.TALK),...Object.values(K.REPL)],dup=[];for(const L of rows){const s=new Set();for(const x of L){const[c,t]=Array.isArray(x)?x:['',x];n++;if(s.has(t))dup.push(t);s.add(t);c&&c.split('&').forEach(q=>cond.add(q.replace('!','')));(t.match(/\\{(\\w+)\\}/g)||[]).forEach(q=>words.add(q))}}return{n,dup,cond:[...cond],words:[...words]}`);
 assert.ok(r.n>1350,'lines '+r.n);assert.deepEqual(r.dup,[]);assert.deepEqual(r.cond.filter(c=>!TOK.includes(c)),[]);
});
test('two seasons in the phone: five to eight posts about the match and two to four about the others, nothing half-written, nobody repeats himself at once, and the save stays small',()=>{
 for(const[sd,p]of[[811,'ST'],[812,'CB'],[813,'CM']]){const r=J(`const w=born(${sd},1,'${p}'),bad=[],cnt=[],rep=[],kinds={},who={};K.feedSync();let last=[];const join=w.fd.length;for(let s=0;s<2;s++){let g=0;while(w.t<K.CAL.length&&g++<60){if(!K.next())break;w.fn=0;const q=[6.5,7.6,5.4,8.8,6.2,7.3][g%6],o=K.auto(q,{g:q>8?3:q>7.5?1:0,a:q===7.3?1:0});if(!o)break;const N=w.fd.slice(0,w.fn);if(o.x)cnt.push(N.length);for(const x of N){who[x.a.split(':')[0]]=1;if(x.i)kinds[x.i[0]]=1;const t=JSON.stringify([x.x,x.r]),h=K.fdHTML(x);if(/undefined|NaN|null|[{}]/.test(t)||/undefined|NaN/.test(h)||!x.x||/  /.test(x.x))bad.push(x.a+' '+x.x);if(!x.a.startsWith('club')&&x.a!=='lg'&&last.includes(x.x))rep.push(x.x)}last=N.map(x=>x.x)}K.finish();if(!s)K.turn(w.end.ren?'ren':w.end.off.length?0:null)}return{bad,cnt,rep,join,k:Object.keys(kinds).length,who:Object.keys(who).length,n:w.fd.length,size:JSON.stringify([w.fd,w.fu,w.fl]).length}`);
  assert.deepEqual(r.bad,[]);assert.ok(r.join>=3);assert.deepEqual(r.rep,[]);assert.ok(r.cnt.length>15&&r.cnt.every(n=>n>=4&&n<=18),r.cnt.join());assert.ok(r.cnt.reduce((a,b)=>a+b,0)/r.cnt.length<12,r.cnt.join());assert.ok(r.k>=7,'kinds of pictures '+r.k);assert.ok(r.who>=12,'accounts '+r.who);assert.ok(r.n<=70);assert.ok(r.size<28000,'size '+r.size)}
});
test('what they write fits the match: a hat-trick is a hat-trick, a defeat is not celebrated, and a red card is not forgotten',()=>{
 const r=J(`const w=born(821,1,'ST');for(let i=0;i<4;i++)K.auto(6.5);const op=w.div[w.div.findIndex(D=>D.includes(w.my))].find(k=>k!==w.my),L=(gf,ga,r,g,o={})=>[w.season,3,0,w.my,op,1,gf,90,ga,r,g,0,20,28,1,4,o.sh??g,0,o.red||0,1];const say=(l,e)=>{const out=[];for(let i=0;i<40;i++)out.push(...K.fdMatch(l,e||{},mulberry(i+1)).map(p=>p.a.split(':')[0]+'|'+p.x));return out};
  return{hat:say(L(3,0,92,3),{min:88}),lost:say(L(0,4,52,0,{sh:1})),red:say(L(1,1,50,0,{red:1})),draw:say(L(0,0,64,0))}`);
 const has=(L,re)=>L.filter(x=>re.test(x)).length;assert.ok(has(r.hat,/three|hat|goals|88/i)>40);assert.equal(has(r.hat,/we lost|defeat|sent off|red card/i),0,r.hat.filter(x=>/we lost|defeat|sent off/i.test(x)).join('\n'));
 assert.equal(has(r.lost,/we won|FULL TIME\. .* win|Three points\./),0,r.lost.filter(x=>/we won|win/.test(x)).join('\n'));assert.ok(has(r.red,/red|ten men|sent off|early shower|stand/i)>12);assert.equal(has(r.draw,/\bwe won(?! that\. 1)|what a win|win \d/i),0,r.draw.filter(x=>/\bwe won(?! that\. 1)|what a win|win \d/i.test(x)).join('\n'));
});
test('the insider mostly knows, and nobody in the feed threatens or swears',()=>{
 const r=J(`let ok=0,n=0;for(let sd=831;sd<843;sd++){const w=born(sd,1,'ST');K.feedSync();for(let i=0;i<30&&w.t<K.CAL.length;i++){w.fn=0;if(!K.auto(8.2,{g:1}))break;for(const p of w.fd.slice(0,w.fn))if(p.a==='insider'){n++;const k=w.cl.findIndex(c=>p.x.includes(c.n)&&(w.int[w.cl.indexOf(c)]>=45||w.kn[w.cl.indexOf(c)]));if(k>=0)ok++}}}return{ok,n,all:JSON.stringify([K.POSTS,K.TALK,K.REPL])}`);
 assert.ok(r.n>=6&&r.ok/r.n>=.5,r.ok+' of '+r.n);assert.ok(!/\b(kill|die|dead|shoot him|fuck|shit|bastard|idiot|stupid man|hate him|ugly man|go back to)\b/i.test(r.all));
});
test('a career from before there was a feed gets one, it survives being saved, and pictures that are gone are replaced',()=>{
 const r=J(`const w=born(841,1,'LW');for(let i=0;i<5;i++)K.auto(7);for(const k of['fd','fu','fl','fn'])delete w.hu[0][k];const a=w.fd===undefined;K.feedSync();const n=w.fd.length,b=K.wire(JSON.parse(JSON.stringify(w)));K.C=b;const same=JSON.stringify(b.fd)===JSON.stringify(w.fd);b.fd.unshift({s:1,t:1,a:'club',k:b.my,x:'x',l:3,r:[],i:['photo','gone']});const h=K.fdHTML(b.fd[0]);b.fd.unshift({s:1,t:1,a:'mate:999999',k:b.my,x:'x',l:3,r:[]});return{a,n,same,h:h.includes('fd-i')&&!h.includes('undefined'),m:K.fdHTML(b.fd[0]).includes('Team-mate')}`);
 assert.ok(r.a&&r.n>=3&&r.same&&r.h&&r.m,JSON.stringify(r));
});
test('the photographer never works while the ball is rolling',()=>{
 const s=file('src/career/photos.js'),f=s.slice(s.indexOf('function phStep'),s.indexOf('/* the picture:'));assert.match(f,/if\(!D\|\|!me\)\{c\.phD=null;return\}/);assert.ok(f.indexOf('const D=E.dead')<f.indexOf('shoot('));assert.ok(!/fetch\(|api\(|XMLHttp|sendBeacon/.test(s+file('src/career/feed.js')),'nothing is sent anywhere');
 assert.match(file('src/ui/hud.js'),/CR\.shoot\(now\);g3Frame\(now\)/);
});
test('the phone: every app opens at any time of the season, what was moved there is there, and a badge goes when the app has been opened',()=>{
 const r=J(`const w=born(851,1,'ST'),bad=[],apps=Object.keys(K.APS);K.FS_={app:'',n:0,pic:''};const all=n=>{for(const[k,f]of[...apps.map(k=>[k,K.APV[k]]),['home',K.phHome]]){const h=f();if(!h||/undefined|NaN|\\[object/.test(h))bad.push(n+' '+k)}};K.homeHTML();all('new');const c0=w.fn>0;
  for(let i=0;i<7;i++)K.auto(i%2?8.6:6.2,{g:i%2});all('autumn');w.cash=3e5;/* enough for the four cheapest */const F=K.phFix(),past=F.filter(x=>x.x!=null),shop=K.APV.shop(),bank=K.APV.bank();w.ij={n:'Hamstring strain',r:3};w.ijh.push([w.season,'Hamstring strain',3]);all('hurt');const fit=K.APV.fit(),h=K.homeHTML(),a=K.agentHTML();
  const n0=K.phNew();w.fn=0;w.ns=w.news[0].s+'.'+w.news[0].d+w.news[0].t;const n1=K.phNew();let g=0;w.ij=null;while(w.t<K.CAL.length&&g++<60)if(!K.auto(7))break;all('spring');
  return{bad,c0,past:past.length,t:past.every((x,i)=>!i||x.t>past[i-1].t),log:w.log.length,shop:(shop.match(/<article/g)||[]).length,dis:(shop.match(/disabled/g)||[]).length,bank:bank.includes('Wages')&&bank.includes('Goal bonus'),fit:fit.includes('Hamstring strain'),old:/Latest<|Lifestyle|Finances/.test(h+a),link:a.includes('data-v="bank"')&&a.includes('data-v="shop"'),n0,n1}`);
 assert.deepEqual(r.bad,[]);assert.ok(r.c0);assert.ok(r.past>=6&&r.t,'matches '+r.past);assert.equal(r.shop,7);assert.equal(r.dis,3);assert.ok(r.bank&&r.fit&&r.link&&!r.old,JSON.stringify(r));assert.ok(r.n0>0);assert.equal(r.n1,0);
});
test('an answer has to do with the post: a rule for its own words, or a line that fits that account on that evening',()=>{
 const r=J(`const lines=[];for(const L of[...Object.values(K.POSTS),...Object.values(K.TALK)])for(const x of L)lines.push(Array.isArray(x)?x[1]:x);const idle=K.FDQ.filter(q=>!lines.some(t=>q[0].test(t))).map(q=>q[0].source),bad=[];let n=0;const w=born(861,1,'ST');K.feedSync();for(let i=0;i<14&&w.t<K.CAL.length;i++){w.fn=0;const o=K.auto(i%3?7.4:5.6,{g:i%3?1:0});if(!o)break;const L=w.log[w.log.length-1],res=o.x?o.x.w>0?'won':o.x.w<0?'lost':'draw':'';for(const p of w.fd.slice(0,w.fn))for(const[,t]of p.r){n++;const a=p.a.split(':')[0],W=x=>x.replace(/\\{\\w+\\}/g,'§').split('§'),hit=row=>(row||[]).some(x=>W(x).every(q=>t.includes(q)));if(!(K.FDQ.some(q=>hit(q[1]))||hit(K.TALK.rfan)||hit(K.TALK.hello)||hit(K.REPL[a+'.'+res])||hit(K.REPL[a+'.any'])||hit(Object.values(K.WREP).flat())))bad.push(a+' '+res+': '+p.x+' > '+t)}}
  /* a feed from before is thrown away, and a new one is there at once */w.fl.v=1;w.fd=[{s:1,t:1,a:'kid',k:w.my,x:'old',l:1,r:[]}];K.feedSync();return{idle,bad,n,old:w.fd.some(p=>p.x==='old'),len:w.fd.length}`);
 assert.deepEqual(r.idle,[]);assert.deepEqual(r.bad,[]);assert.ok(r.n>8,'answers '+r.n);assert.ok(!r.old&&r.len>2);
});
test('what is written about the other clubs is true: the result, the place, the scorer and the next one they meet',()=>{
 const r=J(`const rows={fan:K.WFAN,kc:K.WKC,club:K.WCLUB,star:K.WSTAR,...K.WORLD},OK=new Set('won lost draw big heavy home away nil goals cup pen derby shock flop streakw streakl done top topt behind mid bott early late star press samelg above below nextus up down boss ab be'.split(' ')),cond=[],dup=[];let n=0;for(const k in rows){const s=new Set;for(const[c,t]of rows[k]){n++;if(s.has(t))dup.push(t);s.add(t);c&&c.split('&').forEach(q=>OK.has(q.replace('!',''))||cond.push(c))}}
  const bad=[],seen={};let posts=0,follow=0,rounds=0;for(let sd=871;sd<877;sd++){const w=born(sd,sd%5,['ST','CB'][sd%2]);w.kc=w.na[(sd+1)%5].div[0][sd%10];K.feedSync();K.fwTog(w.na[(sd+2)%5].div[1][3]);let g=0;while(w.t<K.CAL.length&&g++<40){if(!K.next())break;w.fn=0;const t=w.t;if(!K.auto([6.5,7.6,5.4][g%3],{g:g%3===1?1:0}))break;rounds++;const all=[];for(const N of w.na){for(const D of N.res)for(const R of D)if(R)all.push(...R);for(const R of N.cup.r)all.push(...R)}
    const has=new Set(all.map(m=>w.cl[m[0]].n+' '+m[2]+'–'+m[3]+' '+w.cl[m[1]].n));let f=0;
    for(const p of w.fd.slice(0,w.fn)){const mine=p.k===w.my||/^(world|pod|owl)$/.test(p.a);for(const m of p.x.matchAll(/([A-ZÅÄÖ][^!?:]*?) (\\d+)–(\\d+) ([A-ZÅÄÖ][^!?:]*)/g)){const ok=[...has].some(h=>p.x.includes(h));if(!ok)bad.push(p.x)}if(/undefined|NaN|[{}]|goals goals|\\b1 points/.test(p.x+JSON.stringify(p.r)+K.fdHTML(p)))bad.push('? '+p.x);if(p.i&&p.i[0]==='score'&&!has.has(w.cl[p.i[1]].n+' '+p.i[3]+'–'+p.i[4]+' '+w.cl[p.i[2]].n))bad.push('score '+p.x);if(K.fwL().includes(p.k)&&p.k!==w.my&&!p.a.startsWith('riv')&&!/^(world|pod|owl)$/.test(p.a))f=1;posts++}follow+=f}}
  return{n,cond,dup,bad:bad.slice(0,9),follow:follow/rounds,posts}`);
 assert.deepEqual(r.cond,[]);assert.deepEqual(r.dup,[]);assert.deepEqual(r.bad,[]);assert.ok(r.n>280,'lines '+r.n);assert.ok(r.follow>.75,'he hears from the clubs he follows: '+r.follow);
});
test('he follows the club of his childhood from the start, three at most, and can let go of them again',()=>{
 const r=J(`const w=born(881,0);w.kc=w.na[1].div[0][0];const a=K.fwL().slice(),L=w.na[2].div[0];for(const k of L.slice(0,4))K.fwTog(k);const b=K.fwL().slice();K.fwTog(w.kc);const c=K.fwL().slice(),q=K.wire(JSON.parse(JSON.stringify(w)));K.C=q;return{a,b,c,same:JSON.stringify(K.fwL())===JSON.stringify(c),kc:w.kc,bar:K.fwBar().includes('crFw')}`);
 assert.deepEqual(r.a,[r.kc]);assert.equal(r.b.length,3);assert.ok(!r.c.includes(r.kc)&&r.c.length===2&&r.same&&r.bar);
});

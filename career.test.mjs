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
globalThis.born=(seed,cn=0,p='ST')=>{const w=K.newWorld(cn,seed);K.C=w;w.my=w.div[2][4];w.me=K.addMan(w,w.my,K.newMe({f:'Test',l:'Man',n:0,p,fc:3,num:9}));w.cl[w.my].f=K.FPOS[p];K.begin({});return w}`);
const J=s=>JSON.parse(run(`JSON.stringify((()=>{${s}})())`));
test('a new world: five countries with thirty clubs each, full squads, no face twice in a country, and every club meets every other twice',()=>{
 for(const cn of[0,1,2,3,4]){const r=J(`const w=born(${50+cn},${cn}),f=w.cl.slice(0,30).flatMap(c=>c.sq).filter(i=>i!==w.me).map(i=>w.pl[i].fc);return{cl:w.cl.length,n:new Set(w.cl.map(c=>c.n)).size,sq:w.cl.map(c=>c.sq.length),cn:w.cn,nas:w.na.map(N=>N.cn).sort().join(''),ok:w.na.flatMap(N=>N.fx).every((F,d)=>F.length===18&&F.every(R0=>new Set(R0.flat()).size===10)&&new Set(F.flat().map(m=>m.join())).size===90),f:f.length-new Set(f).size,str:w.div.map(D=>D.reduce((s,k)=>s+K.strOf(k),0)/10),bad:w.cl.filter(c=>badName(c.n)).map(c=>c.n),size:JSON.stringify(K.pack(w)).length}`);
  assert.equal(r.cl,150);assert.equal(r.n,150);assert.equal(r.cn,cn);assert.equal(r.nas,'01234');assert.ok(r.sq.every(n=>n===20||n===21),r.sq.join());assert.ok(r.ok);assert.equal(r.f,0);assert.ok(r.str[0]>r.str[1]+6&&r.str[1]>r.str[2]+6,r.str.join());assert.deepEqual(r.bad,[]);assert.ok(r.size<420000,'save '+r.size)}
});
/* a whole career without a screen: q is how well he plays on average */
run(`globalThis.life=(sd,q,p,seasons,o={})=>{const w=born(sd,sd%5,p),R=[];if(o.f)w.plan=K.newFoc(o.f);for(let s=0;s<seasons;s++){let g=0;const inj0=w.ijh.length;while(w.t<K.CAL.length&&g++<60){const n=K.next();if(!n)break;if(o.hot)w.co[w.cl[w.my].mi].i=o.hot;if(!w.lrn){const k=PSP[p].find(K.psOpen);if(k)w.lrn={k,p:0}}K.auto(cl0(q+(Math.random()+Math.random()-1)*1.7),{g:Math.random()<.3?1:0});if(w.off.length&&o.move){const k=w.off.findIndex(x=>K.strOf(x.k)>K.strOf(w.my)&&!x.loan);if(k>=0)K.sign(w.off[k])}}
 K.finish();const e=w.end,m=w.pl[w.me],row={s,o:Math.round(m.o),d:e.row.d,m:e.row.m,min:e.row.min,xi:w.st.xi,stt:w.stt,off:e.off.map(x=>[Math.round(K.strOf(x.k)),x.role,x.loan,x.fee]),inj:w.ijh.length-inj0,fit:Math.round(w.fit),w:w.ct.w,cash:w.cash,int:Object.values(w.int).filter(v=>v>=42).length,st:K.strOf(w.my)|0,lo:w.loan?1:0};R.push(row);
  let c=null;const L=e.off.map((x,i)=>[i,K.strOf(x.k),x]).filter(x=>!x[2].loan&&x[2].role>=(o.brave?1:2)).sort((a,b)=>b[1]-a[1]);if(o.move&&L.length&&L[0][1]>K.strOf(w.my)-1)c=L[0][0];else if(e.old&&!w.loan)c=e.ren?'ren':0;if(K.turn(c)===false)throw Error('stuck')}return{w,R}};globalThis.cl0=v=>Math.min(10,Math.max(3.5,v))`);
test('fifteen seasons: the divisions keep their level, squads stay whole, the cup has a winner every year and the career counts',()=>{
 const r=J(`const out=[];for(const[sd,p]of[[7,'ST'],[8,'CM'],[9,'CB']]){const{w,R}=life(sd,7,p,15,{move:1,act:1});out.push({want:K.LVL[w.cn],lv:w.div.map(D=>+(D.reduce((a,k)=>a+K.strOf(k),0)/10).toFixed(1)),cups:w.yr.length===15&&w.yr.every(y=>y.cup&&y.ch.length===3),sq:Math.min(...w.cl.map(c=>c.sq.length)),big:Math.max(...w.cl.map(c=>c.sq.length)),gk:w.cl.every(c=>c.sq.some(i=>w.pl[i].p==='GK')),age:w.pl[w.me].a,o:R.map(x=>x.o).join(' '),div:R.map(x=>x.d).join(''),mine:w.cl.filter(c=>c.sq.includes(w.me)).length,size:JSON.stringify(K.pack(w)).length,log:w.log.length,ms:w.ms.length,peak:Math.max(...R.map(x=>x.o)),inj:R.map(x=>x.inj).join(''),clubs:new Set(w.hist.map(h=>h.k)).size,cash:w.cash,ps:w.pl[w.me].ps.length})}return out`);console.log(JSON.stringify(r,null,0));
 for(const x of r){assert.ok(x.cups&&x.gk&&x.sq>=19&&x.big<=22,JSON.stringify(x));assert.equal(x.mine,1);assert.equal(x.age,32);assert.ok(x.lv.every((v,i)=>Math.abs(v-x.want[i])<4.5)&&x.lv[0]>x.lv[1]+5,x.lv.join());assert.ok(x.peak>70&&x.peak<=93,'peak '+x.peak);assert.ok(x.size<580000,'size '+x.size);assert.ok(x.ps>=2)}
});
/* somebody who plays decently: runs at goal, passes on, asks for the ball and tackles when he is close */
run(`globalThis.bot=(C,E,i,s)=>{const me=C.me,o=E.own;C.press=E.dead?(i%40?null:'b'):null;C.jx=C.jy=0;if(!me||E.dead)return;
 /* without anything better to do he walks to his place */{const[x,y]=e2Base(me),dx=x+(E.ball.x-34)*.35-me.e.x,dy=y+(E.ball.y-52.5)*.45-me.e.y,d=Math.hypot(dx,dy);if(d>3){C.jx=dx/d*.7;C.jy=dy/d*.7}}
 if(o===me){const gx=34-me.e.x,gy=-me.e.y,l=Math.hypot(gx,gy)||1;C.jx=gx/l*.6+Math.sin(E.t)*.4;C.jy=gy/l;const h=E.t-(me.e.got||0);if(l<20&&h>.4)C.press='b';else if(h>1.3)C.press='a'}
 else if(o&&o.side===0){if(E.t-(s.c||-9)>2.5&&!e2IsOff(E,me)){C.press=me.e.y<40?'b':'a';s.c=E.t}}
 else if(o){const dx=o.e.x-me.e.x,dy=o.e.y+1-me.e.y,d=Math.hypot(dx,dy)||1;if(d<14){C.jx=dx/d;C.jy=dy/d}if(d<1.6&&E.t-(s.p||-9)>1.2){C.press='a';s.p=E.t}}};
globalThis.playOne=(seed,idle)=>{Math.random=_rng=mulberry(seed);const w=K.C,t=w.t,bench=!K.role().start;K.kick();const crI=M.opt.cr.I;M.q.at(-1).fn();M.paused=0;const s={},m0=M.min;let i=0,oth=0,mates=0,off=0;const T0=e2TackleRes;e2TackleRes=function(E,q,o,oa,kt,hu){if(q.side===0){if(M.ctl&&q===M.ctl.me){if(!kt)oth++}else mates++}return T0(E,q,o,oa,kt,hu)};
 try{for(;i<60*420&&!M.over;i++){const E=M.e2;if(E.dead&&E.dead.k==='ht')e2Resume();if(M.ctl&&!idle)bot(M.ctl,E,i,s);e2Tick(1000/60,1000+i*16.67);if(!isFinite(E.ball.x))throw Error('NaN');if(M.cr.sub){off=M.cr.offM;M.min=90;M.over=1}}}finally{e2TackleRes=T0}
 const id=M.cr.id,LV=JSON.parse(JSON.stringify(M.cr)),inn=M.sq[0].xi.includes(id),lock=M.ctl&&M.ctl.lock===id,sub=off,all=[];M.sq.forEach((q,sd)=>q.xi.forEach(x=>all.push({s:sd,id:x,r:Math.min(10,Math.max(4,(M.rat[sd+'-'+x]??6.4)))})));
 const g=M.g.slice(),h=M.cb({ga:g[0],gb:g[1],pen:g[0]===g[1]&&M.opt.ko?[5,4]:null,w:g[0]>g[1]?0:g[1]>g[0]?1:-1,all}).html,o={over:M.over,sub,bench,m0,sec:i/60,g,touch:M.cr.touch,int:LV.int,tk:LV.tk,dw:LV.dw,dl:LV.dl,prog:LV.prog,key:LV.key,posd:+(LV.pg/Math.max(1,LV.pd)).toFixed(2),run:+(LV.rg/Math.max(1,LV.rd)).toFixed(2),ok:M.cr.ok,ps:M.cr.ps,rat:w.last.rat,goals:w.last.g,oth,mates,inn,lock,t:w.t-t,home:crI.home,html:h.includes('Continue'),n:P.length>640};CR.unload();o.len=P.length;o.left=Object.keys(P).length;M=null;return o}`);
test('your matches: one man in your hands, the others defend by themselves, and everything is put back afterwards',()=>{
 const r=J(`const out=[];for(const p of['ST','CAM','LW'])for(const sd of[1,2]){const w=born(100+sd,sd,p);w.trust=sd===1?90:46;w.pl[w.me].o+=sd===1?6:-6;K.next();out.push({p,...playOne(sd*10+p.length)})}return out`);console.table(r);
 for(const x of r){assert.ok(x.over&&(x.inn||x.sub>=59)&&x.lock&&x.n&&x.html,JSON.stringify(x));assert.equal(x.t,1);assert.equal(x.len,640);assert.equal(x.left,640);assert.equal(x.oth,0,'he never tackles unless you press');assert.ok(x.rat>=4&&x.rat<=10);if(!x.bench)assert.ok(x.touch>=8&&x.sec<360,JSON.stringify(x));else assert.ok(x.m0>=56&&x.m0<=78&&x.sec<140,JSON.stringify(x))}
 assert.ok(r.reduce((a,x)=>a+x.mates,0)>4,'team-mates tackle');assert.ok(r.some(x=>x.bench)&&r.some(x=>!x.bench));
});
test('the ordinary matches are as before: nobody is locked, and one stick still speaks for the whole side',()=>{
 const r=J(`M={sq:[{},{}],pl:[],ctl:{jx:0,jy:0,me:null,press:null,mode:''}};const a={side:0,slot:4},b={side:0,slot:9};M.ctl.me=a;const x=[!!e2Mine(a),!!e2Mine(b),e2Lone(a)];M.ctl.lock=7;M.ctl.jx=1;const y=[!!e2Mine(a),!!e2Mine(b),e2Lone(a),e2Lone(b)];M=null;return[x,y]`);
 assert.deepEqual(r,[[true,true,false],[true,false,true,false]]);
});
test('his looks: every one of the 640 faces can be the start, and what you choose reaches the match, the card and nobody else',()=>{
 const r=J(`const bad=[];for(let i=0;i<640;i++){const k=K.lookOf(i);if(!/^#[0-9a-f]{6}$/i.test(k.sk)||!/^#[0-9a-f]{6}$/i.test(k.hr)||!/^#/.test(k.ey)||!(k.bd>=0&&k.bd<7)||!/^[a-z]$/i.test(k.st)||!RBHK.includes(rbMan({id:i,side:0,slot:5},{...k,id:i}).h)||Object.values(k.s).some(v=>!isFinite(v)))bad.push(i)}
 const w=born(5,1),k={...K.lookOf(3),st:'o',sk:'#7e4d33',cm:200,kg:98,ft:'L',h:1.08,w:1.1,m:1.11,bc:'#e8304f',ls:'#111318',gl:'#14161b',cel:2},m=w.pl[w.me];m.lk=k;m.pic='data:x';K.load([w.my]);const id=5000+w.me,p={id,slot:9,side:0},F=g3LookOf(p),B=g3Build({id}),o=Object.keys(P).filter(i=>P[i].cust).length,F2=g3LookOf({id:3,slot:9});
 const two=g3LookOf({id,slot:9}),again=two.id===F.id&&two.sid===F.sid;P[id].cust={...k,s:{...k.s,jaw:.9}};const shaped=g3LookOf({id,slot:9});P[id].cust={...k,hr:'#2f6fd0'};const dyed=g3LookOf({id,slot:9});
 const pal=custPal(p,Array.from({length:16},()=>[0,0,0])),h=card(P[id]);CR.unload();return{bad,st:F.st,sk:F.sk,h:B.height,o,cu:F.id>=9000,nc:F2.id<700,again,shape:shaped.id===F.id&&shaped.sid!==F.sid,dye:dyed.id!==F.id,boot:pal[8][0]>.8,sl:pal[13][1],pic:h.includes('data:x'),left:P.length}`);
 assert.deepEqual(r,{bad:[],st:'o',sk:'#7e4d33',h:1.08,o:1,cu:true,nc:true,again:true,shape:true,dye:true,boot:true,sl:1,pic:true,left:640});
});
test('he grows from playing and training, faster when he is young and plays well, and towards what he works at',()=>{
 const r=J(`Math.random=mulberry(6);const G=(a,rat,pl,i,min=90)=>{const w=born(6,2),m=w.pl[w.me];m.a=a;m.t=88;w.co[w.cl[w.my].mi].i=i?'press':'poss';w.plan=K.newFoc(pl);const s0=m.st.slice(),o0=m.o;for(let k=0;k<12;k++)K.grow(rat,min);return{o:m.o-o0,st:m.st.map((v,j)=>v-s0[j])}};
 const w=born(6,2),m=w.pl[w.me],A=t=>{let s=[0,0,0,0,0,0];for(let i=0;i<60;i++){const k={...K.lookOf(3),...t};K.newMe({f:'A',l:'B',n:0,p:'ST',ty:0,og:0,fc:3,num:9,k}).st.forEach((v,j)=>s[j]+=v/60)}return s},T=A({cm:198,kg:98}),Q=A({cm:168,kg:58});m.st[1]=m.o+30;const cap=K.growBy(.3).st[1];
 return{yng:G(17,7.4,'fin',0).o,old:G(33,7.4,'fin',0).o,bad:G(17,5.6,'fin',0).o,sub:G(17,7.4,'fin',0,20).o,hard:G(17,7.4,'fin',1).o,fin:G(17,7.4,'fin',0).st,aer:G(17,7.4,'phy',0).st,rap:G(17,7.4,'pac',0).st,cap,T:T[5]-Q[5],Q:Q[0]-T[0]}`);
 assert.ok(r.yng>1&&r.yng<4.5&&r.old<r.yng*.15&&r.bad<r.yng*.5&&r.bad>0&&r.sub<r.yng*.5&&r.hard>r.yng,JSON.stringify(r));assert.ok(r.fin[1]>r.aer[1]&&r.aer[5]>r.fin[5]+1&&r.rap[0]>r.fin[0]+1,JSON.stringify(r));assert.equal(r.cap,0);assert.ok(r.T>6&&r.Q>2,JSON.stringify(r));
});
test('he chooses one thing to work at and it goes on until he changes it: the club, the manager, the ground and his legs decide how much it is worth',()=>{
 const r=J(`const gain=f=>{const w=born(71,1,'CM'),m=w.pl[w.me];w.plan=K.newFoc(f);const a=m.st.slice(),o=m.o;while(K.next())K.auto(7);return{st:m.st.map((v,i)=>v-a[i]),o:m.o-o,f:w.plan.f}},A={};for(const f in K.FOC)A[f]=gain(f);
 const w=born(72,1),c=w.cl[w.my],co=w.co[c.mi],B=(k,v)=>{const s0=[c.lv,co.q,w.fit];if(k==='lv')c.lv=v;if(k==='q')co.q=v;if(k==='fit')w.fit=v;const x=K.DVF.co()*K.DVF.tg()*K.DVF.fit();[c.lv,co.q,w.fit]=s0;return x};const F={tg:[B('lv',50),B('lv',85)],q:[B('q',-1),B('q',1)],fit:[B('fit',45),B('fit',95)]};
 K.finish();const v=born(73,2);v.plan=K.newFoc('def');while(K.next())K.auto(7);K.finish();K.turn(v.end.ren?'ren':null);const keep=v.season===2&&v.plan.f;
 /* a save from before */const old=born(74,1);old.plan={k:'aer',i:2};old.wk={t:3,o:[1,2,3],d:null};K.fresh();const mig=[old.plan.f,old.plan.o.length,'wk' in JSON.parse(JSON.stringify(old)).hu[0]];
 const wk=born(75,3),bad=[],news=new Set();let g=0;while(K.next()&&g++<60){const n=K.next(),W=K.weekOf(),d=K.dOf(wk.season,n.t);if(d.getUTCDay()!==(n.k==='C'?3:6)&&!(wk.nt&&wk.nt.nx))bad.push(n.t);if(W.L.length!==7||W.L.filter(x=>x[0]==='ma').length!==1||W.L.some(x=>!x[1]))bad.push(W);const N=K.clubNews(n,K.role());if(!N||N.some(t=>!t||/undefined|NaN|null/.test(t)))bad.push(N);else news.add(N[0]);if(K.devRows().some(x=>x.length!==4||x.some(y=>!y||/undefined|NaN/.test(y))))bad.push('rows');K.auto(7)}
 let last=0;for(let t=0;t<K.CAL.length;t++){const x=+K.dOf(3,t);if(x<=last)bad.push('order '+t);last=x}
 return{A,F,keep,mig,bad,news:news.size}`);
 const at={fin:1,ctl:3,pas:2,def:4,pac:0,phy:5};for(const f in at)for(const g in r.A)if(g!==f&&g!=='bal')assert.ok(r.A[f].st[at[f]]>r.A[g].st[at[f]]+.5,f+' '+g+' '+JSON.stringify(r.A));
 const o=Object.values(r.A).map(x=>x.o);assert.ok(Math.max(...o)-Math.min(...o)<2.5&&Math.min(...o)>1,o.join());assert.ok(Object.entries(r.A).every(([f,x])=>x.f===f));
 for(const k in r.F)assert.ok(r.F[k][1]>r.F[k][0]*1.08&&r.F[k][1]<r.F[k][0]*1.8,JSON.stringify(r.F));assert.equal(r.keep,'def');assert.deepEqual(r.mig,['phy',6,false]);assert.deepEqual(r.bad,[]);assert.ok(r.news>=6,'stories '+r.news);
});
test('nobody tells him where he stands: signs and rumours before, a squad that is read out, and no queue on any page',()=>{
 const r=J(`const seen={},one=(up,sd)=>{const w=born(sd,4,'ST'),m=w.pl[w.me];m.o+=up;m.st=m.st.map(v=>Math.min(97,v+up));m.t=Math.max(m.t,m.o);let sg=0,calls=0,named=0,bad=[],st={1:0,2:0,3:0},prev={},lk=0;for(let s=0;s<3;s++){let last=null;while(K.next()){const T=w.nt&&w.nt.sq;if(T&&T!==last){last=T;named++;if(T.me){calls++;if(!T.L.includes(w.me))bad.push('me')}else if(T.L.includes(w.me))bad.push('not me');if(T.L.length<18||T.L.length>23||new Set(T.L).size!==T.L.length||T.s===w.season&&T.L.some(x=>!w.pl[x]||w.pl[x].n!==m.n))bad.push('L'+T.L.length)}
   for(const k in w.kn){const q=w.kn[k];if(prev[k]&&q[0]<prev[k]&&q[0]!==1)bad.push('back');if(!prev[k]||q[0]!==prev[k])st[q[0]]++}prev=Object.fromEntries(Object.entries(w.kn||{}).map(([k,q])=>[k,q[0]]));
   K.ntNext();K.natHTML&&w.nt&&(()=>{const h=[K.natHTML(),K.squadHTML(),K.agentHTML()].join('');if(/ahead of you|%<|undefined|NaN|against your/.test(h.replace(/width:[^"]*%/g,'')))bad.push((h.match(/.{30}(ahead of you|%<|undefined|NaN|against your).{20}/)||[])[0])})();K.auto(7.4);if(up)m.o=Math.max(m.o,60)}K.finish();sg+=(w.nt.sg||[]).length;K.turn(w.end.old?w.end.ren?'ren':null:null)}return{sg,calls,named,bad:bad.slice(0,4),st,size:JSON.stringify(w.nt).length}};return{low:[1,3,4].map(i=>one(0,180+i)),hi:[1,2,3].map(i=>one(27,190+i))}`);console.log(JSON.stringify(r));
 for(const x of[...r.low,...r.hi]){assert.deepEqual(x.bad,[]);assert.ok(x.named>=6&&x.size<4000,JSON.stringify(x));assert.ok(x.st[3]<=x.st[2]+x.st[1])}
 assert.ok(r.low.reduce((a,x)=>a+x.sg,0)<r.hi.reduce((a,x)=>a+x.sg,0));assert.ok(r.hi.reduce((a,x)=>a+x.calls,0)>=6&&r.low.every(x=>!x.calls));assert.ok(r.hi.reduce((a,x)=>a+x.st[1]+x.st[2],0)>0);
});
test('the rating asks each man for his own job: a defender is brilliant without a goal, and twenty minutes are judged as twenty minutes',()=>{
 const r=J(`const z={g:0,a:0,min:90,ok:20,ps:26,key:0,prog:6,int:0,tk:0,dw:0,dl:0,sh:0,sot:0,pg:62,pd:100,rg:45,rd:100,ga:1,red:0,w:0},R=(p,x)=>K.rateOf(p,{...z,...x});
 return{cb:R('CB',{int:6,tk:5,dw:6,ga:0,pg:85,w:1}),cbq:R('CB',{}),cbb:R('CB',{ok:12,ga:3,dl:6,pg:40,w:-1}),st:R('ST',{int:6,tk:5,dw:6,ga:0,pg:85,w:1}),st2:R('ST',{g:2,sot:3,w:1}),stq:R('ST',{ok:6,ps:9,prog:1,rg:25}),run:R('ST',{rg:75})-R('ST',{}),cm:R('CM',{ok:34,ps:38,prog:14,key:3,int:3,tk:3}),sub0:R('CM',{min:20,ok:0,ps:0,prog:0,pd:20,pg:12,rd:20,rg:9,ga:0}),sub1:R('CM',{min:20,ok:6,ps:7,prog:3,key:1,tk:1,int:1,pd:20,pg:14,rd:20,rg:12,ga:0,w:1}),full1:R('CM',{ok:6,ps:7,prog:3,key:1,tk:1,int:1,ga:0,w:1}),ten:R('ST',{g:6,a:3,sot:8}),red:R('CM',{red:1}),spam:R('CM',{ok:200,ps:200,prog:0})}`);
 assert.ok(r.cb>=8&&r.cb<=9.3&&r.cbq>5.4&&r.cbq<6.6&&r.cbb<5.3,JSON.stringify(r));assert.ok(r.cb>r.st+.5&&r.st2>=7.8&&r.stq<6.1&&r.run>.3,JSON.stringify(r));assert.ok(r.cm>=7.4&&r.cm<9,JSON.stringify(r));assert.ok(Math.abs(r.sub0-5.8)<.6&&r.sub1>r.full1&&r.sub1<7.6,JSON.stringify(r));assert.ok(r.ten<=10&&r.red<r.cbq&&r.spam<7.4,JSON.stringify(r));
});
test('the coach: one bad evening costs little, his reasons are given, and the better man plays',()=>{
 const r=J(`const w=born(11,1),m=w.pl[w.me],ro=K.role(),t0=w.trust;for(let i=0;i<4;i++)w.form.push(7);K.auto(4);const one=w.trust-t0;const y=[];for(const d of[-8,-3,0,3,8]){const v=born(11,1),q=v.pl[v.me],x=K.role();q.o=v.pl[x.o].o+d;y.push(K.role().start?1:0)}const v=born(11,1);v.pl[v.me].o+=8;const a=K.role();v.fit=40;const b=K.role();v.fit=100;v.ij={n:'Dead leg',r:2};const c=K.role();return{why:[ro.why,a.why,b.why,c.why],one,y,min:ro.min,a:a.start,b:b.start,same:JSON.stringify(K.role())===JSON.stringify(K.role())}`);
 assert.ok(r.one>-2.1&&r.one<0,JSON.stringify(r));assert.equal(r.y[0],0);assert.equal(r.y[4],1);assert.ok(r.y.every((v,i)=>!i||v>=r.y[i-1]),r.y.join());assert.ok(r.why.every(t=>t&&t.length>12)&&new Set(r.why).size>=3,JSON.stringify(r.why));assert.ok(r.a&&!r.b&&r.same&&(r.min===0||r.min>=56&&r.min<=78),JSON.stringify(r));
});
test('clubs notice what he does over time: nothing to fulfil, offers when they are ready, and the contract is his to choose',()=>{
 const r=J(`const f=(q,p='ST')=>{let n=0,best=0;for(let sd=20;sd<28;sd++){const{w,R}=life(sd,q,p,3,{});n+=R.reduce((a,x)=>a+x.off.filter(o=>!o[2]).length,0);best+=Math.max(0,...R.flatMap(x=>x.off.filter(o=>!o[2]).map(o=>o[0])))/8}return[n,Math.round(best)]};
 const lo=f(6.1),hi=f(7.8),cb=f(7.8,'CB');/* a small man in a small club who plays like a star */const w=born(31,0);w.pl[w.me].o=60;const a=K.seen();for(let i=0;i<14;i++)K.auto(8.3);const b=K.seen(),grew=w.pl[w.me].o-60;
 const v=born(32,1);v.pl[v.me].o+=8;const k=v.div[1][9],o=K.terms(k,K.seen()),old=v.my,cash=v.cash;K.sign(o);const s={my:v.my===k,in:v.cl[k].sq.includes(v.me),out:!v.cl[old].sq.includes(v.me),y:v.ct.y,oy:o.y,cash:v.cash-cash===o.sg,f:FORM[v.cl[k].f].some(x=>x.p==='ST')};
 const u=born(33,1),home=u.my,l=K.terms(u.div[2][7]===home?u.div[2][8]:u.div[2][7],K.seen(),{loan:1});K.sign(l);const away=u.my;while(K.next())K.auto(7);K.finish();K.turn(null);
 const z=born(34,1);z.ct.y=1;z.pl[z.me].o=45;while(K.next())K.auto(5.2);K.finish();const free={old:z.end.old,ren:!!z.end.ren,n:z.end.off.length,stay:K.turn(null)};K.turn(z.end.off.length?0:'ren');
 return{lo,hi,cb,rise:b-a-grew,s,loan:away!==home&&u.my===home&&!u.loan&&u.cl[home].sq.includes(u.me)&&!u.cl[away].sq.includes(u.me),free,after:z.season,ob:'ag' in z&&z.ag!=null}`);console.log(JSON.stringify(r));
 assert.ok(r.hi[0]>8&&r.hi[1]>r.lo[1]+3&&r.cb[0]>4,JSON.stringify(r));assert.ok(r.rise>4,JSON.stringify(r));assert.ok(r.s.my&&r.s.in&&r.s.out&&r.s.cash&&r.s.f&&r.s.y===1+r.s.oy-1,JSON.stringify(r));assert.ok(r.loan,JSON.stringify(r));assert.ok(r.free.old&&(r.free.n>=1||r.free.ren)&&r.free.stay===false&&r.after===2,JSON.stringify(r));
});
test('legs, injuries and money: hard training costs, everything is kept in the log and the account adds up',()=>{
 const r=J(`const F=(i,fit=90)=>{const w=born(40,1,'CM');w.co[w.cl[w.my].mi].i=i;let inj=0;for(let k=0;k<40000;k++){w.fit=fit;w.ij=null;if(K.hurt(90))inj++}w.ij=null;w.fit=fit;const h=K.hard();K.evening(0);return[inj/40000,w.fit,h]};const light=F('press',60),norm=F('poss'),hard=F('press');const{w}=life(50,7,'ST',3,{});const L=K.sumLog(w.log),H=w.hist.reduce((a,h)=>({m:a.m+h.m,g:a.g+h.g}),{m:0,g:0});
 return{light,norm,hard,m:L.m,g:L.g,H,cash:w.cash,led:w.led.length,neg:w.led.some(x=>!isFinite(x[3])),avg:L.r/L.m}`);console.log(JSON.stringify(r));
 assert.ok(r.hard[2]===2&&r.norm[2]===1&&r.light[2]===0&&r.hard[0]>r.norm[0]&&r.hard[1]<r.norm[1]&&r.hard[0]<.04&&r.norm[0]>.004,JSON.stringify(r));assert.equal(r.m,r.H.m);assert.equal(r.g,r.H.g);assert.ok(r.cash>2000&&r.led<=40&&!r.neg&&Math.abs(r.avg-7)<.4,JSON.stringify(r));
});
test('careers from both earlier versions carry on, the save has one place for each human, and challenges are only for fun',()=>{
 const r=J(`const base=()=>{const w=JSON.parse(JSON.stringify(born(8,3)));const h=w.hu[0];delete w.hu;Object.assign(w,{me:h.me,my:h.my,trust:61,rl:1,cash:900,form:[7,6.5],susp:0,st:{m:4,xi:2,g:1,a:0,r:27,mom:0},hist:[{s:1,k:h.my,n:'X',c1:'#fff',d:2,pos:3,m:18,g:7,a:2,r:7.1,o:59,age:17,aw:[]}],season:2,deb:1,fg:1});const m=w.pl[w.me];for(const k of['ps','k0','lk'])delete m[k];return w};
 const one=base();const two=base();Object.assign(two,{pers:[5,5,5],fo:300,shop:['food'],cap:[0,0],ag:{m:15,ga:12,r:6.9,dr:3},riv:7,wk:null});two.pl[two.me].ps=[['fin',0]];two.pl[two.me].sp=6;two.pl[two.me].xp=40;two.pl[two.me].k0=two.pl[two.me].o-K.ovrOf('ST',two.pl[two.me].st);const out=[];
 for(const w0 of[one,two]){const ok=K.okSave(w0);K.C=w0;const o=w0.pl[w0.me].o;K.fresh();const m=w0.pl[w0.me];K.next();K.role();K.auto(7);const j=JSON.parse(JSON.stringify(w0));out.push({ok:!!ok,o:m.o>=o,top:'trust' in j,hu:j.hu.length,tr:j.hu[0].trust>50,ct:w0.ct.w>0,ag:w0.ag,lg0:w0.lg0,m:w0.st.m,again:!!K.okSave(j)&&j.trust===w0.trust,sp:m.sp})}
 const w=born(9,1);let n=0;const G=new Set();for(const p of['ST','CB','CAM','RB']){w.pl[w.me].p=p;for(let t=0;t<40;t++)for(const s of[true,false]){const L=K.goalsFor(t,s);if(L.length!==3||new Set(L.map(String)).size!==3)n++;L.forEach(q=>{G.add(q[0]);const x={rat:9,g:2,a:2,won:9,ok:30,key:5,sh:6,w:1,over:1,ga:0};if(!K.glOk(q,x)||K.glOk(q,{rat:5,g:0,a:0,won:0,ok:0,key:0,sh:0,w:0,over:1,ga:2}))n++})}}
 return{out,n,G:G.size}`);console.log(JSON.stringify(r.out));
 for(const x of r.out){assert.ok(x.ok&&x.o&&!x.top&&x.hu===1&&x.tr&&x.ct&&x.again&&x.lg0===22&&x.m===5&&x.sp===undefined,JSON.stringify(x));assert.equal(x.ag,null)}assert.equal(r.n,0);assert.ok(r.G>=7);
});

/* his feet and yours: g(C,E,me) is the thumb */
run(`globalThis.walk=(seed,g,sec=150)=>{const w=born(300+seed,seed%5,'CM');w.trust=95;w.pl[w.me].o+=8;K.next();K.kick();M.q.at(-1).fn();M.paused=0;const R={still:0,n:0,to:0,got:0,mate:0,opp:0};let wait=null,pr=null;for(let i=0;i<60*sec&&!M.over;i++){const E=M.e2,C=M.ctl;if(E.dead&&E.dead.k==='ht')break;C.jx=C.jy=0;C.press=E.dead?(i%40?null:'b'):null;const me=C.me;if(me&&!E.dead)g(C,E,me,i);const x=me&&me.e.x,y=me&&me.e.y,dd=!!E.dead,to=me&&E.pass&&E.pass.live&&E.pass.to===me&&!E.own;
 if(to&&!wait)wait=E.t;if(wait&&(E.own||E.dead)){if(E.own){R.to++;R[E.own===me?'got':E.own.side?'opp':'mate']++}wait=null}
 e2Tick(1000/60,1000+i*16.67);if(me&&!dd&&!M.e2.dead&&!to&&E.own!==me&&!C.jx&&!C.jy&&!e2Locked(me)){const d=e2h(me.e.vx,me.e.vy);pr=pr==null?0:pr+1;if(pr>50){R.n++;if(d>.6)R.still++}}else pr=null}CR.unload();M=null;return R}`);
test('let go of the stick and he stands; a pass he has asked for can be met while you steer',()=>{
 const r=J(`const none=walk(1,()=>{}),S={to:0,got:0,mate:0};for(const sd of[2,3,4,5,6,7,8])for(const k of[0,1]){const q=walk(sd*7+k,(C,E,me,i)=>{const o=E.own,b=E.ball,p=E.pass&&E.pass.live&&E.pass.to===me&&!o;if(p||o&&o.side===1){const dx=b.x-me.e.x,dy=b.y-me.e.y,l=Math.hypot(dx,dy)||1;C.jx=dx/l;C.jy=dy/l}else{C.jx=Math.sin(E.t*.8)*.8;C.jy=-.6}if(o===me&&E.t-me.e.got>1)C.press='a';else if(o&&o.side===0&&o!==me&&i%200===0)C.press='a'});S.to+=q.to;S.got+=q.got;S.mate+=q.mate}return{none,S}`);
 assert.ok(r.none.n>500&&r.none.still/r.none.n<.06,JSON.stringify(r));assert.ok(r.S.to>=12&&r.S.got/r.S.to>.24&&r.S.mate/r.S.to<.3,JSON.stringify(r));
});
test('two cameras: with the ball, or with you and just as far away',()=>{
 const r=J(`const w=born(400,1,'ST');w.trust=95;w.pl[w.me].o+=8;K.next();K.kick();M.q.at(-1).fn();M.paused=0;M.geo={W:390,H:780,dpr:1};M.cam={x:34,y:52,k:5};for(let i=0;i<120;i++)e2Tick(1000/60,9e4+i*16);const me=M.ctl.me;M.intro=M.preIntro=null;const go=()=>{M.e2.dead=null;me.x=.5;me.y=.62;M.ball.x=.3;M.ball.y=.3;for(let i=0;i<500;i++)camStep(16);return{k:M.cam.k,me:Math.hypot(M.cam.x-me.x*68,M.cam.y-me.y*105),ball:Math.hypot(M.cam.x-M.ball.x*68,M.cam.y-M.ball.y*105)}};
 const n=1;const a=go();ACT.camMode();const b=go(),on=camMe();M.e2.dead={k:'corner',s:0,t:0};const off=camMe();ACT.camMode();CR.unload();M=null;return{n,a,b,on,off}`);
 assert.ok(r.b.me<11&&Math.abs(r.a.k-r.b.k)<.2&&r.a.ball<r.b.ball&&r.on&&!r.off,JSON.stringify(r));
});

test('home and away in turn, and a world that is another one after ten seasons: clubs rise and fall, men grow old, boys come up, and everybody has a contract and a history',()=>{
 let moved=0;for(const sd of[7,8,9]){const r=J(`const w=born(${sd},${sd}%5,'ST');let run0=0;for(const F of w.fx)for(const k of new Set(F.flat(2))){let s=0,l=null;for(const R0 of F){const h=R0.some(m=>m[0]===k);s=h===l?s+1:1;l=h;run0=Math.max(run0,s)}}
 const d0={},s0={},ids=new Set(Object.keys(w.pl));w.div.forEach((D,d)=>D.forEach(k=>{d0[k]=d;s0[k]=K.strOf(k)}));const b0=born;born=()=>w;life(${sd},7,'ST',10,{act:1,move:1});born=b0;const P0=Object.entries(w.pl).filter(([i])=>+i!==w.me);
 return{run0,moved:w.div.map((D,d)=>D.filter(k=>d0[k]!==d).length).reduce((a,b)=>a+b),dif:Object.keys(s0).reduce((a,k)=>a+Math.abs(K.strOf(+k)-s0[k]),0)/30,first:P0.filter(([i])=>ids.has(i)).length/P0.length,noc:P0.filter(([,m])=>!(m.y>=w.season)).length,his:P0.filter(([,m])=>m.h&&m.h.length>2).length,names:new Set(P0.map(([,m])=>m.f+m.l)).size/P0.length,full:w.cl.every(c=>c.sq.some(i=>w.pl[i].p==='GK')&&K.pickXI(w.cl.indexOf(c)).filter(Boolean).length===11),two:w.cl.reduce((a,c)=>a+c.sq.length,0)-new Set(w.cl.flatMap(c=>c.sq)).size,h:w.cl.every(c=>c.h.length===10),ages:[Math.min(...P0.map(([,m])=>m.a)),Math.max(...P0.map(([,m])=>m.a))],kb:JSON.stringify(K.pack(w)).length}`);
  assert.ok(r.run0<=3,'the same ground '+r.run0+' times in a row');assert.ok(r.dif>1.5&&r.first<.55,JSON.stringify(r));assert.equal(r.noc,0);assert.equal(r.two,0);assert.ok(r.his>150&&r.names>.95&&r.full&&r.h&&r.ages[0]<=18&&r.ages[1]<=42&&r.kb<580000,JSON.stringify(r));moved+=r.moved}
 assert.ok(moved>=12,'moved '+moved);
});
test('people and moments: those he played with are remembered, old clubs become rivals, records and firsts are kept, and an older save gets it all',()=>{
 const r=J(`const{w}=life(12,7.6,'ST',6,{move:1,act:1}),k=x=>w.mo.filter(q=>q.k===x).length;const fr=Object.values(w.fr);const s=JSON.parse(JSON.stringify(w));for(const q of['mo','mq','fr','rp','rk','s0','prop'])delete s.hu[0][q];for(const c of s.cl){delete c.lv;delete c.m;delete c.h;delete c.mg;delete c.rg;c.b=.5}for(const m of Object.values(s.pl)){delete m.y;delete m.h}delete s.ap;delete s.rt;delete s.old;const ok=K.okSave(s);K.C=s;K.fresh();K.next();for(let i=0;i<4&&K.next();i++)K.auto(7);return{pro:k('pro'),debut:k('debut'),start:k('start'),goal:k('goal'),dated:w.mo.every(q=>q.t!=null&&q.c!=null),mates:fr.length,goals:fr.reduce((a,f)=>a+f[1]+f[2],0),moves:k('move'),rk:Object.values(w.rk).length,s0:w.s0.length,ok:!!ok,old:s.mo.length,oldk:s.mo.filter(q=>q.k==='debut').length,lv:s.cl.every(c=>c.lv>40&&c.mg&&c.h)}`);
 assert.equal(r.pro,1);assert.equal(r.debut,1);assert.equal(r.start,1);assert.equal(r.goal,1);assert.ok(r.dated&&r.mates>=20&&r.goals>5&&r.s0===7,JSON.stringify(r));if(r.moves)assert.ok(r.rk>=1,JSON.stringify(r));assert.ok(r.ok&&r.old>3&&r.oldk===1&&r.lv,JSON.stringify(r));
});

test('managers are people: everyone has a job or is waiting for one, they get the sack and turn up again, they pick those who suit their football, and one who knows you may want you',()=>{
 const r=J(`const{w}=life(77,7.2,'ST',8,{move:1,act:1}),ks=w.cl.map(c=>c.mi);const o={uniq:new Set(ks).size,ok:w.cl.every((c,k)=>w.co[c.mi].k===k&&c.mg[0]===w.co[c.mi].n),jobs:Object.values(w.co).reduce((a,c)=>a+c.h.length,0),again:Object.values(w.co).filter(c=>c.h.length>1).length,mk:Object.keys(w.mk||{}).length,n:Object.keys(w.co).length};
 const v=born(12,1),m=v.pl[v.me],c=K.coach(v.my);c.y=0;const P0=m.st.slice(),F=(i,st)=>{c.i=i;m.st=P0.map((x,j)=>x+(st[j]||0));return K.suits(m,c)};o.pace=F('fast',[9,0,0,-9,0,0])-F('poss',[9,0,0,-9,0,0]);o.pass=F('poss',[0,0,9,0,0,-9])-F('direct',[0,0,9,0,0,-9]);m.st=P0;
 v.log=Array.from({length:12},()=>[1,1,0,v.my,1,1,1,90,0,80,0,0,9,9,1,1,1,0,0,1]);v.trust=95;const old=v.cl[v.my].mi;K.hire(v.my,'sack');o.t=v.trust;o.kn=v.mk[old][1];const k=v.div[1][4];const a=K.wants(k,60);v.co[v.cl[k].mi].k=null;v.cl[k].mi=old;v.co[old].k=k;o.pull=K.wants(k,60)-a;return o`);
 assert.equal(r.uniq,150);assert.ok(r.ok&&r.jobs>=100&&r.jobs<750&&r.again>=15&&r.mk>=2&&r.n<400,JSON.stringify(r));assert.ok(r.pace>1&&r.pass>1&&r.t<90&&r.t>40&&r.kn===95&&r.pull>4,JSON.stringify(r));
});
test('loans, the stands, the substitution and the talks',()=>{
 const r=J(`const{w}=life(81,7.1,'CM',5,{act:1}),L=[];w.cl.forEach((c,k)=>c.sq.forEach(i=>{const m=w.pl[i];if(m.ln)L.push([m.a,m.ln[0]!==k])}));const o={ln:L.length,lok:L.every(x=>x[0]<=22&&x[1]),dup:w.cl.reduce((a,c)=>a+c.sq.length,0)-new Set(w.cl.flatMap(c=>c.sq)).size};
 const F=q=>{const v=born(13,1);for(let i=0;i<16&&K.next();i++)K.auto(q,{g:q>7?1:0});return K.supV(v.my)};o.good=F(8);o.bad=F(4.8);
 const z={min:70,rat:6.6,red:0};o.hk=[K.hooks(z,80,0,0,'CM',2),K.hooks({...z,rat:4.8},80,0,0,'CM',2)[0],K.hooks(z,30,1,0,'CM',2)[0],K.hooks({...z,rat:4.8},80,0,0,'CM',4)[0],K.hooks({...z,min:20,rat:4},20,3,1,'CB',1)];
 let yes=0,no=0,gone=0,big=0;for(let i=0;i<300;i++){const v=born(14,1),k=v.div[2][i%2?1:2]===v.my?v.div[2][3]:v.div[2][i%2?1:2];v.int[k]=i%2?90:56;const q=K.terms(k,K.seen());v.off=[q];const w0=q.w;let g=0;while(!q.neg&&g++<9){const A=K.asks(q);const t=K.ask(q,A.includes('w')?'w':A[0],0);if(t.gone)gone++;if(t.ok)i%2?yes++:no++}if(q.w>w0*1.3)big++}o.talk=[yes,no,gone,big];return o`);
 assert.ok(r.ln>=2&&r.lok&&r.dup===0,JSON.stringify(r));assert.ok(r.good>52&&r.bad<37,JSON.stringify(r));assert.ok(r.hk[0]===null&&r.hk[1]>.3&&r.hk[2]>.3&&r.hk[3]<r.hk[1]&&r.hk[4]===null,JSON.stringify(r));assert.ok(r.talk[0]>r.talk[1]*1.3&&r.talk[1]>0&&r.talk[3]===0&&r.talk[2]<150,JSON.stringify(r));
});

test('the national team: the best in form go, everybody else watches, and every second summer there is a championship',()=>{
 const r=J(`const out=[];for(const[sd,q,p]of[[90,8,'ST'],[91,5.6,'CM'],[92,7.6,'CB']]){const{w}=life(sd,q,p,9,{move:1,act:1});out.push({cap:w.cap,h:w.nt.h.length,r:w.nt.r.length,ok:w.nt.h.every(h=>/World|Nations/.test(h[1])&&h[2]),caps:w.mo.filter(x=>x.k==='cap').length,o:Math.round(w.pl[w.me].o)})}const v=born(93,1),m=v.pl[v.me],a=K.ntRank().ahead;m.o=95;const b=K.ntRank().ahead;return{out,a,b}`);console.log(JSON.stringify(r));
 assert.ok(r.a>=6&&r.b===0,JSON.stringify(r));assert.ok(r.out.every(x=>x.h===4&&x.ok&&x.caps<=1&&x.cap[1]<=x.cap[0]*3),JSON.stringify(r));assert.ok(r.out[0].cap[0]>4&&r.out[1].cap[0]<r.out[0].cap[0],JSON.stringify(r));
});

test('ready for a second human: he has his own man, contract and club in the same world, and the clubs never sell, lend or retire him',()=>{
 const r=J(`const w=born(94,1),k2=w.div[2][7],b=JSON.parse(JSON.stringify(w.hu[0]));const id=K.addMan(w,k2,K.newMe({f:'Friend',l:'Two',n:3,p:'CM',fc:9,num:8}));w.hu.push({...b,me:id,my:k2,mo:[],log:[],sup:{},mk:{},trust:61});for(let s=0;s<3;s++){while(K.next())K.auto(7.4,{g:1});K.finish();K.turn(w.end.old?w.end.ren?'ren':0:null)}const two=w.hu[1];return{in:w.cl[k2].sq.includes(id),once:w.cl.filter(c=>c.sq.includes(id)).length,alive:!!w.pl[id],age:w.pl[id].a,hi:w.hi,me:w.me!==id,log:two.log.length,t:two.trust!==w.trust,nt:!!two.nt,save:!!K.okSave(JSON.parse(JSON.stringify(w)))}`);
 assert.deepEqual([r.in,r.once,r.alive,r.age,r.hi,r.me,r.log,r.t,r.nt,r.save],[true,1,true,20,0,true,0,true,true,true],JSON.stringify(r));
});
test('moving abroad, the page of every country, and a save that comes back as it was',()=>{
 const r=J(`const{w}=life(31,7.4,'ST',12,{act:1,move:1});const cs=new Set(w.hist.map(h=>K.cnOf(h.k)));const p=JSON.stringify(K.pack(w)),d=K.unpack(JSON.parse(p));let bad=0,neg=0;for(const i in w.pl){const a=w.pl[i],b=d.pl[i];if(!b||a.f!==b.f||a.l!==b.l||a.p!==b.p||a.n!==b.n||a.a!==b.a||Math.abs(a.o-b.o)>.006||JSON.stringify(a.st)!==JSON.stringify(b.st)||JSON.stringify(a.h||0)!==JSON.stringify(b.h||0)||a.y!==b.y||JSON.stringify(a.ln)!==JSON.stringify(b.ln))bad++;if(+i!==w.me)for(const q of a.h||[])if(q[2]<1||q[3]<0||q[4]<0||q[5]<30||q[5]>100)neg++}
  return{cs:cs.size,bad,neg,ok:!!K.okSave(d),ch:JSON.stringify(w.cl.map(c=>c.h))===JSON.stringify(d.cl.map(c=>c.h)),size:p.length,yr:w.na.map(N=>N.yr.length),own:w.hist.reduce((a,h)=>a+h.m,0)===w.log.length+(w.lg0||0),full:w.na.every((N,b)=>K.inNa(b,()=>K.table(0).length===10&&N.div.every(D=>D.every(k=>K.naOf(k)===b))))}`);
 assert.ok(r.cs>=2&&r.bad===0&&r.neg===0&&r.ok&&r.ch&&r.own&&r.full&&r.size<600000&&r.yr.every(n=>n===12),JSON.stringify(r));
});
test('a save from the time with one country gets the other four, and the season goes on',()=>{
 const r=J(`const w=born(41,4,'CM');for(let i=0;i<9&&K.next();i++)K.auto(7);const o=JSON.parse(JSON.stringify(w));const N=o.na[0];for(const k of['div','fx','res','cup','rec','yr'])if(N[k]!==undefined)o[k]=N[k];o.cn=N.cn;delete o.na;o.cl.length=30;const keep=new Set(o.cl.flatMap(c=>c.sq));for(const i in o.pl)if(!keep.has(+i))delete o.pl[i];for(const i in o.co)if(o.co[i].k!=null&&o.co[i].k>=30)delete o.co[i];const ok=!!K.okSave(o);K.C=o;K.fresh();const a={ok,cl:o.cl.length,na:o.na.length,p:K.table(0)[0].p,q:K.inNa(3,()=>K.table(0)[0].p)};while(K.next())K.auto(7);K.finish();K.turn(o.end.old?o.end.ren?'ren':0:null);a.s=o.season;return a`);
 assert.ok(r.ok&&r.cl===150&&r.na===5&&r.p===r.q&&r.s===2,JSON.stringify(r));
});
test('the country: a group of five, three go through, a championship to the end, and nobody plays who is not picked',()=>{
 const r=J(`const w=born(51,4,'ST'),m=w.pl[w.me],o={st:{},caps:0};m.o=89;m.st=m.st.map(v=>Math.min(97,v+36));m.t=92;let pend=0;for(let s=0;s<8;s++){let n;while(n=K.next()){if(K.ntNext())pend++;K.auto(7.4);m.o=89}K.finish();const c=w.nt.c;if(w.season%2===0){if(K.ntNext())o.wait=1;while(K.ntNext())K.ntSim(K.ntNext());o.grp=K.gTab(c).reduce((a,x)=>a+x.p,0)}K.turn(w.end.old?w.end.ren?'ren':0:null)}for(const h of w.nt.h)o.st[h[2]]=(o.st[h[2]]||0)+1;o.pend=pend;o.h=w.nt.h.length;o.caps=w.cap[0];o.q=w.nt.r.filter(x=>x[7]==='q').length;const S0=K.ntSide(m.n,K.ntRole());o.xi=new Set(S0.xi).size;o.me=S0.xi.includes(K.PB+w.me);o.nat=S0.xi.every(i=>w.pl[i-K.PB].n===m.n);m.o=52;m.st=m.st.map(v=>v-30);w.t=1;o.out=K.ntIn();const c0=w.cap[0];while(K.next())K.auto(7);o.d=w.cap[0]-c0;return o`);
 assert.ok(r.h===4&&r.wait&&r.pend>=8&&r.caps>=14&&r.xi===11&&r.me&&r.nat&&r.out===false&&r.d===0&&(r.grp===undefined||r.grp===12||r.grp===0),JSON.stringify(r));
});

test('the first club: three different starts, and the screen says what is true',()=>{
 const r=J(`const o=[];for(const t of[0,1,2]){let s=0,n5=0,ok=true,w=0;for(let sd=1;sd<=20;sd++){const p=['ST','CM','CB','LW','RB'][sd%5],q=K.newWorld(4,sd*17);K.C0=q;const d={f:'A',l:'B',n:0,p,fc:3,num:9,cn:4};K.firstClubs(d);ok=ok&&d.info[t].n&&Object.keys(q.pl).length===q.cl.reduce((a,c)=>a+c.sq.length,0)&&new Set(d.club).size===3;K.C=q;q.my=d.club[t];q.me=K.addMan(q,q.my,d.me);q.cl[q.my].f=K.FPOS[p];K.begin({...d,tier:t});ok=ok&&q.ct.w===d.info[t].w&&q.ct.role===d.info[t].role;w+=q.ct.w;K.next();if(K.role().start)s++;for(let i=0;i<6;i++){if(K.role().start)n5++;K.auto(7)}}o.push({s,n5,ok:!!ok,w})}return o`);console.log(JSON.stringify(r));
 assert.ok(r.every(x=>x.ok)&&r[0].s===0&&r[2].s===20&&r[1].n5>r[0].n5+15&&r[2].n5>r[1].n5+15&&r[0].w>r[1].w&&r[1].w>r[2].w,JSON.stringify(r));
});

test('the first page knows how things stand: good days, bad days, tired legs and injuries',()=>{
 const r=J(`const w=born(61,4,'ST');for(let i=0;i<5;i++)K.auto(6.8);w.ij=null;w.fit=90;const L=w.log,x=L[L.length-1],set=(o)=>{Object.assign(x,o);const q=K.moodOf();return q?[q.k,q.t]:null};for(const y of L.slice(0,-1)){y[6]=1;y[8]=1}const o={};o.none=set({6:1,8:1,9:66,10:0,18:0});o.two=set({6:3,8:1,9:84,10:2});o.lost=set({6:0,8:4,9:64,10:0});o.red=set({6:1,8:1,9:55,18:1});x[18]=0;w.fit=50;o.tired=set({6:1,8:1,9:66});w.fit=90;for(const y of L.slice(-3)){y[6]=2;y[8]=1}x[9]=65;x[10]=0;o.run=set({});w.ij={n:'Knee',r:2};o.hurt=set({});return o`);
 assert.equal(r.none,null);assert.equal(r.two[0],'high');assert.ok(/Two goals/.test(r.two[1]));assert.equal(r.lost[0],'low');assert.ok(r.lost[1].startsWith('0–4'));assert.equal(r.red[0],'low');assert.equal(r.tired[0],'tired');assert.equal(r.run[0],'high');assert.ok(/^Three wins/.test(r.run[1]),r.run[1]);assert.equal(r.hurt[0],'hurt');
});

test('big matches: a derby, a final and the last rounds weigh more than an ordinary Saturday',()=>{
 const r=J(`const w=born(62,4,'ST'),W=K.weight,my=w.my,d=my^1,o={};w.rk={};const far=w.div[2].find(k=>k!==my&&k!==d);o.plain=W({k:'L',r:3,h:my,a:far});o.derby=W({k:'L',r:3,h:d,a:my});o.final=W({k:'C',r:4,h:my,a:far});o.round1=W({k:'C',r:0,h:my,a:far});w.rk[far]={v:2,w:'Your former club'};o.old=W({k:'L',r:3,h:my,a:far});w.rk={};
  o.v=[];for(let t=0;t<6;t++){const v=born(70+t,1);let n,m=0,late=0;while(n=K.next()){const q=W(n);if(q.v<0||q.v>3)throw Error('v');if(n.k==='L'&&n.r>=15&&/Promotion/.test(q.w))late++;if(/Promotion|Relegation|Title/.test(q.w)&&n.r<15)throw Error('early');m=Math.max(m,q.v);K.auto(7)}o.v.push([m,late])}return o`);
 assert.equal(r.plain.v,0);assert.deepEqual([r.derby.v,r.derby.w],[2,'Derby']);assert.deepEqual([r.final.v,r.final.w],[3,'Cup final']);assert.equal(r.round1.v,0);assert.deepEqual([r.old.v,r.old.w],[1,'Your former club']);assert.ok(r.v.every(x=>x[0]>=2),JSON.stringify(r.v));
});
test('his own moments come once: the debut, the first goal, the way back and the old club',()=>{
 const r=J(`const w=born(63,4,'ST'),my=w.my,op=w.div[2].find(k=>k!==my),ro={start:1},n={k:'L',r:3,h:my,a:op},M0=()=>K.momOf(n,ro,1,op),o={};w.log=[];w.deb=0;w.fg=0;o.deb=M0();o.g=K.firstG();while(!w.log.length&&K.next())K.auto(7,{g:1});w.bk=0;o.none=M0();o.g2=K.firstG();
  w.bk=6;o.back=M0();w.bk=2;o.short=M0();w.bk=0;const L=(a,b)=>{const x=w.log[0].slice();x[3]=a;x[4]=b;x[10]=0;return x};w.log=[...Array(9)].map(()=>L(op,far(1))).concat([L(my,far(2))]);function far(i){return w.div[1][i]}w.sup={[op]:80};o.loved=M0();o.sub=K.momOf(n,{start:0},0,op);w.sup[op]=10;o.hated=M0();o.g3=K.firstG();w.log.push(L(my,op));o.again=M0();
  w.ij={n:'Knock',r:1};w.ijh=[[1,'Knock',4]];K.evening(0);o.bk=w.bk;o.fit=!w.ij;return o`);
 assert.equal(r.deb.h,'Debut');assert.equal(r.g,'First senior goal');assert.equal(r.none,null);assert.equal(r.g2,'');assert.equal(r.back.h,'Back from injury');assert.equal(r.short,null);assert.equal(r.loved.m,2);assert.equal(r.sub.sub,true);assert.equal(r.hated.m,-1);assert.ok(/^First goal for/.test(r.g3));assert.equal(r.again,null);assert.ok(r.bk===4&&r.fit,JSON.stringify(r));
});

test('club badges: every club has its own, nobody else can borrow one, and a career from before gets them too',()=>{
 const r=J(`const w=born(64,2),B=w.cl.map(c=>emOf(c)),o={all:B.every(Boolean),n:new Set(B).size,cards:CLUBS.every(c=>emOf(c)&&crest(c).includes('</svg>'))};o.nas=w.na.every((N,b)=>{const L=w.cl.slice(b*30,b*30+30).map(c=>emOf(c).split(','));return new Set(L.map(x=>x[0])).size===30&&new Set(L.map(x=>x.slice(1,4).join())).size>=24});
  o.ok=B.every(e=>{const[m,,s]=e.split(',');return EM_M[m]&&EM_S[s]});o.draw=w.cl.every(c=>{const h=crest(c);return h.includes('</svg>')&&!/NaN|undefined/.test(h)});o.saved=w.cl.some(c=>'em'in c);const own={sh:'shield',sym:'none',c1:'#112233',c2:'#ffffff',ab:'STO',name:'IFK Storsjö'};o.own=!emOf(own);
  const x=crest({name:'<img src=x>',ab:'"><b>',c1:'red"',c2:'#fff',em:'Storsjö'});o.safe=!x.includes('<img')&&!x.includes('<b>')&&!x.includes('red');o.proto=!emOf({em:'constructor'})&&!emOf({em:{}});return o`);
 assert.deepEqual(r,{all:true,n:150,cards:true,nas:true,ok:true,draw:true,saved:false,own:true,safe:true,proto:true});
});

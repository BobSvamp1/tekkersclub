/* The test bench: puts a situation on the pitch, runs it on a clock of its own, remembers what you pressed and plays it again, step for step.
   The match is the game's own (labAPI in src/ui/testmenu.js); the bench only decides when a step is taken and what is pressed. No page, no buttons: a test can run it.
   One step is 1/60 s of match time. n counts them from the start of the situation */
import {boots,meter,SIDE,FOOT} from './contact.js';
export const SCV=1,ST=['Fart','Skott','Passning','Dribbling','Försvar','Styrka'],MAXT=60*60*3;
const cl=(v,a,b)=>Math.max(a,Math.min(b,v)),num=(v,a,b,d)=>Number.isFinite(+v)&&v!==null&&v!==''?cl(+v,a,b):d,D=Math.PI/180;
const M_=(s,i,x,y,a=0,v=0,o)=>({s,i,x,y,a,v,...o});
/* a: which way he faces, in degrees. 0 is up the picture, towards the goal side 0 attacks; 90 is to the right */
export const dirOf=a=>[Math.sin(a*D),-Math.cos(a*D)];
const base=o=>({v:SCV,name:'',wx:'dry',seed:4711,dur:0,ctl:'auto',off:0,hard:.45,sta:100,pr:0,full:0,men:[],ball:{x:34,y:60,z:0,a:0,v:0,up:0},cue:[],cones:[],...o});
const GK=[1,0,34,3,180];
export const READY=[
 base({name:'Fri dribbling',men:[M_(0,9,34,66)],ball:{own:[0,9]},cones:[[30,58],[38,54],[30,50],[38,46]]}),
 base({name:'Sprint med boll',men:[M_(0,7,34,94,0,3)],ball:{own:[0,7]},dur:9}),
 base({name:'90-gradersvändning',men:[M_(0,7,20,56,90,5.5)],ball:{own:[0,7]},cones:[[34,56],[34,44]],dur:8}),
 base({name:'180-gradersvändning',men:[M_(0,7,34,70,0,5.5)],ball:{own:[0,7]},cones:[[34,56],[34,74]],dur:8}),
 base({name:'Passning och mottagning',men:[M_(0,6,28,62,45),M_(0,8,42,52,225),M_(0,10,24,46,135)],ball:{own:[0,6]}}),
 base({name:'Hård passning att ta emot',men:[M_(0,8,34,50,180),M_(0,6,34,72)],ball:{x:34,y:70,a:0,v:18,to:[0,8]},ctl:8,dur:6}),
 base({name:'En mot en',men:[M_(0,9,34,44),M_(1,3,34,33,180),M_(...GK)],ball:{own:[0,9]}}),
 base({name:'Två mot en',men:[M_(0,9,30,42,0,3),M_(0,7,44,42,0,3),M_(1,3,35,28,180),M_(...GK)],ball:{own:[0,9]}}),
 base({name:'Tacklingar: du försvarar',men:[M_(0,3,34,44,0),M_(1,9,34,33,180,3),M_(0,0,34,102)],ball:{own:[1,9]},ctl:3}),
 base({name:'Tackling från sidan',men:[M_(0,7,34,62,0,4),M_(1,4,35.9,60.6,270),M_(...GK)],ball:{own:[0,7]},ctl:'none',cue:[{t:.15,k:'tackle',s:1,i:4}],dur:4}),
 base({name:'Glidtackling bakifrån',men:[M_(0,7,34,62,0,4),M_(1,4,34.2,64.2,0,6),M_(...GK)],ball:{own:[0,7]},ctl:'none',cue:[{t:.2,k:'slide',s:1,i:4}],dur:4}),
 base({name:'Skott utanför straffområdet',men:[M_(0,9,34,27,0,2),M_(1,3,31,17,180),M_(...GK)],ball:{own:[0,9]},dur:7}),
 base({name:'Friläge',men:[M_(0,9,30,36,10,5),M_(1,3,29,42,10,5),M_(...GK)],ball:{own:[0,9]},dur:9}),
 base({name:'Inlägg',men:[M_(0,7,61,14),M_(0,9,33,18,0,2),M_(0,10,26,20,0,2),M_(1,3,34,13,90),M_(1,2,28,13,90),M_(...GK)],ball:{own:[0,7]}}),
 base({name:'Målvaktsräddning',men:[M_(1,9,30,86,180),M_(0,0,34,102.6)],ball:{own:[1,9]},ctl:'none',cue:[{t:.7,k:'shot',s:1,i:9}],dur:4}),
 base({name:'Anfall mot etablerat försvar',men:[M_(0,6,34,46),M_(0,5,20,44),M_(0,7,50,42),M_(0,8,12,30),M_(0,9,34,24),M_(0,10,56,30),M_(...GK),M_(1,1,14,20,180),M_(1,2,27,17,180),M_(1,3,41,17,180),M_(1,4,54,20,180),M_(1,5,20,30,180),M_(1,6,34,28,180),M_(1,7,48,30,180),M_(1,9,34,40,180)],ball:{own:[0,6]}}),
 base({name:'11 mot 11 från avspark',full:1})
];
/* a situation from storage or a file: everything is looked at, and what cannot be used is left out */
export function checkScene(q){
 if(!q||typeof q!=='object'||q.v!==SCV)return null;const S=base({name:String(q.name||'Eget scenario').slice(0,60),wx:['dry','rain','snow'].includes(q.wx)?q.wx:'dry',seed:Math.round(num(q.seed,1,2**31-1,4711)),dur:num(q.dur,0,120,0),off:q.off?1:0,hard:num(q.hard,0,1.3,.45),sta:num(q.sta,0,100,100),pr:num(q.pr,-1,1,0),full:q.full?1:0}),seen=new Set();
 for(const m of Array.isArray(q.men)?q.men.slice(0,22):[]){if(!m||![0,1].includes(m.s)||!Number.isInteger(m.i)||m.i<0||m.i>10||seen.has(m.s+'-'+m.i))continue;seen.add(m.s+'-'+m.i);const o=M_(m.s,m.i,num(m.x,-3,71,34),num(m.y,-3,108,52),num(m.a,-360,360,0),num(m.v,0,10,0));if(m.off)o.off=1;if(Array.isArray(m.st)&&m.st.length===6)o.st=m.st.map(v=>Math.round(num(v,1,99,70)));S.men.push(o)}
 const has=r=>Array.isArray(r)&&seen.has(r[0]+'-'+r[1]),b=q.ball||{};
 S.ball=has(b.own)?{own:[b.own[0],b.own[1]]}:{x:num(b.x,-3,71,34),y:num(b.y,-3,108,60),z:num(b.z,0,12,0),a:num(b.a,-360,360,0),v:num(b.v,0,40,0),up:num(b.up,-10,20,0),...(has(b.to)?{to:[b.to[0],b.to[1]]}:{})};
 S.ctl=q.ctl==='none'||q.ctl==='auto'?q.ctl:Number.isInteger(q.ctl)&&(S.full?q.ctl>=0&&q.ctl<11:seen.has('0-'+q.ctl))?q.ctl:'auto';
 S.cue=(Array.isArray(q.cue)?q.cue:[]).slice(0,8).filter(c=>c&&['tackle','slide','shot','cross'].includes(c.k)&&has([c.s,c.i])).map(c=>({t:num(c.t,0,20,.5),k:c.k,s:c.s,i:c.i}));
 S.cones=(Array.isArray(q.cones)?q.cones:[]).slice(0,20).filter(c=>Array.isArray(c)&&Number.isFinite(c[0])&&Number.isFinite(c[1])).map(c=>[cl(c[0],0,68),cl(c[1],0,105)]);
 return S.men.length||S.full?S:null}
/* what is held and pressed, as the match reads it at the start of a step */
const IN=['jx','jy','press','pw','charge','skD','skUp','sk2','spr','slw','con','rsh','hlp','gr'];
const inputOf=C=>IN.map(k=>{const v=C[k];return v==null?null:Array.isArray(v)?v.slice():v});
const put=(C,f)=>IN.forEach((k,i)=>{const v=f[i];C[k]=Array.isArray(v)?v.slice():v});

export function makeBench(G){
 const B={sc:null,n:0,sp:1,hold:1,mode:'live',cap:0,frames:[],end:0,restart:1,log:[],info:{},on:{},trail:[],err:null};let ME=null,P0=null,M0=null,ff=0,due=0,one=0,cards=null,emit=()=>{},prev=null,wrap=null;
 const M=()=>G.M,E=()=>G.M.e2;
 const plainCopy=o=>JSON.parse(JSON.stringify(o));
 /* everything the match counts and remembers beside the men and the ball: goals, cards, statistics, who was feared. Pictures, buttons and the two sides themselves stay */
 const LEAVE=new Set(['g3','geo','cam','el','ctx','ro','lab','ctl','ctl2','q','last','pl','e2','T','sq','tc','kits','A','B','opt','cb','st','crest','ref','ball','live','rec','noKM','keep','hud','speed','vwe','sbOn','sbT','sbR','clkT','clkX','celOn','tac','act','carrier','held','wx','tod','big','preIntro','introE','intro','noPost']);
 const plain=(o,d=0)=>o===null||typeof o!=='object'&&typeof o!=='function'||d<4&&typeof o==='object'&&[Object.prototype,Array.prototype,null].includes(Object.getPrototypeOf(o))&&Object.values(o).every(v=>plain(v,d+1));
 /* two sides that are always the same, so that a recorded run is worth something tomorrow too */
 const side=(k,r)=>{for(let s=1;;s++){const t=G.withSeed(s*97+k,()=>G.aiTeam(G.CLUBS[k],r));if(t.f==='433'||s>400)return t}};
 B.open=(o={})=>{const a=side(0,80),b=side(1,80);const r0=Math.random;Math.random=G.mulberry(11);try{G.withSeed(11,()=>G.startMatch(a,b,{lab:'one',title:'Gameplay Studio',back:'home',wx:o.wx==='rain'||o.wx==='snow'?o.wx:'clear',tod:o.tod||'day'},()=>({mode:'none',c:0,n:''})))}finally{Math.random=r0}const m=ME=M();/* no side has a style of its own here: what you see is the numbers */for(const t of m.tc)Object.assign(t,{m:'bal',s:'bal',pr:0,at:0,ln:0,ps:0});const f=m.q[0].fn;m.q=[];m.paused=0;const x=m.el.querySelector('.pmx');if(x)x.remove();f();const h=m.el.querySelector('.labb');if(h)h.remove();m.noKM=1;m.keep=null;
  m.pl.forEach(p=>{p.k=((p.side*11+p.slot)*.7919%1)*9});P0=m.pl.map(p=>{const o={};for(const k in p)if(['number','string','boolean'].includes(typeof p[k])||p[k]===null)o[k]=p[k];return o});
  M0={};for(const k in m)if(!LEAVE.has(k)&&m[k]!==undefined&&plain(m[k]))M0[k]=plainCopy(m[k]);cards=m.T.map(t=>t.ps.map(c=>c));
  const L=m.lab;L.clock=clock;L.pre=pre;L.post=post;L.skip=now=>B.cap&&(now<due-1?true:(due=Math.max(due+1000/B.cap,now),false));
  /* men who are switched off stand where they are, or go on the way they were going: they get no orders and take no decisions */
  wrap=G.matchSystems.pursuit;G.matchSystems.pursuit=(E,...r)=>{wrap(E,...r);if(G.M===ME&&ME.lab.pre===pre)for(const p of ME.pl)if(p.gps&&!p.gone){const e=p.e;e.tx=e.x;e.ty=e.y;e.run=1;e.jog=0;e.role2=null;e.dd=null;e.fb=0;e.mv=null}};
 };
 B.close=()=>{if(wrap)G.matchSystems.pursuit=wrap;wrap=null;if(M()&&M()===ME)G.ACT.mclose();ME=null};
 B.alive=()=>!!ME&&M()===ME&&!!ME.e2;
 B.tps=()=>60*G.GP.flow.speed;
 const card=(p,st)=>{const t=ME.T[p.side].ps,c=cards[p.side][p.slot];t[p.slot]=st?{...c,st:st.slice(),ovr:p.slot?c.ovr:Math.max(...st)}:c};
 B.cardOf=(s,i)=>cards[s][i].st.slice();
 function place(S){return(m,b,E)=>{const by={};for(const q of S.men){const u=dirOf(q.a),p=m(q.s,q.i,q.x,q.y,u[0]*q.v,u[1]*q.v);p.e.lf=[u[0],u[1]];p.yw=null;by[q.s+'-'+q.i]=[p,u,q]}
  const o=S.ball.own&&by[S.ball.own.join('-')];if(o){const[p,u,q]=o;E.own=p;b(q.x+u[0]*.46,q.y+u[1]*.46,u[0]*q.v,u[1]*q.v)}else{const u=dirOf(S.ball.a);b(S.ball.x,S.ball.y,u[0]*S.ball.v,u[1]*S.ball.v,S.ball.z);E.ball.vz=S.ball.up;const t=S.ball.to&&by[S.ball.to.join('-')];if(t){const q=ME.pl.find(p=>p.side===t[0].side&&p!==t[0]&&!p.gone&&p.slot)||t[0];E.lt=q;E.lts=q.side;E.tid=1;E.pass={s:q.side,by:q,to:t[0],t:E.t,live:1,mode:'g',y0:S.ball.y};E.kickT=E.t}}
  for(const c of S.cue){const[p]=by[c.s+'-'+c.i];p.e.cd=9;if(c.k==='tackle'||c.k==='slide'){if(E.own&&E.own!==p)E.own.e.cd=9}
   G.e2Later(E,c.t,()=>{if(p.gone)return;if(c.k==='shot'){if(E.own===p)G.e2Act(E,p,{k:'shot',xg:.3})}else if(c.k==='cross'){if(E.own===p)G.e2Swing(E,p,34+Math.sign(34-p.e.x||1)*2,G.e2gy(p.side)-G.e2dir(p.side)*7)}else if(!p.pose)G.e2TkStart(E,p,c.k==='slide'?'slide':'lunge')})}}}
 /* back to where the situation starts: every trace of the last run is taken away first, or the same buttons would not give the same match */
 function start(){const m=ME,S=B.sc,e=m.e2,L=m.lab;
  for(const k in m)if(!LEAVE.has(k)&&!(k in M0)&&plain(m[k]))delete m[k];for(const k in M0)m[k]=plainCopy(M0[k]);m.net=null;m.dust=[];m.conf=[];m.skid=[];m.flash=[];m.rings=[];m.rec=[];m.over=0;m.paused=0;m.km=null;m.rep=null;m.min=20;
  /* a goal has a camera, a film and words on the screen of its own: put away, or the picture stays with them */
  m.shot=null;if(m.cam){m.cam.eye=null;m.cam.at=null;m.cam.sm=null}m.el.classList.remove('cine','intr','cel');for(const[q,c]of[['.rpl',['on']],['.gol',['on','s0','s1','wc']],['.stage canvas',['rpz','hlz','zoom']],['.nte',['on']]]){const x=m.el.querySelector(q);if(x)x.classList.remove(...c)}
  m.hard=S.hard;m.wx=S.wx;m.sta=m.sta.map(t=>t.map(()=>S.sta??100));m.tc[1].pr=S.pr||0;
  m.pl.forEach((p,i)=>{for(const k in p)if(!(k in P0[i])&&!['lk','e','g3','_c','_k','look3'].includes(k))p[k]=undefined;Object.assign(p,P0[i]);p.e={x:0,y:0,vx:0,vy:0,role:p.e.role,cd:0,beat:0,tk:0,wait:0};if(G.shapeRun)G.shapeRun(p.e);p.gps=0});
  for(const k in e)e[k]=undefined;Object.assign(e,{on:1,rem:0,ps:[[0,0],[0,0]],tid:0,t:0,mt:20.1,half:1,stop:0,own:null,lt:null,lts:0,ball:{x:34,y:52.5,z:0,vx:0,vy:0,vz:0},dead:null,poss:[0,0],chain:[],cool:0,ev:[],shot:null,lastPass:null,ref:{x:40,y:55}});if(m.ref){m.ref.e={x:3,y:52.5,vx:0,vy:0};m.ref.force=null;Object.assign(m.ref,{ph:0,x:3/68,y:.5,vx:0,vy:0})}m.held=null;m.carrier=null;m.carSide=0;
  const c=m.ctl;m.ctl=S.ctl==='none'?null:{jx:0,jy:0,me:null,press:null,mode:'',lock:S.ctl==='auto'?null:m.sq[0].xi[S.ctl],raw:[0,0]};if(c&&m.ctl){m.ctl.hd=c.hd;m.ctl.raw=c.raw;m.ctl.jx=c.jx;m.ctl.jy=c.jy}B.ctl0=c||B.ctl0;m.hud=null;
  L.def=['gps',S.name,0,S.full?null:place(S)];L.seed=S.seed;L.n=0;L.clk=0;L.sp=B.sp;
  const r=Math.random;Math.random=G.mulberry(S.seed);try{G.withSeed(S.seed,()=>G.labSet())}finally{Math.random=r}
  if(S.full)m.pl.forEach(p=>{p.e.role=p.e.role});L.cones=S.cones.length?S.cones:null;
  for(const p of m.pl){const q=S.men.find(q=>q.s===p.side&&q.i===p.slot);card(p,q&&q.st);p.gps=(q&&q.off||S.off&&p.side===1)&&!p.gone?1:0;p.x=p.e.x/68;p.y=p.e.y/105}m.ball.x=e.ball.x/68;m.ball.y=e.ball.y/105;m.ball.z=e.ball.z/3.2;
  B.n=0;B.log=[];B.trail=[];B.hits=[];B.stat={touch:0,lost:0,foot:null,by:{}};prev=null;e.rem=.999;due=0;snap(e)}
 B.load=S=>{B.sc=S;B.frames=[];B.end=0;B.mode='live';start();emit('reset')};
 /* the same situation again, and you play it anew */
 B.reset=()=>{B.frames=[];B.end=0;B.mode='live';start();emit('reset')};
 /* the same situation again, with what you pressed last time */
 B.replay=()=>{if(!B.frames.length)return false;B.mode='play';B.end=B.frames.length;start();B.hold=0;emit('replay');return true};
 B.take=f=>{B.frames=f;B.end=f.length;B.mode='play';start();emit('replay')};
 B.pause=v=>{B.hold=v?1:0;const m=M();if(m&&m.lab)m.lab.sp=m.speed=B.hold?1e-6:B.sp;emit('run')};
 B.speed=v=>{B.sp=v;if(!B.hold)B.pause(0);emit('run')};
 B.step=(k=1)=>{B.pause(1);if(k>0)one+=k;else B.seek(Math.max(0,B.n+k))};
 /* to a certain step: from the start again if it lies behind. Without pictures and without sound */
 B.seek=n=>{n=Math.round(cl(n,0,B.mode==='play'?B.end:B.frames.length));if(n<B.n){if(B.mode==='live'){B.mode='play';B.end=B.frames.length}start()}else if(B.mode==='live'&&n>B.n)return;quick(n-B.n);emit('run')};
 function quick(k){if(k<=0)return;const s=G.S.snd,r=B.restart;G.S.snd=0;B.restart=0;const e=E();try{ff=k;G.e2Tick(0,0)}finally{G.S.snd=s;B.restart=r}e.rem=.999}
 B.quick=quick;
 /* carry on from here with your own thumbs: what comes after is forgotten */
 B.takeOver=()=>{if(B.mode!=='play')return;B.frames.length=B.n;B.mode='live';B.end=0;emit('run')};
 function clock(e,dt){if(ff){e.rem=ff;ff=0;return}if(B.raw){G.queueMatchTime(e,dt,1,G.E2C.SPD);return}if(B.hold){/* one step at a time the bodies move on by that step too, or the legs would stand still while the ball rolls */if(one){e.rem=one;M().speed=cl(one*1000/B.tps()/Math.max(1,dt),1e-6,3.9);one=0}else{e.rem=.999;M().speed=1e-6}return}if(e.rem>=.999&&e.rem<1)e.rem=0;G.queueMatchTime(e,dt,B.sp,G.E2C.SPD)}
 function pre(e){const m=ME,C=m.ctl;e.mt=20.1;m.min=20;/* no replay on tape here: it runs on the clock on the wall, and the bench has a better one */m.rec=[];m.lab.clk=B.n*1000/B.tps();for(const p of m.pl)if(p.gps){p.e.cd=9;p.e.tk=9}
  if(C){if(B.mode==='play'){const f=B.frames[B.pick?B.pick(B.n):B.n];if(f){const x=C.jx,y=C.jy;put(C,f);/* as in a real match: the stick comes from the picture, and the match itself spreads it over its steps */if(B.pick){C.jx=x;C.jy=y}}}else if(B.frames.length<MAXT){const f=inputOf(C);put(C,f);B.frames[B.n]=f}}else if(B.mode==='live')B.frames[B.n]=null;
  if(m.lab.in0!=null)m.lab.in0=0;before(e)}
 function post(e){B.n++;after(e);if(B.each)B.each(e);
  const S=B.sc,dead=e.dead&&!S.full&&e.dead.k!=='ko'&&!e.dead.gkh;if(dead&&!B.deadAt)B.deadAt=B.n;if(!dead)B.deadAt=0;
  if(B.mode==='play'){if(B.n>=B.end&&!B.raw){B.pause(1);e.rem=0;emit('end')}return}
  if(!B.restart)return;if(S.dur&&B.n>=S.dur*60||B.deadAt&&B.n-B.deadAt>96){B.last=B.frames;B.lastLog=B.log;emit('over');B.frames=[];start();e.rem=0;emit('reset')}}
 /* ---------- what happened, and why ---------- */
 const EARLY={1:'Första touchen',3:'I förtid: bollen skulle ha hamnat fel för den väg han vill',4:'Han stannar bollen'};
 const nm=p=>p?(p.side?'Borta ':'Hemma ')+p.slot+' '+G.P[p.id].last:'ingen',dist=(p,b)=>Math.hypot(p.e.x-b.x,p.e.y-b.y),f1=(v,d=1)=>v.toFixed(d).replace('.',',');
 B.nm=nm;const say=(k,t,p,why)=>{const r={n:B.n,k,t,why,s:p?p.side:-1};B.log.push(r);if(B.log.length>600)B.log.shift();emit('log',r)};
 function snap(e){const o=e.own;prev={own:o,kick:e.kick,pass:e.pass,shot:e.shot,dead:e.dead,tid:e.tid,tk:(e.tks||[]).map(t=>[t,t.hit,t.man]),tap:o?o.e.tapAt:null,pose:o?o.pose:null,d:o?dist(o,e.ball):0,rv:o?Math.hypot(e.ball.vx-o.e.vx,e.ball.vy-o.e.vy):0,z:e.ball.z,loose:o&&o.e.oc?o.e.oc.looseAt:null,A:o&&o.e.oc?o.e.oc.A:0,tau:o&&o.e.oc&&o.e.oc.tc!=null?o.e.oc.tc-e.t:null,ft:o?o.e.ft:null,du:e.du,sk:o&&o.e.skill,out:e.shot&&e.shot.done}}
 const before=e=>snap(e);
 function whyLost(e,o){const T=G.GP.dribble,b=e.ball,d=dist(o,b),rv=Math.hypot(b.vx-o.e.vx,b.vy-o.e.vy);for(const t of e.tks||[]){const q=prev.tk.find(x=>x[0]===t),h=q?q[1]:0,mn=q?q[2]:0;if(t.hit&&!h)return`${nm(t.q)} träffade bollen med foten i en ${t.k==='slide'?'glidtackling':'tackling'}`;if(t.man&&!mn)return`${nm(t.q)} träffade benet, och ${o.pose==='fall'?'han föll':'han tappade balansen'}`}
  for(const[t,h,mn]of prev.tk){if(t.hit&&!h)return`${nm(t.q)} träffade bollen med foten`;if(t.man&&!mn)return`${nm(t.q)} träffade benet`}
  if(prev.du&&prev.du.k==='run'&&o.pose==='stagger')return`${nm(prev.du.q)} vann axel mot axel (styrka och balans)`;
  if(e.own&&e.own!==o)return`${nm(e.own)} hann först till bollen, ${f1(prev.d,2)} m från foten`;
  if(e.dead)return'spelet bröts';
  if(b.z>1.2)return'bollen studsade upp för högt';
  const how=prev.ft?`förstatouchen gick ${f1(prev.ft.x,2)} m iväg`:prev.A>T.heavyMin-.001?`touchen blev för lång (${f1(prev.A,2)} m, belastning över gränsen)`:rv>6?`bollen och spelaren gick åt olika håll (${f1(rv)} m/s skillnad)`:prev.tau!=null?`närmaste fot var ${f1(Math.max(0,prev.tau),2)} s från bollen`:'han hann inte med sin egen touch';
  return`bollen var ${f1(d,2)} m bort (${d>T.letGo?'gränsen är '+f1(T.letGo,2):'mer än '+f1(T.reach,2)+' m i '+f1(T.letGoTime,2)+' s'}): ${how}`}
 const dead={throw:'Inkast',gk:'Inspark',corner:'Hörna',fk:'Frispark',pen:'Straff',goal:'Mål',ko:'Avspark'};
 function after(e){const b=e.ball,o=e.own,m=ME;
  if(e.shot&&e.shot!==prev.shot&&!e.shot.defl){const s=e.shot,p=G.pl(s.s,s.sh),v=Math.hypot(b.vx,b.vy);say('shot',`${nm(p)} skjuter`,p,`${f1(v)} m/s från ${f1(Math.hypot(b.x-34,b.y-G.e2gy(s.s)),0)} m, chans ${Math.round(s.xg*100)} %${s.plan&&s.plan.on&&s.plan.m!=null?`. Målvakten ${s.plan.m>=0?'når den med '+f1(s.plan.m,2)+' m till godo':'saknar '+f1(-s.plan.m,2)+' m'}`:s.plan&&s.plan.on?'':'. Utanför mål'}`)}
  if(e.pass&&e.pass!==prev.pass&&e.pass.t===e.t){const q=e.pass;say('pass',`${nm(q.by)} passar ${q.to?nm(q.to):'ut i ytan'}`,q.by,`${{g:'längs marken',l:'högt',t:'i djupled'}[q.mode]||'passning'}, ${f1(Math.hypot(b.vx,b.vy))} m/s`)}
  if(e.shot&&e.shot.done&&(e.shot!==prev.shot||!prev.out)){const r=e.shot.res;say(r==='goal'?'goal':'shot',r==='goal'?'Mål':r==='save'?'Räddning':'Skottet gick inte in',G.pl(r==='save'?1-e.shot.s:e.shot.s,r==='save'?0:e.shot.sh),r==='save'?'målvakten nådde bollen':'')}
  for(const t of e.tks||[]){const q=prev.tk.find(x=>x[0]===t);if(!q)say('tackle',`${nm(t.q)} går in i ${t.k==='slide'?'glidtackling':'tackling'}`,t.q,`foten framme om ${f1(t.T,2)} s, når ${f1(t.R,2)} m`);if(t.hit&&!(q&&q[1]))say('tackle',`${nm(t.q)}: foten träffar bollen`,t.q);if(t.man&&!(q&&q[2]))say('tackle',`${nm(t.q)}: foten träffar benet`,t.q)}
  for(const[t,h]of prev.tk)if(!(e.tks||[]).includes(t)&&!t.hit&&t.man!==1)say('tackle',`${nm(t.q)} missar`,t.q,`ur balans i ${f1(Math.max(0,t.q.e.beat),2)} s`);
  const p=prev.own;if(p&&p!==o&&!(prev.kick&&prev.kick.by===p&&(e.pass!==prev.pass||e.shot!==prev.shot))&&!(e.dead&&e.dead.k==='gkh')){const why=whyLost(e,p);B.stat.lost++;B.stat.why=why;say('lost',`${nm(p)} tappar bollen`,p,why)}
  if(o&&o!==p){const f=o.e.ft,own=prev.pass&&prev.pass.live&&prev.pass.s===o.side;say('gain',`${nm(o)} får bollen`,o,(o.slot===0&&prev.shot&&!prev.out?'höll fast skottet':prev.pass&&prev.pass.live?own?'mottagen passning':'bröt en passning':p?'':'lös boll')+(f&&f.x>.04?`, förstatouchen går ${f1(f.x,2)} m ifrån honom`:o.slot&&prev.rv!=null?', satt vid foten':''))}
  if(o&&o.e.skill&&o.e.skill!==prev.sk)say('skill',`${nm(o)} fintar`,o,o.e.skill.D?`mot ${nm(o.e.skill.D)}, chans ${Math.round((o.e.skill.ps||0)*100)} %`:'ingen att finta bort');
  if(e.dead&&e.dead!==prev.dead){const k=e.dead.nk||e.dead.k;if(dead[k]&&k!=='goal')say('dead',dead[k],null)}
  if(o&&o.e.tapAt!=null&&o.e.tapAt!==prev.tap&&o.e.tapAt===e.t&&o.e.oc){const c=o.e.oc,d=dist(o,b),k=FOOT(c.s)+' '+SIDE[c.sf];B.stat.touch++;B.stat.foot=d;B.stat.last=k;B.stat.by[k]=(B.stat.by[k]||0)+1;B.tapPt=[b.x,b.y,B.n];B.hits.push({n:B.n,x:b.x,y:b.y,s:c.s,sf:c.sf,v:c.jolt,early:c.hurry?c.why:0});if(B.hits.length>200)B.hits.shift();
   if(B.on.taps)say('touch',`${nm(o)}: ${k}`,o,`bollen ändrar fart ${f1(c.jolt)} m/s, ${f1(d,2)} m från kroppen${c.hurry?'. '+(EARLY[c.why]||''):''}`)}
  B.trail.push(b.x,b.y,b.z);if(B.trail.length>3*600)B.trail.splice(0,3)}
 /* everything that moves, as one number: two runs with the same number were the same run */
 B.print=()=>{let h=2166136261;const e=E(),F=new Float64Array(1),U=new Uint32Array(F.buffer),add=v=>{F[0]=v||0;h=Math.imul(h^U[0],16777619);h=Math.imul(h^U[1],16777619)};for(const k of['x','y','z','vx','vy','vz'])add(e.ball[k]);for(const p of ME.pl)if(!p.gone){add(p.e.x);add(p.e.y);add(p.e.vx);add(p.e.vy);add(p.ph);add(p.pt)}return h>>>0};
 /* the same run at another picture rate. 'exact': every step gets what was pressed at that step. 'live': the way a real match works, where the thumbs are read once per picture.
    real: the game's own clock takes the time, exactly as in a match. draw: with every picture drawn */
 B.rate=async(fps,{kind='exact',draw=false,every=40}={},wait=async()=>{})=>{const f=B.frames,N=f.length,m=ME,T=[],H=[];if(!N)return null;const keep={mode:B.mode,end:B.end,hold:B.hold,restart:B.restart},snd=G.S.snd;let seen=-1,now=performance.now();
  B.mode='play';B.end=N;B.restart=0;start();B.hold=0;B.raw=1;E().rem=0;m.lab.sp=1;m.speed=1;G.S.snd=0;
  if(kind==='live')B.pick=n=>n<=seen?seen:n;let last=-1,q=null;
  if(kind==='live'){/* one reading per picture: what was pressed in between is not lost, it comes with the next reading */B.pick=()=>'live';f.live=null}
  B.each=e=>{const c=ME.ctl&&ME.ctl.me||e.own;T.push(e.ball.x,e.ball.y,e.ball.z,c?c.e.x:0,c?c.e.y:0,e.own?ME.pl.indexOf(e.own):-1);H.push(B.print());if(kind==='live')f.live=f.live&&f.live.map((v,i)=>i===2?null:v)};
  try{while(B.n<N){if(kind==='live'){const a=last+1,b=Math.min(N-1,B.n);let s=f[b]&&f[b].slice();if(s){for(let i=a;i<=b;i++)if(f[i]&&f[i][2]!=null)s[2]=f[i][2];}f.live=s;if(s&&ME.ctl){ME.ctl.jx=s[0];ME.ctl.jy=s[1]}last=b}
    const n0=B.n;G.e2Tick(1000/fps,now);now+=1000/fps;if(draw&&m.g3){G.e2Show(m.e2,1);G.g3Frame(performance.now());G.e2Show(m.e2,0)}if(B.stop)break;if((q=(q||0)+1)%every===0)await wait(B.n/N)}}
  finally{B.each=null;B.pick=null;delete f.live;B.raw=0;G.S.snd=snd;B.mode='play';B.end=N;B.restart=keep.restart;B.hold=1;B.stop=0;B.pause(1)}
  return{fps,kind,n:T.length/6,T,H,touch:B.stat.touch,lost:B.stat.lost,why:B.stat.why,log:B.log.slice()}};
 /* the last run once more, with every step drawn: what the boots did with the ball. The one on the ball, whoever it is */
 B.contact=async(wait=async()=>{})=>{const f=B.frames,N=f.length;if(!N)return null;const keep=B.restart,snd=G.S.snd,m=meter();let now=performance.now()+1e4;const h=1000/B.tps();B.mode='play';B.end=N;B.restart=0;start();B.hold=0;G.S.snd=0;for(const p of ME.pl)p.g3=null;let was=null;
  B.each=e=>{const o=e.own,b=e.ball;now+=h;if(!o||!o.slot||o.pose||e.kick||e.dead){if(was&&!o&&B.stat.lost>was.l)m.R.lost++;was=o?{o,l:B.stat.lost}:null;m.skip();return}if(was&&was.o!==o)m.skip();was={o,l:B.stat.lost};G.e2Sync(e);const J=G.g3Pose(o,now,h),O=G.g3Rig(o,J);m.add({k:B.n,x:o.e.x,y:o.e.y,vx:o.e.vx,vy:o.e.vy,bx:b.x,by:b.y,bz:b.z,bvx:b.vx,bvy:b.vy,yaw:J.yaw,tap:o.tap||0,boots:boots(O)})};
  try{while(B.n<N&&!B.stop){B.quick(Math.min(60,N-B.n));await wait(B.n/N)}}finally{B.each=null;B.stop=0;G.S.snd=snd;B.restart=keep;for(const p of ME.pl)p.g3=null;B.pause(1)}
  return{...m.end(),by:{...B.stat.by},all:B.stat.touch,lost:B.stat.lost,why:B.stat.why}};
 B.differ=(a,b)=>{const n=Math.min(a.n,b.n);let first=-1,max=0,me=0;for(let i=0;i<n;i++){const j=i*6,d=Math.hypot(a.T[j]-b.T[j],a.T[j+1]-b.T[j+1]);if(d>max)max=d;me=Math.max(me,Math.hypot(a.T[j+3]-b.T[j+3],a.T[j+4]-b.T[j+4]));if(first<0&&a.H[i]!==b.H[i])first=i}const j=(n-1)*6;return{first,max,me,end:n?Math.hypot(a.T[j]-b.T[j],a.T[j+1]-b.T[j+1]):0}};
 B.listen=f=>{emit=f};
 return B}

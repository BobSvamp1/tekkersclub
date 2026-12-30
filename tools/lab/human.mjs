// What does it look like for the one who plays? A stand-in with a stick plays side 0 (all of it, or one man as in the career) against the computer.
//   N=10 HARD=.65 LOCK=9 node tools/lab/human.mjs [path/to/index.html]     LOCK: slot of the one man he is; without it he steers whoever has the ball
// Measured while his side has the ball, by distance to their goal: how many of them are near it, how much room there is, and what comes out of it.
import {client} from './lab.mjs';
const run=client(),N=+process.env.N||8,HARD=+(process.env.HARD??.45),LOCK=process.env.LOCK==null?-1:+process.env.LOCK,LV=+(process.env.LV||76),S0=+(process.env.S0||1);
const r=JSON.parse(run(`(()=>{const Z=[0,1,2,3,4].map(()=>({n:0,d1:0,d2:0,d3:0,m1:0,in5:0,in10:0,m8:0,opts:0,free:0,pos:[]})),T={g:[0,0],sh:[0,0],xg:[0,0],poss:0,third:0,box:0,tk:0,ps:0,pt:0,time:0,bl:0,pairs:0};
 const bot=(E,C,q)=>{const D=E.dead;if(D){if(D.s===0&&!D.ctlDone&&D.t>=D.wait){C.w=(C.w||0)+1;if(C.w>30){C.press=D.k==='pen'||D.direct?'b':'a';C.pw=.7;C.jx=q()-.5;C.jy=-.6;C.w=0}}return}
  const me=C.me;if(!me){C.jx=0;C.jy=-1;return}const e=me.e,b=E.ball,O=e2Team(1).filter(p=>p.slot);
  if(E.own===me){let gx=34+(e.x-34)*.45,gy=0,dx=gx-e.x,dy=gy-e.y,d=Math.hypot(dx,dy)||1;dx/=d;dy/=d;
   /* he runs where there is room, a person sees that much */let bs=-9,bx=dx,by=dy;for(let k=-4;k<=4;k++){const a=k*.35,x=dx*Math.cos(a)-dy*Math.sin(a),y=dx*Math.sin(a)+dy*Math.cos(a);let m=9;for(const r of O){const X=r.e.x-e.x,Y=r.e.y-e.y,al=X*x+Y*y;if(al>0&&al<9)m=Math.min(m,Math.abs(X*y-Y*x)+al*.18)}if(e.x+x*6<2||e.x+x*6>66)m-=4;const s=Math.min(m,3.2)-Math.abs(a)*.7;if(s>bs){bs=s;bx=x;by=y}}
   C.jx=bx;C.jy=by;if(C.cd>0){C.cd--;return}
   if(d<21&&Math.abs(e.x-34)<13&&e.y<20&&e2Xg(0,e.x,e.y)>.06){C.press='b';C.pw=.6+q()*.3;C.jx=(q()<.5?-.55:.55);C.jy=-1;C.cd=60;return}
   const near=Math.min(...O.map(p=>Math.hypot(p.e.x-e.x,p.e.y-e.y)));if(E.t-(e.got||0)>.45+q()*.5&&(near<3.4||q()<.012)){const c=e2Decide(E,me,'pass');if(c&&c.to){const X=c.to.e.x-e.x,Y=c.to.e.y-e.y,l=Math.hypot(X,Y)||1;C.jx=X/l;C.jy=Y/l;C.press='a';C.cd=24}else if(near<2.2&&q()<.3){C.press='c';C.cd=40}}
  }else{const o=E.own;if(o&&o.side===0||E.pass&&E.pass.live&&E.pass.s===0){/* without it (the career): he goes where there is room ahead of the ball, and asks for it */const tx=Math.max(6,Math.min(62,34+(me.x*0+(FORM[me.f][me.slot].x-50)*.5))),ty=Math.max(e2gy(0)+e2OffLine(E,0)+1.5,b.y-11);const X=tx-e.x,Y=ty-e.y,l=Math.hypot(X,Y);C.jx=l>1.5?X/l:0;C.jy=l>1.5?Y/l:0;return}
   const tx=o?o.e.x:b.x,ty=o?o.e.y:b.y,X=tx-e.x,Y=ty-e.y,d=Math.hypot(X,Y)||1;C.jx=X/d;C.jy=Y/d;if(o&&d<2.1&&!(C.cd>0)){C.press='a';C.cd=40}if(C.cd>0)C.cd--}};
 for(let z=0;z<${N};z++){const q=mulberry(${S0}*77+z*31);window.setup(${S0}*900+z*17,${LV},${LV});M.ctl=window.pad();M.hard=${HARD};if(${LOCK}>=0){const p=pl(0,${LOCK});M.ctl.lock=p.id;M.ctl.me=p}const E=M.e2;let now=1000,ls=null,sh=null,far=0,box=0,own=null,lp=null;const end=()=>{if(ls===0){T.poss++;if(far)T.third++;if(box)T.box++}far=box=0};
  for(let i=0;i<60*600&&!M.over&&M.min<90;i++){if(E.dead&&E.dead.k==='ht')e2Resume();bot(E,M.ctl,q);e2Tick(1000/60,now);now+=1000/60;T.time++;if(M.km){try{e2KmPick(-1)}catch(e){M.km=null}M.paused=0}
   if(E.shot&&E.shot!==sh){sh=E.shot;const s=E.shot.s??E.shot.by?.side??0;T.sh[s]++;T.xg[s]+=E.shot.xg||0}
   if(E.pass&&E.pass!==lp){if(E.pass.s===0)T.ps++;lp=E.pass}
   const o=E.own;if(o){if(ls!==o.side){if(ls===0&&own&&!E.dead&&Math.hypot(own.e.x-o.e.x,own.e.y-o.e.y)<3)T.tk++;end();ls=o.side}own=o}
   if(E.dead){continue}if(!o||o.side!==0||i%6)continue;if(o.e.y<35)far=1;if(o.e.y<16.5&&Math.abs(o.e.x-34)<20)box=1;
   const A=e2Team(0).filter(p=>p.slot&&p!==o),B=e2Team(1).filter(p=>p.slot),dg=Math.hypot(o.e.x-34,o.e.y),k=dg<16?0:dg<22?1:dg<30?2:dg<40?3:4,Q=Z[k],d=B.map(p=>Math.hypot(p.e.x-o.e.x,p.e.y-o.e.y)).sort((a,b)=>a-b);Q.n++;Q.d1+=d[0];Q.d2+=d[1];Q.d3+=d[2];Q.m1+=Math.min(...A.map(p=>Math.hypot(p.e.x-o.e.x,p.e.y-o.e.y)));Q.in5+=d.filter(v=>v<5).length;Q.in10+=d.filter(v=>v<10).length;Q.m8+=A.filter(p=>Math.hypot(p.e.x-o.e.x,p.e.y-o.e.y)<8).length;
   Q.opts+=A.filter(p=>{const l=Math.hypot(p.e.x-o.e.x,p.e.y-o.e.y);return l>5&&l<28&&e2Clear(B,o.e.x,o.e.y,p.e.x,p.e.y)>.3}).length;Q.free+=A.filter(p=>p.e.y<50&&Math.min(...B.map(r=>Math.hypot(r.e.x-p.e.x,r.e.y-p.e.y)))>4).length}
  end();T.g[0]+=M.g[0];T.g[1]+=M.g[1]}
 return JSON.stringify({Z,T})})()`));
const f=(v,d=2)=>(+v).toFixed(d),q=r.T;console.log(`hard ${HARD} lock ${LOCK} N ${N}`);
['0-16 m','16-22','22-30','30-40','40+'].forEach((n,i)=>{const z=r.Z[i],m=z.n||1;console.log(n.padEnd(8),String(z.n).padStart(5),' them 1st',f(z.d1/m,1),'2nd',f(z.d2/m,1),'3rd',f(z.d3/m,1),' <5 m',f(z.in5/m),' <10 m',f(z.in10/m),' mate 1st',f(z.m1/m,1),' <8 m',f(z.m8/m),' open passes',f(z.opts/m),' free mates',f(z.free/m))});
console.log('per match: goals',q.g.map(v=>f(v/N)).join('-'),' shots',q.sh.map(v=>f(v/N,1)).join('-'),' xg',q.xg.map(v=>f(v/N)).join('-'),' possessions',f(q.poss/N,1),' to last third',f(q.third/q.poss*100,0)+'%',' into box',f(q.box/q.poss*100,0)+'%',' robbed',f(q.tk/N,1),' passes',f(q.ps/N,0));

// What kind of football is it? Computer against computer, measured from the positions, not from the score.
//   node tools/lab/football.mjs [path/to/index.html]     N=8 matches
import {client} from './lab.mjs';
const run=client();const N=+process.env.N||8;
const r=JSON.parse(run(`(()=>{const T={fr:0,sprint:0,walk:0,air:0,loose:0,wide:[],len:[],lineD:[],gapB:[],press1:0,press3:0,opts:[],own:0,ch:0,back:0,side:0,fwd:0,longp:0,n:0,seqN:[],seqT:[],build:0,boxT:0,crowd:0,off:0,sh:0,xg:0,g:0,dist:[],counter:0,mark:0,markN:0,cover:0,coverN:0,still:0};
 const N=${N};for(let z=0;z<N;z++){window.setup(700+z*13,78,78);M.ctl=null;const E=M.e2;let now=1000,lp=null,lo=null,ls=null,cnt=0,t0=0,sh=null;const run0=new Map();
  for(let i=0;i<60*400&&!M.over&&M.min<90;i++){if(E.dead&&E.dead.k==='ht')e2Resume();e2Tick(13.66,now);now+=13.66;
   if(E.shot&&E.shot!==sh){sh=E.shot;T.sh++;T.xg+=sh.xg}
   if(E.pass&&E.pass!==lp){lp=E.pass;const d=[E.pass.to?E.pass.to.e.x-E.pass.by.e.x:0,E.pass.to?E.pass.to.e.y-E.pass.by.e.y:0],l=Math.hypot(...d);if(l>1){T.n++;const f=d[1]*e2dir(E.pass.s)/l;if(f>.35)T.fwd++;else if(f<-.35)T.back++;else T.side++;if(l>28)T.longp++;T.dist.push(l)}cnt++}
   const o=E.own;if(o&&!E.dead){if(ls!=null&&ls!==o.side){T.ch++;T.seqN.push(cnt);T.seqT.push(E.t-t0);cnt=0;t0=E.t}if(ls==null)t0=E.t;ls=o.side}
   if(E.dead){for(const p of M.pl)run0.delete(p);continue}if(i%6)continue;T.fr++;if(E.ball.z>.6)T.air++;if(!o){T.loose++;continue}T.own++;
   const A=o.side,D=1-A,dir=e2dir(A),X=e2Team(A).filter(p=>p.slot),Y=e2Team(D).filter(p=>p.slot);
   for(const p of [...X,...Y]){const v=Math.hypot(p.e.vx,p.e.vy);if(v>6.6)T.sprint++;if(v<2)T.walk++;if(v<.25)T.still++}
   const xs=X.map(p=>p.e.x),ys=Y.map(p=>p.e.y*dir).sort((a,b)=>a-b);T.wide.push(Math.max(...xs)-Math.min(...xs));T.len.push(ys[ys.length-1]-ys[0]);
   const back=Y.filter(p=>/B$/.test(p.e.role)).map(p=>p.e.y*dir);if(back.length>2){const m=back.reduce((a,b)=>a+b)/back.length;T.lineD.push(Math.sqrt(back.reduce((a,b)=>a+(b-m)**2,0)/back.length));}
   const dd=Y.map(p=>Math.hypot(p.e.x-o.e.x,p.e.y-o.e.y));const n6=dd.filter(d=>d<4).length;if(n6===1)T.press1++;if(n6>=3)T.press3++;
   /* how many can he play it to: free line, 5 to 25 m */let k=0;for(const p of X){if(p===o)continue;const dx=p.e.x-o.e.x,dy=p.e.y-o.e.y,L=Math.hypot(dx,dy);if(L<5||L>25)continue;let ok=1;for(const q of Y){const al=((q.e.x-o.e.x)*dx+(q.e.y-o.e.y)*dy)/L,sd=Math.abs((q.e.x-o.e.x)*dy-(q.e.y-o.e.y)*dx)/L;if(al>1&&al<L+1&&sd<1.1+al*.06)ok=0}k+=ok}T.opts.push(k);
   /* men in the attacking third who are free */for(const p of X){if(p===o)continue;const dg=Math.abs(p.e.y-e2gy(A));if(dg<30){T.markN++;if(Math.min(...Y.map(q=>Math.hypot(q.e.x-p.e.x,q.e.y-p.e.y)))<3.5)T.mark++}}
   /* is somebody behind the man who presses */const pr=Y[dd.indexOf(Math.min(...dd))];if(Math.min(...dd)<3){T.coverN++;const gy=e2gy(A);if(Y.some(q=>q!==pr&&Math.abs(q.e.y-gy)<Math.abs(o.e.y-gy)-1&&Math.hypot(q.e.x-o.e.x,q.e.y-o.e.y)<11))T.cover++}
  }T.g+=M.g[0]+M.g[1]}
 const md=a=>{a.sort((x,y)=>x-y);return a[a.length>>1]},mean=a=>a.reduce((x,y)=>x+y,0)/a.length,f=(v,d=1)=>+v.toFixed(d),pl=T.own*20;
 return JSON.stringify({'per match: goals, shots, chance':[f(T.g/N),f(T.sh/N),f(T.xg/N,2)],'passes':f(T.n/N),'forward / sideways / back %':[f(100*T.fwd/T.n,0),f(100*T.side/T.n,0),f(100*T.back/T.n,0)],'median pass m, long %':[f(md(T.dist)),f(100*T.longp/T.n)],'changes of side per minute':f(T.ch/(T.fr*6/3600)),'spell: median s, mean passes, share with 5+ %':[f(md(T.seqT)),f(mean(T.seqN)),f(100*T.seqN.filter(x=>x>=5).length/T.seqN.length)],'nobody has it %':f(100*T.loose/T.fr),'ball in the air %':f(100*T.air/T.fr),'sprinting / walking / still %':[f(100*T.sprint/pl),f(100*T.walk/pl),f(100*T.still/pl)],'attack width m':f(mean(T.wide)),'defence length m':f(mean(T.len)),'back line unevenness m':f(mean(T.lineD)),'men he can pass to':f(mean(T.opts)),'one presser / three or more %':[f(100*T.press1/T.own),f(100*T.press3/T.own)],'cover behind the presser %':f(100*T.cover/T.coverN),'attackers marked near goal %':f(100*T.mark/T.markN)})})()`));
for(const k in r)console.log(k.padEnd(48)+[].concat(r[k]).join('  '));

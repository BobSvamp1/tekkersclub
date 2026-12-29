/* ---------- restarts ---------- */
/* buttons pressed before the whistle belong to the play that has just stopped, never to the set piece */
const e2CtlClr=C=>{if(C){C.press=null;C.want=null;C.buf=null;C.late=null;C.charge=null;C.skD=null;C.pw=null}};
function e2Restart(k,s,x,y,taker){const E=M.e2;if(E.so&&k!=='pen')return;E.rsK=k;E.bp=null;E.cor=null;if(E.dead&&E.dead.k==='goal')e2CelEnd();else for(const p of M.pl)p.yw=null;for(const p of M.pl)if(p.e)p.e.slow=0;if(k!=='gkh'){e2CtlClr(M.ctl);e2CtlClr(M.ctl2)}
 E.control=s;E.regain=null;E.possT=E.t;if(k!=='gkh')E.pend=null;E.py=E.px=E.pz=null;if(E.shot&&!E.shot.done&&k!=='gkh')e2ShotEnd(E,'miss');E.pass=null;E.kick=null;if(k!=='gkh')E.own=null;if(k!=='gkh'&&k!=='throw')E.lastPass=null;/* no assist for the pass before the whistle */E.lts=s;
 const T=e2Team(s).filter(p=>!e2Locked(p)||k==='gkh');let tk=taker;
 if(!tk){const near=T.filter(p=>p.slot>0).sort((p,q)=>e2h(p.e.x-x,p.e.y-y)-e2h(q.e.x-x,q.e.y-y)).slice(0,4);if(k==='gk')tk=e2GK(s)||near[0];else if(k==='corner'||k==='fk'){tk=near.sort((p,q)=>(P[q.id].st[2]+(k==='fk'?P[q.id].st[1]:0))-(P[p.id].st[2]+(k==='fk'?P[p.id].st[1]:0)))[0]}
  else if(k==='pen')tk=T.filter(p=>p.slot>0).sort((p,q)=>P[q.id].st[1]-P[p.id].st[1])[0];else if(k==='ko'){const i=M.sq[s].xi.findIndex((id,j)=>slotPos(M.sq[s],j)==='ST');tk=M.pl.find(p=>p.side===s&&p.slot===(i<0?10:i)&&!p.gone)||T.find(p=>p.slot>0)}
  else tk=T.filter(p=>p.slot>0).sort((p,q)=>e2h(p.e.x-x,p.e.y-y)-e2h(q.e.x-x,q.e.y-y))[0]}
 const gkh=k==='gkh';E.dead={k,s,x,y,t:0,taker:tk,gkh,hold:gkh?null:[x,y,0],wait:{ko:1.4,throw:.7,corner:1.2,gk:1.1,fk:1.3,pen:2,gkh:1}[k]||1};
 if(!gkh&&!E.so&&k!=='ko'){/* it is thrown back in from the boards, or rolled to the spot from where it lies */const D=E.dead,b=E.ball,d=e2h(b.x-x,b.y-y),off=b.x<-5||b.x>73||b.y<-5||b.y>110||d>16;D.b0=k==='throw'&&(off||d>7)?[x<34?-3.6:71.6,e2cl(y+1.4,1,104),.9]:k==='gk'&&(off||d>9)?[x+(x<34?-3:3),s?-3.4:108.4,.6]:off?[b.x<34?-3.6:71.6,y,.6]:[b.x,b.y,b.z];D.bt=e2cl(.30+.05*e2h(D.b0[0]-x,D.b0[1]-y),.3,.95)}
 if(k==='pen'&&!E.so&&M.keep)mkSave();
 if(k==='ko')E.dead.snap=1;/* every kick-off, also the one after a replay: straight to everyone in place */
 if(k==='corner'||k==='fk'||k==='pen')E.spk={k:k==='fk'?'fk':k==='pen'?'pen':'corner',s,t:E.t+3};
 if(gkh){M.carrier=tk;/* he finishes the movement he caught it with */if(!/^(low|scoop|catch|catchHigh)$/.test(tk.pose||''))setPose(tk,'hold',1400)}
 if(k==='fk'){const dd=e2h(x-34,y-e2gy(s));/* close and central: a shot; further out only a good free-kick taker goes for goal, the rest put it into the box */if(dd<30&&Math.abs(x-34)<22&&(dd<23||(tk&&e2At(tk).sho>=74)))E.dead.direct=1}}
/* the man who comes short when you take the corner yourself */
const e2CorShort=(s,tk)=>e2Team(s).filter(p=>p!==tk&&p.slot>0&&!e2Locked(p)&&p.e.role==='MID').sort((p,q)=>P[p.id].st[5]-P[q.id].st[5])[0]||null;
/* where everybody stands at a corner, one job each. d: metres out from the goal line; r: where he runs when it is struck; m: the man he marks */
function e2CorPlan(D,tk){const s=D.s,ix=D.x<34?1:-1,L=[],st=(p,i)=>P[p.id].st[i],put=(p,x,d,o)=>{if(p)L.push({p,x:34+ix*x,d,...o})},cut=(A,p)=>{const i=A.indexOf(p);return i<0?null:A.splice(i,1)[0]};
 const A=e2Team(s).filter(p=>p.slot>0&&p!==tk),low=A.slice().sort((p,q)=>(q.e.role==='DEF')-(p.e.role==='DEF')||st(p,5)-st(q,5));
 if(D.short){cut(A,D.short);cut(low,D.short);L.push({p:D.short,x:D.x+ix*7,d:4.5})}
 for(const x of[-9,8])if(A.length>3)put(cut(A,low.shift()),x,46);
 if(A.length>3){const e=A.slice().sort((p,q)=>(p.e.role==='DEF')-(q.e.role==='DEF')||st(q,1)-st(p,1))[0];put(cut(A,e),-3,21)}
 const from=[[1,12.5],[-4.5,11],[6.5,12],[-1.5,15.5],[4,16],[-8,13.5],[9.5,14.5]],to=[[.5,6.5],[-4.5,4.5],[6,5.5],[-2,9.5],[3.5,9],[-7.5,8],[8.5,8.5]];
 const run=A.sort((p,q)=>st(q,5)-st(p,5)).slice(0,7);run.forEach((p,i)=>put(p,from[i][0],from[i][1],{r:{x:34+ix*to[i][0],d:to[i][1]}}));
 const B=e2Team(1-s).filter(p=>p.slot>0);
 if(B.length>6)put(cut(B,B.slice().sort((p,q)=>(q.e.role==='ATT')-(p.e.role==='ATT')||st(q,0)-st(p,0))[0]),3,41);
 if(B.length>5)put(cut(B,B.slice().sort((p,q)=>(q.e.role==='DEF')-(p.e.role==='DEF')||st(p,5)-st(q,5))[0]),-3.3,.8);
 B.sort((p,q)=>st(q,5)-st(p,5));for(const[x,d]of[[-4.5,4.6],[.8,4.8]])if(B.length>run.length-1)put(B.shift(),x,d);
 run.forEach(m=>{if(B.length)put(B.shift(),0,0,{m})});for(const[x,d]of[[-2,17.5],[-15,9],[7,18]])if(B.length)put(B.shift(),x,d);return L}
/* one man's place now: a little restless before the kick, and a marker stays between his man and the goal */
function e2CorAt(o,s,t){const gy=e2gy(s),dir=e2dir(s);if(o.m){const e=o.m.e,X=e.tx==null?e.x:e.tx,Y=e.ty==null?e.y:e.ty,dx=34-X,dy=gy-Y,l=e2h(dx,dy)||1;return[X+dx/l*1.05,Y+dy/l*1.05]}
 const w=o.r&&t!=null?1:0;return[o.x+w*Math.sin(t*1.9+o.p.slot*2.1)*.7,gy-dir*(o.d+w*Math.cos(t*1.4+o.p.slot)*.6)]}
/* the celebration: he runs for the corner with his arms out, goes down on his knees (or leaps), and the others pile in around him.
   D.dx, D.dy: the way he runs. The camera stays behind him, so what you see is his name, the stand and the pile, not faces */
/* he wheels away and runs, the others after him, seen from the ordinary match camera.
   1: to the corner flag and down on his knees. 2: arms out like an aeroplane, swerving up the touchline. 3: past the corner flag with his fist in the air and along the stand.
   All three end by the crowd, never out in the middle.
   Then they all catch up with him */
const CELT=8.8;
function e2Cel(E,D){const sc=D.scorer;if(!sc||sc.gone)return;const e=sc.e,cl=(v,a,b)=>e2cl(v,a,b);
 if(!D.cel&&custOf(sc.id)&&custOf(sc.id).cel)D.cel=custOf(sc.id).cel;
 if(!D.cel){let c=1+Math.floor(Math.random()*6);if(c===M.celL)c=1+c%6;M.celL=D.cel=c}
 if(!D.mates&&D.t>.12){const v=e2h(e.vx,e.vy),gy=D.cy<52.5?0:105,up=gy?-1:1;D.sx=Math.abs(e.x-34)>3?Math.sign(e.x-34):Math.random()<.5?-1:1;D.up2=up;D.h=v>1.5?Math.atan2(e.vx,e.vy):Math.atan2(D.sx,0);D.gy=gy;
  D.mates=e2Team(1-D.s).filter(p=>p!==sc&&p.slot&&!p.gone).sort((p,q)=>e2h(p.e.x-e.x,p.e.y-e.y)-e2h(q.e.x-e.x,q.e.y-e.y)).slice(0,D.all?9:6);
  /* those far out of the picture get a head start */for(const p of D.mates){const d=e2h(p.e.x-e.x,p.e.y-e.y);if(d>25){p.e.x=e.x+(p.e.x-e.x)*25/d;p.e.y=e.y+(p.e.y-e.y)*25/d}}}
 const T=D.t,cor=D.cel===1||D.cel===4||D.cel===5,stop=cor?D.cel===1?4:4.6:4.8;
 if(D.mates){
  if(!D.down&&D.mute){/* against the club that made him: he slows down, walks and lets the others come */D.dx=Math.sin(D.h);D.dy=Math.cos(D.h);e.tx=cl(e.x+D.dx*1.6,1.2,66.8);e.ty=cl(e.y+D.dy*1.6,1.2,103.8);e.run=0;e.jog=0;if(T>2.6){D.down=D.act=T;D.hx=e.x;D.hy=e.y}}
  else if(!D.down){/* where he wants to go, and he turns there like a man at speed: in a curve */
   let X,Y;if(cor){X=34+D.sx*30;Y=D.gy+D.up2*4.5;if(T<1&&Math.abs(e.x-X)<9)Y=D.gy+D.up2*16}
   else if(D.cel===2){X=34+D.sx*30.5;Y=Math.abs(e.x-34)<20?D.gy+D.up2*12:e.y+D.up2*(Math.abs(e.y-D.gy)<30?14:0);if(Math.abs(e.y-D.gy)>=30&&T>2.2)D.far=1}
   else{const W=[[27,3.5],[31,9],[31,21],[31,32]],q=D.wp||0,w=W[q];X=34+D.sx*w[0];Y=D.gy+D.up2*w[1];if(q<3&&e2h(X-e.x,Y-e.y)<7)D.wp=q+1}
   let w=Math.atan2(X-e.x,Y-e.y)-D.h;w=Math.atan2(Math.sin(w),Math.cos(w));const dt=T-(D.lt||T);D.lt=T;D.h+=cl(w,-3.6*dt,3.6*dt);
   const sw=D.cel===2&&T>1.5?.34*Math.sin((T-1.5)*2.6):0,h=D.h+sw;D.dx=Math.sin(h);D.dy=Math.cos(h);
   e.tx=cl(e.x+D.dx*(T>stop-.9?2.6:4.9),1.2,66.8);e.ty=cl(e.y+D.dy*(T>stop-.9?2.6:4.9),1.2,103.8);e.run=1;e.jog=0;
   if(T>.35&&!D.arms){D.arms=1;setPose(sc,'cheer',9000,cor?3:D.cel===2?1:2)}
   if(T>stop||D.far||cor&&T>1.4&&e2h(34+D.sx*32-e.x,D.gy-e.y)<(D.cel===1?9.5:D.cel===5?6:7.5)){D.down=T;if(D.cel===1){const v=cl(e2h(e.vx,e.vy),5.6,7);e.vx=D.dx*v;e.vy=D.dy*v;setPose(sc,'kneeslide',1900,1);dust(e.x/68,e.y/105,10,'rgba(120,160,90,.4)')}else{D.hx=cl(e.x+e.vx*.45,1.5,66.5);D.hy=cl(e.y+e.vy*.45,1.5,103.5)}}}
  else{if(D.cel===1)sc.yw=Math.atan2(D.dx,D.dy);else if(!D.up){e.tx=D.hx;e.ty=D.hy;e.run=0;e.jog=1;
    /* he pulls up in front of the stand and lets them have it: arms wide, a leap with a turn, or down on his knees. The others wait with the pile until he is done */
    if(!D.act&&(e2h(e.vx,e.vy)<(D.cel===3?2.8:2.2)||T>D.down+.6)){D.act=T;const f=Math.abs(e.x-34)>22?Math.atan2(D.sx,D.up2*-.25):Math.atan2(D.sx*.3,-D.up2),q=D.h-f,m=Math.atan2(Math.sin(q),Math.cos(q))>0?1:-1;/* in the recording he turns 115 degrees to the right */D.fc=D.cel===3?f+m*2:f;setPose(sc,'cheer',9000,D.cel===2?4:D.cel===4?7:D.cel===5?8:D.cel===6?9:m>0?5:6)}
    sc.yw=D.fc??D.h}
   if(T>(D.cel===1?D.down+1.75:D.act?D.act+(D.cel===2?1.7:D.cel===4||D.cel===5?1.8:2):99)&&!D.up){D.up=T;e.tx=e.x;e.ty=e.y;setPose(sc,'huddle',9000,2)}if(D.up){e.run=0;e.jog=1}}}
 e.hug=1;if(T>.8&&!D.up)sc.tag={t:P[sc.id].last,c:'#ffd24a',life:200,mv:1};
 for(const p of M.pl){if(p.gone||p===sc)continue;const i=D.mates&&D.dx!=null?D.mates.indexOf(p):-1;
  if(i<0){const[bx,by]=e2Base(p);p.e.tx=bx;p.e.ty=(by-52.5)*.7+52.5;p.e.run=0;p.e.jog=1;if(p.side===sc.side&&T>.5+(p.k%5)*.25){/* those too far away, and the keeper at the other end: arms in the air where they are */p.e.tx=p.e.x;p.e.ty=p.e.y;if(!p.arm2&&e2h(p.e.vx,p.e.vy)<1.2&&!p.pose){p.arm2=D;setPose(p,'cheer',2600+(p.k%3)*300,4)}else if(p.arm2&&p.arm2!==D)p.arm2=null}continue}
  let X,Y;if(!D.down){/* after him, spread out, shouting */const g=e2h(p.e.x-e.x,p.e.y-e.y),b=2+i*.9-Math.max(0,g-7)*.55,w=(i%2?1:-1)*(1.1+i*.35);X=e.x-D.dx*b-D.dy*w;Y=e.y-D.dy*b+D.dx*w;if(!p.pose&&!D.mute&&i<4&&T>.8+i*.3)setPose(p,'cheer',2600,[3,1,2,3][i])}
  else{if(!D.ring){/* each takes the place nearest to where he comes from */const f=Math.atan2(D.dx,D.dy),rel=q=>{const v=Math.atan2(q.e.x-e.x,q.e.y-e.y)-f;return Math.atan2(Math.sin(v),Math.cos(v))};D.ring=new Map([...D.mates].sort((p,q)=>rel(p)-rel(q)).map((q,k,L)=>[q,f-Math.PI+(k+.5)*2*Math.PI/L.length]))}const a=D.ring.get(p),r2=D.up?D.all?1.28:1.02:D.cel===1?1.25:D.cel===4?1.5:2.2;X=e.x+Math.sin(a)*r2;Y=e.y+Math.cos(a)*r2}
  X=cl(X,-2.6,70.6);Y=cl(Y,-2.6,107.6);const d=e2h(X-p.e.x,Y-p.e.y);p.e.hug=1;p.e.tx=X;p.e.ty=Y;p.e.run=d>1.6?1:0;p.e.jog=1;p.yw=D.down&&d<2.2?Math.atan2(e.x-p.e.x,e.y-p.e.y):null;if(d<.8&&(D.up||D.cel===1&&D.down)&&p.pose!=='huddle')setPose(p,'huddle',9000,1)}}

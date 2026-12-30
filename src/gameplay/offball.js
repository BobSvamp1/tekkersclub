/* ---------- team-mates off the ball: the same rules for both sides ---------- */
/* how well he reads the game. It decides how soon he sees a gap, how well he times his run and how good a place he finds */
const e2Read=p=>{const a=e2At(p);return e2cl((a.ovr*.6+a.pas*.2+a.dri*.2-50)/40,.05,1)};
const E2FB=/^[LR]W?B$/;
/* metres to spare for a pass along the ground from x0,y0 to x,y: against a foot in the way and against the man who marks the spot. A defender needs a moment to react and is seldom already running the right way */
function e2Clear(O,x0,y0,x,y){const ux=x-x0,uy=y-y0,L2=ux*ux+uy*uy||1,L=Math.sqrt(L2),T=L/(e2PassV(L)*Math.max(.62,.83-.005*L));let m=4;
 for(const r of O){const X=r.e.x,Y=r.e.y,u=e2cl(((X-x0)*ux+(Y-y0)*uy)/L2,0,1),d=u*L<.5?9:e2h(X-x0-ux*u,Y-y0-uy*u)-Math.min(.75,.3+.25*u*L)-4.6*Math.max(0,u*T-.3),n=e2h(X-x,Y-y)*.75-1.2;if(d<m)m=d;if(n<m)m=n}return m}
/* the man on the ball, or the man about to get it, always has somebody to give it to. Two at most run at a time, one overlaps, and three show for the ball */
function e2Mates(E,c){const s=c.side,O=e2Team(1-s),T=e2Team(s).filter(p=>p!==c&&p.slot&&!e2Locked(p)&&!e2Lone(p));
 /* the man you are in the career: nobody tells him where to go, but the others see where he is and do not come and stand there */T.me=e2Team(s).find(p=>p!==c&&p.slot&&e2Lone(p))||null;
 e2Runs(E,c,O,T);if(c.slot)e2Check(E,c,O,T);if(c.slot)e2Overlap(E,c,O,T);e2Support(E,c,O,T);if(c.slot)e2Pockets(E,c,O,T);
 if(T.me){const m=T.me.e;for(const p of T){const e=p.e;if(e.role2&&e.role2!=='sup'&&e.role2!=='cov'||e.mv)continue;const dx=e.tx-m.x,dy=e.ty-m.y,d=e2h(dx,dy);if(d<8){const sg=Math.abs(dx)>.6?Math.sign(dx):m.x>34?-1:1;e.tx=e2cl(m.x+sg*8.5,3,65)}}}}
/* runs in behind: when the man on the ball faces forward (less often with a man on him) and there is a gap to run into. He starts short of the line so that he
   crosses it at speed; if the ball does not come he bends away along the line and comes back onside */
function e2Runs(E,c,O,T){const s=c.side,dir=e2dir(s),gy=e2gy(s),ln=e2OffLine(E,s),ly=gy-dir*ln,A=E.rn||(E.rn=[[],[]]);
 const L=A[s]=A[s].filter(p=>{const m=p.e.mv,ok=m&&m.tid!=null&&!p.gone&&p!==c&&p.side===s&&E.t<m.until&&!e2Locked(p);if(!ok&&m)p.e.mv=null;return ok});
 E.rnT=E.rnT||[0,0];
 if(c.slot&&E.own===c&&L.length<GP.ai.runs&&E.t>E.rnT[s]&&ln>13&&E.t-(c.e.got||0)>.12&&c.e.vy*dir>-1.5){
  const D=O.filter(r=>r.slot&&Math.abs(Math.abs(r.e.y-gy)-ln)<9).map(r=>r.e.x).sort((a,b)=>a-b),G=[];
  if(D.length){if(D[0]>11)G.push([D[0]-5.5,D[0]-3]);for(let i=1;i<D.length;i++){const w=D[i]-D[i-1];if(w>6.5)G.push([(D[i]+D[i-1])/2,w])}const z=D[D.length-1];if(z<57)G.push([z+5.5,65-z])}
  let bp=null,bg=0,bs=0;
  for(const p of T){const e=p.e,q=(ly-e.y)*dir;if(e.role2==='chase'||e.mv||(e.role!=='ATT'&&e.role!=='MID')||q<.3||q>(e.role==='ATT'?9:12)||e2h(e.x-c.e.x,e.y-c.e.y)>42)continue;
   const rd=e2Read(p),pc=e2At(p).pac;
   for(const[gx,w]of G){const lat=Math.abs(gx-e.x);if(lat>13||L.some(r=>Math.abs(r.e.mv.x-gx)<9))continue;const y=ly+dir*7,m=e2Clear(O.filter(r=>r.slot&&(r.e.y-ly)*dir<3),c.e.x,c.e.y,gx,y);
    const sc=.25*e2cl(m,-2,3)+.09*Math.min(12,w)-.05*lat+(pc-70)/60+e2V(s,gx,y)*4+.3*(e2cl(e2Open(E,s,gx,ly+dir*5),.4,1.8)-1)+(q>1.5&&q<6?.2:0)-(1-rd)*.35*Math.random();if(sc>bs){bs=sc;bp=p;bg=gx}}}
  if(bp){const rd=e2Read(bp);if(bs>.4&&Math.random()<(GP.ai.runEager+GP.ai.runRead*rd+(e2Break(E,s)?.13:0))*(1-.55*e2Press(c))){bp.e.mv={k:'behind',x:bg,t:E.t,until:E.t+2.8,tid:1,lag:(1-rd)*(.1+.45*Math.random())};L.push(bp);E.rnT[s]=E.t+.7+Math.random()*1.2}}}
 for(const p of L){const e=p.e,m=e.mv,q=(ly-e.y)*dir;if(e.role2==='chase')continue;e.role2='run';e.run=1;e.jog=0;
  /* the ball is on its way or about to be played to him: go */
  if(E.kick&&E.kick.to===p||E.pass&&E.pass.live&&E.pass.to===p){e.tx=m.x;e.ty=e2cl(e.y+dir*8,3,102);continue}
  if(m.k==='give'&&(m.y-e.y)*dir<1){m.until=0;continue}
  if(q>.35+Math.max(0,e.vy*dir)*.13){m.at=0;e.tx=m.x;e.ty=e2cl(m.k==='give'?(m.y-ly)*dir>0?ly+dir*5:m.y+dir*2:ly+dir*6,3,102)}
  else{/* at the line: the sharp ones hold it, the others go a moment too early */if(!m.at){m.at=E.t;m.until=Math.min(m.until,E.t+1.1)}
   if(E.t-m.at<m.lag){e.tx=m.x;e.ty=ly+dir*4}else{e.tx=e2cl(m.x+Math.sign(m.x-34||e.vx||1)*-2.5,4,64);e.ty=ly-dir*.7;e.run=q<0||e2h(e.vx,e.vy)>4?1:0;e.jog=1-e.run}}}}
/* short, then long: a forward with a man on his back comes quickly towards the ball. If the defender lets him go he is free to get it to his feet;
   if the defender comes along there is grass behind him, and he turns and goes. The good ones do it more often and feel sooner where their man is */
function e2Check(E,c,O,T){const s=c.side,dir=e2dir(s),ln=e2OffLine(E,s),ly=e2gy(s)-dir*ln,A=E.ck||(E.ck=[null,null]),N=E.ckT||(E.ckT=[0,0]);let k=A[s];
 if(k&&(k.p.gone||k.p===c||!T.includes(k.p)||k.p.e.role2||E.t>k.t+2.6)){A[s]=k=null}
 if(!k&&E.own===c&&E.t>N[s]&&ln>12){let b=null,bs=.25;for(const p of T){const e=p.e;if(e.role2||e.mv||e.role!=='ATT'&&FORM[p.f][p.slot].p!=='CAM')continue;const d=e2h(e.x-c.e.x,e.y-c.e.y),up=(e.y-c.e.y)*dir;if(d<13||d>34||up<5)continue;
   let m=null,md=5.5;for(const r of O)if(r.slot){const l=e2h(r.e.x-e.x,r.e.y-e.y);if(l<md){md=l;m=r}}if(!m)continue;const sc=.3+.5*e2Read(p)-.02*Math.abs(d-21)+.3*Math.random();if(sc>bs){bs=sc;b=[p,m]}}
  N[s]=E.t+.5+Math.random()*.6;if(b){const[p,m]=b,e=p.e,x=c.e.x-e.x,y=c.e.y-e.y,l=e2h(x,y)||1,side=Math.sign(e.x-34)||1,w=.35*side*(Math.abs(e.x-34)>20?-1:1);/* not straight at the ball: across his man, so that he can see both */
   k=A[s]={p,m,t:E.t,x:e2cl(e.x+(x/l+w)*6.5,3,65),y:e2cl(e.y+y/l*6.5,3,102),x0:e.x,k:0};N[s]=E.t+4+Math.random()*4}}
 if(!k)return;const p=k.p,e=p.e,m=k.m,d=e2h(k.x-e.x,k.y-e.y),md=e2h(m.e.x-e.x,m.e.y-e.y);
 if(E.kick&&E.kick.to===p||E.pass&&E.pass.live&&E.pass.to===p)return;
 e.role2='check';
 if(!k.k&&(d<1.6||E.t-k.t>1.25)){k.k=1;k.t1=E.t;
  /* his man is with him, and there is room behind: spin */const q=(ly-e.y)*dir;if(md<3.4&&(m.e.y-e.y)*dir<3.2&&q>.3&&q<14&&Math.random()<.35+.6*e2Read(p)){const R=E.rn&&E.rn[s];if(R&&R.length<2&&!(E.kick&&E.kick.to===p)){const sg=Math.sign(e.x-m.e.x)||Math.sign(k.x0-e.x)||1;e.mv={k:'behind',x:e2cl(e.x+sg*4.5,5,63),t:E.t,until:E.t+2.8,tid:1,lag:(1-e2Read(p))*.35*Math.random()};R.push(p);A[s]=null;e.tx=e.mv.x;e.ty=e2cl(e.y+dir*6,3,102);e.role2='run';e.run=1;e.jog=0;return}}}
 if(k.k){/* nobody came with him: he stays there, half turned, and wants it */if(E.t-k.t1>1.1){A[s]=null;return}e.tx=k.x;e.ty=k.y;e.run=0;e.jog=1}else{e.tx=k.x;e.ty=k.y;e.run=1;e.jog=0}}
/* pass and move: he plays it and goes for the return, round the far side of the man in front of him */
function e2Give(E,o,k,d,uy){const e=o.e,s=o.side,dir=e2dir(s),q=k.to,hu=e2Hu(o);if(!q||!o.slot||!q.slot||d>22||uy*dir<-.5||e.role==='DEF'&&!E2FB.test(FORM[o.f][o.slot].p)||Math.abs(e.y-e2gy(s))<14)return;
 const v=e.vy*dir;if(hu?v<2:!(Math.random()<(v>2?.12:0)+(uy*dir>.2?.3:.12)*e2Read(o)))return;
 let D=null,dd=9;for(const r of M.pl)if(!r.gone&&r.side!==s&&r.slot&&(r.e.y-e.y)*dir>-1){const l=e2h(r.e.x-e.x,r.e.y-e.y);if(l<dd){dd=l;D=r}}
 const away=Math.sign(e.x-q.e.x)||1,x=e2cl(D?D.e.x+away*3.2:e.x+away,4,64),A=E.rn||(E.rn=[[],[]]);
 if(A[s].length>1)A[s].shift().e.mv=null;e.mv={k:'give',x,y:e2cl(e.y+dir*15,5,100),t:E.t,until:E.t+2.6,tid:1,lag:(1-e2Read(o))*.3*Math.random()};A[s].push(o)}
/* the man on the ball sees who is running */
function e2RunBias(E,q,mode,ps,fwd){const m=q.e.mv;if(fwd<2||ps<.45)return 0;if(!m||m.tid==null)return q.e.role2==='over'?.02*ps:0;return ps*(m.k==='give'?.042:mode==='t'?.036:.008)}
/* the full back goes round the outside when the winger has it, or inside him if he is on the touchline, and a midfielder drops in behind */
function e2Overlap(E,c,O,T){const s=c.side,dir=e2dir(s),gy=e2gy(s),W=c.e.x-34,sg=Math.sign(W),A=E.ov||(E.ov=[null,null]);let v=A[s];
 const on=Math.abs(W)>14&&Math.abs(c.e.y-gy)<64&&Math.abs(c.e.y-gy)>9&&c.e.role!=='DEF';
 if(v&&(!on||v.sg!==sg||E.t>v.until||v.p===c||v.p.gone||!T.includes(v.p))){A[s]=v=null;E.ovT=E.ovT||[0,0];E.ovT[s]=E.t+3}
 if(!v&&on&&E.own===c&&!(E.ovT&&E.ovT[s]>E.t)&&!((M.tc[s]||{}).m==='def')){
  const p=T.find(p=>E2FB.test(FORM[p.f][p.slot].p)&&(p.e.x-34)*sg>4&&!p.e.role2);
  if(p){const b=(c.e.y-p.e.y)*dir;if(b>-1&&b<24&&Math.random()<.015+.11*e2Read(p))A[s]=v={p,sg,in:Math.abs(W)>26,until:E.t+4.6}}}
 if(!v)return;const p=v.p,e=p.e;if(e.role2)return;const hx=e.tx,hy=e.ty,ln=e2OffLine(E,s);
 e.tx=v.in?34+sg*Math.max(8,Math.abs(W)-10):34+sg*Math.min(31.5,Math.max(26,Math.abs(W)+7));e.ty=e2cl(c.e.y+dir*9,3,102);if((e.ty-(gy-dir*(ln+.8)))*dir>0)e.ty=gy-dir*(ln+.8);
 e.run=e2h(e.tx-e.x,e.ty-e.y)>1.5?1:0;e.jog=1-e.run;e.role2='over';
 let m=null,md=30;for(const q of T){if(q.e.role!=='MID'||q.e.role2)continue;const d=e2h(q.e.x-hx,q.e.y-hy)+(FORM[q.f][q.slot].p==='CDM'?-8:0);if(d<md){md=d;m=q}}
 if(m){m.e.tx=34+(hx-34)*.8;m.e.ty=hy;m.e.role2='cov';m.e.run=e2h(m.e.tx-m.e.x,m.e.ty-m.e.y)>12?1:0;m.e.jog=1-m.e.run}}
/* three men to pass to: one near, one to the side or behind, one further forward. Each moves until nobody stands in the way of the pass */
const E2SUP=[['fwd',[0,.35,-.35,.7,-.7,1.05,-1.05],[11,14.5,18,22]],['near',[.55,-.55,1.05,-1.05,1.5,-1.5],[9.5,12.5,15.5]],['back',[1.65,-1.65,2.15,-2.15,2.7,-2.7],[10,13.5,17.5]]];
function e2Support(E,c,O,T){const s=c.side,dir=e2dir(s),X=c.e.x,Y=c.e.y,A=E.sup||(E.sup=[{},{}]),S=A[s],style=M.tc[s].s,ln=e2OffLine(E,s),ly=e2gy(s)-dir*(ln+.9);
 const free=T.filter(p=>!p.e.role2&&!e2Outlet(E,p,style));
 if(S.c!==c||!(E.t<S.t)){const was=S.L||[],L=[];S.c=c;S.t=E.t+GP.ai.support;
  for(const[k,AN,RR]of E2SUP){let b=null,bs=-99;
   for(const p of free){if(L.some(l=>l.p===p))continue;const e=p.e,def=e.role==='DEF',cb=def&&!E2FB.test(FORM[p.f][p.slot].p);if(k==='fwd'&&def||k==='near'&&cb||k==='back'&&e.role==='ATT')continue;if(e2h(e.x-X,e.y-Y)>(k==='fwd'?34:26))continue;
    const old=was.find(l=>l.p===p&&l.k===k),rd=e2Read(p);
    for(const an of AN)for(const r0 of RR){const r=style==='poss'?r0*.88:r0,x=X+Math.sin(an)*r;let y=Y+dir*Math.cos(an)*r;if(x<2.5||x>65.5||y<2||y>103)continue;if((y-ly)*dir>0){if((ly-Y)*dir<3)continue;y=ly}
     const go=e2h(x-e.x,y-e.y);if(go>18||e2h(x-X,y-Y)<8)continue;const cl=e2Clear(O,X,Y,x,y);let sc=Math.min(2.2,cl)*(.75+.25*rd)-(cl<.4?.9*rd:0)-go*(k==='fwd'?.085:.12)-e2h(x-e.tx,y-e.ty)*(def?.16:.045)+(y-Y)*dir*.03;
     for(const q of T)if(q!==p){const d=e2h(q.e.x-x,q.e.y-y);if(d<10)sc-=(10-d)*.17}if(T.me){const d=e2h(T.me.e.x+T.me.e.vx*.6-x,T.me.e.y+T.me.e.vy*.6-y);if(d<11)sc-=(11-d)*.3}for(const l of L){const d=e2h(X+l.x-x,Y+l.y-y);if(d<11)sc-=(11-d)*.28}
     if(old)sc+=.8+(e2h(X+old.x-x,Y+old.y-y)<3?.8:0);/* he would rather not turn round for it */if(go>1.5){const v=((x-e.x)*e.vx+(y-e.y)*e.vy)/go;if(v<0)sc+=v*.16};sc+=(1-rd)*(Math.random()-.5)*1.2;
     if(sc>bs){bs=sc;b={p,k,x:x-X,y:y-Y}}}}
   if(b&&bs>-2.2)L.push(b)}
  S.L=L}
 for(const l of S.L){const p=l.p,e=p.e;if(p.gone||e.role2||e2Locked(p)||p===c)continue;supportLane(e,X+l.x,Y+l.y,E.t,c.id);
  e.tx=e2cl(e.laneX,2.5,65.5);e.ty=e2cl((e.laneY-ly)*dir>0?ly:e.laneY,2,103);const d=e2h(e.tx-e.x,e.ty-e.y);e.run=d>5.5||e.supR&&d>2.5?1:0;e.supR=e.run;e.jog=1-e.run;e.role2='sup'}}
/* nobody waits in an offside position: supporting runs stop level, and anyone caught comes back */
function e2Onside(E,A){const o=E.own;if(!o||o.side!==A)return;const gy=e2gy(A),dir=e2dir(A),ln=e2OffLine(E,A),ly=gy-dir*(ln+.4);for(const p of e2Team(A)){if(p===o||p.slot===0||p.e.role2==='run'&&p.e.mv||p.e.role2==='chase')continue;if((p.e.ty-ly)*dir>0){p.e.ty=ly;if(e2IsOff(E,p,ln)){p.e.run=1;p.e.jog=0}}}}

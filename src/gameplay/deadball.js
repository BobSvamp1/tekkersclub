/* ---- his own moments: a few seconds before the ball is kicked. q: what for (from the career), .sub when he comes on, .e when his people sit on the right */
function e2Mom(){const q=M.cr&&M.opt.cr.I&&M.opt.cr.I.mo,E=M.e2;if(!q||!M.g3||!E||!E.dead||matchMotion.matches||M.script)return;const p=M.pl.find(p=>p.side===0&&p.id===M.cr.id);if(!p||!p.e||p.gone)return;const f=q.e&&M.g3.ar&&M.g3.ar.E.r?1:0,X=v=>f?68-v:v,Y=f&&!q.sub?clamp((M.g3.aw||17)-12,3,60):47,e=p.e;
 e.x=X(q.sub?1.1:9.6);e.y=q.sub?50.2:Y;e.vx=e.vy=0;p.pose=null;p.yw=null;E.dead={...E.dead,k:'mom',t:0,q,p,X,Y,f,d:q.sub?3.5:5.4,next:E.dead};{const k=({Debut:'deb','Back from injury':'bk','The old club':'old','First cap':'cap'})[q.h];if(k)SCN.start(E,E.dead,k+(q.sub?'s':''),p,f||Y!==47?{mx:f,dz:q.sub?0:Y-47}:null)}
 const b=document.createElement('div');b.className='msp';b.innerHTML=`<b>${esc(q.h)}</b><span>${esc(q.t)}</span>`;M.el.append(b);E.dead.el=b;setTimeout(()=>b.remove(),9000)}
function e2MomStep(E,D){if(D.sc){if(SCN.step(E,D,1/60)||D.t>=99){SCN.stop(E,D);D.el&&D.el.remove();const o=D.p;o.pose=null;E.dead=D.next;E.dead.t=0;M.cutT=performance.now()}return}const p=D.p,e=p.e,T=D.t,q=D.q,X=D.X;/* the others are in their places, and out of the picture */for(const o of M.pl)if(!o.gone&&o!==p){const[x,y]=e2Base(o),w=Math.abs(y-D.Y)<16;o.e.tx=w?D.f?Math.min(x,46):Math.max(x,22):x;o.e.ty=y;o.e.run=o.e.jog=0;if(!D.in){o.e.x=o.e.tx;o.e.y=y;o.e.vx=o.e.vy=0}}D.in=1;
 const hail=()=>{if(!D.s0){D.s0=1;M.flashT=performance.now()+(q.m>0?2600:0);q.m>0?(SFX.clap(1),q.m>1&&SFX.roar(.6)):q.m<0&&SFX.jeer(1)}};
 if(q.sub){/* the board is up: he waits on the line, and runs on */if(T<1.5){e.tx=e.x;e.ty=e.y;p.yw=Math.atan2(D.f?-1:1,0);if(T>.25&&!D.c){D.c=1;setPose(p,'clap',1150)}}else{hail();p.yw=null;e.tx=X(9.5);e.ty=51.5;e.run=0;e.jog=1}}
 else{/* out to the touchline, and hands together for those who have come to see him. When they whistle he just stands there and takes it */e.tx=X(6.2);e.ty=D.Y;e.run=0;e.jog=0;if(T>.5)hail();if(e2h(e.x-e.tx,e.y-e.ty)<.6||T>3.2){p.yw=Math.atan2(D.f?1:-1,0);if(!D.c){D.c=1;q.m>=0&&setPose(p,q.m>1?'cheer':'clap',2600,7)}}}
 if(T>=D.d){p.yw=null;p.pose=null;D.el&&D.el.remove();E.dead=D.next;E.dead.t=0;M.cutT=performance.now()}}
function e2CelEnd(){for(const p of M.pl){p.yw=null;if(p.e)p.e.hug=0;if(p.pose==='huddle'||p.pose==='kneeslide'||p.pose==='cheer')p.pose=null}}
function e2Dead(E,dt){const D=E.dead,b=E.ball;D.t+=dt;if(D.k==='ht'||D.k==='ft')return;if(D.k==='mom')return e2MomStep(E,D);
 if(D.k==='goal'){/* celebration, replay, then everyone back for the kick-off */
  /* a scene from the studio takes over when the ball has been in the net for a moment */if(!D.sc&&!D.scd&&D.t>1.5&&!D.rp){D.scd=1;if(D.scorer&&!D.scorer.gone)for(const k of SCN.goalSlot(D))if(SCN.start(E,D,k,D.scorer,{mx:D.scorer.e.x<34?1:0,mz:D.cy<52.5?1:0}))break}
  if(D.sc){if(SCN.step(E,D,dt)||D.skip){SCN.stop(E,D);D.t=99}}else if(D.t<99)e2Cel(E,D);
  if(!D.sc&&D.t>(D.up?Math.min(CELT,D.up+2.3):CELT)&&!D.rp){D.rp=1;if(M.speed<4&&!M.script&&!M.on)e2RepStart(E)}
  if(D.rp&&!E.rep){e2Restart('ko',D.s,34,52.5)}return}
 if(D.k==='so'){e2So(E,D);return}
 if(D.k==='out'){e2OutStep(E,D,dt);return}
 const tk=D.taker;if(!tk||tk.gone){e2Restart(D.k,D.s,D.x,D.y);return}
 /* what you press while they take it, or in the moment your keeper catches it, is not saved up for later */
 {const C=e2CtlOf(1-D.s),G=D.gkh&&D.t<.4?e2Mine(tk):null;if(C){D.pr=D.pr||[];D.pr[1-D.s]=C.press;C.press=null}if(G)G.press=null}
 /* positions for the restart */
 const ai=Math.atan2(34-D.x,e2gy(D.s)-D.y),ax=Math.sin(ai),ay=Math.cos(ai),fl=D.k==='fk'?e2OffLine(E,D.s):0;
 for(const p of M.pl){if(p.gone||p===tk)continue;e2Shape(E,p,p.side===D.s);const e=p.e;
  if(D.k==='ko'){const own=e2oy(p.side),sg=Math.sign(own-52.5);if((e.ty-52.5)*sg<1)e.ty=52.5+sg*1.5;if(p.side!==D.s&&e2h(e.tx-34,e.ty-52.5)<10){const a=Math.atan2(e.tx-34,e.ty-52.5);e.tx=34+Math.sin(a)*10.5;e.ty=52.5+Math.cos(a)*10.5}
   if(!D.mate){/* a second forward stands beside the taker, or a midfielder in a side with one striker */const T=e2Team(D.s).filter(q=>q!==tk&&q.slot>0);D.mate=T.find(q=>q.e.role==='ATT')||T.find(q=>q.e.role==='MID')||T[0]}if(p===D.mate){e.tx=34+2.8;e.ty=52.5+sg*.7}
   else if(p.side===D.s&&e2h(e.tx-34,e.ty-52.5)<9.6){/* everyone else waits outside the circle, as at a real kick-off */let a=Math.atan2(e.tx-34,e.ty-52.5);if(Math.cos(a)*sg<.15)a=Math.atan2(Math.sin(a)||(p.slot%2?1:-1),sg*.15);e.tx=34+Math.sin(a)*9.8;e.ty=52.5+Math.cos(a)*9.8}}
  if((D.k==='corner'||D.k==='fk')&&p.slot===0&&p.side!==D.s&&!D.gkPt&&(!p.pose||p.pose==='ready')&&e2h(D.x-34,D.y-e2oy(p.side))<36){D.gkPt=1;setPose(p,'point',1400,D.x>34?1:-1)}
  if(D.k==='fk'&&!D.direct&&e2h(D.x-34,D.y-e2gy(D.s))<36){const gy=e2gy(D.s),dir=e2dir(D.s);
   if(p.side===D.s&&p.slot>0&&e.role!=='DEF'){const spots=[[30,6],[38,7],[34,11],[27,12],[42,12]],i=p.slot%5;e.tx=spots[i][0];e.ty=gy-dir*spots[i][1]}
   if(p.side!==D.s&&p.slot>0&&e.role!=='ATT'){const spots=[[31,4],[37,4],[34,8],[29,10],[39,10],[34,13]],i=p.slot%6;e.tx=spots[i][0];e.ty=gy-dir*spots[i][1]}}
  /* a free kick can be offside: nobody goes further in than the last defender until he has dropped */
  if(D.k==='fk'&&p.side===D.s&&p.slot>0){const ly=e2gy(D.s)-e2dir(D.s)*(fl+.4);if((e.ty-ly)*e2dir(D.s)>0){e.ty=ly;if(e2IsOff(E,p,fl)){e.run=1;e.jog=0}}}
  if(D.k==='pen'){const gy=e2gy(D.s),dir=e2dir(D.s);if(p.slot>0&&Math.abs(e.ty-gy)<18){e.ty=gy-dir*19.5}}
  if((D.k==='fk'||D.k==='throw'||D.k==='corner'||D.k==='gk')&&p.side!==D.s&&e2h(e.tx-D.x,e.ty-D.y)<9.2){const a=Math.atan2(e.tx-D.x,e.ty-D.y);e.tx=D.x+Math.sin(a)*9.5;e.ty=D.y+Math.cos(a)*9.5}
  if(D.k==='gkh'&&p.side!==D.s&&Math.abs(e.ty-e2oy(D.s))<18)e.ty=e2oy(D.s)-e2dir(D.s)*-0+e2dir(D.s)*20}
 /* a corner: everyone has a job, and after a moment the picture cuts to all of them in place */
 if(D.k==='corner'){if(!D.plan){D.short=e2Mine(tk)?e2CorShort(D.s,tk):null;D.plan=e2CorPlan(D,tk);E.cor={L:D.plan,tk,s:D.s};D.wait=M.ctl&&!e2Mine(tk)?2.6:1.7}
  for(const o of D.plan){const p=o.p;if(p.gone)continue;const[x,y]=e2CorAt(o,D.s,D.set?E.t:null);p.e.tx=x;p.e.ty=y;p.e.run=0;p.e.jog=1}
  if(!D.set&&D.t>.5){D.set=1;D.snap=1}}
 /* two team-mates come short for a throw, one down the line and one inside */
 if(D.k==='throw'){if(!D.near)D.near=e2Team(D.s).filter(p=>p!==tk&&p.slot>0&&!e2Locked(p)&&!e2MyMan(p)).sort((p,q)=>e2h(p.e.x-D.x,p.e.y-D.y)-e2h(q.e.x-D.x,q.e.y-D.y)).slice(0,2);const iw=D.x<34?1:-1,dr=e2dir(D.s);D.near.forEach((p,i)=>{p.e.tx=D.x+iw*(i?9:4.5);p.e.ty=e2cl(D.y+dr*(i?-2:9),3,102);p.e.run=e2h(p.e.tx-p.e.x,p.e.ty-p.e.y)>3?1:0;p.e.jog=1-p.e.run})}
 /* a wall for direct free kicks */
 if(D.direct&&!D.wall){D.wall=e2Team(1-D.s).filter(p=>p.slot>0&&!e2MyMan(p)).sort((p,q)=>e2h(p.e.x-D.x,p.e.y-D.y)-e2h(q.e.x-D.x,q.e.y-D.y)).slice(0,3)}
 if(D.wall){/* shoulder to shoulder in a straight line across the kick, facing the ball, each in the place nearest to him */const wx=D.x+ax*9.15,wy=D.y+ay*9.15,m=(D.wall.length-1)/2,lat=p=>(p.e.x-wx)*ay-(p.e.y-wy)*ax;if(!D.wallS){D.wallS=1;D.wall.sort((p,q)=>lat(p)-lat(q));E.wallP=D.wall}
  D.wall.forEach((p,i)=>{const e=p.e;e.tx=wx+ay*(i-m)*.62;e.ty=wy-ax*(i-m)*.62;const d=e2h(e.tx-e.x,e.ty-e.y);e.run=d>3?1:0;e.jog=1-e.run;e.hug=1;if(d<.28){e.x+=(e.tx-e.x)*Math.min(1,dt*6);e.y+=(e.ty-e.y)*Math.min(1,dt*6)}p.yw=d<1.2?Math.atan2(D.x-e.x,D.y-e.y):null})}
 /* nobody of your own stands in the way: out of the lane between the ball and the goal, with room to spare */
 if(D.k==='fk'&&e2h(D.x-34,D.y-e2gy(D.s))<36)for(const p of e2Team(D.s)){if(p===tk||!p.slot||e2Locked(p))continue;const e=p.e,L=e2h(34-D.x,e2gy(D.s)-D.y)||1,X=e.tx==null?e.x:e.tx,Y=e.ty==null?e.y:e.ty,f=(X-D.x)*ax+(Y-D.y)*ay,l=(X-D.x)*ay-(Y-D.y)*ax,cur=(e.x-D.x)*ay-(e.y-D.y)*ax,w=2.6+Math.min(1,Math.max(0,f)/L)*3.4;
  if(f>-1.5&&f<L+1&&Math.abs(l)<w){const g=(Math.abs(cur)>.4?Math.sign(cur):p.k%2?1:-1)*w;e.tx=e2cl(D.x+ax*f+ay*g,1,67);e.ty=e2cl(D.y+ay*f-ax*g,1,104);if(e2h(e.tx-e.x,e.ty-e.y)>1.2){e.run=1;e.jog=0}}}
 
 if(D.k==='pen'){const gk=e2GK(1-D.s);if(gk){gk.e.tx=34;gk.e.ty=e2oy(1-D.s)+e2dir(1-D.s)*.3}}
 e2DeadCtl(E,D,dt);
 /* the taker */
 const te=tk.e;if(D.gkh){te.tx=te.x;te.ty=te.y;te.run=0;te.jog=1;
  /* with the ball in his hands he goes where you push the stick, but never out of the penalty area */
  const C=E.so||D.go?null:e2Mine(tk),m=C&&D.t>.45?e2h(C.jx,C.jy):0,gy=e2oy(D.s),up=e2dir(D.s),X=v=>e2cl(v,34-19.4,34+19.4),Y=v=>gy+up*e2cl((v-gy)*up,.5,15.8);
  if(m>.2){const ux=C.jx/m,uy=C.jy/m;te.tx=X(te.x+ux*4);te.ty=Y(te.y+uy*4);te.run=m>.75?1:0;te.jog=1-te.run;if(e2h(te.tx-te.x,te.ty-te.y)<.25){te.tx=te.x;te.ty=te.y}D.fx=ux;D.fy=uy;if((tk.pose==='hold'||tk.pose==='scoop'||tk.pose==='catchHigh'||tk.pose==='catch'||tk.pose==='low')&&tk.pt>(tk.pose==='low'?760:380))tk.pose=null}
  if(D.fx!=null){const x=X(te.x),y=Y(te.y);if(x!==te.x){te.x=x;te.vx=0}if(y!==te.y){te.y=y;te.vy=0}D.x=te.x;D.y=te.y}
  b.x=te.x+(D.fx??Math.sin(ai))*.35;b.y=te.y+(D.fy??Math.cos(ai))*.35;b.z=1.1;b.vx=b.vy=b.vz=0}
 else{if(!D.back){/* he stands off the ball, a little to the side of the line of the kick, and runs up to it */const q=E.so||D.k==='pen'?4.4:D.k==='gk'?3.8:D.k==='corner'?2.7:D.k==='fk'?D.direct?4:2.4:0,w=(tk.k%4<1?-1:1)*(D.k==='corner'?.2:.5),c=Math.cos(w),n=Math.sin(w);D.back=q||.55;D.bx=q?ax*c-ay*n:ax;D.by=q?ay*c+ax*n:ay;if(!q)D.nr=1}
  te.tx=e2cl(D.x-D.bx*D.back,-3.1,71.1);te.ty=e2cl(D.y-D.by*D.back,-3.1,108.1);if(D.ru!=null){te.tx=D.x+D.bx*2;te.ty=D.y+D.by*2}if(D.k==='throw'){te.tx=D.x<34?-.35:68.35;te.ty=D.y}te.run=D.ru!=null||e2h(te.tx-te.x,te.ty-te.y)>3?1:0;te.jog=0;/* waiting: eyes on the ball */if(!D.nr)tk.yw=D.ru==null?Math.atan2(D.bx,D.by):null}
 if(D.k==='throw'&&!E.so&&D.arm&&!D.ctlThrow&&!D.go){const C=e2Mine(tk);if(C&&Math.abs(C.jy)>.45){D.y0=D.y0??D.y;const y=e2cl(e2cl(D.y+C.jy*dt*1.5,D.y0-3,D.y0+3),1,104);D.y=y;D.hold[1]=y;te.ty=y}}
 if(E.so)e2SoPlaces(E,D,tk);
 /* no jogging back: cut to everyone in place */
 if(D.snap){D.snap=0;if(LV)LV.cut=(LV.cut||0)+1;for(const p of M.pl){if(p.gone||p.e.tx==null)continue;const e=p.e;e.x=e.tx;e.y=e.ty;e.vx=e.vy=0;e.run=0;e.skill=null;p.pose=null;p.tag=null}b.x=D.x;b.y=D.y;b.z=b.vx=b.vy=b.vz=0;M.net=null;M.cutT=performance.now();if(M.cam){M.cam.x=e2cl(D.x,14,54);M.cam.y=D.y}if(D.k==='corner'){M.corV=null;tk.g3&&(tk.g3.lk=null)}D.t=Math.max(D.t,D.wait-.9)}
 let ready=D.gkh||D.ru!=null||e2h(te.x-te.tx,te.y-te.ty)<.6;
 /* kick-off: nobody starts until both teams are back in their own halves (or it has taken far too long) */
 if(D.k==='ko'&&ready&&D.t<9){for(const p of M.pl){if(p.gone||p===tk)continue;const sg=Math.sign(e2oy(p.side)-52.5);if((p.e.y-52.5)*sg<-.2||(p.side!==D.s&&e2h(p.e.x-34,p.e.y-52.5)<9)){ready=false;p.e.run=1;p.e.jog=0}}}if(!ready){D.t=Math.min(D.t,D.wait*.6);return}
 if(D.k==='throw'&&D.thr==null&&!D.ctlThrow&&!D.go){/* the ball goes up over his head as soon as he is there */tk.pose='throwin';tk.pd=900;tk.pt=0}
 if(D.t<D.wait||D.go)return;
 if(e2Mine(tk)&&!D.ctlDone&&e2CtlSet(E,D,tk))return;
 if(!D.gkh&&!D.nr&&!e2RunUp(E,D,tk))return;
 D.go=1;M.aimP=null;
 if(D.k==='pen'){const c=Math.random(),side=Math.random()<.5?-1:1;e2PenKick(E,tk,c<.12?34+(Math.random()-.5)*1.2:34+side*(E2C.GW-.45-Math.random()*1.1),.25+Math.random()*1.5,null);return}
 if(D.k==='ko'){E.dead=null;E.own=tk;const m=D.mate||e2Team(D.s).find(p=>p!==tk&&p.slot>0);SFX.whistle(1);e2Act(E,tk,{k:'pass',mode:'g',to:m,tx:m.e.x+(e2oy(D.s)-52.5)*.12,ty:52.5+(e2oy(D.s)-52.5)*.1,d:5});return}
 if(D.k==='corner'){E.dead=null;E.own=tk;const r=Math.random(),ix=D.x<34?1:-1,f=r<.5?1:r<.8?.1:-.8;e2Swing(E,tk,34+ix*f*(4+Math.random()*3.5),e2gy(D.s)-e2dir(D.s)*(6.2+Math.random()*4.3));feed(M,`${nm(M,D.s,tk.slot)} swings in the corner.`,'fl');return}
 if(D.k==='throw'){if(E.dead.thr==null){setPose(tk,'throwin',900);E.dead.thr=E.t}if(E.t-E.dead.thr<.48){D.go=0;return}E.dead=null;E.own=tk;const c=e2SetPass(E,tk);const t=c?c:{to:null,tx:e2cl(tk.e.x+(tk.e.x<34?8:-8),3,65),ty:e2cl(tk.e.y+e2dir(D.s)*10,3,102)};E.kick={by:tk,t:0,k:'pass',mode:'l',throw:1,to:t.to,tx:t.tx,ty:t.ty};return}
 if(D.direct){E.dead=null;E.own=tk;const xg=e2Xg(D.s,D.x,D.y)*.55;e2Act(E,tk,{k:'shot',xg});if(D.wall)D.wall.forEach(p=>setPose(p,'jump',520));return}
 /* goal kicks, keeper in hand, other free kicks: pick the best ball */
 E.dead=null;E.own=tk;const c=e2SetPass(E,tk);if(c){if(D.gkh&&c.d<32){e2Act(E,tk,{...c,throw:1,mode:'l'})}else if(D.gkh){e2Act(E,tk,{...c,punt:1,mode:'l'})}else e2Act(E,tk,c)}else{const k={k:'pass',mode:'l',to:null,tx:e2cl(34+(Math.random()-.5)*40,6,62),ty:e2cl(52.5+e2dir(D.s)*10,10,95),d:45};e2Act(E,tk,k)}}

function g3Pose(p,now,dt){const st=p.g3||(p.g3={yaw:p.side?0:Math.PI,lean:0,roll:0,spd:0,pyaw:null,ax:0,/* all it will ever remember, see shapes.js */vp:undefined,vr:undefined,vpt:undefined,lk:undefined,lpt:undefined,ly:undefined,kickY:undefined,mvdt:undefined,yv:undefined,lph:undefined,rat:undefined,ph:undefined,rv:undefined,rvn:undefined,rn:undefined,aD:undefined,aK:undefined,aS:undefined,kp:undefined,vs:undefined,ft:undefined,ikOn:undefined,fp:undefined,hy:undefined,hpp:undefined,pwl:undefined,ld:undefined,kneeLoad:undefined,supportPose:undefined,supportTime:undefined,supportSide:undefined,support:undefined,mok:undefined,rise:undefined,blendFrom:undefined,blendTime:undefined,lastPose:undefined,action:undefined,gait:undefined,replay:undefined,drawTime:undefined,drawX:undefined,drawY:undefined,kpt:undefined,mx:undefined,gpt:undefined,gs:undefined,tx:undefined,tr:undefined,fcx:undefined,ch:undefined,sk:undefined,dLayer:undefined,al:undefined,hh:undefined,ln:undefined,dr:undefined,hpT:undefined,stanceL:undefined,stanceR:undefined,fw:undefined,mq:undefined,mp:undefined,mvT:undefined,rq:undefined,rx:undefined,rz:undefined,mq0:undefined,mf:undefined,mkey:undefined,mI:undefined,mel:undefined,mraw:undefined,mhip:undefined,gw:undefined,hs:undefined,rk:undefined,mvS:undefined,twp:undefined,mvG:undefined,fo:undefined,mvL:undefined,fd:undefined,fr:undefined,fp0:undefined,ff:undefined,fot:undefined,fol:undefined,inF:undefined,inS:undefined,jk:undefined,mt:undefined,mode:undefined,sdt:undefined,sd:undefined,trn:undefined,target:undefined,kt:undefined,kd:undefined,kb:undefined,mvP:undefined,rw:undefined,tw:undefined,trpT:undefined,hr:undefined,hy0:undefined,hb0:undefined,chT:undefined,chz:undefined,dvl:undefined,fk:undefined,fpt:undefined,spn:undefined,airM:undefined,airT:undefined,airP:undefined,hpE:undefined,thT:undefined}),b=M.ball,gk=p.slot===0&&!p.ref,wob=p.pose==='wobble',pose=wob?null:p.pose,u=clamp((p.pt||0)/(p.pd||1),0,1),dd=p.dd||1,mx=(p.vx||0)*68000,mz=(p.vy||0)*105000;let sp=hyp3(mx,mz);const run=clamp(sp/((p.spd||.00016)*68000*.55),0,1.25),bd=hyp3((b.x-p.x)*68,(b.y-p.y)*105);
 /* heading */if(st.spn&&pose!=='spin'){/* stopped halfway round: go on from there */st.yaw+=st.spn;st.spn=0}
 if(pose&&(pose!==st.vp||(p.pt||0)<(st.vpt||0)-120)){st.vr=M.rep&&p.rvr!=null?p.rvr:g3Vary(p,st,pose,sp);if(st.vr==='heel')st.hy0=st.yaw}st.vp=pose||null;st.vpt=p.pt||0;const vr=pose?st.vr:0;
 let ty=st.yaw;const toBall=Math.atan2((b.x-p.x)*68,(b.y-p.y)*105);
 /* once a player is going down (or staggering) his facing is frozen until he is up again */
 const lock=pose==='fall'||pose==='slide'||pose==='stagger'||pose==='barge'||pose==='lunge'||pose==='rue'||pose==='dejected'||pose==='kneeslide';
 if(lock&&(st.lk!==pose||(p.pt||0)<(st.lpt||0)))st.ly=st.yaw;st.lk=lock?pose:null;st.lpt=p.pt||0;
 if(p.yw!=null&&(M.hq||p.scn||sp<3.2))ty=p.yw;
 else if(lock&&p.air&&p.slot&&(pose==='slide'||pose==='lunge')){/* he turns to what he goes for: a slide goes feet first */const w=Math.atan2(p.air[0],p.air[1]),d=Math.atan2(Math.sin(w-st.ly),Math.cos(w-st.ly)),m=pose==='slide'?.15:.75;ty=Math.abs(d)>m?st.ly+d-Math.sign(d)*m:st.ly}
 else if(lock)ty=st.ly;
 else if(p.faceCam||pose==='celeb'||pose==='card')ty=pose==='card'?Math.atan2(34-p.x*68,52.5-p.y*105)+.6:0;
 else if(p.faceX&&pose!=='celeb')ty=p.faceX>0?Math.PI/2:-Math.PI/2;
 else if(pose==='dive'||pose==='ready'||gk&&(pose==='hold'||!!GKSV[pose]))ty=p.side?0:Math.PI;
 else if(pose==='throwin'&&u<.53){/* looks for a team-mate, then squares up to the throw */const c=M.e2&&M.e2.dead&&M.e2.dead.ctlThrow&&M.e2.dead.ctlThrow.c;ty=c&&c.tx!=null&&!M.rep?Math.atan2(c.tx-p.x*68,c.ty-p.y*105):p.x<.5?Math.PI/2+.25*Math.sin(now*.0011):-Math.PI/2+.25*Math.sin(now*.0011)}
 else if(vr==='heel')ty=st.hy0;
 else if(p.ay!=null&&(pose==='header'||pose==='nod'||pose==='chest'||pose==='thigh'||pose==='bicycle'))ty=p.ay;
 else if(pose==='kick'||pose==='throw'||pose==='throwin'){const a=p.kickTo?{to:p.kickTo}:M.act;if(a&&a.to&&(st.kickY==null||st.target!==a.to))st.kickY=Math.atan2((a.to.x-p.x)*68,(a.to.y-p.y)*105);st.target=a?.to;ty=st.kickY!=null?st.kickY:toBall}
 else if(gk&&sp<5.5&&!p._hb){ty=toBall;/* along his line he steps sideways, he does not cross his legs */let a=Math.atan2(mx,mz)-toBall;a=Math.atan2(Math.sin(a),Math.cos(a));const q=Math.abs(a),k=sp<.4?st.mode||0:q>2.4?2:q>.75?1:0;if(k!==(st.mode||0)&&now-(st.mt||0)>300){st.mode=k;st.mt=now}if(k===1&&(st.sd==null||now-(st.sdt||0)>350)){st.sd=a>0?1:-1;st.sdt=now}}
 else if(sp>.6){const mv=Math.atan2(mx,mz),df=Math.atan2(Math.sin(mv-toBall),Math.cos(mv-toBall)),ad=Math.abs(df),pm=st.mode||0;let mode=0;
  /* defending (or just repositioning) with the play in front: backpedal or shuffle sideways instead of turning away from the ball */
  if(p!==M.carrier&&!p.ref&&!M.intro&&!p.walk&&!p.faceCam&&(bd<30||sp<(pm?3.1:2.6))&&!pose){/* nobody runs sideways: above a jog he turns and runs, and only his head follows the ball *//* a defender with the ball in front of him goes on backing until he has to turn and run */const df1=p.slot&&M.e2&&p.side!==M.carSide&&bd<30,/* nor does a man who just ran the other way: that is a turn, not steps backwards */back=ad>(pm===2?1.9:2.15)&&!(pm!==2&&now-(st.rn??-9e9)<800)&&sp<(df1?pm===2?4.9:4.5:pm===2?4.1:3.3),side=!back&&bd<(pm===1?19:16)&&ad>(pm===1?.8:1.0)&&sp<(pm===1?3.5:2.8);mode=back?2:side?1:0}
  if(mode!==pm&&now-(st.mt||0)<(sp>3.6?120:420))mode=pm;if(mode!==pm)st.mt=now;st.mode=mode;if(!mode&&sp>3.6)st.rn=now;if(st.sd==null||mode!==1||pm!==1||now-(st.sdt||0)>350){const q=df>0?1:-1;if(q!==st.sd)st.sdt=now;st.sd=q}ty=mode?toBall+(mode===1?st.sd*.25:/* half turned, one foot behind the other: he can go either way */st.sd*.30*clamp((12-bd)/6,0,1)):mv}
 else{if(now-(st.mt||0)>500&&st.mode){st.mode=0;st.mt=now}if(!p.ref||bd<40)ty=toBall}
 /* on the ball his body goes by the plan of the next touch (e2Look) */
 if(M.e2&&!pose&&p.look!=null&&p===M.carrier&&!gk)ty=p.look;
 if(pose)st.mode=0;
 if(pose!=='kick'&&pose!=='throw'&&pose!=='throwin')st.kickY=null;
 const live=M.e2&&p.e&&!p.ref&&!M.intro&&!p.scn;
 const rate=live?(M.rep?.rate??M.speed??1)*E2C.SPD:1;
 const elapsed=M.paused?0:dt*Math.min(3,rate);
 st.mvdt=elapsed/1000;
 const half=live?rvStep(p,st,sp,mx,mz,pose):false;let dyw=half?0:ty-st.yaw;dyw=Math.atan2(Math.sin(dyw),Math.cos(dyw));
 const yr=lock?0:1-Math.exp(-elapsed*(pose==='kick'?.026:sp>.6?.012:.0075));
 /* the body turns like something with weight: it gathers speed and slows down again, and no faster than a man can */
 if(half);else if(live&&!pose&&p.look!=null&&p===M.carrier&&!gk){/* that turn has its weight in it already */const q=dyw*(1-Math.exp(-elapsed/28));st.yaw+=q;st.yv=elapsed>1?clamp(q/elapsed*1000,-9,9):0;dyw-=q}
 else if(live&&!lock&&st.yv!=null){const kk=pose==='kick',ak=pose==='header'||pose==='nod'||pose==='chest'||pose==='thigh',k=kk?30:sp>.6||ak?17:10,/* he has to get his weight round: most of a turn takes a third of a second, and it takes a push to start it */vm=kk?13:ak?9.5:sp>.6?7.6:5.6,am=kk?1e9:ak?130:sp>.6?85:55,n=Math.min(4,Math.ceil(elapsed/14)),h=elapsed/1000/n;for(let i=0;i<n;i++){const br=Math.sqrt(2*am*Math.abs(dyw))*.9;let go=st.yv+(k*k*dyw-2*k*st.yv)*h/(1+2*k*h);go=clamp(go,-Math.min(vm,br),Math.min(vm,br));st.yv+=clamp(go-st.yv,-am*h,am*h);const q=st.yv*h;st.yaw+=q;dyw-=q}}
 else{st.yaw+=dyw*yr;st.yv=0}
 if(live){
  st.lean=.06+.17*Math.min(1,run);st.roll=0;
 }else{
  const acc=(sp-st.spd)/Math.max(1,dt),turn=dyw*yr/Math.max(1,dt);
  st.ax+=(clamp(acc*90,-.3,.3)-st.ax)*Math.min(1,dt*.006);
  st.lean+=(clamp(.06+.17*Math.min(1,run)+st.ax,-.2,.38)-st.lean)*Math.min(1,dt*.008);
  st.roll+=(clamp(-turn*sp*24,-.3,.3)-st.roll)*Math.min(1,dt*.01);
 }
 st.spd=sp;
 /* the stride follows the ground: phase advances with distance covered, cycle length grows with speed, so planted feet don't slide */
 if(live)g3Stride(p,st,sp,elapsed);else{st.rat=1;st.ph=(st.ph==null?(p.k||0)*7:st.ph)+sp*(p.ref||p.scn&&M.e2?elapsed:dt)/1000/(woOn(p,sp)?woStep(p):1.05+.36*sp)*Math.PI*2}
 g3Foot(p,st,sp);if(live)sp=st.vs=st.vs==null||Math.abs(st.vs-sp)>5?sp:st.vs+(sp-st.vs)*(1-Math.exp(-elapsed/75));/* the simulation nudges people about; legs answer to the pace, not to every nudge */const ph=st.ph,s=Math.sin(ph),c=Math.cos(ph),r=clamp((sp-2)/6,0,1),rr=clamp((sp-1.8)/1.6,0,1),A=clamp(.06+G3K.a*sp,.06,.74),KN=(.22+.62*rr+.95*r),J={yaw:st.yaw,lift:0,drop:0,lean:st.lean*(sp>.3?1:.4),roll:st.roll,tw:-s*(.06+.12*r),hy:0,hp:.06,
  tl:-A*s,tr:A*s,kl:.06+KN*G3sw(ph)+.06*rr,kr:.06+KN*G3sw(ph+Math.PI)+.06*rr,al:A*(.6+.35*rr)*s,ar:-A*(.6+.35*rr)*s,el:.25+.45*rr+.75*r,er:.25+.45*rr+.75*r,ab:.1+.06*r,bp:0,br:0,piv:0,abL:0,abR:0,tlr:0,trr:0,ful:0,fur:0,mv:undefined,mvOn:undefined,jb:undefined,inF:undefined,inS:undefined,hipRoll:undefined,hipYaw:undefined,plant:undefined,plantWeight:undefined,bootTurn:undefined,runWeight:undefined,cycle:undefined,pace:undefined,step:undefined,stance:undefined,tuckL:undefined,tuckR:undefined,touch:undefined,groundAction:undefined,gw:undefined,carry:undefined,recovering:undefined,air:undefined,grip:undefined};
 J.lift=sp>.3?Math.abs(c)*(.012+.05*r):0;
 /* feet: planted on the grass, stepping when they fall behind (any direction, any speed); legs are solved to reach them */
 /* planted feet for walking, idling and small adjustments; the running cycle takes over as the player speeds up */
 const touch=pose==='kick'||pose==='trap';
 const ikw=(pose&&!touch&&pose!=='cheer')||p._ikOff||half?0:1-clamp((sp-1.9)/1.3,0,1);J.ikw=ikw;
 if(ikw>0){g3Feet(p,st,J,M.paused?0:dt*(M.e2&&!p.scn?(M.rep?.rate??M.speed)*E2C.SPD:1),sp,mx,mz);const fw=[Math.sin(st.yaw),Math.cos(st.yaw)],cx=p.x*68,cz=p.y*105,fz=st.fp.map(f=>(f[0]-cx)*fw[0]+(f[2]-cz)*fw[1]),dz=fz[1]-fz[0],L=(a,b2)=>a+(b2-a)*ikw;
  J.al=L(J.al,clamp(-.75*dz,-.7,.7)+.04);J.ar=L(J.ar,clamp(.75*dz,-.7,.7)+.04);J.tw=L(J.tw,clamp(dz*.2,-.2,.2));
  let up=0;for(const f of st.ft)if(f.sw>=0)up=Math.max(up,Math.sin(Math.PI*f.sw));J.lift=L(J.lift,up*.014);
  const spr=hyp3(st.fp[0][0]-st.fp[1][0],st.fp[0][2]-st.fp[1][2]);J.drop=Math.max(J.drop,Math.min(.08,Math.max(0,spr-.42*G3C.PS)*.1)*ikw)}
 else st.ikOn=0;
 if(st.mode===2&&sp>.3){/* backpedal: short quick steps, weight a touch back, arms out for balance */const B=clamp(.06+.1*sp,.06,.5);J.tl=B*s;J.tr=-B*s;J.kl=.2+(.25+.6*r)*Math.max(0,-c)**1.3;J.kr=.2+(.25+.6*r)*Math.max(0,c)**1.3;J.al=-.3*B*s-.12;J.ar=.3*B*s-.12;J.el=J.er=.75;J.ab=.28;J.lean=.02;J.tw=s*.06;J.lift=Math.abs(c)*.03*r;J.drop=.06}
 else if(st.mode===1&&sp>.3){/* side shuffle: feet apart, together, apart; hips half open to the run */const k=Math.max(0,s),q=Math.max(0,-s),lead=st.sd>0;J.tl=J.tr=-.08;J.tlr=.1+(lead?.32*k:.1*q);J.trr=.1+(lead?.1*q:.32*k);J.kl=.35+.35*(lead?k:q);J.kr=.35+.35*(lead?q:k);J.ab=.42;J.al=J.ar=-.2;J.el=J.er=.7;J.lean=.12;J.tw=st.sd*.18;J.lift=Math.abs(s)*.035*r;J.drop=.09}
 if(p.walk&&M.intro&&sp>.3){/* walk-out: upright, shorter knee lift, relaxed arms */const W=A*.85;J.tl=-W*s;J.tr=W*s;J.kl=.08+.55*Math.max(0,c)**1.5;J.kr=.08+.55*Math.max(0,-c)**1.5;J.el=J.er=.22;J.lean=.03;J.tw=-s*.08;J.lift=Math.abs(c)*.018;J.hp=.02}
 if(sp<.3){const t=now*.0021+p.k*3;J.tw=Math.sin(t)*.05;J.al=.06+Math.sin(t*1.3)*.03;J.ar=.06-Math.sin(t*1.3)*.03;J.el=.25;J.er=.25;J.tl=-.04;J.tr=.04;J.kl=J.kr=.1;J.lift=Math.sin(now*.003+p.k)*.006}
 /* head follows the ball */
 if(!pose||pose==='trap'){let hy=toBall-st.yaw;hy=Math.atan2(Math.sin(hy),Math.cos(hy));J.hy=clamp(hy,-1.1,1.1)*.8;/* now and then a look over the shoulder: who is behind me? */if(M.e2&&!p.ref&&!gk&&p!==M.carrier&&!M.intro&&!M.hq&&sp<5){const T=4.6+p.k%5*.9,g=(now/1000+p.k*1.7)%T;if(g<.95){const w=Math.sin(Math.PI*g/.95),q=w*w*(3-2*w),n=Math.floor((now/1000+p.k*1.7)/T);J.hy+=(((n+p.k)%2?1:-1)*1.02-J.hy)*q}}J.hp=p===M.carrier?.32:.1;
  /* on the ball with time on his hands: he lifts his head and looks for somebody, then down at the ball again */
  if(live&&p===M.carrier&&!gk&&M.e2.own===p&&!M.rep){const pr=e2Press(p),T=1.25,g=(M.e2.t-(p.e.got||0)-.28)%T;if(g>0&&g<.62&&pr<.75){const w=Math.sin(Math.PI*g/.62),q=w*w*(3-2*w)*(1-pr*.6),C=e2Hu(p)?e2CtlOf(p.side):null,t=C&&C.tgp&&!C.tgp.gone?C.tgp:null,a0=t?Math.atan2((t.x-p.x)*68,(t.y-p.y)*105):p.side?0:Math.PI,a=Math.atan2(Math.sin(a0-st.yaw),Math.cos(a0-st.yaw));J.hp+=(-.10-J.hp)*q;J.hy+=(clamp(a,-1,1)*.85-J.hy)*q}}
  /* eyes on the ball: up when it is in the air, over the shoulder as far as a neck goes, and never a snap from one shoulder to the other */
  if(live&&!M.intro){if(Math.abs(hy)>2.4&&st.hy)J.hy=Math.sign(st.hy)*.88*clamp((3.3-Math.abs(hy))/.9,0,1);J.hp-=clamp(Math.atan2(b.z*3.2-2,Math.max(3,bd)),0,.7);const w=1-Math.exp(-elapsed/110);J.hy=st.hy=(st.hy||0)+(J.hy-(st.hy||0))*w;J.hp=st.hpp=st.hpp==null?J.hp:st.hpp+(J.hp-st.hpp)*w}}
 else st.hy=J.hy
 const crouch=d=>{J.drop=Math.max(J.drop,d)},E0=v=>v*v*(3-2*v);
 if(!pose&&!p.ref){if(r<.35&&bd<16&&!gk)crouch(.06*(1-r/.35));const ca=M.carrier;
  if(ca&&ca.side!==p.side&&!gk&&bd<7&&r<.7){crouch(.11);J.ab=.6;J.al=-.12;J.ar=-.12;J.el=J.er=.45;J.lean+=.05}
  /* waiting for a pass: knees bent, arms out, the chest half turned towards where he is going */
  if(live&&!gk&&ca!==p&&p.e.rcv&&M.e2.t-(p.e.rcT||0)<.12&&!M.rep){const k=E0(p.e.rcv)*(1-.6*r);crouch(.085*k);J.ab+=(.62-J.ab)*k*.8;J.al+=(-.16-J.al)*k*.6;J.ar+=(-.16-J.ar)*k*.6;J.el+=(.6-J.el)*k*.6;J.er+=(.6-J.er)*k*.6;const g=Math.atan2((34-p.x*68)*.4,(p.side?105:0)-p.y*105)-st.yaw,a=Math.atan2(Math.sin(g),Math.cos(g));J.tw+=clamp(a,-1,1)*.26*k;J.lean+=(.10-J.lean)*k*.5}
  if(ca===p&&!gk){let o=null,od=2.6;for(const q of M.pl){if(q.side===p.side||q.gone)continue;const d2=hyp3((q.x-p.x)*68,(q.y-p.y)*105);if(d2<od){od=d2;o=q}}if(o){const lx=(o.x-p.x)*68*Math.cos(st.yaw)-(o.y-p.y)*105*Math.sin(st.yaw);const near=clamp((2.6-od)/.65,0,1),arm=near*clamp(Math.abs(lx)/Math.min(.4,od*.6+.001),0,1);
   if(lx>0){J.abL=.9*arm;J.al+=(-.35-J.al)*arm;J.el+=(.3-J.el)*arm}
   else{J.abR=.9*arm;J.ar+=(-.35-J.ar)*arm;J.er+=(.3-J.er)*arm}
   crouch(.05*near)}}
  if(p.turnT&&now-p.turnT<260){const k=1-(now-p.turnT)/260;crouch(.12*k);J.lean+=.1*k}
  if(gk&&r<.3&&bd<30)crouch(.1)}
 const E=v=>v*v*(3-2*v),bump=(a,b)=>u<a||u>b?0:Math.sin(Math.PI*(u-a)/(b-a));
 switch(pose){
  case'kick':case'trap':if(vr==='heel'){g3Heel(J,p,u);break}g3Touch(J,p,u,pose==='trap',vr);
   if(pose==='trap'&&vr){const k=Math.sin(Math.PI*Math.min(1,u*1.1)),R=((st.kd)||dd)>=0;if(vr===1){/* the sole on top of the ball */J[R?'tr':'tl']+=(-1.02-J[R?'tr':'tl'])*k;J[R?'kr':'kl']+=(1.02-J[R?'kr':'kl'])*k;J[R?'fur':'ful']=-.45*k;J.lean=.04;J.abL=J.abR=.5*k;J.hp=.45}else if(vr===3){/* hips open, the far boot turned out to meet it and draw it across */const e=(p.pt||0)/(p.pd||1),q=Math.sin(Math.PI*Math.min(1,e*1.25));J[R?'trr':'tlr']+=.42*q;J[R?'tlr':'trr']+=.10*q;J.tw+=(R?-1:1)*.34*q;J.roll+=(R?1:-1)*.12*q;J.abL=Math.max(J.abL,.75*q);J.abR=Math.max(J.abR,.75*q);J.drop=Math.max(J.drop,.09*q);J.hp=.4}else{/* the outside of the boot, leaning the way he will go */J[R?'trr':'tlr']+=.34*k;J.roll+=(R?-1:1)*.16*k;J.tw+=(R?-1:1)*.22*k}}
   break;
  case'body':{const k=Math.sin(Math.PI*u),fake=dd*Math.sin(2*Math.PI*u)*k;
   J.roll=.39*fake;J.tw=-.46*fake;J.hy=-.48*fake;J.ab=.19+.42*k;
   J.al=-.24*fake;J.ar=.24*fake;crouch(.14*k);break}
  case'drag':{const k=Math.sin(Math.PI*u);J.lean=.12+.18*k;J.hp=.45*k;
   J.tw=dd*.36*k;J.ab=.17+.38*k;crouch(.10*k);break}
  case'stepover':{const q=(u*2)%1,side=u<.5?dd:-dd,k=Math.sin(Math.PI*q);if(side>0){J.tl=-.55*k;J.kl=.9*k;J.abL=.45*k}else{J.tr=-.55*k;J.kr=.9*k;J.abR=.45*k}J.roll=side*.14*k;J.ab=.45;crouch(.08);J.hp=.4;break}
  case'skill':{J.roll=dd*.22*Math.sin(Math.PI*u*2);J.tw=dd*.3*Math.sin(Math.PI*u);crouch(.07);J.ab=.4;J.tr=-.3*Math.sin(Math.PI*u);J.kr=.5*Math.sin(Math.PI*u);break}
  case'spin':{J.yaw+=st.spn=dd*Math.PI*2*(.5*u+.5*E(u));crouch(.1);J.ab=.5;J.hp=.4;break}
  case'jump':case'header':case'nod':g3Aerial(J,u,dd,pose,!p.ref&&hasPS(P[p.id],'aer')?1:0);break;
  case'chest':{const k=Math.sin(Math.PI*u);J.lean=-.38*k;J.ab=.9*k;J.al=J.ar=-.2*k;J.el=J.er=.6;J.hp=.6*k;crouch(.06*k);break}
  case'slide':case'fall':if(pose==='slide'&&vr>0)g3Slide(J,u,dd,vr);else g3GroundAction(J,u,dd,pose==='slide');break;
  case'barge':{const k=Math.sin(Math.PI*u);J.roll=dd*.32*k;dd>0?J.abR=.6*k:J.abL=.6*k;J.lean+=.12*k;break}
  case'lunge':if(vr)g3Tackle(J,u,dd,vr);else{const k=Math.sin(Math.PI*u);J.roll=dd*.45*k;crouch(.22*k);/* one leg out for the ball, the other stays behind and carries him */if(dd>0){J.tr=-.9*k;J.trr=.5*k;J.kr=.2;J.tl+=(.45-J.tl)*k;J.kl+=(.6-J.kl)*k}else{J.tl=-.9*k;J.tlr=.5*k;J.kl=.2;J.tr+=(.45-J.tr)*k;J.kr+=(.6-J.kr)*k}J.ab=.6*k;J.groundAction=true;J.gw=k}break;
  case'low':case'reach':{/* the recording does the rest */const k=E(Math.min(1,u*4))*(1-g3Ramp(u,.7,1));crouch((pose==='low'?.34:.16)*k);J.lean=.35*k;J.al=J.ar=-.7*k;J.el=J.er=.3;break}
  case'catch':{/* hands out to meet it, give with it and fold it in to the chest */const h=.355,k=E(Math.min(1,u/.26)),w=g3Ramp(u,h,h+.24);J.al=J.ar=(-1.32*(1-w)-.92*w)*k;J.el=J.er=.42*(1-w)+1.42*w;J.ab=.03;J.grip=.20*(1-w)+.27*w;J.lean=.16*k*(1-w)+.13*w;crouch(.13*k*(1-g3Ramp(u,.7,1)));J.tlr=J.trr=.07*k;J.hp=.10;break}
  case'dive':{/* he goes for the ball where it is: along the ground for a low one, up for a high one */const bz=M.ball.z*3.2,ny=Math.abs(M.ball.y-p.y)*105;if(st.action!=='dive'||u<.03||st.dvl==null)st.dvl=ny<26?1-g3Ramp(bz,.45,1.25):0;else if(u<.34&&ny<9&&ny>.4)st.dvl+=((1-g3Ramp(bz,.45,1.25))-st.dvl)*Math.min(1,elapsed/90);g3Dive(J,u,dd,hasPS(P[p.id],'far')?1:0,st.dvl);break}
  case'celeb':{const t=now*.012+p.k;J.lift=Math.abs(Math.sin(t))*.22;J.al=-2.7;J.ar=-2.5;J.ab=.55;J.el=J.er=.2;J.kl=J.kr=.3+.5*Math.abs(Math.cos(t));J.lean=-.1;J.hp=-.35;break}
  case'cheer':{/* the run first, then a proper celebration once he has stopped. The legs keep running or stay planted by themselves */
   if(st.action!=='cheer')st.chT=0;const T=(p.pt||0)/1000,k=E(Math.min(1,T/.28)),rn=E(clamp((sp-1.3)/2,0,1)),v=dd;if(sp<1.6)st.chT+=elapsed/1000;const ts=st.chT||0,in2=E(Math.min(1,ts/.4));
   const to=(o,w)=>{for(const n in o)J[n]+=(o[n]-J[n])*w};
   if(rn>0){/* on the move */
    if(v===1)to({al:-.06,ar:-.06,ab:1.4+.05*Math.sin(T*9),el:.14,er:.14,roll:.24*Math.sin(T*3.1),lean:.12,hp:-.16},k*rn);
    else if(v===2)to({ar:-2.95+.12*Math.sin(T*10),er:.12,abR:-.02,hp:-.2,tw:-.12},k*rn);
    else to({al:-.25,ar:-.25,ab:1.12+.3*Math.sin(T*4.4),el:.6,er:.6,hp:-.22,lean:.08},k*rn)}
   const w=k*(1-rn)*in2;
   if(v===1){/* takes in the applause: arms open low, then lifted slowly to the stand */
    const up=E(clamp((ts-.7)/1.1,0,1)),b=Math.sin(ts*2.3);to({al:-.4+.22*up,ar:-.4+.22*up,ab:.55+.62*up+.05*b,abL:.05*Math.sin(ts*1.7),abR:.05*Math.sin(ts*1.7+2),el:.55-.2*up,er:.55-.2*up,lean:-.1-.09*up,hp:-.16-.2*up,tw:.17*Math.sin(ts*1.3),roll:.05*Math.sin(ts*1.3+.6),hy:.35*Math.sin(ts*1.1)},w);J.tuckL=J.tuckR=-(.2+.62*up+.06*b)*w;J.hipRoll=.05*Math.sin(ts*1.3)*w}
   else if(v===2){/* two leaps with the fist, then the roar */
    const c=ts/.92,n=Math.floor(c),x=c-n;
    if(n<2){const dip=Math.sin(Math.PI*clamp(x/.26,0,1)),fly=x>.2&&x<.7?Math.sin(Math.PI*(x-.2)/.5):0,rise=E(clamp((x-.12)/.2,0,1))*(1-E(clamp((x-.62)/.3,0,1))),land=x>.68?Math.sin(Math.PI*(x-.68)/.32):0;
     to({ar:.55*dip-2.95*rise,er:1.35-1.15*rise,abR:.08,al:-.55-.5*rise,el:1.75,abL:.16,lean:.2*dip-.12*rise+.16*land,hp:-.3*rise+.05,tw:-.22*dip+.25*rise,roll:0,ab:.1},w);
     if(w>.5){J.ikw=0;J.groundAction=1;J.air=.36*fly*w;J.lift=0;J.tl=-.35*dip-1.02*rise-.3*land;J.kl=.75*dip+1.45*rise+.62*land;J.tr=-.35*dip+.12*rise-.28*land;J.kr=.72*dip+.32*rise+.58*land;J.ful=.35*rise;J.fur=.55*rise;J.tlr=J.trr=.07}}
    else{const y=ts-1.84,g=E(Math.min(1,y/.22)),z=Math.sin(y*30)*.02*Math.exp(-y);to({al:-.42+z,ar:-.42-z,ab:.42,el:1.62,er:1.62,lean:.24*g+z,hp:-.36,tw:.14*Math.sin(y*2.6),roll:.05*Math.sin(y*2.6)},w);crouch(.12*g)}}
   else{/* both arms to the crowd, urging them on */
    const b=.5+.5*Math.sin(ts*6.2),e=.5+.5*Math.sin(ts*6.2-.9);to({al:-.22,ar:-.22,ab:1.95-.55*b,el:.2+.25*e,er:.2+.25*e,lean:-.1+.07*b,hp:-.3,tw:.22*Math.sin(ts*1.55),roll:.07*Math.sin(ts*3.1),hy:.2*Math.sin(ts*1.55)},w);J.tuckL=J.tuckR=-(.62-.5*e)*w;J.hipRoll=.06*Math.sin(ts*3.1)*w;crouch(.1*b*w)}
   break}
  case'kneeslide':{/* down on both knees, leaning back, arms thrown out and then up to the stand; one knee up as he rises */
   const T=(p.pt||0)/1000,L=(p.pd||1)/1000,k=E(Math.min(1,T/.2))*(1-E(clamp((T-L+.3)/.3,0,1))),up=E(clamp((T-.3)/.45,0,1)),w=Math.sin(T*7)*.06*up,m=(a,b)=>a+(b-a)*k;
   /* hips just behind the knees, shins flat on the grass; the rig puts the knees on the ground */J.drop=m(J.drop,0);J.tl=m(J.tl,-.34);J.tr=m(J.tr,-.42);J.kl=m(J.kl,1.88);J.kr=m(J.kr,1.96);J.tlr=J.trr=.13*k;J.lean=m(J.lean,-.3-.14*up);J.al=m(J.al,-.5-2.05*up+w);J.ar=m(J.ar,-.5-2.05*up-w);J.ab=m(J.ab,1.25-.5*up);J.el=m(J.el,.15);J.er=m(J.er,.15);J.hp=m(J.hp,-.35-.15*up);J.lift*=1-k;J.ful=J.fur=2.2*k;J.groundAction=1;break}
  case'huddle':{/* arms round each other, first leaning in over him, then all jumping together. dd 2: the man in the middle, fists in the air */
   const T=(p.pt||0)/1000,k=E(Math.min(1,T/.3)),me=dd===2,j=E(clamp((T-(me?.15:.7))/.5,0,1)),q=now*.0098+(p.k%3)*.22,hop=Math.max(0,Math.sin(q)),dip=Math.max(0,-Math.sin(q)),m=(a,b)=>a+(b-a)*k;
   if(me){J.al=m(J.al,-2.75+.25*hop);J.ar=m(J.ar,-2.6+.3*hop);J.ab=m(J.ab,-.30);J.el=m(J.el,.35);J.er=m(J.er,.3);J.lean=m(J.lean,-.06);J.hp=m(J.hp,-.2)}
   else{const s1=p.slot%2?1:-1;J.al=m(J.al,-1.2+(s1>0?-1.5*j:0));J.ar=m(J.ar,-1.2+(s1<0?-1.5*j:0));J.ab=m(J.ab,.62);J.el=m(J.el,s1>0?.85-.55*j:.85);J.er=m(J.er,s1<0?.85-.55*j:.85);J.lean=m(J.lean,.34-.2*j);J.hp=m(J.hp,.25-.3*j)}
   J.ikw=0;J.groundAction=1;J.lift=0;J.air=.2*hop*j;const c1=(.10+.34*dip)*j+.08*k;J.tl=J.tr=-c1;J.kl=J.kr=2*c1+.35*hop*j;J.ful=J.fur=.35*hop*j;J.tlr=J.trr=.1;J.drop=Math.max(J.drop,.045*dip*j);break}
  case'dejected':case'rue':{const k=E(Math.min(1,u*4));J.al=J.ar=-2.3*k;J.ab=1.05*k;J.el=J.er=2.1*k;J.hp=pose==='rue'?-.45*k:.45*k;J.lean=pose==='rue'?-.08:.12;break}
  case'card':{J.ar=-3.05*E(Math.min(1,u*3));J.abR=.12;J.er=0;J.al=.1;J.hp=-.1;break}
  case'hold':g3KeeperGrip(J,p,u,false);break
  case'trophy':{/* the cup by its handles: held in front of the belt, then up over the head. p.lift is how far it has come */const k=E(Math.min(1,(p.pt||0)/260)),L=p.lift||0,w=E(L),b=Math.sin(now*.0052)*w,m=(a,q)=>a+(q-a)*k;const mid=Math.sin(Math.PI*w);
   J.al=J.ar=m(J.al,-.62-2.34*w+.05*b);J.el=J.er=m(J.el,1.02-.72*w+.62*mid-.05*b);J.ab=m(J.ab,.04+.02*w);J.abL=J.abR=0;J.lean=m(J.lean,.05-.17*w);J.hp=m(J.hp,.16-.52*w);J.tw=.05*b;J.roll=.03*Math.sin(now*.0031)*w;crouch(.10*(1-w)*k*(L>0&&L<.3?1:0)+.05*Math.max(0,b));break}
  case'throw':g3KeeperGrip(J,p,u,true);break
  case'throwin':{/* ball lifted over the head, body arched back like a bow, whipped through off the front foot, arms following the ball */
   if(st.action!=='throwin')st.thT=0;st.thT+=elapsed;const a=E(Math.min(1,st.thT/300)),c=g3Ramp(u,.04,.36),q=g3Ramp(u,.36,.53),f=g3Ramp(u,.53,.70),o=g3Ramp(u,.74,1),sway=Math.sin(now*.0024+p.k)*(1-c);
   /* upper arm, spread, elbow, forearm turned in: solved so both hands sit on the ball */
   const K=[[-.85,.1,1.35,.29],[-2.99,-.49,1.66,.93],[-3.19,-.43,1.92,.63],[-2.86,-.05,.02,.3],[-1.35,.12,.18,0],[-.12,.12,.35,0]],w=[a,c,q,f,o],m=K[0].slice();for(let n=0;n<5;n++)for(let z=0;z<4;z++)m[z]+=(K[n+1][z]-m[z])*w[n];
   J.al=J.ar=m[0];J.ab=m[1];J.el=J.er=m[2];J.tuckL=J.tuckR=m[3];
   J.lean=.03+.03*sway-.4*c*(1-q)+.16*q*(1-o)+.3*f*(1-o);J.hp=-.1-.22*c*(1-q)+.12*f;J.tw=.05*sway;J.roll=0;J.lift=0;
   J.tl=-.2-.12*c*(1-q)-.16*q*(1-o);J.kl=.16+.18*c*(1-q)+.26*q*(1-o);J.tr=.24+.05*c+.2*q*(1-o)-.1*o;J.kr=.2+.34*c*(1-q)+.22*q*(1-o);J.fur=.2*c+.42*q*(1-o);J.tlr=J.trr=.05;J.groundAction=1;break}
  /* keeper: a high catch with a knee up, a low scoop, a fingertip save over the bar and a kick from the hands */
  case'catchHigh':{/* up only as far as the ball is: from in front of his face to a full jump */if(M.carrier!==p||st.chz==null||p.pt<30)st.chz=g3Ramp(b.z*3.2,1.55,2.5);const hz=st.chz,k=Math.sin(Math.PI*Math.min(1,u*1.25)),w=g3Ramp(u,.5,.85);J.lift=(.05+.31*hz)*k;J.al=J.ar=-(1.75+1.1*hz)*Math.min(1,u*4)*(1-w)-.95*w;J.el=J.er=.35*(1-w)+1.3*w;J.ab=.22;J.lean=-.12*k+.1*w;J.tl=-(.15+.40*hz)*k;J.kl=(.3+.8*hz)*k;J.tr=.05;J.kr=.25*k;J.hp=-.45*hz*(1-w)+.1*w;break}
  case'scoop':{const k=g3Ramp(u,0,.25)*(1-g3Ramp(u,.7,1));J.groundAction=true;crouch(.3*k);J.drop=.3*k;J.lean=.48*k;J.al=J.ar=-.7*k-.25;J.el=J.er=.35+.9*g3Ramp(u,.45,.75);J.ab=.12;J.tl=-.15*k;J.kl=1.45*k;J.tr=.25*k;J.kr=.7*k;J.hp=.45*k;break}
  case'tip':{const t=clamp(u/.8,0,1),f=4*t*(1-t),s1=dd>=0;J.lift=.48*f;J.lean=-.38*f;J.roll=-dd*.22*f;J.hp=-.5*f;
   if(s1){J.ar=-3.05*Math.min(1,u*5);J.er=.08;J.al=-1.25*f;J.el=.6}else{J.al=-3.05*Math.min(1,u*5);J.el=.08;J.ar=-1.25*f;J.er=.6}J.abL=J.abR=.25;J.tl=-.35*f;J.kl=.75*f;J.tr=.1;J.kr=.35*f;break}
  case'punt':{const r=g3Ramp(u,.22,.42),sw=g3Ramp(u,.3,.55),fo=g3Ramp(u,.55,.85);J.al=J.ar=-1.05*(1-r)-.55*r;J.el=J.er=.65*(1-r)+.2*r;J.abL=J.abR=.15+.55*r;
   J.tr=.45*g3Ramp(u,0,.3)*(1-sw)-1.75*sw+.6*fo;J.kr=1.25*g3Ramp(u,0,.3)*(1-sw)+.1;J.lean=.12*(1-sw)-.2*sw*(1-fo);J.hp=.25;J.tl=-.05;J.kl=.2;J.lift=.06*sw*(1-fo);break}
  case'ready':{crouch(.26);J.ab=.55;J.al=J.ar=-.55;J.el=J.er=.7;J.lean=.3;J.lift=Math.abs(Math.sin(now*.012))*.03;J.hp=.05;J.tl=J.tr=-.05;J.tlr=J.trr=.12;break}
  /* first touches off the thigh, a volley swung through side-on, an overhead kick and a keeper spreading himself */
  case'thigh':{const k=Math.sin(Math.PI*u),a=p.air?Math.acos(clamp((1.0-p.air[2]/G3C.PS)/.25,.12,.8)):1.15;/* the thigh as high as the ball */if(dd>=0){J.tr=-a*k;J.kr=(a+.15)*k}else{J.tl=-a*k;J.kl=(a+.15)*k}J.ab=.35;J.al=J.ar=-.35*k;J.hp=.55*k;crouch(.04);break}
  case'volley':{const w=u<.4?E(u/.4):1,f=u<.4?0:E(Math.min(1,(u-.4)/.25));J.roll=-dd*.42*w;J.lean=-.12*w;J.tw=dd*(.5*w-1.1*f);
   if(dd>=0){J.trr=(.9*w)*(1-f*.3);J.tr=.6*w-1.75*f;J.kr=1.4*w*(1-f)+.1;J.tl=-.1;J.kl=.25}else{J.tlr=.9*w*(1-f*.3);J.tl=.6*w-1.75*f;J.kl=1.4*w*(1-f)+.1;J.tr=-.1;J.kr=.25}
   J.abL=J.abR=.7*w;J.al=J.ar=-.4;J.hp=.35;break}
  case'bicycle':{/* turns over about his own hips, lands on his back and gets up again */const k=E(Math.min(1,u/.3))*(1-g3Ramp(u,.68,1)),f=u<.35?0:Math.min(1,(u-.35)/.3),dn=u>.6?E((u-.6)/.4):0;J.bp=-1.5*k;J.lift=0;J.piv=.9;J.groundAction=true;J.air=.8*Math.sin(Math.PI*Math.min(1,u*1.7))+(p.air?(p.air[2]-1.6)*airNear(p):0);
   J.tl=(-1.9*f+.4)*(1-dn)-.9*dn*k;J.kl=.2+1.1*dn*k;J.tr=(.5-.9*(1-f))*(1-dn)-.6*dn*k;J.kr=1.2*(1-f)*(1-dn)+1*dn*k;J.al=J.ar=.9*k;J.ab=1.1*k;J.el=J.er=.2;J.hp=.4;break}
  case'spread':{const k=E(Math.min(1,u*5))*(1-g3Ramp(u,.78,1));crouch(.18*k);J.drop=.33*k;J.tl=-.05;J.tr=-.05;J.tlr=J.trr=.75*k;J.kl=J.kr=.35*k;J.al=J.ar=-.55*k;J.abL=J.abR=1.15*k;J.el=J.er=.1;J.lean=.15*k;J.hp=-.1;break}
  /* protests, encouragement and organising */
  case'appeal':{const k=E(Math.min(1,u*5))*(u>.85?1-(u-.85)/.15:1);J.al=J.ar=-.75*k;J.abL=J.abR=.95*k;J.el=J.er=.35*k;J.hp=-.25*k;J.lean=-.06*k;J.tw=.12*Math.sin(u*9)*k;break}
  case'clap':{const k=E(Math.min(1,u*5)),c=Math.abs(Math.sin(now*.016+p.k));J.al=J.ar=-1.25*k;J.el=J.er=(1.05+.45*c)*k;J.abL=J.abR=(.05+.22*c)*k;J.hp=-.05;break}
  case'point':{const k=E(Math.min(1,u*4))*(u>.8?1-(u-.8)/.2:1);if(dd>=0){J.ar=-1.75*k;J.er=.05;J.abR=.25*k}else{J.al=-1.75*k;J.el=.05;J.abL=.25*k}J.tw=dd*.25*k;J.hp=-.1*k;break}
  case'fist':{const k=E(Math.min(1,u*4)),t=Math.sin(now*.02+p.k);J.ar=(-1.9-.7*Math.max(0,t))*k;J.er=(1.6-.5*Math.max(0,t))*k;J.abR=.35*k;J.al=-.3*k;J.el=.6*k;J.hp=-.3*k;J.lean=-.08*k;crouch(.05*k);break}
  case'punch':{const k=Math.sin(Math.PI*Math.min(1,u*1.4));J.lift=.38*k;J.al=J.ar=-3*Math.min(1,u*5);J.el=J.er=.15;J.ab=.12;J.kl=.9*k;J.kr=.5*k;J.tl=-.3*k;J.lean=-.15*k;J.hp=-.4*k;if(u<.1)crouch(.15);break}
  case'stagger':if(vr){const k=Math.sin(Math.PI*u),k2=Math.sin(Math.PI*Math.min(1,u*1.25));
   if(vr===1){/* up and over the sliding man */J.lift=.20*k2;J.tl=dd>0?-1.25*k2:-.55*k2;J.kl=dd>0?1.45*k2:1.75*k2;J.tr=dd>0?-.55*k2:-1.25*k2;J.kr=dd>0?1.75*k2:1.45*k2;J.lean=.24*k2;J.abL=J.abR=.85*k2;J.al=J.ar=-.35*k2;J.el=J.er=.45;J.hp=.35*k2}
   else if(vr===2){/* pushed from behind: head first, chasing his own feet with his arms going round */const w=Math.sin(u*11);J.lean=.66*k;J.drop=Math.max(J.drop,.10*k);J.al=-.75*k+.75*w*k;J.ar=-.75*k-.75*w*k;J.abL=J.abR=.55*k;J.el=J.er=.4;J.hp=-.25*k;J.roll=dd*.10*w*k}
   else{/* spun half round by a shoulder, finds his feet and turns back */const w=Math.sin(Math.PI*Math.pow(u,.7));J.yaw+=dd*1.25*w;J.roll=-dd*.26*k;J.lean=.10*k;J.abL=J.abR=.95*k;J.al=dd*.5*k;J.ar=-dd*.5*k;J.el=J.er=.35;J.hy=-dd*.7*w;crouch(.13*k)}
   break}else{
   const k=Math.sin(Math.PI*Math.sqrt(u)),step=Math.sin(Math.PI*u);
   J.roll=-dd*.22*k;J.lean=-.18*k+.13*step;J.ab=.66*k;crouch(.14*k);
   if(dd>0){J.tlr+=.28*step;J.tl-=.34*step;J.kl+=.24*step}
   else{J.trr+=.28*step;J.tr-=.34*step;J.kr+=.24*step}
   break}
 }
 const hb=gk&&M.carrier===p&&!M.gkb&&(pose==='hold'||pose==='throw'||pose==='catchHigh'||pose==='scoop'||pose==='catch'||pose==='low'||pose==='punt'&&u<.19||
  live&&!M.rep&&M.e2.dead&&M.e2.dead.gkh&&M.e2.dead.taker===p||
  (!live&&!pose&&(p.side?p.y:1-p.y)<.165&&p.x>.2&&p.x<.8));
 p._hb=hb||M.held===p;
 if(p._hb&&pose!=='hold'&&pose!=='throw'&&pose!=='throwin'&&pose!=='dive'&&pose!=='catchHigh'&&pose!=='scoop'&&pose!=='catch'&&pose!=='low'&&pose!=='punt'){/* hugged to the chest while he walks or runs with it */J.al=-.16;J.ar=-.30;J.el=J.er=1.62;J.ab=.20;J.tuckL=J.tuckR=.42;J.abL=J.abR=0}
 if(touch)J.ikw*=1-J.plantWeight;st.pwl=pose==='trap'?J.plantWeight||0:0;
 if(!st.mode&&!p.walk&&!p._ikOff&&sp>1.9&&(!pose||J.plant||pose==='cheer')){
  // Blend out as the support leg takes the weight of a shot or first touch.
  const w=(1-ikw)*(1-(J.plantWeight||0))*E(clamp((sp-1.9)/1.3,0,1));
  J.runWeight=w;J.cycle=ph/(2*Math.PI)-.5;J.pace=r;
  J.step=strideLength(sp,live?p.drive:0,live?p.cut:0)*st.rat/G3C.PS;
  J.stance=Math.min(.21,.28/J.step);
  J.drop+=(Math.max(J.drop,.075+.015*r)-J.drop)*w;
  J.lift+=((.032+.035*r)*s*s-J.lift)*w;
  // Shoulders counter the pelvis. Drive the elbows back during sprinting.
  const pump=w*(.12+.19*r);
  J.al+=pump*s*(1-J.abL);J.ar-=pump*s*(1-J.abR);J.tw+=(.15*s-J.tw)*w;
  // Pelvis leads the stride, shoulders counter-rotate. Fade out near a planted kick.
  J.hipYaw=-.105*s*w;J.hipRoll=.035*c*w;
  J.roll+=.04*c*w;J.el+=.13*c*w;J.er-=.13*c*w;
 }
 J.jb={lean:J.lean,roll:J.roll,tw:J.tw};
 /* eyes first, then the shoulders, and the hips last */
 {const lead=live&&!lock&&!gk&&(!pose||pose==='trap')&&!p.walk?clamp(dyw,-1.6,1.6)*g3Ramp(Math.abs(dyw),.15,.7):0;st.ld=(st.ld||0)+(lead-(st.ld||0))*(1-Math.exp(-elapsed/70));if(Math.abs(st.ld)>.01){J.tw+=.24*st.ld;J.hy=clamp(J.hy+.30*st.ld,-1.15,1.15);J.drop+=.035*Math.min(1,Math.abs(st.ld))}}
 if(live&&!pose&&!p.walk&&!p._hb&&!gk)g3Balance(J,p,sp,s,st.mode);else st.kneeLoad=0;
 /* off balance: his arms go out, he tips over to one side and back again and catches himself with his feet, still running */
 if(wob){const k=Math.sin(Math.PI*Math.min(1,u*1.12)),w=Math.sin(u*7.5)*(1-u);J.roll-=dd*(.34*k*(1-u)+.10*w);J.lean+=.30*k;J.tw+=dd*.26*w;J.drop+=.10*k;J.abL=Math.max(J.abL,(dd>0?.95:.55)*k);J.abR=Math.max(J.abR,(dd>0?.55:.95)*k);J.al=J.al*(1-k)+(-.35+.75*w)*k;J.ar=J.ar*(1-k)+(-.35-.75*w)*k;J.el=J.er=J.el*(1-k)+.45*k;J.tuckL=J.tuckR=0}
 /* a feint: the shoulder goes down on the side he pretends to go (Skills.mjs) */if(p.dip&&p.look!=null&&!pose){J.roll+=.40*p.dip;J.tw-=.38*p.dip;J.hy=(J.hy||0)-.18*p.dip;J.ab+=.22*Math.abs(p.dip);J.drop=Math.max(J.drop||0,.05*Math.abs(p.dip))}
 if(live&&p===M.carrier&&!gk&&!p.walk)g3Carry(p,J,u,dd,b);
 if(live&&!p.walk&&!p._hb&&(!pose||pose==='lunge'||pose==='barge'||pose==='stagger')){
  g3Contact(p,J);
  if(!gk&&!wob)g3Duel(p,J);
 }
 if(J.plant){
  if(st.supportPose!==pose||st.supportTime>p.pt||st.supportSide!==J.plant){
   const w=.135*J.plant;
   st.support=[p.x*68+w*Math.cos(J.yaw),p.y*105-w*Math.sin(J.yaw)];
  }
  st.supportPose=pose;st.supportTime=p.pt;st.supportSide=J.plant;
 }else st.supportPose=null;
 if(live&&!p.walk)g3Recover(st,J,p,elapsed,now,!!M.rep);
 if(MVLIB){if(pose==='kick'){/* where the ball is when he strikes it. It runs along with him until then, so he follows it with his foot and does not aim for where it was when he drew back */const kb=[b.x*68,b.y*105];if(st.kpt==null||p.pt<st.kpt||p.pt<=(p.kickTo?.hit??105)+4&&st.kb&&hyp3(kb[0]-st.kb[0],kb[1]-st.kb[1])<.6)st.kb=kb;if(p.kickTo?.contact)st.kb=p.kickTo.contact;st.kpt=p.pt}else st.kpt=null;mvPlan(p,st,J,u,sp,pose,now,ph);
  /* he keeps the ball and skips over the leg that came sliding in */
  if(!pose&&J.mv&&J.mv.gait!=null&&sp>1.5){if(st.hpT==null&&M.carrier===p&&!(now-st.hpE<900))for(const q of M.pl)if(q.side!==p.side&&q.pose==='slide'&&(q.pt||0)<(q.pd||900)*.55&&hyp3((q.x-p.x)*68,(q.y-p.y)*105)<1.7){st.hpT=0;st.hpE=now;break}
   if(st.hpT!=null){st.hpT+=st.mvdt/.36;if(st.hpT>=1)st.hpT=null;else{const w=Math.sin(Math.PI*st.hpT),Q=J.mv.q;J.mv.y+=.17*w;for(const j of[9,12])mvTilt(Q,j,-.55*w);for(const j of[10,13])mvTilt(Q,j,.75*w);J.mv.hop=w}}}else st.hpT=null;
  if(J.mv&&J.mv.floor){J.bp=J.br=0}}
 return J}
function g3Feet(p,st,J,dt,sp,mx,mz){const PS=G3C.PS,yaw=st.yaw,cx=p.x*68,cz=p.y*105,lx=Math.cos(yaw),lz=-Math.sin(yaw),T=clamp(.42-.035*sp,.16,.42)*(st.trpT>0?.58:1)/* after a touch the foot comes back in one quick step */,ds=Math.min(.05,dt/1000),hw=(p.pose==='cheer'?.1+.085*clamp(1.5-sp*.5,0,1):.1+(.058+(st.al||0)*(p.slot===0&&!p.ref?.06:.03))*clamp(1.5-sp,0,1))*PS,/* a man celebrating stands wide */
  /* f: share of a stride spent ahead of the hip; .5 = walking (one foot always down), lower = running (a flight phase between steps) */
  f=.5-.15*clamp((sp-2.5)/2.5,0,1),ideal=i=>{const sx=i?-1:1;return[cx+sx*lx*hw+mx*f*T,cz+sx*lz*hw+mz*f*T]};
 if(!st.ikOn||!st.ft){const src=st.fw||[[cx+lx*hw,0,cz+lz*hw],[cx-lx*hw,0,cz-lz*hw]];st.ft=[0,1].map(i=>{const id=ideal(i),far=hyp3(src[i][0]-id[0],src[i][2]-id[1])>1.2;return{x:far?id[0]:src[i][0],z:far?id[1]:src[i][2],sw:-1,fx:0,fz:0,tx:0,tz:0}});st.ikOn=1}
 const F=st.ft;
 for(let i=0;i<2;i++){const q=F[i];if(q.sw<0)continue;q.sw+=ds/T;const id=ideal(i),rem=T*Math.max(0,1-q.sw);q.tx=id[0]+mx*rem;q.tz=id[1]+mz*rem;if(q.sw>=1){q.x=q.tx;q.z=q.tz;q.sw=-1}}
 /* taking a ball down: the feet are where the touch has put them. When it is over he stands on from there, instead of pulling the foot back to where it was before */
 if(p.pose==='trap'&&(st.pwl||0)>.25&&st.fw){for(let i=0;i<2;i++){const q=F[i];q.x=st.fw[i][0];q.z=st.fw[i][2];q.sw=-1}st.trpT=.55}else if(st.trpT>0)st.trpT-=ds;
 /* lift the foot that has fallen furthest behind, once the other is down (running: once the other is well into its swing) */
 let best=-1,be=0;for(let i=0;i<2;i++){const q=F[i];if(q.sw>=0)continue;const id=ideal(i),e=hyp3(q.x-id[0],q.z-id[1]);if(e>2.5){q.x=id[0];q.z=id[1];continue}const o=F[1-i],can=o.sw<0||o.sw>(sp>4?.3:.88);if(can&&e>Math.max(st.trpT>0&&sp<.8?.30:sp<.35?.27:.09,2*f*sp*T)&&e>be){be=e;best=i}}
 if(best>=0){const q=F[best];q.fx=q.x;q.fz=q.z;q.sw=0;const id=ideal(best);q.tx=id[0]+mx*T;q.tz=id[1]+mz*T}
 const h=.06+.028*Math.min(8,sp);st.fp=F.map(q=>{if(q.sw<0)return[q.x,0,q.z,-1];const e=q.sw*q.sw*(3-2*q.sw);return[q.fx+(q.tx-q.fx)*e,Math.sin(Math.PI*q.sw)*h,q.fz+(q.tz-q.fz)*e,q.sw]})}
/* two-bone leg: hip frame H (scaled), ankle target in world; returns [abduction, thigh, knee, foot] angles */
/* 1 when the ball meets him, less before and after */
const airNear=p=>{const x=((p.pt||0)-(p.hc??200))/(p.pt<(p.hc??200)?130:190);return Math.exp(-x*x)};
/* a ball out of the air: the jump as high as the ball is, and his forehead or chest right behind it. q: where every part points, hip: raised and moved here */
function mvAir(p,Q,hip,build,PS,toL){const A=p.air,head=p.pose!=='chest',B=G3B,q=j=>[Q[j*4],Q[j*4+1],Q[j*4+2],Q[j*4+3]],qp=q(0),qt=q(1),qh=q(2),a=mvRot(qp,0,.02+B.sp,0),b=mvRot(qt,0,B.tor*build.height+.12,0),c=head?mvRot(qh,0,.11+.12,.24):null,d=head?null:mvRot(qt,0,.30,.27);
 const at=i=>a[i]+(head?b[i]+c[i]+(i===1?.008:0):d[i]),w=airNear(p),want=(A[2]+G3C.BR*.8)/PS-at(1),low=B.hip-.02,up=hip[1]-low;
 if(head&&up>.02){/* off the ground: the whole jump higher or lower, so it stays one jump */const st=p.g3,top=st.airT!==p.pose||p.pt<(st.airP||0)?(st.airM=.05):st.airM=Math.max(st.airM,up);st.airT=p.pose;st.airP=p.pt;const tp=Math.max(top,p.pose==='header'?.40:0),k=clamp((want-low)/tp,0,1.5);hip[1]=low+up*k;hip[1]+=clamp(want-hip[1],-.14,.10)*w}
 else hip[1]+=clamp(want-hip[1],head?-.24:-.14,.13)*w;
 const l=toL(A[0],A[1]),x=l[0]-hip[0]-at(0),z=l[1]-hip[2]-at(2),m=Math.hypot(x,z)||1,f=Math.min(1,.345/(PS*m))*w;hip[0]+=x*f;hip[2]+=z*f}
function g3LegA(H,sx,tg,sw){const B=G3B,PS=G3C.PS,d=[tg[0]-H[12],tg[1]-H[13],tg[2]-H[14]],q=PS*PS,lx=(H[0]*d[0]+H[1]*d[1]+H[2]*d[2])/q,ly=(H[4]*d[0]+H[5]*d[1]+H[6]*d[2])/q,lz=(H[8]*d[0]+H[9]*d[1]+H[10]*d[2])/q;
 const ab=clamp(Math.atan2(sx*lx,-ly),-.2,.5),Y=-hyp3(lx,ly),Z=lz,L1=B.th,L2=B.sh,D=clamp(hyp3(Y,Z),.08,L1+L2-.004),ph=Math.atan2(Z,-Y),al=Math.acos(clamp((L1*L1+D*D-L2*L2)/(2*L1*D),-1,1)),ga=Math.acos(clamp((L1*L1+L2*L2-D*D)/(2*L1*L2),-1,1)),thA=-(ph+al),knA=Math.PI-ga;
 return[ab,thA,knA,-(thA+knA)-.3*Math.sin(Math.PI*Math.max(0,sw||0))]}

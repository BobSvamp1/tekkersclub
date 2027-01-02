/* ---------- the goal, told like on tv: a close-up of the scorer, then the replay from a low camera beside the pitch and from behind the net ---------- */
/* before kick-off: a low camera walks backwards in front of the teams, then glides along your line-up */
function g3Intro(now){const C=M.cam,I=M.intro;if(!I||I.g||M.skip||M.speed>=4||!M.g3.sk)return false;const E0=M.introE||0,k=I.l?'ln':I.t<4300&&E0?'fl':'wk',cut=M.shot!==k,asp=M.geo.W/M.geo.H,tall=asp<1.1,E=M.introE||0;let e,a,f;
 if(cut){/* only the first picture comes up out of the dark. After that the film has cuts of its own, at other times than these parts */if(!M.shot)M.cutT=now;M.shot=k;M.el.classList.add('cine','intr')}
 const sm=u=>{u=clamp(u,0,1);return u*u*u*(u*(u*6-15)+10)},mix=(p,q,u)=>p.map((v,i)=>v+(q[i]-v)*u);
 if(k==='fl'){/* over the heads of the crowd, out above the pitch and down towards the tunnel */const u=clamp(I.t/4300,0,1),v=u*u*(1.6-.6*u);e=mix(mix([60,14.5,131],[52,12.5,106],v),mix([52,12.5,106],[33,7.5,71],v),v);a=mix(mix([34,3,60],[16,2.5,44],v),mix([16,2.5,44],[-2,2.6,52.5],v),v);f=tall?52:42}
 else if(k==='wk'){/* from the other side of the pitch: two lines come out of the tunnel */const u=clamp((I.t-4300)/4700,0,1);e=mix([33,4.4,63],[29,6.4,57.5],u);a=mix([-3,2.2,52.5],[3,1.8,52.5],sm(u));f=tall?40-3*u:30-2*u}
 else{/* the teams in a row, the camera gliding past at a distance */const u=clamp((I.t-3900-E)/3200,0,1);e=mix([-1,4.6,70],[19,3.4,68],u*.8+.2*sm(u));a=mix([5,1.7,52],[11,1.6,52],u);f=tall?44:34}
 /* or as someone has set it in the studio */if(I.sc===undefined)I.sc=E0&&!M.on&&SCN.get('walk')||null;if(I.sc&&I.sc.cams.length){const c=SCN.evalCam(I.sc,I.t/1000);e=c.e;a=c.a;f=c.v}
 C.eye=e;C.at=a;C.fov=f;return true}
function g3Shot(now){if(M.intro&&!M.hq&&g3Intro(now))return;if(M.shot==='fl'||M.shot==='wk'||M.shot==='ln'){M.shot=null;M.cutT=now;M.cam.eye=null;M.el.classList.remove('cine','intr')}const E=M.e2,C=M.cam;if(M.hq||!E||!C)return;const D=E.dead,R0=E.rep;let k=null;
 if(M.rep&&R0&&!M.over)k=R0.foul?'foul':R0.pass?'net':'side';else if(D&&D.sc)k='scn';else if(D&&D.k==='mom')k='mom';
 const cut=k!==(M.shot||null),b0=cut&&k==='side'&&R0.fr[0].b,b=b0?{x:b0[0],y:b0[1],z:b0[2]}:M.ball,bx=b.x*68,by=b.z*3.2,bz=b.y*105,asp=M.geo.W/M.geo.H,tall=asp<1.1;
 if(cut){M.shot=k;M.cutT=now;M.el.classList.toggle('cine',!!k);for(const p of M.pl)p.sd2=0;if(!k){C.eye=null;return}C.sm=null}
 if(!k)return;
 let e,a,f,sm=.006;
if(k==='scn'){const c=SCN.cam(D);C.eye=c.e;C.at=c.a;C.fov=c.v;C.dof=c.b?{d:c.f,k:c.b}:null;return}
if(k==='mom'){/* from the grass, with the stand behind him */const T=D.t,X=D.X,u=clamp(T/D.d,0,1),o=D.p;C.eye=D.q.sub?[X(14.5-1.2*u),2.0,56.5-2.2*u]:[X(15.5-2.6*u),2.3,D.Y+5.2-1.6*u];C.at=D.q.sub?[clamp(o.x*68,-2,70)*.6+X(1)*.4,1.75,o.y*105*.6+20.4]:[X(4),tall?1.75:2.1,D.Y];C.fov=tall?46:32;return}
if(k==='foul'){/* a man with a camera, down on the grass and square to the two of them */const F=R0.foul,A=M.pl[F.q],B=M.pl[F.o],u=clamp((R0.tt-R0.fr[0].t)/Math.max(300,R0.end-R0.fr[0].t),0,1),d=tall?7.2:6.4,x=(A.x+B.x)*34,z=(A.y+B.y)*52.5,ex=F.m[0]+F.n[0]*d,ez=F.m[1]+F.n[1]*d;C.eye=[clamp(ex,-3.5,71.5),1.35-.2*u,clamp(ez,-4,109)];C.at=[F.m[0]*.4+x*.6,.72,F.m[1]*.4+z*.6];C.fov=(tall?40:27)-3*u;return}
const gz=R0.gs>0?0:105,back=R0.gs>0?-1:1,ar=M.geo.W/M.geo.H;
 if(k==='side'){/* the attack. On a tall screen from above the goal it is going for, so that they come towards you; on a wide one from the stand */
  if(tall){const ex=34+(bx-34)*.34,ez=gz+back*9.4,ey=6.9,dx=bx-ex,dz=bz-ez,L=Math.hypot(dx,dz)||1,dep=Math.min(.44,Math.atan2(ey-1-by*.6,L));f=clamp(2*Math.atan(8.2/L)*57.3,27,44);/* the ball a little above the middle, the net along the bottom */const an=dep+f*.0027,h=Math.min(L,24);e=[ex,ey,ez];a=[ex+dx/L*h,ey-Math.tan(an)*h,ez+dz/L*h];sm=.0045}
  else{const sd=R0.sd,far=bz+(gz-bz)*.32;e=[clamp(34+sd*31,-7.5,75.5)+(bx-34)*.35,7.4,clamp(far,-2,107)];a=[bx+sd*.5,.8+by*.4,bz+(gz-bz)*.22];f=31;sm=.004}}
 else{/* the strike again, slowly, over his shoulder: the man, the keeper and the whole goal in one picture. The camera is put where all of it fits, and only drifts forward */
  const P0=R0.st||[34,bz],L0=Math.max(1,Math.hypot(34-P0[0],gz-P0[1]));let q=R0.cm;
  if(!q||q.ar!==ar){let vx=(P0[0]-34)/L0,vz=(P0[1]-gz)/L0;/* from close to the goal line you would only see the side netting: come round towards the middle */const mz=-back*vz,min=.55;if(mz<min){const sx=Math.sign(vx)||1;vx=sx*Math.sqrt(1-min*min);vz=-back*min}
   const D=Math.max(17.5,L0+7.2),ex=clamp(34+vx*D+vz*.9*(P0[0]>34?-1:1),-6.5,74.5),ez=clamp(gz+vz*D,-6,111),h=4.7,d1=Math.max(3.5,Math.hypot(P0[0]-ex,P0[1]-ez)),d2=Math.hypot(34-ex,gz-ez),lo=Math.atan2(h,d1),hi=Math.atan2(h-2.44,d2),wide=2*Math.atan(Math.tan(Math.atan(4.5/d2))/ar),F=clamp(Math.max((lo-hi)/.72,wide),tall?.66:.42,tall?1.0:.75);
   /* his boots near the lower edge, the bar well above the middle */q=R0.cm={ar,e:[ex,h,ez],F,an:Math.max(hi+F*.29,lo-F*.44),d:d2}}
  const u=clamp((R0.tt-R0.ks+300)/Math.max(500,R0.end-R0.ks+300),0,1),w=ease(u),kx=(34-q.e[0])/q.d,kz=(gz-q.e[2])/q.d,go=Math.min(3.2,q.d*.14)*w;e=[q.e[0]+kx*go,q.e[1]+.25*w,q.e[2]+kz*go];
  const tx=34+(bx-34)*.30*w,ax=tx-e[0],az=gz-e[2],l=Math.hypot(ax,az)||1,h=14;a=[e[0]+ax/l*h,e[1]-Math.tan(q.an)*h,e[2]+az/l*h];f=q.F*180/Math.PI;sm=.009}
 const S0=C.sm||(C.sm={e:e.slice(),a:a.slice(),f,t:now}),w=1-Math.exp(-Math.min(400,now-S0.t)*sm);S0.t=now;
 for(let i=0;i<3;i++){S0.e[i]+=(e[i]-S0.e[i])*w;S0.a[i]+=(a[i]-S0.a[i])*Math.min(1,w*1.6)}
 S0.f+=(f-S0.f)*w;C.eye=S0.e;C.at=S0.a;C.fov=S0.f}
function g3Cam(g,now){if(M.pcam||M.lab&&M.lab.eye&&!M.rep){const c=/* the photographer, see career/photos.js */M.pcam||M.lab.eye(now);if(c){const fy=c.fov*Math.PI/180;g.eye=c.e;g.dist=Math.hypot(...c.e.map((v,i)=>v-c.a[i]));g.V=g3Look(c.e,c.a,[0,1,0]);g.Pm=g3Persp(fy,M.geo.W/M.geo.H,.3,320);g.VP=g3Mul(g.Pm,g.V);g.fy=fy;return}}if(M.lab&&M.lab.close&&!M.rep&&!M.shot){/* the training pitch: a low camera beside the man who matters */const p=M.carrier||M.ctl&&M.ctl.me||M.pl.find(p=>!p.gone),L=M.lab,x=p.x*68,z=p.y*105;L.cx=L.cx==null||Math.abs(L.cx-x)+Math.abs(L.cz-z)>12?x:L.cx+(x-L.cx)*.25;L.cz=L.cz==null||Math.abs(L.cz-z)>12?z:L.cz+(z-L.cz)*.25;const eye=[L.cx+6.2,1.9,L.cz-.6],at=[L.cx,.85,L.cz-.3],fy=(M.geo.H>M.geo.W?46:32)*Math.PI/180;g.eye=eye;g.dist=6.2;g.V=g3Look(eye,at,[0,1,0]);g.Pm=g3Persp(fy,M.geo.W/M.geo.H,.3,320);g.VP=g3Mul(g.Pm,g.V);g.fy=fy;return}g3Shot(now);if(M.cam.eye){const c=M.cam,fy=c.fov*Math.PI/180;g.eye=c.eye;g.dist=Math.hypot(...c.eye.map((v,i)=>v-c.at[i]));g.V=g3Look(c.eye,c.at,[0,1,0]);g.Pm=g3Persp(fy,M.geo.W/M.geo.H,.3,320);g.VP=g3Mul(g.Pm,g.V);g.fy=fy;return}
 const G=M.geo,C=M.cam,W=G.W,H=G.H,asp=W/H,fy=G3C.FOV*Math.PI/180,hx=Math.atan(Math.tan(fy/2)*asp),wm=W/C.k*(M.intro||M.preIntro?1:G3C.Z),dist=wm/2/Math.tan(hx),e=(M.intro||M.preIntro||M.hq?G3C.E:vwE())*Math.PI/180;
 let tx=C.x,tz=C.y,ty=0;if(!matchMotion.matches&&M.shkT&&now<M.shkT){const u=clamp(1-(M.shkT-now)/320,0,1),a=(1-u)**2*M.shkA*.005;
  tx+=Math.sin(u*11)*a;ty+=Math.sin(u*16)*a;tz+=Math.sin(u*8)*a}
 const sd=camSide();if(sd){/* the picture ends at the foot of the stand */const o=dist*(Math.cos(e)-Math.sin(e)/Math.tan(Math.min(1.5,e+fy/2)));tx=Math.min(tx,73.9-o)}
 const eye=sd?[tx+dist*Math.cos(e),ty+dist*Math.sin(e),tz]:[tx,ty+dist*Math.sin(e),tz+dist*Math.cos(e)];g.eye=eye;g.V=g3Look(eye,[tx,ty,tz],[0,1,0]);g.Pm=g3Persp(fy,asp,Math.max(2,dist*.35),dist*3.2+200);if(sd)g3Cut(g.Pm,g.V,eye,74.2);g.VP=g3Mul(g.Pm,g.V);g.fy=fy;g.dist=dist}
/* the stand the camera is in, with its roof and its people, is left out: the near plane of the picture is laid along its foot */
function g3Cut(P,V,eye,x){const w=x-eye[0];if(w>-1.5)return;const a=-V[0],b=-V[1],c=-V[2],q=2/(a*(Math.sign(a)+P[8])/P[0]+b*(Math.sign(b)+P[9])/P[5]-c+w*(1+P[10])/P[14]);P[2]=a*q;P[6]=b*q;P[10]=c*q+1;P[14]=w*q}
function g3P(x,y,z){const g=M.g3,G=M.geo,m=g.VP,X=x*68,Y=z||0,Z=y*105,cx=m[0]*X+m[4]*Y+m[8]*Z+m[12],cy=m[1]*X+m[5]*Y+m[9]*Z+m[13],w=m[3]*X+m[7]*Y+m[11]*Z+m[15],iw=1/Math.max(.01,w);
 return{X:(cx*iw*.5+.5)*G.W,Y:(.5-cy*iw*.5)*G.H,s:G.H/(2*Math.tan(g.fy/2)*Math.max(.01,w))}}

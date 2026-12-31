/* ---------- replay of the goal ---------- */
function e2RepStart(E){const g=M.goalT||0,fr=(M.rec||[]).filter(f=>f.t>=g-3500&&f.t<=g+800);if(fr.length<20)return;E.rep={fr,tt:fr[0].t,end:fr[fr.length-1].t,g,save:M.pl.map(p=>({pose:p.pose,pt:p.pt,pd:p.pd,dd:p.dd,ph:p.ph,kickTo:p.kickTo,drive:p.drive,cut:p.cut,tap:p.tap,bumpX:p.bumpX,bumpY:p.bumpY}))};M.rep=E.rep;M.conf=[];M.btr=[];
 {/* cut to the net just before the shot: the last frame somebody had the ball */const q=E.rep;let n=fr.findIndex(f=>f.t>=g);if(n<0)n=fr.length-1;let ks=g-900;for(let i=n;i>0;i--)if(fr[i].c){ks=fr[i].t;break}
  q.ks=Math.min(ks,g-60);q.pass=q.ks-fr[0].t<1100?1:0;if(q.pass)q.tt=Math.max(fr[0].t,q.ks-650);const at=fr[n];q.gs=at.b[1]<.5?1:-1;{/* where it was struck and where it went in */let c=fr[0];for(const f of fr)if(f.t<=ks)c=f;q.st=[c.b[0]*68,c.b[1]*105];q.go=[at.b[0]*68,q.gs>0?0:105]}q.nx=at.b[0]*68>34?-2.3:2.3;{const x0=fr[0].b[0]*68;q.sd=x0<12?1:x0>56?-1:x0>34?1:-1/* from the pitch when it starts out by the line */}}
 const gl=M.el.querySelector('.gol');if(gl)gl.className='gol';const r=M.el.querySelector('.rpl');r.classList.add('on');const cv=M.el.querySelector('.stage canvas');cv.classList.remove('hlz','zoom');cv.classList.add('rpz')}
/* the same for a foul, only shorter: the last steps, the boot and the leg, and then the match goes on. fo: when, where and who (tackling.js) */
function e2RepFoul(E,D){const f=D.fo,g=f.g,fr=(M.rec||[]).filter(x=>x.t>=g-620&&x.t<=g+430);if(!g||!M.g3||M.speed>=4||M.script||M.lab||fr.length<16||fr[0].t>g-250||fr.some(x=>!x.p[f.q]||!x.p[f.o]))return 0;let i=fr.findIndex(x=>x.t>=g);if(i<0)i=fr.length-1;const a=fr[Math.max(0,i-8)].p[f.q],b=fr[i].p[f.o],c=fr[i].p[f.q],mx=(b[0]+c[0])*34,mz=(b[1]+c[1])*52.5;
 /* across the line between them, from the side where the ball is, so that boot, leg and ball are all seen */let dx=b[0]*68-a[0]*68,dz=b[1]*105-a[1]*105;const l=Math.hypot(dx,dz)||1;dx/=l;dz/=l;const B=fr[i].b,s=((B[0]*68-mx)*-dz+(B[1]*105-mz)*dx)>=0?1:-1;
 E.rep={fr,tt:fr[0].t,end:fr[fr.length-1].t,g,pass:1,foul:{q:f.q,o:f.o,at:f.at,n:[-dz*s,dx*s],m:[mx,mz]},save:M.pl.map(p=>({pose:p.pose,pt:p.pt,pd:p.pd,dd:p.dd,ph:p.ph,kickTo:p.kickTo,drive:p.drive,cut:p.cut,tap:p.tap,bumpX:p.bumpX,bumpY:p.bumpY}))};M.rep=E.rep;M.repSkip=0;M.btr=[];M.pl.forEach(p=>{if(p.g3){p.g3.mvS=null;p.g3.mok=0}});
 M.el.querySelector('.rpl').classList.add('on');const n=M.el.querySelector('.nte');if(n&&n.textContent){clearTimeout(M.ntT);n.classList.add('on');M.ntT=setTimeout(()=>n.classList.remove('on'),3600)}const cv=M.el.querySelector('.stage canvas');cv.classList.remove('hlz','zoom');cv.classList.add('rpz');return 1}
function e2Replay(E,dt){const R2=E.rep,q=R2.foul?R2.tt<R2.g-230?.62:R2.tt<R2.g+170?.24:.55:R2.pass?R2.tt<R2.ks-120?.62:R2.tt<R2.g+170?.34:.62:.9;R2.rate=(R2.rate||q)+(q-(R2.rate||q))*Math.min(1,dt/140);R2.tt+=dt*R2.rate;
 /* once at speed to see how it came about. When the ball is in, back to the strike for the slow one */if(!R2.pass&&R2.tt>=R2.g+150){R2.pass=1;R2.tt=Math.max(R2.fr[0].t,R2.ks-420);R2.i=0;R2.rate=.62;M.net=null;M.btr=[];M.pl.forEach(p=>{if(p.g3){p.g3.mvS=null;p.g3.mok=0}})}
 if(R2.tt>=R2.end||M.repSkip){M.repSkip=0;M.net=null;E.rep=null;M.rep=null;M.btr=[];M.pl.forEach((p,i)=>Object.assign(p,R2.save[i]));const r=M.el.querySelector('.rpl');r.classList.remove('on');const cv=M.el.querySelector('.stage canvas');cv.classList.remove('rpz');if(R2.foul){const D=E.dead;M.carrier=null;if(D)D.T=Math.min(D.T,D.t+.45);e2Sync(E);return}e2Restart('ko',E.dead?E.dead.s:0,34,52.5);for(const p of M.pl){const[bx,by]=e2Base(p);p.e.x=e2cl(p.e.x,0,68)}e2Sync(E);return}
 /* Interpolate recorded motion, never blend across a pause, cut or restart. */
 const fr=R2.fr;let i=R2.i||0;
 while(i<fr.length-1&&fr[i+1].t<=R2.tt)i++;
 R2.i=i;
 const f=fr[i],n=fr[i+1]||f,gap=n.t-f.t;
 const u=gap>0&&gap<=100?clamp((R2.tt-f.t)/gap,0,1):0;
 const mix=(a,b)=>a+(b-a)*u;
 const travel=Math.hypot((n.b[0]-f.b[0])*68,(n.b[1]-f.b[1])*105);
 const smooth=travel<.5+gap*.1;
 M.ball.x=smooth?mix(f.b[0],n.b[0]):f.b[0];M.ball.y=smooth?mix(f.b[1],n.b[1]):f.b[1];
 M.ball.z=smooth?mix(f.b[2],n.b[2]):f.b[2];M.carrier=f.c;
 M.pl.forEach((p,j)=>{
  const q=f.p[j],r=n.p[j]||q;if(!q)return;
  p.x=mix(q[0],r[0]);p.y=mix(q[1],r[1]);p.ph=mix(q[2],r[2]);p.pose=q[3];
  p.pt=q[3]===r[3]&&r[4]>=q[4]?mix(q[4],r[4]):q[4];
  p.pd=q[5];p.dd=q[6];p.vx=mix(q[7],r[7]);p.vy=mix(q[8],r[8]);p.kickTo=q[9];p.rvr=q[15]??(r[3]===q[3]?r[15]:null);if(q[16])[p.air,p.ay,p.hc]=q[16];
  p.drive=mix(q[10]||0,r[10]||0);p.cut=mix(q[11]||0,r[11]||0);
  p.bumpX=mix(q[13]||0,r[13]||0);p.bumpY=mix(q[14]||0,r[14]||0);
  const T=q[17],V=r[17],one=T&&V&&T[0]===V[0]&&(q[12]||0)*(r[12]||0)>=0;
  p.tap=f.c===n.c&&(one||!T)?mix(q[12]||0,r[12]||0):(q[12]||0);
  p.look=T?T[5]:null;p.dip=T?T[6]||0:0;p.surf=T?T[0]:0;p.tcn=T?T[3]:0;p.tcs=T?T[4]:0;p.tcx=T?one&&T[1]!=null&&V[1]!=null?mix(T[1],V[1]):T[1]:null;p.tcy=T?one&&T[2]!=null&&V[2]!=null?mix(T[2],V[2]):T[2]:null;
 });tickFx(dt*.5);
 // Replay the recorded impact clock, including slow motion and skipped frames.
 M.net=f.net!=null&&E.gnet?.hit?{...E.gnet,t:n.net==null?f.net:mix(f.net,n.net)}:null;
}

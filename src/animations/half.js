/* ---- the half turn at speed. One recorded movement for the whole body (rvA, rvB: he sinks, sets one boot out in front, turns over it and pushes off the other way), and it is his own speed
   along the way he came from that says how far into it he is, not a clock: the match moves him exactly as before. Without the ball only. On the ball his boots have touches to make */
const RVQ=new Float32Array(62),RVR=new Float32Array(62),RVL=[9,10,12,13];
/* how unlike the legs of two pictures are */
const rvFar=(a,b)=>{let d=0;for(const j of RVL){let x=0;for(let n=0;n<4;n++)x+=a[j*4+n]*b[j*4+n];d+=1-Math.abs(x)}return d};
/* where he wants to go, when it is the other way: the angle of it, else null */
function rvWish(p,ux,uz){const e=p.e;if(!e||e.tx==null||M.rep)return null;const x=e.tx-e.x,z=e.ty-e.y,d=hyp3(x,z);return d>1.6&&(x*ux+z*uz)/d<-.72?Math.atan2(x,z):null}
function rvStep(p,st,sp,mx,mz,pose){const A=MVLIB&&MVLIB.clips,el=st.mvdt||0,on=A&&A.rvA&&GP.anim.half&&!pose&&!M.rep&&M.e2&&!M.e2.dead&&p.slot>0&&!p.ref&&p!==M.carrier&&!p.walk&&p.yw==null&&!st.fol;
 if(!on){st.rv=null;return false}
 const PS=G3C.PS,v=sp/PS;
 if(!st.rv){if(v<2.2||(p.drive||0)>-.35||Math.abs(p.cut||0)>.75)return false;const ux=mx/sp,uz=mz/sp;if(Math.abs(mvWrap(Math.atan2(ux,uz)-st.yaw))>.5)return false;const w=rvWish(p,ux,uz);if(w==null)return false;
  /* round by the shorter way. Straight back both are as long. The recording or the same in a mirror: the one where the legs are most like his own right now */
  const y=Math.atan2(ux,uz),a=mvWrap(w-y);let best=null,d0=9;
  /* mostly the quick one, every third time the deep one */const k=hsh(Math.round(p.k*11+(st.rvn=(st.rvn||0)+1)*7))%3?'rvA':'rvB';
  for(const s of[-1,1]){if(Math.abs(a)<2.75&&s!==Math.sign(a))continue;mvAt(A[k],.5,RVR,A[k].dir!==s);const d=st.mq?rvFar(st.mq,RVR):1;if(d<d0){d0=d;best=s}}
  const s=best;st.rv={k,ux,uz,y,s,m:A[k].dir!==s,v,t:0,o:0,a:a*s<0?a+s*2*Math.PI:a,y0:mvWrap(st.yaw-y)}}
 const q=st.rv,C=A[q.k],V=(mx*q.ux+mz*q.uz)/PS;
 /* he changed his mind, or was pushed another way */
 if(V>0&&q.t>2&&rvWish(p,q.ux,q.uz)==null||hyp3(mx-V*PS*q.ux,mz-V*PS*q.uz)>3.6||(q.o+=el)>1.3){st.rv=null;return false}
 if(V<-.5){const w=rvWish(p,q.ux,q.uz)??Math.atan2(mx,mz),a=mvWrap(w-q.y),b=a*q.s<0?a+q.s*2*Math.PI:a;q.a+=(b-q.a)*(1-Math.exp(-el/.08))}
 const end=C.n-1.1,t=V>0?C.z*(1-Math.min(1,V/q.v)):C.z+(end-C.z)*Math.min(1,-V/RVOUT),f=el*C.n/C.T;q.t=Math.min(end,clamp(Math.max(q.t,t),q.t+.4*f,q.t+2.6*f));
 if(q.t>=end-.3){/* and on into the run, on the foot he is on */mvAt(C,end,RVQ,q.m);let b=9,k=0;for(let i=0;i<32;i++){mvAt(A.run,i,RVR,false);const d=rvFar(RVQ,RVR);if(d<b){b=d;k=i}}st.ph=(k/32+.5)*2*Math.PI;st.yaw=q.y+q.a;st.yv=0;st.rv=null;return false}
 const i=Math.floor(q.t),u=q.t-i,a=C.a[i]+(C.a[i+1]-C.a[i])*u,y=q.y+q.a*a+q.y0*(1-a);if(el>.001)st.yv=clamp(mvWrap(y-st.yaw)/el,-9,9);st.yaw=y;st.mode=0;return true}
/* up to speed again, a second and a body */
const RVOUT=4;

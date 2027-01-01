/* ---- recorded movement: motion capture (mocap.cs.cmu.edu) on the game's own skeleton, MOVES_URL.
   The clips give the body its rhythm; the game still decides where, how fast and when. Loops start with the left foot
   under the hip and follow the stride the simulation already counts; feet are solved back onto the grass. */
let MVLIB=null,MVP=null;
const MOVES_URL='/models/moves08.bin';
const mvLoad=()=>MVP||(MVP=typeof fetch==='undefined'?Promise.resolve(null):fetch(MOVES_URL).then(r=>{if(!r.ok)throw 0;return r.arrayBuffer()}).then(b=>mvParse(b)).catch(()=>{MVP=null;return null}));
function mvParse(b){const n=new Uint32Array(b,0,1)[0],h=JSON.parse(new TextDecoder().decode(new Uint8Array(b,4,n)));h.d=new Int16Array(b,4+n);mvMend(h);{const c=h.clips.idle,X=new Float32Array(62);MVLIB=h;let y=0;for(let i=0;i<c.n;i+=4){mvAt(c,i,X,false);y=Math.max(y,X[60])}c.y0=y}return h}
/* Two faults in the recordings, put right once when they are loaded. In the sprint the markers on the boots were lost behind the body and both
   boots spun round backwards while the leg swung: there they now follow the shin. And one leg lifted 20 degrees more than the other, a limp:
   each step is the mean of the left one and the right one. */
function mvMend(h){const D=h.d,C=h.clips,at=(c,i,j)=>{const o=(c.o+(i%c.n+c.n)%c.n)*MVN+j*4;return[D[o]/32767,D[o+1]/32767,D[o+2]/32767,D[o+3]/32767]},put=(c,i,j,q)=>{const o=(c.o+(i%c.n+c.n)%c.n)*MVN+j*4,l=32767/Math.hypot(...q);for(let k=0;k<4;k++)D[o+k]=Math.round(q[k]*l)};
 const c=C.fast;if(c)for(const j of[11,14]){const n=c.n,R=[],bad=[];for(let i=0;i<n;i++){const s=at(c,i,j-1);let q=mvMul([-s[0],-s[1],-s[2],s[3]],at(c,i,j));if(q[3]<0)q=q.map(v=>-v);R.push(q);bad.push(q[3]<Math.cos(.46))}
  for(let i=0;i<n;i++)if(bad[i]){let a=1,b=1;while(bad[(i-a+n)%n]&&a<n)a++;while(bad[(i+b)%n]&&b<n)b++;const u=a/(a+b),A=R[(i-a+n)%n],B=R[(i+b)%n];put(c,i,j,mvMul(at(c,i,j-1),A.map((v,k)=>v*(1-u)+B[k]*u)))}}
 const l=MVLIB;MVLIB=h;for(const k of['walk','jog','run','fast']){const c=C[k];if(!c)continue;const n=c.n,out=[];for(let i=0;i<n;i++){const a=mvAt(c,i,new Float32Array(62),false),b=mvAt(c,i+n/2,new Float32Array(62),true),y=(a[60]+b[60])/2,x=(a[61]+b[61])/2;mvMix(a,b,.5);a[60]=y;a[61]=x;out.push(a)}
  out.forEach((a,i)=>{const o=(c.o+i)*MVN;for(let q=0;q<60;q++)D[o+q]=Math.round(a[q]*32767);D[o+60]=Math.round(a[60]*1e4);D[o+61]=Math.round(a[61]*1e4)});
  const f=c.f;let d=f[2]-f[0]-.5;d-=Math.round(d);const m=f[0]+d/2,w=(f[1]+f[3])/2;c.f=[(m+1)%1,w,(m+1.5)%1,w]}MVLIB=l}
/* order of the bones in a frame; M the same body seen in a mirror */
const MVB=['shorts','torso','head','uaL','faL','hnL','uaR','faR','hnR','thL','shL','ftL','thR','shR','ftR'],MVM=[0,1,2,6,7,8,3,4,5,12,13,14,9,10,11],MVN=62;
/* one moment of a clip, t in frames. out: 15 turns (x y z w), hip height, sway */
function mvAt(c,t,out,mir){const D=MVLIB.d,n=c.n;let a,b,f;if(c.loop){t=((t%n)+n)%n;a=Math.floor(t);f=t-a;b=(a+1)%n}else{t=clamp(t,0,n-1.001);a=Math.floor(t);f=t-a;b=a+1}
 const A=(c.o+a)*MVN,B=(c.o+b)*MVN,k=1/32767;for(let j=0;j<15;j++){const s=(mir?MVM[j]:j)*4,q=A+s,r=B+s;let d=0;for(let i=0;i<4;i++)d+=D[q+i]*D[r+i];const g=d<0?-f:f,e=1-f,o=j*4;let x=D[q]*e+D[r]*g,y=D[q+1]*e+D[r+1]*g,z=D[q+2]*e+D[r+2]*g,w=D[q+3]*e+D[r+3]*g;if(mir){y=-y;z=-z}const l=k/(Math.sqrt(x*x+y*y+z*z+w*w)*k||1);out[o]=x*l;out[o+1]=y*l;out[o+2]=z*l;out[o+3]=w*l}
 out[60]=(D[A+60]*(1-f)+D[B+60]*f)/1e4;out[61]=(D[A+61]*(1-f)+D[B+61]*f)/1e4*(mir?-1:1);return out}
const mvMix=(a,b,w,from=0,to=15)=>{if(w<=0)return a;for(let j=from;j<to;j++){const o=j*4;let d=0;for(let i=0;i<4;i++)d+=a[o+i]*b[o+i];const g=d<0?-w:w;let l=0;for(let i=0;i<4;i++){a[o+i]=a[o+i]*(1-w)+b[o+i]*g;l+=a[o+i]*a[o+i]}l=1/Math.sqrt(l||1);for(let i=0;i<4;i++)a[o+i]*=l}return a};
const MVQ=new Float64Array(4),mvQ=(m,sx,sy,sz,o)=>{const a=m[0]/sx,b=m[1]/sx,c=m[2]/sx,d=m[4]/sy,e=m[5]/sy,f=m[6]/sy,g=m[8]/sz,h=m[9]/sz,i=m[10]/sz,t=a+e+i;let x,y,z,w;if(t>0){const s=Math.sqrt(t+1)*2;w=s/4;x=(f-h)/s;y=(g-c)/s;z=(b-d)/s}else if(a>e&&a>i){const s=Math.sqrt(1+a-e-i)*2;w=(f-h)/s;x=s/4;y=(d+b)/s;z=(g+c)/s}else if(e>i){const s=Math.sqrt(1+e-a-i)*2;w=(g-c)/s;x=(d+b)/s;y=s/4;z=(h+f)/s}else{const s=Math.sqrt(1+i-a-e)*2;w=(b-d)/s;x=(g+c)/s;y=(h+f)/s;z=s/4}o[0]=x;o[1]=y;o[2]=z;o[3]=w};
const mvMul=(a,b)=>[a[3]*b[0]+a[0]*b[3]+a[1]*b[2]-a[2]*b[1],a[3]*b[1]-a[0]*b[2]+a[1]*b[3]+a[2]*b[0],a[3]*b[2]+a[0]*b[1]-a[1]*b[0]+a[2]*b[3],a[3]*b[3]-a[0]*b[0]-a[1]*b[1]-a[2]*b[2]],mvAx=(x,y,z,a)=>{const s=Math.sin(a/2);return[x*s,y*s,z*s,Math.cos(a/2)]};
const mvRot=(q,x,y,z)=>{const a=q[0],b=q[1],c=q[2],w=q[3],tx=2*(b*z-c*y),ty=2*(c*x-a*z),tz=2*(a*y-b*x);return[x+w*tx+b*tz-c*ty,y+w*ty+c*tx-a*tz,z+w*tz+a*ty-b*tx]};
const MVW=9;/* the fastest a bone may carry on into the next movement, radians a second */
/* the turn that takes b to a, as an axis times an angle */
const mvLog=(a,n,b,m)=>{const x=-b[m],y=-b[m+1],z=-b[m+2],w=b[m+3],A=a[n],B=a[n+1],C=a[n+2],D=a[n+3];let i=D*x+A*w+B*z-C*y,j=D*y-A*z+B*w+C*x,k=D*z+A*y-B*x+C*w,l=D*w-A*x-B*y-C*z;if(l<0){i=-i;j=-j;k=-k;l=-l}const s=hyp3(i,j,k);if(s<1e-7)return[2*i,2*j,2*k];const g=2*Math.atan2(s,l)/s;return[i*g,j*g,k*g]};
/* how hard each kind of kick is struck, and a bone tipped back (or forward, below zero) in the player's own frame */
const KICKP={short:0,placed:.4,driven:.35,power:.8,shot:.7,loft:.5,cross:.6,clear:.8},kickThru=t=>t>0&&t<.66?Math.sin(Math.PI*Math.pow(t/.66,.75)):0,/* the same turn put before one that lies in a row, on the spot: this is done for every bone in every picture */
 mvPre=(x,y,z,w,Q,n)=>{const a=Q[n],b=Q[n+1],c=Q[n+2],d=Q[n+3];Q[n]=w*a+x*d+y*c-z*b;Q[n+1]=w*b-x*c+y*d+z*a;Q[n+2]=w*c+x*b-y*a+z*d;Q[n+3]=w*d-x*a-y*b-z*c},mv60=(a,b)=>{for(let i=0;i<60;i++)a[i]=b[i]},mvTilt=(Q,j,a)=>mvPre(Math.sin(a/2),0,0,Math.cos(a/2),Q,j*4);
const mvE=x=>{x=clamp(x,0,1);return x*x*(3-2*x)};
/* several recordings of each kind of kick; which one follows from where the ball is going, so that a replay shows the same */
const MVK={power:['power','pwA','pwC','drive','pwD'],drive:['drive','drB','drD'],pass:['pass','psB'],loft:['loft','lfB']},mvPick=(C,n,p,vr)=>{const L=(MVK[n]||[n]).filter(k=>C[k]),k=p.kickTo||{};return C[vr==='toe'||vr==='fend'?n:L[hsh(Math.round((k.x||0)*997)+Math.round((k.y||0)*991)*7+(p.k||0)*31)%L.length]]};
/* a movement that has one moment that counts: that moment of the recording falls on the game's own */
const mvBeat=(c,u,at,dur,back,on)=>u<at?c.hit-back*(1-u/at):c.hit+(u-at)*dur*on;
const gkp=p=>p.slot===0&&!p.ref;
/* walking out: a calm, long stride of his own, metres on the pitch for two steps */
const woOn=(p,sp)=>!M.e2&&!!(M.intro||M.preIntro)&&(p.walk||p.ref)&&sp<2.4,woStep=p=>1.98*(.95+.025*((p.k*3+(p.slot||0))%5));
/* setting off, pulling up and turning, recorded. The recording does not run on a clock of its own: it is wound on to the moment where the man
   in it has come as far (or slowed as much, or turned as long) as the player has, so the boots push off and brake where the game says he does.
   A turn to the right is the recorded one in a mirror. Between them the running cycle goes on in step with the last picture. */
const MVT={sp:.9,cool:.22},mvFind=(L,v,a=0,b=L.length-1)=>{for(let i=a;i<b;i++)if((L[i]<=v)!==(L[i+1]<=v)||L[i+1]===v)return i+(L[i+1]===L[i]?0:(v-L[i])/(L[i+1]-L[i]));return L[b]>L[a]===v>L[a]?b:a},mvWrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
// The gait owns pelvis and legs continuously. Starts, stops and cuts
// contribute only a transient upper-body pose, with a timed release.
function overlayD(st,Q,v){
 const T=st.tr,dt=st.mvdt||0;
 const layer=st.dLayer||(st.dLayer={q:new Float32Array(64),weight:0,n:-1});
 if(T){
   if(layer.n!==T.n){layer.n=T.n;layer.weight=0}
   const clip=MVLIB.clips[T.k];
   mvAt(clip,T.t,layer.q,T.m);
   const target=(T.kind==='tu'?.58:T.kind==='sp'?.42:.49)*mvE((clip.n-T.t)/6);
   layer.weight+=(target-layer.weight)*(1-Math.exp(-dt*23))
 }else layer.weight*=Math.exp(-dt*19);
 if(layer.weight>.002)mvMix(Q,layer.q,layer.weight*mvE(v/.95),1,9)
}
function mvTrans(p,st,pose,ph){const C=MVLIB.clips,el=st.mvdt||0,PS=G3C.PS,vx=(p.vx||0)*68000,vz=(p.vy||0)*105000,raw=hyp3(vx,vz)/PS,dir=Math.atan2(vx,vz),dr=p.drive||0,cu=p.cut||0,X=st.tx||(st.tx={dir,v:raw,ac:0,cool:0,lo:9,x:p.x,y:p.y});
 const far=hyp3((p.x-X.x)*68,(p.y-X.y)*105),turn=raw<.35||X.v<.2?0:mvWrap(dir-X.dir),jump=far>1.2;X.x=p.x;X.y=p.y;X.v=raw;if(raw>.35)X.dir=dir;X.cool-=el;X.lo=raw<.75?0:X.lo+el;X.ac=X.ac*Math.exp(-el/.16)+(Math.abs(turn)<2?turn:0);X.d=(X.d||0)+raw*el;
 let T=st.tr;const off=pose||jump||!C.stA||st.mode||!M.e2||M.intro||!p.slot||p.ref||p.drive==null||p._hb||st.fol||st.ch>.05||st.hpT!=null||p===M.carrier&&p.look!=null;
 if(off){st.tr=null;X.cool=Math.max(X.cool,.12);return null}
 const go=(k,t,m,kind)=>{T=st.tr={k,t,m:!!m,kind,t0:t,d0:C[k].d[Math.floor(t)],dir:X.dir,n:(st.trn=(st.trn||0)+1)};X.d=0;X.cool=MVT.cool},face=Math.abs(mvWrap(dir-st.yaw)),
  /* the moment near this one where the legs are most like his own right now */
  fit=(c,at,lo,hi,mir)=>{let best=[Math.round(at),!!mir],bs=9;const now=ph/(2*Math.PI)-.5;for(let i=Math.max(0,Math.round(at)-lo);i<=Math.min(c.n-4,Math.round(at)+hi);i++)for(const m of mir==null?[false,true]:[mir]){let d=now-c.p[i]/32-(m?.5:0);d=Math.abs(d-Math.round(d))+.012*Math.abs(i-at);if(d<bs){bs=d;best=[i,m]}}return best};
 /* half round: the same foot that stopped him sends him back */
 if(T&&T.kind==='sp'&&raw>.3&&Math.abs(mvWrap(dir-T.dir))>1.9)go('tuC',17,(st.yv||mvWrap(dir-st.yaw))<0,'st');
 else if((!T||T.kind==='sp'&&T.t-T.t0>5&&dr>.35&&raw>.6)&&X.cool<=0){
  if(X.lo<.14&&raw>.45&&dr>.3&&face<1){const q=hsh(Math.round(p.k*7+(st.trn||0)*13));go(q%2?'stA':'stB',2,q%4>1,'st')}
  /* standing with his back to it: he pushes off out of the turn */else if(X.lo<.14&&raw>.45&&dr>.3&&face>1.8)go('tuC',17,(st.yv||mvWrap(dir-st.yaw))<0,'st');
  else if(!T&&raw>1.7&&Math.abs(X.ac)>.30&&Math.abs(cu)>.5){const k=dr<-.45?'tuB':'tuA',m=X.ac<0;go(k,fit(C[k],0,0,8,m)[0],m,'tu')}
  else if(!T&&raw>1.9&&dr<-.55&&Math.abs(cu)<.45){const c=C.spA,[i,m]=fit(c,mvFind(c.s,Math.min(raw*.82,4.9)),3,5,null);go('spA',i,m,'sp')}
 }
 if(!T)return null;const c=C[T.k],n=c.n-1.01,f=el*c.n/c.T;let a;
 if(T.kind==='st'){a=clamp((mvFind(c.d,T.d0+X.d,Math.floor(T.t0))-T.t)/Math.max(.01,f),.75,1.8);if(raw<.3&&dr<.1||Math.abs(X.ac)>.55&&T.k!=='tuC'){st.tr=null;return null}}
 else if(T.kind==='sp'){a=raw<.35?1.1:clamp((mvFind(c.s,raw)-T.t)/Math.max(.01,f),.7,1.7)}
 else a=1.05;
 T.t+=a*f;
 /* on into the run: when he is up to speed, or the turn is over */
 if(T.t>=n||T.kind==='st'&&raw>3.3&&T.t>c.n*.62||T.kind==='tu'&&T.t>c.n*.5&&Math.abs(cu)<.22){const q=c.p[Math.min(c.n-1,Math.floor(T.t))]/32+(T.m?.5:0)+.5;if(T.kind!=='sp'){const e=mvWrap(q*2*Math.PI-st.ph);if(p!==M.carrier)st.ph+=e;X.cool=.15}st.tr=null;return null}
 return T}
/* what to play for this player right now. up: how much of the body above the hips follows the clip, lg: the legs */
/* How a man runs, from how the joints of runners move at four speeds (body heights a second taken out): how much of the stride a boot is on the
   ground, then the thigh (forward is plus), the knee and the ankle through one stride of one leg, from the moment the boot comes down. Degrees.
   The recorded quick run bent the knee 78 degrees where a sprinter bends it 125, and dragged a straight leg behind him */
const RUNK=[[2.1,.40,[0,24,.12,14,.25,0,.40,-15,.46,-16,.60,6,.75,30,.85,34,.93,30],[0,17,.15,38,.28,31,.40,21,.50,50,.64,86,.78,56,.90,22,.96,16]],
 [3.0,.36,[0,28,.11,16,.23,-2,.36,-19,.42,-21,.55,3,.70,35,.82,42,.92,36],[0,23,.13,42,.25,33,.36,20,.46,58,.60,104,.75,70,.89,30,.96,21]],
 [4.5,.29,[0,30,.10,17,.19,-4,.29,-23,.35,-24,.48,5,.64,48,.76,57,.88,45],[0,29,.10,42,.20,32,.29,17,.40,68,.54,120,.70,88,.86,40,.95,27]],
 [6.0,.25,[0,31,.09,17,.17,-5,.25,-25,.31,-27,.44,7,.60,56,.72,67,.86,49],[0,33,.08,43,.17,32,.25,16,.36,76,.50,130,.66,102,.84,47,.94,31]]],RUNN=64;
let RUNT=null;
/* the curves drawn through those points, laid out so that stance is the first half and the swing the second whatever the speed */
function runTab(){const R=Math.PI/180,cyc=(A,x)=>{const n=A.length/2,at=i=>{const k=Math.floor(i/n),j=i-k*n;return[A[j*2]+k,A[j*2+1]]};let i=n-1;while(i>0&&A[i*2]>x)i--;const a=at(i-1),b=at(i),c=at(i+1),d=at(i+2),h=c[0]-b[0],u=(x-b[0])/h,m1=(c[1]-a[1])/(c[0]-a[0])*h,m2=(d[1]-b[1])/(d[0]-b[0])*h,u2=u*u,u3=u2*u;return(2*u3-3*u2+1)*b[1]+(u3-2*u2+u)*m1+(-2*u3+3*u2)*c[1]+(u3-u2)*m2};
 const AN=[0,-3,.25,18,.38,14,.5,-20,.58,-20,.75,-8,.92,-3];
 return RUNT=RUNK.map(([v,D,th,kn])=>{const T={v,D,th:[],kn:[],an:[],y:[]};for(let i=0;i<RUNN;i++){const s=i/RUNN,c=s<.5?s*2*D:D+(s*2-1)*(1-D);T.th.push(cyc(th,c)*R);T.kn.push(cyc(kn,c)*R);T.an.push(cyc(AN,s)*R)}
  /* the hip: where the leg he stands on carries it, and in the air from one landing to the next */
  const leg=s=>{const c=s*D,t=cyc(th,c)*R,k=cyc(kn,c)*R;return .055+.085*Math.pow(clamp((s-.5)/.5,0,1),2)+G3B.sh*Math.cos(t-k)+G3B.th*Math.cos(t)};
  for(let i=0;i<RUNN;i++){const s=i/RUNN*2;T.y.push(s<=1?leg(s):leg(1)+(leg(0)-leg(1))*mvE(s-1)+.05*(.5-D)*4*(s-1)*(2-s))}for(let q=0;q<3;q++)T.y=T.y.map((_,i)=>(T.y[(i+RUNN-1)%RUNN]+2*T.y[i]+T.y[(i+1)%RUNN])/4);return T})}
/* lays that run over what the recording gave: legs, hip, trunk and arms. w: how much of it */
function mvRun(p,Q,o,v,phase,w,X){const T=RUNT||runTab();let i=0;while(i<T.length-2&&v>T[i+1].v)i++;const A=T[i],B=T[i+1],k=clamp((v-A.v)/(B.v-A.v),0,1),D=A.D+(B.D-A.D)*k,y=g3Style(p),z=g3Late(p),run=clamp((v-2.1)/3.9,0,1),R=Math.PI/180;
 const rd=(n,s)=>{const x=(s-Math.floor(s))*RUNN,a=Math.floor(x)%RUNN,b=(a+1)%RUNN,f=x-Math.floor(x);return(A[n][a]*(1-f)+A[n][b]*f)*(1-k)+(B[n][a]*(1-f)+B[n][b]*f)*k},warp=(c,D)=>{c-=Math.floor(c);return c<D?c/D*.5:.5+(c-D)/(1-D)*.5};
 /* which way a bone points, seen from the side */const sag=(j,x,h,zz)=>{const q=j*4,a=mvRot([Q[q],Q[q+1],Q[q+2],Q[q+3]],x,h,zz);return a},to=(j,now,want)=>{let d=want-now;d=Math.atan2(Math.sin(d),Math.cos(d));mvTilt(Q,j,-d*w)};
 const N=X.b,lift=clamp(.96+.05*(y.heel-1),.92,1.02)*(1-.10*z);
 for(let e=0;e<2;e++){const mid=o.fc[e*2],c=phase-mid+D/2,s=warp(c,D),sw=s-Math.floor(s)>.5?1:0,j=9+e*3,th=rd('th',s)*(rd('th',s)>0?lift:1),kn=rd('kn',s)*(sw?lift:1),sh=th-kn;let a=sag(j,0,-1,0);to(j,Math.atan2(a[2],-a[1]),th);a=sag(j+1,0,-1,0);to(j+1,Math.atan2(a[2],-a[1]),sh);a=sag(j+2,0,0,1);to(j+2,Math.atan2(a[1],a[2]),sh+rd('an',s));
  /* the arm swings against its own leg, from the shoulder, the elbow at a right angle and a little tighter in front; the hand comes in towards the chest */
  const g=Math.cos(2*Math.PI*(c-D-.02)),am=(26+20*run)*(1+1.6*y.arm)*(1-.12*z)*R,sa=(-11+3*z)*R+am*g,el=(90+13*g+14*y.el+4*z)*R,sx=e?-1:1,q1=mvMul(mvAx(1,0,0,-sa),mvAx(0,0,1,sx*(13+3*run)*R)),q2=mvMul(mvMul(q1,mvAx(0,1,0,-sx*(16+14*g)*R)),mvAx(1,0,0,-el)),n=(3+e*3)*4;for(let i=0;i<4;i++){N[n+i]=q1[i];N[n+4+i]=q2[i];N[n+8+i]=q2[i]}}
 mvMix(Q,N,armDrive(run,p.cut||0,M.carrier===p)*w,3,9);
 /* chest up: a few degrees forward, more only while he is speeding up */
 {let a=sag(1,0,1,0);const lean=(5+8*run)*R+y.bow*.6+.05*z;to(1,-Math.atan2(a[2],a[1]),-lean);a=sag(0,0,1,0);to(0,-Math.atan2(a[2],a[1]),-(5+3*run)*R);a=sag(2,0,1,0);to(2,-Math.atan2(a[2],a[1]),-.02)}
 {const c=(phase-o.fc[0]+D/2)*2,h=c-Math.floor(c),d2=D*2,s=h<d2?h/d2*.5:.5+(h-d2)/(1-d2)*.5;Q[60]+=(rd('y',s)-Q[60])*w}
 o.fc[1]+=(D-o.fc[1])*w;o.fc[3]+=(D-o.fc[3])*w;o.k+=(1-o.k)*w}
function mvPlan(p,st,J,u,sp,pose,now,ph){if(!MVLIB)return;const C=MVLIB.clips,v=sp/G3C.PS,X=st.mx||(st.mx={a:new Float32Array(62),b:new Float32Array(62),q:new Float32Array(62)}),Q=X.q,o=J.mv={q:Q,up:0,lg:0,k:1,ax:2,y:0,dl:0,st:.15,gait:0,key:(pose||'')+'|'+(st.mode||0)+(st.mode===1&&st.sd<0?'-':''),fc:undefined,phase:undefined,idle:undefined,arms:undefined,rise:undefined,kick:undefined,hitW:undefined,low:undefined,bow:undefined,steadyRun:undefined,thr:undefined,floor:undefined,soft:undefined,step:undefined,hand:undefined,raw:undefined,one:undefined,tr:undefined,fwd:undefined,tall:undefined,hop:undefined,cel:undefined},ease=mvE;
 /* the half turn has the whole body, see half.js */if(st.rv){st.tr=null;mvAt(C[st.rv.k],st.rv.t,Q,st.rv.m);o.up=o.lg=1;o.tr=1;o.y=Q[60];o.key='half';J.roll=J.tw=J.drop=0;J.lean=J.jb?J.jb.lean:J.lean;return}
 // Even a backheel needs a tracked striking boot. Keep its facing and
 // follow-through, and route it through the same contact constraint.
 const vr=st.vr;if(pose==='kick'&&!(p.slot===0&&!p.ref&&p._hb)){const s=p.kickTo&&p.kickTo.style,n=s==='power'||s==='shot'||s==='clear'?'power':s==='loft'||s==='cross'?'loft':s==='short'||s==='placed'||s==='driven'?'pass':'drive',low=s==='short'||s==='driven',c=mvPick(C,n,p,vr),hit=clamp((p.kickTo?.hit??105)/(p.pd||300),.15,.62),f=c.n/c.T,dur=(p.pd||300)/1000;
  /* the swing is squeezed to meet the ball on the game's own beat, the follow-through runs nearly at its real pace */
  const ld=.006/dur,pre=Math.min(.24,hit*dur*1.55),t=u<hit-ld?c.hit-pre*(1-u/(hit-ld)):c.hit+(u-hit+ld)*dur*(low?1.55:1.25);const lf=(st.kd||p.dd)<0;mvAt(c,t*f,Q,lf);o.up=o.lg=1;o.kick=lf?-1:1;/* the boot is on the ball when it leaves, and follows it a hand's breadth */{const x=(u-hit)*dur;o.hitW=x<0?mvE(1+x/.085):1-mvE((x-.05)/.13);o.low=low?1:0;/* and the foot goes on after it, the way it went */const T=p.kickTo;if(x>0&&T&&T.x!=null&&st.kb){const dx=T.x*68-st.kb[0],dy=T.y*105-st.kb[1],l=hyp3(dx,dy)||1,w=.58*mvE(Math.min(1,x/.14+.14));o.thr=[dx/l*w,dy/l*w]}}st.fol={c,t:c.hit+(1-hit+ld)*dur*(low?1.55:1.25),m:lf,k:low?.62:1,low,dir:null};{const T=p.kickTo;if(low&&T&&T.x!=null&&st.kb){const dx=T.x*68-st.kb[0],dy=T.y*105-st.kb[1],l=hyp3(dx,dy)||1;st.fol.dir=[dx/l,dy/l]}}o.y=Q[60];o.key='kick';
  /* the harder he hits it, the further back the leg goes and the higher it swings through; a pass stays low */
  const own=c===C.pwA||c===C.pwC||c===C.drB||c===C.psB||!!c.mx,/* these men swing right through by themselves */pw=(p.kickTo?.pw??KICKP[s]??.3)*(own?.45:1)+(own?.22:0),q=u<hit?Math.sin(Math.PI*Math.pow(u/hit,.8)):0,h=u<hit?0:kickThru(t-c.hit),j=lf?9:12;st.fol.pw=pw;mvTilt(Q,j,q*(.12+.42*pw)-h*(1.1*pw-.45));mvTilt(Q,j+1,(vr==='toe'?-.25:1)*q*(.2+.8*pw)-h*(1.0*pw-.4));if(vr==='toe')mvTilt(Q,j,-q*(.10+.36*pw));o.bow=pw*(.2*h-.14*q);
  /* a volley: he leans away from it, the higher the more, to get his leg up there */if(p.kickTo?.vol){const w=airNear(p)*clamp((p.kickTo.vol-.35)/.8,0,1);J.roll+=(lf?1:-1)*.62*w;o.y-=.03*w}
  /* he throws himself into it and leaves the ground, or shoots leaning away from the man on him with an arm out */if(vr==='hop'){const w=Math.sin(Math.PI*clamp((t-c.hit)/.30,0,1));o.y+=c.mx?.02*w:.15*w;mvTilt(Q,lf?12:9,.55*w);mvTilt(Q,lf?13:10,.75*w);o.hop=w}else if(vr==='fend'){const w=Math.sin(Math.PI*u);J.roll+=(lf?-1:1)*.95*w;o.bow-=.10*w}return}
 /* tackles, by the man in the recording: a long stab, a lunge, a quick poke, a short step in */
 if(pose==='lunge'&&vr!==3){const c=C[vr===2?'tkA':vr===1?'tkD':vr===4?'tkC':'tkB'];if(c){const d=(p.pd||400)/1000;mvAt(c,mvBeat(c,u,.34,d,.24,1.15)*c.n/c.T,Q,p.dd<0);o.up=o.lg=1;o.y=Q[60];o.key='tk'+vr;J.roll*=.2;J.drop=0;J.lean=J.jb?J.jb.lean:J.lean;return}}
 /* the hands go to the ball, whatever the recording says: they are on it when it comes, and stay with it until it is too far away */
 if(p.slot===0&&!p.ref&&(!p._hb||pose==='low'||pose==='scoop'||pose==='catchHigh')&&M.e2&&(GKSV[pose]||pose==='spread'||pose==='dive')){if(pose==='dive')o.raw=Math.abs(p.dd)>1.5?2:1;/* once he has it the hands stay where they met it, until he gets up */const b=p._hb&&st.hb0||(st.hb0={x:M.ball.x,y:M.ball.y,z:M.ball.z}),x=(b.x-p.x)*68,z=(b.y-p.y)*105,d=hyp3(x,z,b.z*3.2-1.35);o.hand=(1-g3Ramp(d,pose==='dive'?2.4:1.15,pose==='dive'?3.6:2.3))*ease(u*7)*(1-ease((u-(pose==='dive'?.42:.62))/.3))}
 if(p.slot===0&&!p.ref&&(!p._hb||pose==='low')){
  if(pose==='low'&&C.gkL){const d=(p.pd||1050)/1000;mvAt(C.gkL,mvBeat(C.gkL,u,.34/1.05,d,.34,1.35)*C.gkL.n/C.gkL.T,Q,p.dd*Math.cos(st.yaw)>0);o.up=o.lg=1;o.y=Q[60]-.10*ease((u-.12)/.2)*(1-ease((u-.6)/.35));o.key='gkL';J.roll=J.drop=0;J.lean=J.jb?J.jb.lean:J.lean;return}
  if(pose==='reach'&&C.gkS){const d=(p.pd||900)/1000;mvAt(C.gkS,mvBeat(C.gkS,u,.30,d,.26,1.05)*C.gkS.n/C.gkS.T,Q,p.dd*Math.cos(st.yaw)<0);o.up=o.lg=1;o.y=Q[60];o.key='gkS';J.roll=J.drop=0;J.lean=J.jb?J.jb.lean:J.lean;return}
  if(pose==='ready'&&C.gkr){mvAt(C.gkr,(now/1000+p.k*1.3)*C.gkr.n/C.gkr.T,Q,p.k%2===1);
   /* quick steps along his line, never a glide */if(v>.45&&C.side){const w=ease((v-.45)/.7),lx=(p.vx*68*Math.cos(st.yaw)-p.vy*105*Math.sin(st.yaw))>0;mvAt(C.side,(ph/(2*Math.PI)-.5+(lx?.5:0))*32,X.b,lx);const y=Q[60];mvMix(Q,X.b,w,9,15);Q[60]=y+(X.b[60]-y)*w*.8}o.up=o.lg=1;o.soft=1;o.y=Q[60];o.key='gkr';J.roll=J.drop=0;return}
  /* a parry to the side at full reach, or off the ground with both fists */
  if((pose==='punch'||pose==='tip'||pose==='spread')&&C.gkP){if(p.pt<(st.gpt??1e9))st.gs=[((M.ball.x-p.x)*68*Math.cos(st.yaw)-(M.ball.y-p.y)*105*Math.sin(st.yaw))>=0?1:-1,M.ball.z*3.2];st.gpt=p.pt;const c=pose==='spread'?st.gs[1]>.65?C.gkS:null:C.gkP;if(c){const d=(p.pd||600)/1000,hi=pose!=='spread';mvAt(c,mvBeat(c,u,hi?.26:.22,d,.2,1.05)*c.n/c.T,Q,st.gs[0]<0);o.up=o.lg=1;o.y=Q[60];o.key='gk'+pose;J.roll=J.drop=0;J.lean=J.jb?J.jb.lean:J.lean;if(hi)J.air=1;return}}else st.gpt=null;
 }
 /* picked up off the grass, or plucked out of the air: from the moment his hands move until the ball is safe */
 if(p.slot===0&&!p.ref&&(pose==='scoop'||pose==='catchHigh')&&C.gcS){const c=pose==='scoop'?C.gcS:C.gcH,[ld,D]=GKSV[pose],d=(p.pd||D)/1000,h=pose==='catchHigh'?.3+.7*(st.chz??1):1;mvAt(c,mvBeat(c,u,ld/d,d,.36,1.15)*c.n/c.T,Q,p.k%2===1);o.up=o.lg=1;o.y=Q[60]>.88?.88+(Q[60]-.88)*h:Q[60];o.key='g'+pose;J.roll=J.drop=J.tw=0;J.lean=J.jb?J.jb.lean:J.lean;if(o.y>.95)J.air=1;return}
 /* out again: a long throw over the shoulder, or a kick out of his hands */
 if((pose==='throw'||pose==='punt')&&p.slot===0&&C.gtA){const c=pose==='throw'?C.gtA:C.gpA,d=(p.pd||900)/1000;mvAt(c,mvBeat(c,u,(p.kickTo?.hit??400)/1000/d,d,pose==='throw'?.50:.56,1.15)*c.n/c.T,Q,false);o.up=o.lg=1;o.kick=1;o.y=Q[60];o.key=pose;o.one=pose==='throw'?'hnR':'hnL';J.roll=J.tw=J.drop=0;J.lean=J.jb?J.jb.lean:J.lean;return}
 /* down on his side with one leg out, along the ground, a hand on the grass and up */
 if(pose==='slide'&&C.slA&&vr!==2){const c=C.slA,X=[0,.14,.55,.66,1],Y=[.02,.28,.85,.98,1.37];let i=0;while(i<3&&u>X[i+1])i++;mvAt(c,(Y[i]+(Y[i+1]-Y[i])*clamp((u-X[i])/(X[i+1]-X[i]),0,1))*c.n/c.T,Q,p.dd<0);o.up=o.lg=1;o.floor=1;o.y=Q[60];return}
 /* a ball in the air: a header off the ground, a nod from where he stands, or taken on the chest. If he is running, the legs go on running */
 if(pose==='nod'&&C.ndA){const c=C.ndA;mvAt(c,Math.max(0,c.hit+((p.pt||0)-(p.hc??200))/1000)*c.n/c.T,Q,p.dd<0);o.up=1;o.lg=1-ease((v-.8)/1.4);o.y=Q[60];o.soft=0;o.bow=.12*Math.sin(Math.PI*Math.min(1,u*1.35))+(p.air?/* a low one: he bends down to it */Math.acos(1-clamp((1.68-(p.air[2]+.15)/G3C.PS)/.62,0,.62))*airNear(p):0);return}
 if(pose==='chest'&&C.chA&&!p.ref){const c=C.chA,d=(p.pd||400)/1000;mvAt(c,Math.max(0,c.hit+(p.pt-(p.hc??160))/1000*.95)*c.n/c.T,Q,p.dd<0);o.up=1;o.lg=1-ease((v-1)/1.6);o.y=Q[60];o.bow=-.26*Math.sin(Math.PI*Math.min(1,u*1.25));J.lean=J.jb?J.jb.lean:J.lean;return}
 /* the throw-in, recorded: up with the ball, held over the head while he looks for someone, bent back and whipped through. It leaves his hands at .53 */
 if(pose==='throwin'&&C.tiB){const T=(st.thT||0)/1000,wait=!(p.pt>0),c=!wait?C.tiB:T<1?C.tiA:C.tiH;mvAt(c,(wait?c===C.tiA?T*c.T:now/1000*.8+p.k:mvBeat(c,u,.53,(p.pd||900)/1000,.52,1)-.04)*c.n/c.T,Q,false);o.up=o.lg=1;o.y=Q[60];o.key=c===C.tiB?'tiB':c===C.tiA?'tiA':'tiH';o.soft=wait?1:0;J.lean=J.jb?J.jb.lean:J.lean;J.roll=J.tw=0;return}
 /* recorded celebrations. 4: arms wide to the stand. 5, 6: a run-up, a leap with a turn in the air, and he stands there. 7: down on his knees, arms in the air */
 if(pose==='cheer'&&p.dd>=4&&C.ceO){const c=p.dd===4?C.ceO:p.dd===7?C.ceK:C.ceJ;mvAt(c,Math.min((p.pt||0)/1000*(p.dd===7?1.1:1),c.T-.04)*c.n/c.T,Q,p.dd===6||p.dd===4&&p.k%2===1);o.up=o.lg=1;o.soft=p.dd===4?1:0;o.y=Q[60];o.key='ce'+p.dd;o.cel=1;J.lean=J.jb?J.jb.lean:J.lean;J.roll=J.tw=J.drop=0;J.abL=J.abR=J.tuckL=J.tuckR=0;return}
 if(pose==='card'&&C.card){const c=C.card;mvAt(c,clamp(u*1.02,0,.999)*c.n,Q,false);o.up=o.lg=1;o.soft=1;o.y=Q[60];o.key='card';J.roll=0;J.lean=J.jb?J.jb.lean:J.lean;return}
 if(pose==='fall'){/* over the shoulder and up again, or the legs taken away from under him */
  if(vr==='trip'&&(p.pd||900)<=1500)return;/* his legs are taken: over on to his hands, rolls, and pushes himself up */if(C.trA&&(p.pd||900)>1500&&(vr!=='back2'||sp>1.6)){const c=C.trA;mvAt(c,Math.pow(u,.94)*c.T*c.n/c.T,Q,p.dd<0);o.up=o.lg=1;o.y=Q[60];o.floor=1;return}if(st.fk==null||p.pt<(st.fpt||0))st.fk=vr==='fall'&&sp>1.6?'fall':'back2';st.fpt=p.pt;const c=C[st.fk],T=c.T,L=st.fk==='fall'?.86:.74,long=(p.pd||900)>1500,t=long?(u<.2?u/.2*L:u<.48?L+(u-.2)/.28*.10:L+.10+(u-.48)/.52*(T-L-.10)):Math.pow(u,.94)*T;mvAt(c,t*c.n/T,Q,p.dd<0);o.up=o.lg=1;o.y=Q[60];o.floor=1;return}
 if(pose==='header'&&C.hdA){const c=C.hdA,d=(p.pd||720)/1000;mvAt(c,mvBeat(c,u,.3/d,d,.40,1.55)*c.n/c.T,Q,p.dd<0);o.up=1;o.lg=.9;o.y=null;o.bow=.22*g3Ramp(u,.33,.44)*(1-g3Ramp(u,.46,.66));return}
 if(pose==='jump'||pose==='header'){const c=C.jump,t=u<.14?.12+u/.14*.23:u<.70?.35+(u-.14)/.56*.52:.87+(u-.70)/.30*.6;mvAt(c,t*c.n/c.T,Q,p.dd<0);o.up=.85;o.lg=.8;o.y=null;const nod=pose==='header'?g3Ramp(u,.30,.43)*(1-g3Ramp(u,.43,.66)):0;o.bow=.5*nod-.28*g3Ramp(u,.12,.3)*(1-g3Ramp(u,.30,.42));return}
 /* the scorer in front of the stand: recorded, once he has pulled up */
 if(pose==='cheer'&&sp<1.3&&(st.chT||0)>(p.dd===2?2.85:.05)&&C.open){const c=p.dd===1?C.open:C.urge,t=Math.min((st.chT-(p.dd===2?2.85:.05))*1.12,c.T);if(t<c.T){mvAt(c,t*c.n/c.T,Q,p.k%2===1);o.up=o.lg=1;o.soft=1;o.y=Q[60];o.key='cheer!';J.roll=0;return}}
 {const h0=st.ph;mvTrans(p,st,pose,ph);ph+=st.ph-h0}
 const mv=pose==='body'||pose==='skill'||pose==='drag'||pose==='spin'||pose==='barge'||pose==='stagger'||pose==='lunge',legs=!pose||mv||pose==='trap'||pose==='cheer'||pose==='hold'||pose==='point'||pose==='clap'||pose==='appeal'||pose==='fist'||pose==='throw'||pose==='rue'||pose==='dejected',m=ease((v-.3)/.7);if(!legs)return;
 const phase=ph/(2*Math.PI)-.5,mode=st.mode||0;let L,A,B2=null,bw=0;
 /* walk, jog, run, sprint: the two nearest speeds, in step with each other */
 if(mode===1){const f=st.sd>=0;mvAt(C.side,(phase+(f?.5:0))*32,X.a,f);Q.set(X.a);L=C.side.L;A=C.side.f;o.ax=0;o.rise=.075;/* a footballer stays taller than a basketball defender */{const I=mvAt(C.idle,(now/1000+p.k*2.3)*C.idle.n/C.idle.T,X.b,false);mvMix(Q,I,.42,0,9)}if(st.sd>=0)A=[(A[2]+.5)%1,A[3],(A[0]+.5)%1,A[1]]}
 else if(mode===2){mvAt(C.back,phase*32,X.a,false);Q.set(X.a);L=C.back.L;A=C.back.f}
 else{const wo=woOn(p,sp),G=[C.walk,C.jog,C.run,C.fast],V=[1.2,2.5,3.5,4.9];let i=0;while(i<2&&v>V[i+1])i++;const w=wo?0:clamp((v-V[i])/(V[i+1]-V[i]),0,1),e=G[i],f=G[i+1];mvAt(e,phase*32,Q,false);if(w>0){mvAt(f,phase*32,X.b,false);const y=Q[60]*(1-w)+X.b[60]*w,x=Q[61]*(1-w)+X.b[61]*w;mvMix(Q,X.b,w);Q[60]=y;Q[61]=x}L=e.L*(1-w)+f.L*w;A=e.f;B2=f.f;bw=w;
  /* the recorded walk is a careful one. Before a big match they stride out: chest up, the arms swinging from the shoulder against the legs, everyone in his own way, a look up at the stands */
  if(wo){const n=(p.k*5+(p.slot||0)*3+(p.side||0))%7,h=ease((v-.35)/.6),a=(.20+.03*n)*h,W=[-Math.sin(2*Math.PI*(phase-A[0])),-Math.sin(2*Math.PI*(phase-A[2]))],T=now/1000+n*1.9;mvTilt(Q,1,.05*h);
   for(const[j,q]of[[3,W[0]],[6,W[1]]]){mvTilt(Q,j,a*q+.20);mvTilt(Q,j+1,a*1.1*q+.02-.14*Math.max(0,-q)*(1+n*.12));mvTilt(Q,j+2,a*1.1*q)}
   const tw=.075*h*(W[1]-W[0])*.5*(.7+.1*n),y=clamp(.38*Math.sin(T*.55)+.22*Math.sin(T*1.27+n),-.5,.5)*h,up=-.10*Math.max(0,Math.sin(T*.55+.6))*h;for(const[j,b2]of[[1,tw],[2,y]]){const k=j*4,z=mvMul([0,Math.sin(b2/2),0,Math.cos(b2/2)],[Q[k],Q[k+1],Q[k+2],Q[k+3]]);for(let i=0;i<4;i++)Q[k+i]=z[i]}mvTilt(Q,2,-up)}}
 const step=(woOn(p,sp)?woStep(p):strideLength(sp,p.drive||0,p.cut||0)*(st.rat||1))/G3C.PS;o.step=step;o.k=clamp(step/L,.55,mode===1?.75:mode?1.2:1);{const F=o.fc=st.fcx||(st.fcx=[0,0,0,0]);for(let i=0;i<4;i++){let a=A[i];if(B2){let d=B2[i]-a;if(!(i&1))d-=Math.round(d);a+=d*bw}F[i]=a}}o.phase=phase;o.gait=m;if(m>0&&sp>.4){let a=Math.atan2(p.vx*68,p.vy*105)-J.yaw-(mode===2?Math.PI:mode===1?Math.PI/2*(st.sd>=0?-1:1):0);a=Math.atan2(Math.sin(a),Math.cos(a));o.dl=a*(1-g3Ramp(Math.abs(a),1,2.4))*g3Ramp(sp,.4,1.2)}
 /* while you hold the shot button he winds up: arms out for balance, the leg taken further back the fuller the meter */
 {const K=M.ctl,on=K&&K.me===p&&K.charge!=null&&K.mode==='att'&&!M.rep&&!pose,q=on?ease((now-K.charge-100)/750):0;st.ch=(st.ch||0)+(q-(st.ch||0))*(1-Math.exp(-(st.mvdt||0)/.08));if(st.ch>.01&&!mode){const w=st.ch;J.abL=Math.max(J.abL,.5*w);J.abR=Math.max(J.abR,.5*w);for(let i=0;i<2;i++){const g=phase-o.fc[i*2],f=g-Math.floor(g+.5),a=w*Math.exp(-Math.pow((f-.30)/.12,2));mvTilt(Q,9+i*3,.24*a);mvTilt(Q,10+i*3,.55*a)}}}
 /* in front of the man on the ball he sinks a little: knees bent, chest over them, arms away from the body, eyes on the ball. From the ball's distance, so replays and a friend's screen show the same */
 {const c=M.carrier,bd=c&&c.side!==p.side&&!p.ref&&p.slot&&!pose&&!M.intro&&(mode||sp<.8)?hyp3((M.ball.x-p.x)*68,(M.ball.y-p.y)*105):99,q=clamp((9.5-bd)/4,0,1);st.sk=(st.sk||0)+(q-(st.sk||0))*(1-Math.exp(-(st.mvdt||0)/.16));
  if(st.sk>.01){const w=st.sk,a=.36*w;Q[60]-=.062*w;for(const j of[9,12]){mvTilt(Q,j,-a);mvTilt(Q,j+1,a)}mvTilt(Q,1,.17*w);J.abL=Math.max(J.abL,.52*w);J.abR=Math.max(J.abR,.52*w);J.al+=(-.10-J.al)*w*.6;J.ar+=(-.10-J.ar)*w*.6;J.el+=(1.0-J.el)*w;J.er+=(1.0-J.er)*w}}
 /* from a slow jog upwards the run is our own */if(!mode&&v>1.5&&!woOn(p,sp)){
   const a=mvE((v-1.5)/.8);
   if(!pose){
    // Use the recorded swing and rise. Ease in the authored stride only
    // as a correction, keeping its timing aligned with the stance windows.
    const sprint=mvE((v-3)/2.8);
    const capture=X.natural||(X.natural=new Float32Array(62));
    capture.set(Q);
    mvRun(p,Q,o,v,phase,a,X);
    mvMix(Q,capture,.56-.12*sprint,0,9);
    // Keep contact and reach intact. Let the trailing heel fold naturally
    // between toe-off and the approach to the next ball touch.
    for(let i=0;i<2;i++){
      const r=phase-o.fc[2*i],f=r-Math.floor(r);
      const swing=mvE((f-.16)/.14)*(1-mvE((f-.48)/.19));
      mvMix(Q,capture,.42*swing,9+3*i,12+3*i);
    }
    const relax=a*(1-.63*sprint);
    for(const j of [3,6]){
      const arm=mvRot(Q.subarray(j*4,j*4+4),0,-1,0);
      const back=mvE((-arm[2]-.36)/.56);
      mvTilt(Q,j,-.21*back*relax);
      for(const b of [j+1,j+2])mvTilt(Q,b,(.22-.24*back)*relax);
    }
    // Keep the stance, root and touch clock on a single gait. Sample
    // both FBX clips relative to left support, even as the stride changes.
    const blend=a*mvE((v-2.2)/1.9),burst=mvE((v-4.9)/1.85);
    if(blend>0 && C.standard07 && C.sprint07){
      const t=(phase-o.fc[0])*32;
      mvAt(C.standard07,t,X.a,false);
      if(burst>0){
        mvAt(C.sprint07,t,X.b,false);
        mvMix(X.a,X.b,burst);
      }
      mvMix(Q,X.a,.28*blend,1,2);
      mvMix(Q,X.a,.23*blend,3,9);
      for(let i=0;i<2;i++){
        const d=phase-o.fc[2*i],f=d-Math.floor(d);
        const midair=mvE((f-.17)/.15)*(1-mvE((f-.54)/.19));
        mvMix(Q,X.a,.32*blend*midair,9+i*3,12+i*3);
        // Keep the trailing elbow below the shoulder, wrist clear of the hip.
        const j=3+i*3,u=mvRot(Q.subarray(j*4,j*4+4),0,-1,0);
        const rear=mvE((-u[2]-.42)/.48)*blend;
        mvTilt(Q,j,-.21*rear);
        mvTilt(Q,j+1,-.28*rear);
        mvTilt(Q,j+2,-.28*rear);
      }
    }
    // Reduce cyclic pelvic roll and lateral drift before foot planting.
    // Steering bank and braking are applied separately in mvRig.
    const runWeight=a*mvE((v-1.6)/1.7);
    o.steadyRun=runWeight;
    const turn=-.033*a*Math.cos(2*Math.PI*(phase-o.fc[0]-.17));
    Q.set(mvMul(mvAx(0,1,0,turn),Q.subarray(4,8)),4);
    Q.set(mvMul(mvAx(0,1,0,-turn*.4),Q.subarray(8,12)),8);
    // Pitch from the hips, with a quiet head and relaxed arm carriage.
    const lean=runWeight*(.078+.063*burst)*(1-.68*clamp(-(p.drive||0),0,1));
    mvTilt(Q,1,-.052*a+lean);
    mvTilt(Q,2,-.08*a-.11*runWeight);
    // Let the elbow lead on the backswing. Open the arm on the side
    // of the reaching leg for balance, then recover towards the ribs.
    for(let i=0;i<2;i++){
      const j=3+3*i,side=i?-1:1;
      const arm=mvRot(Q.subarray(j*4,j*4+4),0,-1,0);
      const rear=mvE((.14-arm[2])/.85);
      const reach=.5+.5*Math.cos(2*Math.PI*(phase-o.fc[2*i]+.105));
      const open=runWeight*(.055+.235*reach*reach);
      mvTilt(Q,j,runWeight*(-.225+.21*rear));
      Q.set(mvMul(mvAx(0,0,1,side*open),Q.subarray(j*4,j*4+4)),j*4);
      // Flex as the hand comes forward and allow forearm extension
      // behind the hip. The hand follows the elbow through reversal.
      const forward=mvE((arm[2]+.32)/.72);
      const handLag=.09*Math.sin(2*Math.PI*(phase-o.fc[2*i]-.08));
      for(const k of [j+1,j+2]){
        const wrist=k===j+2?handLag:0;
        mvTilt(Q,k,runWeight*(-.165+.46*rear-.19*forward+wrist));
        const inward=side*forward*.10*runWeight;
        const carryAngle=mvMul(mvAx(0,1,0,-inward),mvAx(0,0,1,side*open*.55));
        Q.set(mvMul(carryAngle,Q.subarray(k*4,k*4+4)),k*4);
      }
    }
    o.rise=.024*a*(1-.65*clamp(-(p.drive||0),0,1));
   }else mvRun(p,Q,o,v,phase,a,X)
 }
 if(!pose&&!mode)overlayD(st,Q,v);
 /* standing: weight shifting from leg to leg; close to the play, down on the balls of the feet */
 if(m<1){const gk=p.slot===0&&!p.ref,bd=hyp3((M.ball.x-p.x)*68,(M.ball.y-p.y)*105),al=M.intro||M.hq||p.ref?0:gk?ease((34-bd)/10):p===M.carrier?.35:.75*ease((15-bd)/8);st.al=approachAlert(st.al,al,st.mvdt||0);const I=mvAt(C.idle,(now/1000*.9+p.k*2.3)*C.idle.n/C.idle.T,X.a,p.k%2===1);if(st.al>.01){const ow=M.carrier,A1=gk?C.gkr||C.alert:C.alert,N=mvAt(A1,(now/1000+p.k*1.7)*A1.n/A1.T,X.b,p.k%3===1);/* a man in front of him with the ball: down low, on his toes */st.jk=clamp((st.jk||0)+(st.mvdt||0)*(C.jock&&!gk&&ow&&ow.side!==p.side&&!p.ref&&bd<8?3:-3),0,1);if(st.jk>0){const E1=ease(st.jk)*.75,K=mvAt(C.jock,(now/1000+p.k*1.1)*C.jock.n/C.jock.T,X.c||(X.c=new Float32Array(62)),p.k%2===1),y0=N[60]*(1-E1)+K[60]*E1;mvMix(N,K,E1);N[60]=y0}const y=I[60]*(1-st.al)+N[60]*st.al;mvMix(I,N,st.al);I[60]=y}
  /* he stands like a footballer: arms hanging free from broad shoulders, never a hand held in front of the hip */if(!gk&&!pose){const w=.95*(1-(st.jk||0))*(1-.35*(st.al||0));mvMix(I,mvRow(p,now,X.b,p.k%2<1?6:8),w,3,9);J.abL*=m;J.abR*=m}
  const y=Q[60]*m+I[60]*(1-m),x=Q[61]*m;mvMix(Q,I,1-m);Q[60]=y;Q[61]=x;o.idle=st.al;
  /* the ball is out of play: some put their hands on their hips and get their breath back */
  const D=M.e2&&M.e2.dead,rest=D&&!pose&&!gk&&!p.ref&&C.hips&&D.taker!==p&&p.slot%3!==0&&v<.4&&bd>9;st.hh=clamp((st.hh||0)+(st.mvdt||0)*(rest?1/(1+.3*(p.slot%4)):-3),rest&&!st.hh?-.8:0,1);
  if(st.hh>0){const c=C.hips;mvAt(c,(.42+.1*Math.sin(now*.0009+p.k))*c.n,X.b,p.k%2===1);mvMix(Q,X.b,ease(st.hh)*(1-m),3,9);J.abL=J.abR=0}}
 /* in the row before kick-off: arms at ease, hands behind the back or held in front, a slow shift of weight and a look around */
 {const row=(M.intro&&!M.intro.g||M.preIntro||M.hq)&&!pose&&v<.5;st.ln=clamp((st.ln||0)+(st.mvdt||0)*(row?1.3:-3),0,1);if(st.ln>0){const w=ease(st.ln)*(1-m),T=mvRow(p,now,X.b);mvMix(Q,T,w,1,15);J.abL=J.abR=0;p.rowK=w}else p.rowK=0}
 o.y=Q[60];const free=1-(J.plantWeight||0),up=pose==='cheer'||pose==='trophy'||pose==='hold'||pose==='throw'||p._hb||pose==='rue'||pose==='dejected'?0:!pose||pose==='trap'?1:.25;o.up=mv?0:up*(pose==='trap'?free:1);o.lg=mv?ease((v-1)/1)*(1-(pose==='lunge'?1:pose==='stagger'?vr===1?1:.55:pose==='barge'?0:.35)*Math.sin(Math.PI*u)):m*free;if(p.rowK)o.lg=Math.max(o.lg,p.rowK);o.arms=!pose;
 /* a goal against, a chance gone: face in the hands, hands on the hips, or arms thrown out */
 if((pose==='rue'||pose==='dejected')&&C.face){const c=pose==='rue'?C.what:p.k%5<3?C.hips:C.face,t=Math.min((p.pt||0)/1000,c.T-.06);mvAt(c,t*c.n/c.T,X.a,p.k%2===1);mvMix(Q,X.a,1,1,9);o.up=1;o.soft=1;J.lean=J.roll=J.tw=0;if(J.jb)J.jb.lean=J.jb.roll=J.jb.tw=0}
 /* feints, recorded with a ball at the feet: a dropped shoulder, a step-over, the ball rolled under the sole. The quicker he is moving, the more the legs go on running */
 {const c=C.drS&&!st.mode?pose==='body'?C.drF:pose==='stepover'?C.drS:pose==='drag'?vr?C.drT:C.drP:pose==='skill'?vr?C.drE:C.drC:null:null;
  if(c){const w=ease(u/.16)*(1-ease((u-.74)/.26)),l=w*clamp(1.25-(v-1.5)/3.2,.35,1);mvAt(c,u*(c.T-.05)*c.n/c.T,X.a,p.dd>0);const y=Q[60]*(1-l)+X.a[60]*l;mvMix(Q,X.a,l,0,1);mvMix(Q,X.a,w,1,9);mvMix(Q,X.a,l,9,15);Q[60]=y;Q[61]*=1-l;o.y=y;o.up=1;o.lg=Math.max(o.lg*(1-w),l,m*(1-w)+w*.999);o.gait*=1-l;o.key='f'+pose;J.lean=J.jb?J.jb.lean:J.lean;J.roll=J.tw=0;J.drop=0}
  /* with the ball at his feet a man runs lower and with his arms further out than one without */
  const on=C.drR&&!pose&&!mode&&!gkp(p)&&M.carrier===p&&!M.held&&v>.6&&v<5?1:0;st.dr=clamp((st.dr||0)+(st.mvdt||0)*(on?3.5:-3.5),0,1);if(st.dr>0){mvAt(C.drR,now/1000*.7*C.drR.n/C.drR.T,X.a,p.k%2===1);mvMix(Q,X.a,ease(st.dr)*.42*(1-.6*ease((v-3)/2)),1,2);mvMix(Q,X.a,ease(st.dr)*.36*(1-.6*ease((v-3)/2)),3,9)}}
 /* the end of a kick lives on in the arms and shoulders while the legs run away */
 if(st.fol){const F=st.fol;if(pose&&pose!=='trap')st.fol=null;else{F.t+=st.mvdt||0;F.k-=(st.mvdt||0)/.42;if(F.k<=0||F.t>=F.c.T)st.fol=null;else{mvAt(F.c,F.t*F.c.n/F.c.T,X.a,F.m);mvMix(Q,X.a,ease(F.k)*(1-.55*ease((v-2)/3)),1,9);if(m<.6&&!pose){const h=kickThru(F.t-F.c.hit),j=F.m?9:12;mvTilt(X.a,j,-h*(1.1*F.pw-.45));mvTilt(X.a,j+1,-h*(1.0*F.pw-.4));mvMix(Q,X.a,ease(F.k)*(1-m),9,15);o.lg=Math.max(o.lg,ease(F.k)*(1-m/.6))}}}}
}
/* how a man stands in the row; k makes everyone different */
const mvTo=(x,y,z,tw)=>{/* turn a limb that hangs straight down so that it points this way, then roll it about itself */const l=hyp3(x,y,z);x/=l;y/=l;z/=l;const a=Math.acos(clamp(-y,-1,1)),n=hyp3(x,z)||1;return mvMul(mvAx(-z/n,0,x/n,a),mvAx(0,1,0,tw||0))};
function mvRow(p,now,T,kd){const t=now/1000+p.k*3.7,kind=kd!=null?kd:p.rk!=null?p.rk:p.ref?1:(p.slot*7+(p.side?3:0))%5,br=Math.sin(t*1.5)*.012,sw=Math.sin(t*.43)*.022,put=(j,q)=>{for(let i=0;i<4;i++)T[j*4+i]=q[i]},gl=Math.sin(t*.31)+.6*Math.sin(t*.73+1);
 put(1,mvMul(mvAx(0,0,1,sw),mvAx(1,0,0,-.035-br)));put(2,mvMul(mvAx(0,1,0,p.rk!=null?gl*.10:clamp(.42*Math.sin(p.k*7.3+p.slot*2.1)+gl*.16,-.5,.5)),mvMul(mvAx(1,0,0,.02+.03*Math.sin(t*.5)),mvAx(0,0,1,-sw*.6))));
 for(const[j,s]of[[3,1],[6,-1]]){const d=s*(p.k%2<1?1:-1)*.03;
  if(kind===7){/* arms folded over the chest */const u=s>0?1:-1;put(j,mvTo(s*.10,-1,(s>0?.62:.42)+br,-s*.2));put(j+1,mvTo(-s*1,s>0?.12:.20,s>0?.20:.12,-s*1.5));put(j+2,mvTo(-s*1,s>0?.22:.34,s>0?-.22:-.34,-s*1.5))}
  else if(kind===6||kind===8){/* like a footballer: arms hanging from broad shoulders, a little away from the body, elbows soft, the hands half closed */const e=kind===8?.10:0,eb=kd!=null?.16:.34;put(j,mvTo(s*(.27+d*.4),-1,-.10-br+e*(s>0?1:-1),-s*.12));put(j+1,mvTo(-s*(kd!=null?.02:.10),-1,eb+br*2+e,-s*.35));put(j+2,mvTo(-s*.06,-1,.16,-s*.15))}
  else if(kind<2||kind===9){/* behind the back */put(j,mvTo(s*.10,-1,-.30+br,-s*.10));put(j+1,mvTo(-s*(.52+(s>0?.05:0)),-.80,-.36,-s*.8));put(j+2,mvTo(-s*.9,-.45,-.12,-s*1.1))}
  else if(kind===2){/* one hand over the other, in front */put(j,mvTo(s*.17,-1,.13+br,-s*.3));put(j+1,mvTo(-s*1.32,-.95,.80+(s>0?.20:0),-s*1.1));put(j+2,mvTo(-s*.62,-.92,.12,-s*1.4))}
  else if(kind===5&&s<0){/* a hand on the hip */put(j,mvTo(-.87,-1,-.12+br,.15));put(j+1,mvTo(.51,-.76,.34,.5));put(j+2,mvTo(.24,-.96,.04,.9))}
  else{/* at the sides */put(j,mvTo(s*(.15+d),-1,-.05+br,0));put(j+1,mvTo(s*.05,-1,.17+d,0));put(j+2,mvTo(s*.0,-1,.12,0))}}
 if(kind>=6){/* a stance: feet wider than the hips, toes out, both legs strong, and the weight wanders slowly from one to the other */const m=Math.sin(t*.37)*.018,a=.5+.5*clamp(Math.sin(t*.37)*1.6,-1,1);put(1,mvMul(mvAx(0,0,1,m*.7),mvAx(1,0,0,-.055-br)));for(const[j,s,q]of[[9,1,a],[12,-1,1-a]]){const X1=s*.145+m,X2=s*.105+m;put(j,mvTo(X1,-1,.045+.05*q,s*.16));put(j+1,mvTo(X2,-1,-.045-.06*q,s*.12));put(j+2,mvMul(mvAx(0,0,1,-X2*.0),mvAx(0,1,0,s*(.20+.05*(p.k%3)))))}}else{/* feet a little apart and turned out; the weight on one leg, the other knee soft */const a=.5+.5*clamp(Math.sin(t*.43)*2.2,-1,1);for(const[j,s,q]of[[9,1,a],[12,-1,1-a]]){put(j,mvTo(s*.075+sw*.8,-1,.02+.10*q,s*.10));put(j+1,mvTo(s*.03+sw*.8,-1,-.03-.12*q,s*.10));put(j+2,mvAx(0,1,0,s*(.16+.06*(p.k%3))))}}
 return T}
/* two bones to a point: keeps the knee on the side where the clip has it */
function mvLeg(h,t,xa,qf,O,s,soft=0){const B=G3B;let dx=t[0]-h[0],dy=t[1]-h[1],dz=t[2]-h[2],D=hyp3(dx,dy,dz)||1e-4;// Near full extension a hard clamp makes the knee snap straight in one frame.
 const M2=B.th+B.sh-.003,E=soft>0&&D>M2-soft?M2-soft*Math.exp(-(D-M2+soft)/soft):clamp(D,.16,M2);dx/=D;dy/=D;dz/=D;
 /* hinge across the leg, square to the line from hip to ankle */
 let k=xa[0]*dx+xa[1]*dy+xa[2]*dz,x=xa[0]-dx*k,y=xa[1]-dy*k,z=xa[2]-dz*k,l=hyp3(x,y,z)||1;x/=l;y/=l;z/=l;const fx=y*dz-z*dy,fy=z*dx-x*dz,fz=x*dy-y*dx,/* minus forward */ca=clamp((B.th*B.th+E*E-B.sh*B.sh)/(2*B.th*E),-1,1),sa=Math.sqrt(1-ca*ca),kn=[h[0]+B.th*(dx*ca-fx*sa),h[1]+B.th*(dy*ca-fy*sa),h[2]+B.th*(dz*ca-fz*sa)],an=[h[0]+dx*E,h[1]+dy*E,h[2]+dz*E];
 const put=(key,a,b)=>{const yx=a[0]-b[0],yy=a[1]-b[1],yz=a[2]-b[2],q=hyp3(yx,yy,yz)||1,Y=[yx/q,yy/q,yz/q],Z=[y*Y[2]-z*Y[1],z*Y[0]-x*Y[2],x*Y[1]-y*Y[0]];O[key]={x:[x,y,z],y:Y,z:Z,p:a}};put('th'+s,h,kn);put('sh'+s,kn,an);O['ft'+s]={q:qf,p:an};return an}
/* What a leg may do on its way to the ball. h: the hip, t: where the ankle is asked to go, mid: the middle of the hips, o: the other ankle.
   Never quite straight, across the body only in front of the leg he stands on, not too far out, and with room for the other foot */
function legRoom(h,t,sx,mid,o){const L=(G3B.th+G3B.sh)*.965,z=t[2]-h[2],n=t.slice();let out=(t[0]-mid)*sx;
 out=clamp(out,.05-.19*mvE((Math.max(z,o?t[2]-o[2]-.14:z)-.12)/.30),.46);n[2]=Math.max(n[2],h[2]-.16);n[0]=mid+out*sx;
 if(o){const dx=(n[0]-o[0])*sx,dz=(n[2]-o[2])*(dx<.05?.6:1),m=.175*(1-mvE((Math.abs(n[1]-o[1])-.20)/.20));if(dx*dx+dz*dz<m*m)n[0]+=sx*(Math.sqrt(Math.max(0,m*m-dz*dz))-dx)}
 const y=h[1]-n[1],w=hyp3(n[0]-h[0],n[2]-h[2]),q=Math.sqrt(Math.max(.01,L*L-y*y));if(w>q){n[0]=h[0]+(n[0]-h[0])*q/w;n[2]=h[2]+(n[2]-h[2])*q/w}return n}
/* the knee: which way it points, seen along the thigh, against where it would point if the thigh had only been swung there from hanging down under the hips (qp). A hip turns it so far out and so far in, then the hinge comes round to where it can bend */
function kneeLimit(N,S,h,t,qp,sx){const d=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],unit=(x,y,z)=>{const m=hyp3(x,y,z)||1;return[x/m,y/m,z/m]},A=N['th'+S].p,K=N['sh'+S].p,u=unit(K[0]-A[0],K[1]-A[1],K[2]-A[2]),l=unit(t[0]-h[0],t[1]-h[1],t[2]-h[2]),q=N['th'+S].x,f=[l[1]*q[2]-l[2]*q[1],l[2]*q[0]-l[0]*q[2],l[0]*q[1]-l[1]*q[0]],F=mvRot(qp,0,0,1),G=mvRot(qp,0,-1,0),e=d(F,u)/Math.max(.05,1+d(G,u)),r=unit(F[0]-(u[0]+G[0])*e,F[1]-(u[1]+G[1])*e,F[2]-(u[2]+G[2])*e),o=[u[1]*r[2]-u[2]*r[1],u[2]*r[0]-u[0]*r[2],u[0]*r[1]-u[1]*r[0]];
 const a=Math.atan2(-d(f,o)*sx,d(f,r)),b=clamp(a,-.58,.92);if(a===b)return null;const w=-(b-a)*sx;return mvRot(mvAx(l[0],l[1],l[2],w),q[0],q[1],q[2])}
/* the ankle turns and tips only so far against the shin, whatever the clip and the ground ask for */
function ankleLimit(N,S,foot,sx){const F=N['sh'+S],d=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];let z=mvRot(foot,0,0,1);const a=Math.atan2(d(z,F.x),d(z,F.z))*sx,b=clamp(a,-.56,.66);if(b!==a&&Math.abs(d(z,F.y))<.9)foot=mvMul(foot,mvAx(0,1,0,(b-a)*sx));
 {const e=Math.asin(clamp(d(mvRot(foot,0,0,1),F.y),-1,1)),c=clamp(e,-.98,.62);if(c!==e)foot=mvMul(foot,mvAx(1,0,0,e-c))}
 const y=mvRot(foot,0,1,0),q=Math.asin(clamp(d(y,F.x),-1,1)),w=clamp(q,-.50,.50);if(w!==q)foot=mvMul(foot,mvAx(0,0,1,q-w));/* and the toes stay above the grass: they bend up as far as they go, and the heel lifts for the rest (what is returned) */let g=N['ft'+S].p[1]+mvRot(foot,0,-.02,.15)[1];if(g<.004){const e=Math.asin(clamp(d(mvRot(foot,0,0,1),F.y),-1,1)),r=Math.min(Math.asin(Math.min(.5,(.004-g)/.15)),Math.max(0,.60-e));foot=mvMul(foot,mvAx(1,0,0,-r));g=N['ft'+S].p[1]+mvRot(foot,0,-.02,.15)[1]}N['ft'+S].q=foot;return Math.max(0,.004-g)}
const pose_=k=>k[0]!=='|';
/* blend the clip into the finished rig, before the parts are scaled to the player's build */
function mvRig(p,J,O,R0,build){const o=J.mv,st=p.g3;if(!o||!st)return;const PS=G3C.PS*(p.ref?.97:1),c=Math.cos(J.yaw),s=Math.sin(J.yaw),ox=p.x*68,oz=p.y*105,cur=st.mq||(st.mq=new Float32Array(63)),fresh=!st.mok;
 /* the programmed pose as turns in the player's own frame (yaw taken out) */
 const iq=-Math.sin(J.yaw/2),iw=Math.cos(J.yaw/2),P0=st.mp||(st.mp=new Float32Array(62)),len=(m,i)=>Math.sqrt(m[i]*m[i]+m[i+1]*m[i+1]+m[i+2]*m[i+2]);
 const arms=o.up<1||!o.arms||J.abL||J.abR||J.tuckL||J.tuckR,legs=o.lg<1;/* the clip replaces the rest anyway */
 for(let j=0;j<15;j++){if(j>8?!legs:j>2&&!arms){P0[j*4+3]=1;continue}const m=O[MVB[j]];mvQ(m,len(m,0),len(m,4),len(m,8),MVQ);/* the turn as it is, then the yaw off it: rounded once, on the way into the row */const a=MVQ[0],b=MVQ[1],d=MVQ[2],e=MVQ[3],n=j*4;P0[n]=iw*a+iq*d;P0[n+1]=iw*b+iq*e;P0[n+2]=iw*d-iq*a;P0[n+3]=iw*e-iq*b}
 const loc=m=>{const x=(m[12]-ox)/PS,y=m[13]/PS,z=(m[14]-oz)/PS;return[x*c-z*s,y,x*s+z*c]},HL=loc(O.thL),HR=loc(O.thR),hip=[(HL[0]+HR[0])/2,(HL[1]+HR[1])/2,(HL[2]+HR[2])/2],aL=loc(O.ftL),aR=loc(O.ftR),Q=st.mvT||(st.mvT=new Float32Array(62));
 Q.set(P0);const q=o.q;
 if(o.up||o.lg){
  /* leaning into a turn, pushing off, braking, shoulder contact: on top of the clip */
  const b=J.jb||J,ln=(J.lean-b.lean)*(o.tr?.25:.9)+(o.bow||0),rl=J.roll*(o.gait?1:o.tr?.35:.5),tw=o.gait||o.idle!=null?J.tw-b.tw:0;
  if(ln||rl||tw){const T=mvMul(mvMul(mvAx(0,0,1,rl),mvAx(1,0,0,ln)),mvAx(0,1,0,tw));for(let j=1;j<9;j++)if(j!==2)mvPre(T[0],T[1],T[2],T[3],q,j*4)}
  if(o.up){mvMix(Q,q,o.up,0,2);mvMix(Q,q,o.up*Math.max(p.rowK||0,o.kick||o.floor?1:o.soft?.7:.25),2,3);const al=o.arms?clamp(J.abL*1.5+(J.tuckL||0)*2,0,1):0,ar=o.arms?clamp(J.abR*1.5+(J.tuckR||0)*2,0,1):0;mvMix(Q,q,o.up*(1-al*.85),3,6);mvMix(Q,q,o.up*(1-ar*.85),6,9)}
  if(o.lg)mvMix(Q,q,o.lg,9,15);
  if(o.y!=null){const y=o.y-(o.floor||o.kick?0:(o.tr?.2:o.gait?.45:.85)*Math.max(0,J.drop-(o.gait?.10:.13)));hip[1]+=(y+(o.rise||0)*o.gait-hip[1])*Math.max(o.lg,o.idle!=null?.8*o.up:0);if(o.gait)hip[0]+=q[61]*o.gait*.8}
 }
 if(p.air&&p.slot&&(p.pose==='header'||p.pose==='nod'||p.pose==='chest'))mvAir(p,Q,hip,build,PS,(x,z)=>[(x*c-z*s)/PS,(x*s+z*c)/PS]);
 /* from one movement to the next: start where the body is, never jump */
 /* the difference to the last picture is kept as a turn per bone and fades out on top of the new movement, so the legs never stop
    or cut across. The same when a clip jumps on its own (another side, another foot) */
 const el=st.mvdt||0,raw=st.rq||(st.rq=new Float32Array(60)),far=st.rx!=null&&Math.abs(ox-st.rx)+Math.abs(oz-st.rz)>1.2;let brk=st.mkey!==o.key?1:0;st.rx=ox;st.rz=oz;if(far)st.mvS=null;
 if(!brk&&!fresh){const lim=Math.cos(Math.min(1.3,Math.max(.55,26*el)));for(let j=0;j<14;j++){if(j===11)continue;const n=j*4;if(Math.abs(raw[n]*Q[n]+raw[n+1]*Q[n+1]+raw[n+2]*Q[n+2]+raw[n+3]*Q[n+3])<lim){brk=2;break}}}
 mv60(raw,Q);if(!st.mq0)st.mq0=new Float32Array(63);const cut=fresh||far;
 /* inertialization: at a change the body keeps both where it was and how fast every part was moving. The difference to the new movement is a
    turn (and a turning speed) per bone that dies away like a damped spring, so nothing stops, snaps or starts from rest */
 const F=st.mf||(st.mf=new Float32Array(126)),P=st.mq0,I=st.mI;
 if(brk){st.mkey=o.key;if(!cut){const T=brk===2?.17:o.soft?.34:o.kick?.10:o.floor?.15:pose_(o.key)?.2:.27,d1=Math.max(.004,el),e0=Math.max(.004,st.mel||el),/* only a real change of movement carries speed along; a jump inside one, or a second change right after the first, starts from rest, or the turns would add up */keep=brk===1&&!(I&&I.n<5)&&el>.004&&st.mel>.004&&st.mel<.05?1:0;
   for(let j=0;j<15;j++){const n=j*4,v=mvLog(cur,n,P,n),a=mvLog(cur,n,Q,n),z=hyp3(v[0],v[1],v[2])/e0,c=keep*(z>MVW?MVW/z:1);
    for(let i=0;i<3;i++){const w=v[i]/e0*c;F[j*3+i]=a[i]+w*d1;F[63+j*3+i]=w}}
   for(let i=0;i<3;i++){const w=keep*clamp((cur[60+i]-P[60+i])/e0,-2.2,2.2);F[45+i]=cur[60+i]+w*d1-hip[i];F[108+i]=w}
   st.mI={T,K:3.36/T,U:3.36/(o.kick?T*2:T),n:0,keep}}}
 else if(I&&I.n===1&&I.keep){/* one picture later the speed of the new movement is known too: only the difference has to die away */
  const d1=Math.max(.004,el);for(let j=0;j<15;j++){const v=mvLog(Q,j*4,st.mraw,j*4),z=hyp3(v[0],v[1],v[2])/d1,c=z>MVW?MVW/z:1;for(let i=0;i<3;i++)F[63+j*3+i]=clamp(F[63+j*3+i]-v[i]/d1*c,-MVW,MVW)}
  for(let i=0;i<3;i++)F[108+i]-=clamp((hip[i]-st.mhip[i])/d1,-2.2,2.2)}
 if(cut)st.mI=null;st.mel=el;
 let w=1;{const I=st.mI;if(I){I.n++;let big=0;
   if(I.n>1)for(let j=0;j<16;j++){const k=j===0||j>8&&j<15?I.K:j===15?I.K:I.U,x=j*3,e=Math.exp(-k*el);for(let i=0;i<3;i++){const p=F[x+i],v=F[63+x+i],q=(v+k*p);F[x+i]=(p+q*el)*e;F[63+x+i]=(v-k*q*el)*e}}
   for(let j=0;j<15;j++){const x=j*3,a=hyp3(F[x],F[x+1],F[x+2]);if(a>big)big=a;if(a<1e-4)continue;const h=Math.min(a,2.6)/2,s=Math.sin(h)/a;mvPre(F[x]*s,F[x+1]*s,F[x+2]*s,Math.cos(h),Q,j*4)}
   for(let i=0;i<3;i++)hip[i]+=F[45+i];
   if(I.n>3&&big<.012&&Math.abs(F[45])+Math.abs(F[46])+Math.abs(F[47])<.004)st.mI=null;else w=0}}
 st.mraw=st.mraw||new Float32Array(60);st.mraw.set(raw);st.mhip=st.mhip||[0,0,0];for(let i=0;i<3;i++)st.mhip[i]=hip[i]-(st.mI?F[45+i]:0);
 if(!o.up&&!o.lg&&w>=1&&!st.fot&&!(o.hand>.02)){st.mq0.set(cur);mv60(cur,Q);cur[60]=hip[0];cur[61]=hip[1];cur[62]=hip[2];st.mok=1;st.mvS=null;st.fp0=st.ff;st.ff=[aL,aR];st.fr=[aL,aR];return}
 const FT=[];
 st.mq0.set(cur);mv60(cur,Q);cur[60]=hip[0];cur[61]=hip[1];cur[62]=hip[2];st.mok=1;
 st.aK=st.aS=0;if(p.e&&p.slot&&!p.pose&&!st.rv){
   // Soften the knees under the loaded hip as the torso changes heading.
   hip[1]-=(.028)*clamp(-(p.drive||0),0,1)+(.014)*Math.abs(p.cut||0);hip[0]+=.012*(p.cut||0);
   /* he leans into the first steps, from the hips up and with the hips in front of his feet, and sits back when he brakes */
   const aL=GP.anim,aD=st.aD=(st.aD||0)+((p.drive||0)-(st.aD||0))*(1-Math.exp(-el/.11)),aF=p.ref?0:Math.max(0,aD),aB=p.ref?0:Math.max(0,-aD);
   mvTilt(Q,1,(.06)*(p.drive||0)+.068*clamp(-(p.drive||0),0,1)+aL.lean*aF-aL.brake*aB);mvTilt(Q,2,-.048*(p.drive||0)-aL.lean*.35*aF);
   mvTilt(Q,0,aL.lean*.45*aF-aL.brake*.3*aB);/* the hips move, the boots stay where they were: taken back below */st.aK=aL.sink*(aF+aB);st.aS=aL.sink*(aF-1.3*aB);hip[1]-=st.aK
   const swing=.095*(p.cut||0)+.05*clamp(-(p.drive||0),0,1)*Math.sin(p.ph);
   mvTilt(Q,3,swing);mvTilt(Q,6,-swing)
 }
 /* the lean from the boots up comes and goes with the stride, never from one picture to the next */const gw=o.gait?o.lg:0;st.gw=cut||st.gw==null||o.floor||o.kick?gw:st.gw+clamp(gw-st.gw,-el/.18,el/.18);const iF=(J.inF||0)*st.gw+st.aS,iS=(J.inS||0)*st.gw;hip[0]+=iS;hip[2]+=iF;hip[1]-=.5*(iF*iF+iS*iS)+(iF<0?-.22*iF:0);
 const g=j=>[Q[j*4],Q[j*4+1],Q[j*4+2],Q[j*4+3]],add=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]],N={},B=G3B,qp=g(0),qt=g(1),qh=g(2);
 const toBody=(x,y,z)=>{x=(x-ox)/PS;z=(z-oz)/PS;return[x*c-z*s,y/PS,x*s+z*c]};
 // Save the original hip sockets for the boot trajectories. Solve
 // the knees from the stabilised pelvis to the same contact targets.
 const sockets=o.steadyRun?qp.slice():null;
 const drift=o.steadyRun?q[61]*o.gait*.8*.62*o.steadyRun:0;
 if(sockets){
   const anchor=mvAx(1,0,0,.155+.05*mvE((o.step-3)/1.2));
   mvMix(qp,anchor,.63*o.steadyRun,0,1);
   hip[0]-=drift;
 }
 // During running support, the hip settles over the planted boot.
 // Keep the original ankle paths so compression bends the knees.
 let compression=0;
 if(o.steadyRun){
   const stride=o.phase-o.fc[0];
   const loaded=.5+.5*Math.cos(4*Math.PI*(stride-.025));
   compression=o.steadyRun*(.014+.037*loaded)*(1-.55*clamp(-(p.drive||0),0,1));
   hip[1]-=compression;
 }
 /* the hips go with the foot that reaches for the ball: a little lower, a little closer, and that side of them forward */
 if(J.touch&&!p.pose){const q=J.touch,g=toBody(q.x,q.y,q.z),k=q.w,h=add(hip,mvRot(qp,q.foot*.095,0,0)),x=g[0]-h[0],z=g[2]-h[2],w=hyp3(x,z)||1,over=hyp3(x,g[1]-h[1],z)-(B.th+B.sh)*.93,m=clamp(over/.12,0,1)*k;/* the ball on the other side of the middle: his weight goes over the leg he stands on, that way */const s=clamp((x+q.foot*.095)*-q.foot-.04,0,.10)*k*-q.foot;st.hr=[.07*m,x/w*.04*m+s,z/w*.05*m];const a=-q.foot*.24*k*clamp(z/.45,-.5,1),v=mvMul(mvAx(0,1,0,a),qp);for(let i=0;i<4;i++)qp[i]=v[i]}
 {const T=!p.pose&&J.touch&&st.hr||[0,0,0],H=st.hs||(st.hs=[0,0,0]),v=cut?1:1-Math.exp(-el/.045);for(let i=0;i<3;i++)H[i]+=(T[i]-H[i])*v;hip[1]-=H[0];hip[0]+=H[1];hip[2]+=H[2]}
 const pc=add(hip,mvRot(qp,0,.02,0));N.shorts={q:qp,p:pc};const sp=add(pc,mvRot(qp,0,B.sp,0));N.torso={q:qt,p:sp};const nk=add(sp,mvRot(qt,0,B.tor*build.height+.12,0)),qn=[...qt];{let d=0;for(let i=0;i<4;i++)d+=qt[i]*qh[i];let l=0;for(let i=0;i<4;i++){qn[i]=qt[i]*.5+qh[i]*(d<0?-.5:.5);l+=qn[i]*qn[i]}l=Math.sqrt(l);for(let i=0;i<4;i++)qn[i]/=l}N.neck={q:qn,p:nk};N.head={q:qh,p:add(add(nk,mvRot(qn,0,.008,0)),mvRot(qh,0,.1,0))};
 [['L',1,3],['R',-1,6]].forEach(([S,sx,j])=>{const a=add(sp,mvRot(qt,sx*B.shX*build.width,B.shY*build.height,0)),q1=g(j),q2=g(j+1),q3=g(j+2),e=add(a,mvRot(q1,0,-B.ua,0)),h=add(e,mvRot(q2,0,-B.fa-.03,0));
  /* to the ball with both hands, or with the near one when it is too far to the side for the other */
  if(o.hand>.02){const b=st.hb0||M.ball,bl=toBody(b.x*68,b.z*3.2+G3C.BR*.7,b.y*105),L1=B.ua,L2=B.fa+.03,side=bl[0]*sx,t=[bl[0]+sx*.085,bl[1],bl[2]-.05],dst=hyp3(t[0]-a[0],t[1]-a[1],t[2]-a[2]),W=o.hand*(1-mvE((dst-.72)/.5))*(side<-.55&&o.raw!==1?.25:1);
   if(W>.02){const g2=h.map((v,i)=>v+(t[i]-v)*W);let d=g2.map((v,i)=>v-a[i]),D=Math.hypot(...d)||.01;d=d.map(v=>v/D);D=clamp(D,.14,L1+L2-.006);let p2=e.map((v,i)=>v-a[i]+(i===0?sx*.10:i===1?-.06:0)),dt=p2[0]*d[0]+p2[1]*d[1]+p2[2]*d[2];p2=p2.map((v,i)=>v-d[i]*dt);const pl=Math.hypot(...p2)||1,ca=clamp((L1*L1+D*D-L2*L2)/(2*L1*D),-1,1),sa=Math.sqrt(1-ca*ca),e2=a.map((v,i)=>v+L1*(d[i]*ca+p2[i]/pl*sa)),h2=a.map((v,i)=>v+d[i]*D);
    const fr=(u0,u1,qq)=>{let y=u0.map((v,i)=>v-u1[i]);const l=Math.hypot(...y)||1;y=y.map(v=>v/l);let x=mvRot(qq,1,0,0);const k=x[0]*y[0]+x[1]*y[1]+x[2]*y[2];x=x.map((v,i)=>v-y[i]*k);const m=Math.hypot(...x)||1;x=x.map(v=>v/m);return{x,y,z:[x[1]*y[2]-x[2]*y[1],x[2]*y[0]-x[0]*y[2],x[0]*y[1]-x[1]*y[0]]}},A=fr(a,e2,q1),F=fr(e2,h2,q2);
    N['ua'+S]={...A,p:a};N['fa'+S]={...F,p:e2};N['hn'+S]={...F,p:h2};return}}N['ua'+S]={q:q1,p:a};N['fa'+S]={q:q2,p:e};N['hn'+S]={q:q3,p:h}});
 /* a ball along the ground is about to reach him: the boot nearest to it, or the one that swings through just then, goes out to meet it */
 {const e=p.e,E=M.e2,w=E&&!M.rep&&!p.pose&&p.slot&&e&&e.rce!=null&&E.t-(e.rcT??-9)<.05&&M.carrier!==p&&M.ball.z<.45?mvE((.21-e.rce)/.17):0;
  if(w>0){if(!st.rk){const bx=M.ball.x*68-ox,bz=M.ball.y*105-oz,sp=hyp3(p.vx*68e3,p.vy*105e3);if(sp>2&&o.phase!=null){const a=o.phase+e.rce*sp/(strideLength(sp)*(st.rat||1));st.rk=a-Math.floor(a)>.5?-1:1}else st.rk=-(bx*c-bz*s)+.05*footOf(p)<0?-1:1}st.rw=w}
  else if(!p.pose||p.pose!=='trap')st.rk=0}
 /* how much of this is a stride: below a slow walk he takes the small steps of the simulation */
 const gs=!o.tr&&o.key[0]==='|'&&!p.pose?Math.min(o.lg,o.gait):o.lg;
 if((p.pose==='lunge'||p.pose==='slide')&&p.air&&p.pt<(p.pose==='slide'?480:260)){const f=p.dd>0?-1:1,w=g3Ramp(p.pt,0,58)*(1-g3Ramp(p.pt,p.pose==='slide'?380:200,p.pose==='slide'?480:260));J.carry={foot:f,weight:w,big:1,tk:1,x:ox+p.air[0],y:.10,z:oz+p.air[1]}}
 /* feet: where the clip has them, the stride stretched to the ground actually covered, then held still while they carry weight */
 const toW=v=>[ox+PS*(v[0]*c+v[2]*s),PS*v[1],oz+PS*(v[2]*c-v[0]*s)],toL=(x,y,z)=>{x=(x-ox)/PS;z=(z-oz)/PS;return[x*c-z*s,y/PS,x*s+z*c]};
 [['L',1,9,aL],['R',-1,12,aR]].forEach(([S,sx,j,pa],i)=>{const h=add(hip,mvRot(qp,sx*.095,0,0)),q1=g(j),q2=g(j+1),xa=mvRot(q1,1,0,0);const origin=sockets?add(hip,mvRot(sockets,sx*.095,0,0)):h;
  if(sockets){origin[0]+=drift;origin[1]+=compression}
  let t=add(add(origin,mvRot(q1,0,-B.th,0)),mvRot(q2,0,-B.sh,0));const lg=o.lg,ga=o.gait*lg;t[0]-=iS;t[2]-=iF;t[1]+=st.aK;if(o.rise)t[1]-=o.rise*ga;if(o.fwd)t[2]-=o.fwd*ga;if(o.tall)t[1]-=o.tall;
  if(ga>0&&o.k!==1){const a=o.ax,n=a?0:h[0]-iS+sx*.2;t[a]+=(( t[a]-(a?h[2]-iF:n))*(o.k-1))*ga}
  if(ga>0&&o.dl){/* the stride goes where he goes, also while the body is still turning */const a=o.dl*ga,n0=h[0]-iS+sx*(o.ax?.05:.2),hz=h[2]-iF,x=t[0]-n0,z=t[2]-hz,A=Math.sin(a),B1=Math.cos(a);t[0]=n0+x*B1+z*A;t[2]=hz+z*B1-x*A}
  /* slow and standing: the stepping feet of the simulation, planted in the world */
  if(J.ikw>0&&st.fp&&!o.kick&&!o.floor&&gs<1){const f=st.fp[i],z=toL(f[0],f[1]+G3C.PS*.055,f[2]),k=J.ikw*(1-mvE((gs-.3)/.3));t=t.map((v,n)=>v+(z[n]-v)*k)}
  let foot=g(j+2),free=1;/* 0: this boot carries weight and is not at anybody's disposal */
  /* a foot that carries weight stays where it came down; what that costs is given back while it swings */
  {const Z=st.mvS||(st.mvS=[{x:0,z:0,X:.5,Z:.5,cy:null,f:.5,k:0},{x:0,z:0,X:.5,Z:.5,cy:null,f:.5,k:0}]),l=Z[i];if(o.gait>.05&&o.phase!=null){const r=o.phase-o.fc[i*2],n=Math.floor(r+.5),f=r-n,e=Math.min(o.fc[i*2+1]*.46,.35/o.step),W=toW(t);
    free=o.lg>.5?mvE((Math.abs(f)-e)/.09):1;
    if(Math.abs(f)<=e){if(l.cy!==n||f<l.f){l.cy=n;l.X=W[0]+l.x;l.Z=W[2]+l.z}l.f=f;let x=l.X-W[0],z=l.Z-W[2];const d=hyp3(x,z);if(d>.36){x*=.36/d;z*=.36/d;l.X=W[0]+x;l.Z=W[2]+z}l.x=x;l.z=z}
    else{l.cy=null;const q=Math.exp(-el/.06);l.x*=q;l.z*=q;{/* clear of the grass before and after */const up=.055+(st.mode?.05:.04+.035*mvE((o.step-1.4)/1))*(1-Math.pow(1-clamp((Math.abs(f)-e)/(f<0?.07:.10),0,1),2))*o.gait;if(t[1]<up)t[1]=up}}
    l.k=(l.k||0)+clamp((gs>.42?1:0)-(l.k||0),-el/.12,el/.12);const k=mvE(l.k),x=l.x*k/PS,z=l.z*k/PS;t[0]+=x*c-z*s;t[2]+=x*s+z*c}else l.cy=null,l.x=l.z=0}
  if(o.kick){/* the standing foot stays where it was put down; the other one meets the ball */
   if(sx!==-o.kick&&st.support){const W=toW(t);if(!st.mvP||st.mvP.t>p.pt)st.mvP={x:W[0],z:W[2]};st.mvP.t=p.pt;const z=toL(st.mvP.x+(st.support[0]-st.mvP.x)*.5,W[1],st.mvP.z+(st.support[1]-st.mvP.z)*.5),k=.85*(J.plantWeight||0);t[0]+=(z[0]-t[0])*k;t[2]+=(z[2]-t[2])*k;t[1]+=(.055-t[1])*k*.8}
   else if(sx===-o.kick){const b=M.ball;if(o.hitW>.02&&st.kb){const z=toL(st.kb[0]+(o.thr?o.thr[0]+p.vx*68000*Math.max(0,((p.pt||0)-(p.kickTo?.hit??105))/1000):0),0,st.kb[1]+(o.thr?o.thr[1]+p.vy*105000*Math.max(0,((p.pt||0)-(p.kickTo?.hit??105))/1000):0)),k=o.hitW*.95,dx=clamp(z[0]-t[0],-.62,.62),dz=clamp(z[2]-.15-t[2],-.62,.62);t[0]+=dx*k;t[2]+=dz*k;t[1]+=(Math.max(.075,Math.min(p.kickTo?.vol?1.1:.5,b.z*3.2/PS+.08))-t[1])*k}}}
  /* taking the ball down: the boot goes to meet it, between the ball and his own body, gives with it and stays on it while it dies. Sole on top, or the side of the boot */
  const rk=st.rk&&!p.pose&&sx===-st.rk;
  if(rk||p.pose==='trap'&&J.plant&&sx===-J.plant){const b=M.ball,bx=b.x*68,bz=b.y*105,dx=bx-ox,dz=bz-oz,d=hyp3(dx,dz)||1,sole=st.vr===1,q=sole?.10:.20*PS,z=toL(bx-dx/d*q,0,bz-dz/d*q),w0=rk?st.rw*free:Math.max(J.plantWeight||0,(p.pt||0)<190&&st.twp?.9:0)*mvE((1.32-d)/.4)*mvE((.75-b.z)/.3);if(rk){/* not there yet: he holds the boot out on the line it comes along */const f=Math.min(d-q,.62)/d;const y=toL(ox+dx*f,0,oz+dz*f);z[0]=y[0];z[2]=y[2]}st.tw=(cut||st.twp!==1?0:st.tw||0);st.tw+=(w0-st.tw)*(1-Math.exp(-el/.035));st.twp=1;
   const k=st.tw,y=Math.max(sole?.26:.085,Math.min(.6,b.z*3.2/PS+.09)),X=z[0]-t[0],Y=y-t[1],Zz=z[2]-t[2],m=hyp3(X,Y,Zz),c1=k*Math.min(1,.7/(m||1));t=[t[0]+X*c1,t[1]+Y*c1,t[2]+Zz*c1];if(!sole)foot=mvMul(foot,mvAx(0,1,0,(st.vr===2?.5:-.7)*sx*k*-1))}
  else if(p.pose!=='trap'&&!st.rk)st.twp=0;
  if(J.carry&&J.carry.foot===sx){const z=toL(J.carry.x,J.carry.y,J.carry.z),k=J.carry.weight*(J.carry.tk?1:free)*(1-mvE((hyp3(z[0]-t[0],z[1]-t[1],z[2]-t[2])-(J.carry.tk?.9:J.carry.big?.45:.38))/.4));t=t.map((v,n)=>v+(z[n]-v)*k);if(J.carry.turn)foot=mvMul(foot,mvAx(0,1,0,J.carry.turn*k*.7))}
  /* the same for everything that is no stride: taking the ball down, tricks, headers, a pass on the move. The boot stays put, and when
     the body has gone too far for it, it is lifted and set down again instead of gliding along */
  {const Z=st.mvG||(st.mvG=[{x:0,z:0,X:.5,Z:.5,s:0,sx:.5,sz:.5,on:0,w0:null},{x:0,z:0,X:.5,Z:.5,s:0,sx:.5,sz:.5,on:0,w0:null}]),l=Z[i],q=Z[1-i];if(cut||far){l.on=0;l.x=l.z=l.s=0}
   const act=!o.floor&&!o.raw&&!(o.gait>.05&&o.phase!=null&&o.lg>.5)&&sx!==-(o.kick||0)&&!(J.carry&&J.carry.foot===sx&&J.carry.weight*free>.12)&&!(o.kick&&st.support)&&!(J.ikw>.5&&gs<.5)&&!J.air,/* a boot on its way somewhere is not put down in passing, it is carried clear of the grass */W0=toW(t),mv=l.w0&&el>.004&&!cut&&!far?hyp3(W0[0]-l.w0[0],W0[2]-l.w0[2])/el:0;l.w0=W0;
   if(act&&!l.on&&!(l.s>0)&&mv>3&&!(o.gait>.05))t[1]=Math.max(t[1],.055+.06*Math.min(1,(mv-3)/2.5));
   if(l.s>0){l.s=Math.max(0,l.s-el/.15);const v=mvE(l.s);l.x=l.sx*v;l.z=l.sz*v;t[1]=Math.max(t[1],.055+.085*Math.sin(Math.PI*(1-l.s)));l.on=0}
   else if(act&&t[1]<(l.on?.105:.080)){const W=toW(t);if(!l.on){l.on=1;l.X=W[0]+l.x;l.Z=W[2]+l.z}l.x=l.X-W[0];l.z=l.Z-W[2];const d=hyp3(l.x,l.z),m=o.tr?(q.s>0?.46:.42):q.s>0?.36:.25;if(d>m){l.x*=m/d;l.z*=m/d;l.sx=l.x;l.sz=l.z;l.s=1;l.on=0}}
   else{l.on=0;const v=Math.exp(-el/.06);l.x*=v;l.z*=v}
   if(l.x||l.z){const x=l.x/PS,z=l.z/PS;t[0]+=x*c-z*s;t[2]+=x*s+z*c}}
  /* and whatever still made this foot jump fades out too */
  {const R=st.fr&&st.fr[i],D=st.ff&&st.ff[i],F=st.fo||(st.fo=[[0,0,0,0],[0,0,0,0]]),q=F[i];FT[i]=t.slice();if(!cut&&R&&(brk||hyp3(t[0]-R[0],t[1]-R[1],t[2]-R[2])>Math.max(.3,(o.kick?26:17)*el))){const G=st.fp0&&st.fp0[i]||D;for(let n=0;n<3;n++)q[n]=2*D[n]-G[n]-t[n];q[3]=brk&&st.mI?st.mI.T:.15;q[4]=0}
   if(cut)q[3]=0;if(q[3]){const v=1-mvE(q[4]/q[3]);q[4]+=el;if(v<=0)q[3]=0;else{const v2=v*(sx===-o.kick?1-(o.hitW||0):1);for(let n=0;n<3;n++)t[n]+=q[n]*v2}}
   /* a pass along the ground: the foot stays low after the ball, it does not swing up like a shot */{const F=st.fol,me=F&&F.low&&sx===(F.m?1:-1)&&F.dir&&F.t>F.c.hit;if((o.low&&sx===-o.kick||me)&&t[1]>.22)t[1]=.22+(t[1]-.22)*.38;
    /* and it goes the way the ball went, not across his own body */if(me){const a=F.dir,h0=toW(h),W=toW(t),q=(W[0]-h0[0])*a[1]-(W[2]-h0[2])*a[0],w=.85*Math.min(1,F.k*1.6),z=toL(W[0]-q*a[1]*w,W[1],W[2]+q*a[0]*w);t[0]=z[0];t[2]=z[2]}}}
  {const y=o.floor||o.raw?.04:.055;if(t[1]<y)t[1]=y}
  /* the last word: a boot that carries weight is where it was in the last picture, whatever was still fading out above. The rest is given back in the air */
  {const Z=st.mvL||(st.mvL=[{x:0,z:0,X:.5,Z:.5,id:null,on:false},{x:0,z:0,X:.5,Z:.5,id:null,on:false}]),l=Z[i],P=st.mvS[i],G=st.mvG[i],on=!cut&&!o.floor&&!o.raw&&sx!==-(o.kick||0)&&t[1]<.10&&(P.cy!=null&&P.k>.5||G.on===1&&!(G.s>0)||J.ikw>.5&&gs<.5&&!!st.fp&&st.fp[i][3]<0),W=toW(t);
   if(on&&l.on&&(l.id===(P.cy??null)||l.id==null||P.cy==null)){let x=l.X-W[0],z=l.Z-W[2];const d=hyp3(x,z);if(d>.26){x*=.26/d;z*=.26/d}l.x=x;l.z=z}else{const q=cut?0:Math.exp(-el/.07);l.x*=q;l.z*=q}
   l.id=P.cy??null;l.on=on;l.X=W[0]+l.x;l.Z=W[2]+l.z;if(l.x||l.z){const x=l.x/PS,z=l.z/PS;t[0]+=x*c-z*s;t[2]+=x*s+z*c}}
  /* sole level when the foot is down */
  if(!o.floor&&!o.raw){const hi=o.gait&&!st.mode?.09*mvE((o.step-2.4)/1.2):0,k=clamp((.10+hi-t[1])/(.05+hi),0,1)*.7,y=mvRot(foot,0,0,1),yw=Math.atan2(y[0],y[2]),f=[0,Math.sin(yw/2),0,Math.cos(yw/2)];let d=0;for(let n=0;n<4;n++)d+=f[n]*foot[n];let L2=0;const kk=k*(Math.abs(y[1])<.45?1:.35);for(let n=0;n<4;n++){foot[n]=foot[n]*(1-kk)+f[n]*(d<0?-kk:kk);L2+=foot[n]*foot[n]}L2=Math.sqrt(L2);for(let n=0;n<4;n++)foot[n]/=L2}
  // Last constraint before the two-bone solve. Bring the striking surface,
  // not the ankle, up to the ball. Keep the leg length limit in mvLeg.
  if(o.kick && sx===-o.kick && st.kb && !p.kickTo?.vol && p.pose==="kick"){
   const elapsed=(p.pt||0)-(p.kickTo?.hit??105);
   const weight=mvE((elapsed+68)/68)*(1-mvE(elapsed/55));
   if(weight>0){
    const toe=mvRot(foot,0,0,.09),ball=toL(st.kb[0],.11,st.kb[1]);
    constrainBoot(t,toe,ball,weight,PS)
   }
  }
  // Keep the receiving foot on its approach after the stance and transition solvers.
  // Never warp the ball or move the support foot. Fade into the recorded trap.
  if((rk||p.pose==='trap'&&sx===-J.plant)&&M.ball.z<.14){
   const b=M.ball,goal=toL(b.x*68,.11+b.z*3.2,b.y*105);
   // A trap starts at 30 ms. Keep contact through the first frame.
   const w=rk?st.rw*free:1-mvE(((p.pt||0)-45)/120);
   const near=1-mvE((hyp3(goal[0],goal[2])-.8)/.55);
   constrainBoot(t,mvRot(foot,0,0,.09),goal,w*near,PS);
  }
  const tb=J.touch&&J.touch.foot===sx?J.touch:null;
  if(o.steadyRun && free>0 && !p.pose){
    const w=free*o.steadyRun*(tb?1-tb.w:1)*(1-clamp(-(p.drive||0),0,1));
    const cycle=o.phase-o.fc[2*i];
    const swing=cycle-Math.floor(cycle);
    const recovery=mvE((swing-.12)/.16)*(1-mvE((swing-.39)/.22));
    const trailing=mvE((h[2]-t[2]+.06)/.32);
    t[1]+=.14*w*trailing*recovery;
    t[2]+=.055*w*recovery;
    // Unfold towards landing, before the next support lock engages.
    const landing=mvE((swing-.54)/.13)*(1-mvE((swing-.80)/.14));
    t[2]+=.045*w*landing;
    foot=mvMul(foot,mvAx(1,0,0,w*(.12*trailing*recovery-.075*landing)));
  }
  /* the boot that has the ball, after everything else: it is where the touch is. The knee turns out with the foot */
  if(tb){const O2=st.fd&&st.fd[1-i]||st.ff&&st.ff[1-i],z0=toL(tb.x,tb.y,tb.z),z=legRoom(h,z0,sx,h[0]-sx*.095,O2);
   /* where the leg cannot go it does not go: the further it would miss, the more it stays with his stride */
   const k=tb.w*(1-mvE((hyp3(z[0]-z0[0],z[1]-z0[1],z[2]-z0[2])-.09)/.20));for(let n=0;n<3;n++)t[n]+=(z[n]-t[n])*k;{const r=legRoom(h,t,sx,h[0]-sx*.095,O2),q=Math.min(1,tb.w*2);for(let n=0;n<3;n++)t[n]+=(r[n]-t[n])*q}
   /* the knee points between the hips and the toes, never to the side */const a=clamp(tb.yaw*sx*.5,-.26,.42)*sx,q=mvMul(mvAx(0,1,0,a+clamp(tb.yaw-a,-.5,.5)),mvAx(1,0,0,tb.pitch)),F=[...foot,0,0];mvMix(F,[...q,0,0],k,0,1);foot=F.slice(0,4);
   xa[0]+=(Math.cos(a)-xa[0])*k;xa[1]*=1-k;xa[2]+=(-Math.sin(a)-xa[2])*k}
  else if(p.look!=null&&!p.pose&&!o.floor){/* the leg he stands on: when his body comes round over it he pivots, the boot does not stay behind on the wrong side of the other */
   const O2=J.touch?st.fd&&st.fd[1-i]||st.ff&&st.ff[1-i]:null,mid=h[0]-sx*.095,out=(t[0]-mid)*sx;if(out<-.05)t[0]=mid+sx*(-.05+(out+.05)*.4);
   if(O2){const dx=(t[0]-O2[0])*sx,dz=(t[2]-O2[2])*(dx<.05?.6:1),m=.17*(1-mvE((Math.abs(t[1]-O2[1])-.20)/.20));if(dx*dx+dz*dz<m*m)t[0]=O2[0]+sx*Math.sqrt(m*m-dz*dz)}}
  /* a boot that has let go of the ball, or never had it, is set down beside it and not in it */
   if(M.carrier===p&&!p.pose&&!o.floor&&M.ball.z<.05){const g=toBody(M.ball.x*68,G3C.BR,M.ball.y*105),x=t[0]-g[0],m=.135/PS,l=clamp(g[2]-t[2],-.05,.16),z=t[2]+l-g[2],v=m*m-z*z,k=(1-(tb?mvE(tb.w/.75):0))*(1-mvE((t[1]-.11)/.16));if(v>0&&k>0){const d=Math.sqrt(v),sd=x*sx>-.06?sx:-sx,q=d-x*sd;if(q>0)t[0]+=sd*Math.min(q,/* a boot that stands is not dragged along*/.060)*k}}
   (st.fd||(st.fd=[]))[i]=mvLeg(h,t,xa,foot,N,S,!p.pose ? .06*(o.steadyRun||0)*(tb?1-tb.w:1):0);if(p.look!=null&&!p.pose&&!o.floor){const x2=kneeLimit(N,S,h,st.fd[i],qp,sx);if(x2)mvLeg(h,st.fd[i],x2,foot,N,S);const up=ankleLimit(N,S,foot,sx);if(up>.002){const a=st.fd[i];st.fd[i]=mvLeg(h,[a[0],a[1]+up,a[2]],x2||xa,foot,N,S);ankleLimit(N,S,foot,sx)}}});
 st.fr=FT;st.fp0=st.ff;st.ff=st.fd;st.fd=null;st.fot=st.fo[0][3]||st.fo[1][3];
 for(const k in N){const n=N[k],X=n.x||mvRot(n.q,1,0,0),Y=n.y||mvRot(n.q,0,1,0),Z=n.z||mvRot(n.q,0,0,1),m=O[k],A=k==='shorts'?[1+(build.width-1)*.52,1,build.limb]:[1,1,1],W=toW(n.p);for(let a=0;a<3;a++){const v=a?a>1?Z:Y:X,e=PS*A[a];m[a*4]=(v[0]*c+v[2]*s)*e;m[a*4+1]=v[1]*e;m[a*4+2]=(v[2]*c-v[0]*s)*e}m[12]=W[0];m[13]=W[1];m[14]=W[2]}
 J.mvOn=1;st.fw=[[O.ftL[12],0,O.ftL[14]],[O.ftR[12],0,O.ftR[14]]]}
/* build the world matrices of every part from the joint angles. Every man has two sets of matrices that take turns, so nothing new is asked for while the match runs
   and what was worked out for him last time is still there while this time is worked out */
let RGP=null,RGN=0;
const rgCp=m=>{const o=RGP[RGN]||(RGP[RGN]=new Float32Array(16));RGN++;o.set(m);return o},RGI=g3M();
function g3Rig(p,J){{const Q=p._mp||(p._mp=[[],[],0]);RGP=Q[Q[2]^=1];RGN=0}const B=G3B,PS=G3C.PS*(p.ref?.97:1),R=rgCp(RGI);g3T(R,p.x*68,0,p.y*105);g3RY(R,J.yaw);
 if(J.bp||J.br){g3T(R,0,J.piv,0);g3RX(R,J.bp);g3RZ(R,J.br);g3T(R,0,-J.piv,0)}g3S(R,PS);
 /* crouch: drop the hips and fold the legs so the feet stay under the body */
 const d=clamp(J.drop,0,.55),a=Math.acos(clamp(1-d/(B.th+B.sh),-1,1)),pel=rgCp(R);g3T(pel,0,B.hip-d+J.lift,0);g3RX(pel,J.lean*.35);
 const build=g3Build(p),O={},hips=rgCp(pel);
 g3RY(hips,J.hipYaw||0);g3RZ(hips,J.hipRoll||0);
 O.shorts=g3S(hips,1+(build.width-1)*.52,1,build.limb);
 {const w=J.ikw>0&&p.g3&&p.g3.fp?J.ikw:0,A=G3C.PS*.055,f=w?p.g3.fp:null;
  const mk=(sx,t,k,ab,fu,i)=>{const H=rgCp(pel);g3RX(H,-J.lean*.35);g3T(H,sx*.095,-.02+sx*.095*(J.hipRoll||0),-sx*.095*(J.hipYaw||0));let an=[ab+.03,t-a,k+2*a,-(t-a)-(k+2*a)*.85+fu];
   if(w){const ia=g3LegA(H,sx,[f[i][0],f[i][1]+A,f[i][2]],f[i][3]);an=an.map((v,j)=>v+(ia[j]-v)*w)}
   if(J.runWeight)g3RunLeg(an,J,i,d,H,p.g3);
   else if(p.g3)p.g3[i?'stanceR':'stanceL']=null;
   if(J.carry?.foot===sx){
    const c=J.carry,ia=g3LegA(H,sx,[c.x,c.y,c.z],-1);
    for(let j=0;j<4;j++)an[j]+=(ia[j]-an[j])*c.weight;
   }
   if(J.plant===sx&&J.plantWeight>0){
    const foot=p.g3.support,wt=J.plantWeight;
    // The upper body can rotate around a fixed boot. Limit reach on fast running passes.
    const dx=foot[0]-H[12],dz=foot[1]-H[14],m=Math.min(1,.27/Math.max(.001,hyp3(dx,dz)));
    const ia=g3LegA(H,sx,[H[12]+dx*m,A,H[14]+dz*m],-1);
    for(let j=0;j<4;j++)an[j]+=(ia[j]-an[j])*wt;
   }
   const th=rgCp(H);g3RZ(th,sx*an[0]);g3RX(th,an[1]);const sh=rgCp(th);g3T(sh,0,-B.th,0);g3RX(sh,an[2]);const ft=rgCp(sh);g3T(ft,0,-B.sh,0);g3RX(ft,an[3]);if(J.plant===-sx)g3RY(ft,J.bootTurn);else if(J.carry&&J.carry.foot===sx&&J.carry.turn)g3RY(ft,J.carry.turn*J.carry.weight);return[th,sh,ft]};
  [O.thL,O.shL,O.ftL]=mk(1,J.tl,J.kl,J.tlr,J.ful,0);[O.thR,O.shR,O.ftR]=mk(-1,J.tr,J.kr,J.trr,J.fur,1)}
 if(p.g3){const a=O.ftL,b=O.ftR;p.g3.fw=[[a[12],0,a[14]],[b[12],0,b[14]]]}
 const sp=rgCp(pel);g3T(sp,0,B.sp,0);g3RX(sp,J.lean*.65+a*.5);g3RY(sp,J.tw);g3RZ(sp,J.roll);O.torso=sp;
 const nk=rgCp(sp);g3T(nk,0,B.tor*build.height+.12,0);O.neck=nk;const hd=rgCp(nk);g3T(hd,0,.008,0);g3RY(hd,J.hy-J.tw);g3RX(hd,J.hp-J.lean*.4);g3T(hd,0,.1,0);O.head=hd;
 const arm=(sx,al,el,ab)=>{const ua=rgCp(sp);g3T(ua,sx*B.shX*build.width,B.shY*build.height,0);g3RZ(ua,sx*(J.ab+ab+.035));g3RX(ua,al);const fa=rgCp(ua);g3T(fa,0,-B.ua,0);g3RX(fa,-el);const tuck=J.grip||(sx>0?J.tuckL:J.tuckR);if(tuck)g3RZ(fa,-sx*tuck);const hn=rgCp(fa);g3T(hn,0,-B.fa-.03,0);return[ua,fa,hn]};
 [O.uaL,O.faL,O.hnL]=arm(1,J.al,J.el,J.abL);[O.uaR,O.faR,O.hnR]=arm(-1,J.ar,J.er,J.abR);
 if(J.mv)mvRig(p,J,O,R,build);
 // Scale meshes only after solving joints. Preserve ankle targets and ball reach.
 g3S(sp,build.width,build.height,build.limb);
 g3S(hd,build.face,1,build.face);
 const width=build.limb;
 g3S(O.uaL,width,1,width);g3S(O.uaR,width,1,width);
 g3S(O.faL,width,1,width);g3S(O.faR,width,1,width);
 g3S(O.thL,width,1,width);g3S(O.thR,width,1,width);
 g3S(O.shL,width,1,width);g3S(O.shR,width,1,width);
 if(J.groundAction&&!(J.mv&&J.mv.floor)){
  // Transfer support from boot to hand or knee and back as the rig rolls.
  // Align only the rendered skeleton, never the player or the physics ball.
  const floor=Math.min(O.ftL[13],O.ftR[13],O.shL[13],O.shR[13],
   O.hnL[13],O.hnR[13],O.faL[13],O.faR[13],O.shorts[13]-.10,O.head[13]-.12);
  const shift=(.055+(J.air||0)-floor)*(J.gw??1);
  for(const key in O)O[key][13]+=shift;
 }
 return O}

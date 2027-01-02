/* ---- men who touch each other: an arm round the shoulders, a hug, a hand on the back. Worked out after everything else he does, on his own skeleton, from where the
   other man's chest was in the last picture. p.tc = {q: the other man, k: what, w: how much of it, 0 to 1, l: how far he leans in} ----
   Every goal: [which of his arms, x, y, z seen from the other man's chest (+x his left, +z out of it), which way the fingers point, which way the palm] */
const CTC={
 /* chest to chest: left arm over the shoulder and down his back, right arm round him under his arm */emb:[[0,-.06,.03,-.17,[.50,-.80,0],[0,0,1]],[1,.05,-.13,-.16,[-.88,.35,0],[0,0,1]]],
 /* he comes from the side to two who hold each other: a hand on the back of each */pair:[[0,0,.06,-.17,[0,0,0],[0,0,1]]],
 /* beside him, the near arm over both his shoulders */sideL:[[1,.17,.13,-.05,[.55,-.75,.3],[-.5,-.5,.6]]],sideR:[[0,-.17,.13,-.05,[-.55,-.75,.3],[.5,-.5,.6]]],
 /* the same, but round his waist: for the one whose neighbour has an arm round his shoulders */waistL:[[1,.06,-.20,-.13,[.95,.05,.15],[0,0,1]]],waistR:[[0,-.06,-.20,-.13,[-.95,.05,.15],[0,0,1]]],
 /* behind him, a hand on each shoulder */back:[[0,.16,.155,.02,[-.1,-.35,.95],[0,-1,-.2]],[1,-.16,.155,.02,[.1,-.35,.95],[0,-1,-.2]]],
 /* one hand on his head from the side */rub:[[1,.03,.47,-.02,[.8,.1,.3],[0,-1,0]]]};
const RK=new Float64Array(27),RK9=new Float64Array(9);
const rbSub=(C,i0)=>{const L=[];for(let i=0;i<C.n;i++){let q=i;while(q>=0&&q!==i0)q=C.par[q];if(q===i0)L.push(i)}return L};
/* the upper body tipped over from the hips: forward, and to the side */
function rbTip(C,yw,f,s,hd){if(Math.abs(f)+Math.abs(s)<.004)return;const T=RT,D=RD,L=hd?C.hdL||(C.hdL=rbSub(C,C.nk)):C.upL||(C.upL=rbSub(C,C.s0)),b=(hd?C.nk:C.s0)*3,sy=Math.sin(yw),cy=Math.cos(yw),a=Math.hypot(f,s),x=(cy*f+sy*s)/a,z=(-sy*f+cy*s)/a,c=Math.cos(a),q=Math.sin(a),u=1-c,K=RK9;
 K[0]=c+x*x*u;K[1]=z*q;K[2]=x*z*u;K[3]=-z*q;K[4]=c;K[5]=x*q;K[6]=x*z*u;K[7]=-x*q;K[8]=c+z*z*u;const X=T[b],Y=T[b+1],Z=T[b+2];
 for(const i of L){const j=i*3,dx=T[j]-X,dy=T[j+1]-Y,dz=T[j+2]-Z;T[j]=X+K[0]*dx+K[3]*dy+K[6]*dz;T[j+1]=Y+K[1]*dx+K[4]*dy+K[7]*dz;T[j+2]=Z+K[2]*dx+K[5]*dy+K[8]*dz;rMul(K,0,D,i*9,RQ,0);for(let n=0;n<9;n++)D[i*9+n]=RQ[n]}}
/* upper arm, forearm and hand, each with the bones that go with it */
const rbLL=C=>C.armL||(C.armL=C.sd.map(o=>{const H=rbSub(C,o.w),F=rbSub(C,o.f).filter(i=>!H.includes(i)),U=rbSub(C,o.u).filter(i=>!H.includes(i)&&!F.includes(i));return[U,F,H]}));
/* one arm to a place: two bones, the elbow kept low and out. F, P: how the hand lies. w blends from what the arm was doing */
function rbArm(C,n,G,F,P,w,S0,yw,cu){const D=RD,T=RT,A=C.A,o=C.sd[n],at=i=>[T[i*3],T[i*3+1],T[i*3+2]],sy=Math.sin(yw),cy=Math.cos(yw),wd=v=>[cy*v[0]+sy*v[2],v[1],-sy*v[0]+cy*v[2]],LL=rbLL(C);
 const S=at(o.u),E=at(o.f),W=at(o.w),a=E.map((v,k)=>v-S[k]),b=W.map((v,k)=>v-E[k]),l1=Math.hypot(...a),l2=Math.hypot(...b),f=hrN(F),t0=P[0]*f[0]+P[1]*f[1]+P[2]*f[2],pa=hrN(P.map((v,k)=>v-f[k]*t0));
 /* the palm on the place, not the wrist */const N=G.map((v,k)=>(v-f[k]*.085*S0-pa[k]*.025*S0)*w+W[k]*(1-w));let v=N.map((x,k)=>x-S[k]),d=Math.hypot(...v)||1;v=v.map(x=>x/d);d=clamp(d,Math.abs(l1-l2)+.02,(l1+l2)*.992);
 const e0=a.map((x,k)=>x/l1),pw=wd([o.sg*.9,-.75,-.25]).map((x,k)=>x*w+e0[k]*(1-w)*1.5),t=pw[0]*v[0]+pw[1]*v[1]+pw[2]*v[2],pl=hrN(pw.map((x,k)=>x-v[k]*t)),ca=clamp((l1*l1+d*d-l2*l2)/(2*l1*d),-1,1),sa=Math.sqrt(1-ca*ca),E2=S.map((x,k)=>x+l1*(v[k]*ca+pl[k]*sa)),W2=S.map((x,k)=>x+v[k]*d);
 rTurn(a[0]/l1,a[1]/l1,a[2]/l1,(E2[0]-S[0])/l1,(E2[1]-S[1])/l1,(E2[2]-S[2])/l1,1,RK,0);rTurn(b[0]/l2,b[1]/l2,b[2]/l2,(W2[0]-E2[0])/l2,(W2[1]-E2[1])/l2,(W2[2]-E2[2])/l2,1,RK,9);
 for(let g=0;g<2;g++){const Q0=g?E:S,Q=g?E2:S,m=g*9;for(const i of LL[n][g]){const x=T[i*3]-Q0[0],y=T[i*3+1]-Q0[1],z=T[i*3+2]-Q0[2];for(let c=0;c<3;c++)T[i*3+c]=Q[c]+RK[m+c]*x+RK[m+3+c]*y+RK[m+6+c]*z;rMul(RK,m,D,i*9,RQ,0);for(let c=0;c<9;c++)D[i*9+c]=RQ[c]}}
 /* the hand, and the fingers a little bent round what they hold */const w9=o.w*9,fd=o.fd,pd=hrN(o.pd),sd=hrX(fd,pd),s2=hrX(f,pa);for(let r=0;r<3;r++)for(let c=0;c<3;c++)RK9[c*3+r]=f[r]*fd[c]+pa[r]*pd[c]+s2[r]*sd[c];rMul(RK,9,D,w9,RQ,0);rMix(RQ,0,RK9,0,w,D,w9);for(let k=0;k<3;k++)T[o.w*3+k]=W2[k];
 const s1=Math.sin(cu),c1=Math.cos(cu);rTurn(fd[0],fd[1],fd[2],fd[0]*c1+pd[0]*s1,fd[1]*c1+pd[1]*s1,fd[2]*c1+pd[2]*s1,1,RK,18);
 for(const i of LL[n][2]){if(i===o.w)continue;const q=C.par[i],e=q*9,x=(A[i*3]-A[q*3])*S0,y=(A[i*3+1]-A[q*3+1])*S0,z=(A[i*3+2]-A[q*3+2])*S0;rMul(D,e,RK,18,RQ,0);for(let c=0;c<9;c++)D[i*9+c]=RQ[c];for(let c=0;c<3;c++)T[i*3+c]=T[q*3+c]+D[e+c]*x+D[e+3+c]*y+D[e+6+c]*z}}
function rbTouch(C,p,S0){const yw=p.g3?p.g3.yaw:0;if(p.tip)rbTip(C,yw,0,p.tip);const c=p.tc,n=c&&c.q&&c.q._ch;if(!n||!(c.w>.002)){p._tq=null;return}
 /* the hands lie still on him. He breathes, sways and hops, and hands that followed every bit of that would shake: they go with where he has been, a little behind */
 let o=p._to||(p._to=new Float64Array(12));const k=p._tq===c.q?1-Math.exp(-((p.g3&&p.g3.mvdt)||.016)/.16):1;p._tq=c.q;for(let i=0;i<12;i++)o[i]+=(n[i]-o[i])*k;
 /* and only when he is near enough to be reached */const X=C.s2*3,d=Math.hypot(o[0]-RT[X],o[2]-RT[X+2]),u=Math.min(c.w,clamp((1.05*S0-d)/.35,0,1)),w=u*u*(3-2*u);if(w<.002)return;
 rbTip(C,yw,(c.l??.1)*w,(c.r||0)*w);
 if(c.k==='emb')/* his head goes down beside the other's, on the side of the arm that lies over the shoulder */rbTip(C,yw,.30*w,(c.m?-1:1)*.20*w,1);
 const on=(o,n,[,x,y,z,F,P])=>{const dir=v=>[0,1,2].map(r=>o[3+r]*v[0]+o[6+r]*v[1]+o[9+r]*v[2]),v=dir([x*S0,y*S0,z*S0]);rbArm(C,n,[o[0]+v[0],o[1]+v[1],o[2]+v[2]],dir(F),dir(P),w,S0,yw,.30)};
 if(c.k==='pair'){const e=c.q2&&c.q2._ch;if(!e)return;const t=p._t2||(p._t2=new Float64Array(12).fill(1e9)),k2=Math.abs(t[0]-e[0])>1?1:k;for(let i=0;i<12;i++)t[i]+=(e[i]-t[i])*k2;rbTip(C,yw,.22*w,0,1);
  const side=q=>Math.cos(yw)*(q[0]-RT[X])-Math.sin(yw)*(q[2]-RT[X+2]);for(const q of[o,t]){const n=side(q)>0?0:1,f=[0,1,2].map(i=>q[i]-RT[X+i]),l=Math.hypot(f[0],f[2])||1;/* in over his back from where he stands */const b=[-q[9],0,-q[11]],g=[q[0]+b[0]*.17*S0-f[0]/l*.05,q[1]+.07*S0,q[2]+b[2]*.17*S0-f[2]/l*.05];rbArm(C,n,g,[f[0]/l,-.25,f[2]/l],[-b[0],-.1,-b[2]],w,S0,yw,.30)}return}
 const M=c.m&&c.k==='emb';for(const a of CTC[c.k]||[])on(o,M?1-a[0]:a[0],M?[0,-a[1],a[2],a[3],[-a[4][0],a[4][1],a[4][2]],a[5]]:a)}
/* where his chest is now, for the one who holds on to him in the next picture */
function rbChest(C,p){const o=p._ch||(p._ch=new Float64Array(12)),i=C.s2;for(let k=0;k<3;k++)o[k]=RT[i*3+k];for(let k=0;k<9;k++)o[3+k]=RD[i*9+k]}
/* the shadow on the grass is laid from fifteen joints. While a recording moves him they are taken from his own skeleton, from the last picture */
function rbShade(C,r,q,S0){const p=r.p,c=q.cl,on=c&&!c.armed&&c.w>.25||p.tc;if(!on){p._sh=null;p._hL=p._hR=null;return}const o=p._sh||(p._sh={}),put=(k,i)=>{const m=o[k]||(o[k]=new Float64Array(16)),j=i*9;for(let a=0;a<3;a++){for(let b=0;b<3;b++)m[a*4+b]=RD[j+a*3+b]*S0;m[12+a]=RT[i*3+a]}m[15]=1};put('head',C.hd);put('neck',C.nk);C.sd.forEach((s,n)=>{const k=n?'R':'L';put('ua'+k,s.u);put('fa'+k,s.f);put('hn'+k,s.w);put('th'+k,s.a);put('sh'+k,s.b);put('ft'+k,s.c)})}
/* From one movement to the next the arms go the shortest way, and begin and end softly. Every arm is turned from where it was in the last picture towards where it should be: a little
   of the way at first, all of it after half a second. Only in the films */
const RE=new Float64Array(9),RE2=new Float64Array(9),RE3=new Float64Array(27),REB=new Float64Array(9);
function rbEase(C,p,q){const c=q.cl,a=p._ar||(p._ar={m:new Float64Array(54),k:null,t:9,ok:0}),k=(c&&c.w>.02&&c.k||'')+(c&&c.armed||0)+(p._tq?p.tc&&p.tc.k:'')+(p.pose||'')+Math.min(2,Math.hypot((p.vx||0)*68,(p.vy||0)*105)*800|0),dt=(p.g3&&p.g3.mvdt)||.016,D=RD,T=RT,b=C.s2*9;
 if(a.k!==k){a.k=k;a.t=0}else a.t+=dt;if(p.clJ)a.ok=0;const on=a.ok&&a.t<.6,u=clamp(a.t/.55,0,1),f=Math.max(.05,u*u),mx=dt*13;if(on)rbLL(C);
 for(let n=0;n<2;n++){const o=C.sd[n],J=[o.u,o.f,o.w];if(on)for(let g=0;g<3;g++){const d=J[g]*9,M0=a.m,e=(n*3+g)*9;/* where it was, on the chest he has now: RE = chest · before */
   for(let r=0;r<3;r++)for(let s=0;s<3;s++)RE[s*3+r]=D[b+r]*M0[e+s*3]+D[b+3+r]*M0[e+s*3+1]+D[b+6+r]*M0[e+s*3+2];
   /* the turn from there to here, RE2 = now · before^T, and as much of it as he gets */for(let r=0;r<3;r++)for(let s=0;s<3;s++)RE2[s*3+r]=D[d+r]*RE[s]+D[d+3+r]*RE[3+s]+D[d+6+r]*RE[6+s];
   const A=Math.acos(clamp((RE2[0]+RE2[4]+RE2[8]-1)/2,-1,1)),l=2*Math.sin(A)||1e-9;let x=(RE2[5]-RE2[7])/l,y=(RE2[6]-RE2[2])/l,z=(RE2[1]-RE2[3])/l;const h=Math.hypot(x,y,z);/* back from where he should be: the rest of it */let B=A-Math.min(A*f,mx);if(!(h>.5)||B<1e-4)B=0;else{x/=h;y/=h;z/=h}
   const cs=Math.cos(-B),sn=Math.sin(-B),v=1-cs,i=g*9;RE3[i]=cs+x*x*v;RE3[i+1]=y*x*v+z*sn;RE3[i+2]=z*x*v-y*sn;RE3[i+3]=x*y*v-z*sn;RE3[i+4]=cs+y*y*v;RE3[i+5]=z*y*v+x*sn;RE3[i+6]=x*z*v+y*sn;RE3[i+7]=y*z*v-x*sn;RE3[i+8]=cs+z*z*v}
  if(on){const P0=J.map(j=>[T[j*3],T[j*3+1],T[j*3+2]]),P=[P0[0]];for(let g=0;g<2;g++){const m=g*9,w=P0[g+1].map((v,i)=>v-P0[g][i]);P[g+1]=[0,1,2].map(i=>P[g][i]+RE3[m+i]*w[0]+RE3[m+3+i]*w[1]+RE3[m+6+i]*w[2])}
   for(let g=0;g<3;g++){const m=g*9;for(const i of C.armL[n][g]){const X=T[i*3]-P0[g][0],Y=T[i*3+1]-P0[g][1],Z=T[i*3+2]-P0[g][2];for(let r=0;r<3;r++)T[i*3+r]=P[g][r]+RE3[m+r]*X+RE3[m+3+r]*Y+RE3[m+6+r]*Z;rMul(RE3,m,D,i*9,REB,0);for(let r=0;r<9;r++)D[i*9+r]=REB[r]}}}
  /* and remember it, seen from the chest */for(let g=0;g<3;g++){const d=J[g]*9,e=(n*3+g)*9;for(let r=0;r<3;r++)for(let s=0;s<3;s++)a.m[e+s*3+r]=D[b+r*3]*D[d+s*3]+D[b+r*3+1]*D[d+s*3+1]+D[b+r*3+2]*D[d+s*3+2]}}
 a.ok=1}

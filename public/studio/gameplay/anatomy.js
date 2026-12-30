/* Can a leg do that? The angles of hip, knee and ankle as they are drawn, against what a footballer's joints allow. Degrees.
   Used by the measurement in the studio, by tools/lab/legs.mjs and by the tests */
const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],len=a=>Math.hypot(...a),nrm=a=>{const l=len(a)||1;return a.map(v=>v/l)},cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const D=180/Math.PI,at=m=>[m[12],m[13],m[14]],ax=(m,i)=>nrm([m[i*4],m[i*4+1],m[i*4+2]]);
/* [least, most]. abd: the thigh out from the body (minus: across it). turn: where the knee points, out from the way the hips face. foot: the toes against the knee, out. roll: the ankle tipped */
export const LIMIT={flex:[-32,115],abd:[-24,48],turn:[-38,58],knee:[0,140],foot:[-34,40],pitch:[-32,58],roll:[-32,32],reach:[0,.992]};
/* the shortest way between two bones */
export function between(a,b,c,d){const u=sub(b,a),v=sub(d,c),w=sub(a,c),A=dot(u,u),B=dot(u,v),C=dot(v,v),E=dot(u,w),F=dot(v,w),q=A*C-B*B,cl=x=>Math.max(0,Math.min(1,x));let s=q<1e-9?0:cl((B*F-C*E)/q),t=(B*s+F)/(C||1);if(t<0){t=0;s=cl(-E/A)}else if(t>1){t=1;s=cl((B-E)/A)}return len([w[0]+u[0]*s-v[0]*t,w[1]+u[1]*s-v[1]*t,w[2]+u[2]*s-v[2]*t])}
/* one leg: sx 1 left, -1 right */
export function legOf(O,sx){const S=sx>0?'L':'R',H=at(O['th'+S]),K=at(O['sh'+S]),A=at(O['ft'+S]),P=[ax(O.shorts,0),ax(O.shorts,1),ax(O.shorts,2)],inP=v=>P.map(a=>dot(v,a)),th=sub(K,H),sh=sub(A,K),ha=sub(A,H),u=nrm(inP(th)),L=len(th)+len(sh);
 const knee=Math.acos(Math.max(-1,Math.min(1,dot(nrm(th),nrm(sh)))))*D,d=nrm(ha),k=dot(th,d),pole=sub(th,d.map(v=>v*k)),q=inP(pole);
 /* the way the knee points, seen along the thigh: against where it would point if the thigh had only been swung there, without a twist */
 const w=u[2]/Math.max(.05,1-u[1]),fr=nrm([-w*u[0],-w*(u[1]-1),1-w*u[2]]),out=cross(u,fr),qn=nrm(q),turn=Math.atan2(-dot(qn,out)*sx,dot(qn,fr))*D;
 const sX=ax(O['sh'+S],0),sY=ax(O['sh'+S],1),sZ=ax(O['sh'+S],2),fZ=ax(O['ft'+S],2),fY=ax(O['ft'+S],1);
 return{flex:Math.atan2(u[2],-u[1])*D,abd:Math.asin(Math.max(-1,Math.min(1,u[0]*sx)))*D,turn:knee>14?turn:0,knee,foot:Math.atan2(dot(fZ,sX)*sx,dot(fZ,sZ))*D,pitch:-Math.asin(Math.max(-1,Math.min(1,dot(fZ,sY))))*D,roll:Math.asin(Math.max(-1,Math.min(1,dot(fY,sX))))*D,reach:len(ha)/L,H,K,A}}
/* both legs in one picture: how far outside the limits each joint is, and how close the legs are to each other (metres between the bones of the shins) */
export function anatomy(O){const L=[1,-1].map(s=>legOf(O,s)),over=L.map(l=>{const o={};for(const k in LIMIT){const[a,b]=LIMIT[k],v=l[k];o[k]=v<a?a-v:v>b?v-b:0}return o});
 return{legs:L,over,shins:between(L[0].K,L[0].A,L[1].K,L[1].A),thighs:between(L[0].H,L[0].K,L[1].K,L[1].A)}}
export function joints(){const T={n:0,sum:{},max:{},bad:0,shin:0,min:9,why:[]};for(const k in LIMIT)T.sum[k]=T.max[k]=0;
 return{T,add(O,k=0,tap=0){const a=anatomy(O);T.n++;let worst=0,name='';a.over.forEach((o,i)=>{for(const j in o){const v=j==='reach'?o[j]*1000:o[j];if(v>0)T.sum[j]++;T.max[j]=Math.max(T.max[j],v);if(v>worst){worst=v;name=(i?'R ':'L ')+j}}});if(worst>6)T.bad++;if(a.shins<.085)T.shin++;T.min=Math.min(T.min,a.shins);if(worst>6||a.shins<.07)T.why.push([k,name,+worst.toFixed(0),+a.shins.toFixed(3),+tap.toFixed(2)]);return a},
 end(){const n=T.n||1;return{...T,badPct:100*T.bad/n,shinPct:100*T.shin/n}}}}

/* ---- shadows on the grass: every head, trunk, arm and leg is a capsule between two joints of the skeleton. Each one is laid down on the
   ground as a soft streak: once straight below it, where it keeps out the light of the sky, and once along the light of the sun or of
   each floodlight. The nearer the ground, the darker and sharper. Then the thin rings under your men, in the same go */
const SHVS=`#version 300 es
precision highp float;layout(location=0) in vec3 aP;uniform mat4 uVP;uniform vec4 uS[96];uniform vec4 uD,uK;out vec2 vP;flat out vec4 vA;flat out vec2 vK;
/* uD: how far a point one metre up is thrown (x, z), or a lamp at x, z when w is 1. uK: strength, softness per metre up, kind */
vec2 th(vec3 p){vec2 d=uD.xy;if(uD.w>.5){d=p.xz-uD.xy;float l=length(d);d*=min(1.35,l*.019)/max(l,.01);}return p.xz+d*p.y;}
void main(){vec4 a=uS[gl_InstanceID*2],b=uS[gl_InstanceID*2+1];
 if(uK.z>.5){float R=a.z*1.25+.06;vP=aP.xy*R;vA=a;vK=vec2(0.);gl_Position=uVP*vec4(a.x+vP.x,.004,a.y+vP.y,1.);return;}
 float r=a.w,k=b.w;vec2 p=th(a.xyz),q=th(b.xyz);float ha=max(a.y-r,0.),hb=max(b.y-r,0.),L=length(q-p);vec2 u=L>1e-3?(q-p)/L:vec2(1.,0.),v=vec2(-u.y,u.x);
 float s=uD.w<-.5?1.25:1.1,ra=r*s+uK.y*ha,rb=r*s+uK.y*hb,R=max(ra,rb);
 vA=vec4(L,ra,rb,0.);vK=k*uK.x*(uD.w<-.5?vec2(r/(r+.5*ha),r/(r+.5*hb)):1.-.32*min(vec2(ha,hb),1.8)/1.8);
 vP=vec2(mix(-R,L+R,aP.x*.5+.5),aP.y*R);vec2 g=p+u*vP.x+v*vP.y;gl_Position=uVP*vec4(g.x,.004,g.y,1.);}`;
const SHFS=`#version 300 es
precision highp float;in vec2 vP;flat in vec4 vA;flat in vec2 vK;uniform vec4 uK,uC,uC2;out vec4 o;
float hs(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
void main(){if(uK.z>.5){float d=abs(length(vP)-vA.z),w=max(fwidth(vP.x),fwidth(vP.y))*.7,h=vA.w>1.5?.036:vA.w>.5?.042:.024;float l=1.-smoothstep(h-w,h+w,d);float arc=abs(vP.x*vP.y)/max(dot(vP,vP),.00001);
 if(vA.w>1.5)l*=smoothstep(.16,.24,arc);
 else if(vA.w>.5)l*=smoothstep(.035,.105,arc);vec4 c=vA.w>.5?uC2:uC;float m=vA.w>.5&&vA.w<1.5?(1.-smoothstep(.066,.081+2.*w,d))*.24*smoothstep(.02,.09,arc):0.;o=vec4(mix(vec3(0.),c.rgb,l),max(l*c.a,m));return;}
 float t=clamp(vP.x/max(vA.x,1e-4),0.,1.),d=length(vec2(vP.x-t*vA.x,vP.y))/mix(vA.y,vA.z,t),f=clamp(1.-d,0.,1.);if(uK.w>.5){/* scuffed and patchy, not a drawn line */vec2 q=vP*vec2(3.1,9.)+vA.x*37.,i=floor(q),w=fract(q);w=w*w*(3.-2.*w);float n=mix(mix(hs(i),hs(i+vec2(1,0)),w.x),mix(hs(i+vec2(0,1)),hs(i+vec2(1,1)),w.x),w.y);o=vec4(uC.rgb,mix(vK.x,vK.y,t)*f*(3.-2.*f)*f*1.25*smoothstep(.18,.75,n+f*.28));return;}
 o=vec4(.005,.012,.02,mix(vK.x,vK.y,t)*f*f*(3.-2.*f));}`;
/* the shadow the sun (or the nearest floodlight) throws: the whole body in one go, so that it is one filled outline and not a drawing of the bones.
   Fifteen parts, each laid down as a line with a width at either end; a point is as dark as the part that covers it most, and no darker where two of them meet */
const SBN=15,SBVS=`#version 300 es
precision highp float;layout(location=0) in vec3 aP;uniform mat4 uVP;uniform vec4 uB;out vec2 vP;
void main(){vP=mix(uB.xy,uB.zw,aP.xy*.5+.5);gl_Position=uVP*vec4(vP.x,.004,vP.y,1.);}`,
SBFS=`#version 300 es
precision highp float;in vec2 vP;uniform vec4 uS[${SBN*2}];uniform float uA;out vec4 o;
float hs(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
void main(){float px=max(fwidth(vP.x),fwidth(vP.y)),m=0.;
 /* it falls on blades, not on paper: the edge is a little uneven near the lens */
 vec2 q=vP*34.,i=floor(q),w=fract(q);float n=(mix(mix(hs(i),hs(i+vec2(1,0)),w.x),mix(hs(i+vec2(0,1)),hs(i+vec2(1,1)),w.x),w.y)-.5)*.035*(1.-smoothstep(.006,.03,px));
 for(int k=0;k<${SBN};k++){vec4 s=uS[k*2],r=uS[k*2+1];vec2 d=s.zw-s.xy,e=vP-s.xy;float t=clamp(dot(e,d)/max(dot(d,d),1e-6),0.,1.),z=mix(r.y,r.w,t)+px*.6;m=max(m,1.-smoothstep(-z,z,length(e-d*t)-mix(r.x,r.z,t)+n));}
 o=vec4(.005,.014,.02,m*uA);}`;
/* one body: where the light throws it. D as in uD: how far a point one metre up is thrown, or a lamp at x, z. soft: how much wider the edge gets per metre up */
const SHP=Array.from({length:16},()=>new Float64Array(3)),SHO=new Float64Array(4),SHB=new Float32Array(SBN*8),
 shJ=(o,m)=>{o[0]=m[12];o[1]=m[13];o[2]=m[14];return o},shPt=(o,m,x,y,z)=>{o[0]=m[0]*x+m[4]*y+m[8]*z+m[12];o[1]=m[1]*x+m[5]*y+m[9]*z+m[13];o[2]=m[2]*x+m[6]*y+m[10]*z+m[14];return o},
 shMid=(o,a,b,t)=>{for(let k=0;k<3;k++)o[k]=a[k]+(b[k]-a[k])*t;return o};
let SHN=0;
/* one end of a part, laid on the ground: where, and how soft its edge is. The square it is drawn in grows with it (SHO) */
function shEnd(a,r,D,soft,at,w8){let dx=D[0],dz=D[1];if(D[3]){dx=a[0]-D[0];dz=a[2]-D[1];const l=Math.hypot(dx,dz),s=Math.min(1.35,l*.019)/Math.max(l,.01);dx*=s;dz*=s}const y=Math.max(a[1],0),h=Math.max(y-r,0),X=a[0]+dx*y,Z=a[2]+dz*y,w=.014+soft*h,R=r+w*1.6;SHO[0]=Math.min(SHO[0],X-R);SHO[2]=Math.max(SHO[2],X+R);SHO[1]=Math.min(SHO[1],Z-R);SHO[3]=Math.max(SHO[3],Z+R);SHB[at]=X;SHB[at+1]=Z;SHB[w8-1]=r;SHB[w8]=w}
function shPart(a,b,ra,rb,D,soft){ra*=G3C.PS;rb*=G3C.PS;shEnd(a,ra,D,soft,SHN,SHN+5);shEnd(b,rb,D,soft,SHN+2,SHN+7);SHN+=8}
function shBody(gl,p,O,D,str,soft){SHN=0;SHO[0]=SHO[1]=1e9;SHO[2]=SHO[3]=-1e9;const Q=SHP,nk=shJ(Q[0],O.neck),hl=shJ(Q[1],O.thL),hr=shJ(Q[2],O.thR),hp=shMid(Q[3],hl,hr,.5);
 shPart(shMid(Q[4],nk,hp,.12),shPt(Q[5],O.head,0,.02,.01),.10,.062,D,soft);shPart(shPt(Q[4],O.head,0,.03,.01),shPt(Q[5],O.head,0,.12,.01),.088,.098,D,soft);shPart(shMid(Q[4],nk,hp,.1),hp,.13,.15,D,soft);
 for(let n=0;n<2;n++){const s=shJ(Q[6],n?O.uaR:O.uaL),e=shJ(Q[7],n?O.faR:O.faL),h=shJ(Q[8],n?O.hnR:O.hnL),i=n?hr:hl,k=shJ(Q[9],n?O.shR:O.shL),ft=n?O.ftR:O.ftL,a=shJ(Q[10],ft);shPart(shMid(Q[4],s,nk,.18),i,.10,.125,D,soft);shPart(s,e,.078,.056,D,soft);shPart(e,h,.050,.042,D,soft);/* loose shorts down to the knee */shPart(i,k,.128,.092,D,soft);shPart(k,a,.070,.046,D,soft);shPart(a,shPt(Q[5],ft,0,-.03,.17),.052,.042,D,soft)}
 gl.uniform4f(p.U.uB,SHO[0],SHO[1],SHO[2],SHO[3]);gl.uniform4fv(p.U.uS,SHB);gl.uniform1f(p.U.uA,str);gl.drawElements(gl.TRIANGLES,6,gl.UNSIGNED_INT,0)}
const shStand=(x,z,L)=>{/* in the shade of a stand the sun throws nothing */const kx=L[1]/Math.max(Math.abs(L[0]),.001),kz=L[1]/Math.max(Math.abs(L[2]),.001),a=(L[0]<0?x+7.3:75.3-x)*kx-RF[0],b=(L[2]<0?z+7.3:99)*kz-RF[1];return clamp((Math.min(a,b)+.9)/1.8,0,1)};
function shDraw(g,rigs,ball){const gl=g.gl,W=g.W,PS=G3C.PS,K=g.sh||(g.sh=(()=>{const G=g3G();G.p.push(-1,-1,0,1,-1,0,1,1,0,-1,1,0);for(let i=0;i<4;i++){G.n.push(0,0,1);G.u.push(0,0);G.c.push(1,1,1)}G.i.push(0,1,2,0,2,3);return{m:g3Mesh(gl,G),p:g3Prog(gl,[],SHFS,SHVS),s:g3Prog(gl,[],SBFS,SBVS),b:new Float32Array(384),L:[]}})()),U=K.p.U,L=K.L;L.length=0;
 const Q=SHP,add=(a,b,r,k)=>{L.push(a[0],Math.max(a[1],0),a[2],r*PS,b[0],Math.max(b[1],0),b[2],k)};
 for(const r of rigs){if(!r.on||L.length>8*12*26)continue;const O=r.SO=r.p._sh||r.O,hd=shPt(Q[0],O.head,0,.10,.02),nk=shJ(Q[1],O.neck),hl=O.thL,hr=O.thR,hp=Q[2],k=W.lamps?1:.35+.65*shStand(r.p.x*68,r.p.y*105,W.sun);hp[0]=(hl[12]+hr[12])/2;hp[1]=(hl[13]+hr[13])/2;hp[2]=(hl[14]+hr[14])/2;r.shk=k;
  add(hd,hd,.12,k);add(nk,hp,.19,k);for(let n=0;n<2;n++){const sh=shJ(Q[3],n?O.uaR:O.uaL),el=shJ(Q[4],n?O.faR:O.faL),ha=shJ(Q[5],n?O.hnR:O.hnL),hi=shJ(Q[6],n?hr:hl),kn=shJ(Q[7],n?O.shR:O.shL),ft=n?O.ftR:O.ftL,an=shJ(Q[8],ft),to=shPt(Q[9],ft,0,-.03,.17);add(sh,el,.062,k);add(el,ha,.050,k);add(hi,kn,.092,k);add(kn,an,.062,k);add(an,to,.055,k)}}
 // A rolling ball must meet its shadow even when the camera enlarges it.
 if(ball)add(ball,ball,(ball[3]||G3C.BR)/PS,1);
 gl.useProgram(K.p.p);gl.uniformMatrix4fv(U.uVP,false,g.VP);gl.disable(gl.DEPTH_TEST);gl.disable(gl.CULL_FACE);gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.bindVertexArray(K.m.vao);
 /* torn turf from slides, knees and hard kicks */
 if(g.mk&&g.mk.length&&!M.hq){gl.uniform4f(U.uD,0,0,0,0);gl.uniform4f(U.uK,.34,0,0,1);if(W.snow)gl.uniform4f(U.uC,.30,.40,.22,1);else gl.uniform4f(U.uC,.255,.285,.125,1);/* they grow faint, and are gone after most of a minute */{const n0=performance.now();while(g.mk.length&&n0-g.mk[0][8]>5e4)g.mk.shift()}for(let i=0;i<g.mk.length;i+=48){const c=Math.min(48,g.mk.length-i);for(let j=0;j<c;j++){const q=g.mk[i+j];for(let n=0;n<7;n++)K.b[j*8+n]=q[n];K.b[j*8+7]=q[7]*clamp((5e4-(performance.now()-q[8]))/3e4,0,1)}gl.uniform4fv(U.uS,K.b);gl.drawElementsInstanced(gl.TRIANGLES,6,gl.UNSIGNED_INT,0,c)}}
 const n=L.length/8,snow=W.snow?1:0,P=W.lamps?(g.q?[[-14,-14],[82,-14],[-14,119],[82,119]].map(([x,z],i)=>[x,z,0,1,i===0?.16:.055,i===0?.11:.16]):[]):[[-W.sun[0]/W.sun[1],-W.sun[2]/W.sun[1],0,0,W.wet?.11:snow?.16:.63,W.wet?.38:.016]];
 /* the strongest light throws a whole, filled shadow; the weak lamps keep the simple one */const key=P.length&&!W.wet?P.shift():null;
 P.unshift([0,0,0,-1,W.lamps?.46:W.wet?.44:snow?.34:.60,.40]);
 for(let i=0;i<n;i+=48){const c=Math.min(48,n-i);for(let j=0;j<c*8;j++)K.b[j]=L[i*8+j];gl.uniform4fv(U.uS,K.b);for(const q of P){gl.uniform4f(U.uD,q[0],q[1],q[2],q[3]);gl.uniform4f(U.uK,q[4],q[5],0,0);gl.drawElementsInstanced(gl.TRIANGLES,6,gl.UNSIGNED_INT,0,c)}}
 if(key){gl.useProgram(K.s.p);gl.uniformMatrix4fv(K.s.U.uVP,false,g.VP);for(const r of rigs)if(r.on&&r.shk>.02)shBody(gl,K.s,r.SO||r.O,key,(key[3]?.24:snow?.20:.56)*r.shk,key[3]?.05:.016);gl.useProgram(K.p.p)
  if(ball){K.b.set(L.slice(-8));gl.uniform4fv(U.uS,K.b);gl.uniform4f(U.uD,...key.slice(0,4));gl.uniform4f(U.uK,key[4],key[5],0,0);gl.drawElementsInstanced(gl.TRIANGLES,6,gl.UNSIGNED_INT,0,1)}}
 /* the rings */
 gl.uniform4f(U.uK,0,0,0,0);{const mk=M.ctl&&!M.rep&&!M.pcam&&!M.intro&&!M.over&&!M.shot&&!M.celOn,you=mk?M.ctl.me:null,ca=M.shot||M.hq?null:mk?you:M.carrier&&!M.rep&&!M.intro?M.carrier:null;let c=0;const B=K.b,put=(q,R,w)=>{if(c<48){const j=c++*8;B[j]=q.x*68;B[j+1]=q.y*105;B[j+2]=R*PS;B[j+3]=w}};
  if(mk)for(const r of rigs){const q=r.p;if(r.on&&!q.ref&&q.side===0&&q!==you&&q.tag?.to)put(q,.64,2)}if(ca)put(ca,.55,1);
  if(c){gl.uniform4fv(U.uS,B);gl.uniform4f(U.uK,0,0,1,0);if(snow)gl.uniform4f(U.uC,.08,.30,.62,.42);else gl.uniform4f(U.uC,1,1,1,.34);if(snow)gl.uniform4f(U.uC2,.98,.66,.05,1);else gl.uniform4f(U.uC2,1,.84,.24,.96);gl.drawElementsInstanced(gl.TRIANGLES,6,gl.UNSIGNED_INT,0,c)}}
 gl.disable(gl.BLEND);gl.enable(gl.DEPTH_TEST);gl.enable(gl.CULL_FACE);gl.bindVertexArray(null)}

/* flares among the home supporters: at the walk-out, when you score and when you have won. One small list of squares and one draw for all of them;
   where each puff of smoke is follows from the clock alone, so nothing is sent to the graphics card but when each flare was lit and went out */
/* a big one has been won: they do not sit down */const BGW=()=>M.over&&M.big&&M.big.v>1&&M.g[0]!==M.g[1]&&!M.hq;
const BGN=12,BGP=9,BGAT=(()=>{const back=(x,w)=>[x,1.3+(w+1)*.42+2.05,-9.5-w*.82-.45],side=(z,w,r)=>[r?77.5+w*.82+.45:-9.5-w*.82-.45,1.3+(w+1)*.42+2.05,z];
 return[side(42,5,0),side(62,4,0),/* clear of the banner, which is up at the same time */back(5.5,2),back(62.5,2),side(9,2,0),side(12,3,1),back(1,6),back(67,5),side(24,3,0),side(27,2,1),/* where the banner was */back(25,3),back(44,4)]})();
const BGVS=`#version 300 es
precision highp float;layout(location=0) in vec3 aP;layout(location=1) in vec3 aN;uniform mat4 uVP;uniform vec3 uRt,uUp,uTo;uniform vec4 uBg[12];uniform vec2 uBs[12];uniform float uT;out vec2 vP;out vec4 vI;
float h(float x){return fract(sin(x*91.7)*4375.5);}
void main(){int i=int(aN.x+.5);float k=aN.y,sz,x=0.,y=0.;vec4 F=uBg[i];vec3 c=F.xyz;vI=vec4(0.);
 if(k<.5){sz=7.6;vI=vec4(0.,F.w,0.,0.);}
 else if(k<1.5){sz=1.7*(.92+.16*h(floor(uT*22.)+aN.x));vI=vec4(1.,F.w,0.,0.);}
 else{float n=(k-2.)/7.,L=5.2,s=uT/L+n+aN.z,a=fract(s),bt=uT-a*L,r=h(floor(s)*1.7+k+aN.x*3.1),on=smoothstep(uBs[i].x-.1,uBs[i].x+.5,bt)*step(bt,uBs[i].y);
  sz=(1.5+5.6*pow(a,.7))*(.8+.4*r)*step(.01,on);c+=vec3((r-.5)*2.2*a+1.5*a*a,.25+6.2*pow(a,.8),(h(r)-.5)*1.4*a)+uTo*(.6+1.6*a);vI=vec4(2.,on*smoothstep(0.,.10,a)*pow(1.-a,.9),a,r*6.28);}
 vP=aP.xy;gl_Position=uVP*vec4(c+(uRt*aP.x+uUp*aP.y)*sz*.5+(k<1.5?uTo*.5:vec3(0.)),1.);}`;
const BGFS=`#version 300 es
precision highp float;in vec2 vP;in vec4 vI;uniform float uNt;out vec4 o;
void main(){float r=length(vP),e=max(0.,1.-r);
 if(vI.x<.5){float g=e*e*e;o=vec4(vec3(1.,.16,.07)*g*vI.y*mix(.42,.62,uNt),0.);}
 else if(vI.x<1.5){float g=e*e;o=vec4((vec3(1.,.30,.14)*g*1.5+vec3(1.,.88,.72)*smoothstep(.62,.9,e)*1.4)*vI.y,0.);}
 else{float c=cos(vI.w),s=sin(vI.w);vec2 q=mat2(c,s,-s,c)*vP;float l=r+.13*sin(q.x*5.+vI.w)*sin(q.y*6.)+.07*sin(q.x*11.+q.y*7.),a=(1.-smoothstep(.25,1.05,l))*(1.-smoothstep(.85,1.,r))*vI.y*.92,k=exp(-vI.z*3.2);
  vec3 sm=mix(vec3(.66,.60,.60),vec3(.25,.21,.23),uNt)*(.86+.2*vP.y);o=vec4(mix(sm,vec3(1.,.27,.16),k*.85)*a,a);}}`;
function bgState(g,t){const now=g.last,K=g.bg||(g.bg={a:new Float32Array(BGN*4),s:new Float32Array(BGN*2).fill(-99),n:0});const AW=[5,9],B=!M.hq&&!M.on&&M.big,lite=(n,dur,who)=>{for(let i=0,c=0;i<BGN;i++){const v=g.aw>-99&&AW.includes(i);if(B&&who!=null&&v!==(who===1))continue;if(c++>=n)break;const q=(i*7+Math.floor(t))%5;K.s[i*2]=t+.15+i*.17+q*.09;K.s[i*2+1]=t+dur+i*.35+q*.3}};
 const E=M.e2,D=E&&E.dead,ko=M.intro&&!M.intro.g||M.preIntro?1:0,sc=D&&D.k==='goal'?1-D.s/* s is the side that let it in */:-1,wn=M.over&&M.g?M.g[0]>M.g[1]?0:M.g[1]>M.g[0]?1:-1:-1,w=M.hq?M.flare||0:sc===0||B&&sc===1&&(B.v||HS())?2:wn===0||B&&B.v>1&&wn===1?3:ko?1:0;
 /* lit once for each occasion; eight for the walk-out, two of them above the tunnel, all of them for a goal or a win */
 const key=w===2?'g'+M.g.join('-'):w;if(w&&K.k!==key&&!(ko&&!M.intro)){K.k=key;if(B){const u=w===1?-1:w===2?sc:wn,v=B.v;if(w===1){lite([3,7,10,10][v],[13,15,22,26][v],0);if(v>1)lite(2,20,1)}else lite([5,8,10,10][v],w===3?22+v*4:8.5+v,u===HS()?0:1)}else lite(w===1?8:BGN,w===1?15:w===3?22:8.5)}else if(!w&&K.k)K.k=0;
 const rep=!!M.rep;K.n=0;for(let i=0;i<BGN;i++){const p=M.flP&&M.flP[i]||BGAT[i],Q=g.ar||AR0,bs=p[0]<-9?Q.W:p[0]>77?Q.E:Q.N,bo=p[0]<-9||p[0]>77?(p[2]+9)/123:(p[0]+9)/86,no=!(M.flP&&M.flP[i])&&(bs.r*.42+1.3<p[1]-2||bo<(bs.a||0)||bo>(bs.b??1)),u=no?-1:t-K.s[i*2],v=K.s[i*2+1]-t,on=rep||u<0||v<0?0:Math.min(1,u*2.5)*Math.min(1,v*1.2)*(matchMotion.matches?1:.92+.08*Math.sin(t*31+i*2)*Math.sin(t*17+i));K.a[i*4]=p[0];K.a[i*4+1]=p[1];K.a[i*4+2]=p[2];K.a[i*4+3]=on;if(!rep&&u>0&&v>-5.3)K.n=i+1}}
function bgDraw(g,t){const K=g.bg;if(!K||!K.n||g.gl.isContextLost())return;const gl=g.gl;
 if(!K.p){const G=g3G();for(let i=0;i<BGN;i++)for(const k of[2,3,4,5,6,7,8,0,1]){const o=G.p.length/3;for(const[x,y]of[[-1,-1],[1,-1],[1,1],[-1,1]]){G.p.push(x,y,0);G.n.push(i,k,(i*.37)%1);G.u.push(0,0);G.c.push(1,1,1)}G.i.push(o,o+1,o+2,o,o+2,o+3)}K.m=g3Mesh(gl,G);K.p=g3Prog(gl,[],BGFS,BGVS)}
 const U=K.p.U,V=g.V;gl.useProgram(K.p.p);gl.uniformMatrix4fv(U.uVP,false,g.VP);gl.uniform3f(U.uRt,V[0],V[4],V[8]);gl.uniform3f(U.uUp,V[1],V[5],V[9]);gl.uniform3f(U.uTo,V[2],V[6],V[10]);gl.uniform4fv(U.uBg,K.a);gl.uniform2fv(U.uBs,K.s);gl.uniform1f(U.uT,t);gl.uniform1f(U.uNt,g.W.lamps?1:0);
 gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);gl.disable(gl.CULL_FACE);gl.bindVertexArray(K.m.vao);gl.drawElements(gl.TRIANGLES,K.n*BGP*6,gl.UNSIGNED_INT,0);gl.bindVertexArray(null);gl.depthMask(true);gl.disable(gl.BLEND);gl.enable(gl.CULL_FACE)}
const fanNear=(a,b)=>a.d-b.d;
function fanDraw(g,t,dt){const gl=g.gl,F=g.fan,U=F.p.U;gl.useProgram(F.p.p);skCommon(g,U);const b=M.ball,near=M.hq||M.intro?0:Math.max(0,1-Math.min(b.y,1-b.y)/.24);g.buzz=(g.buzz||0)+((near>.1?.35+.65*near:0)-(g.buzz||0))*Math.min(1,dt*.0011);
 if(g.W.lamps)gl.uniform3f(U.uSunC,g.W.sc[0]*.30,g.W.sc[1]*.31,g.W.sc[2]*.36);gl.uniform1f(U.uNt,g.W.lamps?1:0);gl.uniform1f(U.uT,t);gl.uniform1f(U.uCheer,g.cheer||0);gl.uniform1f(U.uBuzz,g.buzz);gl.uniform2f(U.uAw,g.aw??-999,g.chA||0);bgState(g,t);{const K=g.bg;let lit=0;for(let i=3;i<K.a.length;i+=4)if(K.a[i]>0)lit=1;gl.uniform1f(U.uLit,lit);if(lit)gl.uniform4fv(U.uBg,K.a)}gl.uniform1i(U.uTex,0);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,F.t);gl.disable(gl.CULL_FACE);gl.enable(gl.SAMPLE_ALPHA_TO_COVERAGE);{const e=g.eye,B=F.B;for(const b of B){b.on=g3In(g.VP,b);b.d=(b.x0+b.x1-2*e[0])**2+(b.z0+b.z1-2*e[2])**2}B.sort(fanNear);for(const b of B)if(b.on){gl.bindVertexArray(b.vao);gl.drawElementsInstanced(gl.TRIANGLES,6,gl.UNSIGNED_INT,0,b.n)}}gl.disable(gl.SAMPLE_ALPHA_TO_COVERAGE);gl.enable(gl.CULL_FACE)}
/* ---- sky, roof steel, boxes with lit windows and the big screens in the corners */
const SKYVS=`#version 300 es
layout(location=0) in vec3 aP;out vec2 vP;void main(){vP=aP.xy;gl_Position=vec4(aP.xy,.99999,1.);}`;
const SKYFS=`#version 300 es
precision highp float;in vec2 vP;out vec4 o;uniform vec3 uR,uUp,uF,uZen,uHor,uSun,uGlow;uniform vec2 uTn;uniform float uCl,uStar,uT;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){float s=0.,a=.5;for(int i=0;i<5;i++){s+=a*n(p);p=mat2(1.6,1.2,-1.2,1.6)*p+7.3;a*=.5;}return s;}
void main(){vec3 d=normalize(uF+uR*vP.x*uTn.x+uUp*vP.y*uTn.y);float y=max(d.y,0.);vec3 c=mix(uHor,uZen,pow(y,.55));float s=max(dot(d,uSun),0.);c+=uGlow*(pow(s,6.)*.16+pow(s,90.)*.5);
 if(uCl>0.&&y>.01){vec2 p=d.xz/(y+.16)*1.15+uT*.006;float a=fb(p),b=fb(p+uSun.xz*.22),k=smoothstep(.62-.28*uCl,.92-.28*uCl,a),l=clamp(.62+(a-b)*2.6,.25,1.15);c=mix(c,mix(uHor*.78,vec3(1.)*max(uHor.b,.2)*1.08,l),k*smoothstep(.01,.18,y)*.92);}
 if(uStar>0.){vec2 q=d.xz/(y+.2)*90.,i=floor(q);float r=h(i);c+=step(.985,r)*smoothstep(.45,.0,length(fract(q)-.5))*uStar*y*(.5+.5*h(i+3.));}
 o=vec4(c+(h(gl_FragCoord.xy)-.5)/255.,1.);}`;
function skyDraw(g,t){const V=g.V,W=g.W,ty=Math.tan(g.fy/2),up=-V[6]+ty*1.05*Math.max(.2,V[5]);if(up<-.02)return;const gl=g.gl,K=g.sky||(g.sky=(()=>{const G=g3G();G.p.push(-1,-1,0,3,-1,0,-1,3,0);for(let i=0;i<3;i++){G.n.push(0,0,1);G.u.push(0,0);G.c.push(1,1,1)}G.i.push(0,1,2);return{m:g3Mesh(gl,G),p:g3Prog(gl,[],SKYFS,SKYVS)}})()),U=K.p.U;
 const S={night:[[.012,.02,.055],[.05,.075,.15],.35,.9,[.16,.2,.34]],rain:[[.30,.34,.40],[.46,.50,.55],1.25,0,[.1,.1,.1]],snow:[[.60,.65,.72],[.78,.81,.86],1.05,0,[.2,.2,.2]],
  dusk:[[.16,.24,.48],[.98,.55,.30],.72,.12,[1,.50,.20]],nightrain:[[.018,.026,.05],[.07,.09,.14],1.2,0,[.05,.06,.09]],nightsnow:[[.05,.06,.10],[.13,.15,.21],1.15,0,[.08,.09,.12]],duskrain:[[.25,.24,.33],[.60,.44,.38],1.2,0,[.35,.18,.08]],dusksnow:[[.42,.42,.55],[.86,.66,.58],1.0,0,[.5,.28,.14]]}[W.key]||[[.20,.42,.74],[.66,.79,.92],.78,0,[1,.86,.6]];
 gl.useProgram(K.p.p);gl.uniform3f(U.uR,V[0],V[4],V[8]);gl.uniform3f(U.uUp,V[1],V[5],V[9]);gl.uniform3f(U.uF,-V[2],-V[6],-V[10]);gl.uniform2f(U.uTn,ty*M.geo.W/M.geo.H,ty);gl.uniform3fv(U.uZen,S[0]);gl.uniform3fv(U.uHor,S[1]);gl.uniform3fv(U.uSun,W.sun);gl.uniform3fv(U.uGlow,S[4]);gl.uniform1f(U.uCl,S[2]);gl.uniform1f(U.uStar,S[3]);gl.uniform1f(U.uT,t);
 /* it is drawn when everything solid is there, and lies behind all of it */gl.depthMask(false);gl.disable(gl.CULL_FACE);gl.bindVertexArray(K.m.vao);gl.drawElements(gl.TRIANGLES,3,gl.UNSIGNED_INT,0);gl.enable(gl.CULL_FACE);gl.depthMask(true)}
/* steel under the roofs, a coloured edge, a row of boxes at the back of each stand, screens in the corners */
function arenaBuild(g,o){const gl=g.gl,H=g3Hex,X=g3G(),Wn=g3G(),{A,K0}=o,steel=H('#6b7482'),dk=H('#39414e'),finish=mulberry(723);
 const box=(G,w,h,d,x,y,z,ang,c)=>{const m=g3M();g3T(m,x,y,z);g3RY(m,ang);if(c===steel){const t=.94+.12*finish();c=c.map(v=>v*t)}g3Add(G,g3Box(w,h,d,c,c),m)};
 for(let[ax,az,bx,bz,ox,oz,sq]of[[-9,-9,77,-9,0,-1,A.N],[-9,-9,-9,114,-1,0,A.W],[77,-9,77,114,1,0,A.E]]){if(!sq.r||!sq.f)continue;const TOP=1.3+sq.r*.42,DEP=sq.r*.82,ROOF=TOP+A.h;if(sq.a!=null){const x=bx-ax,z=bz-az,x0=ax,z0=az;ax=x0+x*sq.a;az=z0+z*sq.a;bx=x0+x*sq.b;bz=z0+z*sq.b}const L=Math.hypot(bx-ax,bz-az),ux=(bx-ax)/L,uz=(bz-az)/L,ang=Math.atan2(bx-ax,bz-az),at=(s,d)=>[ax+ux*s+ox*d,az+uz*s+oz*d],n=Math.round(L/7.2);
  for(let i=0;i<=n;i++){const s=L*i/n,[x,z]=at(s,.5+DEP/2-1.2);box(X,DEP+3.6,.34,.2,x,ROOF-.3,z,ang,steel);const[x2,z2]=at(s,DEP+.35);box(X,.3,ROOF-TOP,.3,x2,(ROOF+TOP)/2,z2,ang,steel);const[x3,z3]=at(s,DEP-2.2),m=g3M();g3T(m,x3,ROOF-1.75,z3);g3RY(m,ang);g3RZ(m,(ox+oz<0?1:-1)*(ax===bx?1:1)*.62);if(A.h>5)g3Add(X,g3Box(6,.16,.16,steel,steel),m);else{/* older stands rest on posts in front */const[x4,z4]=at(s,.2);box(X,.16,ROOF-1.2,.16,x4,(ROOF+1.2)/2,z4,ang,steel)}}
  for(const d of[2.5,DEP*.55]){const[x,z]=at(L/2,d);box(X,.2,.26,L,x,ROOF-.62,z,ang,steel)}
  {const[x,z]=at(L/2,-1.72);box(X,.22,A.h>5?1.15:.7,L+.4,x,ROOF+.12,z,ang,H(K0.body));box(X,.24,.14,L+.4,x,ROOF-.5,z,ang,H(K0.trim))}
  /* boxes: a dark front with a floor line and lit panes */
  if(A.h>5){const[x,z]=at(L/2,DEP+.42);box(X,.36,2.5,L,x,TOP+2.15,z,ang,dk);box(X,.5,.16,L,x,TOP+.86,z,ang,steel);box(X,.5,.30,L,x,TOP+3.55,z,ang,H(K0.body))}
  const k=A.h>5?Math.floor(L/3.1):0;for(let i=0;i<k;i++){const[x,z]=at((i+.5)*L/k,DEP+.2),b=.55+.45*((hsh(i*7+ax*3+bz)%10)/10);box(Wn,.06,1.7,L/k*.86,x,TOP+2.1,z,ang,[b,b*.93,b*.8])}}
 /* the tunnel: a frame in the club's colours */
 {const b=H(K0.body),t=H(K0.trim);box(X,.12,.42,6.9,-8.84,2.62,52.5,0,b);box(X,.13,.07,6.9,-8.83,2.38,52.5,0,t);for(const z of[49.3,55.7])box(X,.12,2.4,.5,-8.84,1.2,z,0,b)}
 /* corner screens */
 const T=g3G(),TOP=1.3+A.N.r*.42,ctr=[34,TOP+1,52.5];g.scr=null;if(A.out){/* one screen by the far corner, on legs */const k=A.lv===2?.42:A.lv?.62:.95,x=A.lv===2?62:80,z=A.N.r?-9-A.N.r*.82-2.5:-12.5,y=Math.max(A.lv===2?3.6:6,A.N.a!=null||!A.N.r?0:TOP+(A.N.f?A.h+2.4:1.5))+3.2*k,m=g3M();g3T(m,x,y,z);g3RY(m,-.28);g3Add(X,g3Box(12.4*k,6.5*k,.5,dk,dk),m);for(const q of[-4.6,4.6]){const p=g3Pt(m,q*k,0,-.3);box(X,.3,y,.3,p[0],y/2,p[2],-.28,steel)}const n=0;for(const[u,v]of[[-1,-1],[1,-1],[1,1],[-1,1]]){const p=g3Pt(m,u*5.95*k,v*3*k,.29);T.p.push(p[0],p[1],p[2]);T.n.push(Math.sin(-.28),0,Math.cos(-.28));T.u.push((u+1)/2,(1-v)/2);T.c.push(1,1,1)}T.i.push(0,1,2,0,2,3)}else for(const[x,z]of[[-18,-18],[86,-18],[-18,123],[86,123]]){const a=Math.atan2(ctr[0]-x,ctr[2]*(1)-z)*.55+Math.atan2(34-x>0?1:-1,z<52?1:-1)*.45,y=TOP+2.9,m=g3M();g3T(m,x,y,z);g3RY(m,a);g3RX(m,.10);g3Add(X,g3Box(12.4,6.5,.6,dk,dk),m);for(const q of[-5.2,5.2]){const p=g3Cp(m);g3T(p,q,-4,-.4);g3Add(X,g3Box(.4,4,.4,steel,steel),p)}
  const n=T.p.length/3,w=5.95,h=3.0;for(const[u,v]of[[-1,-1],[1,-1],[1,1],[-1,1]]){const p=g3Pt(m,u*w,v*h,.34);T.p.push(p[0],p[1],p[2]);T.n.push(Math.sin(a),0,Math.cos(a));T.u.push((u+1)/2,(1-v)/2);T.c.push(1,1,1)}T.i.push(n,n+1,n+2,n,n+2,n+3)}
 bakeStand(X,A);g.mX=g3Mesh(gl,X);g.mW=g3Mesh(gl,Wn);g.mScr=g3Mesh(gl,T)}
function scrTex(g,now){if(M.hq&&!M.A)return null;const gl=g.gl,S=M.g||[0,0],goal=M.flashT&&now<M.flashT&&M.e2&&M.e2.dead&&M.e2.dead.k==='goal',mn=M.e2?Math.floor(M.e2.min||M.e2.t/60*0)||0:0,key=S.join('-')+(goal?'g'+Math.floor(now/260)%2:'');if(g.scrK===key)return g.scr;const T=g.scrT||(g.scrT=new Map());g.scrK=key;if(T.has(key))return g.scr=T.get(key);if(T.size>2)for(const[k,t]of T){gl.deleteTexture(t);T.delete(k);break}const c=g.scrC||(g.scrC=g3Cv(512,256)),x=c.getContext('2d'),A=M.kits[0],B=M.kits[1],F="'Big Shoulders TC','Saira Condensed','Arial Narrow',sans-serif";
 const gr=x.createLinearGradient(0,0,512,256);gr.addColorStop(0,'#0c1638');gr.addColorStop(1,'#060a1c');x.fillStyle=gr;x.fillRect(0,0,512,256);x.textAlign='center';x.textBaseline='middle';
 if(goal){x.fillStyle=key.endsWith('0')?A.body:A.trim;x.fillRect(0,0,512,256);x.fillStyle=key.endsWith('0')?A.trim:A.body;x.font='900 200px '+F;x.fillText('GOAL!',256,138)}
 else{x.fillStyle=A.body;x.fillRect(0,0,14,256);x.fillStyle=B.body;x.fillRect(498,0,14,256);const cr=(m,k,X)=>{if(m&&m.sh&&m.c1){crestCv(x,m,X,30,92);return}x.fillStyle=k.trim;x.beginPath();x.moveTo(X,48);x.lineTo(X+100,48);x.lineTo(X+100,112);x.lineTo(X+50,156);x.lineTo(X,112);x.fill();x.fillStyle=k.body;x.beginPath();x.moveTo(X+7,55);x.lineTo(X+93,55);x.lineTo(X+93,109);x.lineTo(X+50,147);x.lineTo(X+7,109);x.fill();x.fillStyle=k.num||k.trim;x.font='900 42px '+F;x.fillText(String(m&&m.name||'').replace(/[^A-Za-z]/g,'').toUpperCase().slice(0,3),X+50,92)};cr(M.A,A,44);cr(M.B,B,372);x.fillStyle='#fff';x.font='900 132px '+F;x.fillText(S[0]+'–'+S[1],256,90,206);x.font='800 40px '+F;x.fillStyle='#c8d2ee';x.fillText(String(M.A&&M.A.name||'').toUpperCase().slice(0,20),120,184,196);x.fillText(String(M.B&&M.B.name||'').toUpperCase().slice(0,20),392,184,196)}
 /* the lamps of the screen */
 x.fillStyle='rgba(0,0,0,.22)';for(let i=0;i<256;i+=4)x.fillRect(0,i,512,1);for(let i=0;i<512;i+=4)x.fillRect(i,0,1,256);
 g.scr=g3Tex(gl,c);T.set(key,g.scr);return g.scr}

/* ---- the crowd: every supporter is one small picture that faces the camera, drawn from real bodies in six poses
   (public/models/fans2.webp: red = light, green = shirt, blue = skin). Two triangles each instead of thirty-six. */
const FANVS=`#version 300 es
precision highp float;
layout(location=0) in vec3 aP;layout(location=3) in vec4 aI;layout(location=4) in vec3 aC;layout(location=5) in vec3 aS;
uniform mat4 uVP;uniform vec3 uEye;uniform float uT,uCheer,uBuzz;uniform vec2 uAw;uniform vec4 uBg[12];uniform float uLit;/* 1 while a flare burns */uniform vec3 uSun,uSunC,uSky,uGnd;uniform float uFogD,uFog0;
/* the light is the same all over one supporter, so it is worked out here, once, and not in every pixel. vP: how far inside the shade of the roofs, which runs evenly over him */
out vec2 vU,vP;out vec3 vH;flat out vec3 vC,vS,vK,vA,vB;flat out float vF;out float vG;
float h(float x){return fract(sin(x*91.7)*4375.5);}
void main(){float r=aI.w,calm=step(r,1.),a=h(r+.13),b=h(r+.57),c=h(r+.91),ch=smoothstep(.12,.5,mix(uCheer,uAw.y,step(76.,aI.x)*step(-9.2,aI.z)*step(aI.z,uAw.x))*(.6+.5*a))*calm,bz=step(b,uBuzz*.55)*calm;
 float pose=0.,beat=uT*(5.4+2.*a)+r*40.;
 if(c<.05)pose=5.;else if(c<.12&&fract(uT*.07+a)<.4)pose=1.+step(.0,sin(beat));pose*=calm;
 if(bz>.5&&pose<.5)pose=b<.18?4.:1.+step(0.,sin(beat));
 if(ch>.5){pose=b<.44?3.:b<.62?4.:b<.78?5.:1.+step(0.,sin(beat*1.3));if(pose>2.5&&pose<4.5&&fract(uT*.55+a*3.)<.22)pose=pose>3.5?3.:4.;}
 float who=floor(a*7.999),col=pose+(who>3.5?6.:0.),row=mod(who,4.);float flip=c>.5?1.:0.;
 vec3 q=aI.xyz,f=uEye-q;f.y=0.;float L=length(f);f/=max(L,.01);
 /* everyone faces the pitch: seen from the front, from the side or from behind, depending on where we stand */
 vec2 pw=vec2(clamp(q.x,6.,62.),clamp(q.z,6.,99.))-q.xz;pw/=max(length(pw),.01);{float j=(b-.5)*.5;pw=mat2(cos(j),sin(j),-sin(j),cos(j))*pw;}
 float ca=dot(pw,f.xz),sa=dot(pw,vec2(f.z,-f.x)),view=ca>.62?0.:ca>-.62?1.:2.;if(view==1.)flip=sa<0.?1.:0.;
 vec3 rt=vec3(f.z,0.,-f.x),up=normalize(vec3(0.,1.,0.)+f*-.18*clamp((uEye.y-q.y)/max(L,1.),0.,1.2));
 float hop=ch*max(0.,sin(uT*8.6+r*40.))*.24+sin(uT*1.5+r*31.)*.010,lean=sin(uT*(1.1+b)+r*20.)*(.02+.05*ch),s=(1.94+.22*c);
 q+=rt*(aP.x*s*.6364+lean*aP.y)+up*(aP.y*s*.93+.04+hop);
 vU=vec2((col+mix(aP.x+.5,.5-aP.x,flip))/12.,(view*4.+row+1.-aP.y*.93)/12.);vC=aC;vS=aS;vK=mix(vec3(.17,.18,.23),vec3(.34,.30,.27),b);vH=vec3(aP.xy,step(.968,h(r+.33))*calm*step(.25,fract(uT*.031+a)));vF=0.;if(uLit>.5)for(int i=0;i<12;i++){vec3 d=aI.xyz+vec3(0.,1.4,0.)-uBg[i].xyz;vF+=uBg[i].w/(1.+dot(d,d)*.30);}vA=mix(uGnd,uSky,.72)*1.25;vB=uSunC*max(dot(normalize(f*.75+vec3(0.,.65,0.)),uSun),.12);vG=exp(-max(0.,length(uEye-q)-uFog0)*uFogD);vP=q.y+vec2(uSun.x<0.?q.x+7.3:75.3-q.x,uSun.z<0.?q.z+7.3:99.)*uSun.y/max(abs(uSun.xz),vec2(.001))-RFV;gl_Position=uVP*vec4(q,1.);}`;
const FANFS=`#version 300 es
precision highp float;in vec2 vU,vP;in vec3 vH;flat in vec3 vC,vS,vK,vA,vB;flat in float vF;in float vG;out vec4 o;
uniform sampler2D uTex;uniform float uNt,uExp;uniform vec3 uFogC;uniform vec2 uRes;
vec3 aces(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
void main(){vec4 t=texture(uTex,vU);float a=clamp((t.a-.45)/max(fwidth(t.a),.04)+.5,0.,1.);
#ifdef CUT
 if(a<.1)discard;
#else
 a*=step(.1,a);
 /* beside him: nothing of this pixel will be seen */if(a<=0.){o=vec4(0.);return;}
#endif
 float d=clamp(1.-t.g-t.b,0.,1.);vec3 b=vC*t.g+vS*t.b+vK*d;b=pow(b,vec3(2.2))*t.r*t.r*1.75;b*=mix(.34,1.06,smoothstep(.12,.78,vH.y));/* the row in front keeps the light away from legs and laps */

 vec2 e2=smoothstep(-1.45,1.45,vP);
 vec3 col=b*(vA+vB*mix(.55,.88,e2.x*e2.y));
 if(uNt>.5&&vH.z>.5){vec2 e=(vH.xy-vec2(.07,.60))*vec2(1.,1.5);col+=vec3(2.6,2.9,3.4)*exp(-dot(e,e)*620.)+vec3(.12,.14,.19)*exp(-dot(e,e)*30.);}
 col+=(b+.012)*vec3(5.2,.62,.30)*min(vF,1.6);
 col=mix(uFogC,col,vG);col=aces(col*uExp);vec2 q=gl_FragCoord.xy/uRes-.5;col*=1.-.10*dot(q,q);col=pow(col,vec3(1./2.2));o=vec4(col*.965+.022,a);}`;
/* the supporters in blocks of some twenty metres of stand. Only the blocks in the picture are drawn, the nearest first and in each the front row first: whoever is hidden
   behind somebody costs next to nothing then. Who sits where, and what he looks like, is the same */
function fanBlocks(gl,G,A,C,S){const N=A.length/4,K=new Map();for(let i=0;i<N;i++){const x=A[i*4],z=A[i*4+2],k=x<-8.5?'w'+Math.floor((z+30)/21):x>76.5?'e'+Math.floor((z+30)/21):z<-8.5?'n'+Math.floor((x+9)/21.6):z>113.5?'s'+Math.floor((x+9)/21.6):'p'+(z<52?0:1);let b=K.get(k);if(!b)K.set(k,b=[]);b.push(i)}
 const a=new Float32Array(N*4),c=new Float32Array(N*3),s=new Float32Array(N*3),out=[];let n=0;const sent=(t,d)=>{const b=gl.createBuffer();gl.bindBuffer(t,b);gl.bufferData(t,d,gl.STATIC_DRAW);return b};
 for(const L of K.values()){L.sort((p,q)=>A[p*4+1]-A[q*4+1]||p-q);const b={at:n,n:L.length,x0:1e9,y0:1e9,z0:1e9,x1:-1e9,y1:-1e9,z1:-1e9,d:0};for(const i of L){for(let k=0;k<4;k++)a[n*4+k]=A[i*4+k];for(let k=0;k<3;k++){c[n*3+k]=C[i*3+k];s[n*3+k]=S[i*3+k]}n++;const x=A[i*4],y=A[i*4+1],z=A[i*4+2];b.x0=Math.min(b.x0,x-1.3);b.x1=Math.max(b.x1,x+1.3);b.y0=Math.min(b.y0,y-.3);b.y1=Math.max(b.y1,y+3);b.z0=Math.min(b.z0,z-1.3);b.z1=Math.max(b.z1,z+1.3)}out.push(b)}
 gl.bindVertexArray(null);const p=sent(gl.ARRAY_BUFFER,new Float32Array(G.p)),B=[sent(gl.ARRAY_BUFFER,a),sent(gl.ARRAY_BUFFER,c),sent(gl.ARRAY_BUFFER,s)],ix=new Uint32Array(G.i);let ib=null;
 for(const b of out){b.vao=gl.createVertexArray();gl.bindVertexArray(b.vao);gl.bindBuffer(gl.ARRAY_BUFFER,p);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,3,gl.FLOAT,false,0,0);B.forEach((q,k)=>{gl.bindBuffer(gl.ARRAY_BUFFER,q);gl.enableVertexAttribArray(3+k);gl.vertexAttribPointer(3+k,k?3:4,gl.FLOAT,false,0,b.at*(k?12:16));gl.vertexAttribDivisor(3+k,1)});if(ib)gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ib);else ib=sent(gl.ELEMENT_ARRAY_BUFFER,ix)}
 gl.bindVertexArray(null);return out}
function fanInit(g,A,C,S){if(typeof Image==='undefined')return;const put=(im,L)=>{const gl=g.gl;if(gl.isContextLost()||g.fan)return;try{const tx=L?etcTex(gl,L,1):im&&g3Tex(gl,im);if(!tx)return;const G=g3G();G.p.push(-.5,0,0,.5,0,0,.5,1,0,-.5,1,0);for(let i=0;i<4;i++){G.n.push(0,0,1);G.c.push(1,1,1)}G.u.push(0,1,1,1,1,0,0,0);G.i.push(0,1,2,0,2,3);
  g.fan={B:fanBlocks(gl,G,A,C,S),p:g3Prog(gl,[],FANFS,FANVS),t:tx}}catch(e){g.fanErr=String(e)}},raw=()=>{if(g.fan)return;const im=new Image();im.decoding='async';im.onload=()=>put(im);im.src='/models/fans2.webp'};
 if(!etcHas(g.gl))return raw();const tm=setTimeout(raw,1500);fanPack().then(L=>{clearTimeout(tm);if(L&&g.fan){/* the plain picture was quicker: swap it */const gl=g.gl,t=gl.isContextLost()?null:etcTex(gl,L,1);if(t){gl.deleteTexture(g.fan.t);g.fan.t=t}return}if(L)put(null,L);raw()})}
/* big flags on poles among the home supporters: a few are always up, all of them when something happens */
function fanFlags(g,t,dr){const gl=g.gl,K=g.ff||(g.ff=(()=>{const k=M.kits[HS()],a=k.body,b=kitD(k.body,k.trim)<35?'#f2f4f7':k.trim,T=[0,1,2].map(i=>{const c=g3Cv(128,84),x=c.getContext('2d');x.fillStyle=i===1?b:a;x.fillRect(0,0,128,84);x.fillStyle=i===1?a:b;if(i===0){x.fillRect(0,28,128,28)}else if(i===1){x.beginPath();x.moveTo(0,0);x.lineTo(60,42);x.lineTo(0,84);x.fill()}else for(let q=0;q<12;q++){if((q%4+(q>>2))%2)x.fillRect(q%4*32,(q>>2)*28,32,28)}return g3Tex(gl,c)}),G=g3G(),nx=9,ny=3;
  for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){const u=i/nx,v=j/ny;G.p.push(2.5*u,2.0+1.6*v-.18*u*u,0);G.n.push(0,0,1);G.u.push(u,1-v);G.c.push(1,1,1)}for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const q=j*(nx+1)+i;G.i.push(q,q+1,q+nx+2,q,q+nx+2,q+nx+1)}
  const at=[];for(const[x,row]of[[22,3],[45,4],[31,7],[11,5],[57,6],[38,10],[17,10],[51,11],[4,8],[64,9]])at.push([x,1.3+(row+1)*.42+.9,-9.5-row*.82-.45,0]);for(const[z,row]of[[18,3],[29,6],[80,4],[70,8]])at.push([-9.5-row*.82-.45,1.3+(row+1)*.42+.9,z,1]);{const A=g.ar||AR0,L=at.filter(p=>{const q=p[3]?A.W:A.N,o=p[3]?(p[2]+9)/123:(p[0]+9)/86,w=Math.round((-(p[3]?p[0]:p[2])-9.95)/.82);return q.r>w&&o>=(q.a||0)&&o<=(q.b??1)});at.length=0;at.push(...L)}return{T,m:g3Mesh(gl,G),pole:g3Mesh(gl,(()=>{const P=g3G(),m=g3M();g3T(m,0,1.8,0);return g3Add(P,g3Box(.05,3.7,.05),m)})()),at}})());
 const live=M.intro||!M.e2?1:Math.max(g.cheer||0,(g.buzz||0)*1.1),n=M.hq&&!M.sce?6:M.big&&!M.hq?Math.round([2,4,8,10][M.big.v]+live*[4,8,6,4][M.big.v]):Math.round(5+live*9);K.n=(K.n||n)+(n-(K.n||n))*.03;gl.disable(gl.CULL_FACE);
 K.at.forEach((p,i)=>{/* nobody waves one in front of the big banner */const o=Math.min(clamp(K.n-i,0,1),!p[3]&&p[0]>10&&p[0]<56&&g.tifo?1-Math.min(1,g.tifo.k*1.6):1);if(o<.05)return;const q=g3W(p[0],p[1]+2,p[2]);if(q.w<.5||q.X<-q.s*3||q.X>M.geo.W+q.s*3||q.Y<-q.s*3||q.Y>M.geo.H+q.s*3)return;const m=g3M(),w=1.25+.18*(i%4);g3T(m,p[0],p[1]-(1-o)*3.4,p[2]);if(p[3])g3RY(m,Math.PI/2);g3RZ(m,Math.sin(t*w+i*2.1)*(.30+.22*Math.min(1,live)));g3RY(m,Math.sin(t*w+i*2.1+1.2)*.55);dr(K.pole,m,{col:[.75,.76,.78],spec:.1});dr(K.m,m,{tex:K.T[i%3],spec:.03,wv:[t*1.5+i,.13,1,5.2]})});gl.enable(gl.CULL_FACE)}

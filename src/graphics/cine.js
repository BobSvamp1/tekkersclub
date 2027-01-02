/* ---------- film: what only the scenes use ----------
   A lens that is sharp at one distance, confetti that falls through the air, a cup of real metal with the ribbons of the club.
   None of it is drawn while the ball is in play */
/* Sharpness. The picture is copied once with its smaller sizes (as in post.js), and the soft copy is laid over what is further away than the man in focus, a layer at a time. The depth that is
   already there decides what each layer covers: it is drawn as a wall at that distance. No surface beside the canvas, for the same reason as in post.js.
   M.cam.dof: {d: metres to what is sharp, k: how wide open the lens is} */
const DFVS=`#version 300 es
uniform vec2 uZ;out vec2 u;void main(){vec2 p=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.);u=p*.5+.5;gl_Position=vec4(p,uZ.x,1.);}`,
DFFS=`#version 300 es
precision highp float;in vec2 u;out vec4 o;uniform sampler2D uT;uniform vec2 uD;uniform vec4 uK;
void main(){vec3 s=texture(uT,u,uK.x).rgb*.5;float w=.5;for(int i=0;i<12;i++){float a=float(i)*2.399963,r=sqrt((float(i)+.5)/12.);vec3 c=texture(uT,u+vec2(cos(a),sin(a))*r*uK.y*uD,uK.x).rgb;/* lamps grow to discs, as in a real lens */float l=.55+2.4*smoothstep(.72,1.,max(c.r,max(c.g,c.b)));s+=c*l;w+=l;}o=vec4(s/w,uK.z);}`;
/* Round a man in focus there must be no glow of his own shirt on what is behind him. So before the picture is made soft, he and what is nearer is painted over with what stands round him;
   the sharp picture (t) is kept, and he is put back from it */
function dofDraw(g){const F=M.cam&&M.cam.dof;if(!F||!(F.k>.02)||g.noDof||g.noPost||!g.q||GFX.v==='smooth'||!(M.shot||M.sce))return;const gl=g.gl,W=g.cv.width,H=g.cv.height,Q=g.Pm;
 try{const P=g.df||(g.df={vao:gl.createVertexArray(),p:g3Prog(gl,[],DFFS,DFVS),t:[]}),nw=P.W!==W||P.H!==H,U=P.p.U;gl.activeTexture(gl.TEXTURE0);
  const copy=n=>{if(nw){if(P.t[n])gl.deleteTexture(P.t[n]);gl.bindTexture(gl.TEXTURE_2D,P.t[n]=gl.createTexture());for(const[k,v]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,k,v);gl.copyTexImage2D(gl.TEXTURE_2D,0,gl.RGB,0,0,W,H,0)}else{gl.bindTexture(gl.TEXTURE_2D,P.t[n]);gl.copyTexSubImage2D(gl.TEXTURE_2D,0,0,0,0,0,W,H)}gl.generateMipmap(gl.TEXTURE_2D)};
  copy(0);P.W=W;P.H=H;gl.useProgram(P.p.p);gl.bindVertexArray(P.vao);gl.enable(gl.DEPTH_TEST);gl.depthMask(false);gl.disable(gl.CULL_FACE);gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.uniform1i(U.uT,0);gl.uniform2f(U.uD,1/W,1/H);
  /* how big a point becomes at distance z: as in a lens, more with a longer one */const R=F.k*H*.0125*Math.pow(.36/Math.tan(g.fy/2),.75),coc=z=>Math.min(H*.03,R*Math.abs(z-F.d)/z*Math.min(2.2,6/F.d+.6)),wall=(z,lod,r,a,near)=>{const n=(Q[10]*-z+Q[14])/z;if(!(n>-1&&n<1))return;gl.depthFunc(near?gl.GREATER:gl.LESS);gl.uniform2f(U.uZ,n,0);gl.uniform4f(U.uK,lod,r,a,0);gl.drawArrays(gl.TRIANGLES,0,3)},soft=(z,r,a,near)=>{if(r>=.7)wall(z,Math.max(0,Math.log2(r*.42)),r,a,near)};
  const m=Math.max(.55,F.d*.11),z1=F.d+m;wall(z1,Math.log2(H*.035),H*.13,1,1);copy(1);gl.bindTexture(gl.TEXTURE_2D,P.t[0]);wall(z1,0,0,1,1);
  gl.bindTexture(gl.TEXTURE_2D,P.t[1]);for(const q of[1,1.7,3.2,6.5,14])soft(F.d+m*q,coc(F.d+m*q*1.35),.72);
  if(F.d>2.2){gl.bindTexture(gl.TEXTURE_2D,P.t[0]);soft(F.d*.5,coc(F.d*.43)*.8,1,1)}
  if(!P.ok){P.ok=1;if(gl.getError())g.noDof=1}}
 catch(e){/* everything is sharp instead */g.noDof=1}
 gl.depthFunc(gl.LEQUAL);gl.depthMask(true);gl.disable(gl.BLEND);gl.enable(gl.CULL_FACE);gl.bindVertexArray(null)}
/* Confetti. Shot up from both sides of the men, and then it sinks and turns over. Where every piece is follows from the clock alone. M.conf3: {t0: when, x, z: where they stand, c: colours, n} */
const CFVS=`#version 300 es
precision highp float;layout(location=0) in vec3 aP;uniform mat4 uVP;uniform vec4 uA;uniform vec3 uC[4];out vec3 vC;out float vS;
float h(float n){return fract(sin(n*127.1)*43758.5453);}
void main(){float n=float(gl_InstanceID),s=h(n+.3)<.5?-1.:1.,d=h(n+7.7)*1.5,t=uA.x-d*(h(n+2.)<.55?.25:2.6),T=max(t,0.),a=.9+h(n+1.7)*.8,v=8.5+h(n+3.1)*6.;
 vec3 o=vec3(uA.y+s*4.3*uA.w,.4,uA.z-1.2+h(n+5.)*1.2),V=vec3(-s*cos(a)*v*.74*uA.w,sin(a)*v,(h(n+9.)-.35)*4.2);
 /* thin paper: the air takes the speed out of it at once, and then it sinks at its own pace */float k=1.9+h(n+4.)*.8,e=(1.-exp(-k*T))/k,f=.75+h(n+6.)*.55;vec3 p=o+V*e;p.y-=f*(T-e);p.x+=sin(T*1.7+n)*.22*min(T,1.);p.z+=cos(T*1.3+n*2.)*.18*min(T,1.);
 float g=step(p.y,.015);p.y=max(p.y,.015);float r1=(T*(3.+h(n+8.)*5.)+n)*(1.-g),r2=n*2.4+T*(1.-g);vec3 X=vec3(cos(r2),0.,sin(r2)),Y=vec3(-sin(r2)*cos(r1),sin(r1),cos(r2)*cos(r1));if(g>.5)Y=vec3(-sin(r2),0.,cos(r2));
 float q=step(0.,t)*(.018+.014*h(n+11.));gl_Position=uVP*vec4(p+X*aP.x*q+Y*aP.y*q*1.7,1.);vec3 N=cross(X,Y);vS=.45+.75*abs(N.y)+.5*pow(abs(dot(N,normalize(vec3(.3,.8,.5)))),12.);vC=uC[int(h(n+13.)*3.999)];}`,
CFFS=`#version 300 es
precision highp float;in vec3 vC;in float vS;out vec4 o;void main(){o=vec4(min(vC*vS,vec3(1.)),1.);}`;
function confDraw(g){const F=M.conf3;if(!F||GFX.v==='smooth'&&F.n>260)return;const gl=g.gl,t=F.t;if(!(t>0))return;const K=g.cf||(g.cf=(()=>{const G=g3G();G.p.push(-1,-1,0,1,-1,0,1,1,0,-1,1,0);for(let i=0;i<4;i++){G.n.push(0,0,1);G.u.push(0,0);G.c.push(1,1,1)}G.i.push(0,1,2,0,2,3);return{m:g3Mesh(gl,G),p:g3Prog(gl,[],CFFS,CFVS)}})());
 gl.useProgram(K.p.p);gl.disable(gl.CULL_FACE);gl.uniformMatrix4fv(K.p.U.uVP,false,g.VP);gl.uniform4f(K.p.U.uA,t,F.x,F.z,F.w||1);gl.uniform3fv(K.p.U.uC,new Float32Array(F.c.flatMap(g3Hex)));gl.bindVertexArray(K.m.vao);gl.drawElementsInstanced(gl.TRIANGLES,6,gl.UNSIGNED_INT,0,GFX.v==='smooth'?260:F.n||900);gl.enable(gl.CULL_FACE);gl.bindVertexArray(null)}
/* The cup. Metal has no colour of its own, it shows what stands around it: dark grass below, the lit crowd, the rows of lamps under the roofs and a dark sky */
const TRVS=`#version 300 es
precision highp float;layout(location=0) in vec3 aP;layout(location=1) in vec3 aN;uniform mat4 uVP,uM;out vec3 vW,vN,vO;void main(){vec4 w=uM*vec4(aP,1.);vW=w.xyz;vN=mat3(uM)*aN;vO=aP;gl_Position=uVP*w;}`,
TRFS=`#version 300 es
precision highp float;in vec3 vW,vN,vO;out vec4 o;uniform vec3 uEye,uC,uG;uniform vec4 uL;
float band(float x,float c,float w){return smoothstep(w,w*.35,abs(x-c));}
vec3 env(vec3 r){float y=r.y,a=atan(r.x,r.z);vec3 sky=mix(vec3(.42,.43,.46),vec3(.10,.12,.17)+uL.rgb*.5,smoothstep(.0,.85,y)),c=mix(mix(vec3(.16,.20,.12),vec3(.03,.045,.02),smoothstep(-.05,-.8,y)),sky,smoothstep(-.05,.05,y));
 /* long soft lights on both sides: they draw the shape of it */c+=vec3(2.3,2.25,2.1)*(pow(max(cos(a-.85),0.),26.)+.75*pow(max(cos(a+1.05),0.),34.)+.5*pow(max(cos(a-2.6),0.),20.))*smoothstep(-.75,-.1,y)*smoothstep(1.,.55,y);
 c+=mix(vec3(.16,.15,.15),uG*.45,.5)*band(y,.16,.15)*(.75+.25*sin(a*37.)*sin(a*23.+y*90.));
 c+=vec3(2.6,2.55,2.4)*band(y,.40,.045)*(.35+.65*smoothstep(-.2,.3,sin(a*26.)))*smoothstep(-.25,.35,abs(cos(a*2.)));
 for(int i=0;i<4;i++){float b=.785+1.5708*float(i);vec3 L=normalize(vec3(sin(b),.62,cos(b)));c+=vec3(9.,8.8,8.2)*pow(max(dot(r,L),0.),240.);}return c;}
void main(){vec3 N=normalize(vN),V=normalize(uEye-vW);if(!gl_FrontFacing)N=-N;float a=atan(vO.x,vO.z),h=vO.y;
 /* worked by hand: flutes round the lower bowl, a band of leaves above them */float fl=smoothstep(.185,.20,h)*smoothstep(.285,.262,h)*step(length(vO.xz),.15),rd=length(vO.xz);vec3 tg=normalize(vec3(N.z,0.,-N.x)+1e-4);N=normalize(N+tg*sin(a*22.)*.42*fl);float bd=band(h,.305,.012)*step(rd,.15);N=normalize(N+tg*sin(a*44.)*.5*bd+vec3(0.,sin(a*44.+1.57)*.4*bd,0.));
 vec3 r=reflect(-V,N);float f=pow(1.-max(dot(N,V),0.),5.);vec3 c=env(r)*mix(uC,vec3(1.),f*.8);c+=uC*.05;float dk=1.-.35*band(h,.192,.01);c*=dk;c=c*(2.51*c+.03)/(c*(2.43*c+.59)+.14);o=vec4(pow(clamp(c,0.,1.),vec3(1./2.2)),1.);}`;
const TRM={gold:[1.0,.70,.27],silver:[.93,.94,.96],bronze:[.93,.58,.36]};
function troMetal(g,A,m,kind){const gl=g.gl,K=g.trP||(g.trP=g3Prog(gl,[],TRFS,TRVS)),U=K.U,c=(M.kits&&M.kits[0]||{}).body||'#888888',W=g.W;gl.useProgram(K.p);gl.uniformMatrix4fv(U.uVP,false,g.VP);gl.uniformMatrix4fv(U.uM,false,m);gl.uniform3fv(U.uEye,g.eye);gl.uniform3fv(U.uC,TRM[kind]||TRM.gold);gl.uniform3fv(U.uG,g3Hex(c).map(v=>v**2.2));gl.uniform4f(U.uL,W.sky[0]*(W.lamps?.35:1),W.sky[1]*(W.lamps?.35:1),W.sky[2]*(W.lamps?.35:1),1);gl.bindVertexArray(A.vao);gl.drawElements(gl.TRIANGLES,A.n,gl.UNSIGNED_INT,0)}
/* two ribbons from each handle, in the colours of the club. They hang and move; the loose end most */
function ribMesh(g){if(g.rbM)return g.rbM;const mk=(s,dx,q,len)=>{const G=g3G(),N=14,w=.019;for(let i=0;i<=N;i++){const u=i/N,x=s*(.205+dx+.035*Math.sin(u*2.2+q)),y=.25-len*u,z=.03*q+.01*Math.sin(u*5+q*2);for(const e of[-1,1]){G.p.push(x+e*w*(1-.1*u),y,z);G.n.push(0,0,1);G.u.push(u,e);G.c.push(1,1,1)}}for(let i=0;i<N;i++){const a=i*2;G.i.push(a,a+2,a+1,a+1,a+2,a+3)}return G},a=g3G(),b=g3G();for(const s of[-1,1]){g3Add(a,mk(s,0,1,.36));g3Add(b,mk(s,.018,-1,.30))}return g.rbM=[g3Mesh(g.gl,a),g3Mesh(g.gl,b)]}

/* ---------- snow on the pitch: painted once for the first match that needs it. The tile is 11 m wide and holds how much of every spot that is white, so its smaller sizes (mipmaps) keep
   the right amount of snow at every distance and nothing flickers when the camera moves.
   Red: a few scraps caught between the blades. Green: many of them, close together. Blue: the lumpy surface of snow that lies undisturbed ---------- */
let SNOWT=null;
function snowTile(){if(SNOWT)return SNOWT;const N=1024,r=mulberry(77),scraps=(n,big)=>{const c=g3Cv(N,N),x=c.getContext('2d',{willReadFrequently:true});x.fillStyle='#000';x.fillRect(0,0,N,N);x.lineCap='round';x.strokeStyle=x.fillStyle='#fff';
  for(let i=0;i<n;i++){const px=r()*N,py=r()*N,s=2.5+big*Math.pow(r(),2.6),an=(r()-.5)*1.1,ca=Math.cos(an),sa=Math.sin(an),k=Math.round(5+s*2.4),st=[];
   for(let j=0;j<k;j++){const a=r()*6.283,d=Math.sqrt(-Math.log(1-r()*.97))*.62,u=Math.cos(a)*d*s*1.75,v=Math.sin(a)*d*s*.72,b=(r()-.5)*2.2+an,l=1.5+r()*(3+s*.34);st.push([u*ca-v*sa,u*sa+v*ca,Math.cos(b)*l,Math.sin(b)*l,.8+r()*1.7,(.4+.6*r())*(1.1-.35*d)])}
   const R=s*4+12;for(const ox of[-N,0,N])for(const oy of[-N,0,N]){const X=px+ox,Y=py+oy;if(X<-R||X>N+R||Y<-R||Y>N+R)continue;for(const[a,b,c2,d,w,al]of st){x.globalAlpha=Math.min(1,al);x.lineWidth=w;x.beginPath();x.moveTo(X+a,Y+b);x.lineTo(X+a+c2,Y+b+d);x.stroke()}}}
  return x.getImageData(0,0,N,N).data};
 const A=scraps(950,15),B=scraps(3000,17),H=new Float32Array(N*N);
 /* the lumps: noise that meets itself at the edges, from a metre down to a couple of centimetres */
 for(const[f,w]of[[9,.30],[21,.26],[47,.20],[103,.14],[211,.10]]){const q=new Float32Array(f*f).map(()=>r());for(let y=0;y<N;y++){const v=y*f/N,j=Math.floor(v),t=v-j,ty=t*t*(3-2*t),a=j*f,b=(j+1)%f*f;for(let x=0;x<N;x++){const u=x*f/N,i=Math.floor(u),s=u-i,tx=s*s*(3-2*s),i2=(i+1)%f;H[y*N+x]+=w*((q[a+i]*(1-tx)+q[a+i2]*tx)*(1-ty)+(q[b+i]*(1-tx)+q[b+i2]*tx)*ty)}}}
 const c=g3Cv(N,N),x=c.getContext('2d'),im=x.createImageData(N,N),o=im.data;for(let i=0;i<N*N;i++){o[i*4]=A[i*4];o[i*4+1]=Math.max(A[i*4],B[i*4]);o[i*4+2]=clamp((H[i]-.5)*1.9+.5,0,1)*255;o[i*4+3]=255}
 x.putImageData(im,0,0);return SNOWT=c}
/* the part of the shader that lays it out. Three things: green grass with scraps in wide, loose drifts; a breath of frost; and the real snow, which was cleared off and lies outside the lines */
const SNOW_SURFACE=` if(uSnow>0.){vec2 q=mat2(.985,-.174,.174,.985)*wp,q2=mat2(.62,.785,-.785,.62)*wp;
  float near=1.-smoothstep(.008,.045,footprint);
  vec3 s1=texture(uSno,q/11.).rgb,s2=texture(uSno,q2/7.9+.37).rgb;
  float wide=vn(q*vec2(.05,.10)+9.)*.40+vn(q2*vec2(.19,.13)+3.)*.32+vn(q*vec2(.42,.75)+21.)*.28,zone=smoothstep(.64-.24*uSnow,1.06-.24*uSnow,wide);
  vec2 od=max(-wp,wp-vec2(68.,105.));float out1=max(od.x,od.y),crust=s1.b*.6+s2.b*.4;
  /* grass in the cold: a touch duller, still green */float l=dot(base,vec3(.3,.59,.11));base=mix(base,vec3(l)*vec3(.95,1.04,.55),.08)*vec3(.93,.99,.80);
  float scrap=s1.r*smoothstep(.03,.45,zone)+s2.r*smoothstep(.15,.6,zone)*.8+s1.g*smoothstep(.45,1.,zone)*.35;scrap=min(scrap,1.)*(1.-ln);
  float frost=(.01+.03*uSnow+zone*.10)*(.55+.9*crust)*(1.-ln);
  base=mix(base,vec3(.40,.455,.44)*(.7+.3*tuft),grass*frost);
  base=mix(base,vec3(.66,.70,.74),grass*scrap*mix(.26,.80,near)*(.74+.36*uSnow)*(1.-.20*uNight));
  /* outside: first slush that the grass shows through, then snow with a surface of its own, lit from the side */
  float o1=out1+(vn(q*vec2(.38,.55)+31.)-.5)*3.2+(crust-.5)*3.4-.55,lay=max(grass,step(.3,out1))*(1.-ln);
  float thin=smoothstep(-.5,1.1,o1)*(.35+.25*uSnow),thick=smoothstep(.55,1.5,o1);vec3 lit=vec3(mix(1.,.56,uNight));
  float rel=(texture(uSno,(q+vec2(.05,.035))/11.).b-s1.b)*.9+(texture(uSno,(q2+vec2(.04,-.04))/7.9+.37).b-s2.b)*.7;
  base=mix(base,lit*vec3(.50,.55,.57)*(.8+.3*crust),lay*thin);base=mix(base,lit*vec3(.60,.64,.70)*clamp(.90+.20*(crust-.5)+rel*mix(.9,1.9,near),.55,1.15),lay*thick*.94);
  N=normalize(mix(N,vec3(0.,1.,0.),lay*thick));spec*=1.-.8*lay*thick;grass*=1.-lay*thick;
  base=mix(base,vec3(.74,.77,.79),clamp(ln*1.2,0.,1.)*.72);}`;
/* ---------- the snow that falls: flakes with places of their own in the ground, in front of a man and behind him, and not a layer on the glass.
   Every flake lives in a box that repeats itself, so it stays where it is in the world when the camera moves. uB: size of the box, uC: its corner, uT: time, wind x, wind z, how many pixels a
   metre is at one metre. A wide box over the pitch, and a smaller and denser one in front of a camera that is down among them. Nothing falls under the roofs, and none comes right up to the lens */
const FLVS=`#version 300 es
precision highp float;layout(location=0) in vec3 aP;uniform mat4 uVP;uniform vec3 uB,uC;uniform vec2 uPx;uniform vec4 uT;out vec2 vP;out float vA;
float h(float n){return fract(sin(n*12.9898+4.1)*43758.5453);}
void main(){float n=float(gl_InstanceID)+uB.x*3.,a=h(n+.5),f=.75+.5*h(n+91.7),t=uT.x;vec3 s=vec3(h(n),h(n+37.3),h(n+71.9))*uB;
 s+=vec3(uT.y*t+sin(t*(.7+a*.6)+n)*.22,-f*1.15*t,uT.z*t+cos(t*(.6+a*.5)+n*2.)*.22);vec3 q=mod(s-uC,uB),p=q+uC;
 vec3 e=min(q,uB-q);float A=smoothstep(0.,1.6,min(e.x,e.z))*smoothstep(-9.,-6.,min(p.x,p.z))*smoothstep(-9.,-6.,min(68.-p.x,105.-p.z))*step(0.,p.y);
 vec4 c=uVP*vec4(p,1.);float w=max(c.w,.01),r=(.011+.010*a*a)*uT.w/w,R=clamp(r,.85,uT.w*.0042);A*=min(1.,r*r/(R*R)+.12)*smoothstep(1.6,4.,w);
 vP=aP.xy;vA=A*.86;gl_Position=A<.01?vec4(2.,2.,2.,1.):c+vec4(aP.xy*(R+.5)*w*uPx,0.,0.);}`,
FLFS=`#version 300 es
precision highp float;in vec2 vP;in float vA;uniform vec3 uK;out vec4 o;void main(){o=vec4(uK,vA*(1.-smoothstep(.35,1.,length(vP))));}`;
function flakeDraw(g,dt){if(M.wx!=='snow'||M.fall===0||M.solo||M.wall||M.room||g.noFl)return;const gl=g.gl,W=g.W,e=g.eye,V=g.V;if(!e||!V)return;/* it hangs still when the match does */if(!M.paused)g.flT=(g.flT||40)+Math.min(dt,60)/1000;
 try{const K=g.fl||(g.fl=(()=>{const G=g3G();G.p.push(-1,-1,0,1,-1,0,1,1,0,-1,1,0);for(let i=0;i<4;i++){G.n.push(0,0,1);G.u.push(0,0);G.c.push(1,1,1)}G.i.push(0,1,2,0,2,3);return{m:g3Mesh(gl,G),p:g3Prog(gl,[],FLFS,FLVS)}})()),U=K.p.U,f=[-V[2],-V[6],-V[10]],few=GFX.v==='smooth'?.5:1;
  gl.useProgram(K.p.p);gl.bindVertexArray(K.m.vao);gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);gl.disable(gl.CULL_FACE);
  gl.uniformMatrix4fv(U.uVP,false,g.VP);gl.uniform2f(U.uPx,2/g.cv.width,2/g.cv.height);gl.uniform4f(U.uT,g.flT,.55,.28,g.cv.height/2/Math.tan(g.fy/2));const k=W.lamps?[.80,.84,.92]:M.tod==='dusk'?[.95,.87,.85]:[.95,.97,1];gl.uniform3fv(U.uK,k);
  /* what the camera looks at, on the grass */const d=f[1]<-.05?Math.min(75,e[1]/-f[1]):45,box=(n,b,x,y,z)=>{gl.uniform3fv(U.uB,b);gl.uniform3f(U.uC,x-b[0]/2,y,z-b[2]/2);gl.drawElementsInstanced(gl.TRIANGLES,6,gl.UNSIGNED_INT,0,Math.round(n*few))};
  box(2600,[76,20,76],e[0]+f[0]*d,0,e[2]+f[2]*d);if(e[1]<9)box(520,[20,10,20],e[0]+f[0]*9,Math.max(0,e[1]+f[1]*9-5),e[2]+f[2]*9);
  if(!K.ok){K.ok=1;if(gl.getError())g.noFl=1}}catch(x){/* a clear sky instead */g.noFl=1}
 gl.depthMask(true);gl.disable(gl.BLEND);gl.enable(gl.CULL_FACE);gl.bindVertexArray(null)}

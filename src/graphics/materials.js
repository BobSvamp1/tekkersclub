/* 1024 by 1024 corners. Whole numbers all the way: with sin() some graphics cards gave neighbouring squares different values, and hard edges ran across the pitch.
   The pitch lies between -200 and 823 for everything that is read from it, so no spot comes back twice */
let NOISE=null;
function noiseTex(gl){const N=1024,d=NOISE||(NOISE=new Uint8Array(N*N*2));if(!NOISE.ok)for(let y=0;y<N;y++)for(let x=0;x<N;x++){let n=Math.imul((x+200&1023)-200+40000,1597334677)^Math.imul((y+200&1023)-200+40000,-482951495);n=Math.imul(n^n>>>15,-2048144777);n^=n>>>13;const v=Math.min(65535,Math.round((n>>>8)/16777216*65280)),o=(y*N+x)*2;d[o]=v>>8;d[o+1]=v&255}NOISE.ok=1;
 const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.pixelStorei(gl.UNPACK_ALIGNMENT,1);gl.texImage2D(gl.TEXTURE_2D,0,gl.RG8,N,N,0,gl.RG,gl.UNSIGNED_BYTE,d);gl.pixelStorei(gl.UNPACK_ALIGNMENT,4);for(const[k,v]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.REPEAT],[gl.TEXTURE_WRAP_T,gl.REPEAT]])gl.texParameteri(gl.TEXTURE_2D,k,v);return t}
/* ---------- shaders ---------- */
const G3VS=`#version 300 es
precision highp float;
layout(location=0) in vec3 aP;layout(location=1) in vec3 aN;layout(location=2) in vec2 aU;layout(location=4) in vec3 aC;
#ifdef INST
layout(location=3) in vec4 aI;layout(location=5) in vec3 aS;uniform float uT,uCheer;
#endif
uniform mat4 uVP,uM,uLVP;uniform vec4 uWv;/* cloth: time, height of the waves, 1 when only the loose end moves, waves along it */
out vec3 vW;out vec3 vN;out vec2 vU;out vec4 vL;out vec3 vC;out vec3 vO;
void main(){vec3 p=aP;vec3 n=aN;vec3 c=aC;
#ifdef INST
 float ph=aI.w,ch=uCheer*(.55+.45*fract(ph*13.7));
 if(aU.x>1.5){p.y=mix(1.02,p.y,ch);p.x*=mix(.2,1.,ch);}
 c=aU.x>.5&&aU.x<1.5?aS:aC;
 float hop=ch*max(0.,sin(uT*9.+ph*40.))*.34+sin(uT*1.6+ph*31.)*.012;
 vec4 w=vec4(aI.xyz+p+vec3(0.,hop,0.),1.);
#else
 if(uWv.y>0.){float k=mix(1.,aU.x,uWv.z),a=aU.x*uWv.w-uWv.x*2.3+aU.y*1.9,b=aU.x*uWv.w*1.83-uWv.x*3.6-aU.y*2.6;p+=n*uWv.y*k*(sin(a)+.45*sin(b));c*=1.+k*(.20*cos(a)+.12*cos(b));}
 vec4 w=uM*vec4(p,1.);n=mat3(uM)*n;
#endif
 vO=aN;vW=w.xyz;vN=n;vU=aU;vC=c;vL=uLVP*w;gl_Position=uVP*w;}`;
const G3FS=`#version 300 es
precision highp float;precision highp int;precision highp sampler2DShadow;
in vec3 vW;in vec3 vN;in vec2 vU;in vec4 vL;in vec3 vC;in vec3 vO;
uniform vec3 uCol,uCol2,uSun,uSunC,uSky,uGnd,uEye,uFogC;
uniform float uSplit,uSpec,uGloss,uRim,uEm,uFogD,uA,uTexOn,uExp,uFog0,uWrap;uniform vec2 uRes;
uniform vec4 uUVT;uniform sampler2D uTex;

#ifdef GROUND
uniform float uWet,uSnow,uNight,uWorn;uniform vec4 uField,uCare;uniform vec4 uBd;uniform sampler2D uDet,uNrm,uSno;uniform vec3 uDetM;uniform vec2 uCut;
#endif
out vec4 o;
/* soft noise. The numbers in its corners are worked out once, in noiseTex, and read here: the pitch asks for them more than thirty times in every pixel.
   Two bytes a number, so that nothing is lost, and the card itself mixes the four corners */
uniform sampler2D uNz;/* the finest thing in the picture, in metres a pixel, or a little less: the same for every pixel, so textures may be read behind a question about it */uniform float uFine;
/* the finest grain, close to the lens, has more corners than there is room for: worked out on the spot, in whole numbers */
float hash(vec2 p){uvec2 q=uvec2(ivec2(p)+40000);uint n=q.x*1597334677u^q.y*3812015801u;n=(n^(n>>15u))*2246822519u;n^=n>>13u;return float(n>>8u)/16777216.;}
float vf(vec2 p){vec2 i=floor(p),f=p-i;f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
float vn(vec2 p){vec2 i=floor(p),f=p-i;return dot(texture(uNz,(i+f*f*(3.-2.*f)+.5)/1024.).rg,vec2(1.,.00390625));}
${LIGHT_SHADE}
void main(){vec3 base=(vU.y<uSplit?uCol2:uCol)*vC;float a=uA;
 if(uTexOn>.5){vec4 t=texture(uTex,vU*uUVT.xy+uUVT.zw);base*=t.rgb;a*=t.a;
#ifdef FOREST
 /* the edge of a tree the way the crowd has it: as much of the dot as it covers, and only without smoothing all or nothing */a=clamp((t.a-.36)/max(fwidth(t.a),.02)+.5,0.,1.);
#ifdef CUT
 if(a<.5)discard;
#endif
#endif
 }
#ifdef BALL
 {vec3 q=normalize(vO);float g=1.618034;vec3 D[6]=vec3[6](vec3(0,1,g),vec3(0,-1,g),vec3(1,g,0),vec3(-1,g,0),vec3(g,0,1),vec3(g,0,-1));
  // The closest three icosahedron vertices define the current face.
  // Truncate at one third of each edge to form twelve pentagons.
  vec4 rank=vec4(0.);
  for(int i=0;i<6;i++){
   float d=abs(dot(q,normalize(D[i])));
   vec4 next=max(rank,vec4(d,min(rank.xyz,vec3(d))));
   rank=next;
  }
  float edge=rank.x-.756231*(rank.y+rank.z);
  float aa=clamp(.65*fwidth(edge),.002,.08);
  float detail=1.-smoothstep(.05,.27,length(fwidth(q)));
  float panel=smoothstep(-aa,aa,edge);
  float stitch=min(abs(edge),max(edge,rank.z-rank.w));
  float groove=1.-smoothstep(.002,.006+aa,stitch);
  float trim=1.-smoothstep(.003,.010+aa,abs(edge+.041));
  base=mix(base,vec3(.034,.074,.15),panel*(.26+.74*detail));
  base=mix(base,vec3(.055,.42,.76),trim*.86*detail);
  base*=1.-groove*.36*detail;
 }
#endif
 base=pow(base,vec3(2.2));vec3 N=normalize(vN);if(!gl_FrontFacing)N=-N;float spec=uSpec,gl=uGloss;
#ifdef GROUND
${GRASS_SURFACE}
#endif
 float nd=max((dot(N,uSun)+uWrap)/(1.+uWrap),0.),sh=shad();
#ifdef GROUND
 
#endif
 vec3 V=normalize(uEye-vW),H=normalize(uSun+V);
 float sp=pow(max(dot(N,H),0.),gl)*spec*(gl+8.)/30.;
 vec3 amb=mix(uGnd,uSky,N.y*.5+.5);
#ifdef GROUND
${GRASS_SHADE}
#endif
 vec3 col=base*(amb+uSunC*nd*sh)+uSunC*sp*sh*step(0.,nd);
 col+=uRim*pow(1.-max(dot(N,V),0.),3.)*uSky*(base+.04)*3.;
 if(uRim>.05){float e=pow(1.-max(dot(N,V),0.),2.5)*smoothstep(-.1,.7,N.y+.35);col+=e*uRim*3.2*(uSky*.9+uSunC*.22*(.35+.65*sh));}
 col+=base*uEm*4.;
#ifdef GROUND
${GRASS_LIGHT}
#endif
 col=mix(col,uFogC,1.-exp(-max(0.,length(uEye-vW)-uFog0)*uFogD));
 col=aces(col*uExp);{vec2 q=gl_FragCoord.xy/uRes-.5;col*=1.-.10*dot(q,q);float l=dot(col,vec3(.3,.59,.11));col=max(mix(vec3(l),col,.93),0.);}col=pow(col,vec3(1./2.2));o=vec4(col*.965+.022,a);}`;
/* every phone and computer runs the same 3D: shadows are worked out, never read from a shadow map, and the heads use the body's shader.
   It began as the only way that holds on a Pixel 10 (PowerVR) and is now the one way, so what is tested on one phone holds for all */
/* see-through edges: with smoothing on, the share of the pixel that is covered decides, and nothing has to be thrown away in the shader, which phone
   graphics are slow at. Only the plain picture without smoothing (the safe start) still cuts them out */
function g3Prog(gl,defs,fs,vs,ask){if(gl._cut===undefined){const a=gl.getContextAttributes();gl._cut=!(a&&a.antialias)}if(gl._cut)defs=[...defs,'CUT'];const head=s0=>s0.replaceAll('RFO',arOf().out?'1.':'0.').replaceAll('RFV',`vec2(${RF[0].toFixed(2)},${RF[1].toFixed(2)})`).replace('#version 300 es','#version 300 es\n'+defs.map(d=>'#define '+d).join('\n'));
 /* asked for in good time (g3Ask) it is ready now, or nearly: the driver works on several at once as long as nobody waits for the answer to one of them */
 const v=head(vs||G3VS),f=head(fs||G3FS),K=gl._ask||(gl._ask=new Map()),key=v+f;let q=K.get(key);if(!q){const mk=(t,s)=>{const sh=gl.createShader(t);gl.shaderSource(sh,s);gl.compileShader(sh);return sh},p=gl.createProgram();q={p,s:[mk(gl.VERTEX_SHADER,v),mk(gl.FRAGMENT_SHADER,f)]};for(const s of q.s)gl.attachShader(p,s);gl.linkProgram(p);if(ask){K.set(key,q);return null}}K.delete(key);
 const p=q.p;if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw new Error(q.s.map(s=>gl.getShaderInfoLog(s)).join('')||gl.getProgramInfoLog(p));for(const s of q.s)gl.deleteShader(s);
 const U={},n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);for(let i=0;i<n;i++){const a=gl.getActiveUniform(p,i),nm=a.name.replace('[0]','');U[nm]=gl.getUniformLocation(p,a.name)}return{p,U}}
function g3Mesh(gl,G,inst){const vao=gl.createVertexArray();gl.bindVertexArray(vao);const buf=(loc,data,sz,div)=>{const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,data instanceof Float32Array?data:new Float32Array(data),gl.STATIC_DRAW);gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,sz,gl.FLOAT,false,0,0);if(div)gl.vertexAttribDivisor(loc,1);return b};
 const m={vao,n:G.i.length};m.pb=buf(0,G.p,3);buf(1,G.n,3);buf(2,G.u,2);if(!inst&&G.c.length)buf(4,G.c,3);
 if(inst){buf(3,inst.a,4,1);buf(4,inst.c,3,1);buf(5,inst.s,3,1);m.inst=inst.a.length/4}
 const ib=gl.createBuffer();gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ib);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint32Array(G.i),gl.STATIC_DRAW);gl.bindVertexArray(null);return m}

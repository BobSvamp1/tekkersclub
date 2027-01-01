/* The light men, drawn in one call each: one chart, one picture of colours, one of the full model's normals with how open it lies in the fourth channel. The normals turn with the bones in every dot,
   so a shirt of 500 triangles still has the folds of 40 000. Two ends: the studio of the prototype, and the match's own light */
const LM_VS=`#version 300 es
precision highp float;precision highp int;
layout(location=0) in vec4 aP;layout(location=1) in vec4 aN;layout(location=2) in vec2 aU;layout(location=4) in uvec4 aB;layout(location=5) in vec4 aW;
uniform vec4 uB[156];uniform mat4 uVP;uniform vec3 uEye;out vec3 vW,vQ,vA,vB,vC,vG;out vec2 vU;out float vO;flat out int vZ;
void main(){vec3 q=aP.xyz*1.1+vec3(0.,1.,0.);int z=int(aP.w*32767.+.5)&255;vec4 p=vec4(q,1.),a=vec4(0.),b=a,c=a;for(int i=0;i<4;i++){int k=int(aB[i])*3;float w=aW[i];a+=uB[k]*w;b+=uB[k+1]*w;c+=uB[k+2]*w;}
vW=vec3(dot(a,p),dot(b,p),dot(c,p));vG=vec3(dot(a.xyz,aN.xyz),dot(b.xyz,aN.xyz),dot(c.xyz,aN.xyz));vQ=q;vU=aU;vO=max(aN.w,0.);vA=a.xyz;vB=b.xyz;vC=c.xyz;vZ=z;gl_Position=uVP*vec4(vW,1.);
/* what is worn inside never comes out through what is worn outside */
float un=z==5?.16*smoothstep(.80,.86,.56+(.985-(aU.y-.5625)/.28)*1.1):z==11?mix(.022,mix(.20,.075,smoothstep(1.05,1.15,q.y)),smoothstep(.73,.80,q.y)):z==2&&q.y>1.1&&abs(q.x)<.34?.012:z==10?-.006:0.;
if(un!=0.){vec4 f=uVP*vec4(vW+normalize(vW-uEye)*un,1.);gl_Position.z=f.z/f.w*gl_Position.w;}}`;
const LM_IN=`in vec3 vW,vQ,vA,vB,vC,vG;in vec2 vU;in float vO;flat in int vZ;uniform sampler2D uT,uN,uHP,uHR;uniform vec3 uHc,uHO;uniform float uHM;out vec4 o;
float lh(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float ln(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(lh(i),lh(i+vec2(1,0)),f.x),mix(lh(i+vec2(0,1)),lh(i+vec2(1,1)),f.x),f.y);}
/* the man at this dot: colour, normal, how open. kind 0 skin 1 cloth 2 hair 3 boot 4 eye */
void man(out vec3 b,out vec3 N,out float ao,out int kind,out float al,out vec3 T,out float tn){float cf=1.;al=1.;T=vec3(0.,1.,0.);tn=1.;ao=vO;N=normalize(vG);kind=vZ==0||vZ==2||vZ==11||vZ==3?0:vZ>=12?2:vZ==7?3:vZ==1?4:1;
 if(vZ>=12){/* hair: the picture of the strands as they are seen from a point inside the head (hairlod.py), crown in the middle */
  vec3 d=normalize(vQ-uHO);const vec3 A3=vec3(0.,.8,-.6),A1=vec3(1.,0.,0.),A2=vec3(0.,-.6,-.8);float z=dot(d,A3);vec2 q=vec2(dot(d,A1),dot(d,A2));q/=length(q)+1e-6;vec2 h=.5+.49*q*sqrt(max(0.,(1.-z)*.5))/.927;h.x*=.5;
  vec3 s=texture(uHP,h,-.5).rgb,g=texture(uHP,h+vec2(.5,0.),-.5).rgb;
  /* the way the hairs run, out of the double angle, laid on the head */float a=.5*atan(g.g*2.-1.,g.r*2.-1.);vec2 t=vec2(cos(a),sin(a));vec3 er=normalize((A1*q.x+A2*q.y)*z-A3*sqrt(max(0.,1.-z*z))),ep=A2*q.x-A1*q.y,T3=er*dot(t,q)+ep*(t.y*q.x-t.x*q.y);T=normalize(vec3(dot(vA,T3),dot(vB,T3),dot(vC,T3)));
  float fa=smoothstep(.015,.15,dot(uHc,vec3(.3,.59,.11)));/* fair hair lets the light through, as in engine.js */tn=mix(s.r*2.,1.,fa*.45);ao=mix(s.g,pow(s.g,.55),fa*.8);cf=length(g.rg*2.-1.);/* how much the hairs here agree on their way */b=uHc*mix(3.,2.3,fa)*tn*mix(.48,1.08,smoothstep(.12,.80,ao));tn*=cf;/* inside: where hairs are. outside: only the hairs that reach out here */al=vU.y<.5?smoothstep(.10,.55,g.b+min(vU.x*6.,.15)):g.b*smoothstep(-.10,.06,s.b-vU.x*.94);
  if(vZ==13){/* a tuft of straight hair: a slip cut into thin points, each as long as chance has it */T=normalize(vG);N=normalize(vec3(dot(vA,d),dot(vB,d),dot(vC,d)));float q=vU.x*256.,w=floor(q),x=fract(q),c=x*6.+lh(vec2(w,3.))+(lh(vec2(w,7.))-.5)*vU.y*1.6,i=floor(c),e=1.-abs(x*2.-1.),l=(.45+.55*lh(vec2(i,w)))*mix(.55,1.,sqrt(e));al=clamp((1.-vU.y/l)*1.5,0.,1.);al=smoothstep(0.,.25,al*1.15-abs(fract(c)*2.-1.)*.9)*smoothstep(0.,.22,vU.y);tn*=.8+.4*lh(vec2(i,w+9.));b*=.8+.4*lh(vec2(i,w+9.));ao=max(ao,.35+.3*vU.y);}}
 else{b=pow(texture(uT,vU).rgb,vec3(2.2));if(vZ==0){/* roots, and the shade of many hairs, over the skin of the head */float s=texture(uHR,vU/vec2(.375,.6875),-.5).r;b=mix(b,mix(b*.22,uHc*1.15+.002,.72),s*.96);tn=1.-smoothstep(.05,.7,s);}if(vZ!=10&&vZ!=3&&vZ!=1){vec4 t=texture(uN,vU);vec3 n=t.xyz*2.-1.;N=normalize(vec3(dot(vA,n),dot(vB,n),dot(vC,n)));ao=t.a;}}
 if(vZ==7)b*=.85;if(kind==1)b*=mix(.95,.62,dot(b,vec3(.3,.59,.11)));
 if(vZ==10)ao=max(ao,.62);/* the ribbed edge is thin: its fold must not turn black */
 if(!gl_FrontFacing&&vZ!=10){if(vZ<12&&vZ!=1){N=-N;if(kind==1)b*=.5;else if(kind==0)b*=.25;}}}`;
const LM_ST=`#version 300 es
precision highp float;precision highp int;precision highp sampler2D;
uniform vec3 uL[3],uLc[3],uSky,uGnd,uEye;uniform float uEx;${LM_IN}
vec3 aces(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}vec3 out_(vec3 c){c=aces(c*uEx);c=mix(vec3(dot(c,vec3(.3,.59,.11))),c,.90);return mix(1.055*pow(c,vec3(1./2.4))-.055,c*12.92,lessThan(c,vec3(.0031)));}
/* as the strands are lit (engine.js): one glint off the surface, one in the hair's own colour from inside, both across the way it runs */
vec3 hair(vec3 hc,vec3 N,vec3 T,float ao,float tn,vec3 V){vec3 c=(hc+.006)*mix(uGnd,uSky,.62)*smoothstep(.0,.7,ao)*1.45;for(int i=0;i<3;i++){vec3 L=uL[i];float vi=smoothstep(.06,.95,ao+dot(N,L)*.62),tl=dot(T,L),tv=dot(T,V),sl=sqrt(max(0.,1.-tl*tl)),a=abs(tl+tv),d1=a-.09,d2=a-.10;
c+=uLc[i]*vi*(hc*sl*(.62+.38*max(dot(normalize(L+V),V),0.))*.50+((exp(-d1*d1*40.)*.017+exp(-d2*d2*12.)*pow(hc,vec3(.62))*.15)*tn)*sl+pow(max(dot(-V,L),0.),5.)*.55*pow(hc,vec3(.7))*sl*.5);}return c;}
void main(){vec3 b,N,V=normalize(uEye-vW);float ao,al;int k;vec3 T;float tn;man(b,N,ao,k,al,T,tn);if(k==2){o=vec4(out_(hair(b,N,T,ao,tn,V)),al);return;}vec3 am=mix(uGnd,uSky,smoothstep(-1.,1.,N.y))*mix(ao,1.,.08),c=b*am*1.05;float nv=max(dot(N,V),.04),vi=smoothstep(.0,.75,ao);vec3 w=k==0?mix(vec3(.13,.09,.07),vec3(.23,.14,.11),smoothstep(.06,.3,dot(b,vec3(.3,.59,.11)))):vec3(.12);
for(int i=0;i<3;i++){float nl=dot(N,uL[i]),n0=max(nl,0.);vec3 d=clamp((nl+w)/(1.+w),0.,1.);c+=b*uLc[i]*d*vi;vec3 H=normalize(uL[i]+V);float nh=max(dot(N,H),0.),sp=k==0?(.045*pow(nh,14.)+.03*pow(nh,42.))*tn*smoothstep(.0,.07,dot(b,vec3(.3,.59,.11))):k==3?.10*pow(nh,20.)+.25*pow(nh,70.):k==4?0.:.022*pow(nh,5.);c+=uLc[i]*n0*vi*sp;}
c+=(k==1?b*.5+.02:b*.5)*am*pow(1.-nv,3.)*.45;if(k==4)c+=uLc[0]*.5*pow(max(dot(normalize(reflect(-V,N)),normalize(vec3(uL[0].x,uL[0].y*.45,uL[0].z))),0.),90.);o=vec4(out_(c),al);}`;
if(typeof module!=='undefined')module.exports={LM_VS,LM_IN,LM_ST};

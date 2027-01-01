/* The light men, drawn in one call each: one chart, one picture of colours, one of the full model's normals with how open it lies in the fourth channel. The normals turn with the bones in every dot,
   so a shirt of 500 triangles still has the folds of 40 000. Two ends: the studio of the prototype, and the match's own light */
const LM_VS=`#version 300 es
precision highp float;precision highp int;
layout(location=0) in vec4 aP;layout(location=1) in vec4 aN;layout(location=2) in vec2 aU;layout(location=4) in uvec4 aB;layout(location=5) in vec4 aW;
uniform vec4 uB[156];uniform mat4 uVP;uniform vec3 uEye;out vec3 vW,vQ,vA,vB,vC,vG;out vec2 vU;out float vO;flat out int vZ;
void main(){vec3 q=aP.xyz*1.1+vec3(0.,1.,0.);int z=int(aP.w*32767.+.5)&255;vec4 p=vec4(q,1.),a=vec4(0.),b=a,c=a;for(int i=0;i<4;i++){int k=int(aB[i])*3;float w=aW[i];a+=uB[k]*w;b+=uB[k+1]*w;c+=uB[k+2]*w;}
vW=vec3(dot(a,p),dot(b,p),dot(c,p));vG=vec3(dot(a.xyz,aN.xyz),dot(b.xyz,aN.xyz),dot(c.xyz,aN.xyz));vQ=q;vU=aU;vO=max(aN.w,0.);vA=a.xyz;vB=b.xyz;vC=c.xyz;vZ=z;gl_Position=uVP*vec4(vW,1.);
/* what is worn inside never comes out through what is worn outside */
float un=z==5?.16*smoothstep(.80,.86,.56+(.985-(aU.y-.5625)/.28)*1.1):z==11?mix(.022,mix(.20,.075,smoothstep(1.05,1.15,q.y)),smoothstep(.73,.80,q.y)):z==2&&q.y>1.1&&abs(q.x)<.34?.012:0.;
if(un>0.){vec4 f=uVP*vec4(vW+normalize(vW-uEye)*un,1.);gl_Position.z=f.z/f.w*gl_Position.w;}}`;
const LM_IN=`in vec3 vW,vQ,vA,vB,vC,vG;in vec2 vU;in float vO;flat in int vZ;uniform sampler2D uT,uN;uniform vec3 uHc;out vec4 o;
float lh(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float ln(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(lh(i),lh(i+vec2(1,0)),f.x),mix(lh(i+vec2(0,1)),lh(i+vec2(1,1)),f.x),f.y);}
/* the man at this dot: colour, normal, how open. kind 0 skin 1 cloth 2 hair 3 boot 4 eye */
void man(out vec3 b,out vec3 N,out float ao,out int kind,out float al){al=1.;ao=vO;N=normalize(vG);kind=vZ==0||vZ==2||vZ==11||vZ==3?0:vZ==12?2:vZ==7?3:vZ==1?4:1;
 if(vZ==12){/* fine strokes that lie over the head, tufts, and a thin edge where it begins */vec2 h=vec2(vQ.x*820.+vQ.y*90.,vQ.z*260.+vQ.y*330.);float w=max(length(dFdx(h)),length(dFdy(h))),k=1.-smoothstep(.5,2.2,w),n=ln(h)*.6+ln(h*1.9+7.)*.4,c=ln(vQ.xz*95.+vQ.y*60.);b=(uHc*1.9+.004)*mix(.85,.15+1.4*n,k)*(.62+.60*c);ao*=.60+.50*c;N=normalize(N+(vec3(ln(h*1.3+3.),ln(h*1.1+11.),ln(h*1.2+23.))-.5)*1.1*k+(vec3(ln(vQ.xy*160.),ln(vQ.yz*160.),ln(vQ.zx*160.))-.5)*.55);al=smoothstep(.24,.60,vU.x+(mix(.5,n,k)-.5)*.35);}
 else{b=pow(texture(uT,vU).rgb,vec3(2.2));if(vZ!=10&&vZ!=3&&vZ!=1){vec4 t=texture(uN,vU);vec3 n=t.xyz*2.-1.;N=normalize(vec3(dot(vA,n),dot(vB,n),dot(vC,n)));ao=t.a;}}
 if(vZ==7)b*=.85;if(kind==1)b*=mix(.95,.62,dot(b,vec3(.3,.59,.11)));
 if(!gl_FrontFacing){if(vZ!=12&&vZ!=1){N=-N;if(kind==1)b*=.5;else if(kind==0)b*=.25;}}}`;
const LM_ST=`#version 300 es
precision highp float;precision highp int;precision highp sampler2D;
uniform vec3 uL[3],uLc[3],uSky,uGnd,uEye;uniform float uEx;${LM_IN}
vec3 aces(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}vec3 out_(vec3 c){c=aces(c*uEx);c=mix(vec3(dot(c,vec3(.3,.59,.11))),c,.90);return mix(1.055*pow(c,vec3(1./2.4))-.055,c*12.92,lessThan(c,vec3(.0031)));}
void main(){vec3 b,N,V=normalize(uEye-vW);float ao,al;int k;man(b,N,ao,k,al);vec3 am=mix(uGnd,uSky,smoothstep(-1.,1.,N.y))*mix(ao,1.,.08),c=b*am*1.05;float nv=max(dot(N,V),.04),vi=smoothstep(.0,.75,ao);vec3 w=k==0?mix(vec3(.13,.09,.07),vec3(.23,.14,.11),smoothstep(.06,.3,dot(b,vec3(.3,.59,.11)))):vec3(k==2?.35:.12);
for(int i=0;i<3;i++){float nl=dot(N,uL[i]),n0=max(nl,0.);vec3 d=clamp((nl+w)/(1.+w),0.,1.);c+=b*uLc[i]*d*vi;vec3 H=normalize(uL[i]+V);float nh=max(dot(N,H),0.),sp=k==0?.045*pow(nh,14.)+.03*pow(nh,42.):k==3?.10*pow(nh,20.)+.25*pow(nh,70.):k==2?.018*pow(nh,8.):k==4?0.:.022*pow(nh,5.);c+=uLc[i]*n0*vi*sp;}
c+=(k==1?b*.5+.02:b*.5)*am*pow(1.-nv,3.)*.45;if(k==4)c+=uLc[0]*.5*pow(max(dot(normalize(reflect(-V,N)),normalize(vec3(uL[0].x,uL[0].y*.45,uL[0].z))),0.),90.);o=vec4(out_(c),al);}`;
if(typeof module!=='undefined')module.exports={LM_VS,LM_IN,LM_ST};

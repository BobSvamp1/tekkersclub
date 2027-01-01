/* ---- the men: rigged footballers (Microsoft Rocketbox, MIT, models/men/LICENSE.txt) moved by the bones in RIG and the movements in models/moves.bin.
   Everybody is one of them, in matches, menus and scenes, on every device. There is no other kind to fall back on, so a match waits until they are dressed (menOk) */
/* what is his own goes over in two rows of numbers, one call each: uB the bones and, after them, what his face does; uP his colours and measures. Laid out in rbDraw */
const RBOWN=`uniform vec4 uP[26];
#define uFat uP[16].w
#define uGl uP[25].xy
#define uSk uP[16].xyz
#define uBr uP[17].w
#define uHr uP[18].xyz
#define uHl uP[18].w
#define uSf uP[19].xyz
#define uBc uP[20].xyz
#define uBd uP[21]
#define uBw uP[22]
#define uEy uP[23]
#define uLy uP[24]
`,RBVS=`#version 300 es
precision highp float;precision highp int;
layout(location=0) in vec4 aP;layout(location=1) in vec4 aN;layout(location=2) in vec2 aU;layout(location=3) in vec2 aK;layout(location=4) in uvec4 aB;layout(location=5) in vec4 aW;
layout(location=6) in vec4 aM0;layout(location=7) in vec4 aM1;layout(location=8) in vec4 aM2;layout(location=9) in vec4 aM3;layout(location=10) in vec4 aM4;layout(location=11) in vec4 aM5;
uniform vec4 uB[167];uniform mat4 uVP;${RBOWN}out vec3 vW,vN,vQ;out vec2 vU,vK;flat out int vZ;
void main(){int z=int(aP.w*32767.+.5);vec3 n=aN.xyz,q=aP.xyz*2.;if(z==7||z==6||z==11)q+=vec3(aM0.xyz)*uB[165].x+vec3(aM0.w,aM1.xy)*uB[165].y+vec3(aM1.zw,aM2.x)*uB[165].z+aM2.yzw*uB[165].w+aM3.xyz*uB[166].x+vec3(aM3.w,aM4.xy)*uB[166].y+vec3(aM4.zw,aM5.x)*uB[166].z+aM5.yzw*uB[166].w;
 else if(z!=5&&z!=6&&z<10)q+=n*(uFat*((z==1||z==2)?1.-smoothstep(1.36,1.47,q.y)*(1.-smoothstep(.21,.29,abs(q.x))):1.)*mix(1.,step(0.,uFat),z==0?1.:z<3?smoothstep(.16,.27,abs(aP.x*2.)):0.)*(z==8?.3:1.)+(z==8?uGl.x*.0055:z==4?uGl.y*.006:0.));
 vec4 p=vec4(q,1.),a=vec4(0.),b=a,c=a;for(int i=0;i<4;i++){int k=int(aB[i])*3;float w=aW[i];a+=uB[k]*w;b+=uB[k+1]*w;c+=uB[k+2]*w;}
 vW=vec3(dot(a,p),dot(b,p),dot(c,p));vN=vec3(dot(a.xyz,n),dot(b.xyz,n),dot(c.xyz,n));vQ=q;vU=aU;vK=aK*2.;vZ=z;gl_Position=uVP*vec4(vW,1.);}`;
/* zones: 0 shorts, 1 shirt, 2 sleeves, 3 socks, 4 arms, 5 boots, 6 the chest inside the collar, 7 the head, 8 hands, 9 thighs, 10 eyes */
const RBFS=`#version 300 es
precision highp float;precision highp int;precision highp sampler2DArray;in vec3 vW,vN,vQ;in vec2 vU,vK;flat in int vZ;
uniform vec3 uSun,uSunC,uSky,uGnd,uEye,uFogC;uniform float uFogD,uExp,uFog0,uWet,uNt,uHi;uniform vec2 uRes;${RBOWN}uniform sampler2D uT,uM,uKit,uMap,uHT,uHF;uniform sampler2DArray uHA,uHN;uniform sampler2D uBe;uniform int uK;out vec4 o;
float hs(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+vec2(1,1)),f.x),f.y);}
float stand(vec3 p){float s=1.;vec2 k=uSun.y/max(abs(uSun.xz),vec2(.001)),e=vec2(uSun.x<0.?p.x+7.3:75.3-p.x,uSun.z<0.?p.z+7.3:99.);vec2 h=p.y+e*k-RFV;s*=smoothstep(-1.45,1.45,h.x)*smoothstep(-1.45,1.45,h.y);return s;}
vec3 aces(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
void main(){vec3 V=normalize(uEye-vW),N=normalize(vN),b,nm;float trimMask=0.,al=1.,skin=1.,cl_=0.,hg=0.,fibres=0.;bool in_=!gl_FrontFacing;if(in_)N=-N;
 if(uK==0){vec4 printTex=texture(uKit,vK,-.55);
  vec3 t=texture(uT,vU,-.5).rgb,mp=texture(uMap,vU).rgb,kt=printTex.rgb;nm=texture(uM,vU).xyz*2.-1.;
  /* the glove and the sleeve meet at the wrist, not along the edges of triangles */float wr=dot(vec3(abs(vQ.x),vQ.yz)-vec3(.584,1.049,.079),vec3(.632,-.679,.368));bool ha=(vZ==4||vZ==8)&&wr>0.;float g=ha?uGl.x:0.,sl=vZ==4||vZ==8?(ha?0.:uGl.y):0.;
  if(vZ==5){b=pow(t*uP[8].xyz,vec3(2.2))*.80;skin=0.;}
  else if(vZ==4||vZ==8||vZ==9){b=pow(t*uSk/.62,vec3(2.2));if(g+sl>.5){b=pow(ha?uP[11].xyz:uP[12].xyz,vec3(2.2))*(ha?.86:.9);skin=0.;cl_=1.;nm.xy*=.35;}}
  else{vec3 c=vZ==1?kt:vZ==0?uP[5].xyz:vZ==2?uP[3].xyz:uP[6].xyz;float tr=vZ==2&&uGl.y>.5?0.:mp.g*(vZ==0?0.:1.);// Replace the painted neckline with a continuous trim around the neck.
   // The supplied V and polo inserts are still part of the kit print.
   if(vZ==1){
    vec3 ring=(vQ-vec3(0.,1.52,0.))*vec3(1.,.84,1.);
    float edge=length(ring)-mix(.084,.088,smoothstep(-.075,.054,vQ.z));
    // Follow the shallower curve across the shoulder blades.
    float backEdge=1.533-.005*smoothstep(.0,.080,abs(vQ.x))-vQ.y;
    edge=mix(edge,backEdge,(1.-smoothstep(-.066,-.029,vQ.z))*(1.-smoothstep(.032,.075,abs(vQ.x))));
    float aa=clamp(.79*fwidth(edge),.0011,.005);
    tr=1.-smoothstep(-aa,aa,edge);
   }
   c=mix(c,vZ==3?uP[7].xyz:uP[4].xyz,tr);if(vZ==0)c=mix(c,uP[14].xyz,uP[13].xyz.z*smoothstep(.024,.021,abs(vQ.z-.004))*smoothstep(.115,.125,abs(vQ.x)));b=c*(mp.r*1.2);if(in_)b*=.4;b=pow(max(b,0.),vec3(2.2))*.92;if(in_&&vZ<2&&vQ.y>1.2&&abs(vQ.x)<.19)b=pow(uSk,vec3(2.2))*.42;skin=0.;cl_=1.;nm.xy*=.77;
   // g3Fold stores directional crease lighting in alpha, with .84 as neutral.
   trimMask=tr;
   if(vZ==1)b*=1.+(printTex.a-.84)*1.62;
  }}
 else if(vZ==13){
  // Both faces of a lock use the same scalp normal.
  if(in_)N=-N;
  b=uHr*(.72+vK.x*.85)*(.92+.26*vK.y);
  hg=1.;fibres=vK.x-.5;nm=vec3(0.,0.,1.);
 }
 else if(vZ==6){b=pow(texture(uHA,vec3(vU,uLy.y)).rgb,vec3(2.2))*uSf;nm=vec3(0.,0.,1.);}
 else{
  // Hair and face have separate charts. Shift only the swept hair's edge,
  // leaving the actual ear and forehead in their original UV positions.
  vec2 hairUV=vU;
  if(uLy.w>.5&&vZ==7&&uK==1){
   float side=abs(vU.x-.5);
   float ear=smoothstep(.204,.238,side)*(1.-smoothstep(.279,.319,side));
   float fringe=(1.-smoothstep(.066,.17,side))*(1.-smoothstep(.158,.207,vU.y));
   float taper=smoothstep(.072,.124,vU.y)*(1.-smoothstep(.309,.346,vU.y));
   float corner=1.-smoothstep(.0,.027,abs(vU.x-.418));
   float shift=uLy.w>1.5?ear*.022:ear*.019+fringe*(.009-.006*corner);
   hairUV.y-=taper*shift;
  }
  vec4 t=texture(uHA,vec3(hairUV,uLy.x),-.6);vec4 n4=texture(uHN,vec3(hairUV,uLy.x));n4.b=clamp((1.-t.a)*2.008,0.,1.);if(uK==2){t=texture(uHT,vU,-.4);n4=vec4(.5,.5,1.,1.);al=clamp((t.a-.5)/max(fwidth(t.a),.08)+.5,0.,1.);}else if(uHi>.5)t=texture(uHT,hairUV,-.4);
#ifdef CUT
  if(al<.5)discard;
#endif
  b=pow(t.rgb,vec3(2.2));if(vZ==7||vZ==12){float hm=uK==2||vZ==12?1.:n4.b*smoothstep(.555,.525,vU.y);// Feather isolated mask pixels where the scalp meets the skin.
   if(uK==1&&vZ==7&&uP[25].w<0.&&vQ.z>.032&&vQ.y>1.69){
    // Use a continuous, slightly asymmetric hairline across the split fringe UVs.
    float x=vQ.x;
    float temple=smoothstep(.029,.069,abs(x));
    float edge=1.753-.029*temple-.008*smoothstep(-.018,.046,x);
    float strand=vn(vQ.xy*420.+vQ.zz*91.);
    float line=smoothstep(edge-.005,edge+.004,vQ.y+.005*(strand-.5)) * smoothstep(.032,.050,vQ.z);
    float fill=smoothstep(.0,.42,line)*(1.-smoothstep(.72,1.,hm));
    b=mix(b,vec3((.61+.56*strand)/max(.01,uHl)),fill);
    hm=max(line,hm);
   }
   if(uK==1&&vZ==7&&hm>.001){
    float side=smoothstep(.042,.073,abs(vQ.x));
    float back=1.-smoothstep(-.058,-.017,vQ.z);
    float taper=max(side,back);
    if(uHi>.5){
     float avg=clamp((1.-textureLod(uHA,vec3(hairUV,uLy.x),1.45).a)*2.008,0.,1.);
     hm=mix(hm,avg,uP[25].w<0.?0.:.35);
    }
    // Round the nape in object space so the hair ends above the jagged texture edge.
    if(uP[25].w>0.){
     float line=1.593+.019*smoothstep(.018,.075,abs(vQ.x));
     float soft=smoothstep(line-.013,line+.034,vQ.y);
     hm*=mix(1.,soft,1.-smoothstep(-.012,.018,vQ.z));
    }
    if(uP[25].z>0.){
     float base=mix(1.604,1.688,side);
     float fade=smoothstep(base-.019,base+.041,vQ.y);
     hm*=mix(1.,fade,taper*uP[25].z);
    }
   }
   hg=hm;{/* hair: light and shade from the picture, the colour is his own */float r_=dot(b,vec3(.3,.59,.11))*uHl;r_=r_<1.?pow(max(r_,.0),.75):min(1.+(r_-1.)*.5,mix(1.,mix(2.1,1.12,smoothstep(.06,.42,dot(uHr,vec3(.3,.59,.11)))),smoothstep(.70,1.,hm)));/* light hair on darker skin: the hairline is thin and the skin shows through, no bright rim */float dk=smoothstep(.015,.12,dot(uHr-pow(uSk,vec3(2.2)),vec3(.3,.59,.11))),ed=uK==2||vZ==12?1.:smoothstep(.50,.97,clamp((1.-texture(uHA,vec3(hairUV,uLy.x),4.).a)*2.008,0.,1.));r_=mix(r_,r_/(1.+.32*r_)*1.08*mix(.36,1.,ed),dk);{float lh=dot(uHr,vec3(.3,.59,.11));/* fair hair has no dirty patches, black hair no grey rim */if(r_<1.)r_=mix(r_,1.,.50*smoothstep(.06,.32,lh));r_=min(r_,mix(mix(.80,1.35,ed),9.,smoothstep(.012,.07,lh)));}if(uK==2)r_=clamp(r_,.56,1.55);if(hm>.001)b=uHr*max(r_,.16)*mix(vec3(1.),vec3(1.05,.92,.78),clamp(1.-r_,0.,1.)*.8);}
   // Two independent scalp projections avoid repetitive waves and grazing-angle streaks.
   if(uHi>.5&&hm>.01){
    vec3 scalp=vQ*vec3(440.,390.,460.);
    vec2 side=scalp.zy+scalp.xx*vec2(.31,-.23);
    vec2 front=scalp.xy+scalp.zz*vec2(-.37,.19);
    float grain=mix(vn(front),vn(side),smoothstep(.033,.077,abs(vQ.x)));
    fibres=grain-.5;
    b*=1.+fibres*.36;
    n4.xy+=vec2(.036,-.018)*fibres*hm;
   }
   /* the face may be another man's than the hair: they share the chart. All skin comes from the one, all hair from the other, and where the first had hair and the second has not, there is plain skin */
   if(uK==1&&vZ==7){vec2 q=vec2(abs(vU.x-.5),vU.y);
    if(hm<.995){vec4 fa=texture(uHA,vec3(vU,uLy.y),-.6);vec3 f=uHi>.5?texture(uHF,vU,-.4).rgb:fa.rgb,n2=texture(uHN,vec3(vU,uLy.y)).rgb;n2.b=clamp((1.-fa.a)*2.008,0.,1.);f=pow(f,vec3(2.2))*uSf;vec3 lm=vec3(.3,.59,.11),sk=pow(uSk,vec3(2.2));
     /* the charts are evened out beforehand: outside the face and the ears there is one plain skin a head, and the same skin goes where his own hair was. Fine grain, so that it is skin and not paint */
     vec3 pl=pow(texture(uHA,vec3(.75,.80,uLy.y),3.).rgb,vec3(2.2))*uSf;float n_=vn(vQ.xy*520.+vQ.zz*vec2(381.,-142.))*.6+vn(vQ.yz*860.+vQ.xx*vec2(217.,740.))*.4,l_=vn(vQ.xy*38.+vQ.zz*31.);pl*=1.+((n_-.5)*.10*uHi+(l_-.5)*.07);
     if(uLy.w<-.5){
      // Blend object-space grain across the dome without stretching at the temples.
      vec3 axis=normalize(abs(vQ-vec3(0.,1.675,.008))+vec3(.0001));
      vec3 weight=axis*axis;
      float pore=dot(weight,vec3(vn(vQ.yz*580.),vn(vQ.xz*580.),vn(vQ.xy*580.)));
      float amount=smoothstep(1.635,1.695,vQ.y);
      pl*=mix(1.,(1.+(pore-.5)*.064*uHi)/(1.+(n_-.5)*.10*uHi+(l_-.5)*.07),amount);
      n_=mix(n_,pore,amount);
     }
     f=mix(f,pl,smoothstep(.0,.12,max(n2.b,clamp((1.-texture(uHA,vec3(vU,uLy.y),1.6).a)*2.008,0.,1.))));n2.xy=mix(n2.xy,vec2(.502),max(smoothstep(.0,.15,n2.b),smoothstep(.15,.22,q.x)*smoothstep(.40,.46,q.y)));if(vU.y>.583&&(vU.x>.26||vU.y<.62))f=pl;
     // On shaved heads fade out the donor haircut before its temple
     // and scalp edges. Keep the brows, ear and cheek texture intact.
     if(uLy.w<-.5){
      float crown=1.-smoothstep(.185,.224,q.y);
      float temple=smoothstep(.125,.167,q.x)*(1.-smoothstep(.197,.232,q.x))*(1.-smoothstep(.315,.359,q.y));
      float bare=max(max(crown,temple),smoothstep(1.694,1.734,vQ.y));
      f=mix(f,pl,bare);
      n2.xy=mix(n2.xy,vec2(.502),bare);
     }
     if(uP[25].w>0.){
      float nape=(1.-smoothstep(-.012,.015,vQ.z))*smoothstep(1.537,1.575,vQ.y);
      f=mix(f,pl,nape);
      n2.xy=mix(n2.xy,vec2(.502),nape);
     }
     if(uP[25].w<0.){
      float top=smoothstep(1.709,1.738,vQ.y);
      f=mix(f,pl,top);
      n2.xy=mix(n2.xy,vec2(.502),top);
     }
     if(uBr!=1.){float m=smoothstep(1.,.5,length((q-vec2(.066,.262))/vec2(.055,.022)));f=mix(f,sk*pow(max(f/sk,vec3(.02)),vec3(uBr)),m);}
     if(uHi>.5){
      // Soft orbital shade, warmer cheeks and lip colour in the shared face chart.
      float socket=1.-smoothstep(.0,1.,length((q-vec2(.071,.277))/vec2(.066,.029)));
      float cheek=1.-smoothstep(.0,1.,length((q-vec2(.095,.344))/vec2(.07,.052)));
      float lip=1.-smoothstep(.35,1.,length((q-vec2(0.,.404))/vec2(.056,.023)));
      f*=vec3(1.)+cheek*vec3(.055,-.032,-.022)+lip*vec3(.055,-.105,-.061)-socket*.34;
      float brow=1.-smoothstep(.42,1.,length((q-vec2(.073,.251))/vec2(.058,.019)));
      f*=1.+(n_-.5)*.143-brow*clamp(.38*uBr,0.,.58);
      f=max(vec3(0.),f+.15*(f-pow(texture(uHA,vec3(vU,uLy.y),1.3).rgb,vec3(2.2))*uSf)*(1.-smoothstep(.117,.16,q.x))*smoothstep(.20,.24,q.y)*(1.-smoothstep(.43,.48,q.y)));
      // Preserve the nasolabial and orbital planes even in broad daylight.
      float jaw=length((q-vec2(.132,.411))/vec2(.095,.12));
      float ridge=length((q-vec2(.094,.316))/vec2(.073,.033));
      f*=1.-.12*(1.-smoothstep(.20,1.,jaw))+.055*(1.-smoothstep(.1,1.,ridge));
      n2.xy=(n2.xy-.5)*1.28+.5+(n_-.5)*vec2(.022,-.018);
     }
     n4.xy=mix(n2.xy,n4.xy,hm);
     /* a beard is hair by hair, from photographs: how dense it is, the shade under it, and every strand a little lighter or darker */
     if(uBd.y>0.){vec2 bu=(vU-vec2(.25,.25976))/vec2(.5,.375);float rg=uBd.z>.5?smoothstep(.084,.066,q.x)*smoothstep(.420,.404,q.y):1.;// Do not stretch the top texels of either beard atlas over the scalp.
      rg*=smoothstep(.0,.068,bu.y);
      // Stubble should disappear below the hairline, without a vertical stripe.
      rg*=1.-smoothstep(1.654,1.69,vQ.y);
      if(uLy.w<-.5)rg*=smoothstep(.09,.232,bu.y)*(1.-smoothstep(1.646,1.676,vQ.y));
      bu=clamp(bu,.005,.995);vec2 b2=vec2(bu.x,.5+bu.y*.5);bu.y*=.5;vec4 w1=vec4(texture(uBe,bu,-.7).rgb,texture(uBe,b2,-.7).r),w3=vec4(texture(uBe,bu,3.).rgb,texture(uBe,b2,3.).r);float d=clamp(dot(w1,uBw)*uBd.y*rg,0.,1.),dl=clamp(dot(w3,uBw)*uBd.y*rg,0.,1.);
      f*=mix(vec3(1.),mix(vec3(.74,.70,.68),uBc/max(max(uBc.r,uBc.g),.02)*.62,.12),dl*.75);float st=vn(vec2(vU.x*820.+vn(vU*70.)*9.,vU.y*250.+vn(vU*50.)*5.)),s2=vn(vec2(vU.x*300.,vU.y*110.));d*=mix(1.,.68+.56*st,uHi*step(.001,d));vec3 hb=uBc*(.62+.75*clamp(d-dl+.5,0.,1.))*mix(1.,.50+.72*st+.30*s2,uHi*.85);hg=max(hg,d);f=mix(f,hb,min(.96,d*.96));}
     b=mix(f,b,hm);}}}
  else if(vZ==10){float d=length(vU-vec2(.263,.932)),g=dot(b,vec3(.3,.59,.11));if(d>.0175)b=mix(vec3(g),b,.6)*.92;b*=.34+.66*smoothstep(.02,.34,dot(pow(uSk,vec3(2.2)),vec3(.3,.59,.11)));if(uEy.w>.5)b=mix(b,uEy.rgb*g*3.1*(.52+.48*smoothstep(.02,.34,dot(pow(uSk,vec3(2.2)),vec3(.3,.59,.11)))),(1.-smoothstep(.0165,.0182,d)));
   // Keep the pupil dark when tinting the iris. Shade the upper lid.
   float rim=1.-smoothstep(.0008,.0038,abs(d-.0157));
   float pupil=smoothstep(.005,.007,d);
   float lid=smoothstep(.921,.943,vU.y);
   b*=mix(.18,1.,pupil)*(1.-.49*rim)*(.43+.48*lid);
   if(uHi>.5){
    vec2 iris=(vU-vec2(.263,.932))/max(d,.001);
    float ray=vn(iris*29.)-.5;
    b*=1.+pupil*(1.-smoothstep(.013,.016,d))*(ray*.64+.26*iris.y);
   }
  }
  nm=vec3(n4.xy*2.-1.,1.);nm.z=sqrt(max(.05,1.-dot(nm.xy,nm.xy)));if(uK==2)nm=vec3(0.,0.,1.);}
 float l=dot(b,vec3(.3,.59,.11));b=mix(vec3(l),b,.86);/* fair skin keeps its colour in strong light */if(skin>.5&&vZ!=10)b*=mix(vec3(1.),vec3(.86,.77,.73),smoothstep(.10,.50,l)*(1.-hg));
 {vec3 dx=dFdx(vW),dy=dFdy(vW);vec2 ux=dFdx(vU),uy=dFdy(vU);vec3 r1=cross(dy,N),r2=cross(N,dx),T=r1*ux.x+r2*uy.x,B=r1*ux.y+r2*uy.y;float im=inversesqrt(max(max(dot(T,T),dot(B,B)),1e-20));N=normalize(T*im*nm.x-B*im*nm.y+N*nm.z);}
 // Knit in bind space. Fade both axes before the threads alias.
 vec2 knit=vQ.xy*vec2(740.,1020.)+vQ.zz*vec2(530.,0.);
 vec2 width=fwidth(knit);
 if(cl_>.5 && (vZ==1||vZ==2||vZ==0)){
  float detail=1.-smoothstep(.9,2.9,max(width.x,width.y));
  b*=1.+.052*detail*sin(knit.x)*sin(knit.y);
  if(vZ==1){
   float collar=smoothstep(1.42,1.48,vQ.y)*(1.-smoothstep(.09,.136,abs(vQ.x)));
   float rib=sin(1170.*vQ.x+810.*abs(vQ.z));
   b*=1.+collar*trimMask*detail*.055*rib;
  }
  if(vZ==2){
   float cuff=dot(vec2(abs(vQ.x),1.37-vQ.y),vec2(.79,.613));
   float roll=1.-smoothstep(.002,.021,abs(cuff-.316));
   float band=1.-smoothstep(.007,.009,abs(cuff-.336));
   b*=1.-.145*band+detail*(roll*.12*sin(cuff*290.)-.25*(1.-smoothstep(.001,.004,abs(cuff-.325))));
  }
  vec2 pit=(vec2(abs(vQ.x),vQ.y)-vec2(.182,1.34))/vec2(.068,.105);
  vec2 neck=(vQ.xy-vec2(0.,1.49))/vec2(.116,.083);
  b*=1.-.19*(1.-smoothstep(.08,1.,dot(pit,pit)))-.15*(1.-smoothstep(.05,1.,dot(neck,neck)));
 }
 float nl=dot(N,uSun),nv=clamp(dot(N,V),0.,1.),s=stand(vW);vec3 amb=mix(uGnd,uSky,N.y*.5+.5)*.86,sunC=uSunC*1.30,k=skin>.5?mix(vec3(.42,.32,.28),vec3(.68,.62,.59),uNt):vec3(mix(.22,.70,uNt)),w=clamp((vec3(nl)+k)/(1.+k),0.,1.);w=mix(w*w,w,.55);
 float lo=smoothstep(.0,.9,vQ.y);vec3 col=b*(amb*mix(.72,1.,lo)*mix(.62,1.,N.y*.5+.5)+sunC*w*s*(skin>.5?.80:.88)*mix(1.,.86,uNt));vec3 H=normalize(uSun+V);float nh=max(dot(N,H),0.);col+=sunC*s*max(nl,0.)*(skin>.5?mix(.018*pow(nh,32.),.006*pow(nh,12.),hg)*(1.+uWet*2.4):vZ==5?(.035*pow(nh,14.)+(.115+.06*uWet)*pow(nh,54.)):.003*pow(nh,6.)*(1.+uWet*2.));if(vZ==10){
  // Small corneal highlight and a wider sky reflection.
  col+=sunC*s*pow(nh,290.)*.48+b*(uSky*.12+.02);
  col+=uSky*pow(max(0.,dot(N,normalize(V+vec3(-.25,.36,.15)))),95.)*.17;
 }
 if(vZ==7&&uHi>.5){
  float edge=pow(1.-nv,3.);
  col+=(1.-hg)*edge*(uSky*.033+vec3(.035,.011,.006))*smoothstep(-.4,.42,N.y+.27);
 }
 if(uK!=0&&uHi>.5&&hg>.01){
  float band=1.-abs(dot(N,H)-.83);
  col+=hg*(.9+fibres)*(.009+uHr*.115)*(sunC*s*max(nl,0.)+uSky*.45)*pow(max(0.,band),9.);
 }col+=uSky*pow(1.-nv,3.)*(.010+b*.22);
 // Directional fabric sheen. The underside gets a faint pitch bounce.
 if(cl_>.5){
  float grazing=1.-nv;
  float edge=grazing*grazing*smoothstep(-.12,.62,N.y+.32);
  float occlusion=smoothstep(.03,.38,vQ.y);
  col*=mix(.78,1.,occlusion);
  col+=edge*(uSky*.022+sunC*(.010+.009*uWet)*s)*(.35+.65*occlusion);
  col+=vec3(.038,.091,.058)*b*max(-N.y,0.)*(1.-uNt*.55);
 }
 if(uNt>.5){vec3 e=normalize(vec3(-V.x,.62,-V.z));float q=pow(1.-nv,2.2)*smoothstep(.05,.75,dot(N,e));col+=q*(b*.91+.048)*vec3(1.10,1.22,1.38);}
 col=mix(col,uFogC,1.-exp(-max(0.,length(uEye-vW)-uFog0)*uFogD));col=aces(col*uExp);{vec2 q=gl_FragCoord.xy/uRes-.5;col*=1.-.10*dot(q,q);float g=dot(col,vec3(.3,.59,.11));col=max(mix(vec3(g),col,.96),0.);}
 o=vec4(pow(col,vec3(1./2.2))*.965+.022,al);}`;
/* the heads there are: skin and hair as photographed, cut, beard, loose hair. x, y and z are older men, for the referee */
/* the last figure: loose hair on top of the head. Five of them look better without: theirs showed as strips */const RBH={a:[[0.808,0.57,0.446],[0.22,0.149,0.094],'short',0,0],b:[[0.634,0.43,0.289],[0.067,0.051,0.035],'locs',0.3,1],c:[[0.829,0.621,0.506],[0.667,0.51,0.373],'short',0,0],d:[[0.39,0.259,0.183],[0.09,0.075,0.059],'buzz',0,0],e:[[0.78,0.559,0.443],[0.255,0.184,0.145],'short',0.2,0],f:[[0.795,0.562,0.374],[0.067,0.039,0.012],'mid',0,0],g:[[0.725,0.544,0.437],[0.153,0.098,0.063],'mid',0,1],h:[[0.757,0.583,0.469],[0.125,0.094,0.071],'mid',0,0],i:[[0.424,0.302,0.216],[0.133,0.102,0.082],'curl',1,1],j:[[0.761,0.557,0.433],[0.29,0.2,0.137],'long',0,0],k:[[0.716,0.501,0.356],[0.133,0.086,0.055],'fade',0.2,1],l:[[0.749,0.541,0.41],[0.165,0.106,0.071],'fade',0,1],m:[[0.841,0.59,0.473],[0.333,0.2,0.133],'buzz',0,0],n:[[0.718,0.519,0.431],[0.224,0.149,0.114],'short',0.3,0],o:[[0.716,0.519,0.39],[0.149,0.11,0.078],'mid',0.4,1],p:[[0.784,0.575,0.444],[0.298,0.212,0.145],'short',0.7,0],q:[[0.748,0.544,0.435],[0.176,0.125,0.098],'mid',0,0],r:[[0.793,0.604,0.471],[0.075,0.067,0.055],'short',0,0],s:[[0.79,0.573,0.463],[0.09,0.071,0.059],'short',0,0],t:[[0.652,0.437,0.339],[0.393,0.265,0.206],'bald',0,0],u:[[0.604,0.424,0.297],[0.165,0.114,0.082],'buzz',0.4,0],v:[[0.693,0.471,0.348],[0.129,0.106,0.082],'short',0.2,0],x:[[0.766,0.528,0.412],[0.286,0.169,0.11],'old',0,0],y:[[0.722,0.515,0.414],[0.129,0.094,0.071],'old',1,1],z:[[0.793,0.539,0.409],[0.784,0.576,0.455],'old',0,0]};
const RBU={h:.13,q:.05,g:.03};/* the faces that would fit too many */
const RBST={x:'bald',b:'buzz',f:'fade',a:'short',E:'short',e:'short',s:'short',q:'short',p:'fade',k:'mid',i:'mid',m:'mid',v:'mid',w:'mid',g:'long',c:'curl',C:'curl',l:'long',L:'curl',T:'mid',u:'mid',z:'fade',A:'buzz',o:'curl',h:'buzz',t:'locs',r:'buzz',d:'locs'};
const rbRnd=(id,k)=>{let h=Math.imul((id|0)+17,374761393)^Math.imul(k+3,668265263);h=Math.imul(h^h>>>16,0x85ebca6b);h=Math.imul(h^h>>>13,0xc2b2ae35);return((h^h>>>16)>>>0)/4294967296};
/* the same man always looks the same: hair from one head, the picture of the face from another and its shape from a third, all from his number and his card */
const rbSd=(k,s)=>{const S=RBH[k][0];return Math.hypot(S[0]-s[0],S[1]-s[1],S[2]-s[2])},rbBest=(L,f)=>{let b=L[0],d=1e9;for(const k of L){const e=f(k);if(e<d){d=e;b=k}}return b},RBK=Object.keys(RBH).filter(k=>!'xyz'.includes(k)),RBFK=RBK.filter(k=>k!=='b');/* the chart of b is full of locks */
const rbFar=(k,s)=>Math.max(0,rbSd(k,s)-.26)*5,rbCut=(t,st)=>t===st?0:t==='bald'||st==='bald'?.6:t==='locs'||st==='locs'?.45:'buzzfadeshort'.includes(t)&&'buzzfadeshort'.includes(st)||'midlongcurl'.includes(t)&&'midlongcurl'.includes(st)?.10:.24;
/* the cuts there are, and the nearest of the old ones for the picture on the card. A look from before finds its new cut through its letter */
const RBCUT=[['t', 'x', 'Shaved'], ['d', 'b', 'Buzz cut'], ['u', 'z', 'Buzz fade'], ['a', 'a', 'Classic short'], ['c', 'E', 'Brushed forward'], ['k', 'f', 'Skin fade'], ['v', 'e', 'Textured'], ['s', 'q', 'Short and thick'], ['n', 'i', 'Tousled'], ['r', 'h', 'Spiky top'], ['e', 'w', 'Loose waves'], ['g', 'm', 'Long fringe'], ['q', 'v', 'Side swept'], ['f', 'T', 'Layered'], ['h', 'g', 'Swept back'], ['j', 'C', 'Curls']];
const RBHK=RBCUT.map(q=>q[0]);/* hair that holds from every side; the others lend their faces */
const RBOLD={o:'j',p:'k',k:'q',s:'a',A:'d',c:'j',l:'h',L:'j',t:'b',r:'d',u:'f',d:'j'},rbCutOf=k=>RBHK.includes(k.rh)?k.rh:(RBCUT.find(x=>x[1]===k.st)||[])[0]||RBOLD[k.st]||'a';
/* gain, only the upper lip, and how much of each picture: stubble, short, goatee, full */const RBBD={0:0,1:[.80,0,1,0,0,0],6:[.62,0,.35,.8,0,0],2:[1.25,0,0,0,1,0],5:[1.30,1,0,.8,.4,0],3:[1.0,0,0,1,0,0],4:[1.05,0,0,.15,0,1]},rbClean=s=>rbBest('acdghjklmqrstv'.split(''),k=>rbSd(k,s));
function rbMan(p,F){if(p.ref){const h='xyz'[hsh((M.B&&M.B.name||'').length+'r')%3];return{h,f:h,g:h,b:0}}const s=g3Hex(F.sk),c=custOf(p.id);
 if(c)return{h:rbCutOf(c),f:rbClean(s),g:c.rg||'e',b:RBBD[c.bd]||0,k:(c.bk??50)/50,e:c.ey,br:.5+(c.br??50)/100};
 const h=g3Hex(F.hr),st=RBST[F.st]||'short',q=F.id>=0?hdCfg(F.id):null,bd=q?Math.max(...q.bd):0,f=rbBest(RBFK,k=>rbSd(k,s)*1.2+rbFar(k,s)+Math.abs((RBH[k][3]>.5)-(bd>.5))*.16+rbRnd(p.id,k.charCodeAt(0)+40)*.42);
 return{h:rbBest(RBHK,k=>{const[,H,t]=RBH[k];return rbSd(k,s)*.45+rbFar(k,s)+(t==='bald'||st==='bald'?0:Math.hypot(H[0]-h[0],H[1]-h[1],H[2]-h[2])*.22)+rbCut(t,st)+rbRnd(p.id,k.charCodeAt(0))*.62+(RBU[k]||0)}),f,g:RBK[Math.floor(rbRnd(p.id,201)*RBK.length)],b:bd>.5&&RBH[f][3]<.5?RBBD[[1,6,3,3,2,4][Math.floor(rbRnd(p.id,202)*6)]]:0}}
/* his own features on that head, from his number, or from the sliders for a man you made yourself. All between -1 and 1 */
const RBF=['nw','nl','jw','ch','cp','ck','fw','fl','mw','lp','br'];
function rbShape(p){const cu=!p.ref&&custOf(p.id),k=cu&&cu.s;if(k){const v=(n,f=1.45)=>(k[n]||0)*f;return{nw:v('nw'),nl:v('nl'),jw:clamp(v('jaw')+v('square')*.5,-1.6,1.6),ch:v('ch',2.2),cp:v('cp'),ck:v('cb'),fw:0,cw:v('cw'),fl:0,mw:v('mw'),lp:0,ul:v('ul'),ll:v('ll'),mu:v('mu'),br:v('bl'),ba:v('ba'),es:v('es',1),eh:v('eh',1),ew:v('ew',1),eo:v('eo',1),hump:v('hump'),nup:v('nup'),npw:v('npw'),nfl:v('nfl'),cl:v('cl',1),cv:v('cv'),fat:v('fat'),bv:cu.bd===4?.0055*(cu.bk??50)/70:cu.bd===3?.0022:0}}
 const o={};RBF.forEach((n,i)=>o[n]=(rbRnd(p.ref?7:p.id,i*7+1)+rbRnd(p.ref?7:p.id,i*7+2)-1)*1.1);return o}
/* first the face of his own model is laid on the head that has his hair, point by point over the chart they share. Then his own features */
function rbForm(h,s,fc,hk,gk){const V=new Int16Array(h.v.slice(0).buffer),UV=new Uint16Array(V.buffer),NB=new Int8Array(V.buffer),q=32767/2,n=h.n,move=fc&&gk!==hk,L=fc?fc.lm[gk]:h.lm,G=(x,y,z,c,r,dy=0)=>{const a=x-c[0],b=y-c[1]-dy,d=z-c[2];return Math.exp(-(a*a+b*b+d*d)/(r*r))},no=L.nose,mo=[0,(L.lip[1]+L.low[1])/2,L.lip[2]],ch=L.chin,U=L.eL[1];
 const lift=({a:.012,c:.008,k:.004,v:.013,s:.009,n:.012,r:.009,e:.009,g:.006,q:.009,f:.003,h:.008,j:.008})[hk]||0;
 const S=s,Z0=v=>S[v]||0,N=fc?fc.n:0,W=fc&&fc.w,A=[0,0,0,0,0,0],B=[0,0,0,0,0,0],at=(k,u,v,o)=>{const a=clamp((u-W[0])/(W[1]-W[0]),0,1)*(N-1),b=clamp((v-W[2])/(W[3]-W[2]),0,1)*(N-1),i=Math.min(N-2,a|0),j=Math.min(N-2,b|0),f=a-i,g=b-j,P=fc.P[k],M=fc.N[k];for(let c=0;c<3;c++){const e=(j*N+i)*3+c,d=e+N*3,w0=(1-f)*(1-g),w1=f*(1-g),w2=(1-f)*g,w3=f*g;o[c]=(P[e]*w0+P[e+3]*w1+P[d]*w2+P[d+3]*w3)/q;o[c+3]=M[e]*w0+M[e+3]*w1+M[d]*w2+M[d+3]*w3}},sm=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)};
 const df=(u,v)=>{at(gk,u,v,A);at(hk,u,v,B);return[A[0]-B[0],A[1]-B[1],A[2]-B[2]]},dE=move?[df(.57,.28),df(.43,.28)]:0,dM=move?df(.5,.40):0,cards=new Uint8Array(n);if(h.lod[3]){const[o0,c0]=h.lod[3];for(let i=0;i<c0;i++)cards[h.i[o0/2+i]]=1}
 const npc=[0,no[1]-.004,no[2]-.004],brg=[0,(no[1]+L.bM[1])/2,(no[2]+L.bM[2])/2],eyes=[L.eL,L.eR],wL=[no[0]+.016,no[1]-.006,no[2]-.014],wR=[-wL[0],wL[1],wL[2]];
 for(let i=0;i<n;i++){const o=i*14,zn=V[o+3];let x=V[o]/q,y=V[o+1]/q,z=V[o+2]/q;// Tuck neck lining under the front rib but keep its shared top edge fixed.
  if(zn===6&&y<1.4866&&z>.042)V[o+2]=q*(z-.004*sm(.042,.068,z)*(1-sm(1.482,1.4866,y))*(1-sm(.026,.06,Math.abs(x))));
  const up=clamp((y-1.52)/.05,0,1);if(!up)continue;
  if((hk==='h'||hk==='g')&&zn===7){
   // Round the projecting front lip and tuck the raised strip into the hair above the ear.
   const ax=Math.abs(x),front=sm(.074,.10,z)*(1-sm(.031,.062,ax));
   if(hk==='h')z-=.007*front*sm(1.756,1.774,y)*(1-sm(1.775,1.795,y));
   const rim=sm(.075,.085,ax)*(1-sm(.014,.036,Math.abs(z-.007)))*sm(1.675,1.686,y)*(1-sm(1.688,1.701,y));
   x-=Math.sign(x)*.004*rim;
  }
  if(zn===7&&z<-.015&&y<1.726&&hk==='j'){
   const t=sm(.015,.057,-z)*(1-sm(1.60,1.718,y));
   z+=t*.027*sm(.052,.09,-z);
   x*=1-t*.10;
  }
  // The tousled mesh has a ledge at the base of the skull. Reshape the
  // whole arc, including the side vertices, without moving the ears.
  if(hk==='n'&&zn===7&&y>1.55&&y<1.685&&z<.012){
   const w=sm(1.55,1.581,y)*(1-sm(1.624,1.681,y))*(1-sm(-.009,.012,z))
    *(1-sm(.074,.083,Math.abs(x)));
   const t=sm(1.574,1.676,y),rx=.061+.022*t,rz=.059+.042*t;
   const a=Math.atan2(x/rx,-z/rz),sx=Math.sin(a),cz=Math.cos(a);
   x+=w*(rx*sx-x);z+=w*(-rz*cz-z);
   const nx=sx*rz/rx,ny=-.34*sm(1.565,1.645,y)+.12*(1-t);
   const scale=127/Math.hypot(nx,ny,cz),o=i*28+8;
   NB[o]=Math.round(NB[o]*(1-w)+nx*scale*w);
   NB[o+1]=Math.round(NB[o+1]*(1-w)+ny*scale*w);
   NB[o+2]=Math.round(NB[o+2]*(1-w)-cz*scale*w);
  }
  if(hk==='q'&&zn===7){
   z+=.015*sm(.045,.100,-z)*(1-sm(1.68,1.77,y));
   // Reduce the projecting fringe and redistribute the high side of the part.
   const fringe=sm(.065,.112,z)*sm(1.703,1.739,y)*(1-sm(1.76,1.803,y));
   z-=.012*fringe;
   y+=.004*fringe;
   x*=1-.055*sm(1.64,1.72,y);
   y-=.009*sm(1.77,1.815,y)*sm(-.055,.052,x);
  }
  if(hk==='k'&&y>1.76)y-=.010*sm(1.76,1.825,y)*(1-sm(.01,.053,Math.abs(x)));
  // Shape the crown in bind space, moving loose cards with the underlying cap.
  if(y>1.718&&(zn===7||zn===12||cards[i])&&lift){
   const top=sm(1.718,1.795,y),front=sm(-.055,.084,z),wave=Math.sin(152*x+46*z)*Math.cos(94*z-21*x);
   y+=lift*top*(.43+.75*front+.12*wave);
   z+=lift*top*front*(hk==='c'?.95:.38);
   if(hk==='c')y-=.0035*top*front;
   if(hk==='r')y+=.003*top*wave;
  }
  if(move&&!cards[i]){const u=UV[o+6]/65535,v=UV[o+7]/65535;if(zn===10){const d=dE[x>0?0:1];x+=d[0];y+=d[1];z+=d[2]}else if(zn===11){x+=dM[0];y+=dM[1];z+=dM[2]-.0035;x*=.93}else if(zn===7){const a=Math.abs(u-.5),w=v>.6?0:(1-sm(.135,.235,a))*sm(.165,.245,v)*(1-sm(.50,.585,v));if(w>.003){at(gk,u,v,A);at(hk,u,v,B);for(let c=0;c<3;c++){const e=(A[c]-B[c])*w;c?c>1?z+=e:y+=e:x+=e}let a0=NB[i*28+8],a1=NB[i*28+9],a2=NB[i*28+10];const lb=1/(Math.hypot(B[3],B[4],B[5])||1),la=1/(Math.hypot(A[3],A[4],A[5])||1);a0+=(A[3]*la-B[3]*lb)*127*w;a1+=(A[4]*la-B[4]*lb)*127*w;a2+=(A[5]*la-B[5]*lb)*127*w;const l=127/(Math.hypot(a0,a1,a2)||1);NB[i*28+8]=a0*l;NB[i*28+9]=a1*l;NB[i*28+10]=a2*l}}}
  if(s.bv&&zn===7&&!cards[i]){/* a full beard has some body */const a=Math.abs(UV[o+6]/65535-.5),v=UV[o+7]/65535,w=s.bv*sm(.40,.45,v)*(1-sm(.52,.565,v))*(1-sm(.15,.19,a));if(w>.00004&&v<.6){x+=NB[i*28+8]/127*w;y+=NB[i*28+9]/127*w;z+=NB[i*28+10]/127*w}}
  const X=x,Y=y,Z=z;
  if(zn===7||zn===6||zn===11){const g1=G(X,Y,Z,no,.020,-.006);x+=s.nw*.26*X*g1;const g2=G(X,Y,Z,no,.017);z+=s.nl*.0065*g2;y-=s.nl*.0022*g2;
   const jl=G(X,Y,Z,L.jL,.042,-.018),jr=G(X,Y,Z,L.jR,.042,-.018);x+=s.jw*.0072*(jl-jr);const c1=G(X,Y,Z,ch,.036);y-=s.ch*.0075*c1;z+=s.cp*.0065*G(X,Y,Z,ch,.030);x+=(s.jw*.10+Z0('cw')*.17)*X*c1;
   /* the lids stay where the eyes are */const ey=1-Math.min(1,1.7*(G(X,Y,Z,L.eL,.027)+G(X,Y,Z,L.eR,.027))),kl=ey*G(X,Y,Z,L.kL,.026,.004),kr=ey*G(X,Y,Z,L.kR,.026,.004);x+=s.ck*.0042*(kl-kr);z+=s.ck*.0036*(kl+kr);
   x+=s.mw*.13*X*G(X,Y,Z,mo,.028);z+=s.lp*.0036*G(X,Y,Z,mo,.013);const bl=G(X,Y,Z,L.bL,.024),br=G(X,Y,Z,L.bR,.024),bm=G(X,Y,Z,L.bM,.024)+bl+br;z+=s.br*.0026*bm*ey;y-=s.br*.0022*bm*ey;
   if(Y<U-.02)y-=s.fl*.075*clamp(U-.02-Y,0,.10)*clamp((Z-.02)/.05,0,1);
   if('hump'in S){z+=S.hump*.0042*G(X,Y,Z,brg,.014);const gt=G(X,Y,Z,npc,.013);y+=S.nup*.0036*gt;x+=S.npw*.30*X*G(X,Y,Z,npc,.011);x+=S.nfl*.0024*(G(X,Y,Z,wL,.010)-G(X,Y,Z,wR,.010));
    z+=S.ul*.0028*G(X,Y,Z,L.lip,.011)+S.ll*.0030*G(X,Y,Z,L.low,.011);y+=S.ul*.0012*G(X,Y,Z,L.lip,.010)-S.ll*.0014*G(X,Y,Z,L.low,.010);y+=S.mu*.0038*(G(X,Y,Z,L.cL,.012)+G(X,Y,Z,L.cR,.012));
    y+=S.ba*.0034*(G(X,Y,Z,L.bL,.018)+G(X,Y,Z,L.bR,.018))*ey-S.ba*.0026*G(X,Y,Z,L.bM,.018)*ey;z-=S.cl*.0040*G(X,Y,Z,[0,ch[1]+.012,ch[2]],.0065);const lo=[(L.kL[0]+L.cL[0])/2+.010,L.cL[1]+.004,L.kL[2]-.014],l2=G(X,Y,Z,lo,.026),r2=G(X,Y,Z,[-lo[0],lo[1],lo[2]],.026);x+=(S.cv*.0055+S.fat*.0065)*(l2-r2);z+=(S.cv*.0030+S.fat*.0030)*(l2+r2);x+=S.fat*.055*X*clamp((1.60-Y)/.05,0,1)*clamp((Y-1.50)/.03,0,1);y-=S.fat*.004*G(X,Y,Z,[0,ch[1]-.018,ch[2]-.03],.03)}}
  if('es'in S&&(zn===7||zn===10))for(let j=0;j<2;j++){const c=eyes[j],w=zn===10?(X>0?!j:j)?1:0:G(X,Y,Z,c,.024);if(w<.01)continue;const w1=Math.min(1,w*1.55),k=S.es*.085*w1;x+=(X-c[0])*k;y+=(Y-c[1])*k;z+=(Z-c[2])*k*.6;y+=S.eh*.0032*w1;x+=S.ew*.0030*w1*(j?-1:1);y+=S.eo*.16*(X-c[0])*(j?-1:1)*w1}
  x*=1+.042*s.fw*up;V[o]=x*q;V[o+1]=y*q;V[o+2]=z*q}return V}
/* ---- files: one body for all, and the heads that this match needs */
/* RBQ changes with the files (a test counts it), so a phone may keep them for long */const RBQ='?v=6d8f7df7',RBC=new Map(),rbIm=u=>new Promise((ok,no)=>{const i=new Image();i.decoding='async';i.onload=()=>ok(i);i.onerror=no;i.src='/models/men/'+u+'.webp'+RBQ}),rbRaw=async k=>{const r=await fetch('/models/men/'+k+'.bin'+RBQ);if(!r.ok)throw Error('file');const b=await r.arrayBuffer();return b},rbBin=async k=>{const b=await rbRaw(k),n=new Uint32Array(b,0,1)[0],h=JSON.parse(new TextDecoder().decode(new Uint8Array(b,4,n)));let o=4+n;h.v=new Uint8Array(b,o,h.n*28);o+=h.n*28;if(h.lm){h.m=new Uint8Array(b,o,h.n*24);o+=h.n*24}h.i=new Uint16Array(b,o,h.idx.reduce((a,c)=>a+c,0));let q=0;h.lod=h.idx.map(c=>{const r=[q*2,c];q+=c;return r});return h};
// The two material islands share positions and weights at the armhole.
// Match their normals once so the width slider cannot pull the seam apart.
function rbShoulders(h){
 const v=new Int16Array(h.v.buffer,h.v.byteOffset,h.n*14),n=new Int8Array(h.v.buffer,h.v.byteOffset,h.n*28);
 const seams=new Map();
 for(let i=0;i<h.n;i++){
  const j=i*14,z=v[j+3];
  if(z!==1&&z!==2)continue;
  const k=v[j]+','+v[j+1]+','+v[j+2];
  let g=seams.get(k);
  if(!g){g={zones:0,indices:[]};seams.set(k,g)}
  g.zones|=z;g.indices.push(i*28+8);
 }
 for(const {zones,indices} of seams.values()){
  if(zones!==3)continue;
  let x=0,y=0,z=0;
  for(const a of indices){x+=n[a];y+=n[a+1];z+=n[a+2]}
  const len=Math.hypot(x,y,z);if(len<1)continue;
  for(const a of indices){
   n[a]=Math.round(127*x/len);n[a+1]=Math.round(127*y/len);n[a+2]=Math.round(127*z/len);
  }
 }
}
const rbKeep=(k,f)=>{if(!RBC.has(k))RBC.set(k,f().catch(e=>{RBC.delete(k);throw e}));return RBC.get(k)},rbBody=()=>rbKeep('body',async()=>{const h=await rbBin('body');rbShoulders(h);h.im=await Promise.all(['body','bodyn','map','beard'].map(rbIm));return h}),rbHead=k=>rbKeep(k,async()=>{const[h,[c,n],o]=await Promise.all([rbBin(k),rbSkin(k),RBH[k][4]?rbIm(k+'o'):null]);h.im=[c,n,o];return h}),rbSkin=k=>rbKeep('s'+k,()=>Promise.all([rbIm(k+'c'),rbIm(k+'n')])),
 rbFaces=()=>rbKeep('faces',async()=>{const b=await rbRaw('faces'),n=new Uint32Array(b,0,1)[0],h=JSON.parse(new TextDecoder().decode(new Uint8Array(b,4,n))),c=h.n*h.n*3;h.P={};h.N={};[...h.k].forEach((k,i)=>{const o=4+n+i*h.s;h.P[k]=new Int16Array(b.slice(o,o+c*2));h.N[k]=new Int8Array(b,o+c*2,c)});return h}),
 rbMoves=()=>rbKeep('moves',async()=>{const b=await rbRaw('moves'),n=new Uint32Array(b,0,1)[0],h=JSON.parse(new TextDecoder().decode(new Uint8Array(b,4,n)));h.d=new Int16Array(b,4+n);h.w=h.b*4+4;return h});
/* on a quiet moment in the menus: what every match needs, and the heads of your own eleven, so that the next match can begin at once. Only fetched, nothing is opened */
async function rbWarm(){rbWarm.on=1;const K=new Set();try{for(const id of (S.squad&&S.squad.xi||[]))if(P[id]){const p={id,side:0,slot:1},m=rbMan(p,g3LookOf(p));K.add(m.h);K.add(m.f)}}catch(e){}
 for(const f of['body.bin','faces.bin','moves.bin','body.webp','bodyn.webp','map.webp','beard.webp',...[...K].flatMap(k=>[k+'.bin',k+'c.webp',k+'n.webp'])]){if(M)return;try{await(await fetch('/models/men/'+f+RBQ)).arrayBuffer()}catch(e){return}}}
const rbKey=p=>p.ref?'ref':p.side+'-'+p.id+(p.rv?'#'+p.rv:'');
function rbAttr(gl,vb,h,mo){const S0=mo?52:28;gl.bindBuffer(gl.ARRAY_BUFFER,vb);[[0,4,gl.SHORT,1,0],[1,4,gl.BYTE,1,8],[2,2,gl.UNSIGNED_SHORT,1,12],[3,2,gl.UNSIGNED_SHORT,1,16],[5,4,gl.UNSIGNED_BYTE,1,24]].forEach(([l,c,t,n,o])=>{gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,c,t,!!n,S0,o)});gl.enableVertexAttribArray(4);gl.vertexAttribIPointer(4,4,gl.UNSIGNED_BYTE,S0,20);if(mo)for(let i=0;i<6;i++){gl.enableVertexAttribArray(6+i);gl.vertexAttribPointer(6+i,4,gl.BYTE,true,S0,28+i*4)}}
const RBLAY=26;
/* everything is made once, a man a frame, and only when all are there does the picture change over. A substitute joins when he is ready */
// A small, deterministic layer of tapered locks, rooted on the player's actual
// deformed scalp. Only build it once a high-resolution head is in close-up.
function rbLocks(gl,s){
 const h=s.h,key=s.hd,raw=s.scalp;s.scalp=null;
 if(!raw)return null;
 const pos=new Int16Array(raw.buffer),uv=new Uint16Array(raw.buffer),normal=new Int8Array(raw.buffer);
 const mask=g3Cv(256,256).getContext('2d',{willReadFrequently:true});
 if(!mask)return null;
 mask.drawImage(h.im[0],0,0,256,256);
 let pixels;
 try{pixels=mask.getImageData(0,0,256,256).data}catch{return null}
 const rand=mulberry(417+key.charCodeAt(0));
 const max=1800,out=new Uint8Array(max*3*28),v=new Int16Array(out.buffer),sn=new Int8Array(out.buffer);
 let count=0;
 const fade=key==='k',part='qgen'.includes(key)?1:key==='h'?0:-.42;
 const q=32767/2;
 for(let i=0;i<h.idx[0]&&count<max;i+=3){
  const a=h.i[i]*14,b=h.i[i+1]*14,c=h.i[i+2]*14;
  if(pos[a+3]!==7||pos[b+3]!==7||pos[c+3]!==7||Math.max(pos[a+1],pos[b+1],pos[c+1])<q*1.684)continue;
  const dx=pos[b]-pos[a],dy=pos[b+1]-pos[a+1],dz=pos[b+2]-pos[a+2],ex=pos[c]-pos[a],ey=pos[c+1]-pos[a+1],ez=pos[c+2]-pos[a+2];
  const n=Math.floor(rand()+Math.hypot(dy*ez-dz*ey,dz*ex-dx*ez,dx*ey-dy*ex)*10000/(q*q));
  for(let j=0;j<n&&count<max;j++){
   const r=Math.sqrt(rand()),u=1-r,w=r*rand(),t=r-w;
   const mix=(A,B,C)=>u*A+t*B+w*C;
   const y=mix(pos[a+1],pos[b+1],pos[c+1])/q;
   if(y<(fade?1.747:1.710))continue;
   const ix=mix(uv[a+6],uv[b+6],uv[c+6])>>8,iy=mix(uv[a+7],uv[b+7],uv[c+7])>>8;
   if(iy>120||pixels[(iy*256+ix)*4+3]>158)continue;
   const norm=l=>mix(normal[a*2+l],normal[b*2+l],normal[c*2+l])/127;
   const x=mix(pos[a],pos[b],pos[c])/q,z=mix(pos[a+2],pos[b+2],pos[c+2])/q;
   const nx=norm(8),ny=norm(9),nz=norm(10),top=clamp((y-1.69)*12,0,1);
   const length=(.003+rand()*.007)*(.26+.74*top),rise=(.0009+rand()*.0032)*(.34+.66*top);
   const bend=Math.sin(x*92+z*48),tx=part+(.4+rand()*.35)*bend,ty=-.8*(1-top),tz=key==='c'?.95:-.94;
   const proj=tx*nx+ty*ny+tz*nz;
   const side=(.00024+rand()*.00069),shade=rand(),src=2*(u>t&&u>w?a:t>w?b:c);
   for(let k=0;k<3;k++){
    const o=(count*3+k)*14,f=k===2?1:0,d=(k===0?-1:k===1?1:0)*side;
    const hgt=f?rise:-.0013,run=f?length:0;
    v[o]=q*(x+nx*hgt+run*(tx-proj*nx)+d*(ny+nz));
    v[o+1]=q*(y+ny*hgt+run*(ty-proj*ny)-d*nx);
    v[o+2]=q*(z+nz*hgt+run*(tz-proj*nz)+d*part);
    v[o+3]=13;
    sn[2*o+8]=nx*126;sn[2*o+9]=ny*126;sn[2*o+10]=nz*126;
    v[o+8]=shade*32767;v[o+9]=f*32767;
    out.set(raw.subarray(src+20,src+28),o*2+20);
   }
   count++;
  }
 }
 if(!count)return null;
 const vao=gl.createVertexArray(),vb=gl.createBuffer();gl.bindVertexArray(vao);
 gl.bindBuffer(gl.ARRAY_BUFFER,vb);gl.bufferData(gl.ARRAY_BUFFER,out.subarray(0,count*84),gl.STATIC_DRAW);
 rbAttr(gl,vb,h,false);return{vao,vb,count:count*3};
}
function rbPrep(g,rigs){const K=g.sk;if(!K||g.rbErr)return null;const gl=g.gl,q=g.rb||(g.rb={sl:new Map(),want:new Set(),todo:[],ok:0,ly:new Map(),ib:{},hi:new Map(),ot:{},/* after a lost picture: without the largest faces */hw:g3Lost()||XB?2:0}),/* a file that did not come is asked for again, a little later each time */net=f=>()=>{q.bad=(q.bad||0)+1;setTimeout(f,Math.min(8000,500*q.bad))},fail=e=>{g.rbErr=String(e&&e.message||e);console.error(g.rbErr.slice(0,900))};
 if(!q.go){q.go=1;setTimeout(()=>rbMoves().then(h=>{q.mv=h}).catch(()=>{q.mvE=1}),M.hq?0:2500);rbBody().then(h=>{if(gl.isContextLost()||q.b)return;try{q.p=g3Prog(gl,[],RBFS,RBVS);q.b=h;const v=q.bv=gl.createVertexArray(),vb=gl.createBuffer();gl.bindVertexArray(v);gl.bindBuffer(gl.ARRAY_BUFFER,vb);gl.bufferData(gl.ARRAY_BUFFER,h.v,gl.STATIC_DRAW);rbAttr(gl,vb,h);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,h.i,gl.STATIC_DRAW);gl.bindVertexArray(null);
   gl.activeTexture(gl.TEXTURE0);q.t=h.im.map(im=>g3Tex(gl,im,{aniso:4}));const arr=(z)=>{const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D_ARRAY,t);gl.texStorage3D(gl.TEXTURE_2D_ARRAY,Math.log2(z)+1|0,gl.RGBA8,z,z,RBLAY);gl.texParameteri(gl.TEXTURE_2D_ARRAY,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D_ARRAY,gl.TEXTURE_MAG_FILTER,gl.LINEAR);for(const w of[gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D_ARRAY,w,gl.CLAMP_TO_EDGE);return t};q.ha=arr(512);q.hn=arr(256);q.C=rbConst(K,h)}catch(e){fail(e)}},net(()=>{q.go=0}))}
 for(const r of rigs){const k=rbKey(r.p);if(q.want.has(k))continue;q.want.add(k);const p=r.p,F=g3LookOf(p),m=rbMan(p,F),s=rbShape(p),T=[m.f].filter(x=>x&&x!==m.h);Promise.all([rbHead(m.h),m.g===m.h&&!p.rv?null:rbFaces(),...T.map(rbSkin)]).then(([h,fc,...t])=>{if(p.rv&&rbKey(p)!==k){q.want.delete(k);return}q.todo.push({k,hd:m.h,h,F,s,p,m,fc,T:T.map((x,i)=>[x,t[i]])})},net(()=>q.want.delete(k))).catch(fail)}
 if(q.C&&q.todo.length){const j=q.todo.shift(),h=j.h;try{const put=(k,im)=>{let ly=q.ly.get(k);if(ly==null){ly=q.ly.size;if(ly>=RBLAY)throw Error('layers');q.ly.set(k,ly);gl.activeTexture(gl.TEXTURE0);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);[[q.ha,512,im[0]],[q.hn,256,im[1]]].forEach(([t,z,im])=>{gl.bindTexture(gl.TEXTURE_2D_ARRAY,t);gl.texSubImage3D(gl.TEXTURE_2D_ARRAY,0,0,0,ly,z,z,1,gl.RGBA,gl.UNSIGNED_BYTE,im)});q.mip=1}return ly},l0=put(j.hd,h.im),R={};for(const[k,im]of j.T)R[k]=put(k,im);R[j.hd]=l0;const ly=[l0,R[j.m.f],l0];
   if(!q.ib[j.hd]){if(h.im[2])q.ot[j.hd]=g3Tex(gl,h.im[2],{aniso:4});q.ib[j.hd]=gl.createBuffer();gl.bindVertexArray(null);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,q.ib[j.hd]);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,h.i,gl.STATIC_DRAW)}
   const V=new Uint8Array(rbForm(h,j.s,j.fc,j.hd,j.m.g).buffer),B=new Uint8Array(h.n*52);for(let i=0;i<h.n;i++){B.set(V.subarray(i*28,i*28+28),i*52);B.set(h.m.subarray(i*24,i*24+24),i*52+28)}const vao=gl.createVertexArray(),vb=gl.createBuffer();gl.bindVertexArray(vao);gl.bindBuffer(gl.ARRAY_BUFFER,vb);gl.bufferData(gl.ARRAY_BUFFER,B,gl.STATIC_DRAW);rbAttr(gl,vb,h,1);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,q.ib[j.hd]);gl.bindVertexArray(null);
   /* skin and hair are drawn towards his own, as light would do it, never all the way */const L=v=>Math.pow(clamp(v,.004,1),2.2),[S0,H0]=RBH[j.hd],sk=j.p.ref?S0:g3Hex(j.F.sk),hr=j.p.ref?H0:g3Hex(j.F.hr),T1=S=>S.map((v,i)=>clamp(Math.pow(L(sk[i])/L(v),.80),.10,1.12)),sr=T1(S0),S1=RBH[j.m.f][0],sf=T1(S1),own=S1.map((v,i)=>Math.pow(clamp(L(v)*sf[i],0,1),1/2.2)),lum=c=>L(c[0])*.3+L(c[1])*.59+L(c[2])*.11,bq=j.m.b,hc=hr.map(v=>L(v*.92)),ho=q.sl.get(j.p.rk0),hq_=hr.map(v=>L(v*.93)),hm_=lum(hr),hk=clamp((hm_-.12)/.4,0,1),hx=hq_.map((v,i)=>clamp((lum(hr)*.85+(v-lum(hr)*.85)*(1+.18*hk))*(1-.38*hk)*(1+[.10,-.035,.02][i]*hk),.009,.6)),hl=1/Math.max(lum(H0),.0035);
   if(j.p.rv&&ho&&j.p.rk0!==j.k){gl.deleteVertexArray(ho.vao);gl.deleteBuffer(ho.vb);if(ho.locks){gl.deleteBuffer(ho.locks.vb);gl.deleteVertexArray(ho.locks.vao)}q.sl.delete(j.p.rk0);q.want.delete(j.p.rk0)}
   q.sl.set(j.p.rk0=j.k,{vao,vb,hl,ly,scalp:'ackvsnregqfhj'.includes(j.hd)?V:null,hd:j.hd,fc:j.m.f,h,sr,hx,sf,bd:bq?[0,bq[0]*(.55+.45*(j.m.k??1)),bq[1],1]:[0,0,0,1],bw:bq?bq.slice(2):[0,0,0,0],bc:hc.map((v,i)=>clamp(/* a fair man's beard is darker and warmer than his hair */v*.8*(1-(hm_>.05?.52:0)*clamp((hm_-.05)/.16,0,1))*(1+[.16,-.06,-.20][i]*clamp((hm_-.05)/.16,0,1)),.006,.5)),ey:j.m.e?[...g3Hex(j.m.e).map(L),1]:[0,0,0,0],br:j.m.br??1,cl:ho&&ho.cl,sk:own,fat:(g3Build(j.p).width-1)*.075,mo:new Float32Array(8),w:{},t:Math.random()*3,B:new Float32Array(668),P:new Float32Array(104),fist:.35,fs:rbRnd(j.p.ref?3:j.p.id,99)})}catch(e){fail(e)}}
 /* once the match is on, a new man never makes the others wait (or they would all be gone for a picture when two come on at once) */if(q.mip&&(!q.todo.length||q.ok)){q.mip=0;gl.activeTexture(gl.TEXTURE0);for(const t of[q.ha,q.hn]){gl.bindTexture(gl.TEXTURE_2D_ARRAY,t);gl.generateMipmap(gl.TEXTURE_2D_ARRAY)}}
 if(!q.ok&&q.C&&!q.mip&&q.sl.size&&q.sl.size>=q.want.size&&(!M.hq||q.mvE||q.mv))q.ok=1;return q.ok&&!q.mip?q:null}

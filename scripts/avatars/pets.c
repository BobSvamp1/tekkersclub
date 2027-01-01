/* Dogs and cats, worked out from round shapes with fur on them. No photograph and no model is behind them.
   cc -O3 -march=native -ffast-math -fopenmp pets.c -lm -o /tmp/av/pets ; pets <which> out.f32 W yaw pitch roll dist aimx aimy lx ly lz samples   (RGBA, light) */
#include <stdio.h>
#include <stdlib.h>
#include <math.h>
#include <stdint.h>
typedef struct{float x,y,z;}V;
#define I static inline
I V v(float a,float b,float c){V r={a,b,c};return r;}I V add(V a,V b){return v(a.x+b.x,a.y+b.y,a.z+b.z);}I V sub(V a,V b){return v(a.x-b.x,a.y-b.y,a.z-b.z);}I V mul(V a,float k){return v(a.x*k,a.y*k,a.z*k);}I V had(V a,V b){return v(a.x*b.x,a.y*b.y,a.z*b.z);}
I float dot(V a,V b){return a.x*b.x+a.y*b.y+a.z*b.z;}I float len(V a){return sqrtf(dot(a,a));}I V nrm(V a){return mul(a,1/(len(a)+1e-9f));}I V mixv(V a,V b,float t){return add(mul(a,1-t),mul(b,t));}
I float cl(float x){return x<0?0:x>1?1:x;}I float ss(float a,float b,float x){float t=cl((x-a)/(b-a));return t*t*(3-2*t);}
I V rx(V p,float a){float c=cosf(a),s=sinf(a);return v(p.x,c*p.y-s*p.z,s*p.y+c*p.z);}I V ry(V p,float a){float c=cosf(a),s=sinf(a);return v(c*p.x+s*p.z,p.y,-s*p.x+c*p.z);}I V rz(V p,float a){float c=cosf(a),s=sinf(a);return v(c*p.x-s*p.y,s*p.x+c*p.y,p.z);}
I float el(V p,V c,V r){p=sub(p,c);V q=v(p.x/r.x,p.y/r.y,p.z/r.z),g=v(q.x/r.x,q.y/r.y,q.z/r.z);float k0=len(q),k1=len(g);return k1<1e-6f?-fminf(r.x,fminf(r.y,r.z)):k0*(k0-1)/k1;}
I float su(float a,float b,float k){float h=fmaxf(k-fabsf(a-b),0)/k;return fminf(a,b)-h*h*k*.25f;}
I float hs(int x,int y,int z){uint32_t h=x*374761393u+y*668265263u+z*1274126177u;h=(h^(h>>13))*1274126177u;return((h^(h>>16))&0xffffff)/16777215.f;}
static float ns(V p){int x=floorf(p.x),y=floorf(p.y),z=floorf(p.z);float u=p.x-x,w=p.y-y,t=p.z-z;u=u*u*(3-2*u);w=w*w*(3-2*w);t=t*t*(3-2*t);
#define H(a,b,c) hs(x+a,y+b,z+c)
 float a=H(0,0,0)*(1-u)+H(1,0,0)*u,b=H(0,1,0)*(1-u)+H(1,1,0)*u,c=H(0,0,1)*(1-u)+H(1,0,1)*u,d=H(0,1,1)*(1-u)+H(1,1,1)*u;return(a*(1-w)+b*w)*(1-t)+(c*(1-w)+d*w)*t;}
static int K;/* 0 golden, 1 black, 2 white and brown, 3 ginger cat, 4 grey tabby */
#define CAT (K>2)
/* what is under the fur */
static float body(V p){float ax=fabsf(p.x);V q=v(ax,p.y,p.z);float d;
 if(!CAT){float sh=K==2?.04f:0;d=el(q,v(0,.20f,-.05f),v(.62f,.54f,.66f));d=su(d,el(q,v(0,-.15f,.70f-sh),v(.30f,.25f,.56f)),.22f);d=su(d,el(q,v(.17f,-.25f,.90f-sh),v(.19f,.19f,.29f)),.10f);d=su(d,el(q,v(.32f,-.12f,.16f),v(.32f,.36f,.40f)),.20f);d=su(d,el(q,v(.22f,.34f,.47f),v(.17f,.10f,.15f)),.14f);
  d=su(d,el(q,v(0,-.50f,.52f),v(.23f,.12f,.44f)),.08f);d=su(d,el(q,v(0,-.95f,-.30f),v(.62f,.95f,.60f)),.30f);d=su(d,el(q,v(0,-2.15f,-.30f),v(1.05f,1.05f,.85f)),.40f);
  V e=sub(q,v(.56f,.34f,-.02f));e=rz(e,-.16f);e=ry(e,-.25f);float ear=el(e,v(.03f,-.36f,.04f),v(.105f,K==1?.44f:.58f,K==1?.27f:.32f));d=su(d,ear,.10f);
  /* the socket of the eye, and the mouth */float s=el(q,v(.238f,.185f,.655f),v(.098f,.058f,.12f));d=fmaxf(d,-s);float m=el(q,v(0,-.385f,.98f),v(.22f,.075f,.50f));d=fmaxf(d,-m);return d;}
 d=el(q,v(0,.10f,0),v(.64f,.54f,.60f));d=su(d,el(q,v(.32f,-.12f,.16f),v(.33f,.29f,.34f)),.20f);d=su(d,el(q,v(.115f,-.20f,.61f),v(.165f,.130f,.15f)),.09f);d=su(d,el(q,v(0,-.02f,.50f),v(.13f,.24f,.20f)),.16f);d=su(d,el(q,v(0,-.36f,.48f),v(.15f,.10f,.14f)),.08f);d=su(d,el(q,v(0,-1.15f,-.25f),v(.62f,.80f,.52f)),.35f);d=su(d,el(q,v(0,-2.05f,-.30f),v(.95f,1.0f,.80f)),.4f);
 /* ears: a leaf, hollow in front */V e=sub(q,v(.38f,.48f,-.06f));e=rz(e,.22f);e=ry(e,-.25f);float y=(e.y+.12f)/.58f,w=.31f*powf(cl(1-y),.72f);float ear=fmaxf(fmaxf(fabsf(e.x)-w,fabsf(e.z+.16f*(1-(e.x/(w+.02f))*(e.x/(w+.02f))*.9f)*cl(1-y))-.035f),fmaxf(-.2f-e.y,e.y-.46f))*.6f;d=su(d,ear,.05f);
 float s=el(q,v(.255f,.065f,.575f),v(.138f,.104f,.14f));return fmaxf(d,-s);}
/* the bare parts: 1 nose, 2 eye, 3 tongue, 4 inside of the mouth */
static float bare(V p,int*m){V q=v(fabsf(p.x),p.y,p.z);float d;if(!CAT){float sh=K==2?.04f:0;d=el(q,v(0,.015f,1.205f-sh),v(.155f,.105f,.10f));float n=len(sub(q,v(.075f,-.005f,1.300f-sh)))-.036f;d=fmaxf(d,-n);*m=1;float e=len(sub(q,v(.234f,.185f,.560f)))-.094f;if(e<d){d=e;*m=2;}float t=el(rx(sub(p,v(.02f,-.405f,.90f)),-.06f),v(0,0,.02f),v(.135f,.045f,.30f));t=su(t,el(rx(sub(p,v(.03f,-.53f,1.155f)),.25f),v(0,0,0),v(.120f,.19f,.045f)),.12f);if(t<d){d=t;*m=3;}float o=el(q,v(0,-.40f,.62f),v(.20f,.10f,.40f));if(o<d){d=o;*m=4;}return d;}
 d=el(q,v(0,-.085f,.705f),v(.068f,.045f,.05f));*m=1;float e=len(sub(q,v(.250f,.065f,.440f)))-.155f;if(e<d){d=e;*m=2;}return d;}
static V grad(float(*f)(V),V p){const float e=.004f;float a=f(p);return nrm(v(f(add(p,v(e,0,0)))-a,f(add(p,v(0,e,0)))-a,f(add(p,v(0,0,e)))-a));}
static float bareD(V p){int m;return bare(p,&m);}
static float furL(V p){float f=ss(.75f,.0f,p.z);if(CAT)return (.030f+.050f*f+.10f*ss(-.45f,-.9f,p.y))*(1-.70f*ss(.48f,.60f,p.y));if(K==0)return .025f+.075f*f+.15f*ss(-.5f,-1.1f,p.y)+.06f*ss(.55f,.8f,fabsf(p.x))*ss(.1f,-.4f,p.y);if(K==1)return .022f+.035f*f+.03f*ss(-.5f,-1.f,p.y);return .025f+.06f*f+.10f*ss(-.5f,-1.f,p.y)+.05f*ss(.55f,.8f,fabsf(p.x))*ss(.1f,-.4f,p.y);}
static V col(V p){float n=ns(mul(p,3.1f)),ax=fabsf(p.x);V c;float y=p.y,z=p.z;
 if(K==0){c=mixv(v(.60f,.33f,.12f),v(.80f,.56f,.29f),n*.7f+.15f);c=mixv(c,v(.42f,.20f,.07f),ss(.55f,.80f,ax)*ss(.5f,.1f,y)*.75f);c=mixv(c,v(.86f,.70f,.48f),ss(.55f,.95f,z)*.55f);c=mixv(c,v(.84f,.66f,.42f),ss(-.5f,-1.2f,y)*.6f);}
 else if(K==1)c=mixv(v(.016f,.015f,.016f),v(.035f,.030f,.028f),n);
 else if(K==2){float b=ss(.12f,.20f,ax+.10f*(n-.5f)-.10f*ss(.5f,.9f,y))*ss(.78f,.60f,z)*ss(-.42f,-.25f,y+.2f*(n-.5f));b=fmaxf(b,ss(.60f,.70f,ax)*ss(-.9f,-.5f,y)*ss(.35f,.15f,z));c=mixv(v(.82f,.78f,.72f),mixv(v(.26f,.10f,.035f),v(.38f,.17f,.06f),n),b);}
 else{V a=K==3?v(.72f,.33f,.10f):v(.30f,.27f,.235f),b=K==3?v(.42f,.14f,.03f):v(.045f,.040f,.036f),w=K==3?v(.88f,.74f,.58f):v(.62f,.58f,.52f);float s=0;/* the M on the forehead, the lines from the eyes, the rings */
  float fx=ax+.05f*(ns(mul(p,4))-.5f);s=fmaxf(s,ss(.35f,.75f,sinf(fx*26+.6f))*ss(.22f,.36f,y)*ss(.10f,.35f,z+.25f));s=fmaxf(s,ss(.3f,.7f,sinf((y*1.0f+ax*.55f)*21+n*1.4f))*ss(.38f,.5f,ax)*ss(-.55f,-.3f,y)*ss(.30f,.12f,y));s=fmaxf(s,ss(.2f,.8f,sinf(y*13+ax*ax*4+n*2))*ss(-.55f,-.85f,y));s*=1-ss(.40f,.52f,z)*ss(.05f,-.10f,y);c=mixv(a,b,s*.85f);
  c=mixv(c,w,ss(.50f,.62f,z)*ss(-.02f,-.14f,y));c=mixv(c,w,ss(-.30f,-.42f,y)*ss(.45f,.25f,ax)*ss(-1.7f,-.7f,y)*.8f);float er=len(v((ax-.255f)/.165f,(y-.070f)/.135f,0));c=mixv(c,w,ss(1.25f,1.0f,er)*ss(.3f,.45f,z)*.75f);}
 /* dark rims */float ex=CAT?.255f:.238f,ey=CAT?.065f:.185f,r=len(v((ax-ex)/(CAT?.142f:.112f),(y-ey)/(CAT?.108f:.074f),0));if(z>.3f)c=mixv(c,v(.02f,.014f,.012f),ss(1.22f,1.02f,r)*(K==1?0:.93f));if(!CAT){float l=ss(-.33f,-.36f,y)*ss(-.47f,-.43f,y)*ss(.45f,.6f,z);c=mixv(c,v(.03f,.02f,.018f),l*.85f);}return c;}
static V Ld;static V Lc={1.75f,1.62f,1.42f};
static V amb(V n){return add(mul(v(.42f,.50f,.62f),.55f+.45f*n.y),mul(v(.26f,.22f,.17f),.5f-.5f*n.y));}
static float shadow(V p,V n){float r=1,t=.05f;p=add(p,mul(n,.03f));for(int i=0;i<34&&t<2.6f;i++){float d=body(add(p,mul(Ld,t)));r=fminf(r,.5f+9*d/t);if(r<=0)return 0;t+=fmaxf(.03f,d*.8f);}return ss(0,1,r);}
static float occ(V p,V n){float o=0,s=1;for(int i=1;i<5;i++){float h=.07f*i;o+=(h-body(add(p,mul(n,h))))*s;s*=.62f;}return cl(1-1.5f*o);}
static void shade(V o,V d,uint32_t*sd,float*out){float t=1.0f;V acc=v(0,0,0);float tr=1;float sh=-1,ao=1;const float MX=9;
 for(int i=0;i<420&&t<MX&&tr>.03f;i++){V p=add(o,mul(d,t));float b=body(p),L=furL(p);int m;float q=bare(p,&m);
  if(q<.0025f&&q<b+.02f){V n=grad(bareD,p),c;float s=shadow(p,n),nl=fmaxf(0,dot(n,Ld));V h=nrm(sub(Ld,d));float nh=fmaxf(0,dot(n,h)),fr=powf(1-fmaxf(0,-dot(n,d)),4);V a=amb(n);
   if(m==1){c=CAT?v(.42f,.17f,.14f):v(.020f,.017f,.017f);n=nrm(add(n,mul(v(ns(mul(p,60))-.5f,ns(mul(p,61))-.5f,0),.35f)));c=add(had(c,add(mul(Lc,nl*s),a)),mul(v(1,1,1),(.22f*powf(nh,40)*s+.05f*fr+.015f*fmaxf(0,n.y))*(CAT?.25f:1)));}
   else if(m==2){float ex=CAT?.250f:.234f,ey=CAT?.065f:.185f;V e=v(fabsf(p.x)-ex,p.y-ey,0);float r=len(e)/(CAT?.155f:.094f);if(CAT){float w=.058f,pu=len(v(e.x/w,e.y/.110f,0));V ir=K==3?mixv(v(.62f,.42f,.06f),v(.35f,.30f,.05f),r):mixv(v(.36f,.45f,.10f),v(.62f,.55f,.16f),1-r);ir=mul(ir,.75f+.5f*ns(v(atan2f(e.y,e.x)*9,r*3,1)));c=mixv(ir,v(.004f,.004f,.004f),ss(1.15f,.9f,pu));c=mul(c,ss(1.05f,.78f,r));}else{c=mixv(v(.040f,.016f,.006f),v(.004f,.003f,.003f),ss(.62f,.48f,r));if(r>.90f)c=v(.05f,.03f,.025f);}
    c=had(c,add(mul(Lc,.65f*nl*s+.12f),mul(a,1.1f)));c=mul(c,CAT?1.0f-.6f*ss(.01f,.09f,e.y):1-.6f*ss(.0f,.07f,e.y));V rf=sub(d,mul(n,2*dot(n,d)));float g=ss(.965f,.985f,dot(rf,nrm(add(Ld,v(0,.15f,.35f)))));c=add(c,mul(v(1,1,1),1.6f*g+.05f*fmaxf(0,rf.y)));}
   else if(m==3){c=mul(v(.72f,.24f,.23f),.85f+.3f*ns(mul(p,40)));c=mul(c,1-.35f*ss(.02f,0,fabsf(p.x-.025f)));c=add(had(c,add(mul(Lc,nl*s*.8f),a)),mul(v(1,1,1),.18f*powf(nh,30)*s));}
   else c=v(.03f,.012f,.010f);
   acc=add(acc,mul(c,tr));tr=0;break;}
  if(b<L){V n=grad(body,p);float h=cl(b/L);if(b<.002f)h=0;/* the way the fur lies: back from the nose, and down */V f=add(sub(p,v(0,CAT?-.05f:0,CAT?.75f:1.2f)),v(0,-.9f*ss(-.3f,-1.f,p.y)-.5f*ss(.5f,.75f,fabsf(p.x)),0));f=nrm(sub(f,mul(n,dot(f,n))));
   V rt=sub(sub(p,mul(n,b)),mul(f,L*1.5f*powf(h,1.4f)));float F=CAT?52:K==1?64:46;float cm=ns(mul(rt,F*.20f)),st=.62f*ns(mul(rt,F))+.38f*ns(mul(rt,F*2.1f));float g=st*.72f+cm*.42f-h*.88f+.10f;float dn=cl(g*7);if(b<.004f)dn=1;
   if(dn>0){if(sh<0){V u=sub(p,mul(n,b-.01f));sh=shadow(u,n);ao=occ(u,n);}V T=nrm(add(mul(n,.55f*(1-h)+.12f),mul(f,.5f+h))),c=mul(col(rt),(.42f+.72f*h)*(.62f+.76f*ns(mul(rt,F*1.3f))));float tl=dot(T,Ld),sl=sqrtf(fmaxf(0,1-tl*tl)),wrap=cl(.25f+.85f*dot(n,Ld)),tv=dot(T,d),sv=sqrtf(fmaxf(0,1-tv*tv)),sp=powf(fmaxf(0,sl*sv-tl*tv),K==1?26:18);
     V k=had(c,add(mul(Lc,sl*wrap*sh*.95f),mul(amb(n),.95f*ao)));k=add(k,mul(mixv(v(1,1,1),c,.35f),sp*wrap*sh*(K==1?.16f:.13f)*(.3f+h)));/* light through the outermost hair */float rim=powf(1-fabsf(dot(n,d)),3)*h;k=add(k,mul(mul(c,2.f),rim*(.35f+.65f*fmaxf(0,Ld.y))));
     float al=dn*(b<.004f?1:.42f);acc=add(acc,mul(k,tr*al));tr*=1-al;}
   t+=fmaxf(.006f,L*.07f);continue;}
  t+=fmaxf(.004f,fminf(fminf(b-L*.95f,fmaxf(q,.002f)),1)*.80f);}
 out[0]+=acc.x;out[1]+=acc.y;out[2]+=acc.z;out[3]+=1-tr;}
int main(int c,char**a){if(c<14)return 1;K=atoi(a[1]);int W=atoi(a[3]);float yw=atof(a[4]),pt=atof(a[5]),rl=atof(a[6]),di=atof(a[7]),ax=atof(a[8]),ay=atof(a[9]);Ld=nrm(v(atof(a[10]),atof(a[11]),atof(a[12])));int S=atoi(a[13]);float*O=calloc(W*W*4,4);/* the animal stays, the camera goes round it */float f=2.6f;
#pragma omp parallel for schedule(dynamic,2)
 for(int y=0;y<W;y++)for(int x=0;x<W;x++){float*q=O+(y*W+x)*4;for(int s=0;s<S;s++){float jx=hs(x,y,s*2),jy=hs(x,y,s*2+1);float u=((x+jx)/W*2-1),w=1-(y+jy)/W*2;V d=rz(v(u,w,-f),rl),o=v(0,0,di);d=nrm(d);d=ry(rx(d,-pt),yw);o=ry(rx(o,-pt),yw);o=add(o,v(ax,ay,0));shade(o,d,0,q);}for(int i=0;i<4;i++)q[i]/=S;}
 FILE*g=fopen(a[2],"wb");fwrite(O,16,W*W,g);fclose(g);return 0;}

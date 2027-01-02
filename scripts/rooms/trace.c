/* A small path tracer in one channel (light, no colour). It draws the rooms behind the menus: see README.md.
   cc -O3 -march=native -fopenmp trace.c -lm -o trace ; ./trace scene.bin out.f32 W H spp */
#include <stdio.h>
#include <stdlib.h>
#include <math.h>
#include <string.h>
#include <stdint.h>
typedef struct{float x,y,z;}V;
static inline V v(float a,float b,float c){V r={a,b,c};return r;}
static inline V add(V a,V b){return v(a.x+b.x,a.y+b.y,a.z+b.z);}static inline V sub(V a,V b){return v(a.x-b.x,a.y-b.y,a.z-b.z);}
static inline V mul(V a,float k){return v(a.x*k,a.y*k,a.z*k);}static inline float dot(V a,V b){return a.x*b.x+a.y*b.y+a.z*b.z;}
static inline V cross(V a,V b){return v(a.y*b.z-a.z*b.y,a.z*b.x-a.x*b.z,a.x*b.y-a.y*b.x);}static inline V nrm(V a){return mul(a,1.f/sqrtf(dot(a,a)+1e-20f));}
typedef struct{float al,rough,f0,emit,bs,ba,as,aa;int kind,p0,p1,p2;}Mat;/* p0: too big to aim at, p1: the camera looks through it. albedo, roughness, mirror at 0 deg, light; bump scale and height; albedo noise scale and amount */
typedef struct{V a,e1,e2,n0,n1,n2;int m;}Tri;
typedef struct{V lo,hi;int l,n;}Node;/* n>0 leaf: first=l */
static Tri*T;static Mat*M;static Node*N;static int*I,nt,nm,nn=0;static int*L;static float*LC;static int nl=0;static float LA=0;
static struct{float eye[3],at[3],fov,ap,foc,sky0,sky1,sun[3],sunE,sunR,clampv;}C;
static inline uint32_t rn(uint32_t*s){uint32_t x=*s;x^=x<<13;x^=x>>17;x^=x<<5;return*s=x;}static inline float rf(uint32_t*s){return(rn(s)>>8)*(1.f/16777216.f);}
static float hsh(int x,int y,int z){uint32_t h=x*374761393u+y*668265263u+z*2147483647u;h=(h^(h>>13))*1274126177u;return((h^(h>>16))&0xffffff)/16777215.f;}
static float ns(V p){int x=floorf(p.x),y=floorf(p.y),z=floorf(p.z);float u=p.x-x,w=p.y-y,t=p.z-z;u=u*u*(3-2*u);w=w*w*(3-2*w);t=t*t*(3-2*t);
#define Hh(a,b,c) hsh(x+a,y+b,z+c)
 float a=Hh(0,0,0)*(1-u)+Hh(1,0,0)*u,b=Hh(0,1,0)*(1-u)+Hh(1,1,0)*u,c=Hh(0,0,1)*(1-u)+Hh(1,0,1)*u,d=Hh(0,1,1)*(1-u)+Hh(1,1,1)*u;return(a*(1-w)+b*w)*(1-t)+(c*(1-w)+d*w)*t;}
static float fbm(V p,int o){float s=0,a=.5;for(int i=0;i<o;i++){s+=a*ns(p);p=mul(p,2.03f);a*=.5;}return s;}
static V ce(int i){return add(T[i].a,mul(add(T[i].e1,T[i].e2),1/3.f));}
static void box(int i,V*lo,V*hi){V p[3]={T[i].a,add(T[i].a,T[i].e1),add(T[i].a,T[i].e2)};for(int k=0;k<3;k++){lo->x=fminf(lo->x,p[k].x);lo->y=fminf(lo->y,p[k].y);lo->z=fminf(lo->z,p[k].z);hi->x=fmaxf(hi->x,p[k].x);hi->y=fmaxf(hi->y,p[k].y);hi->z=fmaxf(hi->z,p[k].z);}}
static float ar(V a,V b){V d=sub(b,a);return d.x<0?0:2*(d.x*d.y+d.y*d.z+d.z*d.x);}
static void build(int id,int s,int n){V lo=v(1e9,1e9,1e9),hi=v(-1e9,-1e9,-1e9),cl=lo,ch=hi;for(int i=0;i<n;i++){box(I[s+i],&lo,&hi);V c=ce(I[s+i]);cl=v(fminf(cl.x,c.x),fminf(cl.y,c.y),fminf(cl.z,c.z));ch=v(fmaxf(ch.x,c.x),fmaxf(ch.y,c.y),fmaxf(ch.z,c.z));}
 N[id].lo=lo;N[id].hi=hi;if(n<=4){N[id].l=s;N[id].n=n;return;}V d=sub(ch,cl);int ax=d.x>d.y?(d.x>d.z?0:2):(d.y>d.z?1:2);float c0=((float*)&cl)[ax],cd=((float*)&d)[ax];int mid=s+n/2;
 if(cd>1e-7f){enum{B=16};V bl[B],bh[B];int bc[B]={0};for(int b=0;b<B;b++){bl[b]=v(1e9,1e9,1e9);bh[b]=v(-1e9,-1e9,-1e9);}
  for(int i=0;i<n;i++){V c=ce(I[s+i]);int b=(int)((((float*)&c)[ax]-c0)/cd*B);if(b>=B)b=B-1;bc[b]++;box(I[s+i],&bl[b],&bh[b]);}
  float best=1e30;int bs=-1;for(int k=1;k<B;k++){V a=v(1e9,1e9,1e9),b=v(-1e9,-1e9,-1e9),c=a,e=b;int na=0,nb=0;for(int j=0;j<B;j++){V*x=j<k?&a:&c,*y=j<k?&b:&e;if(!bc[j])continue;if(j<k)na+=bc[j];else nb+=bc[j];*x=v(fminf(x->x,bl[j].x),fminf(x->y,bl[j].y),fminf(x->z,bl[j].z));*y=v(fmaxf(y->x,bh[j].x),fmaxf(y->y,bh[j].y),fmaxf(y->z,bh[j].z));}
   if(!na||!nb)continue;float q=na*ar(a,b)+nb*ar(c,e);if(q<best){best=q;bs=k;}}
  if(bs>0){int i=s,j=s+n-1;while(i<=j){V c=ce(I[i]);int b=(int)((((float*)&c)[ax]-c0)/cd*B);if(b>=B)b=B-1;if(b<bs)i++;else{int t=I[i];I[i]=I[j];I[j]=t;j--;}}mid=i;}}
 int l=nn;nn+=2;N[id].l=l;N[id].n=0;build(l,s,mid-s);build(l+1,mid,s+n-mid);}
static inline int hbox(const Node*b,V o,V i,float tm){float a=(b->lo.x-o.x)*i.x,c=(b->hi.x-o.x)*i.x,t0=fminf(a,c),t1=fmaxf(a,c);a=(b->lo.y-o.y)*i.y;c=(b->hi.y-o.y)*i.y;t0=fmaxf(t0,fminf(a,c));t1=fminf(t1,fmaxf(a,c));a=(b->lo.z-o.z)*i.z;c=(b->hi.z-o.z)*i.z;t0=fmaxf(t0,fminf(a,c));t1=fminf(t1,fmaxf(a,c));return t1>=fmaxf(t0,0)&&t0<tm;}
static int hit(V o,V d,float*tm,float*U,float*W,int any){V i=v(1/(fabsf(d.x)<1e-9f?1e-9f:d.x),1/(fabsf(d.y)<1e-9f?1e-9f:d.y),1/(fabsf(d.z)<1e-9f?1e-9f:d.z));int st[64],sp=0,h=-1;st[sp++]=0;while(sp){const Node*b=&N[st[--sp]];if(!hbox(b,o,i,*tm))continue;if(b->n){for(int k=0;k<b->n;k++){int q=I[b->l+k];const Tri*t=&T[q];V p=cross(d,t->e2);float dt=dot(t->e1,p);if(fabsf(dt)<1e-12f)continue;float iv=1/dt;V s=sub(o,t->a);float u=dot(s,p)*iv;if(u<0||u>1)continue;V r=cross(s,t->e1);float w=dot(d,r)*iv;if(w<0||u+w>1)continue;float x=dot(t->e2,r)*iv;if(x>1e-4f&&x<*tm){*tm=x;*U=u;*W=w;h=q;if(any)return h;}}}else{st[sp++]=b->l;st[sp++]=b->l+1;}}return h;}
static V onb(V n,float r1,float r2,int cosw,float rough){float ph=6.2831853f*r1,ct,sn;if(cosw){sn=sqrtf(r2);ct=sqrtf(1-r2);}else{float a=rough*rough;ct=sqrtf((1-r2)/(1+(a*a-1)*r2));sn=sqrtf(fmaxf(0,1-ct*ct));}V u=nrm(fabsf(n.x)>.7f?cross(n,v(0,1,0)):cross(n,v(1,0,0))),w=cross(n,u);return nrm(add(add(mul(u,cosf(ph)*sn),mul(w,sinf(ph)*sn)),mul(n,ct)));}
static float sky(V d){return C.sky0+(C.sky1-C.sky0)*fmaxf(0,d.y);}
static _Thread_local int SP0=1;/* 0: the lamps have been counted already where the ray comes from */static float trace(V o,V d,uint32_t*s,float*ga,V*gn,float*gz){float R=0,th=1;int spec=SP0,dif=!SP0;for(int bn=0;bn<8;bn++){float tm=1e9,u,w;int h=hit(o,d,&tm,&u,&w,0);if(h<0){float e=sky(d);if(!bn){*gz=1e4;*ga=e;}R+=th*e;break;}const Tri*t=&T[h];const Mat*m=&M[t->m];if(!bn&&m->p1){o=add(o,mul(d,tm+1e-3f));bn--;continue;}V p=add(o,mul(d,tm)),g=nrm(cross(t->e1,t->e2)),n=nrm(add(add(mul(t->n0,1-u-w),mul(t->n1,u)),mul(t->n2,w)));if(dot(g,d)>0){g=mul(g,-1);}if(dot(n,g)<0)n=mul(n,-1);
  if(m->emit>0){if(!bn){*gz=tm;*ga=1;*gn=n;}if(m->p0||(spec&&!dif))R+=th*m->emit;break;}
  float al=m->al,ro=m->rough;V q=p;if(m->kind==1)q=v(p.x*1,p.y*.06f,p.z*1);/* boards */if(m->aa>0){float f=fbm(mul(q,m->as),5);al*=1+m->aa*(f*2-1);if(m->kind==2){float k=fbm(mul(p,m->as*.13f),4);ro=ro*(.35f+1.3f*k);al*=.75f+.5f*k;}}
  if(m->ba>0){float e=.35f/m->bs,f0=fbm(mul(q,m->bs),4),fx=fbm(mul(add(q,v(e,0,0)),m->bs),4),fy=fbm(mul(add(q,v(0,e,0)),m->bs),4),fz=fbm(mul(add(q,v(0,0,e)),m->bs),4);V G=mul(v(fx-f0,fy-f0,fz-f0),m->ba);n=nrm(sub(n,sub(G,mul(n,dot(G,n)))));if(dot(n,g)<0.02f)n=nrm(add(n,mul(g,.1f)));}
  if(!bn){*gz=tm;*ga=al;*gn=n;}V x=add(p,mul(g,2e-4f));
  float cv=fmaxf(0,-dot(n,d)),F=m->f0+(1-m->f0)*powf(1-cv,5)*(1-ro*.8f);if(m->f0<=0||ro>.7f)F=0;
  if(rf(s)<F){V hh=onb(n,rf(s),rf(s),0,fmaxf(ro,.02f));V r=sub(d,mul(hh,2*dot(d,hh)));if(dot(r,g)<=0)break;if(m->f0>.4f)th*=al;o=x;d=nrm(r);spec=1;if(ro>.3f&&m->f0<.4f)dif=1;}
  else{if(m->f0>.4f)break;th*=al;/* the sun, and the lamps */if(C.sunE>0){V sd=nrm(add(v(C.sun[0],C.sun[1],C.sun[2]),mul(v(rf(s)-.5f,rf(s)-.5f,rf(s)-.5f),C.sunR)));float c=dot(n,sd);if(c>0&&dot(g,sd)>0){float t2=1e9,a,b;if(hit(x,sd,&t2,&a,&b,1)<0)R+=th*C.sunE*c;}}
   if(nl){float k=rf(s)*LA;int lo=0,hi=nl-1;while(lo<hi){int mm=(lo+hi)/2;if(LC[mm]<k)lo=mm+1;else hi=mm;}const Tri*q2=&T[L[lo]];float a=sqrtf(rf(s)),b=rf(s);V y=add(q2->a,add(mul(q2->e1,1-a),mul(q2->e2,a*b))),dl=sub(y,x);float r2=dot(dl,dl),r=sqrtf(r2);dl=mul(dl,1/r);r2=fmaxf(r2,.03f);V ln=nrm(cross(q2->e1,q2->e2));float c=dot(n,dl),cl=fabsf(dot(ln,dl));if(c>0&&dot(g,dl)>0&&cl>0){float t2=r*(1-1e-3f),aa,bb;if(hit(x,dl,&t2,&aa,&bb,1)<0)R+=fminf(th*M[q2->m].emit*c*cl/r2*LA/3.14159f,C.clampv);}}
   d=onb(n,rf(s),rf(s),1,0);o=x;spec=0;dif=1;}
  if(bn>2){float k=fminf(.95f,th);if(rf(s)>k)break;th/=k;}}
 return fminf(R,C.clampv);}
int main(int c,char**a){FILE*f=fopen(a[1],"rb");int W=atoi(a[3]),H=atoi(a[4]),S=atoi(a[5]);if(fread(&nt,4,1,f)!=1||fread(&nm,4,1,f)!=1||fread(&C,sizeof C,1,f)!=1)return 1;M=malloc(nm*sizeof(Mat));T=malloc(nt*sizeof(Tri));if(fread(M,sizeof(Mat),nm,f)!=(size_t)nm)return 1;for(int i=0;i<nt;i++){float q[18];int m;if(fread(q,4,18,f)!=18||fread(&m,4,1,f)!=1)return 1;V p0=v(q[0],q[1],q[2]);T[i].a=p0;T[i].e1=sub(v(q[3],q[4],q[5]),p0);T[i].e2=sub(v(q[6],q[7],q[8]),p0);T[i].n0=v(q[9],q[10],q[11]);T[i].n1=v(q[12],q[13],q[14]);T[i].n2=v(q[15],q[16],q[17]);T[i].m=m;}
 I=malloc(nt*4);N=malloc(sizeof(Node)*2*nt+64);for(int i=0;i<nt;i++)I[i]=i;nn=1;build(0,0,nt);L=malloc(nt*4);LC=malloc(nt*4);for(int i=0;i<nt;i++)if(M[T[i].m].emit>0&&!M[T[i].m].p0){V k=cross(T[i].e1,T[i].e2);LA+=.5f*sqrtf(dot(k,k));L[nl]=i;LC[nl++]=LA;}
 float*O=calloc(W*H*4,4);V e=v(C.eye[0],C.eye[1],C.eye[2]),fw=nrm(sub(v(C.at[0],C.at[1],C.at[2]),e)),rt=nrm(cross(fw,v(0,1,0))),up=cross(rt,fw);float th=tanf(C.fov*.5f);
#pragma omp parallel for schedule(dynamic,2)
 for(int y=0;y<H;y++)for(int x=0;x<W;x++){uint32_t s=(y*W+x)*2654435761u+12345;if(!s)s=1;for(int i=0;i<4;i++)rn(&s);double L0=0,A=0,Z=0;V nq=v(0,0,0);for(int k=0;k<S;k++){float px=((x+rf(&s))/W*2-1)*th*W/H,py=(1-(y+rf(&s))/H*2)*th;V d=nrm(add(fw,add(mul(rt,px),mul(up,py)))),o=e;if(C.ap>0){V fp=add(e,mul(d,C.foc/dot(d,fw)));float r=sqrtf(rf(&s))*C.ap,t=6.2831853f*rf(&s);o=add(e,add(mul(rt,r*cosf(t)),mul(up,r*sinf(t))));d=nrm(sub(fp,o));}float ga=0,gz=0;V gn=v(0,0,0);L0+=trace(o,d,&s,&ga,&gn,&gz);A+=ga;Z+=gz;nq=add(nq,gn);}
  float*q=O+(y*W+x)*4;q[0]=L0/S;q[1]=A/S;q[2]=Z/S;q[3]=(nq.x*.3f+nq.y*.5f+nq.z*.8f)/S;}
 f=fopen(a[2],"wb");fwrite(O,16,W*H,f);fclose(f);return 0;}

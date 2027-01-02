/* The light of the training ground, worked out for every small patch of it instead of for a camera: how much falls on each, straight from the lamps and the sun and after it has gone
   from wall to wall. The same tracer as the rooms behind the menus. cc -O3 -march=native -ffast-math -fopenmp light.c -lm -o /tmp/gr/light ; light scene.bin out.f32 spp */
#define main trace_main
#include "../rooms/trace.c"
#undef main
static float fall(V p,V n,uint32_t*s){/* everything that falls on a patch that looks along n */V x=add(p,mul(n,2e-3f));float R=0;
 if(C.sunE>0){V sd=nrm(add(v(C.sun[0],C.sun[1],C.sun[2]),mul(v(rf(s)-.5f,rf(s)-.5f,rf(s)-.5f),C.sunR)));float c=dot(n,sd);if(c>0){float t=1e9,a,b;if(hit(x,sd,&t,&a,&b,1)<0)R+=C.sunE*c;}}
 if(nl){float k=rf(s)*LA;int lo=0,hi=nl-1;while(lo<hi){int mm=(lo+hi)/2;if(LC[mm]<k)lo=mm+1;else hi=mm;}const Tri*q=&T[L[lo]];float a=sqrtf(rf(s)),b=rf(s);V y=add(q->a,add(mul(q->e1,1-a),mul(q->e2,a*b))),d=sub(y,x);float r2=dot(d,d),r=sqrtf(r2);d=mul(d,1/r);r2=fmaxf(r2,.01f);V ln=nrm(cross(q->e1,q->e2));float c=dot(n,d),cl=fabsf(dot(ln,d));if(c>0){float t=r*(1-1e-3f),u,w;if(hit(x,d,&t,&u,&w,1)<0)R+=fminf(M[q->m].emit*c*cl/r2*LA/3.14159f,C.clampv);}}
 SP0=0;float ga=0,gz=0;V gn;R+=trace(x,onb(n,rf(s),rf(s),1,0),s,&ga,&gn,&gz);return R;}
int main(int c,char**a){FILE*f=fopen(a[1],"rb");int S=atoi(a[3]),nq,np;if(fread(&nt,4,1,f)!=1||fread(&nm,4,1,f)!=1||fread(&nq,4,1,f)!=1||fread(&np,4,1,f)!=1||fread(&C,sizeof C,1,f)!=1)return 1;M=malloc(nm*sizeof(Mat));if(fread(M,sizeof(Mat),nm,f)!=(size_t)nm)return 1;T=malloc(nt*sizeof(Tri));
 for(int i=0;i<nt;i++){float q[9];int m;if(fread(q,4,9,f)!=9||fread(&m,4,1,f)!=1)return 1;V p0=v(q[0],q[1],q[2]);T[i].a=p0;T[i].e1=sub(v(q[3],q[4],q[5]),p0);T[i].e2=sub(v(q[6],q[7],q[8]),p0);T[i].n0=T[i].n1=T[i].n2=nrm(cross(T[i].e1,T[i].e2));T[i].m=m;}
 float*Q=malloc(nq*4*14),*P=malloc(np*12);if(fread(Q,56,nq,f)!=(size_t)nq||fread(P,12,np,f)!=(size_t)np)return 1;fclose(f);
 I=malloc(nt*4);N=malloc(sizeof(Node)*2*nt+64);for(int i=0;i<nt;i++)I[i]=i;nn=1;build(0,0,nt);L=malloc(nt*4);LC=malloc(nt*4);for(int i=0;i<nt;i++)if(M[T[i].m].emit>0&&!M[T[i].m].p0){V k=cross(T[i].e1,T[i].e2);LA+=.5f*sqrtf(dot(k,k));L[nl]=i;LC[nl++]=LA;}
 long tot=0;long*at=malloc((nq+1)*sizeof(long));for(int i=0;i<nq;i++){at[i]=tot;tot+=(long)(Q[i*14+12]*Q[i*14+13]);}at[nq]=tot;float*O=malloc((tot+np*6)*4);
#pragma omp parallel for schedule(dynamic,1)
 for(int i=0;i<nq;i++){float*q=Q+i*14;V o=v(q[0],q[1],q[2]),u=v(q[3],q[4],q[5]),w=v(q[6],q[7],q[8]),n=v(q[9],q[10],q[11]);int W=q[12],H=q[13];float lu=sqrtf(dot(u,u)),lw=sqrtf(dot(w,w)),iu=fminf(.25f,.012f/lu),iw=fminf(.25f,.012f/lw);
  for(int y=0;y<H;y++)for(int x=0;x<W;x++){uint32_t s=(uint32_t)((at[i]+y*W+x)*2654435761u+777);if(!s)s=1;for(int k=0;k<4;k++)rn(&s);double R=0;for(int k=0;k<S;k++){float a=(x+(rf(&s)-.5f)*.9f)/(W-1),b=(y+(rf(&s)-.5f)*.9f)/(H-1);a=fminf(1-iu,fmaxf(iu,a));b=fminf(1-iw,fmaxf(iw,b));R+=fall(add(o,add(mul(u,a),mul(w,b))),n,&s);}O[at[i]+y*W+x]=R/S;}}
 static const float D6[6][3]={{1,0,0},{-1,0,0},{0,1,0},{0,-1,0},{0,0,1},{0,0,-1}};
#pragma omp parallel for schedule(dynamic,4)
 for(int i=0;i<np*6;i++){uint32_t s=(uint32_t)(i*2654435761u+99);for(int k=0;k<4;k++)rn(&s);double R=0;const float*d=D6[i%6],*p=P+i/6*3;for(int k=0;k<S*8;k++)R+=fall(v(p[0],p[1],p[2]),v(d[0],d[1],d[2]),&s);O[tot+i]=R/(S*8);}
 f=fopen(a[2],"wb");fwrite(O,4,tot+np*6,f);fclose(f);return 0;}

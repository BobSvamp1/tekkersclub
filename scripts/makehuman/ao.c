#define main trace_main
#include "../rooms/trace.c"
#undef main
/* ao mesh.bin out.f32 rays far : nt, tris(9f), nv, pos+nrm(6f) -> thickness and how open every point is towards every direction: sixteen numbers (spherical harmonics up to the third order) */
static void sh(V d,float*o){float x=d.x,y=d.y,z=d.z;o[0]=.282095f;o[1]=.488603f*y;o[2]=.488603f*z;o[3]=.488603f*x;o[4]=1.092548f*x*y;o[5]=1.092548f*y*z;o[6]=.315392f*(3*z*z-1);o[7]=1.092548f*x*z;o[8]=.546274f*(x*x-y*y);o[9]=.590044f*y*(3*x*x-y*y);o[10]=2.890611f*x*y*z;o[11]=.457046f*y*(5*z*z-1);o[12]=.373176f*z*(5*z*z-3);o[13]=.457046f*x*(5*z*z-1);o[14]=1.445306f*z*(x*x-y*y);o[15]=.590044f*x*(x*x-3*y*y);}
int main(int c,char**a){FILE*f=fopen(a[1],"rb");int R=atoi(a[3]);float far=atof(a[4]);if(fread(&nt,4,1,f)!=1)return 1;T=calloc(nt,sizeof(Tri));for(int i=0;i<nt;i++){float q[9];if(fread(q,4,9,f)!=9)return 1;V p=v(q[0],q[1],q[2]);T[i].a=p;T[i].e1=sub(v(q[3],q[4],q[5]),p);T[i].e2=sub(v(q[6],q[7],q[8]),p);}
 I=malloc(nt*4);N=malloc(sizeof(Node)*2*nt+64);for(int i=0;i<nt;i++)I[i]=i;nn=1;build(0,0,nt);int nv;if(fread(&nv,4,1,f)!=1)return 1;float*P=malloc(nv*24),*O=calloc(nv,68);if(fread(P,24,nv,f)!=(size_t)nv)return 1;fclose(f);
 static const float W[4]={1,.90f,.66f,.38f};
#pragma omp parallel for schedule(dynamic,64)
 for(int i=0;i<nv;i++){float*q=P+i*6;V p=v(q[0],q[1],q[2]),n=nrm(v(q[3],q[4],q[5]));uint32_t s=i*2654435761u+99;for(int k=0;k<4;k++)rn(&s);V o=add(p,mul(n,5e-4f));float th=0,cf[16]={0},b[16];
  /* all round, evenly: a point on a surface sees nothing below it, but light that comes in flat must not flicker, so the ground side counts as open and is left to the cosine */
  for(int k=0;k<R;k++){float z=1-2*(k+rf(&s))/R,r=sqrtf(fmaxf(0,1-z*z)),h=6.2831853f*rf(&s);V d=v(r*cosf(h),z,r*sinf(h));float nd=dot(n,d);float vis=1;if(nd<0){d=sub(d,mul(n,2*nd));}{float t=far,u,w;if(hit(o,d,&t,&u,&w,0)>=0){float x=t/far;vis=x*x*.5f;}}if(nd<0)d=add(d,mul(n,2*nd));sh(d,b);for(int j=0;j<16;j++)cf[j]+=vis*b[j];}
  for(int k=0;k<96;k++){V e=mul(onb(n,rf(&s),rf(&s)*.5f,1,0),-1);float t=.03f,u,w;if(hit(sub(p,mul(n,6e-4f)),e,&t,&u,&w,0)>=0)th+=t;else th+=.03f;}
  float*z=O+i*17;z[0]=th/96;for(int j=0;j<16;j++)z[1+j]=cf[j]*12.566371f/R*W[j<1?0:j<4?1:j<9?2:3];}
 f=fopen(a[2],"wb");fwrite(O,68,nv,f);fclose(f);return 0;}

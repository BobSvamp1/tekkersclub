#include <math.h>
#include <stdlib.h>
#include <string.h>
typedef float F;
static F gx0,gy0,gz0,gs;static int nx,ny,nz,*hd=0,*nxt=0;
static void grid(const F*b,int nb,F s){gs=s;F m[3]={1e9,1e9,1e9},M[3]={-1e9,-1e9,-1e9};for(int i=0;i<nb;i++)for(int k=0;k<3;k++){m[k]=fminf(m[k],b[3*i+k]);M[k]=fmaxf(M[k],b[3*i+k]);}
 gx0=m[0]-2*s;gy0=m[1]-2*s;gz0=m[2]-2*s;nx=(M[0]-gx0)/s+3;ny=(M[1]-gy0)/s+3;nz=(M[2]-gz0)/s+3;free(hd);free(nxt);hd=malloc(4*nx*ny*nz);nxt=malloc(4*nb);memset(hd,-1,4*nx*ny*nz);
 for(int i=0;i<nb;i++){int c=((int)((b[3*i]-gx0)/s)*ny+(int)((b[3*i+1]-gy0)/s))*nz+(int)((b[3*i+2]-gz0)/s);nxt[i]=hd[c];hd[c]=i;}}
/* x: cloth points, w inverse mass, e/l/st: edges, rest length, stiffness; b,bn body points and normals */
void cloth(F*x,const F*w,int n,const int*e,const F*l,const F*st,int ne,const F*b,const F*bn,int nb,int steps,int iters,F grav,F gap,F damp){
 grid(b,nb,.03f);F*p=malloc(12*n);memcpy(p,x,12*n);F dt2=1.f/14400;
 for(int s=0;s<steps;s++){
  for(int i=0;i<n;i++)if(w[i]>0){for(int k=0;k<3;k++){F v=(x[3*i+k]-p[3*i+k])*damp;p[3*i+k]=x[3*i+k];x[3*i+k]+=v+(k==1?-grav*dt2:0);}}
  for(int it=0;it<iters;it++)for(int j0=0;j0<ne;j0++){int j=(it&1)?ne-1-j0:j0;int a=e[2*j],c=e[2*j+1];F wa=w[a],wc=w[c],ws=wa+wc;if(ws<=0)continue;F dx=x[3*c]-x[3*a],dy=x[3*c+1]-x[3*a+1],dz=x[3*c+2]-x[3*a+2],d=sqrtf(dx*dx+dy*dy+dz*dz)+1e-9f;F k=st[j];if(k<0){k=-k;if(d>l[j])continue;}F q=(d-l[j])/d*k/ws;x[3*a]+=dx*q*wa;x[3*a+1]+=dy*q*wa;x[3*a+2]+=dz*q*wa;x[3*c]-=dx*q*wc;x[3*c+1]-=dy*q*wc;x[3*c+2]-=dz*q*wc;}
  for(int i=0;i<n;i++)if(w[i]>0){int cx=(x[3*i]-gx0)/gs,cy=(x[3*i+1]-gy0)/gs,cz=(x[3*i+2]-gz0)/gs;F best=1e9;int bi=-1;
   for(int a=cx-1;a<=cx+1;a++)for(int c=cy-1;c<=cy+1;c++)for(int d=cz-1;d<=cz+1;d++){if(a<0||c<0||d<0||a>=nx||c>=ny||d>=nz)continue;for(int q=hd[(a*ny+c)*nz+d];q>=0;q=nxt[q]){F ax=x[3*i]-b[3*q],ay=x[3*i+1]-b[3*q+1],az=x[3*i+2]-b[3*q+2],r=ax*ax+ay*ay+az*az;if(r<best){best=r;bi=q;}}}
   if(bi<0)continue;const F*N=bn+3*bi,*B=b+3*bi;F d=(x[3*i]-B[0])*N[0]+(x[3*i+1]-B[1])*N[1]+(x[3*i+2]-B[2])*N[2];if(d<gap&&best<.0016f){F q=gap-d;for(int k=0;k<3;k++){x[3*i+k]+=N[k]*q;/* friction */p[3*i+k]+=(x[3*i+k]-p[3*i+k])*.35f;}}}
 }free(p);}
/* ambient occlusion: march rays through the occluder's triangles on a uniform grid */
static int tri(const F*o,const F*d,const F*a,const F*b,const F*c,F mx){F e1[3],e2[3],p[3],t[3],q[3];for(int k=0;k<3;k++){e1[k]=b[k]-a[k];e2[k]=c[k]-a[k];t[k]=o[k]-a[k];}
 p[0]=d[1]*e2[2]-d[2]*e2[1];p[1]=d[2]*e2[0]-d[0]*e2[2];p[2]=d[0]*e2[1]-d[1]*e2[0];F D=e1[0]*p[0]+e1[1]*p[1]+e1[2]*p[2];if(fabsf(D)<1e-12f)return 0;F u=(t[0]*p[0]+t[1]*p[1]+t[2]*p[2])/D;if(u<0||u>1)return 0;
 q[0]=t[1]*e1[2]-t[2]*e1[1];q[1]=t[2]*e1[0]-t[0]*e1[2];q[2]=t[0]*e1[1]-t[1]*e1[0];F v=(d[0]*q[0]+d[1]*q[1]+d[2]*q[2])/D;if(v<0||u+v>1)return 0;F h=(e2[0]*q[0]+e2[1]*q[1]+e2[2]*q[2])/D;return h>.002f&&h<mx;}
void ao(const F*P,const F*N,int n,const F*V,const int*T,int nt,int rays,F mx,F*out){F s=.025f;F m[3]={1e9,1e9,1e9},M[3]={-1e9,-1e9,-1e9};for(int i=0;i<nt*3;i++)for(int k=0;k<3;k++){F v=V[3*T[i]+k];m[k]=fminf(m[k],v);M[k]=fmaxf(M[k],v);}
 int X=(M[0]-m[0])/s+2,Y=(M[1]-m[1])/s+2,Z=(M[2]-m[2])/s+2,C=X*Y*Z;int*cnt=calloc(C+1,4),*lst=0;
 for(int pass=0;pass<2;pass++){for(int i=0;i<nt;i++){int lo[3],hi[3];for(int k=0;k<3;k++){F a=V[3*T[3*i]+k],b=V[3*T[3*i+1]+k],c=V[3*T[3*i+2]+k];lo[k]=(fminf(a,fminf(b,c))-m[k])/s;hi[k]=(fmaxf(a,fmaxf(b,c))-m[k])/s;}
   for(int a=lo[0];a<=hi[0];a++)for(int b=lo[1];b<=hi[1];b++)for(int c=lo[2];c<=hi[2];c++){int q=(a*Y+b)*Z+c;if(!pass)cnt[q+1]++;else lst[cnt[q]++]=i;}}
  if(!pass){for(int i=0;i<C;i++)cnt[i+1]+=cnt[i];lst=malloc(4*(cnt[C]+1));}else{for(int i=C;i>0;i--)cnt[i]=cnt[i-1];cnt[0]=0;}}
 for(int i=0;i<n;i++){const F*nn=N+3*i;F t1[3],up[3]={0,1,0};if(fabsf(nn[1])>.9f){up[0]=1;up[1]=0;}t1[0]=up[1]*nn[2]-up[2]*nn[1];t1[1]=up[2]*nn[0]-up[0]*nn[2];t1[2]=up[0]*nn[1]-up[1]*nn[0];F q=1/sqrtf(t1[0]*t1[0]+t1[1]*t1[1]+t1[2]*t1[2]);for(int k=0;k<3;k++)t1[k]*=q;F t2[3]={nn[1]*t1[2]-nn[2]*t1[1],nn[2]*t1[0]-nn[0]*t1[2],nn[0]*t1[1]-nn[1]*t1[0]};int hit=0;
  for(int r=0;r<rays;r++){F u=(r+.5f)/rays,ph=r*2.399963f+i*1.7f,sr=sqrtf(u),cz=sqrtf(1-u),d[3],o[3];for(int k=0;k<3;k++){d[k]=t1[k]*sr*cosf(ph)+t2[k]*sr*sinf(ph)+nn[k]*cz;o[k]=P[3*i+k]+nn[k]*.003f;}
   int h=0,last=-1;for(F t=0;t<mx&&!h;t+=s*.5f){int a=floorf((o[0]+d[0]*t-m[0])/s),b=floorf((o[1]+d[1]*t-m[1])/s),c=floorf((o[2]+d[2]*t-m[2])/s);if(a<0||b<0||c<0||a>=X||b>=Y||c>=Z)continue;int g=(a*Y+b)*Z+c;if(g==last)continue;last=g;for(int j=cnt[g];j<cnt[g+1];j++){const int*w=T+3*lst[j];if(tri(o,d,V+3*w[0],V+3*w[1],V+3*w[2],mx)){h=1;break;}}}hit+=h;}
  out[i]=1-(F)hit/rays;}
 free(cnt);free(lst);}
/* half-edge collapse with quadrics: vertices are only ever removed, so every attribute stays exact. lock: 1 never move, 2 only along other 2s */
typedef struct{double c;int a,b,s;}H;static H*hp;static int hn,hc;static void push(H h){if(hn==hc){hc=hc?hc*2:1<<16;hp=realloc(hp,hc*sizeof(H));}int i=hn++;while(i){int p=(i-1)/2;if(hp[p].c<=h.c)break;hp[i]=hp[p];i=p;}hp[i]=h;}
static H pop(void){H r=hp[0],l=hp[--hn];int i=0;for(;;){int c=2*i+1;if(c>=hn)break;if(c+1<hn&&hp[c+1].c<hp[c].c)c++;if(hp[c].c>=l.c)break;hp[i]=hp[c];i=c;}hp[i]=l;return r;}
int simp(const F*P,int n,int*T,int nt,const int*lock,const F*wt,const F*Nrm,int target){hn=0;double*Q=calloc(n*10,8);int*st=calloc(n,4),*dead=calloc(nt,4);int**vt=calloc(n,sizeof(int*)),*vn=calloc(n,4),*vc=calloc(n,4);
 #define ADD(v,t) {if(vn[v]==vc[v]){vc[v]=vc[v]?vc[v]*2:8;vt[v]=realloc(vt[v],4*vc[v]);}vt[v][vn[v]++]=t;}
 for(int i=0;i<nt;i++){const F*a=P+3*T[3*i],*b=P+3*T[3*i+1],*c=P+3*T[3*i+2];double u[3],v[3],N[3];for(int k=0;k<3;k++){u[k]=b[k]-a[k];v[k]=c[k]-a[k];}N[0]=u[1]*v[2]-u[2]*v[1];N[1]=u[2]*v[0]-u[0]*v[2];N[2]=u[0]*v[1]-u[1]*v[0];double L=sqrt(N[0]*N[0]+N[1]*N[1]+N[2]*N[2])+1e-20;for(int k=0;k<3;k++)N[k]/=L;double d=-(N[0]*a[0]+N[1]*a[1]+N[2]*a[2]),q[10]={N[0]*N[0],N[0]*N[1],N[0]*N[2],N[0]*d,N[1]*N[1],N[1]*N[2],N[1]*d,N[2]*N[2],N[2]*d,d*d};for(int j=0;j<3;j++){int w=T[3*i+j];for(int k=0;k<10;k++)Q[10*w+k]+=q[k]*L;ADD(w,i);}}
 #define COST(a,b) ({double*q1=Q+10*(a),*q2=Q+10*(b);const F*p=P+3*(b);double x=p[0],y=p[1],z=p[2],q[10];for(int k_=0;k_<10;k_++)q[k_]=q1[k_]+q2[k_];double e=q[0]*x*x+2*q[1]*x*y+2*q[2]*x*z+2*q[3]*x+q[4]*y*y+2*q[5]*y*z+2*q[6]*y+q[7]*z*z+2*q[8]*z+q[9];const F*pa=P+3*(a);double l=(pa[0]-x)*(pa[0]-x)+(pa[1]-y)*(pa[1]-y)+(pa[2]-z)*(pa[2]-z);double nd=1-(Nrm[3*(a)]*Nrm[3*(b)]+Nrm[3*(a)+1]*Nrm[3*(b)+1]+Nrm[3*(a)+2]*Nrm[3*(b)+2]);(fabs(e)+l*l*.02+l*l*nd*.6)*wt[a];})
 #define OK(a,b) (lock[a]==0||(lock[a]==2&&lock[b]>=1))
 for(int i=0;i<nt;i++)for(int j=0;j<3;j++){int a=T[3*i+j],b=T[3*i+(j+1)%3];if(OK(a,b))push((H){COST(a,b),a,b,0});if(OK(b,a))push((H){COST(b,a),b,a,0});}
 int live=nt;while(live>target&&hn){H h=pop();int a=h.a,b=h.b;if(st[a]<0||st[b]<0||h.s!=st[a]+st[b])continue;/* no flips, still neighbours, manifold */
  int nb=0,bad=0,shared=0;for(int i=0;i<vn[a];i++){int t=vt[a][i];if(dead[t])continue;int*w=T+3*t;if(w[0]==b||w[1]==b||w[2]==b){shared++;continue;}double o[3][3],m[3][3];for(int k=0;k<3;k++)for(int c=0;c<3;c++){o[k][c]=P[3*w[k]+c];m[k][c]=P[3*(w[k]==a?b:w[k])+c];}double A[3],B[3];
   #define CR(R,X) {double u0=X[1][0]-X[0][0],u1=X[1][1]-X[0][1],u2=X[1][2]-X[0][2],v0=X[2][0]-X[0][0],v1=X[2][1]-X[0][1],v2=X[2][2]-X[0][2];R[0]=u1*v2-u2*v1;R[1]=u2*v0-u0*v2;R[2]=u0*v1-u1*v0;}
   CR(A,o)CR(B,m)double la=sqrt(A[0]*A[0]+A[1]*A[1]+A[2]*A[2]),lb=sqrt(B[0]*B[0]+B[1]*B[1]+B[2]*B[2]);if(A[0]*B[0]+A[1]*B[1]+A[2]*B[2]<.35*la*lb||lb<1e-10){bad=1;break;}}
  if(bad||!shared||(lock[a]==2&&shared>1))continue;/* link condition: a and b may only share the corners of the triangles that vanish */{int seen[64],c=0;for(int i=0;i<vn[a];i++){int t=vt[a][i];if(dead[t])continue;for(int j=0;j<3;j++){int v=T[3*t+j];if(v==a||v==b)continue;int f=0;for(int q=0;q<c&&!f;q++)f=seen[q]==v;if(f)continue;for(int i2=0;i2<vn[b]&&!f;i2++){int t2=vt[b][i2];if(dead[t2])continue;for(int j2=0;j2<3;j2++)if(T[3*t2+j2]==v){f=1;break;}}if(f&&c<64)seen[c++]=v;}}if(c>shared)continue;}
  for(int k=0;k<10;k++)Q[10*b+k]+=Q[10*a+k];for(int i=0;i<vn[a];i++){int t=vt[a][i];if(dead[t])continue;int*w=T+3*t;if(w[0]==b||w[1]==b||w[2]==b){dead[t]=1;live--;continue;}for(int j=0;j<3;j++)if(w[j]==a)w[j]=b;ADD(b,t);}st[a]=-1;st[b]++;
  /* fresh costs around b */for(int i=0;i<vn[b];i++){int t=vt[b][i];if(dead[t])continue;for(int j=0;j<3;j++){int v=T[3*t+j];if(v==b)continue;if(OK(b,v))push((H){COST(b,v),b,v,st[b]+st[v]});if(OK(v,b))push((H){COST(v,b),v,b,st[b]+st[v]});}}}
 int m=0;for(int i=0;i<nt;i++)if(!dead[i]){T[3*m]=T[3*i];T[3*m+1]=T[3*i+1];T[3*m+2]=T[3*i+2];m++;}
 for(int i=0;i<n;i++)free(vt[i]);free(vt);free(vn);free(vc);free(Q);free(st);free(dead);return m;}

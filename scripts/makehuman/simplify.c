/* fewer triangles, the same shape: the edge whose loss is seen the least goes first (quadric errors, half edges, so every point left is one of the old ones, with its chart, bones and weights).
   All the men at once: one set of triangles has to do for all of them.
   in: n nt M nb nlev, then M*n*3 f pos, n i place, n f weight, nt*3 i, nlev i targets. out: for every level nt i, nt*3 i */
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <math.h>
typedef struct{double a[10];}Q;typedef struct{float c;int a,b,s;}H;
static int n,nt,M,np,nl;static float*P,*W;static int*pl,*T,*alive,*stamp;static Q*q;static H*h;static int hn,hc;
static int**vt,*vc,*vm;static char*bo;
static void push(H x){if(hn==hc){hc=hc*2+64;h=realloc(h,hc*sizeof(H));}int i=hn++;while(i){int p=(i-1)/2;if(h[p].c<=x.c)break;h[i]=h[p];i=p;}h[i]=x;}
static H pop(){H r=h[0],x=h[--hn];int i=0;for(;;){int c=2*i+1;if(c>=hn)break;if(c+1<hn&&h[c+1].c<h[c].c)c++;if(h[c].c>=x.c)break;h[i]=h[c];i=c;}h[i]=x;return r;}
static float*pp;/* M*np*3 */
static void plane(Q*o,double a,double b,double c,double d,double w){double k[4]={a,b,c,d};int t=0;for(int i=0;i<4;i++)for(int j=i;j<4;j++)o->a[t++]+=w*k[i]*k[j];}
static double ev(Q*o,float*p){double x=p[0],y=p[1],z=p[2],*a=o->a;return a[0]*x*x+2*a[1]*x*y+2*a[2]*x*z+2*a[3]*x+a[4]*y*y+2*a[5]*y*z+2*a[6]*y+a[7]*z*z+2*a[8]*z+a[9];}
static void add(int p,int t){if(vc[p]==vm[p]){vm[p]=vm[p]*2+8;vt[p]=realloc(vt[p],vm[p]*4);}vt[p][vc[p]++]=t;}
static void clean(int p){int k=0;for(int i=0;i<vc[p];i++)if(alive[vt[p][i]])vt[p][k++]=vt[p][i];vc[p]=k;}
static void nrm3(float*a,float*b,float*c,double*o){double x1=b[0]-a[0],y1=b[1]-a[1],z1=b[2]-a[2],x2=c[0]-a[0],y2=c[1]-a[1],z2=c[2]-a[2];o[0]=y1*z2-z1*y2;o[1]=z1*x2-x1*z2;o[2]=x1*y2-y1*x2;}
static int edgeCount(int a,int b){int c=0;for(int i=0;i<vc[a];i++){int t=vt[a][i];if(!alive[t])continue;for(int k=0;k<3;k++)if(pl[T[t*3+k]]==b){c++;break;}}return c;}
static double cost(int a,int b){double e=0;for(int m=0;m<M;m++){e+=ev(&q[m*np+a],pp+(m*np+b)*3);}return e<0?0:e;}
static int ok(int a,int b,int*vf,int*vto,int*nv){clean(a);clean(b);int ec=edgeCount(a,b);if(!ec||ec>2)return 0;if(bo[a]&&ec!=1)return 0;if(bo[a]&&!bo[b])return 0;
 /* every chart corner at a needs one at b it shares a triangle with */*nv=0;for(int i=0;i<vc[a];i++){int t=vt[a][i],va=-1,vb=-1;for(int k=0;k<3;k++){int v=T[t*3+k];if(pl[v]==a)va=v;else if(pl[v]==b)vb=v;}int j=0;for(;j<*nv;j++)if(vf[j]==va)break;if(j==*nv){if(*nv>=30)return 0;vf[j]=va;vto[j]=-1;(*nv)++;}if(vb>=0){if(vto[j]>=0&&vto[j]!=vb)return 0;vto[j]=vb;}}
 for(int j=0;j<*nv;j++)if(vto[j]<0)return 0;
 /* neighbours in common: no folding together */int cm=0;for(int i=0;i<vc[a];i++){int t=vt[a][i];for(int k=0;k<3;k++){int v=pl[T[t*3+k]];if(v==a||v==b)continue;int seen=0;for(int i2=0;i2<i&&!seen;i2++)for(int k2=0;k2<3;k2++)if(pl[T[vt[a][i2]*3+k2]]==v)seen=1;if(seen)continue;if(edgeCount(b,v))cm++;}}if(cm!=ec)return 0;
 for(int i=0;i<vc[a];i++){int t=vt[a][i],hb=0;int c[3];for(int k=0;k<3;k++){c[k]=pl[T[t*3+k]];if(c[k]==b)hb=1;}if(hb)continue;for(int m=0;m<M;m++){double o[3],w[3];float*g=pp+m*np*3;nrm3(g+c[0]*3,g+c[1]*3,g+c[2]*3,o);int d[3]={c[0]==a?b:c[0],c[1]==a?b:c[1],c[2]==a?b:c[2]};nrm3(g+d[0]*3,g+d[1]*3,g+d[2]*3,w);double l=sqrt((o[0]*o[0]+o[1]*o[1]+o[2]*o[2])*(w[0]*w[0]+w[1]*w[1]+w[2]*w[2]));if(l>1e-18&&o[0]*w[0]+o[1]*w[1]+o[2]*w[2]<.25*l)return 0;if(w[0]*w[0]+w[1]*w[1]+w[2]*w[2]<1e-20)return 0;}}
 return 1;}
static void offer(int a,int b){double c=cost(a,b);H x={(float)c,a,b,stamp[a]+stamp[b]*0};x.s=stamp[a];push(x);}
int main(int c,char**v){FILE*f=fopen(v[1],"rb");int hd[5];if(fread(hd,4,5,f)!=5)return 1;n=hd[0];nt=hd[1];M=hd[2];np=hd[3];nl=hd[4];P=malloc((size_t)M*n*12);pl=malloc(n*4);W=malloc(n*4);T=malloc(nt*12);int*lv=malloc(nl*4);if(fread(P,12,(size_t)M*n,f)!=(size_t)M*n||fread(pl,4,n,f)!=(size_t)n||fread(W,4,n,f)!=(size_t)n||fread(T,12,nt,f)!=(size_t)nt||fread(lv,4,nl,f)!=(size_t)nl)return 1;fclose(f);
 pp=calloc((size_t)M*np*3,4);float*pw=calloc(np,4);for(int i=0;i<n;i++){pw[pl[i]]=W[i];for(int m=0;m<M;m++)memcpy(pp+(m*np+pl[i])*3,P+((size_t)m*n+i)*3,12);}
 q=calloc((size_t)M*np,sizeof(Q));vt=calloc(np,sizeof(int*));vc=calloc(np,4);vm=calloc(np,4);alive=malloc(nt*4);stamp=calloc(np,4);bo=calloc(np,1);int left=nt;
 for(int t=0;t<nt;t++){int a=pl[T[t*3]],b=pl[T[t*3+1]],d=pl[T[t*3+2]];alive[t]=!(a==b||b==d||a==d);if(!alive[t]){left--;continue;}add(a,t);add(b,t);add(d,t);}
 for(int t=0;t<nt;t++)if(alive[t]){int i[3]={pl[T[t*3]],pl[T[t*3+1]],pl[T[t*3+2]]};for(int m=0;m<M;m++){double o[3];float*g=pp+m*np*3;nrm3(g+i[0]*3,g+i[1]*3,g+i[2]*3,o);double l=sqrt(o[0]*o[0]+o[1]*o[1]+o[2]*o[2])+1e-20;for(int k=0;k<3;k++)o[k]/=l;double d=-(o[0]*g[i[0]*3]+o[1]*g[i[0]*3+1]+o[2]*g[i[0]*3+2]);for(int k=0;k<3;k++)plane(&q[m*np+i[k]],o[0],o[1],o[2],d,l*.5*pw[i[k]]);
   /* an edge with nothing on the other side, or where the chart is cut, holds its line */for(int k=0;k<3;k++){int a=i[k],b=i[(k+1)%3],ec=edgeCount(a,b),sm=0;if(ec==2){/* is it a cut in the chart */int va=T[t*3+k],vb=T[t*3+(k+1)%3];sm=1;for(int j=0;j<vc[a]&&sm;j++){int u=vt[a][j];if(u==t)continue;int ha=0,hb=0;for(int z=0;z<3;z++){ha|=T[u*3+z]==va;hb|=T[u*3+z]==vb;}if(ha&&hb)sm=0;}}if(ec==1||sm){if(ec==1)bo[a]=bo[b]=1;float*A=g+a*3,*B=g+b*3;double e[3]={B[0]-A[0],B[1]-A[1],B[2]-A[2]},L=sqrt(e[0]*e[0]+e[1]*e[1]+e[2]*e[2])+1e-12;double r[3]={(e[1]*o[2]-e[2]*o[1])/L,(e[2]*o[0]-e[0]*o[2])/L,(e[0]*o[1]-e[1]*o[0])/L};double D=-(r[0]*A[0]+r[1]*A[1]+r[2]*A[2]),w=L*L*(ec==1?3.:1.5);plane(&q[m*np+a],r[0],r[1],r[2],D,w*pw[a]);plane(&q[m*np+b],r[0],r[1],r[2],D,w*pw[b]);}}}}
 for(int t=0;t<nt;t++)if(alive[t])for(int k=0;k<3;k++){int a=pl[T[t*3+k]],b=pl[T[t*3+(k+1)%3]];offer(a,b);offer(b,a);}
 f=fopen(v[2],"wb");for(int L=0;L<nl;L++){while(left>lv[L]&&hn){H x=pop();if(x.s!=stamp[x.a]||stamp[x.a]<0||stamp[x.b]<0)continue;int vf[32],vto[32],k;if(!ok(x.a,x.b,vf,vto,&k))continue;int a=x.a,b=x.b;
   for(int m=0;m<M;m++)for(int j=0;j<10;j++)q[m*np+b].a[j]+=q[m*np+a].a[j];
   for(int i=0;i<vc[a];i++){int t=vt[a][i],hb=0;for(int z=0;z<3;z++)hb|=pl[T[t*3+z]]==b;if(hb){alive[t]=0;left--;continue;}for(int z=0;z<3;z++)if(pl[T[t*3+z]]==a)for(int j=0;j<k;j++)if(vf[j]==T[t*3+z]){T[t*3+z]=vto[j];break;}add(b,t);}
   stamp[a]=-1;vc[a]=0;clean(b);stamp[b]++;for(int i=0;i<vc[b];i++)for(int z=0;z<3;z++){int o=pl[T[vt[b][i]*3+z]];if(o==b)continue;offer(b,o);offer(o,b);}}
  int k=0;for(int t=0;t<nt;t++)k+=alive[t]!=0;fwrite(&k,4,1,f);for(int t=0;t<nt;t++)if(alive[t])fwrite(T+t*3,4,3,f);}
 fclose(f);return 0;}

/* what lies under every dot of the picture. in: nt nc W H, then nt times three corners of (u,v,nc numbers). out: W*H*(nc+1) floats, the last one 1 where there is something. Dots just outside an island get what is nearest */
#include <stdio.h>
#include <stdlib.h>
#include <math.h>
#include <string.h>
int main(int c,char**a){FILE*f=fopen(a[1],"rb");int nt,nc,W,H;if(fread(&nt,4,1,f)!=1||fread(&nc,4,1,f)!=1||fread(&W,4,1,f)!=1||fread(&H,4,1,f)!=1)return 1;int s=nc+2;float*T=malloc((size_t)nt*3*s*4);if(fread(T,4,(size_t)nt*3*s,f)!=(size_t)nt*3*s)return 1;fclose(f);int m=nc+1;float*O=calloc((size_t)W*H*m,4);
 for(int t=0;t<nt;t++){float*A=T+(size_t)t*3*s,*B=A+s,*C=B+s;float ax=A[0]*W-.5f,ay=A[1]*H-.5f,bx=B[0]*W-.5f,by=B[1]*H-.5f,cx=C[0]*W-.5f,cy=C[1]*H-.5f;float d=(bx-ax)*(cy-ay)-(cx-ax)*(by-ay);if(fabsf(d)<1e-9f)continue;
  int x0=ceilf(fminf(ax,fminf(bx,cx))-.01f),x1=floorf(fmaxf(ax,fmaxf(bx,cx))+.01f),y0=ceilf(fminf(ay,fminf(by,cy))-.01f),y1=floorf(fmaxf(ay,fmaxf(by,cy))+.01f);if(x0<0)x0=0;if(y0<0)y0=0;if(x1>=W)x1=W-1;if(y1>=H)y1=H-1;
  for(int y=y0;y<=y1;y++)for(int x=x0;x<=x1;x++){float v=((x-ax)*(cy-ay)-(cx-ax)*(y-ay))/d,w=((bx-ax)*(y-ay)-(x-ax)*(by-ay))/d,u=1-v-w;if(u<-.002f||v<-.002f||w<-.002f)continue;float*o=O+((size_t)y*W+x)*m;for(int k=0;k<nc;k++)o[k]=u*A[2+k]+v*B[2+k]+w*C[2+k];o[nc]=1;}}
 for(int r=0;r<10;r++){float*Q=malloc((size_t)W*H*m*4);memcpy(Q,O,(size_t)W*H*m*4);for(int y=0;y<H;y++)for(int x=0;x<W;x++){float*o=Q+((size_t)y*W+x)*m;if(o[nc]>0)continue;float n=0,z[64]={0};for(int j=-1;j<2;j++)for(int i=-1;i<2;i++){int X=x+i,Y=y+j;if(X<0||Y<0||X>=W||Y>=H)continue;float*p=O+((size_t)Y*W+X)*m;if(p[nc]<=0)continue;n++;for(int k=0;k<nc;k++)z[k]+=p[k];}if(n>0){for(int k=0;k<nc;k++)o[k]=z[k]/n;o[nc]=.5f;}}free(O);O=Q;}
 f=fopen(a[2],"wb");fwrite(O,4,(size_t)W*H*m,f);fclose(f);return 0;}

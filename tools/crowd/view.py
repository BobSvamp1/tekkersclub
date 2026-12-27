# quick look at meshes: python3 view.py out.png file.npz [yaw,...] cx cy cz span
import numpy as np,sys,cv2
def normals(P,T):
  N=np.zeros_like(P);n=np.cross(P[T[:,1]]-P[T[:,0]],P[T[:,2]]-P[T[:,0]])
  for i in range(3):np.add.at(N,T[:,i],n)
  return N/(np.linalg.norm(N,axis=1,keepdims=True)+1e-12)
import ctypes,os,subprocess
C=r'''
#include <math.h>
void ras(const float*p,const float*n,const float*c,const int*t,int nt,int W,int H,float*z,float*o){
 for(int k=0;k<nt;k++){const int*q=t+3*k;const float*a=p+3*q[0],*b=p+3*q[1],*d=p+3*q[2];
  float ar=(b[0]-a[0])*(d[1]-a[1])-(d[0]-a[0])*(b[1]-a[1]);if(fabsf(ar)<1e-9)continue;
  int x0=fmaxf(0,floorf(fminf(a[0],fminf(b[0],d[0])))),x1=fminf(W-1,ceilf(fmaxf(a[0],fmaxf(b[0],d[0])))),y0=fmaxf(0,floorf(fminf(a[1],fminf(b[1],d[1])))),y1=fminf(H-1,ceilf(fmaxf(a[1],fmaxf(b[1],d[1]))));
  for(int y=y0;y<=y1;y++)for(int x=x0;x<=x1;x++){float px=x+.5f,py=y+.5f;float u=((b[0]-px)*(d[1]-py)-(d[0]-px)*(b[1]-py))/ar,v=((d[0]-px)*(a[1]-py)-(a[0]-px)*(d[1]-py))/ar,w=1-u-v;if(u<0||v<0||w<0)continue;
   float zz=u*a[2]+v*b[2]+w*d[2];int i=y*W+x;if(zz<=z[i])continue;z[i]=zz;for(int j=0;j<3;j++){o[i*6+j]=u*n[3*q[0]+j]+v*n[3*q[1]+j]+w*n[3*q[2]+j];o[i*6+3+j]=u*c[3*q[0]+j]+v*c[3*q[1]+j]+w*c[3*q[2]+j];}}}}
'''
if not os.path.exists('/tmp/ras.so'):
  open('/tmp/ras.c','w').write(C);subprocess.check_call('gcc -O3 -ffast-math -shared -fPIC /tmp/ras.c -o /tmp/ras.so -lm',shell=True)
L=ctypes.CDLL('/tmp/ras.so')
def shot(P,T,yaw,c=(0,.92,0),span=2.0,H=900,W=None,col=None,N=None):
  W=W or int(H*.62);s=2;H*=s;W*=s;N=normals(P,T) if N is None else N;cs,sn=np.cos(yaw),np.sin(yaw);R=np.array([[cs,0,-sn],[0,1,0],[sn,0,cs]])
  Q=(P-np.array(c))@R.T;n=(N@R.T).astype(np.float32);k=H/span;p=np.stack([W/2+Q[:,0]*k,H/2-Q[:,1]*k,Q[:,2]],1).astype(np.float32)
  col=np.full((len(P),3),.72,np.float32) if col is None else col.astype(np.float32);z=np.full(W*H,-1e9,np.float32);o=np.zeros(W*H*6,np.float32);T=np.ascontiguousarray(T.astype(np.int32));f=lambda a:np.ascontiguousarray(a).ctypes.data_as(ctypes.c_void_p)
  p=np.ascontiguousarray(p);n=np.ascontiguousarray(n);col=np.ascontiguousarray(col)
  L.ras(f(p),f(n),f(col),f(T),len(T),W,H,f(z),f(o));o=o.reshape(H,W,6);nn=o[...,:3];nn=nn/(np.linalg.norm(nn,axis=-1,keepdims=True)+1e-9)
  l1=np.clip(nn@np.array([-.45,.6,.66]),0,1);l2=np.clip(nn@np.array([.8,.1,.55]),0,1);i=(.16+.78*l1+.2*l2)[...,None]*o[...,3:];m=(z.reshape(H,W)>-1e8)[...,None];im=np.where(m,np.clip(i,0,1)**.8,.13)
  return cv2.resize((im[...,::-1]*255).astype(np.uint8),(W//s,H//s),interpolation=cv2.INTER_AREA)
if __name__=='__main__':
  d=np.load(sys.argv[2]);ys=[float(x) for x in sys.argv[3].split(',')];a=[float(x) for x in sys.argv[4:]] or [0,.92,0,2.0]
  cv2.imwrite(sys.argv[1],np.hstack([shot(d['P'],d['T'],y,a[:3],a[3],col=d['C'] if 'C' in d else None) for y in ys]))

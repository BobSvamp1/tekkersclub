import numpy as np,cv2,time
from scipy.spatial import cKDTree
from scipy.ndimage import gaussian_filter as gf
from geo import *
uv=np.frombuffer(S[:,12:16].tobytes(),'<u2').reshape(n,2)/32767.
U0,U1,V0,V1=.20,.80,.16,.84;WD,HT=1024,1280
f=F[(M[F]==1).all(1)]
# smooth normals
N=np.zeros((n,3));t=P[f];fn=np.cross(t[:,1]-t[:,0],t[:,2]-t[:,0])
for k in range(3):np.add.at(N,W[f[:,k]],fn)
N=N[W];N/=np.linalg.norm(N,axis=1,keepdims=True)+1e-12
def raster(u0,u1,v0,v1,w,h,attrs):
    A=np.concatenate(attrs,1);out=np.zeros((h,w,A.shape[1]),np.float32);z=np.full((h,w),-9.,np.float32)
    X=(uv[:,0]-u0)/(u1-u0)*w-.5;Y=(uv[:,1]-v0)/(v1-v0)*h-.5
    for tr in f:
        x,y=X[tr],Y[tr]
        if np.ptp(uv[tr,0])>.3:continue
        a,b=max(0,int(np.floor(x.min()))),min(w-1,int(np.ceil(x.max())));c,d=max(0,int(np.floor(y.min()))),min(h-1,int(np.ceil(y.max())))
        if a>b or c>d:continue
        gx,gy=np.meshgrid(np.arange(a,b+1),np.arange(c,d+1));D=(y[1]-y[2])*(x[0]-x[2])+(x[2]-x[1])*(y[0]-y[2])
        if abs(D)<1e-9:continue
        l0=((y[1]-y[2])*(gx-x[2])+(x[2]-x[1])*(gy-y[2]))/D;l1=((y[2]-y[0])*(gx-x[2])+(x[0]-x[2])*(gy-y[2]))/D;l2=1-l0-l1
        m=(l0>-.02)&(l1>-.02)&(l2>-.02)
        if not m.any():continue
        q=l0[...,None]*A[tr[0]]+l1[...,None]*A[tr[1]]+l2[...,None]*A[tr[2]]
        zz=q[...,2];m&=zz>z[c:d+1,a:b+1];out[c:d+1,a:b+1][m]=q[m];z[c:d+1,a:b+1][m]=zz[m]
    return out,z>-8
if __name__=='__main__':
    t0=time.time();cr=C[:,0:1]/255.;cg=C[:,1:2]/255.
    o,m=raster(U0,U1,V0,V1,WD,HT,[P,N,A[:,3:4],cr,cg]);print(time.time()-t0,m.mean());np.savez_compressed('win.npz',P=o[...,:3],N=o[...,3:6],ao=o[...,6],cr=o[...,7],cg=o[...,8],m=m)
    cv2.imwrite('w.png',np.concatenate([(o[...,3:6][...,::-1]*.5+.5)*255,np.repeat(o[...,6:7],3,2)*255,np.concatenate([o[...,7:9],m[...,None]],2)*255],1))

import sys,os;sys.path.insert(0,'/home/claude/body');os.chdir('/home/claude/body')
import numpy as np,cv2,ctypes
from kit import *
from scipy.interpolate import LinearNDInterpolator,NearestNDInterpolator
from scipy.ndimage import gaussian_filter as gf
K=np.load('kit.npz');bind=list(zip(K['bR'],K['bp']));D=np.load('/home/claude/ref/shirt.npz');x,t,x0,w=D['x'],D['t'],D['x0'],D['w']
xs=lap(x,t,150,.5);ns=normals(xs,t);nn=normals(lap(x,t,1,.3),t)
def grad(f,wrap=None):
  a,b,c=xs[t[:,0]],xs[t[:,1]],xs[t[:,2]];e1,e2=b-a,c-a;d1,d2=f[t[:,1]]-f[t[:,0]],f[t[:,2]]-f[t[:,0]]
  if wrap:d1,d2=[(d+wrap/2)%wrap-wrap/2 for d in(d1,d2)]
  N=np.cross(e1,e2);A=np.linalg.norm(N,axis=1,keepdims=True)+1e-15;g=(np.cross(e2,N)*d1[:,None]+np.cross(N,e1)*d2[:,None])/A**2;o=np.zeros_like(xs)
  for k in range(3):
    for j in range(3):o[:,j]+=np.bincount(t[:,k],(g*A)[:,j],len(xs))
  o-=ns*(o*ns).sum(1,keepdims=True);return o/(np.linalg.norm(o,axis=1,keepdims=True)+1e-9)
def slope(f,w=None):return -(nn*grad(f,w)).sum(1)/np.maximum((nn*ns).sum(1),.3)
aoo=np.zeros(len(x),np.float32);L.ao(f(f32(x)),f(f32(nn)),len(x),f(f32(x)),f(i32(t)),len(t),128,ctypes.c_float(.05),f(aoo));print('ao',aoo.min(),aoo.mean())
h=((x-xs)*ns).sum(1);aoo=np.clip(aoo,0,1);print('h',h.std())
s,ax=tube(x0,bind,(4,7),.05);rad=np.linalg.norm(x0-ax,axis=1);armw=w[:,4:10].sum(1);s=np.where((np.abs(x0[:,0])>.17)|(rad<.10),s,-1.);s=np.where((s>.02)&(armw<.30),-1.,s);print('arm',(s>.02).sum());TW=2*np.pi
def chart(u,v,vals,W,H,keep):
  """u wraps"""
  u,v,vals=u[keep]%1,v[keep],vals[keep];P=np.concatenate([np.stack([u+k,v],1) for k in(-1,0,1)]);V=np.concatenate([vals]*3);m=(P[:,0]>-.15)&(P[:,0]<1.15);P,V=P[m],V[m]
  gx,gy=np.meshgrid((np.arange(W)+.5)/W,(np.arange(H)+.5)/H);q=np.stack([gx.ravel(),gy.ravel()],1);sc=np.array([1.,.7]);o=LinearNDInterpolator(P*sc,V)(q*sc);b=np.isnan(o[:,0]);o[b]=NearestNDInterpolator(P*sc,V)(q[b]*sc);o=o.reshape(H,W,-1)
  return np.stack([gf(o[...,k],(1.3,1.3),mode=('nearest','wrap')) for k in range(o.shape[2])],-1)
th=np.arctan2(x0[:,0],x0[:,2]);uu=np.arctan2(-x0[:,2]/.125,x0[:,0]/.19)/TW;A=chart(uu,(1.55-x0[:,1])/.72,np.stack([slope(th,TW),slope(-x0[:,1]),aoo],1),1024,768,s<.06)
B=[]
for k in(4,7):
  R,pt=bind[k];q=x0-ax;ph=np.arctan2(q@R[:,2],q@R[:,0]);side=np.sign(x0[:,0])==np.sign(pt[0]);print(k,'pt',pt.round(5).tolist(),'R',R.round(5).tolist())
  B.append(chart(ph/TW+.5,(s+.05)/.27,np.stack([slope(ph,TW),slope(s),aoo],1),512,256,side&(s>-.06)))
M=np.concatenate([A,np.concatenate(B,1)],0);print('slopes',np.abs(M[...,:2]).mean(),np.percentile(np.abs(M[...,:2]),99))
M[...,2]=gf(M[...,2],1.);o=np.stack([M[...,2]*255,np.clip(M[...,1]*.5+.5,0,1)*255,np.clip(M[...,0]*.5+.5,0,1)*255],-1);cv2.imwrite('/home/claude/ref/cloth.png',np.clip(o+.5,0,255).astype(np.uint8))
from PIL import Image;Image.open('/home/claude/ref/cloth.png').save('/home/claude/tekkersclub/public/models/cloth.webp',quality=88,method=6);print(os.path.getsize('/home/claude/tekkersclub/public/models/cloth.webp'))

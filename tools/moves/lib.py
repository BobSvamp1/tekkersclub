import json,sys
from ret import *
def m2q(M):
  t=np.empty(M.shape[:-2]+(4,));m=M;tr=m[...,0,0]+m[...,1,1]+m[...,2,2]
  c=np.stack([1+tr,1+m[...,0,0]-m[...,1,1]-m[...,2,2],1-m[...,0,0]+m[...,1,1]-m[...,2,2],1-m[...,0,0]-m[...,1,1]+m[...,2,2]],-1);i=c.argmax(-1);w=np.sqrt(np.maximum(c,1e-12))
  A=np.stack([np.stack([c[...,0],m[...,2,1]-m[...,1,2],m[...,0,2]-m[...,2,0],m[...,1,0]-m[...,0,1]],-1),np.stack([m[...,2,1]-m[...,1,2],c[...,1],m[...,0,1]+m[...,1,0],m[...,0,2]+m[...,2,0]],-1),np.stack([m[...,0,2]-m[...,2,0],m[...,0,1]+m[...,1,0],c[...,2],m[...,1,2]+m[...,2,1]],-1),np.stack([m[...,1,0]-m[...,0,1],m[...,0,2]+m[...,2,0],m[...,1,2]+m[...,2,1],c[...,3]],-1)],-2)
  q=np.take_along_axis(A,i[...,None,None],-2)[...,0,:];q=q/np.linalg.norm(q,axis=-1,keepdims=True);return q[...,[1,2,3,0]] # x y z w
def q2m(q):
  x,y,z,w=np.moveaxis(q,-1,0);return np.stack([np.stack([1-2*(y*y+z*z),2*(x*y-z*w),2*(x*z+y*w)],-1),np.stack([2*(x*y+z*w),1-2*(x*x+z*z),2*(y*z-x*w)],-1),np.stack([2*(x*z-y*w),2*(y*z+x*w),1-2*(x*x+y*y)],-1)],-2)
def cont(q):
  q=q.copy()
  for t in range(1,len(q)):
    d=(q[t]*q[t-1]).sum(-1)<0;q[t][d]*=-1
  return q
def smooth(q,s):
  if s<=0:return q
  from scipy.ndimage import gaussian_filter1d
  q=gaussian_filter1d(q,s,axis=0,mode='nearest');return q/np.linalg.norm(q,axis=-1,keepdims=True)
def samp(a,t):
  i=np.clip(np.floor(t).astype(int),0,len(a)-2);f=(t-i).reshape((-1,)+(1,)*(a.ndim-1));return a[i]*(1-f)+a[i+1]*f
Ry=lambda h:np.array([[np.cos(h),0,np.sin(h)],[0,1,0],[-np.sin(h),0,np.cos(h)]])
def base(n,head,s=1.5):
  """head: 'move' faces the direction of travel, 'face' the average direction of the chest, or an angle"""
  Q,hip,ft,toe=retarget(n);q=smooth(cont(m2q(Q)),s);M=q2m(q);return M,hip,ft
def ankles(M,y):p=fk(M,y);return p
def loop(n,dirn='move',a=0,b=1e9,N=32,which=0,mirror=False,cyc=1):
  M,hip,ft=base(n,dirn);i0,i1=int(a*120),int(min(len(M),b*120));M,hip=M[i0:i1],hip[i0:i1];ft={k:v[i0:i1] for k,v in ft.items()}
  v=(hip[-1]-hip[0])[[0,2]];face=M[:,1]@np.array([0,0,1.]);fa=np.arctan2(face[:,0].mean(),face[:,2].mean());h=np.arctan2(v[0],v[1]) if dirn=='move' else np.arctan2(-v[0],-v[1]) if dirn=='back' else fa
  R=Ry(-h);M=R@M;hip=hip@R.T;ft={k:x@R.T for k,x in ft.items()}
  ax=2 if dirn in('move','back') else 0
  vel=np.gradient(hip[:,ax])*120;d=(ft['L'][:,ax]-hip[:,ax])*np.sign(vel.mean());d=d-(0 if ax==2 else (d.max()+d.min())/2);low=ft['L'][:,1]<np.percentile(ft['L'][:,1],60 if ax==0 else 45)
  z=[t for t in range(1,len(d)) if d[t-1]>0>=d[t] and low[t]];zz=[z[0]] if z else []
  for t in z:
    if t-zz[-1]>30:zz.append(t)
  assert len(zz)>which+cyc,(n,zz);t0,t1=zz[which],zz[which+cyc];T=t1-t0;L=abs(hip[t1,ax]-hip[t0,ax])
  q=cont(m2q(M));t=t0+np.arange(N)/N*T;out=samp(q,t)
  # close the loop: spread the difference between the ends over the whole cycle
  end=samp(q,np.array([float(t1)]))[0];st=out[0];end=np.where(((end*st).sum(-1)<0)[:,None],-end,end);k=(np.arange(N)/N)[:,None,None];out=out-(end-st)*(k-.5);out/=np.linalg.norm(out,axis=-1,keepdims=True)
  y=samp(hip[:,1],t);y=y-(samp(hip[:,1],np.array([float(t1)]))[0]-y[0])*(np.arange(N)/N-.5);lat=samp(hip[:,2-ax],t);lin=np.linspace(0,1,N,endpoint=False);lat=lat-lat[0]-(hip[t1,2-ax]-hip[t0,2-ax])*lin;lat-=lat.mean()
  p=fk(q2m(out),y);m=np.minimum(p['aL'][:,1],p['aR'][:,1]);y=y-(np.percentile(m,12)-.055)
  p=fk(q2m(out),y);zL=p['aL'][:,ax]-p['hL'][:,ax];hL=p['aL'][:,1];st_=hL<.105;print(n,'T %.2f v %.2f stride %.2f stance %.2f ankle min %.3f max %.2f'%(T/120,L/T*120,L,st_.mean(),m.min(),hL.max()))
  return dict(q=out,y=y,x=lat if ax==2 else lat*0,loop=1,T=T/120/cyc,L=L/cyc,v=L/T*120)
def shot(n,a,b,hit=None,fps=40,face=None,s=1.5,ground=True):
  M,hip,ft=base(n,None,s);t=np.arange(a*120,min(b*120,len(M)-1),120/fps);h=face if face is not None else 0;i=int((hit if hit else a)*120)
  if face is None:
    f=M[i,1]@np.array([0,0,1.]);h=np.arctan2(f[0],f[2])
  M=Ry(-h)@M;hp=hip@Ry(-h).T;q=samp(cont(m2q(M)),t);q/=np.linalg.norm(q,axis=-1,keepdims=True);y=samp(hp[:,1],t);p=fk(q2m(q),y);m=np.minimum(p['aL'][:,1],p['aR'][:,1]);y=y-((np.percentile(m,8) if ground else ground)-.055)
  x=samp(hp,t);print(n,'shot',len(t),'frames travel',(x[-1]-x[0]).round(2),'hip',y.min().round(2),y.max().round(2))
  return dict(q=q,y=y,x=y*0,loop=0,T=len(t)/fps,hit=(hit-a) if hit else 0,trav=(x-x[0])[:,[0,2]])

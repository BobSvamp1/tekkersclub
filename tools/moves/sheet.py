import sys,numpy as np,cv2
from ret import *
SEG=[('hL','hR',0),('hip','sp',0),('sp','nk',0),('nk','hd',0),('sL','sR',0),('hL','kL',1),('kL','aL',1),('aL','tL',1),('hR','kR',2),('kR','aR',2),('aR','tR',2),('sL','eL',1),('eL','wL',1),('wL','fL',1),('sR','eR',2),('eR','wR',2),('wR','fR',2)];C=[(230,230,230),(90,200,255),(90,120,255)]
def draw(p,t,yaw,W=150,H=190,sc=78,root=None):
  im=np.full((H,W,3),24,np.uint8);c,s=np.cos(yaw),np.sin(yaw)
  def q(v):
    v=v[t]+(0 if root is None else root[t]);x=v[0]*c-v[2]*s;return int(W/2+x*sc),int(H-14-v[1]*sc)
  cv2.line(im,(0,H-14),(W,H-14),(70,90,70),1)
  for a,b,k in SEG:cv2.line(im,q(p[a]),q(p[b]),C[k],3 if k==0 else 2,cv2.LINE_AA)
  cv2.circle(im,q(p['hd']),8,C[0],2,cv2.LINE_AA);return im
def row(n,N=12,a=0,b=1e9,yaws=(0,1.57)):
  Q,hip,ft,_=retarget(n);m=len(Q);T=np.linspace(max(0,a*120),min(m-1,b*120),N).astype(int);y=hip[:,1]-(np.percentile(np.minimum(ft['L'][:,1],ft['R'][:,1]),5)-.055);p=fk(Q,y)
  # turn so that the first frame faces the camera
  f=Q[T[0],0]@[0,0,1.];h=np.arctan2(f[0],f[2]);r=[]
  for yw in yaws:
    ims=[draw(p,t,yw+h) for t in T]
    for im,t in zip(ims,T):cv2.putText(im,'%.2f'%(t/120),(4,12),0,.38,(140,140,140),1)
    cv2.putText(ims[0],n,(4,28),0,.42,(80,255,255),1);r.append(np.hstack(ims))
  return np.vstack(r)
if __name__=='__main__':
  R=[]
  for a in sys.argv[2:]:
    q=a.split(':');R.append(row(q[0],12,*(float(x) for x in q[1:])))
  cv2.imwrite(sys.argv[1],np.vstack(R))

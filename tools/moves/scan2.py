import glob,os,numpy as np
from multiprocessing import Pool
from bvh import *
def f(p):
  n=os.path.basename(p)[:-4]
  try:P,R,k=load(n)
  except Exception:return None
  P={a:b[1::4] for a,b in P.items()};H=P['Head'];h=P['Hips'];L,Rr=P['LeftHand'],P['RightHand'];g=min(P['LeftFoot'][:,1].min(),P['RightFoot'][:,1].min());up=h[:,1]-g>.7
  D=lambda a,b:np.linalg.norm(a-b,axis=1)
  hd=(D(L,H)<.27)&(D(Rr,H)<.27)&up
  el=D(P['LeftForeArm'],P['RightForeArm']);hp=(np.abs(L[:,1]-h[:,1]-.08)<.13)&(np.abs(Rr[:,1]-h[:,1]-.08)<.13)&(el>D(L,Rr)+.16)&up
  t=lambda m:(m.sum()/30,(np.argmax(np.convolve(m,np.ones(30),'same'))/30));return n,len(H)/30,t(hd),t(hp)
with Pool(2) as q:r=[x for x in q.imap_unordered(f,sorted(glob.glob(D+'*/*.bvh')),4) if x]
for i,l in((2,'head'),(3,'hips')):print(l,' '.join('%s(%.0fs %.1f@%.1f)'%(x[0],x[1],*x[i]) for x in sorted(r,key=lambda x:-x[i][0])[:22]))

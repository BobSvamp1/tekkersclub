import glob,sys,os,numpy as np
from multiprocessing import Pool
from bvh import *
def f(p):
  n=os.path.basename(p)[:-4]
  try:P,R,k=load(n)
  except Exception as e:return None
  P={a:b[1::4] for a,b in P.items()};hd=P['Head'][:,1];gL=P['LeftHand'];gR=P['RightHand'];hip=P['Hips'];g=min(P['LeftFoot'][:,1].min(),P['RightFoot'][:,1].min())
  up=hip[:,1]-g>.7;bo=(gL[:,1]>hd+.1)&(gR[:,1]>hd+.1)&up;on=((gL[:,1]>hd+.12)^(gR[:,1]>hd+.12))&up;d=np.linalg.norm(gL-gR,axis=1);two=bo&(d<.4)
  sp=np.linalg.norm(np.diff(hip[:,[0,2]],axis=0),axis=1)*30;wide=(np.abs(gL[:,1]-gR[:,1])<.25)&(d>1.15)&up
  t=lambda m:(m.sum()/30,(np.argmax(np.convolve(m,np.ones(20),'same'))/30))
  return n,len(hd)/30,t(bo),t(on),t(two),t(wide),hip[:,1].max()-np.median(hip[:,1]),sp.max(),(hip[:,1]-g).min()
if __name__=='__main__':
  import json
  with Pool(2) as q:r=[x for x in q.imap_unordered(f,sorted(glob.glob(D+'*/*.bvh')),4) if x]
  json.dump(r,open('/home/claude/moc/scan.json','w'))
  for i,l in((2,'both'),(3,'one'),(4,'two-hand'),(5,'wide')):
    print(l,' '.join('%s(%.0fs %.1f@%.1f)'%(x[0],x[1],*x[i]) for x in sorted(r,key=lambda x:-x[i][0]/ (1+x[1]*.1))[:34]))

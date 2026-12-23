import numpy as np,sys,os,cv2
from mh import *
from bind import build
from view import normals,shot
def raw():
  P,VT,F,W,bind,V=build();V0,_,_=person();b=sorted({i for g,f,_ in F if g=='body' for i in f});s=1.84/np.ptp(V0[b][:,1]);return P,VT,F,W,bind,s
P,VT,F,W,bind,SC=raw()
def T_(name):
  d=np.zeros_like(P);f=D+'targets/'+name+'.target'
  for l in open(f):
    x=l.split()
    if len(x)==4 and x[0][0]!='#':d[int(x[0])]=[float(q) for q in x[1:]]
  return d*SC
U_=lambda n:sum(T_(f'expression/units/{r}/{n}') for r in('african','asian','caucasian'))/3
LR=lambda n:U_(n%'left')+U_(n%'right')
E=dict(blink=LR('eye-%s-closure'),wide=LR('eye-%s-opened-up'),slit=LR('eye-%s-slit'),bdown=LR('eyebrows-%s-down'),bin_=LR('eyebrows-%s-inner-up'),bup=LR('eyebrows-%s-up'),
 open=U_('mouth-open'),smile=U_('mouth-corner-puller'),frown=U_('mouth-depression'),stretch=U_('mouth-retraction'),snarl=U_('mouth-upward-retraction'),press=U_('mouth-compression'),part=U_('mouth-parling'),nose=LR('nose-%s-elevation'),later=U_('mouth-part-later'),dret=U_('mouth-depression-retraction'))
G={}
for g,f,t in F:G.setdefault(g,[]).append((f,t))
def tris(gs,keep):
  o=[]
  for g in gs:
    for f,t in G[g]:
      if keep is None or all(keep[i] for i in f):
        for i in range(1,len(f)-1):o.append((f[0],f[i],f[i+1]))
  return np.array(o)
hs=W[:,3]+W[:,2]*(P[:,1]>1.5)>.5
SK=tris(['body'],hs);EY=tris(['helper-l-eye','helper-r-eye'],None);TE=tris(['helper-upper-teeth','helper-lower-teeth'],None);TO=tris(['helper-tongue'],None);LA=tris([g for g in G if 'eyelashes' in g],None)
if __name__=='__main__':
  print('skin',len(np.unique(SK)),len(SK),'eye',len(EY),'teeth',len(TE),'tongue',len(TO),'lash',len(LA));A=np.concatenate([SK,EY,TE,TO]);c=np.full((len(P),3),.72);c[np.unique(EY)]=[1,1,1];c[np.unique(TE)]=[1,1,.95];c[np.unique(TO)]=[.8,.3,.3];im=[]
  ce=P[np.unique(EY)].mean(0);cc=(0,ce[1]-.03,ce[2])
  for k in[None]+list(E):
    Q=P+(E[k] if k else 0);i=np.hstack([shot(Q,A,y,cc,.27,300,230,col=c) for y in(0,.6)]);cv2.putText(i,k or 'rest',(6,20),0,.6,(80,220,255),2);im.append(i);print(k,0 if k is None else round(float(np.abs(E[k]).max()*1000),1),0 if k is None else int((np.abs(E[k]).max(1)>1e-5).sum()))
  while len(im)%4:im.append(im[0]*0)
  cv2.imwrite('e.png',np.vstack([np.hstack(im[j:j+4]) for j in range(0,len(im),4)]))

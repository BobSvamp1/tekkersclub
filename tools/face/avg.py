import numpy as np,glob,json,os,cv2
R='/home/claude/tekkersclub/public/portraits/face/';tab=json.load(open('/tmp/fc/tab.json'));A=[];I=[]
for f in glob.glob(R+'*.webp'):
  k=os.path.basename(f)[:-5];t=tab[k];sk=np.array([int(t[j:j+2],16) for j in(1,3,5)],float);a=cv2.imread(f)[...,::-1].astype(np.float32);A.append(a);I.append((int(k),*sk))
A=np.array(A);I=np.array(I);S=I[:,1:4];L=S@[.3,.59,.11]
r=A/ S[:,None,None,:];lum=r@np.array([.3,.59,.11],np.float32)
W,H=384,288
# beard score: chin and jaw darkness relative to cheek
cx=192;box=lambda x0,x1,y0,y1:lum[:,y0:y1,x0:x1].mean((1,2))
np.savez('at.npz',ids=I[:,0],L=L,S=S)
m=np.median(lum,0);cv2.imwrite('m.png',np.clip(m*170,0,255).astype(np.uint8))
var=lum.std(0);cv2.imwrite('v.png',np.clip(var*600,0,255).astype(np.uint8))
jaw=box(150,165,195,215)/2+box(219,234,195,215)/2;mus=box(180,204,176,184);chn=box(182,202,206,220);chk=box(140,155,150,165)/2+box(229,244,150,165)/2
q=np.stack([jaw/chk,mus/chk,chn/chk],1);np.savez('q.npz',ids=I[:,0],q=q,L=L);print(np.quantile(q,[.05,.25,.5,.75,.95],0).round(2))
sc=q.sum(1);o=np.argsort(-sc);im=[]
for nm,lo,hi in(('light',160,256),('mid',115,160),('dark',0,115)):
  s=[i for i in o if lo<=L[i]<hi];print(nm,len(s));c=s[:max(12,len(s)//6)];im.append(np.hstack([np.median(r[c],0)*S[c].mean(0),r[c].mean(0)*S[c].mean(0),np.median(r[s[-len(c):]],0)*S[s[-len(c):]].mean(0),A[s[0]]]))
cv2.imwrite('avg.png',np.clip(np.vstack(im),0,255).astype(np.uint8)[...,::-1])

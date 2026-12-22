import numpy as np,json,os,sys,ctypes
from PIL import Image
from scipy.optimize import least_squares
from scipy.ndimage import map_coordinates,gaussian_filter,minimum_filter
from multiprocessing import Pool
sys.path.insert(0,'/home/claude/body')
import view
from styles import S
H_=np.load('/home/claude/body/head.npz');V,T,N0,U,eyes,(HY0,HY1),HC=[H_[k] for k in('V','T','N','U','eyes','HY','HC')]
P='/home/claude/tekkersclub/public/portraits/';D=json.load(open('lm.json'));use=json.load(open('use.json'))
W,Hh,Vv=384,288,.96
# where each pixel of the picture sits on the head: outermost surface wins
r=np.hypot(V[:,0]-HC[0],V[:,2]-HC[1]);px=np.stack([U[:,0]*W,U[:,1]*Hh,r],1).astype(np.float32);C3=V.astype(np.float32);nn=N0.astype(np.float32);z=np.full(W*Hh,-1e9,np.float32);o=np.zeros(W*Hh*6,np.float32);t=np.ascontiguousarray(T.astype(np.int32));f=lambda a:np.ascontiguousarray(a).ctypes.data_as(ctypes.c_void_p)
for dx in(0,-W,W):
  q=np.ascontiguousarray(px+np.array([dx,0,0],np.float32));view.L.ras(f(q),f(nn),f(C3),f(t),len(t),W,Hh,f(z),f(o))
o=o.reshape(Hh,W,6);ok=(z.reshape(Hh,W)>-1e8);from scipy.ndimage import distance_transform_edt
i=distance_transform_edt(~ok,return_distances=False,return_indices=True);o=o[i[0],i[1]];X=o[...,3:].astype(float);N=o[...,:3];N=N/np.linalg.norm(N,axis=-1,keepdims=True)
# landmarks on the head
hd=np.unique(T);h=V[hd];ey=eyes[:,1].mean();mid=h[np.abs(h[:,0])<.004];mid=mid[mid[:,2]>HC[1]];nt=mid[(mid[:,1]<ey-.015)&(mid[:,1]>ey-.065)];nose=nt[nt[:,2].argmax()]
lp=mid[(mid[:,1]<nose[1]-.015)&(mid[:,1]>nose[1]-.05)];mo=lp[lp[:,2].argmin()];lz=lp[lp[:,2].argmax()]
ch=mid[(mid[:,1]<mo[1]-.02)&(mid[:,1]>HY0)&(mid[:,2]>mo[2]-.035)];ch=ch[ch[:,1].argmin()]
E=[np.array([e[0],e[1],h[(np.hypot(h[:,0]-e[0],h[:,1]-e[1])<.012),2].max()]) for e in eyes]
L3=np.array([E[0],E[1],nose,[0,mo[1],lz[2]],ch+[0,.002,0]]);O3=np.array([0,ey,E[0][2]-.09]);L3=L3-O3;X0=X-O3
if __name__=='__main__':print('landmarks',(L3*1000).round())
ksc=.114/-L3[4,1]
yo=np.where(X0[...,1]>0,X0[...,1]*.135/(HY1-ey),X0[...,1]*ksc);aa=np.arctan2(X[...,0],X[...,2]-HC[1])
def rot(t,a,r):
  ct,st,ca,sa,cr,sr=np.cos(t),np.sin(t),np.cos(a),np.sin(a),np.cos(r),np.sin(r)
  return np.array([[cr,-sr,0],[sr,cr,0],[0,0,1]])@np.array([[1,0,0],[0,ca,sa],[0,-sa,ca]])@np.array([[ct,0,st],[0,1,0],[-st,0,ct]])
def fit(q):
  q=np.array(q).reshape(5,2)
  def r(p):
    Q=(rot(*p[3:])@L3.T).T;d=np.stack([p[0]+p[2]*1000*Q[:,0],p[1]-p[2]*1000*Q[:,1]],1)-q;return np.r_[(d*[[1],[1],[.8],[1],[.5]]).ravel(),p[3]*3,(p[4]-.10)*70,p[5]*30]
  return least_squares(r,[q[:2,0].mean()-20,q[0,1],1.0,.3,.10,0]).x
def tps(c,v,reg):
  n=len(c);d=np.linalg.norm(c[:,None]-c[None],axis=-1);K=np.where(d>0,d*d*np.log(d+1e-9),0)+np.eye(n)*reg;Pm=np.c_[np.ones(n),c];A=np.zeros((n+3,n+3));A[:n,:n]=K;A[:n,n:]=Pm;A[n:,:n]=Pm.T;w=np.linalg.solve(A,np.r_[v,np.zeros((3,2))])
  def g(q):
    s=q.reshape(-1,2);d=np.linalg.norm(s[:,None]-c[None],axis=-1);return((np.where(d>0,d*d*np.log(d+1e-9),0))@w[:n]+np.c_[np.ones(len(s)),s]@w[n:]).reshape(q.shape)
  return g
hexs=lambda c:'%02x%02x%02x'%tuple(int(min(255,max(0,round(v)))) for v in c)
out=P+'face/';old=json.load(open('tab.json'))
def one(k):
  im=Image.open(f'{P}hi/{k}.webp').convert('RGBA');A=np.array(im).astype(np.float32);sc=A.shape[0]/400;al=A[...,3]/255;q=np.array(D[str(k)][0]).reshape(5,2)*1.0;p=fit(q);R=rot(*p[3:])
  prj=lambda x:(lambda Q:np.stack([p[0]+p[2]*1000*Q[...,0],p[1]-p[2]*1000*Q[...,1]],-1))(x@R.T)
  a5=prj(L3);res=q-a5;g=tps(a5,res,1500.);Rm=lambda x:x
  def samp(X_,N_):
    uv=prj(X_);uv=uv+np.clip(g(uv),-24,24);ix,iy=uv[...,0]*sc-.5+.5*sc,uv[...,1]*sc-.5+.5*sc;n=(N_@R.T)[...,2]
    c=np.stack([map_coordinates(A[...,i],[iy,ix],order=3,mode='nearest',prefilter=True) for i in range(3)],-1);m=map_coordinates(al,[iy,ix],order=1,mode='constant');return np.clip(c,0,255),gaussian_filter(minimum_filter(np.clip((gaussian_filter(n,2)-.22)/.42,0,1)*np.clip((m-.9)/.1,0,1),size=9),5)
  c1,w1=samp(X0,N);c2,w2=samp(X0*[-1,1,1],N*[-1,1,1])
  st=S[k];sk=np.array([int(old[str(k)][j:j+2],16) for j in(1,3,5)],float);hr=np.array([int(old[str(k)][j:j+2],16) for j in(7,9,11)],float);bald=st=='x'
  w1=w1**1.3;w2=.35*w2**1.3*(1-np.clip(w1*2.2,0,1));wb=.035*(1-np.clip((w1+w2)*3,0,.97))+.002
  hl=np.interp(np.abs(aa),[0,.7,1.1,1.45,1.75,2.2,np.pi],[.080,.070,.036,.006,.004,-.062,-.080]);hm=np.clip((yo-hl)/.014+.5,0,1)*(0 if bald else 1)
  # the ears are skin even where hair starts behind them
  ear=(np.abs(X0[...,0])>.078)&(np.abs(aa)>1.2)&(np.abs(aa)<2.1);hm=np.where(ear,hm*0,hm);hm=gaussian_filter(hm,1.2)
  base=sk*(1-hm[...,None])+hr*hm[...,None]
  Tt=(c1*w1[...,None]+c2*w2[...,None]+base*wb[...,None])/(w1+w2+wb)[...,None]
  bk=np.clip((np.abs(aa)-1.25)/.3,0,1)[...,None];Tt=Tt*(1-bk)+base*bk
  lo=np.clip((-.100-yo)/.018,0,1)[...,None];Tt=Tt*(1-lo)+sk*lo
  g_=np.random.default_rng(k).normal(0,1,(Hh,W));g_=gaussian_filter(g_,.8)*5+gaussian_filter(np.random.default_rng(k+1).normal(0,1,(Hh,W)),5)*22;pl=((1-np.clip((w1+w2)*3,0,1)))[...,None];Tt=Tt*(1+pl*g_[...,None]/255)
  Tt[int(Hh*Vv)-0:]=np.where((np.arange(W)<W//2)[None,:,None],sk,hr)
  f2=f'{out}{k}.webp';Image.fromarray(np.clip(Tt,0,255).astype(np.uint8)).save(f2,quality=82,method=6);return k,np.degrees(p[3:]).round().tolist(),p[2].round(2),res.round(1).ravel().tolist(),os.path.getsize(f2)
if __name__=='__main__':
  ks=[int(x) for x in sys.argv[1:]] or use
  with Pool(2) as po:R_=po.map(one,ks,chunksize=8)
  if len(ks)<20:print(*R_,sep='\n')
  print(len(R_),sum(r[-1] for r in R_)//1024,'KB')

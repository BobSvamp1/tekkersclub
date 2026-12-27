import numpy as np,ctypes,sys
from scipy.spatial import cKDTree
from bind import build,BN
from view import normals,shot
import cv2
L=ctypes.CDLL('./cl.so');f=lambda a:a.ctypes.data_as(ctypes.c_void_p);f32=lambda a:np.ascontiguousarray(a,np.float32);i32=lambda a:np.ascontiguousarray(a,np.int32)
def compact(P,T,*A):
  u,inv=np.unique(T,return_inverse=True);return(P[u],inv.reshape(-1,3))+tuple(a[u] for a in A)+(u,)
def edges(T):return np.unique(np.sort(np.concatenate([T[:,[0,1]],T[:,[1,2]],T[:,[2,0]]]),1),axis=0)
def subdiv(P,T,W=None):
  E=edges(T);n=len(P);key={(a,b):n+i for i,(a,b) in enumerate(map(tuple,E))};g=lambda a,b:np.array([key[(x,y) if x<y else (y,x)] for x,y in zip(a,b)])
  a,b,c=T.T;ab,bc,ca=g(a,b),g(b,c),g(c,a);T2=np.concatenate([np.stack(x,1) for x in((a,ab,ca),(b,bc,ab),(c,ca,bc),(ab,bc,ca))])
  return np.concatenate([P,(P[E[:,0]]+P[E[:,1]])/2]),T2,(None if W is None else np.concatenate([W,(W[E[:,0]]+W[E[:,1]])/2]))
def lap(X,T,it,lam=.5,fix=None):
  E=edges(T);n=len(X);d=np.bincount(E.ravel(),minlength=n)[:,None].astype(float);X=X.copy()
  for _ in range(it):
    S=np.zeros_like(X)
    for k in range(X.shape[1]):S[:,k]=np.bincount(E[:,0],X[E[:,1],k],n)+np.bincount(E[:,1],X[E[:,0],k],n)
    Y=X+(S/np.maximum(d,1)-X)*lam
    if fix is not None:Y[fix]=X[fix]
    X=Y
  return X
def rim(T):
  e=np.sort(np.concatenate([T[:,[0,1]],T[:,[1,2]],T[:,[2,0]]]),1);u,c=np.unique(e,axis=0,return_counts=True);return u[c==1]
def smooth_rim(P,T,it=30):
  R=rim(T);n=len(P);d=np.bincount(R.ravel(),minlength=n);m=d>0
  for _ in range(it):
    S=np.zeros_like(P)
    for k in range(3):S[:,k]=np.bincount(R[:,0],P[R[:,1],k],n)+np.bincount(R[:,1],P[R[:,0],k],n)
    P=P.copy();P[m]+=.5*(S[m]/d[m,None]-P[m])
  return P
def sim(P,T,bP,bN,pin,steps,stretch=1.0,hstretch=1.0,shrink=None,gap=.006,grav=2.2,bend=.06,rest=None,iters=30):
  R=P if rest is None else rest;E=edges(T);l=np.linalg.norm(R[E[:,0]]-R[E[:,1]],axis=1)*stretch
  # bending: opposite corners of neighbouring triangles, resisting only folding tighter
  em={}
  for t in T:
    for j in range(3):em.setdefault((min(t[j],t[(j+1)%3]),max(t[j],t[(j+1)%3])),[]).append(t[(j+2)%3])
  B=np.array([v for v in em.values() if len(v)==2 and v[0]!=v[1]]);lb=np.linalg.norm(R[B[:,0]]-R[B[:,1]],axis=1)*stretch
  if shrink is not None:l*=(shrink[E[:,0]]+shrink[E[:,1]])/2;lb*=(shrink[B[:,0]]+shrink[B[:,1]])/2
  rng=np.random.default_rng(1);o=rng.permutation(len(E));e=np.concatenate([E[o],B]);l=np.concatenate([l[o],lb]);st=np.concatenate([np.full(len(E),.9),np.full(len(B),-bend)])
  x=f32(P);w=f32(np.where(pin,0,1));e=i32(e);l=f32(l);st=f32(st);b=f32(bP);bn=f32(bN)
  L.cloth(f(x),f(w),len(x),f(e),f(l),f(st),len(e),f(b),f(bn),len(b),steps,iters,ctypes.c_float(grav),ctypes.c_float(gap),ctypes.c_float(.97));return x.astype(float)

def cut(p,t,w,f,keep=None):
  """keep the part where f>0; the rim is moved exactly onto f=0 so hems are clean"""
  v=f(p);t=t[(v[t]>0).sum(1)>=2]
  # largest piece only
  import scipy.sparse as sp,scipy.sparse.csgraph as cg
  n=len(p);A=sp.coo_matrix((np.ones(len(t)*2),(np.r_[t[:,0],t[:,1]],np.r_[t[:,1],t[:,2]])),(n,n));c,l=cg.connected_components(A,False);b=np.bincount(l[t[:,0]]).argmax();t=t[l[t[:,0]]==b]
  p,t,w,_=compact(p,t,w)
  for it in range(6):
    R=np.unique(rim(t));q=p[R];g=np.stack([(f(q+d)-f(q-d))/2e-3 for d in np.eye(3)*1e-3],1);v=f(q);st=(v/((g*g).sum(1)+1e-9))[:,None]*g;L_=np.linalg.norm(st,axis=1,keepdims=True);p=p.copy();p[R]=q-st*np.minimum(1,.02/(L_+1e-9))
    p=smooth_rim(p,t,3)
  return p,t,w
def tube(p,bind,ks,mx):
  """for each point: how far along the limb, which side, axis point"""
  s=np.full(len(p),-1.);ax=np.zeros_like(p)
  for k in ks:
    R,pt=bind[k];d=-(p-pt)@R[:,1];m=(np.sign(p[:,0])==np.sign(pt[0]))&(np.abs(p[:,0])>mx);s=np.where(m,d,s);ax=np.where(m[:,None],pt-np.outer(d,R[:,1]),ax)
  return s,ax
NC=[0.]
smx=lambda a,b,k=.016:(a+b+np.sqrt((a-b)**2+k*k))/2
ND=lambda p:smx(1.497-.42*(p[:,2]-NC[0])-p[:,1],np.hypot(p[:,0]/1.04,p[:,2]-NC[0]-.35*(p[:,1]-1.52))-(.073+.010*np.clip((p[:,2]-NC[0])/.05,-.5,1)))
def main():
  P,VT,F,W,bind,V0=build();P=P.astype(float);T=np.array([q for g,f_,_ in F if g=='body' for q in((f_[0],f_[1],f_[2]),(f_[0],f_[2],f_[3]))])
  nn=(np.abs(P[:,1]-1.545)<.012)&(W[:,2]+W[:,1]>.8)&(np.abs(P[:,0])<.07)&(np.arange(len(P))<13380);NC[0]=(P[nn,2].min()+P[nn,2].max())/2+.35*(1.52-1.545);print('neck z',P[nn,2].min(),P[nn,2].max())
  p1,t1,w1,_=compact(P,T,W);tor=np.clip(w1[:,1]*1.4-.2,0,1)[:,None];ps=lap(p1,t1,25,.5);p1s=p1*(1-tor)+ps*tor;q_=p1s[(p1[:,1]>1.2)&(p1[:,1]<1.4)&(p1[:,0]>.05)&(p1[:,0]<.16)];tip=np.array([.095,1.29,0.])
  for sx_ in(1,-1):
    d_=np.hypot(p1s[:,0]-sx_*.095,p1s[:,1]-1.30);near=(d_<.075)&(p1s[:,2]>.03);p1s=lap(p1s,t1,500,.6,~near)
  p2,t2,w2=subdiv(p1s,t1,w1);n2=normals(p2,t2);p3,t3,w3=subdiv(p2,t2,w2);p3=lap(p3,t3,2,.5);n3=normals(p3,t3)
  arm=lambda w:w[:,4:10].sum(1)
  out={}
  # ---- shorts first
  sel=(arm(w3)[t3].mean(1)<.4)&(p3[t3].mean(1)[:,1]<1.2);p,t,w,_=compact(p3,t3[sel],w3)
  p,t,w=cut(p,t,w,lambda q:np.minimum(1.035-q[:,1],q[:,1]-.655));y=p[:,1]
  s,ax=tube(p,bind,(10,13),0);q=p-ax;r=np.linalg.norm(q,axis=1,keepdims=True);g=np.clip((s+.02)/.28,0,1)[:,None]
  p=np.where((s>-.02)[:,None],ax+q/r*(r+.008+.024*g),p);p=p+normals(p,t)*(.008*np.clip((y-.86)/.05,0,1))[:,None];p=lap(p,t,6,.5);pin=y>1.02
  x=sim(p,t,p2,n2,pin,220,1.03,gap=.006);x=lap(x,t,2,.4);out['shorts']=(x,t,w);print('shorts',len(x),x[:,1].min())
  # ---- shirt, over body and shorts
  def fs(q):
    s,_=tube(q,bind,(4,7),.17);nk=np.where(q[:,1]>1.42,ND(q),1)
    return np.minimum(np.minimum(np.where(s>0,.205-s,1),nk),np.where(s>.0,1,q[:,1]-.945))
  sel=(w3[:,3][t3].mean(1)<.5)&~((arm(w3)[t3].mean(1)>.5)&(p3[t3].mean(1)[:,1]<1.18));p,t,w,_=compact(p3,t3[sel],w3)
  p,t,w=cut(p,t,w,fs);y=p[:,1];s,ax=tube(p,bind,(4,7),.17);m=s>0;q=p-ax;r=np.linalg.norm(q,axis=1,keepdims=True)
  p=np.where(m[:,None],ax+q/r*(r+.008+.014*np.clip(s/.2,0,1)[:,None]),p)
  ang=np.arctan2(p[:,0],p[:,2]);r=np.hypot(p[:,0],p[:,2]);N=48;A=((ang+np.pi)/(2*np.pi)*N).astype(int)%N;ch=np.zeros(N)
  for i in range(N):
    k=(A==i)&(y>1.2)&(y<1.40)&~m;ch[i]=r[k].max() if k.any() else 0
  ch=np.where(ch==0,np.interp(np.arange(N),np.where(ch>0)[0],ch[ch>0]),ch)
  for _ in range(3):ch=(np.roll(ch,1)+2*ch+np.roll(ch,-1))/4
  fa=(ang+np.pi)/(2*np.pi)*N-.5;i0=np.floor(fa).astype(int);fr=fa-i0;cr=ch[i0%N]*(1-fr)+ch[(i0+1)%N]*fr;lo=np.clip((1.37-y)/.12,0,1);r2=np.maximum(r+.012,(cr*.97+.002)*lo+(r+.012)*(1-lo));k=~m
  p[k,0]*=(r2/r)[k];p[k,2]*=(r2/r)[k];p=lap(p,t,8,.5)
  R=np.unique(rim(t));R=R[(p[R,1]>1.40)&(np.abs(p[R,0])<.16)];pin=cKDTree(p[R]).query(p)[0]<.02
  sx,st,_=out['shorts'];sn=normals(sx,st);up=sx[:,1]>.70
  x=sim(p,t,np.concatenate([p2,sx[up]]),np.concatenate([n2,sn[up]]),pin,260,1.03,gap=.007);x=lap(x,t,2,.4);g=np.exp(-(((np.abs(x[:,0])-.07)/.055)**2+((x[:,1]-1.29)/.075)**2)**2)*(x[:,2]>0);x=x+(lap(x,t,160,.5)-x)*g[:,None];out['shirt']=(x,t,w);print('shirt',len(x),x[:,1].min(),'neck',len(R))
  # ---- socks
  leg=w3[:,10:].sum(1)>.6
  sel=leg[t3].all(1);p,t,w,_=compact(p3,t3[sel],w3);n=normals(p,t);o={}
  for sd in(1,-1):
    k=(np.sign(p[:,0])==sd)[t].all(1);a,b,c=cut(p,t[k],w,lambda q:np.minimum(.425-q[:,1],q[:,1]-.045));an=normals(a,b);d=.0035+.0035*np.clip((a[:,1]-.385)/.004,0,1)-.004*np.clip((a[:,1]-.420)/.004,0,1);a=a+an*d[:,None];o[sd]=(a,b,c)
  out['sock']=(np.concatenate([o[1][0],o[-1][0]]),np.concatenate([o[1][1],o[-1][1]+len(o[1][0])]),np.concatenate([o[1][2],o[-1][2]]))
  # ---- boots: a last built from the hull of the foot, on a clean grid
  from scipy.spatial import ConvexHull
  bp_=[];bt_=[];bw_=[];o=0
  for sd,kb in((1,12),(-1,15)):
    ft=p3[(np.sign(p3[:,0])==sd)&(w3[:,10:].sum(1)>.6)&(p3[:,1]<.0625)];low=ft[:,1]<.03;tz=ft[:,2].max();tx=ft[ft[:,2]>tz-.03,0].mean();a_=np.random.default_rng(2).normal(size=(500,3));a_/=np.linalg.norm(a_,axis=1,keepdims=True);ft=np.concatenate([ft,np.array([tx,ft[:,1].min()+.019,tz-.022])+a_*[.031,.0195,.027]]);low=ft[:,1]<.03
    H=ConvexHull(ft);eq=H.equations;zc0,zc1=ft[:,2].min()+.035,ft[:,2].max()-.036;X=lambda z:np.interp(z,[ft[:,2].min(),-.02,.06,.12,ft[:,2].max()],[ft[m_,0].min()*.5+ft[m_,0].max()*.5 for m_ in[(np.abs(ft[:,2]-z_)<.02)&low for z_ in(ft[:,2].min()+.015,-.02,.06,.12,ft[:,2].max()-.012)]])
    N1,N2=44,40;th=np.linspace(0.0,np.pi,N1);ph=np.arange(N2)/N2*2*np.pi;TH,PH=np.meshgrid(th,ph,indexing='ij')
    zc=zc0+(zc1-zc0)*np.clip((TH-.55)/(np.pi-1.1),0,1);y0=ft[:,1].min();C_=np.stack([X(zc),np.full_like(zc,y0+.022),zc],-1);D_=np.stack([np.sin(TH)*np.cos(PH),np.sin(TH)*np.sin(PH),-np.cos(TH)],-1)
    tt=-(np.einsum('kj,abj->abk',eq[:,:3],C_)+eq[:,3])/np.where(np.abs(q__:=np.einsum('kj,abj->abk',eq[:,:3],D_))<1e-6,1e-6,q__);tt=np.where(np.einsum('kj,abj->abk',eq[:,:3],D_)>1e-6,tt,1e9).min(-1);G=C_+D_*(tt+.004)[...,None]
    G=G.reshape(-1,3);ii=np.arange(N1*N2).reshape(N1,N2);a_,b_,c_,d_=ii[:-1],ii[1:],np.roll(ii[1:],-1,1),np.roll(ii[:-1],-1,1);t_=np.concatenate([np.stack([a_,b_,c_],-1).reshape(-1,3),np.stack([a_,c_,d_],-1).reshape(-1,3)])
    G=lap(G,t_,5,.5);n_b=normals(G,t_)
    if (n_b[:,1]*(G[:,1]-y0-.03)).mean()<0:t_=t_[:,::-1];n_b=-n_b
    # arch, lace ridge, welt around the sole
    mid=np.exp(-((G[:,2]-.02)/.035)**2);inn=np.clip(-sd*n_b[:,0],0,1);G=G-n_b*(.007*mid*inn*(G[:,1]<.035))[:,None]
    welt=np.exp(-((G[:,1]-(y0+.008))/.004)**2)*np.clip(1-np.abs(n_b[:,1]),0,1);G[:,0]+=n_b[:,0]*welt*.0022;G[:,2]+=n_b[:,2]*welt*.0022
    lace=(np.abs(G[:,0]-X(G[:,2]))<.017)&(G[:,2]>.03)&(G[:,2]<.10)&(n_b[:,1]>.35);G=G+n_b*(np.where(lace,.0022*(np.sin(G[:,2]*2*np.pi/.0125)>-.1),0))[:,None]
    t_=t_[~((G[t_][:,:,1]>.0605).all(1))]
    G,t_,_=compact(G,t_)[:3];w_=np.zeros((len(G),16),np.float32);w_[:,kb]=1;bp_.append(G);bt_.append(t_+o);bw_.append(w_);o+=len(G)
    # studs
    for sx,sz in((-.026,.115),(.026,.105),(-.030,.075),(.030,.068),(-.018,-.03),(.018,-.03),(-.02,-.055),(.02,-.055)):
      a=np.arange(8)/8*2*np.pi;top=np.stack([np.cos(a)*.0058,np.zeros(8)+y0+.005,np.sin(a)*.0058],1);bot=top*[.62,1,.62]-[0,.0105,0];P_=np.concatenate([top,bot,[[0,y0-.0095,0]]])+[X(sz)+sx,0,sz];t__=[]
      for i in range(8):j=(i+1)%8;t__+=[(i,j,8+i),(j,8+j,8+i),(8+i,8+j,16)]
      w_=np.zeros((17,16),np.float32);w_[:,kb]=1;bp_.append(P_);bt_.append(np.array(t__)+o);bw_.append(w_);o+=17
  out['boot']=(np.concatenate(bp_),np.concatenate(bt_),np.concatenate(bw_))
  # ---- skin that shows
  s,_=tube(P,bind,(4,7),.17);nk=ND(P)
  kp=np.where(W[:,3]>.5,True,False)|((P[:,1]>1.43)&(nk<.028)&(s<0))|((arm(W)>.5)&(s>.13))|((W[:,10:].sum(1)>.5)&(P[:,1]<.74)&(P[:,1]>.385))
  b=T[kp[T].all(1)];eyes=np.array([q for g,f_,_ in F if g in('helper-l-eye','helper-r-eye') for q in((f_[0],f_[1],f_[2]),(f_[0],f_[2],f_[3]))])
  a,b,c,_=compact(P,b,W);out['skin']=(a,b,c);a,b,c,_=compact(P,eyes,W);out['eye']=(a,b,c)
  np.savez('kit.npz',**{k+q:v for k,(a,b,c) in out.items() for q,v in(('P',a),('T',b),('W',c))},bR=np.stack([x[0] for x in bind]),bp=np.stack([x[1] for x in bind]))
  PP=[];TT=[];CC=[];o=0;col=dict(shirt=(.1,.62,.38),shorts=(.85,.85,.88),sock=(.12,.55,.36),boot=(.9,.25,.4),skin=(.62,.45,.36),eye=(.9,.9,.9))
  for k,(a,b,_) in out.items():PP.append(a);TT.append(b+o);CC.append(np.full((len(a),3),col[k]));o+=len(a);print(k,len(a),len(b))
  np.savez('all.npz',P=np.concatenate(PP),T=np.concatenate(TT),C=np.concatenate(CC))
if __name__=='__main__':main()

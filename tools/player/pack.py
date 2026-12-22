import numpy as np,json,ctypes,sys
from kit import *
K=np.load('kit.npz');bR,bp=K['bR'],K['bp'];bind=list(zip(bR,bp))
G=lambda k:(K[k+'P'],K[k+'T'],K[k+'W'])
rgb=lambda n:np.ones((n,3))
V=[];Nn=[];U=[];Wt=[];C=[];M=[];S=[];T=[];IMP=[];LOCK=[];o=0
def add(p,t,n,u,w,c,m,s,imp,lock):
  global o
  V.append(p);Nn.append(n);U.append(u);Wt.append(w);C.append(c);M.append(m);S.append(s);T.append(t+o);IMP.append(imp);LOCK.append(lock);o+=len(p)
def seam(p,t,u,*A):
  """duplicate points on triangles that cross the wrap of u"""
  d=np.ptp(u[t][:,:,0],1)>.5;tt=t.copy();hi=d[:,None]&(u[t][:,:,0]<.5);ids=np.unique(t[hi]);mp={i:len(p)+k for k,i in enumerate(ids)};tt[hi]=[mp[i] for i in t[hi]]
  u2=u[ids]+[1,0];L=np.zeros(len(p)+len(ids),bool);L[ids]=1;L[len(p):]=1
  return np.concatenate([p,p[ids]]),tt,np.concatenate([u,u2]),L,[np.concatenate([a,a[ids]]) for a in A]
def rimlock(n,t):
  L=np.zeros(n,int);L[np.unique(rim(t))]=2;return L
HZ=.0
def headuv(p):
  a=np.arctan2(p[:,0],p[:,2]-HC[1]);q=np.abs(a)/np.pi;g=np.sign(a)*(1.75*q-.75*q*q);return np.stack([.5+.5*g,np.clip((HY1-p[:,1])/(HY1-HY0),0,1)*.96],1)
# ---- skin and eyes
p,t,w=G('skin');hd=w[:,3]>.5;ep,et,ew=G('eye')
HY1=p[hd,1].max()+.0005;chin=p[(np.abs(p[:,0])<.01)&hd&(p[:,2]>p[hd,2].max()-.06),1].min();HY0=chin-.030;HC=np.array([0,(p[hd,2].min()+p[hd,2].max())/2+.004]);print('head y',HY0,HY1,'chin',chin,'axis z',HC[1])
n=normals(p,t)
def tint(p,w,n):
  c=rgb(len(p));k=lambda q,r:np.exp(-((p-q)**2).sum(1)/r**2)[:,None]
  red=sum(k(bp[j]-bR[j][:,2]*.03,.045) for j in(5,8))+sum(k(bp[j]+np.array([0,.0,.045]),.055)*.8 for j in(11,14));c-=red*np.array([.02,.10,.10])
  hnd=(w[:,6]+w[:,9])[:,None]
  for j in(6,9):
    f=-(p-bp[j])@bR[j][:,1];c-=hnd*np.exp(-((f-.10)/.02)**2)[:,None]*np.array([.03,.12,.11])*.5;c-=hnd*np.clip((f-.15)/.03,0,1)[:,None]*np.array([-.02,.07,.05])
  return np.clip(c,.5,1)
isface=(w[:,3]+w[:,2]>.5)&(p[:,1]>HY0-.0)
u=np.where(isface[:,None],headuv(p),np.array([.25,.985]));mid=np.where((w[:,6]+w[:,9])>.5,11,np.where(p[:,1]>1.45,0,np.where(p[:,1]<.8,0,12)));mid=np.where((w[:,4]+w[:,5]+w[:,7]+w[:,8])>.5,12,mid)
# triangles are either face or not: split the points along the border
ft=isface[t].all(1);a,b=t[ft],t[~ft]
imp=np.where((p[:,2]>HC[1]+.03)&(p[:,1]<1.76),5.,np.where(p[:,1]>1.70,4.,1.4))
A,B,uv,L,(wa,na,ca,ia)=seam(p,a,headuv(p),w,n,tint(p,w,n),imp)
A,B,wa,na,ca,ia,uv,L,_=compact(A,B,wa,na,ca,ia,uv,L);lk=rimlock(len(A),B);lk[L]=1;lk[(lk==2)&(A[:,1]<HY0+.03)]=1;add(A,B,na,uv,wa,ca,np.full(len(A),1),np.zeros(len(A)),ia,lk)
A,B,wa,na,ca,ma,_=compact(p,b,w,n,tint(p,w,n),mid);im=np.where(ma==11,.35,1.);add(A,B,na,np.tile([.25,.985],(len(A),1)),wa,ca,ma,np.zeros(len(A)),im,np.where((rimlock(len(A),B)==2)&(np.abs(A[:,1]-HY0)<.02),1,rimlock(len(A),B)))
add(ep,et,normals(ep,et),headuv(ep),ew,rgb(len(ep)),np.full(len(ep),10),np.zeros(len(ep)),np.full(len(ep),3.),rimlock(len(ep),et))
# ---- shirt
def calm(w,t,it=25,keep=.45):
  keep=np.asarray(keep,float)
  if keep.ndim:keep=keep[:,None]
  w=lap(w.astype(float),t,it,.5);leg=(w[:,10:]*(1-keep)).sum(1);w[:,10:]=w[:,10:]*keep;w[:,0]+=leg;return w/w.sum(1,keepdims=True)
kp_=lambda p:np.interp(p[:,1],[.72,.86],[1,.6])
p,t,w=G('shirt');w=calm(w,t,25,kp_(p));p=p+normals(p,t)*(.008*np.clip((.98-p[:,1])/.07,0,1))[:,None];n=normals(p,t);s,ax=tube(p,bind,(4,7),.17);s0,_=tube(p,bind,(4,7),.05)
R_=np.unique(rim(t));nk=R_[(p[R_,1]>1.40)&(np.abs(p[R_,0])<.16)];dn=cKDTree(p[nk]).query(p)[0];band=np.clip((.017-dn)/.0025,0,1);p=p+n*(.0022*band)[:,None]
cuffs=R_[(s[R_]>.1)];dc=cKDTree(p[cuffs]).query(p)[0];hem=R_[p[R_,1]<1.0];dh=cKDTree(p[hem]).query(p)[0];ed=np.minimum(dc,dh);p=p+n*(.0012*np.clip((.012-ed)/.002,0,1)-.004*np.clip((.003-ed)/.003,0,1))[:,None];n=normals(p,t)
u=np.stack([(np.arctan2(-(p[:,2])/.125,p[:,0]/.19)/(2*np.pi))%1,np.interp(-p[:,1],[-1.545,-1.25,-.877],[0,.52  ,.995])],1)
m=np.full(len(p),2);dat=np.stack([np.clip(dn/.06,0,1),np.clip(ed/.06,0,1),np.ones(len(p))],1);p,t,u,L,(w,n,m,s0,dat)=seam(p,t,u,w,n,m,s,dat);lk=rimlock(len(p),t);lk[L]=1;lk=np.where((lk==1)&~L,2,lk)
add(p,t,n,u,w,dat,m,s0,np.where(m==4,3,1.),lk)
# ---- shorts, socks, boots
p,t,w=G('shorts');w=calm(w,t,25,kp_(p));p,t,w,_=compact(p,t[(p[t][:,:,1]<.935).all(1)],w);n=normals(p,t);R_=np.unique(rim(t));hem=R_[p[R_,1]<.75];dh=cKDTree(p[hem]).query(p)[0];p=p+n*(.0014*np.clip((.014-dh)/.002,0,1)-.004*np.clip((.003-dh)/.003,0,1))[:,None];n=normals(p,t)
sd=np.arctan2(p[:,2]-.0,np.abs(p[:,0])-.06);add(p,t,n,np.stack([np.clip(dh/.1,0,1),np.clip(sd/np.pi*.5+.5,0,1)],1),w,rgb(len(p)),np.full(len(p),5),np.zeros(len(p)),np.ones(len(p)),rimlock(len(p),t))
p,t,w=G('sock');n=normals(p,t);add(p,t,n,np.stack([np.clip((p[:,1])/.45,0,1),np.arctan2(p[:,0],p[:,2])/(2*np.pi)+.5],1),w,np.stack([np.clip((p[:,1]-.3)/.13,0,1)]*3,1),np.full(len(p),6),np.zeros(len(p)),np.ones(len(p)),rimlock(len(p),t))
p,t,w=G('boot');n=normals(p,t);y0=np.quantile(p[:,1],.02)
bx=[p[np.sign(p[:,0])==q,0].mean() for q in(1,-1)];x_=p[:,0]-np.where(p[:,0]>0,bx[0],bx[1]);add(p,t,n,np.stack([np.clip((p[:,2]+.10)/.30,0,1),np.clip(x_/.1+.5,0,1)],1),w,rgb(len(p)),np.where(p[:,1]<-.0225,9,8),p[:,1]*0,np.ones(len(p)),rimlock(len(p),t))
V=np.concatenate(V);Nn=np.concatenate(Nn);U=np.concatenate(U);Wt=np.concatenate(Wt);C=np.concatenate(C);M=np.concatenate(M).astype(int);S=np.concatenate(S);IMP=np.concatenate(IMP);LOCK=np.concatenate(LOCK);sizes=[len(x) for x in T];T=np.concatenate(T)
# ---- light: open sky at each point, wide and tight
def ao(r,mx):
  out=np.zeros(len(V),np.float32);v,nn,tt=f32(V),f32(Nn),i32(T);L.ao(f(v),f(nn),len(v),f(v),f(tt),len(tt),r,ctypes.c_float(mx),f(out));return out
from kit import L
a1,a2=ao(96,.16),ao(64,.03);A_=np.clip(.25+.75*a1,0,1)*np.clip(.35+.65*a2,0,1)**.9
# hidden skin just inside cloth is dark anyway; soften a little so faces do not look dirty
face=(M==1)|(M==10);A_=np.where(face,.35+.65*A_,A_);_q,_i=np.unique(V.round(5),axis=0,return_inverse=True);_i=_i.ravel();A_=(np.bincount(_i,A_)/np.bincount(_i))[_i]
# ---- three levels of detail from the same points
tg=[[6400,4300,90,7600,2700,1100,2700],[1800,1250,40,1900,760,380,620],[560,640,60,900,360,200,240]]
f_=f
lods=[]
for q in tg:
  out=[];b=0
  for k,(n_,g_) in enumerate(zip(sizes,q)):
    tt=T[b:b+n_];b+=n_
    if g_==0:continue
    vi,loc=np.unique(tt,return_inverse=True);loc=i32(loc.reshape(-1,3)).copy();lk=LOCK[vi].copy()
    if q is tg[2] :lk=np.where(lk==2,2,lk)
    m=L.simp(f(f32(V[vi])),len(vi),f(loc),len(loc),f(i32(lk)),f(f32(IMP[vi])),f(f32(Nn[vi])),min(g_,n_));out.append(vi[loc[:m]])
  lods.append(np.concatenate(out));print('lod',[len(x) for x in out],len(lods[-1]))
used=np.unique(np.concatenate(lods));mp=np.full(len(V),-1);
# points in the order the coarse level needs them first
order=[];seen=np.zeros(len(V),bool)
for l_ in lods[::-1]:
  z=np.unique(l_);z=z[~seen[z]];order.append(z);seen[z]=1
order=np.concatenate(order);mp[order]=np.arange(len(order));lods=[mp[x] for x in lods];n=len(order);print('points',n)
V,Nn,U,Wt,C,M,S,A_=[x[order] for x in(V,Nn,U,Wt,C,M,S,A_)]
ix=np.argsort(-Wt,1)[:,:4];wv=np.take_along_axis(Wt,ix,1);wv/=wv.sum(1,keepdims=True);wb=np.round(wv*255).astype(int);wb[:,0]+=255-wb.sum(1)
buf=np.zeros(n,dtype=[('p','<i2',4),('n','i1',4),('u','<u2',2),('b','u1',4),('w','u1',4),('c','u1',4)])
buf['p'][:,:3]=np.round(V/2*32767);buf['p'][:,3]=np.round(np.clip(S,-1,1)*32767);buf['n'][:,:3]=np.round(Nn*127);buf['n'][:,3]=np.round(A_*127)
buf['u']=np.round(np.clip(U,0,1.999)/2*65535);buf['b']=ix;buf['w']=wb;buf['c'][:,:3]=np.round(C*255);buf['c'][:,3]=M*16
idx=np.concatenate([x.ravel() for x in lods]).astype('<u2');assert n<65536
inv=[]
for R,pt in bind:m=np.eye(4);m[:3,:3]=R.T;m[:3,3]=-R.T@pt;inv+=[float(x) for x in m.T.ravel().round(6)]
ey=float(np.mean([ep[np.sign(ep[:,0])==q].mean(0)[1] for q in(-1,1)]));sc=[]
for x in lods:
  x=x[(M[x]==1).all(1)];c=V[x].mean(1);a=np.abs(np.arctan2(c[:,0],c[:,2]-HC[1]));y=c[:,1]-ey;yo=np.where(y>0,y*.135/(HY1-ey),y*.114/.124)
  sc.append(x[(yo>np.interp(a,[0,.7,1.1,1.45,1.75,2.2,np.pi],[.03,.03,.0,-.05,-.06,-.105,-.12]))&(np.abs(c[:,0])<np.where(yo<.03,.0755,9))])
idx=np.concatenate([x.ravel() for x in lods+sc]).astype('<u2');print('scalp',[len(x) for x in sc])
hdr=json.dumps(dict(n=n,hair=[len(x)*3 for x in sc],hc=float(HC[1]),ey=ey,hy=float(HY1),lod=[len(x)*3 for x in lods],inv=inv,bones=BN),separators=(',',':')).encode();hdr+=b' '*((4-(len(hdr)+4)%4)%4)
open('player.bin','wb').write(np.uint32(len(hdr)).tobytes()+hdr+buf.tobytes()+idx.tobytes());import os;print(os.path.getsize('player.bin')//1024,'KB')
eyes=[ep[np.sign(ep[:,0])==q].mean(0) for q in(-1,1)]
np.savez('head.npz',V=V,T=lods[0][np.isin(M[lods[0]],(1,10)).all(1)],N=Nn,U=U,HY=[HY0,HY1],HC=HC,eyes=eyes,A=A_)
pal=np.array([[.62,.45,.36],[.62,.45,.36],[.1,.6,.38],[.1,.6,.38],[.95,.8,.2],[.85,.85,.88],[.1,.55,.35],[.95,.8,.2],[.9,.25,.4],[.95,.95,.95],[.9,.9,.9],[.62,.45,.36],[.62,.45,.36]])
for k in range(3):np.savez(f'lod{k}.npz',P=V,T=lods[k],C=np.where(((M==2)&(C[:,0]<.27))[:,None],pal[4],pal[M])*A_[:,None]*np.where((M<2)[:,None]|(M>9)[:,None],C,1))

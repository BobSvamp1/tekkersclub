import json,ctypes
from hd import *
from scipy.spatial import cKDTree
from scipy.ndimage import gaussian_filter,distance_transform_edt
import view
K=np.load('../body/kit.npz');kp,kt,kw=K['skinP'],K['skinT'],K['skinW'];d,ii=cKDTree(P).query(kp);print('kit skin vs base: max gap',d.max())
hdj=np.load('../body/head.npz');HY0,HY1=hdj['HY'];HC=hdj['HC']
isf=(kw[:,3]+kw[:,2]>.5)&(kp[:,1]>HY0);S0=ii[kt[isf[kt].all(1)]]   # exactly the triangles the body mesh calls face
print('face tris',len(S0))
_ut=np.unique(np.concatenate([np.array(f_) for f_,_ in G['helper-upper-teeth']]));P[_ut,1]-=.0035;P[_ut,2]+=.001
V=P.copy();ey=np.array([V[np.unique(np.concatenate([np.array(f) for f,_ in G['helper-%s-eye'%s]]))].mean(0) for s in'rl']);ER=np.linalg.norm(V[np.unique(np.concatenate([np.array(f) for f,_ in G['helper-l-eye']]))]-ey[1],axis=1).max();print('eyes',ey.round(4).tolist(),'r',ER)
# --- smooth the face: one round of Loop-like subdivision where the camera looks
def headuv(p):
  a=np.arctan2(p[:,0],p[:,2]-HC[1]);q=np.abs(a)/np.pi;g=np.sign(a)*(1.75*q-.75*q*q);return np.stack([.5+.5*g,np.clip((HY1-p[:,1])/(HY1-HY0),0,1)*.96],1)
SH={}
mac=lambda r:T_(f'macrodetails/{r}-male-young')
a_,b_,c_=mac('african'),mac('asian'),mac('caucasian');mx=.34*a_+.33*b_+.33*c_;SH['af']=a_-mx;SH['as']=b_-mx;SH['ca']=c_-mx
hm=W[:,3]*(P[:,1]>1.6)
for k in('af','as','ca'):
  D_=SH[k];top=(P[:,1]>1.72)&(W[:,3]>.9);D_-=D_[np.unique(S0)][P[np.unique(S0),1]<HY0+.01].mean(0)
S2=lambda n:T_(n%'l')+T_(n%'r')
for k,n in dict(square='head/head-square',oval='head/head-oval',tri='head/head-triangular',round='head/head-round',fat='head/head-fat-incr',age='head/head-age-incr',nw='nose/nose-scale-horiz-incr',nl='nose/nose-scale-vert-incr',hump='nose/nose-hump-incr',nup='nose/nose-point-up',npw='nose/nose-point-width-incr',nfl='nose/nose-flaring-incr',nd='nose/nose-scale-depth-incr',cw='chin/chin-width-incr',cp='chin/chin-prominent-incr',ch='chin/chin-height-incr',cl='chin/chin-cleft-incr',jaw='chin/chin-bones-incr',mw='mouth/mouth-scale-horiz-incr',ul='mouth/mouth-upperlip-volume-incr',ll='mouth/mouth-lowerlip-volume-incr',mu='mouth/mouth-angles-up',bl='eyebrows/eyebrows-trans-down',ba='eyebrows/eyebrows-angle-up').items():SH[k]=T_(n)
for k,n in dict(es='eyes/%s-eye-scale-incr',eh='eyes/%s-eye-height2-incr',ef='eyes/%s-eye-eyefold-down',eo='eyes/%s-eye-trans-out',eb='eyes/%s-eye-bag-incr',cb='cheek/%s-cheek-bones-incr',cv='cheek/%s-cheek-volume-decr',ew='ears/%s-ear-wing-incr').items():SH[k]=S2(n)
# --- mesh
tri=[];vid=[];uvo=[];mat=[]
def ctri(gs,m):
  o=[]
  for g in gs:
    for f,t in G[g]:
      for i in range(1,len(f)-1):o.append(((f[0],f[i],f[i+1]),(t[0],t[i],t[i+1])))
  return np.array([x[0] for x in o]),np.array([x[1] for x in o])
bt,bvt=ctri(['body'],1);key={tuple(sorted(t)):i for i,t in enumerate(bt.tolist())};sel=[key[tuple(sorted(t))] for t in S0.tolist() if tuple(sorted(t)) in key];print('matched',len(sel),'of',len(S0))
EXN=['blink','wide','slit','bdown','bin_','bup','open','smile','frown','stretch','snarl','press','part','nose','later','dret']
parts=[(S0,1),(EY,10),(TE,13),(TO,14)]
Pv=[];Ids=[];Uu=[];Mm=[];Tt=[];o=0
for t,m in parts:
  u,inv=np.unique(t,return_inverse=True);inv=inv.reshape(-1,3);uv=headuv(P[u])
  if m==1:
    dd=np.ptp(uv[inv][:,:,0],1)>.5;hi=dd[:,None]&(uv[inv][:,:,0]<.5);ids=np.unique(inv[hi]);mp={i:len(u)+k for k,i in enumerate(ids)};inv=inv.copy();inv[hi]=[mp[i] for i in inv[hi]];uv=np.concatenate([uv,uv[ids]+[1,0]]);u=np.concatenate([u,u[ids]])
  Ids.append(u);Uu.append(uv);Mm.append(np.full(len(u),m));Tt.append(inv+o);o+=len(u)
Ids=np.concatenate(Ids);Uu=np.concatenate(Uu);Mm=np.concatenate(Mm);Tt=np.concatenate(Tt);n=len(Ids);X=P[Ids];print('points',n,'tris',len(Tt))
# one more level of detail on the front of the face
def sub(front):
  global Ids,Uu,Mm,Tt,n,X,Wm,Dm
  T=Tt;E_=np.sort(np.concatenate([T[:,[0,1]],T[:,[1,2]],T[:,[2,0]]]),1)
weld=np.unique(Ids*20+Mm,return_inverse=True)[1].ravel();first=np.full(weld.max()+1,-1);
for i,w_ in enumerate(weld):
  if first[w_]<0:first[w_]=i
weld=first[weld]
N=normals(X,weld[Tt])[weld];N=np.where(Mm[:,None]==10,(X-ey[(X[:,0]>0).astype(int)])/np.linalg.norm(X-ey[(X[:,0]>0).astype(int)],axis=1,keepdims=True),N)
f=lambda a:a.ctypes.data_as(ctypes.c_void_p);L=ctypes.CDLL('./cl.so')
def ao(r,mxd,occ):
  out=np.zeros(n,np.float32);v,nn,tt=[np.ascontiguousarray(q,k) for q,k in((X,np.float32),(N,np.float32),(occ,np.int32))];L.ao(f(v),f(nn),n,f(v),f(tt),len(tt),r,ctypes.c_float(mxd),f(out));return out
A=np.clip(.45+.6*ao(160,.10,Tt),0,1)*np.clip(.45+.6*ao(96,.02,Tt),0,1)
inside=(Mm==1)&(X[:,2]<ey[0][2]+.012)&(np.abs(X[:,0])<.03)&(X[:,1]<ey[0][1]-.045)&(X[:,1]>ey[0][1]-.1)&(ao(64,.04,Tt)<.35)
_im=cv2.imread('/home/claude/makehumancommunity/mpfb2/src/mpfb/data/textures/mpfb_inside-mouth.jpg',0);vt=np.zeros((len(P),2));vt[bt[sel].ravel()]=VT[bvt[sel].ravel()];u_=vt[Ids];inside=(Mm==1)&(_im[np.clip(((1-u_[:,1])*2047).astype(int),0,2047),np.clip((u_[:,0]*2047).astype(int),0,2047)]>60)
print('inside',inside.sum(),(X[inside].min(0)*1000).round(),(X[inside].max(0)*1000).round());tm=Mm==13;print('teeth',(X[tm].min(0)*1000).round(),(X[tm].max(0)*1000).round());A[Mm>=13]=.75;A[Mm==10]=1
# lids: how close skin is to the eyeball
de=np.minimum(*[np.abs(np.linalg.norm(X-e,axis=1)-ER) for e in ey]);fr_=(X[:,2]>ey[0][2]+.004)
lash=np.where((Mm==1)&fr_,np.clip(1-(de-.0002)/.0016,0,1),0)
C=np.stack([lash,inside.astype(float),np.zeros(n)],1)
edge=np.zeros(n);yy=X[:,1]-HY0;edge=np.clip((yy-.004)/.035,0,1);edge=edge*edge*(3-2*edge)
# scalp stays put so hair still fits: morphs fade out over the crown and the back of the head
yo=(X[:,1]-ey[0][1]);back=np.clip((HC[1]+.035-X[:,2])/.05,0,1);crown=np.clip((yo-.050)/.035,0,1);fade=edge*np.clip(1-np.maximum(crown,np.where(yo>-.02,back,back*.6)),0,1)
ear=(np.abs(X[:,0])>.072)&(yo<.03)&(yo>-.06)
# --- textures in the unwrapped layout
TW,TH=1024,768
def ras(uv,t,col):
  px=np.stack([uv[:,0]*TW,uv[:,1]*TH,col[:,3]*1000],1).astype(np.float32);z=np.full(TW*TH,-1e9,np.float32);o_=np.zeros(TW*TH*6,np.float32);c=np.ascontiguousarray(col[:,:3].astype(np.float32));nn=np.zeros_like(c);t=np.ascontiguousarray(t.astype(np.int32))
  for dx in(0,-TW):
    q=np.ascontiguousarray(px+np.array([dx,0,0],np.float32));view.L.ras(f(q),f(nn),f(c),f(t),len(t),TW,TH,f(z),f(o_))
  return o_.reshape(TH,TW,6)[...,3:],z.reshape(TH,TW)>-1e8
S=bt[sel];cor=S.ravel();cv=headuv(P[cor]);tt=np.arange(len(cor)).reshape(-1,3);w_=np.ptp(cv[tt][:,:,0],1)>.5
for i in np.where(w_)[0]:
  j=tt[i];cv[j,0]+=(cv[j,0]<.5)
rad=np.hypot(P[cor][:,0],P[cor][:,2]-HC[1]);mk,ok=ras(cv,tt,np.c_[VT[bvt[sel].ravel()],np.zeros(len(cor)),rad])
g=lambda n_:cv2.imread('/home/claude/makehumancommunity/mpfb2/src/mpfb/data/textures/mpfb_%s.jpg'%n_,0).astype(np.float32)/255
smp=lambda im:cv2.remap(im,(mk[...,0]*im.shape[1]).astype(np.float32),((1-mk[...,1])*im.shape[0]).astype(np.float32),1)*ok
lips=smp(g('lips'));lips=gaussian_filter(np.clip(lips*1.4,0,1),1.2);ys,xs=np.where(lips>.5);print('lips box',xs.min(),xs.max(),ys.min(),ys.max())
pos,_=ras(np.c_[Uu],Tt[Mm[Tt[:,0]]==1],np.c_[X,np.hypot(X[:,0],X[:,2]-HC[1])]);i=distance_transform_edt(~ok,return_distances=False,return_indices=True);pos=pos[i[0],i[1]]
lx=(xs.min()+xs.max())/2;ly=(ys.min()+ys.max())/2;lw=(xs.max()-xs.min())/2;lh=(ys.max()-ys.min())/2
yy_,xx_=np.mgrid[0:TH,0:TW].astype(np.float32);px_=pos[...,0]*1000;py_=(pos[...,1]-ey[0][1])*1000
ml=pos[(lips>.5)];my=(ml[:,1].mean()-ey[0][1])*1000;mw=np.ptp(ml[:,0])*500;mh=np.ptp(ml[:,1])*500;print('mouth mm',my,mw,mh)
rng=np.random.default_rng(5)
def strokes(dens,cnt,ln,wd,dirf,seed):
  """hairs: short tapered lines laid where density allows"""
  r=np.random.default_rng(seed);im=np.zeros((TH*2,TW*2),np.uint8);ys_,xs_=np.where(dens>.02);p_=dens[ys_,xs_];pk=r.choice(len(ys_),cnt,p=p_/p_.sum())
  for k in pk:
    x,y=xs_[k]+r.random(),ys_[k]+r.random();a=dirf(x,y)+r.normal(0,.22);l=ln*(.6+.8*r.random());c=int(120+135*r.random());b=r.normal(0,.18);x2,y2=x+np.cos(a)*l*.5,y+np.sin(a)*l*.5;x3,y3=x2+np.cos(a+b)*l*.5,y2+np.sin(a+b)*l*.5
    pts=(np.array([[x,y],[x2,y2],[x3,y3]])*2*16).astype(np.int32);t_=im.copy() if 0 else im;cv2.polylines(im,[pts.reshape(-1,1,2)],False,c,wd,cv2.LINE_AA,4)
  return cv2.resize(im,(TW,TH),interpolation=cv2.INTER_AREA).astype(np.float32)/255
# brows: over the socket, following the ridge the brow muscles move
bv=np.abs(E['bup']).max(1);bi=np.unique(S0);bi=bi[(bv[bi]>bv.max()*.45)];print('brow at mm',((P[bi].mean(0)-ey[0])*1000).round(1),(np.array([P[bi][:,0].min(),P[bi][:,0].max(),P[bi][:,1].min()-ey[0][1],P[bi][:,1].max()-ey[0][1]])*1000).round(1))
ax=np.abs(px_);t=np.clip((ax-11)/(52-11),0,1);arc=np.interp(t,[0,.3,.65,1],[15.5,18.5,20.5,14.5]);th=np.interp(t,[0,.12,.45,.75,1],[3.2,4.3,3.9,2.7,.7]);bd=np.exp(-((py_-arc)/th)**4)*np.clip((ax-9.5)/4,0,1)*np.clip((54-ax)/4,0,1)*(pos[...,2]>HC[1]+.02)
def bdir(x,y):
  s=1 if x>TW/2 else -1;q=min(1,max(0,(abs(px_[int(min(y,TH-1)),int(min(x,TW-1))])-11)/41));a=np.interp(q,[0,.15,.5,1],[-1.25,-.7,-.2,.35]);return a if s>0 else np.pi-a
brow=np.clip(strokes(bd**1.5,1500,14,1,bdir,1)*1.0+gaussian_filter(bd,4)*.30,0,1)*np.clip(gaussian_filter(bd,2)*2.2,0,1)
fz=pos[...,2]>HC[1]-.0
# beard: three regions that can be mixed
dx=px_/mw;dy=(py_-my)/mh
must=np.exp(-(np.maximum(0,ax-mw*.98)/4.5)**2)*np.clip((py_-(my+mh*.75*np.sqrt(np.clip(1-np.minimum(1,dx**2),0,1))))/1.6,0,1)*np.clip((my+mh+9.5-ax*.16-py_)/3,0,1)
side_=np.exp(-((ax-mw-3.5-np.clip(my-py_,0,30)*-.12)/4.2)**2)*np.clip((my+8-py_)/9,0,1)*np.clip((py_-(my-30))/14,0,1)*.8
chin=np.clip(np.exp(-(ax/21)**4)*np.clip((my-mh-2.2-py_)/2.5,0,1)*np.clip((ax+ (my-mh-py_)*1.0-4.5)/3,0,1)*1.+side_,0,1)
# cheek line falls from the ear to the corner of the mouth
cl=np.interp(ax,[mw,40,58,70,80],[my+1,my+3,my+16,my+34,-2]);jaw=np.clip((cl-py_)/15,0,1)**1.3*np.clip((ax-mw*.9-3)/7,0,1)*np.clip((pos[...,2]-(HC[1]-.012))/.014,0,1)
low=np.clip((py_-(my-58))/10,0,1);frt=np.clip((pos[...,2]-HC[1]-.03)/.01,0,1);must*=frt;chin*=frt;lipm=1-np.clip(lips*2.5,0,1);must,chin,jaw=[gaussian_filter(q*low*lipm*ok,3.5) for q in(must,chin,jaw)]
jaw=np.maximum(jaw,np.clip((my-31-py_)/6,0,1)*low*np.exp(-(ax/50)**6)*lipm*ok*(pos[...,2]>HC[1]))
dn=lambda x,y:(np.pi/2+np.clip((x-TW/2)/300,-.6,.6)*-1)
sm,sc_,sj=strokes(must,5200,9,1,lambda x,y:np.pi/2-np.clip((x-TW/2)/60,-1,1)*.9,2),strokes(chin,6500,11,1,dn,3),strokes(jaw,21000,10,1,lambda x,y:np.pi/2-np.sign(x-TW/2)*.35,4)
# skin tone: what is left of the average face when light, eyes, brows and mouth are taken away
av=cv2.imread('avg.png')[:288,:384].astype(np.float32);av=cv2.resize(av,(TW,TH),interpolation=cv2.INTER_CUBIC)@np.array([.2,.5,.3],np.float32);hp=av/gaussian_filter(av,26);ms=np.clip(gaussian_filter(((np.abs(py_+1)<13)&(ax>14)&(ax<52)|(bd>.05)|(lips>.05)|(np.abs(py_-my)<16)&(ax<34)).astype(np.float32),7)*1.6,0,1);tone=1+(hp-1)*(1-ms)*np.clip(1-np.maximum(0,ax-55)/12,0,1)*np.clip((45-py_)/12,0,1)*np.clip((py_-(my+12))/8,0,1)
tone=np.clip(.5+(tone-1)*1.4,0,1)
q=lambda a:(np.clip(a,0,1)*255).astype(np.uint8)
from PIL import Image
at=np.vstack([np.dstack([q(lips),q(brow),q(tone)]),np.dstack([q(np.maximum(sm,must*.0)),q(sc_),q(sj)])]);dens=np.dstack([q(must),q(chin),q(jaw)]);dens=cv2.resize(dens,(TW//2,TH//2))
Image.fromarray(at).save('facemap.webp',quality=86,method=6);cv2.imwrite('fm.png',np.hstack([at[:TH],at[TH:],cv2.resize(dens,(TW,TH))])[...,::-1]);print('map',os.path.getsize('facemap.webp')//1024,'KB')
# --- file
sp=[];
def pack(D_,fd):
  d=D_[Ids]*fd[:,None];m=np.abs(d).max();k=np.where(np.abs(d).max(1)>m/255)[0];return k.astype('<u2'),np.round(d[k]/m*127).astype(np.int8),float(m/127)
fe=edge.copy();fe[Mm>=10]=1;fs=fade.copy();fs[ear]=edge[ear];fs[Mm>=10]=1
blob=b'';mh=[]
def push(a):
  global blob
  o=len(blob);blob+=a.tobytes();blob+=b'\0'*(-len(blob)%4);return o
for nm,D_,fd in[(k,E[k],fe) for k in EXN]+[(k,SH[k],fs) for k in SH]:
  k,d,s=pack(D_,fd);mh.append([nm,len(k),s,push(k),push(d)])
bt_=np.zeros(n,dtype=[('p','<i2',4),('n','i1',4),('u','<u2',2),('b','u1',4),('w','u1',4),('c','u1',4)])
wh=np.where(Mm==1,W[Ids,3],1.);wn=np.where(Mm==1,W[Ids,2],0.);wt=np.clip(1-wh-wn,0,1);ww=np.stack([wh,wn,wt,wt*0],1);ww/=ww.sum(1,keepdims=True);wb=np.round(ww*255).astype(int);wb[:,0]+=255-wb.sum(1)
bt_['p'][:,:3]=np.round(X/2*32767);bt_['n'][:,:3]=np.round(N*127);bt_['n'][:,3]=np.round(A*127);bt_['u']=np.round(np.clip(Uu,0,1.999)/2*65535);bt_['b']=[3,2,1,0];bt_['w']=wb;bt_['c'][:,:3]=np.round(C*255);bt_['c'][:,3]=Mm*16
# scalp, as in the body file
c_t=X[Tt].mean(1);aa=np.abs(np.arctan2(c_t[:,0],c_t[:,2]-HC[1]));e0=float(ey[:,1].mean());y=c_t[:,1]-e0;yo=np.where(y>0,y*.135/(HY1-e0),y*.114/.124)
sc=Tt[(Mm[Tt]==1).all(1)&(yo>np.interp(aa,[0,.7,1.1,1.45,1.75,2.2,np.pi],[.03,.03,.0,-.05,-.06,-.105,-.12]))&(np.abs(c_t[:,0])<np.where(yo<.03,.0755,9))]
lock=(edge<=0)
h=dict(n=n,v=push(bt_),i=push(np.concatenate([Tt,sc]).astype('<u2')),t=len(Tt)*3,s=len(sc)*3,w=push(weld.astype('<u2')),k=push(lock.astype(np.uint8)),eye=[[float(q) for q in e] for e in ey],er=float(ER),ex=len(EXN),m=mh)
hj=json.dumps(h,separators=(',',':')).encode();hj+=b' '*(-(len(hj)+4)%4);open('head.bin','wb').write(np.uint32(len(hj)).tobytes()+hj+blob);print('head.bin',(len(hj)+len(blob))//1024,'KB','inside pts',inside.sum(),'lash pts',(lash>.5).sum())

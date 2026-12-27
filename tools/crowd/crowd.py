import sys,numpy as np,cv2
sys.path.insert(0,'/home/claude/body');import mh,bind as BD
from view import normals,L,ctypes
from kit import lap
import kit
n_=lambda v:np.array(v,float)/np.linalg.norm(v)
def person2(sex,age,weight,muscle,mix):
  V,VT,F=mh.load();w={'maxweight':max(0,weight*2-1),'averageweight':1-abs(weight*2-1),'minweight':max(0,1-2*weight)};m={'averagemuscle':1-muscle,'maxmuscle':muscle}
  for r,a in zip(('african','asian','caucasian'),mix):mh.target(V,f'macrodetails/{r}-{sex}-{age}',a)
  for k,a in m.items():
    for q,b in w.items():
      if a*b>0:mh.target(V,f'macrodetails/universal-{sex}-{age}-{k}-{q}',a*b)
  return V,VT,F
CH=[('male','young',.45,.4,(0,.2,.8),'short'),('male','young',.55,.2,(.9,0,.1),'buzz'),('female','young',.4,.2,(.1,.2,.7),'long'),('male','old',.78,.1,(0,.1,.9),'bald'),('female','young',.5,.1,(.8,0,.2),'puff'),('male','young',.8,.2,(.2,.6,.2),'cap'),('female','old',.6,.1,(0,.3,.7),'bob'),('male','young',.4,.3,(0,.9,.1),'mop')]
# arm directions (left arm; the right is mirrored): upper arm, forearm
P0=dict(stand=((.28,-.95,.05),(.05,-.95,.30)),clapA=((.35,-.80,.45),(-.62,.45,.62)),clapB=((.62,-.70,.35),(-.05,.62,.78)),up=((.62,.76,.12),(.28,.95,.05)),fist=((.28,-.95,.05),(-.2,-.4,.9)),scarf=((.72,.66,.15),(.35,.93,.05)))
RF=dict(fist=((-.42,.86,.25),(-.05,.98,.2)))
VS=-1;W0,H0=112,176;SP=1.86;YB=.44 # one sprite: metres tall
def build(c):
  sex,age,wt,mu,mx,hair=c;old=mh.person;mh.person=lambda **k:person2(sex,age,wt,mu,mx);BD.person=mh.person
  P,VT,F,W,bind,V=BD.build();mh.person=old;P=P.astype(float);tall=.93 if sex=='female' else 1.0
  body=[(q[0],q[i],q[i+1]) for g,q,_ in F if g=='body' for i in(1,2)];eye=[(q[0],q[i],q[i+1]) for g,q,_ in F if g in('helper-l-eye','helper-r-eye') for i in(1,2)]
  T=np.array(body);E=np.array(eye);u=np.unique(T);mp=np.full(len(P),-1);mp[u]=np.arange(len(u));T=mp[T];eu=np.unique(E);ec=[P[eu][np.sign(P[eu,0])==s].mean(0) for s in(1,-1)];ez=P[eu,2].max();P=P[u];W=W[u];N=normals(P,T);arm=W[:,4:10].sum(1);hand=W[:,6]+W[:,9];head=W[:,3]
  col=np.zeros((len(P),3));skin=np.ones(len(P));
  long=hair in('long','bob','mop','bald','cap');sleeve=np.zeros(len(P))
  for k in(4,7):
    R,pt=bind[k];s=-(P-pt)@R[:,1];side=(np.sign(P[:,0])==np.sign(pt[0]))&(arm>.5);sleeve=np.where(side,s,sleeve)
  cloth=((arm<.5)&(P[:,1]>.93)&(head+W[:,2]<.55)&(P[:,1]<1.515))|((arm>.4)&(hand<.4)&((sleeve<.21)|long))|((P[:,1]<1.52)&(np.abs(P[:,0])>.085)&(arm<.5)&(P[:,1]>1.38));legs=(P[:,1]<.93)&(arm<.5)
  q=lap(P,T,16,.5);q3=lap(q,T,60,.5);tr=((P[:,1]>1.0)&(P[:,1]<1.42)&(arm<.35)&(P[:,2]>0))[:,None];q=np.where(tr,q3,q);P2=np.where(cloth[:,None],q+N*(.016 if hair!='bald' else .010),P);P=np.where(legs[:,None],q+N*.012,P2);
  col[:]=[0,1,0];col[cloth]=[1,0,0];col[legs]=[0,0,.55]
  # hair: the scalp grown outwards
  cy=ec[0][1];y=P[:,1]-cy;hz=(P[head>.5,2].min()+P[head>.5,2].max())/2;a=np.abs(np.arctan2(P[:,0],P[:,2]-hz));ln=np.interp(a,[0,.7,1.1,1.45,1.75,2.2,np.pi],[.075,.066,.034,.0,-.01,-.075,-.095]);ears=np.abs(P[:,0])>.077
  low={'long':.30,'bob':.13,'puff':.02}.get(hair,0);th={'short':.012,'buzz':.004,'long':.02,'bald':0,'puff':.055,'cap':.012,'bob':.026,'mop':.022}[hair]
  hr=(head>.4)&(y>ln-(.02 if low else 0)-(.03 if hair=='mop' else 0))&(~ears|(y>.03)) if hair!='bald' else (head>.4)&(y>ln-.01)&(y<.02)&(a>1.3)&~ears
  up=np.clip((y-ln)/.05,0,1)[:,None];rn=np.random.default_rng(3).normal(0,1,len(P))[:,None];P=np.where(hr[:,None],P+N*(th*up+(.004 if th else .004)*rn*up),P);col[hr]=[0,0,.35] if hair!='bald' else [0,.25,.6]
  if hair=='cap':cp=hr&(y>.045);col[cp]=[1,0,0]
  # brows, mouth, eyes
  for e in ec:
    d=np.hypot((P[:,0]-e[0])/1.0,(P[:,1]-e[1]-.020)/.35);col[(d<.019)&(P[:,2]>hz+.05)]=[0,.25,.2]
    d=np.hypot((P[:,0]-e[0]),(P[:,1]-e[1])/.6);col[(d<.013)&(P[:,2]>hz+.05)]=[0,.25,.15]
  my=cy-.088;d=np.hypot(P[:,0]/1.0,(P[:,1]-my)/.3);col[(d<.022)&(P[:,2]>hz+.04)]=[0,.55,.08]
  if hair=='short':
    b=(head>.4)&(y<-.035)&(P[:,2]>hz+.0)&(np.hypot(P[:,0],(P[:,1]-my)/.45)>.02);col[b]=[0,.62,.15] # stubble
  extra=[]
  if low:# hair falling behind the shoulders and beside the face
    t=np.linspace(-np.pi*.0+.95,2*np.pi-.95,40);z=np.linspace(0,1,14);A,Z=np.meshgrid(t,z);r=1.02-.05*Z+.10*np.sin(Z*2.6);p=np.stack([np.sin(A)*.083*r,cy+.06-(low+.06)*Z,hz+np.cos(A)*.098*r],-1).reshape(-1,3);i=np.arange(40*14).reshape(14,40);f=np.concatenate([np.stack([i[:-1,:-1],i[1:,:-1],i[1:,1:]],-1).reshape(-1,3),np.stack([i[:-1,:-1],i[1:,1:],i[:-1,1:]],-1).reshape(-1,3)]);extra.append((p,f,np.tile([0,0,.35],(len(p),1)),3))
  if hair=='cap':
    p=[];f=[]
    for j in range(5):
      for i in range(13):b=(i/12-.5)*2.0;s=j/4;p.append([np.sin(b)*(.075+.028*s),cy+.052-.018*s,hz+np.cos(b)*(.088+.085*s)])
    for j in range(4):
      for i in range(12):q=j*13+i;f+=[(q,q+13,q+14),(q,q+14,q+1)]
    extra.append((np.array(p),np.array(f),np.tile([1,0,0],(len(p),1)),3))
  for p,f,c_,b in extra:
    w=np.zeros((len(p),16));w[:,b]=1;T=np.concatenate([T,f+len(P)]);P=np.concatenate([P,p]);W=np.concatenate([W,w]);col=np.concatenate([col,c_])
  return P,T,W,bind,col,tall
def pose(B,name,sway=0):
  P,T,W,bind,col,tall=B;Q=np.zeros_like(P);A=[(np.eye(3),np.zeros(3),np.zeros(3))]*16
  tilt=lambda v:v
  hands={}
  for sx,k in((1,4),(-1,7)):
    u,f=(RF[name] if sx<0 and name in RF else P0[name]);
    if not(sx<0 and name in RF):u=(u[0]*sx,u[1],u[2]);f=(f[0]*sx,f[1],f[2])
    u,f=n_(u),n_(f);R0,p0=bind[k];R1=BD.frame(u,f if abs(u@f)<.98 else f+np.array([0,0,.3]));A[k]=(R1@R0.T,p0,p0);p1=p0+u*.29;R2o,p2o=bind[k+1];x=R1[:,0];y=-f;x=n_(x-(x@y)*y);R2=np.stack([x,y,np.cross(x,y)],1);A[k+1]=(R2@R2o.T,p2o,p1);p2=p1+f*.26;R3o,p3o=bind[k+2];A[k+2]=(R2@R3o.T,p3o,p2+f*.03);hands[sx]=p2+f*.10
  for k in range(16):
    M,a,b=A[k];Q+=W[:,k:k+1]*((P-a)@M.T+b)
  T2,c=T,col
  if name=='scarf':
    a,b=hands[1],hands[-1];n=24;p=[];f=[];cc=[]
    for i in range(n+1):
      s=i/n;m=a*(1-s)+b*s+np.array([0,-.05*np.sin(np.pi*s),.03]);ex=(s-.5)*.0
      for v in(-.5,.5):p.append(m+np.array([0,v*.17,0]));cc.append([1,0,0] if (i//3)%2 else [0,0,1.9])
    for i in range(n):q=i*2;f+=[(q,q+1,q+3),(q,q+3,q+2)]
    for g,h in((a,1),(b,-1)):
      o=len(p);p+=[g+np.array([h*-.0,-.085,.03]),g+np.array([h*.07,-.085,.03]),g+np.array([h*.09,-.42,.05]),g+np.array([h*.01,-.42,.05])];cc+=[[1,0,0]]*4;f+=[(o,o+1,o+2),(o,o+2,o+3)]
    T2=np.concatenate([T,np.array(f)+len(Q)]);Q=np.concatenate([Q,np.array(p)]);c=np.concatenate([col,np.array(cc,float)])
  return Q*tall,T2,c
def sprite(Q,T,c,yaw,pitch=.22):
  s=3;W,H=W0*s,H0*s;N=normals(Q,T);cy,sy=np.cos(yaw),np.sin(yaw);cp,sp=np.cos(pitch),np.sin(pitch);R=np.array([[1,0,0],[0,cp,-sp],[0,sp,cp]])@np.array([[cy,0,-sy],[0,1,0],[sy,0,cy]]);p=Q@R.T;n=N@R.T;k=H/SP;px=np.ascontiguousarray(np.stack([W/2+p[:,0]*k,H-(p[:,1]-YB)*k,p[:,2]],1).astype(np.float32));z=np.full(W*H,-1e9,np.float32);o=np.zeros(W*H*6,np.float32);f=lambda a:a.ctypes.data_as(ctypes.c_void_p);nn=np.ascontiguousarray(n.astype(np.float32));cc=np.ascontiguousarray(c.astype(np.float32));tt=np.ascontiguousarray(T.astype(np.int32))
  L.ras(f(px),f(nn),f(cc),f(tt),len(tt),W,H,f(z),f(o));o=o.reshape(H,W,6);z=z.reshape(H,W);m=(z>-1e8).astype(np.float32);g=o[...,:3];g/=np.linalg.norm(g,axis=-1,keepdims=True)+1e-9;g*=np.where(g[...,2:]<0,-1,1)
  l=.34+.50*np.clip(g@n_([-.35,.75,.55]),0,1)+.22*np.clip(g[...,2],0,1)
  # contact shade from depth
  zz=np.where(m>0,z,np.where(m>0,z,-9)).astype(np.float32);zf=np.where(m>0,z,z[m>0].mean()).astype(np.float32);bl=cv2.GaussianBlur(zf,(0,0),9);l*=np.clip(1-3.2*np.clip(bl-zf,0,.2),.45,1)
  sh=o[...,3];sk=o[...,4];ot=o[...,5];lum=np.clip(l*np.where(ot>0,np.where(sh+sk>.05,1,ot),1),0,1);tot=np.maximum(sh+sk+np.maximum(ot,1e-3)*(sh+sk<.9),1e-3)
  G=np.clip(sh,0,1);B=np.clip(sk,0,1);out=np.stack([lum*m,G*m,B*m,m],-1);out=cv2.resize(out,(W0,H0),interpolation=cv2.INTER_AREA);a=np.maximum(out[...,3:],1e-3);out[...,:3]/=a;return out
if __name__=='__main__':
  names=['stand','clapA','clapB','up','fist','scarf'];rows=[]
  for ci,c in enumerate(CH):
    # three views: from the front, from his side (looking to the right of the picture) and from behind
    B=build(c);y0=(-.25,.2,-.1,.3,.1,-.3,.25,-.15)[ci]
    for v,y in enumerate((y0,VS*(1.25+y0*.6),np.pi+y0)):rows.append((v,ci,np.hstack([sprite(*pose(B,n),yaw=y) for n in names])))
    print(ci,c[5])
  G={(v,c):r for v,c,r in rows};A=np.vstack([np.hstack([np.vstack([G[v,c] for c in range(4)]),np.vstack([G[v,c] for c in range(4,8)])]) for v in range(3)]);print(A.shape)
  # bleed colours outwards so filtering never picks up black
  rgb=A[...,:3].astype(np.float32);al=A[...,3];known=(al>.4).astype(np.float32);x=rgb*known[...,None];k=known.copy()
  for _ in range(6):
    b=cv2.blur(x,(5,5));kb=cv2.blur(k,(5,5));new=(k<.5)&(kb>0);x[new]=(b/np.maximum(kb,1e-6)[...,None])[new];k[new]=1
  im=(np.clip(np.dstack([x,al]),0,1)*255).astype(np.uint8);np.save('atlas.npy',im)
  from PIL import Image;Image.fromarray(im,'RGBA').save('fans2.webp',quality=86,method=6,exact=True,alpha_quality=80);import os;print(os.path.getsize('fans2.webp')//1024,'KB')
  # preview with colours
  R=np.random.default_rng(5);f=im.astype(float)/255;pv=np.zeros(f.shape[:2]+(3,));sc=[(.95,.75,.62),(.36,.22,.16),(.93,.76,.66),(.9,.7,.6),(.42,.27,.2),(.8,.58,.44),(.92,.74,.64),(.88,.68,.52)];cl=[(.05,.6,.35),(.9,.75,.15),(.85,.87,.9),(.05,.6,.35),(.16,.2,.32),(.05,.6,.35),(.6,.2,.25),(.3,.35,.42)]
  for r in range(12):
    for h in range(2):
      s=np.s_[r*H0:(r+1)*H0,h*6*W0:(h+1)*6*W0];q=f[s];i=r%4+h*4;d=1-np.clip(q[...,1]+q[...,2],0,1);pv[s]=(q[...,:1]*(q[...,1:2]*np.array(cl[i])+q[...,2:3]*np.array(sc[i])+d[...,None]*np.array([.62,.58,.6])))*q[...,3:]+.13*(1-q[...,3:])
  cv2.imwrite('pv.png',(np.clip(pv,0,1)**.8*255).astype(np.uint8)[...,::-1])

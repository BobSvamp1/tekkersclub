import sys,os;sys.path.insert(0,'/home/claude/body');os.chdir('/home/claude/body')
import numpy as np,cv2
from kit import *
from scipy.ndimage import gaussian_filter as gf
P,VT,F_,W,bind,V0=build();P=P.astype(float);T=np.array([q for g,q0,_ in F_ if g=='body' for q in((q0[0],q0[1],q0[2]),(q0[0],q0[2],q0[3]))])
K=np.load('kit.npz');x0,t,w=K['shirtP'],K['shirtT'],K['shirtW'];sx,st=K['shortsP'],K['shortsT'];print(len(x0),x0.min(0),x0.max(0))
# body as it is under the kit, fine enough to catch the finer cloth
from kit import compact
p1,t1,w1,_=compact(P,T,W);tor=np.clip(w1[:,1]*1.4-.2,0,1)[:,None];ps=lap(p1,t1,25,.5);p1s=p1*(1-tor)+ps*tor;b2,bt2,_=subdiv(p1s,t1,w1);b2,bt2,_=subdiv(b2,bt2,None);bn=normals(b2,bt2);sn=normals(sx,st);up=sx[:,1]>.70
x,t2,w2=x0.copy(),t,w;print('fine',len(x))
g=np.random.default_rng(4);y=x[:,1]
# more cloth than body: a loose shirt, wider at the hem, and a pull from the shoulders. the hem is caught a little by the shorts
R=np.unique(rim(t2));R=R[(x[R,1]>1.40)&(np.abs(x[R,0])<.16)];pin=cKDTree(x[R]).query(x)[0]<.012
rest=x.copy()
k=np.clip((1.36-y)/.35,0,1);ax=np.abs(x[:,0]);torso=ax<.21
arm_=np.clip((ax-.17)/.05,0,1);rest[:,0]*=1+.05*k+.03;rest[:,2]*=1+(.05*k+.03)*(1-arm_)+.10*arm_;rest[:,1]=1.45+(rest[:,1]-1.45)*(1+.06*(1-arm_))
n0=normals(x,t2);lo=sum(np.sin((x@g.normal(size=3))*g.uniform(25,70)+g.uniform(0,6.3)) for _ in range(12))/12**.5;x=x+n0*(.0022*lo)[:,None]
bP=np.concatenate([b2,sx[up]]);bN=np.concatenate([bn,sn[up]])
import time;t0=time.time()
def rot(a,ax):
    c,q=np.cos(a),np.sin(a);return np.array([[c,-q,0],[q,c,0],[0,0,1]]) if ax=='z' else np.array([[c,0,q],[0,1,0],[-q,0,c]]) if ax=='y' else np.array([[1,0,0],[0,c,-q],[0,q,c]])
def pose(p,W_,f):
    """arms down by the side, the chest turned a little and one shoulder lower: what a man does when he just stands there"""
    a=np.clip(W_[:,4:7].sum(1),0,1);b=np.clip(W_[:,7:10].sum(1),0,1);o=p.copy()
    for wt,pt,s_ in((a,bind[4][1],-1),(b,bind[7][1],1)):o+=wt[:,None]*((p-pt)@(rot(s_*np.sign(bind[4][1][0])*f*.62,'z')@rot(-f*.10,'x')).T+pt-p)
    k=np.clip((o[:,1]-1.02)/.30,0,1)*f;q=o-[0,1.05,0];c,s=np.cos(k*.16),np.sin(k*.16);x_=q[:,0]*c+q[:,2]*s;z_=-q[:,0]*s+q[:,2]*c;t_=k*.07;return np.stack([x_*np.cos(t_)-q[:,1]*np.sin(t_),x_*np.sin(t_)+q[:,1]*np.cos(t_)+1.05,z_],1)
b0=b2.copy();_,_,bw=subdiv(p1s,t1,w1);_,_,bw=subdiv(subdiv(p1s,t1)[0],subdiv(p1s,t1)[1],bw);sw=K['shortsW']
g0=lap(g.normal(size=x.shape),t2,40,.5);g0/=np.abs(g0).std();x=x+normals(x,t2)*(.003*np.clip(g0[:,:1],-2,2))
x=sim(x,t2,bP,bN,pin,120,1.0,gap=.0065,grav=2.2,bend=.05,rest=rest,iters=60)
ST=12;px=x0
for r in range(1,ST+1):
    B=pose(b0,bw,r/ST);S_=pose(sx,sw,r/ST);c1=pose(x0,w,r/ST);x=x+(c1-px);px=c1
    bP=np.concatenate([B,S_[up]]);bN=np.concatenate([normals(B,bt2),normals(S_,st)[up]])
    x=sim(x,t2,bP,bN,pin,60,1.0,gap=.0065,grav=2.2,bend=.05,rest=rest,iters=50);print(r,time.time()-t0,x[:,1].min(),flush=True)
x=sim(x,t2,bP,bN,pin,200,1.0,gap=.0065,grav=2.4,bend=.05,rest=rest,iters=70);x=lap(x,t2,2,.35)
np.savez('/home/claude/ref/shirt.npz',x=x,t=t2,w=w2,x0=x0)

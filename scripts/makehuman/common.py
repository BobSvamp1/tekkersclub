"""one topology for all: the same points, seams, zones and measures whoever it is"""
import numpy as np,subprocess,struct,os
from mh import *
import men as _m
W_='/home/claude/pv/'
import tempfile
TMP=tempfile.mkdtemp(prefix='mh')+'/'  # one of its own, so that several can be built at once
def bake(uv,tri,attr,w,h):
    nc=attr.shape[1];T=np.concatenate([uv[tri[:,:,0]],attr[tri[:,:,1]]],2).astype('<f4');open(TMP+'uvb.bin','wb').write(struct.pack('4i',len(tri),nc,w,h)+T.tobytes());subprocess.run([W_+'uvbake',TMP+'uvb.bin',TMP+'uvb.f32'],check=True);return np.fromfile(TMP+'uvb.f32','<f4').reshape(h,w,nc+1)
_sw=None
def slope(X,dy,dx):
    """the shoulders sink, and the arms with them: in MakeHuman's resting pose they are drawn up"""
    global _sw
    if _sw is None:
        from scipy.spatial import cKDTree
        N,_,_,W=rig();a=[i for i,n in enumerate(N) if n.split(':')[1].startswith(('Left','Right')) and not any(q in n for q in('Leg','Foot','Toe'))];s=[i for i in a if n_(N[i])];w=W[:13380]/np.maximum(W[:13380].sum(1,keepdims=True),1e-9);w=w[:,[i for i in a if i not in s]].sum(1)+.45*w[:,s].sum(1);_,j=cKDTree(X[:13380]).query(X);_sw=w[j]
    X=X.copy();X[:,1]-=dy*_sw;X[:,0]-=np.sign(X[:,0])*dx*_sw;return X
_base=None
def one(p):
    """the face of this man in front of the skull, the ears, the neck and the body that all in the game share"""
    global _base
    if _base is None:_base=size(_m._f.BASE)
    X=size({a:b for a,b in p.items() if a!='face'});c=CH;y=c[:,1];x=np.abs(c[:,0]);a=np.degrees(np.arctan2(x,c[:,2]+8.0))
    from strands import HA,HY
    w=sm(.5,-2.6,y-np.interp(a,HA,HY)+1.45*np.exp(-(a/42)**2))*sm(0,1,(np.interp(y,[-11,-7,-3,0,4],[112,100,82,76,70])-a)/16+.0)*sm(-17.,-12.,y)
    hd=(y>-14)&(a<105);keep=(y>-3)&(a>75);keep[13380:]=False
    d=(_base-X)[keep].mean(0);d[0]=0;X=X+d  # skull on skull
    e=(EY(_base)[0]-EY(X)[0]);X=X+np.array([0,e[1]*.6,e[2]*.5])
    return _base+(X-_base)*w[:,None]
def n_(n):return n.endswith('Shoulder')
def size(p):
    """as tall as he is said to be, feet on the ground"""
    if p.get('face'):return one(p)
    X=man(p);b=X[:13380];k=p['cm']/100/(b[:,1].max()-b[:,1].min());X=X*k;X[:,1]-=b[:,1].min()*k;return slope(X,p.get('slope',.026),.008) if p.get('more') else X
# the head all measures are taken on: nobody in particular
CAN=size(dict(age=.47,race=dict(caucasian=1,african=1,asian=1),muscle=.6,weight=.45,cm=181,more={}))
EY=lambda X:(X[np.unique(FV[FG=='helper-l-eye'])].mean(0),X[np.unique(FV[FG=='helper-r-eye'])].mean(0))
eL,eR=EY(CAN);O_=(eL+eR)/2
CH=(CAN-O_)*100  # centimetres from between his eyes
def noise(p,f,seed,oct=3):
    """soft noise in space, about -1 to 1"""
    r=np.random.default_rng(seed);o=np.zeros(p.shape[:-1],'f4');a=1.;t=0
    for k in range(oct):
        K=r.normal(size=(14,3));K/=np.linalg.norm(K,axis=1,keepdims=True);ph=r.uniform(0,6.283,14);s=0
        for i in range(14):s=s+np.sin((p[...,0]*K[i,0]+p[...,1]*K[i,1]+p[...,2]*K[i,2])*f*(1+.5*r.random())+ph[i])
        o+=a*s/3.2;t+=a;a*=.55;f*=2.13
    return o/t
sm=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))

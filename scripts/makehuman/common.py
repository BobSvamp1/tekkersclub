"""one topology for all: the same points, seams, zones and measures whoever it is"""
import numpy as np,subprocess,struct,os
from mh import *
import men as _m
W_='/home/claude/pv/'
import tempfile
TMP=tempfile.mkdtemp(prefix='mh')+'/'  # one of its own, so that several can be built at once
def bake(uv,tri,attr,w,h):
    nc=attr.shape[1];T=np.concatenate([uv[tri[:,:,0]],attr[tri[:,:,1]]],2).astype('<f4');open(TMP+'uvb.bin','wb').write(struct.pack('4i',len(tri),nc,w,h)+T.tobytes());subprocess.run([W_+'uvbake',TMP+'uvb.bin',TMP+'uvb.f32'],check=True);return np.fromfile(TMP+'uvb.f32','<f4').reshape(h,w,nc+1)
def size(p):
    """as tall as he is said to be, feet on the ground"""
    X=man(p);b=X[:13380];k=p['cm']/100/(b[:,1].max()-b[:,1].min());X=X*k;X[:,1]-=b[:,1].min()*k;return X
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

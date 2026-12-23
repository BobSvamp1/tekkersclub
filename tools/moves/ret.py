import numpy as np
from bvh import load
BN=['shorts','torso','head','uaL','faL','hnL','uaR','faR','hnR','thL','shL','ftL','thR','shR','ftR']
nz=lambda v:v/(np.linalg.norm(v,axis=-1,keepdims=True)+1e-9)
def fr(y,x):# columns x,y,z with exact y
  y=nz(y);x=nz(x-(x*y).sum(-1,keepdims=True)*y);return np.stack([x,y,np.cross(x,y)],-1)
def retarget(n):
  P,R,k=load(n);T0={j:R[j][0] for j in R};dl=lambda j,a:np.einsum('tij,jk,k->ti',R[j],T0[j].T,np.array(a,float))
  D=lambda j:np.einsum('tij,jk->tik',R[j],T0[j].T);X=[1,0,0];o={}
  o['shorts']=D('Hips')
  F=fr(P['Neck']-P['LowerBack'],P['LeftArm']-P['RightArm']);o['torso']=F@F[0].T
  o['head']=D('Head')
  for s,S,sg in(('L','Left',1),('R','Right',-1)):
    h,kn,an=P[S+'UpLeg'],P[S+'Leg'],P[S+'Foot'];x=dl(S+'UpLeg',X);o['th'+s]=fr(h-kn,x);xs=o['th'+s][...,0];o['sh'+s]=fr(kn-an,xs);o['ft'+s]=D(S+'Foot')
    a,e,w,fg=P[S+'Arm'],P[S+'ForeArm'],P[S+'Hand'],P[S+'FingerBase'];u=nz(e-a);f=nz(w-e);rx=dl(S+'Arm',[0,sg,0])
    z=f-(f*u).sum(-1,keepdims=True)*u;b=np.linalg.norm(z,axis=-1,keepdims=True);hx=np.cross(-u,nz(z));wt=np.clip((b-.15)/.3,0,1);xx=nz(hx*wt+nz(rx)*(1-wt)*np.where((hx*rx).sum(-1,keepdims=True)<0,-1,1)*1.0)
    o['ua'+s]=fr(-u,xx);o['fa'+s]=fr(-f,o['ua'+s][...,0]);hd=nz(fg-w);o['hn'+s]=fr(-nz(hd*.6+f*.4),o['ua'+s][...,0])
  Q=np.stack([o[b] for b in BN],1)[1:];hip=(P['LeftUpLeg']+P['RightUpLeg'])[1:]/2
  toe={s:P[S+'ToeBase'][1:] for s,S in(('L','Left'),('R','Right'))}
  return Q,hip,{s:P[S+'Foot'][1:] for s,S in(('L','Left'),('R','Right'))},toe
B=dict(hip=.93,th=.45,sh=.44,sp=.08,tor=.5,shX=.2,shY=.43,ua=.29,fa=.26)
def fk(Q,y):
  """joint positions in the game's proportions; root at (0,y,0) = hip line"""
  i={b:k for k,b in enumerate(BN)};M=lambda b,v:np.einsum('tij,j->ti',Q[:,i[b]],np.array(v,float));n=len(Q);r=np.zeros((n,3));r[:,1]=y;p={'hip':r};pc=r+M('shorts',[0,.02,0])
  p['sp']=pc+M('shorts',[0,.08,0]);p['nk']=p['sp']+M('torso',[0,.60,0]);p['hd']=p['nk']+M('head',[0,.2,.02])
  for s,q in(('L',1),('R',-1)):
    p['h'+s]=r+M('shorts',[q*.095,0,0]);p['k'+s]=p['h'+s]+M('th'+s,[0,-.45,0]);p['a'+s]=p['k'+s]+M('sh'+s,[0,-.44,0]);p['t'+s]=p['a'+s]+M('ft'+s,[0,-.04,.17])
    p['s'+s]=p['sp']+M('torso',[q*.2,.43,0]);p['e'+s]=p['s'+s]+M('ua'+s,[0,-.29,0]);p['w'+s]=p['e'+s]+M('fa'+s,[0,-.26,0]);p['f'+s]=p['w'+s]+M('hn'+s,[0,-.1,0])
  return p

from mh import *
BN=['shorts','torso','neck','head','uaL','faL','hnL','uaR','faR','hnR','thL','shL','ftL','thR','shR','ftR']
def bmap(k):
  s=k[-2:];side=0 if s=='.L' else 1 if s=='.R' else -1;b=k.split('.')[0]
  if b in('root','pelvis','spine05'):return 0
  if b.startswith(('spine','clavicle','breast','shoulder')):return 1
  if b.startswith('neck'):return 2
  if b.startswith('upperarm'):return [4,7][side]
  if b.startswith('lowerarm'):return [5,8][side]
  if b.startswith(('wrist','metacarpal','finger')):return [6,9][side]
  if b.startswith('upperleg'):return [10,13][side]
  if b.startswith('lowerleg'):return [11,14][side]
  if b.startswith(('foot','toe')):return [12,15][side]
  return 3
n_=lambda v:v/np.linalg.norm(v)
def frame(u,f):
  y=-n_(u);z=f-(f@y)*y;z=n_(z);x=np.cross(y,z);return np.stack([x,y,z],1)
def build(**kw):
  V,VT,F=person(**kw);b=sorted({i for g,f,_ in F if g=='body' for i in f});B=V[b];s=1.84/np.ptp(B[:,1]);o=np.array([0,B[:,1].min(),0])
  V=(V-o)*s;J={k:((h-o)*s,(t-o)*s,p) for k,(h,t,p) in joints((V/s)+o).items()}
  h=lambda k:J[k][0]
  V[:,2]-=h('spine05')[2]*.5
  J={k:(a-[0,0,h0],c-[0,0,h0],p) for h0 in[h('spine05')[2]*.5] for k,(a,c,p) in J.items()};h=lambda k:J[k][0]
  # relax the hands: fingers closed together and gently curled
  MW={k:(i,w) for k,(i,w) in weights(len(V)).items()}
  def full(names):
    x=np.zeros(len(V))
    for k_ in names:
      if k_ in MW:x[MW[k_][0]]+=MW[k_][1]
    return x
  def turn(x,pv,ax,an):
    ax=n_(ax);q=V-pv;c,s_=np.cos(an*x)[:,None],np.sin(an*x)[:,None];V[:]=pv+q*c+np.cross(ax,q)*s_+ax*(q@ax)[:,None]*(1-c)
  for sd in'LR':
    d3=n_(h('finger3-2.'+sd)-h('finger3-1.'+sd));across=n_(h('finger5-1.'+sd)-h('finger2-1.'+sd));pn=n_(np.cross(d3,across));curl=np.cross(pn,d3)
    # which way is the palm: the thumb sits on its side
    if (h('finger1-3.'+sd)-h('finger2-1.'+sd))@pn<0:pn=-pn
    for f_ in(2,3,4,5):
      b=[f'finger{f_}-{j}.{sd}' for j in(1,2,3)];jt=[J[k_][0].copy() for k_ in b];df=n_(jt[1]-jt[0]);ax=np.cross(df,pn);sp=np.cross(df,d3)
      for j,an in((2,.34),(1,.42),(0,.30+.05*(f_-2))):turn(full(b[j:]),jt[j],ax,an)
      ang=np.arccos(np.clip(df@d3,-1,1));turn(full(b),jt[0],sp,ang*.75) if ang>.02 else None
    b=[f'finger1-{j}.{sd}' for j in(1,2,3)];jt=J[b[0]][0];dt=n_(J[b[2]][0]-jt);turn(full(b),jt,np.cross(dt,d3),.38)
  W=np.zeros((len(V),16),np.float32)
  for k,(i,w) in weights(len(V)).items():W[i,bmap(k)]+=w
  S=W.sum(1,keepdims=True);W=W/np.where(S>0,S,1)
  # source frames (rotation R, origin p, segment length L) -> bind frames in the game's rig
  A=[None]*16;bind=[None]*16
  I=np.eye(3)
  def put(k,Rs,ps,Rt,pt,sc):A[k]=(Rt@np.diag(sc)@Rs.T,ps,pt);bind[k]=(Rt,pt)
  hipm=(h('upperleg01.L')+h('upperleg01.R'))/2
  put(0,I,np.array([0,hipm[1]-.035,hipm[2]]),I,np.array([0,.93,0]),(.95,1,1))
  # torso: rig spine base at 1.01, shoulders .43 above
  sh=h('upperarm01.L');sb=np.array([0,h('spine05')[1]+.03,hipm[2]]);ks=.43/(sh[1]-sb[1]);print('torso scale',ks,'spine base',sb)
  put(1,I,sb,I,np.array([0,1.01,0]),(.95,ks,.97))
  nk=h('neck02');put(2,I,nk,I,np.array([0,1.63,0]),(1,1,1))
  A[2]=(I,nk,np.array([0,1.565,nk[2]-.006]));bind[2]=(I,np.array([0,1.63,0]))
  A[3]=(I*1.0,h('head'),np.array([0,1.648,h('head')[2]-.012]));bind[3]=(I,np.array([0,1.738,0]))
  for sd,(kk,sx) in{'L':(4,1),'R':(7,-1)}.items():
    a,e,w,m=h('upperarm01.'+sd),h('lowerarm01.'+sd),h('wrist.'+sd),h('finger3-1.'+sd);u=e-a;f=w-e
    R1=frame(u,f);p0=np.array([sx*.2,1.44,0]);put(kk,R1,a,R1,p0,(1,.29/np.linalg.norm(u),1))
    y=-n_(f);x=R1[:,0];z=np.cross(x,y);R2=np.stack([x,y,z],1);p1=p0+n_(u)*.29;put(kk+1,R2,e,R2,p1,(1,.26/np.linalg.norm(f),1))
    p2=p1+n_(f)*.26;put(kk+2,R2,w,R2,p2,(.96,.96,.96));bind[kk+2]=(R2,p2+n_(f)*.03)
  for sd,(kk,sx) in{'L':(10,1),'R':(13,-1)}.items():
    a,e,w=h('upperleg01.'+sd)+0,h('lowerleg01.'+sd),h('foot.'+sd);a[1]-=.03;u=e-a;f=w-e
    p0=np.array([sx*.095,.91,0]);R1=frame(u,np.array([0,0,1.]));p1=p0+n_(u)*.45;put(kk,R1,a,R1,p0,(1,.45/np.linalg.norm(u),1))
    R2=frame(f,np.array([0,0,1.]));p2=p1+n_(f)*.44;put(kk+1,R2,e,R2,p1,(1,.44/np.linalg.norm(f),1))
    put(kk+2,I,w,I,p2,(1,.056/w[1],1.0))
  P=np.zeros_like(V)
  for k in range(16):
    M,ps,pt=A[k];P+=W[:,k:k+1]*((V-ps)@M.T+pt)
  return P,VT,F,W,bind,V
if __name__=='__main__':
  P,VT,F,W,bind,V=build()
  tri=[]
  for g,f,t in F:
    if g=='body' or g in('helper-l-eye','helper-r-eye'):
      for i in range(1,len(f)-1):tri.append((f[0],f[i],f[i+1]))
  np.savez('body.npz',P=P,T=np.array(tri),W=W);print(P[np.unique(tri)].min(0),P[np.unique(tri)].max(0),len(tri))

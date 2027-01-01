"""The game's own movements (moves07.bin: fifteen parts of the body; men/moves.bin: every bone) on MakeHuman's skeleton. Each bone is turned in the world the way the recorded one is,
after the two have been laid alike: same direction, same side up. Nothing in the recordings is changed"""
import struct,json,re
from common import *
import men
R_='../../';U=lambda v:v/(np.linalg.norm(v,axis=-1,keepdims=True)+1e-12)
def lib(f):
    b=open(R_+f,'rb').read();n=struct.unpack('<I',b[:4])[0];return json.loads(b[4:4+n]),np.frombuffer(b,'<i2',offset=4+n)
def mat(q):
    q=U(q.astype(float));a,b,c,w=np.moveaxis(q,-1,0);return np.stack([1-2*(b*b+c*c),2*(a*b-c*w),2*(a*c+b*w),2*(a*b+c*w),1-2*(a*a+c*c),2*(b*c-a*w),2*(a*c-b*w),2*(b*c+a*w),1-2*(a*a+b*b)],-1).reshape(q.shape[:-1]+(3,3))
def mix(A,B,t):
    M=A*(1-t)+B*t;u,_,v=np.linalg.svd(M);return u@v
def frame(d,s):d=U(d);s=U(s-d*(s@d));return np.stack([d,s,np.cross(d,s)],1)
def lay(d0,s0,d1,s1):
    """the turn that lays (d0,s0) on (d1,s1)"""
    return frame(d1,s1)@frame(d0,s0).T
RIG=json.loads(re.search(r'const RIG=(\{.*?\]\})',open(R_+'src/graphics/setup.js').read()).group(1));RA={n:-np.array(RIG['inv'][i*16+12:i*16+15]) for i,n in enumerate(RIG['bones'])}
# every limb of the recordings runs straight down in its own frame: read off the whole of the resting pose, its turn as well as its place
_I={n:np.array(RIG['inv'][i*16:i*16+16]).reshape(4,4).T for i,n in enumerate(RIG['bones'])}
def down(a,b):return U((_I[a]@np.r_[np.linalg.inv(_I[b])[:3,3],1])[:3])
SEG=['shorts','torso','head','uaL','faL','hnL','uaR','faR','hnR','thL','shL','ftL','thR','shR','ftR'];Z=np.array([0,0,1.]);Y_=np.array([0,1.,0])
def rot(a,t):K=np.array([[0,-a[2],a[1]],[a[2],0,-a[0]],[-a[1],a[0],0]]);return np.eye(3)+np.sin(t)*K+(1-np.cos(t))*K@K
def part(a,b,t):
    """some of the turn from a to b"""
    c=np.clip(a@b,-1,1);x=np.cross(a,b);n=np.linalg.norm(x);return np.eye(3) if n<1e-6 else rot(x/n,np.arccos(c)*t)
class Man:
    def __init__(s,k):
        s.X=size(men.MEN[k]);s.N,s.par,B,_=rig();s.J,s.T=heads(s.X,B);s.i={n.split(':')[1]:i for i,n in enumerate(s.N)};s.at=lambda n:s.J[s.i[n]];f=s.X[:13380];s.sole={q:f[(f[:,1]<.02)&(f[:,0]*g>0)][::7]-[0,.014,0] for q,g in(('Left',1),('Right',-1))}
    def solve(s,G,py):
        """world turns for all bones and the height of the hips -> where every bone is, and how low his soles come"""
        n=len(G['Hips']);R=np.zeros((n,52,3,3));T=np.zeros((n,52,3))
        for i,b in enumerate(s.i):
            p=s.par[i];R[:,i]=G[b] if b in G else R[:,p];T[:,i]=s.J[i] if p<0 else T[:,p]+np.einsum('nij,j->ni',R[:,p],s.J[i]-s.J[p])
        T[:,:,1]+=py[:,None];lo=np.min([np.einsum('nij,vj->nvi',R[:,s.i[q+b]],s.sole[q]-s.at(q+b))[...,1].min(1)+T[:,s.i[q+b],1] for q in('Left','Right') for b in('Foot','ToeBase')],0);return R,T,lo
    def out(s,R,T,dy):
        T=T.copy();T[:,:,1]-=np.reshape(dy,(-1,1));M=np.zeros((len(R),52,3,4));M[...,:3]=R;M[...,3]=T-np.einsum('nbij,bj->nbi',R,s.J);return M.astype('<f4')
    def fist(s,G,q,sg,a):
        """his fingers lie in a loose fist"""
        h=G[q+'Hand'];kn=U(s.at(q+'HandPinky1')-s.at(q+'HandIndex1'));fd=U(s.at(q+'HandMiddle1')-s.at(q+'Hand'));cu=s.at(q+'HandMiddle3')-s.at(q+'HandMiddle1');pl=np.cross(kn,fd);kn=kn if (np.cross(kn,fd)@(cu-fd*(cu@fd)))>0 else -kn
        for f,w in(('Index',.8),('Middle',.95),('Ring',1.05),('Pinky',1.1)):
            d1=U(s.at(f'{q}Hand{f}2')-s.at(f'{q}Hand{f}1'));pn=np.cross(kn,fd);pn=U(pn-kn*(pn@kn));dp=U(d1-pn*(d1@pn));c=part(dp,U(fd-pn*(fd@pn)),.75)  # fingers together
            for j in(1,2,3):c=rot(kn,a*w*(1. if j<3 else .7))@c;G[f'{q}Hand{f}{j}']=h@c
        pd=U(np.cross(kn,fd));tb=U(s.at(q+'HandThumb3')-s.at(q+'HandThumb1'));c=part(tb,U(fd*.85+pd*.55+U(s.at(q+'HandPinky1')-s.at(q+'HandIndex1'))*.18),.62)  # the thumb lies along the first finger
        for j in(1,2,3):G[f'{q}HandThumb{j}']=h@rot(kn,a*.30*(j-1))@c
def parts(s,c,fist=.95):
    """from the fifteen parts"""
    h,D=lib('public/models/moves07.bin');C=h['clips'][c];F=D[C['o']*62:(C['o']+C['n'])*62].reshape(-1,62);Q=mat(F[:,:60].reshape(-1,15,4)/32767.);q={n:Q[:,i] for i,n in enumerate(SEG)};G={};a=s.at
    G['Hips']=q['shorts'];G['Spine']=mix(q['shorts'],q['torso'],.35);G['Spine1']=mix(q['shorts'],q['torso'],.72);G['Spine2']=q['torso'];G['Neck']=mix(q['torso'],q['head'],.45);G['Head']=q['head']
    for S,l,g in(('Left','L',1),('Right','R',-1)):
        up,el,wr=a(S+'Arm'),a(S+'ForeArm'),a(S+'Hand');ku=down('ua'+l,'fa'+l);kf=down('fa'+l,'hn'+l);hg=np.cross(el-up,wr-el);A=lay(el-up,wr-el,ku,Z);B=lay(wr-el,hg,kf,np.cross(ku,Z));G[S+'Arm']=q['ua'+l]@A;G[S+'ForeArm']=q['fa'+l]@B;G[S+'Hand']=mix(q['fa'+l]@B,q['hn'+l]@B,.6)
        # he is broader than the one who was recorded, and wears a loose shirt: the arms are carried a little further out
        tq=q['torso'];tt=np.swapaxes(tq,1,2);o1=tq@rot(Z,g*.17)@tt;o2=tq@rot(Y_,g*.20)@tt@o1;G[S+'Arm']=o1@G[S+'Arm'];G[S+'ForeArm']=o2@G[S+'ForeArm'];G[S+'Hand']=o2@G[S+'Hand']
        r=np.einsum('nij,j->ni',G[S+'Arm'],U(el-up));t=np.einsum('nij,j->ni',q['torso'],U(el-up));G[S+'Shoulder']=np.array([part(t_,r_,.14)@T_ for t_,r_,T_ in zip(t,r,q['torso'])])
        hp,kn,an,to=a(S+'UpLeg'),a(S+'Leg'),a(S+'Foot'),a(S+'ToeBase');G[S+'UpLeg']=q['th'+l]@lay(kn-hp,Z,down('th'+l,'sh'+l),Z);G[S+'Leg']=q['sh'+l]@lay(an-kn,Z,down('sh'+l,'ft'+l),Z);G[S+'Foot']=q['ft'+l]@lay((to-an)*[1,0,1],Y_,Z+np.array([g*.10,0,0]),Y_);G[S+'ToeBase']=G[S+'Foot'];s.fist(G,S,g,fist)
    R,T,lo=s.solve(G,F[:,60]/1e4*(s.at('Hips')[1]/.95));return s.out(R,T,np.percentile(lo,8)),C['T']
def whole(s,c,step=1):
    """from every bone"""
    h,D=lib('public/models/men/moves.bin');C=h['c'][c];w=D[C['o']:C['o']+C['n']*224].reshape(C['n'],-1)[::step];b=open(R_+'public/models/men/body.bin','rb').read();n=struct.unpack('<I',b[:4])[0];H=json.loads(b[4:4+n]);bn=H['bones'];at=np.array(H['at']);P=lambda n_:at[bn.index(n_)];q=mat(w[:,:220].reshape(len(w),55,4)/32767.);S=lambda n_:q[:,bn.index(n_)];G={};a=s.at
    for m,r in(('Hips','Pelvis'),('Spine','Spine'),('Spine1','Spine1'),('Spine2','Spine2'),('Neck','Neck'),('Head','Head')):G[m]=S(r)
    for Q,l in(('Left','L'),('Right','R')):
        r=lambda n_:P(l+' '+n_);kR=r('Finger1')-r('Finger4');kM=a(Q+'HandIndex1')-a(Q+'HandPinky1');G[Q+'Shoulder']=S(l+' Clavicle');ua=a(Q+'ForeArm')-a(Q+'Arm');fa=a(Q+'Hand')-a(Q+'ForeArm');G[Q+'Arm']=S(l+' UpperArm')@lay(ua,fa,r('Forearm')-r('UpperArm'),Z);G[Q+'ForeArm']=S(l+' Forearm')@lay(fa,kM,r('Hand')-r('Forearm'),kR);G[Q+'Hand']=S(l+' Hand')@lay(a(Q+'HandMiddle1')-a(Q+'Hand'),kM,r('Finger2')-r('Hand'),kR)
        for f,i in(('Thumb',0),('Index',1),('Middle',2),('Ring',3),('Pinky',4)):
            for j in(1,2,3):
                me=a(f'{Q}Hand{f}{j}');nx=a(f'{Q}Hand{f}{j+1}') if j<3 else s.T[s.i[f'{Q}Hand{f}3']];rn=f'Finger{i}'+('' if j==1 else str(j-1));dR=r(f'Finger{i}{j}')-r(rn) if j<3 else r(rn)-r(f'Finger{i}1');G[f'{Q}Hand{f}{j}']=S(l+' '+rn)@lay(nx-me,kM,dR,kR)
        hp,kn,an,to=a(Q+'UpLeg'),a(Q+'Leg'),a(Q+'Foot'),a(Q+'ToeBase');G[Q+'UpLeg']=S(l+' Thigh')@lay(kn-hp,Z,r('Calf')-r('Thigh'),Z);G[Q+'Leg']=S(l+' Calf')@lay(an-kn,Z,r('Foot')-r('Calf'),Z);G[Q+'Foot']=S(l+' Foot')@lay((to-an)*[1,0,1],Y_,(r('Toe0')-r('Foot'))*[1,0,1],Y_);G[Q+'ToeBase']=G[Q+'Foot']
    R,T,lo=s.solve(G,np.zeros(len(w)));return s.out(R,T,lo),C['T']
CL=[('idle',whole,'idle',2),('jog',parts,'jog',0),('run',parts,'run',0),('shot',parts,'power',0),('joy',whole,'fist',1)]
if __name__=='__main__':
    for k in men.MEN:
        s=Man(k);o=b'';h=[]
        for n,f,c,a in CL:
            M,T=f(s,c,a) if f is whole else f(s,c);h.append([n,len(o),len(M),T]);o+=M.tobytes()
        j=json.dumps(h).encode();j+=b' '*(-(len(j)+4)%4);open(W_+f'mh_{k}_mv.bin','wb').write(struct.pack('<I',len(j))+j+o);print(k,h,len(o)//1000,'kB')

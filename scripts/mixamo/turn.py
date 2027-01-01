"""The half turns at speed, baked for the game: python3 scripts/mixamo/turn.py "Running Turn 180.fbx" "Change Direction.fbx"   (needs numpy and scipy)
Out of Mixamo's recordings come the fifteen bones of the recorded movements, as the clips rvA and rvB in public/models/moves08.bin. The FBX files themselves may not be handed on: never in the repo.
z: the picture where he stands still for a moment, a: how much of the turn he has done. The turn itself is taken out of the bones"""
import json,struct,pathlib,sys,numpy as np
from scipy.spatial.transform import Rotation as R
from scipy.ndimage import gaussian_filter1d as gf
from fbx import load
P=pathlib.Path(__file__).parents[2]/'public/models/moves08.bin'
def down(r):                                                                               # a bone of ours hangs straight down when it is not turned
    r=r/np.linalg.norm(r);a=np.array([0,-1.,0]);v=np.cross(a,r);s=np.linalg.norm(v);return np.eye(3) if s<1e-6 else R.from_rotvec(v/s*np.arctan2(s,a@r)).as_matrix()
L=lambda S:[(S+'Arm',S+'ForeArm'),(S+'ForeArm',S+'Hand'),(S+'Hand',S+'HandMiddle1')]
G=lambda S:[(S+'UpLeg',S+'Leg'),(S+'Leg',S+'Foot'),(S+'Foot',None)]
def clip(f,t0,t1,fps):
    hz=120;_,B,_=load(f,hz);n=len(B['Hips']['P']);D={k:v['R']@v['R0'].T for k,v in B.items()};T={k:v['P0']/100 for k,v in B.items()};X={k:v['P']/100 for k,v in B.items()}
    K=.89/(np.linalg.norm(T['LeftLeg']-T['LeftUpLeg'])+np.linalg.norm(T['LeftFoot']-T['LeftLeg']));t1=min(t1,(n-1)/hz)
    W=[D['Hips'],D['Spine2'],D['Head']]+[D[a]@(down(T[b]-T[a]) if b else np.eye(3)) for a,b in L('Left')+L('Right')+G('Left')+G('Right')]
    z=gf(X['Hips'][:,2],hz*.03,mode='nearest');z=int(np.argmax(z[:int(t1*hz)+1]))/hz;f=D['Hips'];yaw=gf(np.unwrap(np.arctan2(f[:,0,2],f[:,2,2])),hz*.03,mode='nearest')
    m=int(round((t1-t0)*fps))+1;at=np.linspace(t0,t1,m)*hz;lin=lambda a:np.interp(at,np.arange(n),a);y=lin(yaw)
    Y=R.from_rotvec(np.outer(-yaw,[0,1,0]));rows=np.zeros((m,62),'<i2')
    for j,w in enumerate(W):
        x=(Y*R.from_matrix(w)).as_quat()
        for k in range(1,n):
            if x[k]@x[k-1]<0:x[k]*=-1
        x=np.stack([lin(x[:,c]) for c in range(4)],1);x/=np.linalg.norm(x,axis=1,keepdims=True);rows[:,j*4:j*4+4]=np.round(x*32767)
    rows[:,60]=np.round(lin(((X['LeftUpLeg']+X['RightUpLeg'])/2)[:,1]*K-(T['LeftFoot'][1]*K-.055))*1e4)       # from his ankle on the grass up
    d=1 if y[-1]>y[0] else -1
    return rows,dict(f=[],n=m,loop=0,T=round((t1-t0),3),L=0,v=0,st=0,hit=0,dir=d,z=round((z-t0)*fps,2),a=[round(float(v),3) for v in (y-y[0])/(y[-1]-y[0])])
b=P.read_bytes();z=struct.unpack('<I',b[:4])[0];h=json.loads(b[4:4+z]);a=np.frombuffer(b[4+z:],'<i2')
old=[h['clips'].pop(k) for k in('rvA','rvB') if k in h['clips']]
if old:a=a[:min(o['o'] for o in old)*62]                                                    # they lie last
out=[a]
for k,f,t in zip(('rvA','rvB'),sys.argv[1:],((0,9,40),(.66,1.42,30))):
    r,c=clip(f,*t);h['clips'][k]=dict(o=sum(x.size for x in out)//62,**c);out.append(r);print(k,c,'hip',(r[::3,60]/1e4).round(2).tolist())
j=json.dumps(h,separators=(',',':')).encode();j+=b' '*(-(len(j)+4)%4);P.write_bytes(struct.pack('<I',len(j))+j+b''.join(x.tobytes() for x in out));print(P.stat().st_size/1024,'kB')

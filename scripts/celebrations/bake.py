"""Recorded celebrations for the scenes: python3 scripts/celebrations/bake.py <folder with the Rokoko FBX files of Mocap Pack 05>   (numpy, scipy)
They are laid on the players' own skeleton (the bones in public/models/men/body.bin), fingers and all, and put last in public/models/men/moves.bin. The FBX files stay out of the repo.
After this the number in RBQ (src/graphics/men.js) has to change: a test says to what"""
import sys,json,struct,pathlib,numpy as np
from scipy.spatial.transform import Rotation as R
from scipy.ndimage import gaussian_filter1d as gf,minimum_filter1d as mf,maximum_filter1d as xf
H0=pathlib.Path(__file__).parents[2];sys.path.insert(0,str(H0/'scripts/mixamo'))
from fbx import load
M=H0/'public/models/men';hd=lambda f:(lambda b:(json.loads(b[4:4+struct.unpack('<I',b[:4])[0]]),b[4+struct.unpack('<I',b[:4])[0]:]))(f.read_bytes())
B,_=hd(M/'body.bin');NM=B['bones'];PA=B['par'];AT=np.array(B['at'],float).reshape(-1,3);ix=NM.index
def turn(a,b):
    a=a/np.linalg.norm(a);b=b/np.linalg.norm(b);v=np.cross(a,b);s=np.linalg.norm(v)
    return np.eye(3) if s<1e-7 else R.from_rotvec(v/s*np.arctan2(s,a@b)).as_matrix()
# ours: [theirs, the bone ours points at, the bone theirs points at]
MAP={'Pelvis':['Hips'],'Spine':['Spine2'],'Spine1':['Spine3'],'Spine2':['Spine4'],'Neck':['Neck'],'Head':['Head']}
for s,S in(('L','Left'),('R','Right')):
    MAP.update({f'{s} Thigh':[S+'Thigh',f'{s} Calf',S+'Shin'],f'{s} Calf':[S+'Shin',f'{s} Foot',S+'Foot'],f'{s} Foot':[S+'Foot'],f'{s} Toe0':[S+'Toe'],f'{s} Clavicle':[S+'Shoulder',f'{s} UpperArm',S+'Arm'],
     f'{s} UpperArm':[S+'Arm',f'{s} Forearm',S+'ForeArm'],f'{s} Forearm':[S+'ForeArm',f'{s} Hand',S+'Hand'],f'{s} Hand':[S+'Hand',f'{s} Finger2',S+'Finger3Proximal']})
    for k in range(5):
        N=['Metacarpal','Proximal','Distal','Tip'] if k==0 else ['Proximal','Medial','Distal','Tip'];F=[f'{s} Finger{k}',f'{s} Finger{k}1',f'{s} Finger{k}2']
        for j in range(3):MAP[F[j]]=[f'{S}Finger{k+1}{N[j]}',F[min(j+1,2)] if j<2 else F[1],f'{S}Finger{k+1}{N[j+1]}',j]
def fk(D,pe):
    T=np.zeros((len(D),len(NM),3))
    for i,p in enumerate(PA):
        if NM[i]=='Pelvis' or p<0:T[:,i]=pe
        else:T[:,i]=T[:,p]+np.einsum('nij,j->ni',D[:,p],AT[i]-AT[p])
    return T
def take(f,t0,t1,fps,face=None,travel=1,knees=0,s=.02):
    hz=120;t,C,_=load(f,hz);rot=lambda b:C[b]['R'];n=len(t);rest={b:C[b]['R'][0] for b in C};P0={b:C[b]['P'][0]/100 for b in C};hip=C['Hips']['P']/100
    k=(AT[ix('L Calf')]-AT[ix('L Thigh')],AT[ix('L Foot')]-AT[ix('L Calf')]);K=(np.linalg.norm(k[0])+np.linalg.norm(k[1]))/(np.linalg.norm(P0['LeftShin']-P0['LeftThigh'])+np.linalg.norm(P0['LeftFoot']-P0['LeftShin']))
    f0=(rot('Hips')@rest['Hips'].T)[:,:,2];yaw=np.unwrap(np.arctan2(f0[:,0],f0[:,2]));m=int(round((t1-t0)*fps))+1;at=np.linspace(t0,t1,m)*hz;y0=np.interp((face if face is not None else t0)*hz,np.arange(n),gf(yaw,12));Y=R.from_rotvec([0,-y0,0]).as_matrix()
    D=np.zeros((m,len(NM),3,3))
    for i,b in enumerate(NM):
        q=MAP.get(b);a=i
        while q is None and PA[a]>=0:a=PA[a];q=MAP.get(NM[a])                          # eyes and the like go with what they sit on
        if q is None:q=['Hips']
        A=np.eye(3)
        if len(q)>2 and a==i:
            u=AT[ix(q[1])]-AT[i] if q[1]!=b else AT[i]-AT[PA[i]]
            if len(q)>3 and q[3]==2:u=AT[i]-AT[PA[i]]
            A=turn(u,P0[q[2]]-P0[q[0]])
        x=R.from_matrix(Y@(rot(q[0])@rest[q[0]].T)@A).as_quat()
        for c in range(1,n):
            if x[c]@x[c-1]<0:x[c]*=-1
        x=gf(x,s*hz,axis=0,mode='nearest') if s else x;x=np.stack([np.interp(at,np.arange(n),x[:,c]) for c in range(4)],1);D[:,i]=R.from_quat(x/np.linalg.norm(x,axis=1,keepdims=True)).as_matrix()
    h=(hip-hip[int(t0*hz)]*[1,0,1])@Y.T;pe=np.stack([np.interp(at,np.arange(n),gf(h[:,c],s*hz)) for c in range(3)],1)*K
    if not travel:pe[:,[0,2]]=0
    T=fk(D,pe);low=lambda T:np.minimum(np.minimum(T[:,ix('L Foot'),1]-AT[ix('L Foot'),1],T[:,ix('R Foot'),1]-AT[ix('R Foot'),1]),np.minimum(T[:,ix('L Toe0'),1]-AT[ix('L Toe0'),1],T[:,ix('R Toe0'),1]-AT[ix('R Toe0'),1]))
    lo=low(T);kn=np.minimum(T[:,ix('L Calf'),1],T[:,ix('R Calf'),1])-.062
    # the lowest part of him rests on the grass: the feet, or his knees when he is down. In the air he is as high as he was
    g=np.minimum(lo,kn) if knees else lo;w=int(fps*.62)|1;pe[:,1]-=gf(g,fps*.05) if knees else gf(mf(g,w,mode='nearest'),fps*.10)  # a jump is shorter than the window: the ground under it is that before and after;T=fk(D,pe)
    print(pathlib.Path(f).name,m,'pictures, turn',np.degrees(np.interp(at,np.arange(n),yaw)-y0)[::max(1,m//8)].round(),'hips',pe[::max(1,m//8),1].round(2),'way',(pe[-1]-pe[0]).round(2),'feet',low(T).min().round(3));return D,pe
if __name__=='__main__':
    F=pathlib.Path(sys.argv[1]);L=dict(kslide=('12_Goal_Celebration_01.fbx',.28,2.95,24,1.4,0,1),sky=('13_Goal_Celebration_02.fbx',.12,3.45,24,1.8),leap=('14_Goal_Celebration_03.fbx',.30,3.1,30,2.4))
    h,b=hd(M/'moves.bin');w=h['b']*4+4;a=np.frombuffer(b,'<i2');assert h['b']==len(NM)
    out=[];o=0
    for k in [*h['c']]:  # the others stay as they are, one after another
        c=h['c'][k]
        if k in L:del h['c'][k];continue
        z=a[c['o']:c['o']+c['n']*w];c['o']=o;o+=z.size;out.append(z)
    for k,(f,*q) in L.items():
        D,pe=take(F/f,*q);m=len(D);x=R.from_matrix(D.reshape(-1,3,3)).as_quat().reshape(m,-1,4)
        for i in range(1,m):x[i][(x[i]*x[i-1]).sum(1)<0]*=-1
        r=np.concatenate([np.round(x*32767).reshape(m,-1),np.round(pe/2*32767),np.zeros((m,1))],1).clip(-32767,32767).astype('<i2');h['c'][k]=dict(o=sum(z.size for z in out),n=m,T=round((m-1)/q[2],3),l=0);out.append(r.ravel())
    j=json.dumps(h,separators=(',',':')).encode();j+=b' '*(-(len(j)+4)%4);(M/'moves.bin').write_bytes(struct.pack('<I',len(j))+j+b''.join(z.tobytes() for z in out));print((M/'moves.bin').stat().st_size//1024,'kB')

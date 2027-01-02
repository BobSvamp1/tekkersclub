"""The walk in the films: one pair of steps of m_walk_neutral from Microsoft Rocketbox (MIT), a loop without its way forward, put last in moves.bin.
Runs beside the script that took the first recordings from Rocketbox (clips.py, not in the repo). MV.walkr in scenes.js has the length of the stride"""
import clips as K,numpy as np,glob,sys,json,struct
f='m_walk_neutral';a,n=K.anim(sorted(glob.glob(K.R+f'Animations/*/{f}.max.fbx'))[0]);G=K.fk(a,n);m=n-1
D=np.stack([G[b][0]@K.RS[b][0].T for b in K.K_],1);pe=G['Bip01 Pelvis'][1].copy();way=pe[-1]-pe[0];print('way',way,'seam',np.abs(D[0]-D[-1]).max())
pe[:,2]-=pe[0,2]+np.arange(n)/m*way[2];pe[:,0]-=pe[:m,0].mean();pe[:,2]-=pe[:m,2].mean()
# a little wider between the feet, as the others
for j,b in enumerate(K.K_):
    for s,sg in(('L',1),('R',-1)):
        if b in(f'Bip01 {s} Thigh',f'Bip01 {s} Calf',f'Bip01 {s} Foot',f'Bip01 {s} Toe0'):
            if 'Foot' in b or 'Toe' in b:continue
            D[:,j]=K.rz(np.radians(1.5)*sg)@D[:,j]
T=K.fkT(D,pe);lo=np.minimum.reduce([T[f'Bip01 {s} {q}'][:,1]-K.RS[f'Bip01 {s} {q}'][1][1] for s in'LR' for q in('Foot','Toe0')]);print('low',lo.round(3));pe[:,1]-=lo
from scipy.ndimage import gaussian_filter1d as gf
pe[:m,1]=gf(pe[:m,1],.6,mode='wrap');# the end runs into the beginning: what differs is spread over the last ten pictures
from scipy.spatial.transform import Rotation as Ro
for j in range(D.shape[1]):
    d=Ro.from_matrix(D[0,j]@D[m,j].T).as_rotvec()
    for i in range(m-10,m):D[i,j]=Ro.from_rotvec(d*((i-m+10)/10)).as_matrix()@D[i,j]
for i in range(m-10,m):pe[i]+=(pe[0]-pe[m])*((i-m+10)/10)
D=D[:m];pe=pe[:m]
from scipy.spatial.transform import Rotation as R
x=R.from_matrix(D.reshape(-1,3,3)).as_quat().reshape(m,-1,4)
for i in range(1,m):x[i][(x[i]*x[i-1]).sum(1)<0]*=-1
np.savez('walk.npz',x=x,pe=pe,way=way[2],T=m/30)
P='/home/claude/mhp/public/models/men/moves.bin';b=open(P,'rb').read();q=struct.unpack('<I',b[:4])[0];h=json.loads(b[4:4+q]);A=np.frombuffer(b[4+q:],'<i2');w=h['b']*4+4
out=[];o=0;h['c'].pop('walk',None)
for k,c in h['c'].items():
    z=A[c['o']:c['o']+c['n']*w];c['o']=o;o+=z.size;out.append(z)
r=np.concatenate([np.round(x*32767).reshape(m,-1),np.round(pe/2*32767),np.zeros((m,1))],1).clip(-32767,32767).astype('<i2');h['c']['walk']=dict(o=o,n=m,T=round(m/30,3),l=1);out.append(r.ravel())
j=json.dumps(h,separators=(',',':')).encode();j+=b' '*(-(len(j)+4)%4);open(P,'wb').write(struct.pack('<I',len(j))+j+b''.join(z.tobytes() for z in out));print(len(K.K_)==h['b'],way[2],m/30)

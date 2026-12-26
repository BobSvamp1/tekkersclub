"""recorded movements for the new men, Microsoft Rocketbox (MIT), played on their own skeleton: every bone's turn away from the bind pose, and where the hips are"""
import io,contextlib,glob,json,sys,os
with contextlib.redirect_stdout(io.StringIO()):
    s=open('men.py').read();i=s.index('\nMOR=');exec(s[:i])
    import pack as PK
    body=model(A+'Export/Sports_Male_02_facial.fbx',[]);K_=PK.order(body['M'],PK.keepbones(body['M']))
from stick import fk
M=body['M']
def rest(b):
    c=[]
    while b:c.append(b);b=M[b]['par']
    R0=np.eye(3);t=np.zeros(3)
    for q in c[::-1]:x=M[q];t=t+R0@x['t'];R0=R0@x['pre']@x['r']
    return R0,t
RS={b:rest(b) for b in K_}
def rz(a):c,s=np.cos(a),np.sin(a);return np.array([[c,-s,0],[s,c,0],[0,0,1.]])
# name: file, from, to, pictures a second, loop, how much wider the feet stand (degrees)
C=dict(idle=('m_idle_neutral_01',.4,11.2,8,1,4.6),look=('m_idle_look_around_02',.2,4.3,12,0,4.0),arms=('m_idle_shake_arms_01',0,3.0,15,0,4.6),hair=('m_idle_neutral_08',3.2,8.6,10,0,4.6),low=('m_gestic_listen_sad_01',20,30,8,1,3.6),
 jump=('m_cheer_02',.25,2.95,20,0,3.),fist=('m_cheer_02',2.9,5.6,18,0,3.),roar=('m_cheer_02',5.2,8.4,16,0,0.),punch=('m_cheer_02',8.1,9.9,18,0,0.),wide=('m_cheer_02',9.6,13.0,14,0,1.5),
 pump=('m_cheer_01',1.6,6.4,18,0,3.),wave=('m_wave_01',.3,2.6,15,0,4.6),wave2=('m_wave_02',.5,5.4,14,0,4.),clap=('m_claphands_01',.35,5.3,20,0,4.6),clapup=('m_cheer_02',12.5,14.6,18,0,3.),call=('m_cheer_04',.3,4.2,14,0,4.))
def turn(a,b):
    a=a/np.linalg.norm(a);b=b/np.linalg.norm(b);v=np.cross(a,b);s=np.linalg.norm(v);c=a@b
    if s<1e-8:return np.eye(3)
    v/=s;K=np.array([[0,-v[2],v[1]],[v[2],0,-v[0]],[-v[1],v[0],0]]);t=np.arctan2(s,c);return np.eye(3)+np.sin(t)*K+(1-np.cos(t))*K@K
def take(f,t0,t1,fps,wide):
    a,n=anim(sorted(glob.glob(R+f'Animations/*/{f}.max.fbx'))[0]);G=fk(a,n);m=int(round((t1-t0)*fps))+1;I=np.clip(np.round((t0+np.arange(m)/fps)*30).astype(int),0,n-1)
    D=np.stack([G[b][0][I]@RS[b][0].T for b in K_],1);pe=G['Bip01 Pelvis'][1][I].copy();fl=[G['Bip01 L Foot'][1][I],G['Bip01 R Foot'][1][I]];o=(fl[0][0]+fl[1][0])/2*[1,0,1]
    y=np.minimum(fl[0][:,1],fl[1][:,1]);
    for j,b in enumerate(K_):
        for s_,sg in(('L',1),('R',-1)):
            if b in(f'Bip01 {s_} Thigh',f'Bip01 {s_} Calf'):D[:,j]=rz(np.radians(wide)*sg)@D[:,j]
    pe-=o;T=fkT(D,pe);fy=np.minimum(T['Bip01 L Foot'][:,1],T['Bip01 R Foot'][:,1]);pe[:,1]+=RS['Bip01 L Foot'][1][1]-np.percentile(fy,15);return D,pe
def fkT(D,pe):
    T={}
    for j,b in enumerate(K_):
        p=M[b]['par']
        if b=='Bip01 Pelvis':T[b]=pe.copy();continue
        if p is None or p not in K_:T[b]=pe.copy();continue
        T[b]=T[p]+np.einsum('nij,j->ni',D[:,K_.index(p)],RS[b][1]-RS[p][1])
    return T
def hold(D,pe,tgt,fist):
    """both hands in front of him with a shirt between them"""
    D=D.copy();T=fkT(D,pe);J=K_.index
    for s_,sg in(('L',1),('R',-1)):
        u,f,h,fi=[f'Bip01 {s_} '+x for x in('UpperArm','Forearm','Hand','Finger2')];l1=np.linalg.norm(RS[f][1]-RS[u][1]);l2=np.linalg.norm(RS[h][1]-RS[f][1])
        for i in range(len(D)):
            a=T[u][i];ch=T['Bip01 Spine2'][i];g=np.array([ch[0]+sg*tgt[0],ch[1]+tgt[1],ch[2]+tgt[2]]);v=g-a;d=min(np.linalg.norm(v),(l1+l2)*.995);v/=np.linalg.norm(v);pole=np.array([sg*.75,-1,-.1]);pole-=v*(pole@v);pole/=np.linalg.norm(pole);ca=(l1*l1+d*d-l2*l2)/(2*l1*d);E=a+v*l1*ca+pole*l1*np.sqrt(max(0,1-ca*ca));W=a+v*d
            R1=turn(D[i,J(u)]@(RS[f][1]-RS[u][1]),E-a)@D[i,J(u)];D[i,J(u)]=R1;R2=turn(D[i,J(f)]@(RS[h][1]-RS[f][1]),W-E)@D[i,J(f)];D[i,J(f)]=R2
            # the hand: fingers forward and a little in, palms facing each other, gripping
            x=np.array([-sg*.22,.10,1.]);x/=np.linalg.norm(x);fd=RS[fi][1]-RS[h][1];fd/=np.linalg.norm(fd);R3=turn(R2@fd,x)@R2
            D[i,J(h)]=R3
            ac=RS[f'Bip01 {s_} Finger1'][1]-RS[f'Bip01 {s_} Finger4'][1];ac/=np.linalg.norm(ac);w=R3@ac;up=np.array([-sg,0.,0.]);w-=x*(w@x);up-=x*(up@x);Rr=turn(w,up);D[i,J(h)]=Rr@R3
            pd=np.cross(ac*-sg,fd);
            for j,b in enumerate(K_):
                if b.startswith(f'Bip01 {s_} Finger') and not b.startswith(f'Bip01 {s_} Finger0'):
                    k=len(b.split('Finger')[1]);an=fist*(k);c_,s2=np.cos(an),np.sin(an);D[i,j]=D[i,J(h)]@turn(fd,fd*c_+pd*s2)
                elif b.startswith(f'Bip01 {s_} Finger0'):D[i,j]=D[i,J(h)]
    return D
blob=b'';H={}
def put(k,D,pe,fps,loop):
    global blob
    m=len(D)
    if loop:# the end runs into the beginning
        q=int(fps*.9);w=((np.arange(q)+1)/(q+1));w=w*w*(3-2*w)
        for i in range(q):
            e=m-q+i;X=D[e]*(1-w[i])+D[0]*w[i];U,_,Vt=np.linalg.svd(X);D[e]=U@Vt;pe[e]=pe[e]*(1-w[i])+pe[0]*w[i]
    Q=np.stack([mat2q(D[:,j]) for j in range(len(K_))],1)
    for i in range(1,m):
        f=(Q[i]*Q[i-1]).sum(1)<0;Q[i][f]*=-1
    b=np.concatenate([np.round(Q*32767).astype('<i2').reshape(m,-1),np.round(pe/2*32767).astype('<i2'),np.zeros((m,1),'<i2')],1).tobytes();H[k]=dict(o=len(blob)//2,n=m,T=round((m-(0 if loop else 1))/fps,3),l=loop);blob+=b;print(k,m,len(b)//1024,'KB pelvis',pe[:,1].min().round(3),pe[:,1].max().round(3))
if __name__=='__main__':
    for k,(f,a,b,fps,loop,wd) in C.items():D,pe=take(f,a,b,fps,wd);put(k,D,pe,fps,loop)
    D,pe=take('m_idle_neutral_01',.4,8.4,8,4.6);put('hold',hold(D,pe,(.196,.085,.30),.80),pe,8,1)
    h=json.dumps(dict(b=len(K_),c=H),separators=(',',':')).encode();h+=b' '*(-(len(h)+4)%4);open(OUT+'moves.bin','wb').write(np.uint32(len(h)).tobytes()+h+blob);print(os.path.getsize(OUT+'moves.bin')//1024,'KB',len(K_))

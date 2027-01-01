"""python3 build.py <man> [skin] [hair] : one file per man for the viewer. Needs numpy, scipy, Pillow and cc"""
import sys,json,struct,pickle,os
from common import *
import men,subprocess
SHS=np.array([3.6,1.6,1.6,1.6]+[1.05]*5+[.4]*7)
def ao(V,T,P,N,rays,far):
    open(TMP+'ao.bin','wb').write(struct.pack('i',len(T))+V[T].astype('<f4').tobytes()+struct.pack('i',len(P))+np.c_[P,N].astype('<f4').tobytes());subprocess.run([W_+'mh_ao',TMP+'ao.bin',TMP+'ao.f32',str(rays),str(far)],check=True);return np.fromfile(TMP+'ao.f32','<f4').reshape(-1,17)
fb=FV[BODY];tb=FT[BODY];S1,F1=subdivide(fb,None,len(V0));uvf,T1=sub_uv(tb,len(VT));UV1=uvf(VT);NB,PAR,BN,WT=rig();WT=WT/np.maximum(WT.sum(1,keepdims=True),1e-9);W1=S1@WT
# which piece of the chart a quad lies in
uc=UV1[T1].mean(1);isl=np.where(uc[:,0]>.64,0,2);isl=np.where((uc[:,0]>.755)&(uc[:,1]<.14),1,isl);isl=np.where((uc[:,0]<.152)&(uc[:,1]>.546)&(uc[:,1]<.634),3,isl)
from strands import *
C1=S1@CH;CM=S1@CAN
isl=np.where((isl==0)&(CM[F1].mean(1)[:,1]<1.45),2,isl)  # one of his arms lies on the same side of the chart as his face
def tris(F):return np.r_[F[:,[0,1,2]],F[:,[0,2,3]]]
def worn(X,d,f):
    """something made for MakeHuman, tied to the base mesh the way its .mhclo says"""
    sc={};R=[];on=0
    for l in open(d+f.split(':')[0]+'.mhclo'):
        q=l.split()
        if l[1:7]=='_scale':a,b,c=int(q[1]),int(q[2]),float(q[3]);sc['xyz'.index(l[0])]=abs(X[a,'xyz'.index(l[0])]-X[b,'xyz'.index(l[0])])/c
        elif l[:6]=='verts ':on=1
        elif on and len(q)==9:R.append([float(x) for x in q])
        elif on and len(q)==1 and q[0].isdigit():R.append([float(q[0])]*3+[1,0,0,0,0,0])
        elif on and q and R:break
    R=np.array(R);P=(X[R[:,:3].astype(int)]*R[:,3:6,None]).sum(1)+R[:,6:]*np.array([sc[0],sc[1],sc[2]]);U=[];F=[]
    for l in open(d+f.split(':')[-1]+'.obj',errors='replace'):
        if l[:3]=='vt ':U.append([float(x) for x in l.split()[1:3]])
        elif l[:2]=='f ':q=[[int(y)-1 for y in x.split('/')[:2]] for x in l.split()[1:]];F.append(q if len(q)==4 else q+[q[-1]])
    return P,np.array(U),np.array(F)
def eyes(X):
    """MakeHuman's HighPolyEyes (CC0), tied to the base mesh the way a .mhclo says"""
    d=os.environ.get('MH','/home/claude/makehumancommunity/makehuman/makehuman/data/eyes/high-poly/high-poly');sc={};R=[];on=0
    for l in open(d+'.mhclo'):
        q=l.split()
        if l[1:7]=='_scale':a,b,c=int(q[1]),int(q[2]),float(q[3]);i='xyz'.index(l[0]);sc[i]=abs(X[a,i]-X[b,i])/c
        elif l[:6]=='verts ':on=1
        elif on and len(q)==9:R.append([float(x) for x in q])
        elif on and q:break
    R=np.array(R);ix=R[:,:3].astype(int);P=(X[ix]*R[:,3:6,None]).sum(1)+R[:,6:]*np.array([sc[0],sc[1],sc[2]]);U=[];F=[]
    for l in open(d+'.obj'):
        if l[:3]=='vt ':U.append([float(x) for x in l.split()[1:3]])
        elif l[:2]=='f ':q=[[int(y)-1 for y in x.split('/')[:2]] for x in l.split()[1:]];F.append(q if len(q)==4 else q+[q[-1]])
    U=np.array(U);F=np.array(F);c=U[F[:,:,1]].mean(1);return P,U,F[np.linalg.norm(c-[.934,.066],axis=1)>.064]  # the clear shell in front of the iris is left to the shader
class Out:
    def __init__(s):s.v=[];s.i=[];s.n=0;s.parts=[]
    def add(s,name,P,N,U,z,W,T,blink=None):
        u=np.unique(T);mp=np.full(len(P),-1);mp[u]=np.arange(len(u));s.parts.append([name,sum(len(x) for x in s.i)*3,len(T)*3]);s.i.append(mp[T]+s.n);s.v.append((P[u],N[u],U[u],np.full(len(u),z) if np.isscalar(z) else z[u],W[u],np.zeros((len(u),3)) if blink is None else blink[u]));s.n+=len(u)
def corners(F,T_,*A):
    """one point for every pair of place and spot on the chart"""
    q=np.stack([F.ravel(),T_.ravel()],1);u,j=np.unique(q,axis=0,return_inverse=True);return j.reshape(F.shape),u[:,0],u[:,1]
def write(k,o,S,strands,extra):
    P,N,U,z,W,bl=[np.concatenate([v[i] for v in o.v]) for i in range(6)];T=np.concatenate(o.i)
    op=ao(P,T[np.isin(z[T[:,0]],[0,1,3,4,5,6,7])],P,N,420,.30)[:,1:]
    q5=z==5;op[q5]=ao(P,T[np.isin(z[T[:,0]],[0,5,6,7])],P[q5],N[q5],420,.30)[:,1:]  # the shorts are not black where the shirt lies over them
    from scipy.spatial import cKDTree
    for z_ in(4,5,6,10):  # on cloth the shade is broad and even
        m=z==z_;q=np.c_[P[m]*100,N[m]*6];_,j=cKDTree(q).query(q,k=30,workers=-1);o2=op[m]
        for _ in range(3):o2=o2[j].mean(1)
        op[m]=o2
        if z_ in(4,5):  # the bottom of a fold is darker than its back
            for k_,g_ in((120,38.),):
                _,j=cKDTree(P[m]).query(P[m],k=k_,workers=-1);g_=g_*(1. if z_==4 else .45);cc=((P[m][j].mean(1)-P[m])*N[m]).sum(1);op[m]*=np.clip(1-g_*cc,.86,1.05)[:,None]
    for z_,yy_ in((11,9.),(2,9.),(0,EY(CAN)[0][1]-.085)):  # below the jaw the skin is even: no specks of shade
        m=(z==z_)&(P[:,1]<yy_);q=np.c_[P[m]*100,N[m]*2.5];al_=(z==2)|(z==11);al_|=(z==0)&(P[:,1]<EY(CAN)[0][1]-.05);qa=np.c_[P[al_]*100,N[al_]*2.5];_,j=cKDTree(qa).query(q,k=60,workers=-1);oa=op[al_];op[m]=oa[j].mean(1)
    B=np.zeros((len(P),56),'u1');B[:,0:6]=np.round((P-[0,1,0])/1.1*32767).astype('<i2').view('u1').reshape(-1,6);B[:,6]=z;B[:,8:11]=np.round(N*127).astype('i1').view('u1');B[:,12:16]=np.round(np.clip(U,0,1)*65535).astype('<u2').view('u1').reshape(-1,4)
    od=np.argsort(-W,1)[:,:4];w=np.take_along_axis(W,od,1);w/=w.sum(1,keepdims=True);wi=np.floor(w*255).astype(int);wi[:,0]+=255-wi.sum(1);B[:,16:20]=od;B[:,20:24]=wi;B[:,24:40]=np.round(np.clip(op/SHS,-1,1)*127).astype('i1').view('u1');B[:,40:46]=np.round(np.clip(bl/.05,-1,1)*32767).astype('<i2').view('u1').reshape(-1,6)
    raw=B.tobytes()+T.astype('<u4').tobytes();so=len(raw);st=[]
    for n,a,seg in strands:st.append([n,len(raw),len(a),seg]);raw+=a.tobytes()
    h=dict(n=len(P),idx=int(T.size),parts=o.parts,strands=st,**extra);j=json.dumps(h,separators=(',',':')).encode();j+=b' '*(-(len(j)+4)%4);open(W_+f'mh_{k}.bin','wb').write(struct.pack('<I',len(j))+j+raw);print(k,'points',len(P),'triangles',len(T),{a:c//3 for a,b,c in o.parts},'strands',{s[0]:s[2]//s[3] for s in st},'MB',round(len(raw)/1e6,2))
def make(k,what):
    p=men.MEN[k];X=size(p);P=S1@X;N=normals(P,F1);J,_=heads(X,BN);
    from skin import HEADUV,head,body
    h0=isl==0;j,a,b=corners(F1[h0],T1[h0]);hu=(UV1[b]-[HEADUV[0],HEADUV[1]])/[HEADUV[2],HEADUV[3]];hu[:,1]=1-hu[:,1]
    b0=isl==2;jb,ab,bb=corners(F1[b0],T1[b0]);bu=UV1[bb]*[1,-1]+[0,1]
    if 'skin' in what:
        t=tris(j);head(k,p,(hu,np.stack([t,t],2),C1[a],N[a],P[a]));t=tris(jb);body(k,p,(bu,np.stack([t,t],2),CM[ab],N[ab],P[ab]))
    o=Out();bl=S1@blink(X);o.add('head',P[a],N[a],hu,0,W1[a],tris(j),bl[a]);
    m=isl==1;j1,a1,b1=corners(F1[m],T1[m]);o.add('mouth',P[a1],N[a1],UV1[b1],3,W1[a1],tris(j1));m=isl==3;j1,a1,b1=corners(F1[m],T1[m]);o.add('socket',P[a1],N[a1],UV1[b1],3,W1[a1],tris(j1),bl[a1])
    E,EU,EF=eyes(X)
    for c_,s_ in zip(EY(X),(1,-1)):  # he looks out through the middle of the opening between his lids
        m=E[:,0]*s_>0;q=E[m]-c_
        # where the iris of the picture sits on the ball: the ball is turned until exactly that point looks out
        g=EF.reshape(-1,2);g=g[m[g[:,0]]];uv=EU[g[:,1]]*[1,-1]+[0,1];ce=min(((.2905,.7095),(.7055,.2965)),key=lambda c:np.linalg.norm(uv-c,axis=1).min());dd=np.linalg.norm(uv-ce,axis=1);ww=np.exp(-(dd/.03)**2);B_=np.c_[np.ones(len(uv)),uv-ce]*ww[:,None]**.5;a_=np.linalg.lstsq(B_,(E[g[:,0]]-c_)*ww[:,None]**.5,rcond=None)[0][0];a_/=np.linalg.norm(a_);b_=np.array([0,-.1247,.9922]);v_=np.cross(a_,b_);K_=np.array([[0,-v_[2],v_[1]],[v_[2],0,-v_[0]],[-v_[1],v_[0],0]]);R_=np.eye(3)+K_+K_@K_/(1+a_@b_);print('iris was off by',np.degrees(np.arccos(np.clip(a_@b_,-1,1))).round(1));E[m]=c_+q@R_.T
    en=normals(E,EF[:,:,0]);je,ae,be=corners(EF[:,:,0],EF[:,:,1]);we=np.zeros((len(ae),len(NB)));we[:,NB.index('mixamorig:Head')]=1;o.add('eyes',E[ae],en[ae],EU[be]*[1,-1]+[0,1],1,we,tris(je))
    import shutil
    from PIL import Image
    A=os.environ.get('MHPACKS','/home/claude/mhassets/')+'makehuman_system_assets_cc0/'
    for nm,d,f in(('brows','eyebrows',p['brows']),('lashes','eyelashes','eyelashes01')):
        dd=f'{A}{d}/{f}/';Q,QU,QF=worn(X,dd,f);q0,qa,qb=corners(QF[:,:,0],QF[:,:,1]);dB=np.zeros((len(Q),3))
        if nm=='lashes':
            from scipy.spatial import cKDTree
            dl,jl=cKDTree(X[:13380]).query(Q);dB=blink(X)[jl];up=np.array([Q[i,1]>EY(X)[0][1]-.0005 for i in range(len(Q))]);dk,jk=cKDTree(X[:13380]).query(Q,k=10);wk=1/(dk+.001)**2;wk/=wk.sum(1,keepdims=True);rt=(X[:13380][jk]*wk[...,None]).sum(1);Q=rt+(Q-rt)*np.where(up,.62,.40)[:,None];low=QU[QF[:,:,1]][~up[QF[:,:,0]].all(1)]
        wq=np.zeros((len(qa),len(NB)));wq[:,NB.index('mixamorig:Head')]=1;o.add(nm,Q[qa]+normals(Q,QF[:,:,0])[qa]*0,normals(Q,QF[:,:,0])[qa],QU[qb]*[1,-1]+[0,1],8,wq,tris(q0),dB[qa])
        im=Image.open(dd+f+'.png').convert('RGBA');a_=np.asarray(im).copy();a_[...,:3]=np.minimum(a_[...,:3],90)
        if nm=='lashes':
            from PIL import ImageDraw
            mk=Image.new('L',im.size,255);dr=ImageDraw.Draw(mk)
            for q_ in low:dr.polygon([(float(u_)*im.size[0],(1-float(v_))*im.size[1]) for u_,v_ in q_],fill=45)
            a_[...,3]=a_[...,3]*(np.asarray(mk)/255.)
        Image.fromarray(a_).save(W_+f'mh_{k}_{nm}.webp',quality=92,method=5,exact=True)
    if p.get('face'):return write(k,o,None,[],dict(bones=NB,par=PAR,at=J.round(5).tolist(),eye=[q.round(5).tolist() for q in EY(X)],cm=p['cm'],skin=p['skin'],hair=p['hair'],iris=p['eye'],trim='#ffffff',name=k,ho=(sum(EY(X))/2).round(5).tolist(),hs=.30/32767,ir=p['ir'],boot=[1,1,1],look={}))
    import packs;packs.wear(X,o,NB,worn,corners,tris,normals)
    import kit;kit.dress(k,p,X,P,N,o,dict(jb=jb,ab=ab,bu=bu,W1=W1,WT=WT,J=J,NB=NB,PAR=PAR,Out=Out),what)
    c=W_+f'mh_{k}_s.pkl'
    if 'hair' in what or not os.path.exists(c):
        import hair;s=hair.grow(k,p,X) if k!='base' else [];pickle.dump(s,open(c,'wb'))
    s=pickle.load(open(c,'rb'));e0,e1=EY(X)
    write(k,o,None,s,dict(bones=NB,par=PAR,at=J.round(5).tolist(),eye=[e0.round(5).tolist(),e1.round(5).tolist()],cm=p['cm'],skin=p['skin'],hair=p['hair'],iris=p['eye'],trim=men.KIT[k]['b'],name=k,ho=((e0+e1)/2).round(5).tolist(),hs=.30/32767,ir=p.get('ir',1),boot=p.get('boot',[1,1,1]),look=p.get('hlook',{})))
def blink(X):
    """MakeHuman's own closing of the lids (expression units)"""
    d=np.zeros_like(X)
    for s in('left','right'):
        try:d+=target(f'expression/units/caucasian/eye-{s}-closure')
        except FileNotFoundError:print('no blink')
    return d*(X[:13380,1].max()/1.7)*.88
if __name__=='__main__':
    w=sys.argv[2:] or ['skin','hair','kit']
    for k in(men.MEN if sys.argv[1]=='all' else sys.argv[1].split(',')):make(k,w)

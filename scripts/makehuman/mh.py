"""MakeHuman's own base mesh and targets (CC0), read straight from MPFB's repository. Same arithmetic as MPFB's: nothing of the shape is made here.
git clone https://github.com/makehumancommunity/mpfb2"""
import numpy as np,gzip,json,os,functools
D=os.environ.get('MPFB','/home/claude/makehumancommunity/mpfb2/src/mpfb/data/')
def _obj():
    V=[];VT=[];F=[];G=[];g=''
    for l in open(D+'3dobjs/base.obj'):
        if l[:2]=='v ':V.append([float(x) for x in l.split()[1:4]])
        elif l[:3]=='vt ':VT.append([float(x) for x in l.split()[1:3]])
        elif l[:2]=='g ':g=l.split()[1]
        elif l[:2]=='f ':
            q=[x.split('/') for x in l.split()[1:]];q=q if len(q)==4 else q+[q[-1]];F.append([[int(x[0])-1,int(x[1])-1] for x in q]);G.append(g)
    return np.array(V)*.1,np.array(VT),np.array(F)[:,:,0],np.array(F)[:,:,1],np.array(G)
V0,VT,FV,FT,FG=_obj()
@functools.lru_cache(None)
def target(name):
    d=np.zeros_like(V0)
    for l in gzip.open(D+'targets/'+name+'.target.gz','rt'):
        q=l.split()
        if len(q)==4 and q[0][0]!='#':d[int(q[0])]+=[float(x)*.1 for x in q[1:]]
    return d
def _two(v,a,b,c):
    """a number between 0 and 1 is a blend of two named extremes round the middle one"""
    return [(a,1-v*2),(b,v*2)] if v<.5 else [(b,2-v*2),(c,v*2-1)]
def man(p):
    """p: race {caucasian,african,asian}, age .5 = 25 years, muscle, weight, height, proportions 0..1, and 'more' {target: amount}"""
    X=V0.copy();age=p.get('age',.5);ag=[('young',1)] if age==.5 else [('child',(.5-age)/.3125),('young',1-(.5-age)/.3125)] if age<.5 else [('young',2-2*age),('old',2*age-1)]
    mu=_two(p['muscle'],'minmuscle','averagemuscle','maxmuscle');we=_two(p['weight'],'minweight','averageweight','maxweight');s=sum(p['race'].values())
    for a,ka in ag:
        for r,k in p['race'].items():X+=target(f'macrodetails/{r}-male-{a}')*(k/s*ka)
        for m,km in mu:
            for w,kw in we:
                k=ka*km*kw
                if k<1e-6:continue
                X+=target(f'macrodetails/universal-male-{a}-{m}-{w}')*k
                h=p.get('height',.5);
                if h!=.5:X+=target(f"macrodetails/height/male-{a}-{m}-{w}-{'max' if h>.5 else 'min'}height")*(k*abs(h-.5)*2)
                q=p.get('proportions',.5)
                if q!=.5:X+=target(f"macrodetails/proportions/male-{a}-{m}-{w}-{'ideal' if q>.5 else 'uncommon'}proportions")*(k*abs(q-.5)*2)
    for n,k in p.get('more',{}).items():
        for m in ((n.replace('/l-','/l-'),n.replace('/l-','/r-')) if '/l-' in n else (n,)):X+=target(m)*k
    return X
BODY=np.where(FG=='body')[0]
def joint(X,ix):return X[ix].mean(0)
def rig(name='mixamo'):
    r=json.load(open(D+f'rigs/standard/rig.{name}.json'));b=r.get('bones',r);w=json.load(open(D+f'rigs/standard/weights.{name}.json'))['weights'];N=[];
    def add(n):
        if n in N:return
        if b[n]['parent']:add(b[n]['parent'])
        N.append(n)
    for n in b:add(n)
    W=np.zeros((len(V0),len(N)))
    for i,n in enumerate(N):
        for v,k in w.get(n,[]):W[v,i]=k
    return N,[N.index(b[n]['parent']) if b[n]['parent'] else -1 for n in N],[b[n] for n in N],W
def heads(X,B):
    def at(e):
        s=e.get('strategy')
        if s=='MEAN':return X[e['vertex_indices']].mean(0)
        if s=='VERTEX':return X[e['vertex_index']]
        if s=='CUBE':return X[FV[FG==e['cube_name']].ravel()].mean(0)
        raise ValueError(e)
    return np.array([at(b['head']) for b in B]),np.array([at(b['tail']) for b in B])
def subdivide(F,FT_,n):
    """one step of Catmull and Clark's subdivision, as a table: new points = S @ old points, so that every man shares it"""
    from scipy.sparse import coo_matrix,csr_matrix,diags
    nf=len(F);a=F.ravel();b=np.roll(F,-1,1).ravel();e=np.sort(np.stack([a,b],1),1);E,ei,ec=np.unique(e,axis=0,return_inverse=True,return_counts=True);ei=ei.ravel();ne=len(E)
    Fp=coo_matrix((np.full(nf*4,.25),(np.repeat(np.arange(nf),4),a)),(nf,n)).tocsr()
    EF=coo_matrix((np.ones(nf*4),(ei,np.repeat(np.arange(nf),4))),(ne,nf)).tocsr();Em=coo_matrix((np.full(ne*2,.5),(np.repeat(np.arange(ne),2),E.ravel())),(ne,n)).tocsr()
    inn=(ec==2).astype(float);Ep=diags(inn)@(Em*.5+(EF@Fp)*.25)+diags(1-inn)@Em
    VF=coo_matrix((np.ones(nf*4),(a,np.repeat(np.arange(nf),4))),(n,nf)).tocsr();VE=coo_matrix((np.ones(ne*2),(E.ravel(),np.repeat(np.arange(ne),2))),(n,ne)).tocsr()
    vf=np.asarray(VF.sum(1)).ravel();ve=np.asarray(VE.sum(1)).ravel();bd=np.zeros(n,bool);bd[E[ec!=2].ravel()]=1;k=np.maximum(ve,1);I=diags(np.ones(n))
    inner=diags(1/k)@(diags(1/np.maximum(vf,1))@VF@Fp)+diags(2/k)@(diags(1/k)@VE@Em)+diags((k-3)/k)@I
    Eb=E[ec!=2];B=coo_matrix((np.ones(len(Eb)*2),(np.r_[Eb[:,0],Eb[:,1]],np.r_[Eb[:,1],Eb[:,0]])),(n,n)).tocsr();bn=np.asarray(B.sum(1)).ravel();bord=.75*I+.125*B;ok=(bn==2)
    Vp=diags((~bd).astype(float))@inner+diags((bd&ok).astype(float))@bord+diags((bd&~ok).astype(float))@I
    from scipy.sparse import vstack
    S=vstack([Vp,Ep,Fp]).tocsr();q=ei.reshape(nf,4)+n;c=np.arange(nf)+n+ne
    F2=np.stack([np.stack([F[:,i],q[:,i],c,q[:,(i-1)%4]],1) for i in range(4)],1).reshape(-1,4);return S,F2
def sub_uv(FT_,nt):
    """the drawing on him is cut the same way, straight"""
    nf=len(FT_);a=FT_.ravel();b=np.roll(FT_,-1,1).ravel();e=np.sort(np.stack([a,b],1),1);E,ei=np.unique(e,axis=0,return_inverse=True);ei=ei.ravel();ne=len(E);q=ei.reshape(nf,4)+nt;c=np.arange(nf)+nt+ne
    f=lambda T:np.r_[T,T[E].mean(1),T[FT_].mean(1)];return f,np.stack([np.stack([FT_[:,i],q[:,i],c,q[:,(i-1)%4]],1) for i in range(4)],1).reshape(-1,4)
def normals(P,F):
    n=np.cross(P[F[:,2]]-P[F[:,0]],P[F[:,3]]-P[F[:,1]]);N=np.zeros_like(P)
    for i in range(4):np.add.at(N,F[:,i],n)
    return N/(np.linalg.norm(N,axis=1,keepdims=True)+1e-12)

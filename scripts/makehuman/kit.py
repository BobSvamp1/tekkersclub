"""Shirt, shorts and socks, cut out of MakeHuman's own clothing helper (the 'tights' of the base mesh, CC0: made to lie outside the body and to follow every target),
made roomier, and then hung on him by cloth.c so that the folds fall where they fall. The boots are the game's own (Microsoft Rocketbox, MIT)"""
from common import *
from PIL import Image,ImageDraw,ImageFont
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import dijkstra,connected_components
import json
TF=FV[FG=='helper-tights']
def _sub(n=2):
    u=np.unique(TF);mp=np.full(len(V0),-1);mp[u]=np.arange(len(u));F=mp[TF];S=None
    for _ in range(n):
        s,F=subdivide(F,None,F.max()+1);S=s if S is None else s@S
    return u,S,np.r_[F[:,[0,1,2]],F[:,[0,2,3]]]
TU,TS,TT=_sub()
def clip(A,T,f):
    """keep where f>0, and cut the triangles straight across where it changes"""
    s=f[T]>0;k=s.sum(1);full=T[k==3];cut=T[(k==1)|(k==2)];A=[a for a in A];n=len(f);new={};src=[]
    def e(a,b):
        q=(a,b) if a<b else (b,a)
        if q not in new:new[q]=n+len(src);src.append((q[0],q[1],f[q[0]]/(f[q[0]]-f[q[1]])))
        return new[q]
    out=[]
    for t in cut:
        for r in range(3):
            a,b,c=np.roll(t,-r)
            if (f[a]>0)!=(f[b]>0) and (f[a]>0)!=(f[c]>0):break
        x,y=e(a,b),e(a,c)
        if f[a]>0:out.append((a,x,y))
        else:out+=[(x,b,c),(x,c,y)]
    if src:
        i=np.array([q[0] for q in src]);j=np.array([q[1] for q in src]);w=np.array([q[2] for q in src]);A=[np.concatenate([a,a[i]*(1-w).reshape((-1,)+(1,)*(a.ndim-1))+a[j]*w.reshape((-1,)+(1,)*(a.ndim-1))]) for a in A]
    T=np.concatenate([full,np.array(out,int).reshape(-1,3)]);u,T=np.unique(T,return_inverse=True);return [a[u] for a in A],T.reshape(-1,3)
def biggest(A,T):
    l=connected_components(coo_matrix((np.ones(len(T)*2),(np.r_[T[:,0],T[:,1]],np.r_[T[:,1],T[:,2]])),(len(A[0]),)*2),directed=False)[1];T=T[l[T[:,0]]==np.bincount(l[T[:,0]]).argmax()];u,T=np.unique(T,return_inverse=True);return [a[u] for a in A],T.reshape(-1,3)
def vn(P,T):
    n=np.cross(P[T[:,1]]-P[T[:,0]],P[T[:,2]]-P[T[:,0]]);N=np.zeros_like(P)
    for i in range(3):np.add.at(N,T[:,i],n)
    return N/(np.linalg.norm(N,axis=1,keepdims=True)+1e-12)
def edges(T):
    e=np.sort(np.r_[T[:,[0,1]],T[:,[1,2]],T[:,[2,0]]],1);return np.unique(e,axis=0,return_counts=True)
def to_edge(P,T):
    E,c=edges(T);w=np.linalg.norm(P[E[:,0]]-P[E[:,1]],axis=1)+1e-9;G=coo_matrix((np.r_[w,w],(np.r_[E[:,0],E[:,1]],np.r_[E[:,1],E[:,0]])),(len(P),)*2).tocsr();L=E[c==1];n,l=connected_components(coo_matrix((np.ones(len(L)),(L[:,0],L[:,1])),(len(P),)*2),directed=False);b=np.unique(L);r=[]
    for k in np.unique(l[b]):
        q=b[l[b]==k]
        if len(q)>12:r.append((P[q].mean(0),dijkstra(G,indices=q,min_only=True,limit=.25)))
    return r
def hang(X,T,pin,body,grp,tg,steps,grav=2.4,gap=.0045,slack=(1.03,1.02),seed=1):
    E,_=edges(T);d=X[E[:,1]]-X[E[:,0]];l=np.linalg.norm(d,axis=1);vy=np.abs(d[:,1])/(l+1e-9);r=l*(slack[0]*(1-vy)+slack[1]*vy);op={}
    for t in T:
        for a,b,c in((0,1,2),(1,2,0),(2,0,1)):op.setdefault((min(t[a],t[b]),max(t[a],t[b])),[]).append(t[c])
    F=np.array([v for v in op.values() if len(v)==2]);fl=np.linalg.norm(X[F[:,0]]-X[F[:,1]],axis=1)*1.02;ee=np.zeros(len(E)+len(F),[('a','<i4'),('b','<i4'),('r','<f4'),('s','<f4')]);ee['a']=np.r_[E[:,0],F[:,0]];ee['b']=np.r_[E[:,1],F[:,1]];ee['r']=np.r_[r,fl];ee['s']=np.r_[np.full(len(E),.9),np.full(len(F),.09)];ee=ee[np.random.default_rng(seed).permutation(len(ee))];Bv,Bt=body
    open(TMP+'cl.bin','wb').write(struct.pack('4i4f',len(X),len(ee),len(Bt),steps,grav,.5,gap,.985)+np.c_[X,1-pin].astype('<f4').tobytes()+ee.tobytes()+Bv[Bt].astype('<f4').tobytes()+grp.astype('<i4').tobytes()+tg.astype('<i4').tobytes());subprocess.run([W_+'mh_cloth',TMP+'cl.bin',TMP+'cl.f32'],check=True);return np.fromfile(TMP+'cl.f32','<f4').reshape(-1,3).astype(float)
def lower(J,NB,PAR,deg=32):
    """his arms hang while the cloth finds its folds"""
    M=np.tile(np.eye(4),(len(NB),1,1))
    for s,sg in(('Left',1),('Right',-1)):
        a=NB.index(f'mixamorig:{s}Arm');t=np.radians(-deg*sg);R=np.eye(4);R[:2,:2]=[[np.cos(t),-np.sin(t)],[np.sin(t),np.cos(t)]];R[:3,3]=J[a]-R[:3,:3]@J[a];k=[a]
        for i in range(len(NB)):
            if PAR[i] in k:k.append(i)
        for i in k:M[i]=R
    return M
def pose(X,W,M,inv=0):
    Q=np.einsum('vb,bij->vij',W,M);Q=np.linalg.inv(Q) if inv else Q;return np.einsum('vij,vj->vi',Q[:,:3,:3],X)+Q[:,:3,3]
def smooth(X,T,w,it):
    E,_=edges(T);n=len(X);A=coo_matrix((np.ones(len(E)*2),(np.r_[E[:,0],E[:,1]],np.r_[E[:,1],E[:,0]])),(n,n)).tocsr();d=np.asarray(A.sum(1));w=w[:,None]
    for _ in range(it):X=X+((A@X)/d-X)*w
    return X
def band(P,N,T,W,C,wide=.0095,n=160):
    """a ribbed band folded over the edge of the cloth, sewn all the way round. Returns place, normal, chart, weights"""
    from scipy.spatial import cKDTree
    from scipy.ndimage import gaussian_filter1d as g1
    E,c=edges(T);b=E[c==1];nb={}
    for x,y in b:nb.setdefault(x,[]).append(y);nb.setdefault(y,[]).append(x)
    out=[];left=set(nb)
    while left:
        s=left.pop();l=[s];p=None;q=s
        while True:
            z=[v for v in nb[q] if v!=p and v in left]
            if not z:break
            p,q=q,z[0];left.discard(q);l.append(q)
        if len(l)>24:out.append(np.array(l))
    R=[];tr=cKDTree(P)
    for l in out:
        ring=P[l];d=np.r_[0,np.cumsum(np.linalg.norm(np.diff(np.r_[ring,ring[:1]],axis=0),axis=1))];t=np.linspace(0,d[-1],n,endpoint=False);f=lambda A:np.stack([np.interp(t,d,np.r_[A[:,i],A[:1,i]]) for i in range(A.shape[1])],1);sm_=lambda A,s:g1(A,s,axis=0,mode='wrap')
        p=sm_(f(ring),2.5);nn=sm_(f(N[l]),5);nn/=np.linalg.norm(nn,axis=1,keepdims=True);w=f(W[l]);cc=f(C[l]);tn=np.roll(p,-1,0)-np.roll(p,1,0);tn/=np.linalg.norm(tn,axis=1,keepdims=True);into=np.zeros_like(p)
        for i,h in enumerate(tr.query_ball_point(p,.016)):into[i]=P[h].mean(0)-p[i]
        up=-sm_(into,4);up-=tn*(up*tn).sum(1,keepdims=True);up-=nn*(up*nn).sum(1,keepdims=True);up/=np.linalg.norm(up,axis=1,keepdims=True)
        pr=np.array([[-wide,.0002],[-wide*.98,.0022],[-wide*.5,.0029],[0,.0030],[.0028,.0026],[.0044,.0010],[.0042,-.0008],[.0020,-.0022],[-.004,-.0020],[-wide-.003,-.0016]]);dp=np.gradient(pr,axis=0);pn=np.stack([-dp[:,1],dp[:,0]],1);pn/=np.linalg.norm(pn,axis=1,keepdims=True)
        if pn[3,1]<0:pn=-pn
        k=len(pr);Q=p[:,None]+up[:,None]*pr[None,:,:1]+nn[:,None]*pr[None,:,1:];M=up[:,None]*pn[None,:,:1]+nn[:,None]*pn[None,:,1:];Q=np.r_[Q,Q[:1]];M=np.r_[M,M[:1]];w=np.r_[w,w[:1]];cc=np.r_[cc,cc[:1]];uv=np.zeros((n+1,k,2));uv[...,0]=(np.linspace(0,d[-1],n+1)[:,None]);uv[...,1]=np.linspace(0,1,k)[None];i=np.arange(n)[:,None]*k+np.arange(k-1)[None];F=np.stack([i,i+1,i+k+1,i+k],-1).reshape(-1,4);F=np.r_[F[:,[0,1,2]],F[:,[0,2,3]]];V=Q.reshape(-1,3);M=M.reshape(-1,3);g=np.cross(V[F[:,1]]-V[F[:,0]],V[F[:,2]]-V[F[:,0]])
        if (g*M[F[:,0]]).sum()<0:F=F[:,[0,2,1]]
        R.append((V,M,uv.reshape(-1,2),np.repeat(w,k,0),F,cc.mean(0)))
    return R
def settle(P,N,T,s=5,rad=.022):
    """the edge is drawn into one even line, and the cloth next to it comes along"""
    from scipy.spatial import cKDTree
    from scipy.ndimage import gaussian_filter1d as g1
    E,c=edges(T);b=E[c==1];nb={}
    for x,y in b:nb.setdefault(x,[]).append(y);nb.setdefault(y,[]).append(x)
    left=set(nb);P=P.copy();R=[];D=[]
    while left:
        v=left.pop();l=[v];p=None;q=v
        while True:
            z=[u for u in nb[q] if u!=p and u in left]
            if not z:break
            p,q=q,z[0];left.discard(q);l.append(q)
        if len(l)<24:continue
        l=np.array(l);r=P[l];d=np.r_[0,np.cumsum(np.linalg.norm(np.diff(np.r_[r,r[:1]],axis=0),axis=1))];t=np.linspace(0,d[-1],240,endpoint=False);f=np.stack([np.interp(t,d,np.r_[r[:,i],r[:1,i]]) for i in range(3)],1);k=240*s*.01/d[-1]*.5;f=g1(f,k,axis=0,mode='wrap');n=np.stack([np.interp(d[:-1],np.r_[t,d[-1]],np.r_[f[:,i],f[:1,i]]) for i in range(3)],1);R.append(l);D.append(n-r)
    R=np.concatenate(R);D=np.concatenate(D);d,j=cKDTree(P[R]).query(P,k=6);w=np.exp(-(d/.006)**2)+1e-9;w/=w.sum(1,keepdims=True);return P+(D[j]*w[...,None]).sum(1)*sm(rad,0,d[:,0])[:,None],d[:,0]
def folds(nm,c,a,k,seed):
    """how far the cloth stands out in a fold, metres: pulled from the armpit over the chest, gathered at the waist, hanging at the sides, pushed together on the sleeve"""
    x=c[:,0];y=c[:,1];z=c[:,2];ax=np.abs(x);sg=np.sign(x);fr=np.tanh((z-.02)/.03)
    rg=lambda v,w=.55:np.clip(1-np.abs(v)/w,0,1)**1.35  # a ridge, soft on top
    N_=lambda p,f,s,o=2:noise(p.astype('f4'),f,seed*17+s,o)
    if nm=='shirt':
        q=np.stack([x*30,y*30,z*30],1);wob=N_(q,.16,1)
        # from each armpit, fanning down over the chest and the back
        px=.150;py=1.285;dx=px-ax;dy=y-py;r=np.hypot(dx,dy);ph=np.arctan2(dy,dx);f1=rg(np.sin(ph*5.0+.8*wob+sg*.9+fr*.6),1.1)*np.exp(-((r-.115)/.075)**2)*sm(.5,-.15,ph)*sm(-.05,-.15,a)
        # long ones hanging at the sides and over the belly
        th=np.arctan2(x,z-.02);f2=rg(N_(np.stack([np.sin(th)*9,np.cos(th)*9,y*2.0],1),.85,2),1.15)*sm(1.26,1.02,y)*(ax<.27)
        # gathered across where it rests on the hips
        f3=rg(N_(np.stack([x*7,(y+.30*ax)*34,z*7],1),.62,3),1.0)*np.exp(-((y-1.045)/.060)**2)*(.35+.65*sm(.04,.13,ax))*(ax<.27)
        f4=rg(N_(np.stack([x*9,(y-.5*ax*fr)*24,z*9],1),.60,4),1.0)*np.exp(-((y-1.17)/.07)**2)*.5*(a<-.1)
        # the sleeve: rings that close under the arm
        f5=rg(np.sin(a*19+1.6*N_(q,.22,5)+z*26),1.0)*sm(.02,.16,a)*sm(.60,.45,a)*(.45+.55*sm(.02,-.05,y-1.33+ax*.55))
        return .0160*f1+.0195*f2+.0135*f3+.0085*f4+.0080*f5
    th=np.arctan2(ax-.095,z-.01);f=rg(N_(np.stack([np.sin(th)*6+sg*7,np.cos(th)*6,y*2.2],1),.9,6),1.1)*sm(.95,.80,y);g=rg(N_(np.stack([x*14,(y+.9*ax)*34,z*14],1),.5,7),1.0)*np.exp(-((y-.865)/.05)**2);return .0130*f+.0060*g
def rim(P,N,T,A,inn=.012,th=.0020):
    """a hem is turned in: the cloth gets a thickness where it ends"""
    E,c=edges(T);b=E[c==1];own={}
    for t in T:
        for x,y in((0,1),(1,2),(2,0)):own[(t[x],t[y])]=t[3-x-y]
    dr=[(x,y) if (x,y) in own else (y,x) for x,y in b];ids=np.unique(np.array(dr));mp={v:i for i,v in enumerate(ids)};into=np.zeros((len(ids),3));
    from scipy.spatial import cKDTree
    tr=cKDTree(P);q=tr.query_ball_point(P[ids],.016)
    for i,v in enumerate(ids):
        g=[k for k in q[i] if N[k]@N[v]>.3];into[i]=P[g].mean(0)-P[v]  # the cloth lies on that side
    # the same way all along the edge, and never out of the cloth
    nb=[[] for _ in ids]
    for x,y in dr:nb[mp[x]].append(mp[y]);nb[mp[y]].append(mp[x])
    pad=[(b_+[i,i])[:2] for i,b_ in enumerate(nb)];pad=np.array(pad);into/=np.linalg.norm(into,axis=1,keepdims=True)+1e-9
    for _ in range(30):into=into*.4+(into[pad[:,0]]+into[pad[:,1]])*.3
    Ns=N[ids].copy()
    for _ in range(12):Ns=Ns*.4+(Ns[pad[:,0]]+Ns[pad[:,1]])*.3
    Ns/=np.linalg.norm(Ns,axis=1,keepdims=True)+1e-9;into-=Ns*(into*Ns).sum(1,keepdims=True);into/=np.linalg.norm(into,axis=1,keepdims=True)+1e-9;N=N.copy();N[ids]=Ns;n0=len(P);m=len(ids);P2=[P,P[ids]-N[ids]*th*.5-into*th*.6,P[ids]-N[ids]*th,P[ids]-N[ids]*(th*1.6)+into*inn];N2=[N,-into*.8-N[ids]*.3,-N[ids]-into*.3,-N[ids]];Q=[T]
    for x,y in dr:
        i,j=mp[x],mp[y];r=[(x,y)]+[(n0+k*m+i,n0+k*m+j) for k in range(3)]
        for (a,b_),(c_,d) in zip(r[:-1],r[1:]):Q.append(np.array([[b_,a,c_],[b_,c_,d]]))
    N2=np.concatenate(N2);return np.concatenate(P2),N2/(np.linalg.norm(N2,axis=1,keepdims=True)+1e-9),np.concatenate([q.reshape(-1,3) for q in Q]),[np.concatenate([a]+[a[ids]]*3) if i_!=1 else np.concatenate([a,a[ids],a[ids],a[tr.query(P2[3])[1]]]) for i_,a in enumerate(A)]  # the part turned in moves with the cloth it lies behind
def even(X,T,it=14):
    """an edge runs in one line"""
    E,c=edges(T);b=E[c==1];n=len(X);A=coo_matrix((np.ones(len(b)*2),(np.r_[b[:,0],b[:,1]],np.r_[b[:,1],b[:,0]])),(n,n)).tocsr();d=np.asarray(A.sum(1)).ravel();i=np.where(d==2)[0];X=X.copy()
    for k in range(it):X[i]+=((A[i]@X)/2-X[i])*(.55 if k%2==0 else -.57)
    return X
def dress(k,p,X,P,N,o,g,what):
    from build import tris
    NB,PAR,J=g['NB'],g['PAR'],g['J'];ji=lambda n:J[NB.index('mixamorig:'+n)];cj=heads(CAN,rig()[2])[0];cji=lambda n:cj[NB.index('mixamorig:'+n)]
    M=lower(J,NB,PAR);W=TS@g['WT'][TU];W/=W.sum(1,keepdims=True);Y=TS@X[TU];C=TS@CAN[TU];U=CAN[TU];bodyT=tris(g['jb']);bP=pose(P[g['ab']],g['W1'][g['ab']],M);
    def arm(c):
        """0 at the shoulder, 1 at the elbow, -9 off the arm"""
        R=[]
        for s,sg in(('Left',1),('Right',-1)):
            a=cji(s+'Arm');e=cji(s+'ForeArm')-a;L=np.linalg.norm(e);q=c-a;t=q@e/L;far=np.linalg.norm(q-t[:,None]*e/L,axis=1);R.append(np.where((c[:,0]*sg>.12)&((far<.098)|(c[:,0]*sg>.34)),t/L,-9.))
        return np.max(R,0)
    import pickle
    cf=W_+f'mh_{k}_cloth.pkl';knee=cji('LeftLeg')[1];hem=knee+.105;nk=cji('Neck')
    if 'sim' in what or not os.path.exists(cf):
        # ---- shorts
        knee=cji('LeftLeg')[1];hem=knee+.105;A,T=clip([Y,C,W],TT,1.055-C[:,1]);A,T=clip(A,T,A[1][:,1]-hem);y,c,w=A;n=vn(y,T);f=sm(1.00,hem,c[:,1]);sg=np.where(c[:,0]>0,1,-1);leg=sm(.93,.86,c[:,1])
        lx=ji('LeftUpLeg')[0]+(ji('LeftLeg')[0]-ji('LeftUpLeg')[0])*np.clip((cji('LeftUpLeg')[1]-c[:,1])/(cji('LeftUpLeg')[1]-knee),0,1);ax=np.stack([sg*lx*leg,y[:,1],ji('LeftLeg')[2]*leg*.5+0*lx],1);r=y-ax;r[:,1]=0;y=y+r*(.11+.30*f*leg)[:,None]+n*(.006+.010*f)[:,None]
        # the two legs must not go through one another
        lim=.004+.010*leg;ins=(c[:,1]<.90);y[:,0]=np.where(ins,sg*np.maximum(sg*y[:,0],lim),y[:,0]);q=pose(y,w,M);tg=np.where(bP[bodyT].mean(1)[:,0]>0,1,2);tg[bP[bodyT].mean(1)[:,1]>.90]=-1;grp=np.where(q[:,0]>0,1,2)
        q=even(q,T);pin=(c[:,1]>1.035).astype(float);h=hang(q,T,pin,(bP,bodyT),grp,tg,420,slack=(1.0,1.012),seed=2);h=even(h,T,30);ed=np.min([d for _,d in to_edge(h,T)],0);h=smooth(h,T,.55*sm(.02,.0,ed),8);h=smooth(h,T,np.full(len(h),.5),5);sP,sT,sA=pose(h,w,M,1),T,(c,w)
        # ---- shirt
        nk=cji('Neck');f1=(np.sqrt((C[:,0]/.070)**2+((C[:,2]-.026)/.075)**2+(np.maximum(nk[1]-.010-C[:,1]-.35*(C[:,2]-.026),0)/.045)**2)-1)*.08;f1=np.minimum(f1,nk[1]-.001-.42*np.maximum(C[:,2]-.03,0)-C[:,1]);A,T=clip([Y,C,W],TT,f1);A,T=clip(A,T,.585-arm(A[1]));A,T=clip(A,T,A[1][:,1]-.945);A,T=biggest(A,T);y,c,w=A;n=vn(y,T);a=arm(c);tor=sm(.05,-.15,a)*1.;y=even(y,T,20)
        # down from the chest it falls straight
        cy=cji('Spine2')[1]-.02;th=np.arctan2(y[:,0],y[:,2]-ji('Spine1')[2]-.02);rr=np.hypot(y[:,0],y[:,2]-ji('Spine1')[2]-.02);b=(np.abs(c[:,1]-cy)<.02)&(a<-.1)|((np.abs(c[:,1]-cy)<.02)&(np.abs(c[:,0])<.17));bi=np.linspace(-np.pi,np.pi,49);rc=np.array([np.max(np.r_[rr[b&(np.abs((th-t+np.pi)%(2*np.pi)-np.pi)<.10)],.10]) for t in bi]);R=np.interp(th,bi,rc);dn=sm(cy+.02,cy-.12,c[:,1])*(np.abs(c[:,0])<.26);R=np.minimum(R,.205);want=np.maximum(rr+.010,R*(.895+.05*sm(1.10,.95,c[:,1])));kx=1+(want/np.maximum(rr,1e-3)-1)*dn;y=np.stack([y[:,0]*kx,y[:,1],(y[:,2]-ji('Spine1')[2]-.02)*kx+ji('Spine1')[2]+.02],1)
        y[:,1]-=.062*sm(1.22,.945,c[:,1])*(np.abs(c[:,0])<.26)
        for s,sg_ in(('Left',1),('Right',-1)):
            e=ji(s+'ForeArm')-ji(s+'Arm');L=np.linalg.norm(e);e/=L;q=y-ji(s+'Arm');t=q@e;rad=q-t[:,None]*e;m=(c[:,0]*sg_>.12)*sm(.02,.30,a);y=y+rad*(m*(.13+.11*sm(.3,.66,a)))[:,None]
        y=y+n*(.006+.004*tor)[:,None];q=pose(y,w,M);bb=np.concatenate([bP,h+vn(h,sT)*.001]);bt=np.concatenate([bodyT,sT+len(bP)]);cb=CAN_tri(g,bodyT);ta=arm(cb);tg=np.where(ta>.12,np.where(cb[:,0]>0,2,3),1);tg=np.where((ta>-.25)&(ta<=.25),-1,tg);tg=np.r_[tg,np.full(len(sT),1)];grp=np.where(a>.10,np.where(c[:,0]>0,2,3),1)
        q=even(q,T,24);dn=to_edge(q,T);col=min(dn,key=lambda z:-z[0][1])[1];pin=(col<.010).astype(float)
        # the collar lies against him: a few millimetres from the skin, and from there the cloth goes out to its own width
        from scipy.spatial import cKDTree
        bn=vn(bP,bodyT);dt,jt=cKDTree(bP).query(q,k=4);wt=1/(dt+.002)**2;wt/=wt.sum(1,keepdims=True);nb_=(bn[jt]*wt[...,None]).sum(1);nb_/=np.linalg.norm(nb_,axis=1,keepdims=True);hh=((q-(bP[jt]*wt[...,None]).sum(1))*nb_).sum(1);kk=sm(.045,.004,col);q=q+nb_*((.0042-hh)*kk)[:,None];q=even(q,T,10)
        h=hang(q,T,pin,(bb,bt),grp,tg,520,slack=(1.03,1.055),seed=1);h=even(h,T,30);ed=to_edge(h,T);al=np.min([d for _,d in ed],0);h=smooth(h,T,.55*sm(.022,.0,al)*(pin<.5),8);h=smooth(h,T,np.full(len(h),.5)*(pin<.5),2);tP,tT,tA=pose(h,w,M,1),T,(c,w)
        # ---- socks
        A,T=clip([Y,C,W],TT,(knee-.075)-C[:,1]);A,T=clip(A,T,A[1][:,1]-.078);y,c,w=A;n=vn(y,T);tp=knee-.075-c[:,1];kP=y-n*.0025+n*(.0016*sm(.045,.040,tp))[:,None]*1.;kT,kA=T,(c,w)
        pickle.dump((sP,sT,sA,tP,tT,tA,kP,kT,kA),open(cf,'wb'))
    sP,sT,sA,tP,tT,tA,kP,kT,kA=pickle.load(open(cf,'rb'))
    import kitart
    for nm,(Pq,Tq,(cq,wq)),z in(('shorts',(sP,sT,sA),5),('shirt',(tP,tT,tA),4),('socks',(kP,kT,kA),6)):
        P0_=Pq;Pq,de=settle(Pq,None,Tq,6 if nm=='shirt' else 3)
        if nm=='shorts':Pq=np.where(cq[:,1:2]<.95,Pq,P0_);
        if nm=='shorts':
            E_,_c=edges(Tq);A_=coo_matrix((np.ones(len(E_)*2),(np.r_[E_[:,0],E_[:,1]],np.r_[E_[:,1],E_[:,0]])),(len(Pq),)*2).tocsr();dg=np.asarray(A_.sum(1));lw=sm(.84,.92,cq[:,1])[:,None]
            # the legs of the shorts go with the thighs alone, never with the knees, and evenly all the way round the hem
            for sd_ in('Left','Right'):
                i_,j_=NB.index(f'mixamorig:{sd_}UpLeg'),NB.index(f'mixamorig:{sd_}Leg');wq[:,i_]+=wq[:,j_];wq[:,j_]=0
            for _ in range(60):wq=wq+((A_@wq)/dg-wq)*.6*lw
            low_=sm(.90,.84,cq[:,1])[:,None]
            for _ in range(160):wq=wq+((A_@wq)/dg-wq)*.6*low_
            sh_=(Pq,vn(Pq,Tq),wq)
        if nm=='shirt':
            # and always outside the shorts
            from scipy.spatial import cKDTree
            ts=cKDTree(sh_[0]);lo_=(cq[:,1]<1.12)&(np.abs(cq[:,0])<.26)
            for _ in range(8):
                d_,j_=ts.query(Pq,k=6);w_=1/(d_+.003)**2;w_/=w_.sum(1,keepdims=True);n_=(sh_[1][j_]*w_[...,None]).sum(1);n_/=np.linalg.norm(n_,axis=1,keepdims=True)+1e-9;h_=((Pq-(sh_[0][j_]*w_[...,None]).sum(1))*n_).sum(1);ps=np.maximum(.0100-h_,0)*lo_*(d_[:,0]<.045);Pq=smooth(Pq+n_*ps[:,None],Tq,.30*lo_,2)
            # its lower part goes with the shorts when he moves
            d_,j_=ts.query(Pq,k=12);w_=1/(d_+.01)**2;w_/=w_.sum(1,keepdims=True);k_=(.55*sm(1.07,.99,cq[:,1])*(np.abs(cq[:,0])<.26))[:,None];wq=wq*(1-k_)+(sh_[2][j_]*w_[...,None]).sum(1)*k_
            E_,_c=edges(Tq);A_=coo_matrix((np.ones(len(E_)*2),(np.r_[E_[:,0],E_[:,1]],np.r_[E_[:,1],E_[:,0]])),(len(Pq),)*2).tocsr();dg=np.asarray(A_.sum(1));lw=sm(1.25,1.12,cq[:,1])[:,None]*(np.abs(cq[:,0])<.26)[:,None]
            for _ in range(60):wq=wq+((A_@wq)/dg-wq)*.6*lw
        if nm=='shirt':
            # never into the skin, and a hair's breadth thinner where a band is sewn on
            from scipy.spatial import cKDTree
            Vb=P[g['ab']];Nb=N[g['ab']];hi_=Vb[:,1]>1.;Vb=Vb[hi_];Nb=Nb[hi_];tb=cKDTree(Vb);ng=(cq[:,1]>nk[1]-.16)&(np.abs(cq[:,0])<.16)
            for _ in range(3):
                d_,j_=tb.query(Pq,k=4);w_=1/(d_+.002)**2;w_/=w_.sum(1,keepdims=True);n_=(Nb[j_]*w_[...,None]).sum(1);n_/=np.linalg.norm(n_,axis=1,keepdims=True);h_=((Pq-(Vb[j_]*w_[...,None]).sum(1))*n_).sum(1);Pq=smooth(Pq+n_*(np.maximum(.0050-h_,0)*ng*(d_[:,0]<.03))[:,None],Tq,.35*ng*sm(.03,0,de),2)
            Pq=Pq-vn(Pq,Tq)*(.0016*sm(.014,.004,de)*(cq[:,1]>1.1))[:,None]
        if nm!='socks':
            hf=folds(nm,cq,arm(cq),k,p['seed'])*sm(.0,.05 if nm=='shirt' else .03,np.where(cq[:,1]>1.1,de,9. if nm=='shirt' else np.maximum(de,.012)));hf=smooth(hf[:,None],Tq,np.full(len(hf),.5),4)[:,0];bn_=smooth(vn(Pq,Tq),Tq,np.full(len(Pq),.5),12);Pq=Pq+bn_*hf[:,None]
            if nm=='shorts':sh_=(Pq,vn(Pq,Tq),wq)
        nn=smooth(vn(Pq,Tq),Tq,np.full(len(Pq),.5),3);nn/=np.linalg.norm(nn,axis=1,keepdims=True)+1e-9;ds=to_edge(Pq,Tq);DD=np.stack([x[1] for x in ds],1);DD=np.minimum(DD,.25);aq=arm(cq);zs=kitart.side(nm,cq,cji)
        rP,rN,rT,rA=rim(Pq,nn,Tq,[cq,wq,DD,aq]);full=[rP,rN,rA[0],rA[1],rA[2],rA[3]];pcs=[]
        if nm=='shorts':rT=rT[rA[0][rT][:,:,1].max(1)<1.045]  # under the shirt nothing is needed
        fr=rA[0][:,2]-kitart.side(nm,rA[0],cji)
        if nm=='shirt':
            sl=np.clip(rA[3],-.5,2)-.02;B_,T_=clip(full+[fr],rT,-sl+1e-6);SL,ST=clip(full+[fr],rT,sl);pcs=[(0,clip(B_,T_,B_[6])),(1,clip(B_,T_,-B_[6])),(2,clip(SL,ST,SL[2][:,0])),(3,clip(SL,ST,-SL[2][:,0]))]
        else:pcs=[(0,clip(full+[fr],rT,fr)),(1,clip(full+[fr],rT,-fr))]
        R=[[] for _ in range(7)];tt=[];off=0
        for sd,(A_,t_) in pcs:
            for q,a_ in enumerate(A_[:6]):R[q].append(a_)
            R[6].append(kitart.chart(nm,A_[2],sd,cji));tt.append(t_+off);off+=len(A_[0])
        P_,N_,C_,W__,D_,a_,uv=[np.concatenate(r) for r in R];T_=np.concatenate(tt);N_/=np.linalg.norm(N_,axis=1,keepdims=True)+1e-9
        if 'kit' in what or not os.path.exists(W_+f'mh_{k}_{nm}.webp'):kitart.paint(k,p,nm,uv,T_,C_,D_,[x[0] for x in ds],a_)
        o.add(nm,P_,N_,uv,z,W__,T_)
        if nm=='shirt':
            for j,(V,M_,u_,w_,F_,c0) in enumerate(band(Pq,nn,Tq,wq,cq)):
                if c0[1]>1.2:o.add(f'band{j}',V,M_,u_,10,w_,F_)
    boots(k,X,o,NB,ji)
    # the skin that can be seen: what is well inside the cloth is left out
    cc=CAN_tri(g,bodyT);ta=arm(cc);hide=((cc[:,1]>.0)&(np.abs(cc[:,0])<.10)&(cc[:,1]>.935)&(cc[:,1]<nk[1]-.22))|((ta>-9)&(ta<.48)&(cc[:,1]<nk[1]-.07)&(cc[:,1]>1.1)&(np.abs(cc[:,0])>.225))|(cc[:,1]<knee-.105);hide&=~((np.abs(cc[:,0])>.3)&(cc[:,1]>.7)&(ta>.48))
    hide|=(cc[:,1]<1.15)&(cc[:,1]>.935)&(np.abs(cc[:,0])<.20)
    from build import CM
    cv=CM[g['ab']];av=arm(cv);ud=(cv[:,1]>hem+.03)&(av<.46)&(cv[:,1]<np.where(np.abs(cv[:,0])<.115,nk[1]-.125,nk[1]+.02));ud&=~((cv[:,1]<1.2)&(np.abs(cv[:,0])>.27))
    ud|=cv[:,1]<knee-.077  # and under the socks
    Pu=P[g['ab']]-N[g['ab']]*(np.where(ud&(cv[:,1]>1.0),.015,0))[:,None]  # he is a little slimmer where the shirt hides him: a shoulder never comes through it
    o.add('body',Pu,N[g['ab']],g['bu'],np.where(ud,11,2),g['W1'][g['ab']],bodyT[~hide])
def CAN_tri(g,T):
    from build import CM
    return CM[g['ab']][T].mean(1)
def boots(k,X,o,NB,ji):
    b=open('/home/claude/tekkersclub/public/models/men/body.bin','rb').read() if not os.path.exists('../../public/models/men/body.bin') else open('../../public/models/men/body.bin','rb').read();n=struct.unpack('<I',b[:4])[0];h=json.loads(b[4:4+n]);v=np.frombuffer(b,'u1',h['n']*28,4+n).reshape(-1,28);I=np.frombuffer(b,'<u2',h['idx'][0],4+n+h['n']*28).reshape(-1,3).astype(int);q=v[:,:8].copy().view('<i2');P=q[:,:3]/32767*2;uv=v[:,12:16].copy().view('<u2')/65535;T=I[(q[I[:,0],3]==5)&(P[I].max(1)[:,1]<.25)];u,T=np.unique(T,return_inverse=True);T=T.reshape(-1,3);P=P[u].astype(float);uv=uv[u]
    X=X[:13380];sgn=P[T].mean(1)[:,0]>0
    for s,sg,m in(('Left',1,sgn),('Right',-1,~sgn)):
        t=T[m];r=P[np.unique(t)];f=X[(X[:,1]<.085)&(X[:,0]*sg>0)]
        ax=lambda a:(lambda he,to:(he,to))(a[a[:,2]<a[:,2].min()+.03].mean(0),a[a[:,2]>a[:,2].max()-.03].mean(0))
        h0,t0=ax(r[r[:,1]<.06]);h1,t1=ax(f);a0=np.arctan2(t0[0]-h0[0],t0[2]-h0[2]);a1=np.arctan2(t1[0]-h1[0],t1[2]-h1[2]);d=a1-a0;L0=np.hypot(*(t0-h0)[[0,2]]);L1=np.hypot(*(t1-h1)[[0,2]]);sc=(L1+.012)/L0;R=np.array([[np.cos(d),0,np.sin(d)],[0,1,0],[-np.sin(d),0,np.cos(d)]]);c0=(h0+t0)/2;c1=(h1+t1)/2;c0[1]=r[:,1].min();c1[1]=-.014;B=(P-c0)*sc@R.T+c1
        an=ji(s+'Foot');toe=ji(s+'ToeBase');W=np.zeros((len(P),len(NB)));z=((B-an)@R@[0,0,1]);tz=(toe-an)@R@[0,0,1];k_=sm(tz-.02,tz+.025,z);W[:,NB.index(f'mixamorig:{s}Foot')]=1-k_;W[:,NB.index(f'mixamorig:{s}ToeBase')]=k_;o.add('boots',B,vn2(B,t),uv,7,W,t)
def vn2(P,T):
    q=np.round(P/2e-5).astype(np.int64);_,i,j=np.unique(q,axis=0,return_index=True,return_inverse=True);j=j.ravel();return vn(P[i],j[T])[j]

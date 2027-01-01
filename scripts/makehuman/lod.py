"""The light men: what the match can afford. One set of triangles for all of them (each has the same points), the fine shapes of the full model kept in a picture of its normals, the hair apart (hairlod.py), so that any cut fits.
Levels: 0 close, 1 a few metres, 2 the match camera, 3 far off. The points are ordered so that a match only needs the first part of the file"""
from common import *
import men,pickle,sys
from PIL import Image
from scipy.ndimage import gaussian_filter as gf,distance_transform_edt as edt
from scipy.spatial import cKDTree
K=['elias','kwame','mateo']
# where every piece of cloth and skin lies on the one picture: x y w h, and what was its own picture
AT=dict(head=(0,0,.375,.6875),body=(0,.6875,.3125,.3125),shirt=(.375,0,.5625,.5625),shorts=(.375,.5625,.28,.28),socks=(.655,.5625,.28,.28),boots=(.375,.8425,.155,.155),eyes=(.9375,0,.0625,.0625),band0=(.945,.08,.03,.03),mouth=(.945,.14,.03,.03))
AT['band1']=AT['band2']=AT['band0'];AT['socket']=AT['mouth']
#            0     1     2    3
IN=os.environ.get('MHIN',W_)
BUD=dict(skin=(17000,3260,800,290),eyes=(420,130,84,16),mouth=(400,40,0,0),socket=(600,110,0,0),shirt=(8500,1650,480,200),shorts=(3200,620,190,86),socks=(1900,430,150,64),boots=(1306,560,210,70))
# the ribbed bands are rings of the same points all round: fewer steps round them and fewer over the edge, never a triangle across
RING=dict(band0=((40,(0,1,3,4,5,6,8,9)),(40,(0,3,6)),(20,(0,3,6)),(14,(1,6))),band1=((20,(0,1,3,4,5,6,8,9)),(16,(0,3,6)),(16,(1,6)),(8,(1,6))))
def ring(I,l,nm):
    st,ro=RING[nm if nm=='band0' else 'band1'][l];u=np.unique(I);n=len(u)//10;g=u.reshape(n,10);c=g[np.linspace(0,n-1,st+1).round().astype(int)][:,list(ro)];q=np.stack([c[:-1,:-1],c[:-1,1:],c[1:,1:],c[1:,:-1]],-1).reshape(-1,4);return np.r_[q[:,[0,1,2]],q[:,[0,2,3]]]
def load(k):
    b=open(IN+f'mh_{k}.bin','rb').read();n=struct.unpack('<I',b[:4])[0];h=json_(b[4:4+n]);o=4+n;V=np.frombuffer(b,'u1',h['n']*56,o).reshape(-1,56);I=np.frombuffer(b,'<u4',h['idx'],o+h['n']*56).reshape(-1,3).astype(int);P=V[:,:6].copy().view('<i2')/32767*1.1+[0,1,0];N=V[:,8:11].copy().view('i1')/127.;U=V[:,12:16].copy().view('<u2')/65535;ao=V[:,24].copy().view('i1')/127*3.6/3.545
    st=[(s[0],np.frombuffer(b,'u1',s[2]*12,o+s[1]).reshape(-1,12),s[3]) for s in h['strands']]
    # where the chart of a sleeve goes round the arm a triangle would reach right across it: its far corners get a copy on the near side
    for nm,of,c in h['parts']:
        if nm!='shirt':continue
        a,e=of//3,(of+c)//3;I=I.copy();t=I[a:e];u=U[t][:,:,0];w=np.ptp(u,axis=1)>.15;q=t[w];lo_=u[w]<u[w].mean(1,keepdims=True);old=np.unique(q[lo_]);new=dict(zip(old,range(len(P),len(P)+len(old))));q=q.copy();q[lo_]=[new[x] for x in q[lo_]];t=t.copy();t[w]=q;I[a:e]=t;V=np.r_[V,V[old]];P=np.r_[P,P[old]];N=np.r_[N,N[old]];ao=np.r_[ao,ao[old]];U=np.r_[U,U[old]+[2*np.pi*.072/1.25,0]]
    return dict(h=h,V=V,I=I,P=P,N=N,U=U,ao=np.clip(ao,0,1),st=st,z=V[:,6])
def json_(b):
    import json;return json.loads(b)
def simplify(Ps,T,w,lev):
    """-> for every level the triangles left"""
    u,T2=np.unique(T,return_inverse=True);T2=T2.reshape(-1,3);X=np.stack([P[u] for P in Ps]);_,pl=np.unique(np.round(X[0]*2e5).astype(np.int64),axis=0,return_inverse=True);pl=pl.ravel()
    f=TMP+'s.bin';open(f,'wb').write(struct.pack('5i',len(u),len(T2),len(Ps),pl.max()+1,len(lev))+X.astype('<f4').tobytes()+pl.astype('<i4').tobytes()+np.broadcast_to(w,(len(P0),))[u].astype('<f4').tobytes()+T2.astype('<i4').tobytes()+np.array(lev,'<i4').tobytes());subprocess.run([W_+'mh_simplify',f,TMP+'s.out'],check=True);b=np.fromfile(TMP+'s.out','<i4');R=[];o=0
    for _ in lev:k=b[o];R.append(u[b[o+1:o+1+k*3].reshape(-1,3)]);o+=1+k*3
    return R
def place(nm,U):x,y,w,h=AT[nm];return np.stack([x+np.clip(U[:,0],0,1)*w,y+np.clip(U[:,1],0,1)*h],1)
def strand_points(D,names=None):
    R=[]
    for nm,a,seg in D['st']:
        if names and nm not in names:continue
        p=a[:-1,:6].copy().view('<i2')/32767*.30+np.array(D['h']['ho']);R.append(p)
    return np.concatenate(R) if R else np.zeros((0,3))
def srgb_(x):return np.where(x<.0031308,x*12.92,1.055*np.maximum(x,1e-9)**(1/2.4)-.055)
def lin_(x):return np.where(x<.04045,x/12.92,((x+.055)/1.055)**2.4)
def eyepatch(D,w):
    im=Image.open(W_+'mh_eye.webp').convert('RGB').resize((w,w),3);b=(np.asarray(im)/255.)**2.2;y,x=np.mgrid[0:w,0:w]/w;r=np.min([np.hypot(x-cx,y-cy)/.285 for cx,cy in((.2905,.7095),(.7055,.2965))],0);ir=np.clip((.34-r)/.05,0,1);c=D['h']['iris'];ic=np.array([int(c[i:i+2],16)/255 for i in(1,3,5)])**2.2;l=np.minimum(b@[.5,.35,.15],.026)[...,None];ib=ic*(.16+l*46*D['h']['ir'])*(1.15-.73*np.clip((r-.17)/.13,0,1))[...,None];pu=np.clip((.135-r)/.02,0,1)[...,None];ib=ib*(1-pu)+.0015*pu;o=b*[1.1,.98,.89]*.43*(1-ir[...,None])+ib*ir[...,None];return np.clip(o,0,1)**(1/2.2)
def colours(D,k,N_):
    """his whole picture, N_ dots wide"""
    A=np.ones((N_,N_,4),'f4');trim=D['h']['trim'];tr=np.array([int(trim[i:i+2],16)/255 for i in(1,3,5)]);px=lambda nm:tuple(int(round(v*N_)) for v in AT[nm])
    def put(nm,a):
        x,y,w,h=px(nm);q=np.asarray(Image.fromarray((np.clip(a,0,1)*255).round().astype('u1')).resize((w,h),Image.LANCZOS))/255.;A[y:y+h,x:x+w,:q.shape[2]]=q
    im=lambda f:np.asarray(Image.open(IN+f).convert('RGB'))/255.
    put('head',paint_face(D,k,im(f'mh_{k}_h.webp')));put('body',im(f'mh_{k}_b.webp'))
    for c in('shirt','shorts','socks'):put(c,im(f'mh_{k}_{c}.webp'))
    bt=Image.open(W_+'mh_boot.webp').convert('RGB');put('boots',np.asarray(bt)/255.*np.array(D['h']['boot']));put('eyes',eyepatch(D,512));put('band0',np.ones((8,8,3))*tr);put('mouth',np.ones((8,8,3))*[.30,.13,.12]);return A
def paint_face(D,k,img):
    """brows, lashes and short hair, which the light men do not have as hairs, are painted where they lie"""
    h,w=img.shape[:2];s=2;h//=s;w//=s;a=np.asarray(Image.fromarray((img*255).astype('u1')).resize((w,h),Image.LANCZOS))/255.;m=D['parts']['head'];t=D['I'][m[0]:m[1]];U=D['U'];B=bake(U,np.stack([t,t],2),D['P']*100,w,h);on=B[...,3]>0;q=B[...,:3][on];tr=cKDTree(q);ij=np.stack(np.nonzero(on),1);r=np.random.default_rng(1);col=np.array([int(D['h']['hair'][i:i+2],16)/255 for i in(1,3,5)])
    M_=np.zeros((h,w))
    for nm,n,gain in(('brows',260000,1.),('lashes',160000,.9)):
        e=D['parts'][nm];tt=D['I'][e[0]:e[1]];P=D['P']*100;ar=np.linalg.norm(np.cross(P[tt[:,1]]-P[tt[:,0]],P[tt[:,2]]-P[tt[:,0]]),axis=1);f=r.choice(len(tt),n,p=ar/ar.sum());b=r.dirichlet([1,1,1],n);p=(P[tt[f]]*b[...,None]).sum(1);u=(U[tt[f]]*b[...,None]).sum(1);im=np.asarray(Image.open(IN+f'mh_{k}_{nm}.webp').convert('RGBA'))/255.;al=im[np.clip((u[:,1]*im.shape[0]).astype(int),0,im.shape[0]-1),np.clip((u[:,0]*im.shape[1]).astype(int),0,im.shape[1]-1),3];d,j=tr.query(p,workers=-1);ok=d<(.6 if nm=='brows' else .35);S=np.zeros((h,w));C=np.zeros((h,w));x=tuple(ij[j[ok]].T);np.add.at(S,x,al[ok]);np.add.at(C,x,1);m_=gf(S,.7)/(gf(C,.7)+.15);m_=np.clip(m_*gain*1.15,0,1)[...,None];a,M_=(a,np.maximum(M_,m_[...,0])) if nm=='brows' else (a*(1-m_)+col*.55*m_,M_)
    p=strand_points(D,('beard',))*100
    if len(p):
        d,j=tr.query(p,workers=-1);C=np.zeros((h,w));np.add.at(C,tuple(ij[j[d<.7]].T),1);m_=np.clip(1-np.exp(-gf(C,1.6)*.55),0,1)[...,None]*.80;M_=np.maximum(M_,m_[...,0])
    return np.dstack([np.clip(a,0,1),1-.96*M_])
def fill(A,on):
    """nothing but his own colours round the edges of a piece"""
    i=edt(~on,return_distances=False,return_indices=True);return A[i[0],i[1]]
if __name__=='__main__':
    import json,glob
    DS=[]
    for k in K:
        D=load(k);o=0;D['parts']={}
        for nm,of,c in D['h']['parts']:
            a,b=of//3,(of+c)//3
            if nm in D['parts']:D['parts'][nm]=(D['parts'][nm][0],b)
            else:D['parts'][nm]=(a,b)
        D['head']=np.unique(D['I'][slice(*D['parts']['head'])]);DS.append(D)
    # a resting hand is half closed, and its fingers lie together: that is how he is kept, and the match bends them from there
    import anim
    for D,k in zip(DS,K):
        m_=anim.Man(k);G={'LeftHand':np.eye(3),'RightHand':np.eye(3)}
        for q,g in(('Left',1),('Right',-1)):m_.fist(G,q,g,.42)
        nb=[b.split(':')[1] for b in D['h']['bones']];J=np.array(D['h']['at']);R_=np.tile(np.eye(3),(52,1,1));T_=J.copy()
        for i,b in enumerate(nb):
            p=D['h']['par'][i]
            if 'Hand' in b and b in G:R_[i]=G[b];T_[i]=T_[p]+R_[p]@(J[i]-J[p]) if 'Hand' in nb[p] else J[i]
        B_=D['V'][:,16:20].astype(int);W__=D['V'][:,20:24]/255.;X=np.einsum('vk,vkij,vkj->vi',W__,R_[B_],D['P'][:,None]-J[B_])+(T_[B_]*W__[...,None]).sum(1);D['N']=np.einsum('vk,vkij,vj->vi',W__,R_[B_],D['N']);D['N']/=np.linalg.norm(D['N'],axis=1,keepdims=True)+1e-9;h_=np.isin(B_,[i for i,b in enumerate(nb) if 'Hand' in b]).any(1);D['P']=np.where(h_[:,None],X,D['P']);D['h']['at']=T_.round(5).tolist()
    P0=DS[0]['P'];Ps=[D['P'] for D in DS];I=DS[0]['I'];assert all((D['I']==I).all() for D in DS);pt=DS[0]['parts'];tri=lambda nm:I[slice(*pt[nm])]
    # how much is seen of it: the face most, then hands and collar
    C0=DS[0]['P'];ey=np.array(DS[0]['h']['eye']).mean(0);w=np.ones(len(P0));hd=DS[0]['head'];w[hd]=7.;fr=C0[hd];w[hd]*=1+2.5*np.exp(-(((fr-ey-[0,-.03,.01])/[.055,.065,.05])**2).sum(1));sb=np.unique(tri('shirt'));w[sb]=1+5*np.exp(-((C0[sb]-[0,ey[1]-.19,.0])**2).sum(1)/.09**2);bd=np.concatenate([C0[np.unique(tri(b))] for b in('band0','band1','band2')]);w[sb]*=1+7*np.exp(-(cKDTree(bd).query(C0[sb])[0]/.008)**2);bo=np.unique(tri('body'));w[bo]=np.where((np.abs(C0[bo,0])>.44)&(C0[bo,1]>.7),2.6,1.);w[bo]*=np.where(DS[0]['z'][bo]==11,.10,1.)
    R={};R['skin']=simplify(Ps,np.r_[tri('head'),tri('body')],w,BUD['skin'])
    for nm in('eyes','mouth','socket','shirt','shorts','socks','boots'):R[nm]=simplify(Ps,tri(nm),w if nm=='shirt' else np.ones(len(P0)),[max(b,0) for b in BUD[nm]])
    for nm in('band0','band1','band2'):R[nm]=[ring(tri(nm),l,nm) for l in range(4)]
    for nm in R:print(nm,[len(r) for r in R[nm]])
    # the chart of every point
    own=np.full(len(P0),'',object)
    for nm in pt:own[np.unique(tri(nm))]=nm
    UV=np.zeros((len(P0),2))
    for nm in AT:
        m=own==nm
        if m.any():UV[m]=place(nm,np.full((m.sum(),2),.5) if nm.startswith('band') or nm in('mouth','socket') else DS[0]['U'][m])
    for D,k in zip(DS,K):
        # the normals of the full model, and how open it lies, on the one chart
        NS=2048;t=np.concatenate([tri(nm) for nm in('head','body','shirt','shorts','socks','boots','eyes')]);B=bake(UV,np.stack([t,t],2),np.c_[D['N'],D['ao']],NS,NS);on=B[...,4]>0;n=B[...,:3]/(np.linalg.norm(B[...,:3],axis=-1,keepdims=True)+1e-9);A=np.concatenate([n*.5+.5,np.clip(B[...,3:4],.12,1)],-1);A=fill(A,on);b0=AT['band0'];
        C=colours(D,k,NS);keep=np.zeros((NS,NS),bool)
        for nm in('band0','mouth'):x,y,w_,h_=[int(round(v*NS)) for v in AT[nm]];keep[y:y+h_,x:x+w_]=1
        C=fill(C,(B[...,4]>.75)|keep);full=lambda a,z:np.asarray(Image.fromarray((np.clip(a,0,1)*255).round().astype('u1')).resize((z,z),Image.BOX)) if z!=NS else (np.clip(a,0,1)*255).round().astype('u1')
        for z in(2048,1024,512):
            Image.fromarray(full(C,z)).save(W_+f'mhl_{k}_c{z}.webp',quality=88,method=5,exact=True);a=full(A[...,:3],z)/255.*2-1;a/=np.linalg.norm(a,axis=-1,keepdims=True)+1e-9;ao=full(np.repeat(A[...,3:],3,-1),z)[...,:1];Image.fromarray(np.concatenate([(a*127.5+127.5).round().astype('u1'),np.maximum(ao,3)],-1)).save(W_+f'mhl_{k}_n{z}.webp',quality=90,method=5,exact=True)
        # one list of points, the ones the far levels need first
        L=[[*(R[nm][l]+0 for nm in R)] for l in range(4)];nmz=[*R];lev=np.full(len(P0),9)
        for l in range(4):
            for T_ in L[l]:lev[np.unique(T_)]=np.maximum(0,3-l) if 0 else np.minimum(lev[np.unique(T_)],3-l)
        use=np.where(lev<9)[0];use=use[np.argsort(lev[use],kind='stable')];mp=np.full(len(lev),-1);mp[use]=np.arange(len(use));X=D['P'][use];N_=D['N'][use];z=D['z'][use].copy();a_=D['ao'][use];BW=D['V'][use,16:24];u_=UV[use]
        o=np.zeros((len(use),24),'u1');o[:,:6]=np.round((X-[0,1,0])/1.1*32767).astype('<i2').view('u1').reshape(-1,6);o[:,6]=z;o[:,8:11]=np.round(N_*127).astype('i1').view('u1');o[:,11]=np.round(a_*127);o[:,12:16]=np.round(np.clip(u_,0,1)*65535).astype('<u2').view('u1').reshape(-1,4);o[:,16:24]=BW
        ix=[];lod=[];c=0
        for l in range(4):
            e=[];s=c
            for nm,T_ in zip(nmz,L[l]):
                if len(T_):e.append([nm,c,T_.size]);ix.append(mp[T_].ravel());c+=T_.size
            lod.append(dict(o=s,c=c-s,p=e,n=int((lev<=3-l).sum())))
        ix=np.concatenate(ix);assert ix.max()<65536;h=D['h'];hdr=dict(n=len(use),idx=len(ix),lod=lod,bones=h['bones'],par=h['par'],at=h['at'],eye=h['eye'],cm=h['cm'],hair=h['hair'],iris=h['iris'],name=k);j=json.dumps(hdr,separators=(',',':')).encode();j+=b' '*(-(len(j)+4)%4);raw=o.tobytes()+ix.astype('<u2').tobytes();open(W_+f'mhl_{k}.bin','wb').write(struct.pack('<I',len(j))+j+raw);print(k,'points',len(use),[(q['c']//3,q['n']) for q in lod],'kB',len(raw)//1000)

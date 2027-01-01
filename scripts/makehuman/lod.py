"""The light men: what the match can afford. One set of triangles for all of them (each has the same points), the fine shapes of the full model kept in a picture of its normals, the hair as a shell.
Levels: 0 close, 1 a few metres, 2 the match camera, 3 far off. The points are ordered so that a match only needs the first part of the file"""
from common import *
import men,pickle,sys
from PIL import Image
from scipy.ndimage import gaussian_filter as gf,distance_transform_edt as edt
from scipy.spatial import cKDTree
K=list(men.MEN)
# where every piece of cloth and skin lies on the one picture: x y w h, and what was its own picture
AT=dict(head=(0,0,.375,.6875),body=(0,.6875,.3125,.3125),shirt=(.375,0,.5625,.5625),shorts=(.375,.5625,.28,.28),socks=(.655,.5625,.28,.28),boots=(.375,.8425,.155,.155),eyes=(.9375,0,.0625,.0625),band0=(.945,.08,.03,.03),mouth=(.945,.14,.03,.03))
AT['band1']=AT['band2']=AT['band0'];AT['socket']=AT['mouth']
#            0     1     2    3
BUD=dict(skin=(17000,3260,800,290),eyes=(420,130,84,16),mouth=(400,40,0,0),socket=(600,110,0,0),shirt=(8500,1650,480,200),band0=(700,150,84,28),band1=(360,64,30,12),band2=(360,64,30,12),shorts=(3200,620,190,86),socks=(1900,430,150,64),boots=(1306,560,210,70),hair=(3200,900,250,90))
def load(k):
    b=open(W_+f'mh_{k}.bin','rb').read();n=struct.unpack('<I',b[:4])[0];h=json_(b[4:4+n]);o=4+n;V=np.frombuffer(b,'u1',h['n']*56,o).reshape(-1,56);I=np.frombuffer(b,'<u4',h['idx'],o+h['n']*56).reshape(-1,3).astype(int);P=V[:,:6].copy().view('<i2')/32767*1.1+[0,1,0];N=V[:,8:11].copy().view('i1')/127.;U=V[:,12:16].copy().view('<u2')/65535;ao=V[:,24].copy().view('i1')/127*3.6/3.545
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
def shell(D,k):
    """the outline of his hair"""
    from skimage.measure import marching_cubes
    p=strand_points(D,('sides','top','coils','curls'))*100;st=.28;lo=p.min(0)-2;sh=np.ceil((p.max(0)+2-lo)/st).astype(int);G=np.zeros(sh,'f4');np.add.at(G,tuple(((p-lo)/st).astype(int).T),1.);G=gf(G,1.3)
    # the skull itself belongs to it, so that it is one closed shape where the hair is thin
    hd=D['P'][D['head']]*100;nn=D['N'][D['head']];g=np.stack(np.meshgrid(*[np.arange(s) for s in sh],indexing='ij'),-1)*st+lo+st/2;d,j=cKDTree(hd).query(g.reshape(-1,3),workers=-1);ins=(((g.reshape(-1,3)-hd[j])*nn[j]).sum(1)).reshape(sh);lev=np.percentile(G[G>G.max()*.02],{'elias':44,'kwame':30,'mateo':38}[k]);F=np.clip(G/lev,0,3);from scipy.ndimage import grey_closing;F=grey_closing(F,size=(7,7,7));F=np.where(ins<-.05,np.maximum(F,np.clip(1.+(-.25-ins)*1.2,0,3)),F);F=gf(F,.8)
    v,t,_,_=marching_cubes(F,1.);t=t[:,::-1];v=(v*st+lo+st/2)
    # only what stands out from the skin is kept
    d,j=cKDTree(hd).query(v);out=((v-hd[j])*nn[j]).sum(1);keep=(out>-.03)|(d>1.);dd,_=cKDTree(p).query(v);keep&=dd<.55;t=t[keep[t].all(1)];from scipy.sparse import coo_matrix;from scipy.sparse.csgraph import connected_components
    l=connected_components(coo_matrix((np.ones(len(t)*2),(np.r_[t[:,0],t[:,1]],np.r_[t[:,1],t[:,2]])),(len(v),)*2),directed=False)[1];t=t[l[t[:,0]]==np.bincount(l[t[:,0]]).argmax()];u,t=np.unique(t,return_inverse=True);t=t.reshape(-1,3);v=v[u]/100;n=np.zeros_like(v);c=np.cross(v[t[:,1]]-v[t[:,0]],v[t[:,2]]-v[t[:,0]])
    for i in range(3):np.add.at(n,t[:,i],c)
    n/=np.linalg.norm(n,axis=1,keepdims=True)+1e-12
    if (n*(v-v.mean(0))).sum()<0:t=t[:,::-1];n=-n
    # where it begins it lies flat on the skin, and it is never thicker than the hairs themselves
    V=v*100;e=np.sort(np.r_[t[:,[0,1]],t[:,[1,2]],t[:,[2,0]]],1);e,c=np.unique(e,axis=0,return_counts=True);bd=np.unique(e[c==1]);db,_=cKDTree(V[bd]).query(V);d,j=cKDTree(hd).query(V,k=6);w=1/(d+.05)**2;w/=w.sum(1,keepdims=True);q=(hd[j]*w[...,None]).sum(1);m=(nn[j]*w[...,None]).sum(1);m/=np.linalg.norm(m,axis=1,keepdims=True);out=((V-q)*m).sum(1);cap=dict(elias=9,kwame=.42,mateo=9)[k];to=np.minimum(out,cap)*np.clip(db/dict(elias=.9,kwame=.7,mateo=.8)[k],0,1)**.7+.05;V=V+m*(to-out)[:,None]
    A=coo_matrix((np.ones(len(e)*2),(np.r_[e[:,0],e[:,1]],np.r_[e[:,1],e[:,0]])),(len(V),)*2).tocsr();dg=np.asarray(A.sum(1));inn=(db>.3)[:,None]
    for _ in range(6):V=V+((A@V)/dg-V)*.5*inn
    v=V/100;n=np.zeros_like(v);c=np.cross(v[t[:,1]]-v[t[:,0]],v[t[:,2]]-v[t[:,0]])
    for i in range(3):np.add.at(n,t[:,i],c)
    n/=np.linalg.norm(n,axis=1,keepdims=True)+1e-12
    return v,t,n,np.clip(db/.8,0,1)
def srgb_(x):return np.where(x<.0031308,x*12.92,1.055*np.maximum(x,1e-9)**(1/2.4)-.055)
def lin_(x):return np.where(x<.04045,x/12.92,((x+.055)/1.055)**2.4)
def eyepatch(D,w):
    im=Image.open(W_+'mh_eye.webp').convert('RGB').resize((w,w),3);b=(np.asarray(im)/255.)**2.2;y,x=np.mgrid[0:w,0:w]/w;r=np.min([np.hypot(x-cx,y-cy)/.285 for cx,cy in((.2905,.7095),(.7055,.2965))],0);ir=np.clip((.34-r)/.05,0,1);c=D['h']['iris'];ic=np.array([int(c[i:i+2],16)/255 for i in(1,3,5)])**2.2;l=np.minimum(b@[.5,.35,.15],.026)[...,None];ib=ic*(.16+l*46*D['h']['ir'])*(1.15-.73*np.clip((r-.17)/.13,0,1))[...,None];pu=np.clip((.135-r)/.02,0,1)[...,None];ib=ib*(1-pu)+.0015*pu;o=b*[1.1,.98,.89]*.43*(1-ir[...,None])+ib*ir[...,None];return np.clip(o,0,1)**(1/2.2)
def colours(D,k,N_):
    """his whole picture, N_ dots wide"""
    A=np.zeros((N_,N_,3),'f4');trim=D['h']['trim'];tr=np.array([int(trim[i:i+2],16)/255 for i in(1,3,5)]);px=lambda nm:tuple(int(round(v*N_)) for v in AT[nm])
    def put(nm,a):
        x,y,w,h=px(nm);A[y:y+h,x:x+w]=np.asarray(Image.fromarray((np.clip(a,0,1)*255).round().astype('u1')).resize((w,h),Image.LANCZOS))/255.
    im=lambda f:np.asarray(Image.open(W_+f).convert('RGB'))/255.
    put('head',paint_face(D,k,im(f'mh_{k}_h.webp')));put('body',im(f'mh_{k}_b.webp'))
    for c in('shirt','shorts','socks'):put(c,im(f'mh_{k}_{c}.webp'))
    bt=Image.open(W_+'mh_boot.webp').convert('RGB');put('boots',np.asarray(bt)/255.*np.array(D['h']['boot']));put('eyes',eyepatch(D,512));put('band0',np.ones((8,8,3))*tr);put('mouth',np.ones((8,8,3))*[.30,.13,.12]);return A
def paint_face(D,k,img):
    """brows, lashes and short hair, which the light men do not have as hairs, are painted where they lie"""
    h,w=img.shape[:2];s=2;h//=s;w//=s;a=np.asarray(Image.fromarray((img*255).astype('u1')).resize((w,h),Image.LANCZOS))/255.;m=D['parts']['head'];t=D['I'][m[0]:m[1]];U=D['U'];B=bake(U,np.stack([t,t],2),D['P']*100,w,h);on=B[...,3]>0;q=B[...,:3][on];tr=cKDTree(q);ij=np.stack(np.nonzero(on),1);r=np.random.default_rng(1);col=np.array([int(D['h']['hair'][i:i+2],16)/255 for i in(1,3,5)])
    for nm,n,gain in(('brows',260000,1.),('lashes',160000,.9)):
        e=D['parts'][nm];tt=D['I'][e[0]:e[1]];P=D['P']*100;ar=np.linalg.norm(np.cross(P[tt[:,1]]-P[tt[:,0]],P[tt[:,2]]-P[tt[:,0]]),axis=1);f=r.choice(len(tt),n,p=ar/ar.sum());b=r.dirichlet([1,1,1],n);p=(P[tt[f]]*b[...,None]).sum(1);u=(U[tt[f]]*b[...,None]).sum(1);im=np.asarray(Image.open(W_+f'mh_{k}_{nm}.webp').convert('RGBA'))/255.;al=im[np.clip((u[:,1]*im.shape[0]).astype(int),0,im.shape[0]-1),np.clip((u[:,0]*im.shape[1]).astype(int),0,im.shape[1]-1),3];d,j=tr.query(p,workers=-1);ok=d<(.6 if nm=='brows' else .35);S=np.zeros((h,w));C=np.zeros((h,w));x=tuple(ij[j[ok]].T);np.add.at(S,x,al[ok]);np.add.at(C,x,1);m_=gf(S,.7)/(gf(C,.7)+.15);m_=np.clip(m_*gain*1.15,0,1)[...,None];a=a*(1-m_)+col*.55*m_
    p=strand_points(D,('beard',))*100
    if len(p):
        d,j=tr.query(p,workers=-1);C=np.zeros((h,w));np.add.at(C,tuple(ij[j[d<.7]].T),1);m_=np.clip(1-np.exp(-gf(C,1.6)*.55),0,1)[...,None]*.80;gr=1+.35*gf(r.normal(size=(h,w)),.8)[...,None]*2;a=a*(1-m_)+np.clip(col*1.05*gr,0,1)*m_
    # the roots of the hair on his head, so that the line over the forehead is made of hairs and not of the edge of a shell
    q=[]
    for nm,b_,seg in D['st']:
        if nm=='beard':continue
        x=(b_[:-1,:6].copy().view('<i2')/32767*.30+np.array(D['h']['ho']))*100;x=x[:len(x)//seg*seg].reshape(-1,seg,3);q.append(x[:,:max(2,min(seg,3))].reshape(-1,3))
    p=np.concatenate(q);d,j=tr.query(p,workers=-1);C=np.zeros((h,w));np.add.at(C,tuple(ij[j[d<.5]].T),1);m_=np.clip(1-np.exp(-gf(C,2.2)*1.1),0,1)[...,None]*.93;gr=.75+.5*r.random((h,w))[...,None];a=a*(1-m_)+np.clip(col*.80*gr,0,1)*m_
    return np.clip(a,0,1)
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
    C0=DS[0]['P'];ey=np.array(DS[0]['h']['eye']).mean(0);w=np.ones(len(P0));hd=DS[0]['head'];w[hd]=7.;fr=C0[hd];w[hd]*=1+2.5*np.exp(-(((fr-ey-[0,-.03,.01])/[.055,.065,.05])**2).sum(1));sb=np.unique(tri('shirt'));w[sb]=1+5*np.exp(-((C0[sb]-[0,ey[1]-.19,.0])**2).sum(1)/.09**2);bo=np.unique(tri('body'));w[bo]=np.where((np.abs(C0[bo,0])>.44)&(C0[bo,1]>.7),2.6,1.);w[bo]*=np.where(DS[0]['z'][bo]==11,.10,1.)
    R={};R['skin']=simplify(Ps,np.r_[tri('head'),tri('body')],w,BUD['skin'])
    for nm in('eyes','mouth','socket','shirt','band0','band1','band2','shorts','socks','boots'):R[nm]=simplify(Ps,tri(nm),w if nm=='shirt' else np.ones(len(P0)),[max(b,0) for b in BUD[nm]])
    for nm in R:print(nm,[len(r) for r in R[nm]],BUD[nm])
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
            Image.fromarray(full(C,z)).save(W_+f'mhl_{k}_c{z}.webp',quality=88,method=5);a=full(A[...,:3],z)/255.*2-1;a/=np.linalg.norm(a,axis=-1,keepdims=True)+1e-9;ao=full(np.repeat(A[...,3:],3,-1),z)[...,:1];Image.fromarray(np.concatenate([(a*127.5+127.5).round().astype('u1'),np.maximum(ao,3)],-1)).save(W_+f'mhl_{k}_n{z}.webp',quality=90,method=5,exact=True)
        # hair
        v,ht,hn,hc=shell(D,k);from build import ao as AO
        P0_=P0;P0=v;H=simplify([v],ht,np.ones(len(v)),BUD['hair']);P0=P0_;hT=np.r_[D['I'][slice(*pt['head'])],ht+len(D['P'])];oa=np.clip(AO(np.r_[D['P'],v],hT,v+hn*.004,hn,300,.12)[:,1]/3.545,0,1) if False else np.clip(.45+.55*(hn[:,1]*.5+.5),0,1)
        # one list of points, the ones the far levels need first
        L=[[*(R[nm][l]+0 for nm in R),H[l]+len(P0)] for l in range(4)];nmz=[*R,'hair'];lev=np.full(len(P0)+len(v),9)
        for l in range(4):
            for T_ in L[l]:lev[np.unique(T_)]=np.maximum(0,3-l) if 0 else np.minimum(lev[np.unique(T_)],3-l)
        use=np.where(lev<9)[0];use=use[np.argsort(lev[use],kind='stable')];mp=np.full(len(lev),-1);mp[use]=np.arange(len(use));X=np.r_[D['P'],v][use];N_=np.r_[D['N'],hn][use];z=np.r_[D['z'],np.full(len(v),12)][use].copy();a_=np.r_[D['ao'],oa][use];bw=np.zeros((len(v),8),'u1');bw[:,0]=D['h']['bones'].index('mixamorig:Head');bw[:,4]=255;BW=np.r_[D['V'][:,16:24],bw][use];u_=np.r_[UV,np.stack([hc,hc*0],1)][use]
        o=np.zeros((len(use),24),'u1');o[:,:6]=np.round((X-[0,1,0])/1.1*32767).astype('<i2').view('u1').reshape(-1,6);o[:,6]=z;o[:,8:11]=np.round(N_*127).astype('i1').view('u1');o[:,11]=np.round(a_*127);o[:,12:16]=np.round(np.clip(u_,0,1)*65535).astype('<u2').view('u1').reshape(-1,4);o[:,16:24]=BW
        ix=[];lod=[];c=0
        for l in range(4):
            e=[];s=c
            for nm,T_ in zip(nmz,L[l]):
                if len(T_):e.append([nm,c,T_.size]);ix.append(mp[T_].ravel());c+=T_.size
            lod.append(dict(o=s,c=c-s,p=e,n=int((lev<=3-l).sum())))
        ix=np.concatenate(ix);assert ix.max()<65536;h=D['h'];hdr=dict(n=len(use),idx=len(ix),lod=lod,bones=h['bones'],par=h['par'],at=h['at'],eye=h['eye'],cm=h['cm'],hair=h['hair'],iris=h['iris'],name=k);j=json.dumps(hdr,separators=(',',':')).encode();j+=b' '*(-(len(j)+4)%4);raw=o.tobytes()+ix.astype('<u2').tobytes();open(W_+f'mhl_{k}.bin','wb').write(struct.pack('<I',len(j))+j+raw);print(k,'points',len(use),[(q['c']//3,q['n']) for q in lod],'kB',len(raw)//1000,'hair',[len(x) for x in H])

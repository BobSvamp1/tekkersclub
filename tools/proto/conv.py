import sys,json;sys.path.insert(0,'/home/claude/moc')
import fbx,numpy as np
R='/home/claude/heads/Microsoft-Rocketbox/Assets/'
def eul(r):# xyz order: R=Rz Ry Rx, column vectors
    a,b,c=np.radians(r).T if r.ndim>1 else np.radians(r);ca,sa,cb,sb,cc,sc=np.cos(a),np.sin(a),np.cos(b),np.sin(b),np.cos(c),np.sin(c)
    M=np.array([[cc*cb,cc*sb*sa-sc*ca,cc*sb*ca+sc*sa],[sc*cb,sc*sb*sa+cc*ca,sc*sb*ca-cc*sa],[-sb,cb*sa,cb*ca]]);return np.moveaxis(M,-1,0) if M.ndim==3 else M
def vec(p,k,d):return np.array([float(x) for x in p[k][-3:]]) if k in p else np.array(d,float)
nm=lambda o:o[1][1].split(b'\0')[0].decode().split(':')[-1]
def mat2q(M):
    M=np.asarray(M);o=np.zeros(M.shape[:-2]+(4,));m=M.reshape(-1,3,3);q=np.zeros((len(m),4))
    for i,a in enumerate(m):
        t=np.trace(a)
        if t>0:s=np.sqrt(t+1)*2;q[i]=[(a[2,1]-a[1,2])/s,(a[0,2]-a[2,0])/s,(a[1,0]-a[0,1])/s,s/4]
        else:
            k=int(np.argmax(np.diag(a)));u,v=(k+1)%3,(k+2)%3;s=np.sqrt(max(1e-12,1+a[k,k]-a[u,u]-a[v,v]))*2;q[i,k]=s/4;q[i,u]=(a[u,k]+a[k,u])/s;q[i,v]=(a[v,k]+a[k,v])/s;q[i,3]=(a[v,u]-a[u,v])/s
    return q.reshape(o.shape)
def model(fn,want):
    ver,T=fbx.load(fn);O=[n for n in T if n[0]=='Objects'][0];C=[n for n in T if n[0]=='Connections'][0];I={o[1][0]:o for o in O[2]};up={};dn={}
    for c in C[2]:up.setdefault(c[1][1],[]).append(c[1][2]);dn.setdefault(c[1][2],[]).append(c[1][1])
    geo=[o for o in O[2] if o[0]=='Geometry' and o[1][2]==b'Mesh'][0];gid=geo[1][0];ga=lambda k:fbx.ch(geo,k)[0]
    V=ga('Vertices')[1][0].reshape(-1,3).astype(float);pvi=ga('PolygonVertexIndex')[1][0];lay=lambda l,k:fbx.ch(ga(l),k)[0][1][0]
    N=lay('LayerElementNormal','Normals').reshape(-1,3);uv=lay('LayerElementUV','UV').reshape(-1,2);ui=lay('LayerElementUV','UVIndex');mt=lay('LayerElementMaterial','Materials')
    end=np.where(pvi<0)[0];assert (np.diff(np.r_[-1,end])==3).all();vi=np.where(pvi<0,~pvi,pvi).reshape(-1,3);mats=[nm(I[i]) for i in dn[up[gid][0]] if i in I and I[i][0]=='Material'];print('mats',mats)
    # mesh node transform
    sk=[I[i] for i in dn[gid] if I[i][0]=='Deformer' and I[i][1][2]==b'Skin'][0];bones=[];W=np.zeros((len(V),0));inv=[]
    cl=[I[i] for i in dn[sk[1][0]] if i in I and I[i][0]=='Deformer'];w=[];TL=None
    for c in cl:
        b=[I[i] for i in dn[c[1][0]] if i in I and I[i][0]=='Model'][0];x=np.zeros(len(V))
        if fbx.ch(c,'Indexes'):x[fbx.ch(c,'Indexes')[0][1][0]]=fbx.ch(c,'Weights')[0][1][0]
        Tl=fbx.ch(c,'TransformLink')[0][1][0].reshape(4,4).T;Tr=fbx.ch(c,'Transform')[0][1][0].reshape(4,4).T
        bones.append(nm(b));w.append(x);inv.append((Tl,Tr))
    w=np.stack(w,1);w/=w.sum(1,keepdims=True)
    # world bind: Transform = inv(TransformLink)*mesh
    mesh=inv[0][0]@inv[0][1];VW=(V@mesh[:3,:3].T+mesh[:3,3])/100;NW=N@np.linalg.inv(mesh[:3,:3]);NW/=np.linalg.norm(NW,axis=1,keepdims=True)+1e-9
    B={b:i[0] for b,i in zip(bones,inv)}
    M={}
    for o in O[2]:
        if o[0]=='Model' and o[1][2] in(b'LimbNode',b'Root',b'Null'):
            pr=[p for p in up.get(o[1][0],[]) if p in I and I[p][0]=='Model'];p=fbx.props(o);M[nm(o)]=dict(par=nm(I[pr[0]]) if pr else None,t=vec(p,'Lcl Translation',[0,0,0])/100,pre=eul(vec(p,'PreRotation',[0,0,0])),r=eul(vec(p,'Lcl Rotation',[0,0,0])))
    sh={}
    for o in O[2]:
        if o[0]=='Geometry' and o[1][2]==b'Shape':
            n=nm(o)
            if n in want:sh[n]=(fbx.ch(o,'Indexes')[0][1][0],fbx.ch(o,'Vertices')[0][1][0].reshape(-1,3)@mesh[:3,:3].T/100)
    return dict(V=VW,vi=vi,N=NW.reshape(-1,3,3),uv=uv[ui].reshape(-1,3,2),mt=mt,mats=mats,bones=bones,w=w,B=B,M=M,sh=sh)
def anim(fn,fps=30):
    ver,M,par,G=fbx.scene(fn);o={};L=max(float(t[0][-1]) for m in M.values() for a in m.get('a',{}).values() for t in a['c'].values());tt=np.arange(0,L,1/fps)
    for i,m in M.items():
        p=m['p'];q=lambda k,ak:np.stack([(np.interp(tt,m['a'][ak]['c']['d|'+x][0],m['a'][ak]['c']['d|'+x][1]) if 'a' in m and ak in m['a'] and 'd|'+x in m['a'][ak]['c'] else np.full(len(tt),vec(p,k,[0,0,0])[j])) for j,x in enumerate('XYZ')],1)
        o[m['name']]=dict(par=M[par[i]]['name'] if i in par else None,t=q('Lcl Translation','Lcl Translation')/100,r=eul(vec(p,'PreRotation',[0,0,0]))@eul(q('Lcl Rotation','Lcl Rotation')))
    return o,len(tt)

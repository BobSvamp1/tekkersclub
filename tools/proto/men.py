"""all the men for the match: one body, many heads. 28 bytes a point, and 24 more for the face's own movements"""
import os,json,glob,ctypes
import pack as PK
from kit import *
OUT='/home/claude/tekkersclub/public/models/men/';os.makedirs(OUT,exist_ok=True)
CL=ctypes.CDLL('/home/claude/body/cl.so');pt=lambda a:a.ctypes.data_as(ctypes.c_void_p);f3=lambda a:np.ascontiguousarray(a,np.float32);i3=lambda a:np.ascontiguousarray(a,np.int32)
def simp(V,N,T,imp,target,lk):
    T=np.array(T).reshape(-1,3);u,t=np.unique(T,return_inverse=True);t=i3(t.reshape(-1,3)).copy();e=np.sort(np.concatenate([t[:,[0,1]],t[:,[1,2]],t[:,[2,0]]]),1);r,c=np.unique(e,axis=0,return_counts=True);lock=np.zeros(len(u),np.int32);lock[np.unique(r[c==1])]=lk
    m=CL.simp(pt(f3(V[u])),len(u),pt(t),len(t),pt(lock),pt(f3(imp[u])),pt(f3(N[u])),int(target));return u[t[:m]].ravel()
MOR=[('blink',.012,['AK_09_EyeBlinkLeft','AK_10_EyeBlinkRight']),('smile',.014,['AU_12_LipCornerPuller']),('grin',.020,['HB_07_MouthSmile']),('jaw',.034,['AK_25_JawOpen']),('squint',.008,['AK_19_EyeSquintLeft','AK_20_EyeSquintRight']),('browDn',.010,['AK_01_BrowDownLeft','AK_02_BrowDownRight']),('browUp',.012,['AK_04_BrowOuterUpLeft','AK_05_BrowOuterUpRight','AK_03_BrowInnerUp']),('frown',.012,['AK_30_MouthFrownLeft','AK_31_MouthFrownRight'])]
WN=sum([m[2] for m in MOR],[]);body=model(A+'Export/Sports_Male_02_facial.fbx',WN);K_=PK.order(body['M'],PK.keepbones(body['M']));HB=[K_.index(b) for b in K_ if 'Hand' in b or 'Finger' in b];EB=[K_.index('Bip01 LEye'),K_.index('Bip01 REye')]
def world(M,b):
    c=[]
    while b:c.append(b);b=M[b]['par']
    R0=np.eye(3);t=np.zeros(3)
    for q in c[::-1]:x=M[q];t=t+R0@x['t'];R0=R0@x['pre']@x['r']
    return t
ZI={}
for z_,(k_,L_) in enumerate(idx.items()):
    for i_ in L_:ZI[i_]=z_
def zone_of(uv):
    q=(np.array([uv[:,0].mean(),1-uv[:,1].mean()])*1024).astype(int);return ZI.get(int(l[min(1023,max(0,q[1])),min(1023,max(0,q[0]))]),5)
def kituv(p):
    a=(np.arctan2(-(p[:,2]+.012)/.125,p[:,0]/.19)/(2*np.pi))%1
    if np.ptp(a)>.5:a=np.where(a<.5,a+1,a)
    return np.stack([a,np.interp(-p[:,1],[-1.512,-1.245,-.955],[0,.52,.995])],1)
def weights(m):
    w=np.zeros((len(m['V']),len(K_)))
    for j,b in enumerate(m['bones']):
        q=b
        while q not in K_:q=m['M'][q]['par']
        w[:,K_.index(q)]+=m['w'][:,j]
    return w
def build(faces):
    """faces: (model, face number, group, zone, cap)"""
    keys={};V=[];ib=[[],[]];src=[]
    for m,f,g,z,c in faces:
        vi=m['vi'][f];p=m['V'][vi];ku=kituv(p) if z==1 else np.zeros((3,2))
        for q in range(3):
            v=int(vi[q]);uv=CAPUV if c else m['uv'][f,q];nn=m['N'][f,q];y=(id(m),v,g,z,tuple(uv.round(5)),tuple(nn.round(1)),tuple(ku[q].round(3)))
            if y not in keys:keys[y]=len(V);V.append((p[q]-(nn*.016 if c else 0),z,nn,uv,ku[q],v,m))
            ib[g].append(keys[y])
    W_={id(m):weights(m) for m in {id(f[0]):f[0] for f in faces}.values()};n=len(V);w=np.stack([W_[id(v[6])][v[5]] for v in V]);ix=np.argsort(-w,1)[:,:4];wv=np.take_along_axis(w,ix,1);wv/=wv.sum(1,keepdims=True);wb=np.round(wv*255).astype(int);wb[:,0]+=255-wb.sum(1)
    z=np.array([v[1] for v in V]);hnd=w[:,HB].sum(1)>.5;z=np.where((z==4)&hnd,8,z);P_=np.stack([v[0] for v in V]);z=np.where((z==4)&(P_[:,1]<.8),9,z);z=np.where(((z==7)|(z==11)|(z==12))&(w[:,EB].sum(1)>.5),10,z)
    a=np.zeros(n,dtype=[('p','<i2',3),('z','<i2'),('n','i1',4),('u','<u2',2),('k','<u2',2),('b','u1',4),('w','u1',4)]);N_=np.stack([v[2] for v in V]);a['p']=np.round(P_/2*32767);a['z']=z;a['n'][:,:3]=np.round(N_*127);u=np.stack([v[3] for v in V]);a['u']=np.round(np.stack([u[:,0]%1.00001,(1-u[:,1])%1.00001],1)*65535);a['k']=np.round(np.stack([v[4] for v in V])/2*65535);a['b']=ix;a['w']=wb
    return V,P_,N_,z,a,ib
def write(fn,hd,*bl):
    h=json.dumps(hd,separators=(',',':')).encode();h+=b' '*(-(len(h)+4)%4);open(fn,'wb').write(np.uint32(len(h)).tobytes()+h+b''.join(b+b'\0'*(-len(b)%4) for b in bl));return os.path.getsize(fn)//1024
def mkbody():
    m=body;F=[]
    for f in range(len(m['vi'])):
        if 'head' in m['mats'][m['mt'][f]]:continue
        F.append((m,f,0,zone_of(m['uv'][f]),0))
    V,P_,N_,z,a,ib=build(F);imp=np.where(z==8,.5,1.);L=[np.array(ib[0]),simp(P_,N_,ib[0],imp,2300,1),simp(P_,N_,ib[0],imp,950,2)];print('body',len(V),[len(x)//3 for x in L],write(OUT+'body.bin',dict(n=len(V),idx=[len(x) for x in L],bones=[b[6:] for b in K_],par=[K_.index(m['M'][b]['par']) if m['M'][b]['par'] else -1 for b in K_],at=[world(m['M'],b).round(5).tolist() for b in K_]),a.tobytes(),np.concatenate(L).astype('<u2').tobytes()),'KB')
LM=dict(nose='MNose',lip='MUpperLip',low='MBottomLip',cL='LMouthCorner',cR='RMouthCorner',kL='LCheek',kR='RCheek',jL='LMasseter',jR='RMasseter',eL='LEye',eR='REye',bL='LOuterEyebrow',bR='ROuterEyebrow',bM='MMiddleEyebrow')
def uvpos(m,mat,Z=256):
    Pm=np.zeros((Z,Z,3),np.float32);Km=np.zeros((Z,Z),np.uint8)
    for f in range(len(m['vi'])):
        if mat not in m['mats'][m['mt'][f] if len(m['mt'])>1 else 0]:continue
        u=m['uv'][f].copy();u[:,1]=1-u[:,1];q=u*Z-.5;p=m['V'][m['vi'][f]];x0,y0=np.maximum(np.floor(q.min(0)).astype(int),0);x1,y1=np.minimum(np.ceil(q.max(0)).astype(int),Z-1)
        if x1<x0 or y1<y0:continue
        X_,Y_=np.meshgrid(np.arange(x0,x1+1),np.arange(y0,y1+1));(ax,ay),(bx,by),(cx,cy)=q;D=(by-cy)*(ax-cx)+(cx-bx)*(ay-cy)
        if abs(D)<1e-9:continue
        l0=((by-cy)*(X_-cx)+(cx-bx)*(Y_-cy))/D;l1=((cy-ay)*(X_-cx)+(ax-cx)*(Y_-cy))/D;l2=1-l0-l1;k=(l0>-.05)&(l1>-.05)&(l2>-.05);Pm[Y_[k],X_[k]]=l0[k][:,None]*p[0]+l1[k][:,None]*p[1]+l2[k][:,None]*p[2];Km[Y_[k],X_[k]]=1
    from scipy.ndimage import distance_transform_edt as edt
    return Pm[tuple(edt(Km==0,return_distances=False,return_indices=True))]
def rayR(p0,p1,p2,a,y):
    # how far out the reference neck is, straight out from the middle at this angle and height
    d=np.array([np.sin(a),0,np.cos(a)]);o=np.array([0,y,.0]);e1=p1-p0;e2=p2-p0;h=np.cross(d,e2);D=(e1*h).sum(1);D=np.where(abs(D)<1e-12,1e-12,D);s_=o-p0;u=(s_*h).sum(1)/D;q=np.cross(s_,e1);v=(q@d)/D;t=(e2*q).sum(1)/D;k=(u>-1e-6)&(v>-1e-6)&(u+v<1+1e-6)&(t>.02)&(t<.25);return t[k].min() if k.any() else np.nan
BT=None
BV=None
def DB(p):
    global BV
    if BV is None:
        q=[f for f in range(len(body['vi'])) if 'head' in body['mats'][body['mt'][f]]];BV=body['V'][np.unique(body['vi'][q])];t=body['V'][body['vi'][q]].mean(1);BV=np.concatenate([BV,t])
    return np.sqrt(((BV-p)**2).sum(1).min())
def skirt(h,hf,rings=6):
    """the neck goes on down inside the collar from the very edge of this head, in one piece with it"""
    global BT
    if BT is None:
        q=[f for f in range(len(body['vi'])) if 'head' in body['mats'][body['mt'][f]]];BT=body['V'][body['vi'][q]];BT=BT[BT[:,:,1].min(1)<1.60]
    from collections import Counter
    key={};C=Counter();first={};nr={};uvl={}
    for f in hf:
        t=[]
        for q in range(3):
            v=int(h['vi'][f][q]);k=tuple(h['V'][v].round(4));t.append(k);first.setdefault(k,v);nr[k]=nr.get(k,0)+h['N'][f,q];uvl.setdefault(k,h['uv'][f,q])
        for a,b in((0,1),(1,2),(2,0)):C[(t[a],t[b])]+=1
    E={a:b for (a,b),n in C.items() if (b,a) not in C and a[1]<1.6 and b[1]<1.6}
    st=min(E,key=lambda k:abs(k[0])+(k[2]<0));L=[st];x=E[st]
    while x!=st and len(L)<200:L.append(x);x=E[x]
    assert len(L)>=14 and x==st,('loop',len(L),len(E))
    # on some heads the last row of normals points into the neck
    LK=set(L)
    for f in hf:
        for q in range(3):
            k=tuple(h['V'][int(h['vi'][f][q])].round(4))
            if k in LK and nr[k][0]*k[0]+nr[k][2]*k[2]<0:v=np.array([k[0],.018,k[2]]);h['N'][f,q]=v/np.linalg.norm(v)
    for k in L:
        if nr[k][0]*k[0]+nr[k][2]*k[2]<0:nr[k]=np.array([k[0],.018,k[2]])
    P=np.array(L);A=np.arctan2(P[:,0],P[:,2]);n=len(L);nl=np.stack([nr[k]/np.linalg.norm(nr[k]) for k in L]);back=(1-np.cos(A))/2
    G=np.zeros((rings+1,n,3));G[0]=P
    # the collar of the shirt: how high it stands all the way round, and how wide it is
    yc=np.interp(np.degrees(np.abs(A)),[0,30,60,90,118,143,157,180],[1.489,1.492,1.503,1.520,1.537,1.542,1.544,1.545])
    for i in range(n):
        r0=np.hypot(P[i,0],P[i,2]);Y0=P[i,1];c=min(yc[i],Y0-.004);H=[Y0+(c-Y0)*.5,c,c-.010,c-.024,c-.040,c-.060];R1=.0738 if c==yc[i] else max(.0738-.0,min(r0,.0738));RR=[r0+(R1-r0)*.55,R1,R1-.0005,R1-.003,R1-.008,R1-.016]
        for j in range(1,rings+1):G[j,i]=[np.sin(A[i])*RR[j-1],H[j-1],np.cos(A[i])*RR[j-1]]
    G[1:]=(np.roll(G[1:],1,1)*.5+3*G[1:]+np.roll(G[1:],-1,1)*.5)/4
    Nn=np.zeros_like(G);dv=np.gradient(G,axis=0);du=np.roll(G,-1,1)-np.roll(G,1,1);Nn=np.cross(du,dv);Nn/=np.linalg.norm(Nn,axis=2,keepdims=True)+1e-9;rad=G*[1,0,1];Nn*=np.where((Nn*rad).sum(2,keepdims=True)<0,-1,1)
    for j,e in((0,1.),(1,.55),(2,.2)):Nn[j]=Nn[j]*(1-e)+nl*e;Nn[j]/=np.linalg.norm(Nn[j],axis=1,keepdims=True)
    V=G.reshape(-1,3);vv=[];
    for j in range(rings):
        for i in range(n):
            a,b=j*n+i,j*n+(i+1)%n;c,d=a+n,b+n;vv+=[(b,a,c),(b,c,d)]
    vi=np.array(vv);u0=np.stack([uvl[k] for k in L]);uvv=np.tile(np.array([[.5,1-.72]]),(len(V),1))
    w0=h['w'][[first[k] for k in L]];w=np.zeros((len(V),len(h['bones'])));nb,sn=h['bones'].index('Bip01 Neck'),[h['bones'].index(b) for b in('Bip01 Spine2','Bip01 Spine1') if b in h['bones']][0]
    for j in range(rings+1):
        t=(j/rings)**.55;w[j*n:j*n+n]=w0*(1-t);w[j*n:j*n+n,nb]+=t*(1-t*.8);w[j*n:j*n+n,sn]+=t*t*.8
    return dict(V=V,vi=vi,N=Nn.reshape(-1,3)[vi],uv=uvv[vi],mt=[0],mats=['neck'],bones=h['bones'],w=w,M=h['M'],own=[first[k] for k in L]+[-1]*(rings*n),fade=None),P,A
GW=(.29,.71,.10,.59);GN=44
def grid(m):
    """the face as a small map: where each point of the chart lies, and which way it looks. All heads share the chart, so one man's face fits on another man's head"""
    Z=512;P=np.zeros((Z,Z,6),np.float32);Km=np.zeros((Z,Z),np.uint8)
    for f in range(len(m['vi'])):
        if 'head' not in m['mats'][m['mt'][f] if len(m['mt'])>1 else 0]:continue
        u=m['uv'][f].copy();u[:,1]=1-u[:,1]
        if u[:,1].min()>.62 or np.ptp(u[:,0])>.3:continue
        q=u*Z-.5;at=np.concatenate([m['V'][m['vi'][f]],m['N'][f]],1);x0,y0=np.maximum(np.floor(q.min(0)).astype(int),0);x1,y1=np.minimum(np.ceil(q.max(0)).astype(int),Z-1)
        if x1<x0 or y1<y0:continue
        X_,Y_=np.meshgrid(np.arange(x0,x1+1),np.arange(y0,y1+1));(ax,ay),(bx,by),(cx,cy)=q;D=(by-cy)*(ax-cx)+(cx-bx)*(ay-cy)
        if abs(D)<1e-9:continue
        l0=((by-cy)*(X_-cx)+(cx-bx)*(Y_-cy))/D;l1=((cy-ay)*(X_-cx)+(ax-cx)*(Y_-cy))/D;l2=1-l0-l1;k=(l0>-.02)&(l1>-.02)&(l2>-.02);P[Y_[k],X_[k]]=l0[k][:,None]*at[0]+l1[k][:,None]*at[1]+l2[k][:,None]*at[2];Km[Y_[k],X_[k]]=1
    from scipy.ndimage import distance_transform_edt as edt
    P=P[tuple(edt(Km==0,return_distances=False,return_indices=True))];gx=(GW[0]+(GW[1]-GW[0])*np.arange(GN)/(GN-1))*Z-.5;gy=(GW[2]+(GW[3]-GW[2])*np.arange(GN)/(GN-1))*Z-.5;mx,my=np.meshgrid(gx.astype(np.float32),gy.astype(np.float32));B=cv2.GaussianBlur(P,(0,0),2.0);o=np.stack([cv2.remap(B[...,c],mx,my,cv2.INTER_LINEAR) for c in range(6)],-1);o[...,3:]/=np.linalg.norm(o[...,3:],axis=2,keepdims=True)+1e-9
    return np.round(o[...,:3]/2*32767).astype('<i2').tobytes()+np.round(o[...,3:]*127).astype('i1').tobytes()
def TPL():
    # the hairline of a man with an ordinary short cut and dark hair, on the chart that all heads share
    return np.asarray(Image.open(OUT+'an.webp').convert('RGB'))[...,2].astype(float)/255
def beard():
    # drawn on the chart: a full beard, a goatee and a moustache, with the grain of hair in them
    Z=512;Y,X=np.mgrid[0:Z,0:Z]/Z;x=np.abs(X-.5);c=lambda a,b,v:np.clip((v-a)/(b-a),0,1);sm=lambda a,b,v:(lambda t:t*t*(3-2*t))(c(a,b,v));r=np.random.default_rng(5)
    n=r.standard_normal((Z,Z)).astype(np.float32);n=cv2.GaussianBlur(n,(0,0),sigmaX=.65,sigmaY=2.6);n/=n.std();n2=cv2.GaussianBlur(r.standard_normal((Z,Z)).astype(np.float32),(0,0),5);n2/=n2.std()
    top=np.interp(x,[0,.05,.068,.09,.12,.145,.165,.185],[.452,.425,.396,.398,.392,.366,.315,.285]);bot=np.interp(x,[0,.08,.14,.19],[.556,.548,.515,.455])
    full=sm(-.012,.014,Y-top)*sm(-.014,.02,bot-Y)*sm(.196,.180,x);lip=np.hypot(x/.056,(Y-.404)/.0195);mst=sm(.348,.362,Y)*sm(.394,.385,Y)*sm(.074,.058,x)*(1-.35*sm(.010,.0,x));cor=sm(.030,.016,np.hypot((x-.066)/1.,(Y-.405)/1.5));low=sm(.427,.440,Y)*(1-.55*sm(.052,.030,x)*sm(.011,.016,x)*sm(.460,.442,Y))
    f=np.where(x<.066,np.maximum(full,sm(.436,.452,Y)*sm(-.014,.02,bot-Y))*low,full);R=np.maximum.reduce([f,mst,cor])*sm(.86,1.10,lip)
    g=sm(.436,.452,Y)*sm(.535,.505,Y)*sm(.075,.052,x)*low;G_=np.maximum.reduce([g,mst*.0])*sm(.9,1.1,lip);B=mst*sm(.86,1.08,lip)
    o=[]
    for m in(R,G_,B):m=cv2.GaussianBlur(m.astype(np.float32),(0,0),2.2);a=np.clip(m*(1.0+.20*n+.10*n2)+.30*n*m*(1-m)*2,0,1);o.append((a*sm(.02,.25,m)*255).astype(np.uint8))
    Image.fromarray(np.stack(o,-1)).save(OUT+'m_c.webp',quality=92,method=6);Image.new('RGB',(256,256),(128,128,0)).save(OUT+'m_n.webp')
def addlm():
    b=open(OUT+'faces.bin','rb').read();n=np.frombuffer(b[:4],'<u4')[0];h=json.loads(b[4:4+n]);h['lm']={}
    for k in h['k']:c=open(OUT+k+'.bin','rb').read();q=np.frombuffer(c[:4],'<u4')[0];h['lm'][k]=json.loads(c[4:4+q])['lm']
    write(OUT+'faces.bin',h,b[4+n:])
def mkhead(k,d,st,bd):
    D=R+'Avatars/'+d+'/';h=model(glob.glob(D+'Export/*facial.fbx')[0],WN);F=[];g_=lambda f:h['mats'][h['mt'][f] if len(h['mt'])>1 else 0];hv=set()
    for f in range(len(h['vi'])):
        g=g_(f)
        if 'head' in g:
            c_=h['V'][h['vi'][f]].mean(0)
            if c_[1]<1.462 or c_[1]<1.50 and abs(c_[0])>.066:continue
            u_=h['uv'][f].mean(0);low=1-u_[1]>.6;zz=7
            if low and u_[0]<.37 and 1-u_[1]>.605+.28*u_[0] and abs(c_[0])<.05 and c_[2]>.045 and 1.558<c_[1]<1.66:zz=11
            elif low and st=='locs' and c_[1]>1.50 and np.linalg.norm(h['V'][h['vi'][f]].std(0))>=0 and not(c_[1]<1.60 and DB(c_)<(.017 if c_[1]<1.565 else .007)):zz=12
            if k=='i' and zz==7 and c_[1]>1.60 and DB(c_)>.011 and(c_[2]<.085 or c_[1]>1.70):zz=12
            F.append((h,f,0,zz,0));hv.update(h['vi'][f])
        elif 'opac' in g and h['V'][h['vi'][f],1].mean()>1.5:F.append((h,f,1,7,0))
    SK,LP,LA=skirt(h,[f[1] for f in F if f[2]==0]);F+=[(SK,f,0,6,0) for f in range(len(SK['vi']))]
    P0=h['V'][list(hv)];low=P0[(np.abs(P0[:,0])<.05)&(P0[:,2]>.0)][:,1].min();cap=True
    if cap:
        m=body;global CAPUV;CAPUV=SK['uv'][0,0]
        for f in range(len(m['vi'])):
            if 'head' in m['mats'][m['mt'][f]] and m['V'][m['vi'][f],1].mean()<1.475:F.append((m,f,0,6,1))
    V,P_,N_,z,a,ib=build(F);inv={}
    for i,v in enumerate(V):
        if v[6] is h:inv.setdefault(v[5],[]).append(i)
        elif v[6] is SK and SK['own'][v[5]]>=0:inv.setdefault(SK['own'][v[5]],[]).append(i)
    mo=np.zeros((len(V),24),np.int8)
    for j,(nme,sc,S_) in enumerate(MOR):
        acc={}
        for s in S_:
            I,E=h['sh'][s]
            for i,e in zip(I,E):acc[int(i)]=acc.get(int(i),0)+e
        for i,e in acc.items():
            for q in inv.get(i,[]):mo[q,j*3:j*3+3]=np.clip(np.round(e/sc*127),-127,127)
    face=(P_[:,2]>.06)&(P_[:,1]>1.56)&(P_[:,1]<1.72);imp=np.where(face,3.,1.);nt=len(ib[0])//3;L=[np.array(ib[0]),simp(P_,N_,ib[0],imp,1250,1),simp(P_,N_,ib[0],np.where(face,1.5,1.),560,2)]+([np.array(ib[1])] if ib[1] else [])
    # colour, folds and what is hair
    hc=glob.glob(D+'Textures/*head_color*.tga')[0];im=Image.open(hc).convert('RGB');UP=uvpos(h,'head');q_=np.asarray(im.resize((256,256),Image.LANCZOS)).astype(np.float32);o_=np.argsort(LA);ang=np.arctan2(UP[...,0],UP[...,2]);yl=np.interp(ang,LA[o_],LP[o_,1],period=2*np.pi);nm_=(UP[...,1]>yl+.014)&(UP[...,1]<yl+.045)&(np.abs(ang)<1.5)&(np.arange(256)[:,None]<200)&(np.hypot(UP[...,0],UP[...,2])<.085);assert nm_.sum()>40,(k,nm_.sum());nk_=np.median(q_[nm_].reshape(-1,3),0);ck_=np.median(q_[69:85,92:110].reshape(-1,3),0);nk_=nk_*.62+ck_*.36;wd=.034-.022*(1-np.cos(ang))/2;ts_=np.clip(1-(UP[...,1]-yl-.005)/wd,0,1).astype(np.float32);Yv_,Xv_=np.mgrid[0:256,0:256]/256.;ts_=cv2.GaussianBlur(ts_*ts_*(3-2*ts_),(0,0),1.);ts_[(Yv_>.60+.28*Xv_+.004)&(Xv_<.37)]=0;t_=cv2.resize(ts_,im.size)[...,None];t_[int(im.size[1]*.60):,:int(im.size[0]*.37)]=0;a_=np.asarray(im).astype(np.float32);im=Image.fromarray(np.clip(a_*(1-t_)+nk_*t_,0,255).astype(np.uint8));im.resize((1024,1024),Image.LANCZOS).save(OUT+k+'h.webp',quality=86,method=6)
    q=np.asarray(im.resize((256,256),Image.LANCZOS)).astype(float)/255;lin_=q**2.2;ck=np.median(q[69:85,92:110].reshape(-1,3),0);nk=np.median(q[108:140,102:154].reshape(-1,3),0);hr=np.median(q[15:36,30:77].reshape(-1,3),0)
    if st=='bald':hr=ck*.55
    lum=q@[.3,.6,.1];ls,lh=min(ck@[.3,.6,.1],nk@[.3,.6,.1]*1.1),hr@[.3,.6,.1];Yv,Xv=np.mgrid[0:256,0:256]/256.
    ax_=np.abs(Xv-.5);fw_=np.interp(Yv,[.0,.13,.20,.26,.34,.43,1.],[.0,.05,.125,.150,.172,.20,.20]);face_=np.clip((fw_-ax_)/.018,0,1)*np.clip((Yv-.12)/.03,0,1)
    ear_=np.clip((1.12-np.hypot((ax_-.252)/.046,(Yv-.345)/.085))/.14,0,1);bk_=UP[...,2]<.03
    q5=np.asarray(im.resize((512,512),Image.LANCZOS)).astype(np.float32)/255;l5=q5@np.array([.3,.6,.1],np.float32);up=lambda a:cv2.resize(a.astype(np.float32),(512,512),interpolation=cv2.INTER_LINEAR);Y5,X5=np.mgrid[0:512,0:512]/512.;U5=np.stack([up(UP[...,c]) for c in range(3)],-1);f5=up(face_)
    ear5=np.clip((1.10-np.hypot((np.abs(X5-.5)-.250)/.040,(Y5-.362)/.066))/.16,0,1);bk5=U5[...,2]<.03
    if st=='bald':h5=np.zeros_like(l5)
    elif lh>.30 or k=='i':h5=up(TPL())*(1-f5)
    else:
        w=.86 if k in 'oqg' else .95;h5=np.clip((w*ls-l5)/(w*ls-lh*1.45+1e-3),0,1)
        # light strands inside the hair belong to it, but nothing is filled in where there was skin
        b5=cv2.morphologyEx((h5>.55).astype(np.uint8),cv2.MORPH_CLOSE,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(11,11)));b5=cv2.erode(b5,np.ones((5,5),np.uint8));h5=np.maximum(h5,cv2.GaussianBlur(b5.astype(np.float32),(0,0),1.5)*(.6 if k in'kl' else 1))
        h5=h5*(1-f5)*(1-ear5);lo_=np.where(bk5,1.552 if k in 'hj' else 1.545 if k=='b' else 1.566,1.592)
        if k=='b':h5=np.maximum(h5,np.clip((.0-U5[...,2])/.02,0,1)*np.clip((U5[...,1]-1.556)/.012,0,1)*(1-ear5));thin_=np.clip((np.hypot(U5[...,0],U5[...,2])-.082)/.012,0,1)
        h5*=np.clip((U5[...,1]-lo_)/.022,0,1)
        if k=='b':h5=np.maximum(h5,np.clip((-.012-U5[...,2])/.012,0,1)*np.clip((np.hypot(U5[...,0],U5[...,2])-.080)/.006,0,1)*np.clip((U5[...,1]-1.535)/.01,0,1));thin_=np.clip((np.hypot(U5[...,0],U5[...,2])-.080)/.006,0,1)
        if k=='b':h5*=np.maximum(thin_,np.clip((U5[...,1]-1.578)/.02,0,1))
        # specks on the neck are not hair
        nb_,lab,stt,_=cv2.connectedComponentsWithStats((h5>.25).astype(np.uint8));keep=np.zeros(nb_,bool);keep[[q_ for q_ in range(1,nb_) if stt[q_,4]>900]]=True;h5*=cv2.GaussianBlur(cv2.dilate(keep[lab].astype(np.uint8),np.ones((5,5),np.uint8)).astype(np.float32),(0,0),1.)
    h5[(Y5>.60)&(X5<.37)&(Y5>.60+.28*X5)]=0;hm=cv2.resize(h5.astype(np.float32),(256,256),interpolation=cv2.INTER_AREA)
    Image.fromarray(np.concatenate([np.round(q5*255),(255-h5*127)[...,None]],-1).clip(0,255).astype(np.uint8),'RGBA').save(OUT+k+'c.webp',quality=85,alpha_quality=92,exact=True,method=6)
    nn=np.asarray(Image.open(hc.replace('_color','_normal')).convert('RGB').resize((256,256),Image.LANCZOS)).copy();nn[...,:2]=np.clip(nn[...,:2]*(1-ts_[...,None])+128*ts_[...,None],0,255).astype(np.uint8);nn[...,2]=(hm*255).astype(np.uint8);Image.fromarray(nn).save(OUT+k+'n.webp',quality=90,method=6)
    op=glob.glob(D+'Textures/*opac*color*.tga')
    if ib[1]:Image.open(op[0]).convert('RGBA').resize((512,512),Image.LANCZOS).save(OUT+k+'o.webp',quality=84,method=6)
    lm={a_:world(h['M'],'Bip01 '+b).round(4).tolist() for a_,b in LM.items()};ch=P0[(np.abs(P0[:,0])<.012)&(P0[:,2]>.10)&(P0[:,1]>1.545)];lm['chin']=ch[ch[:,1].argmin()].round(4).tolist()
    kb=write(OUT+k+'.bin',dict(n=len(V),idx=[len(x) for x in L],lm=lm),a.tobytes(),mo.tobytes(),np.concatenate(L).astype('<u2').tobytes());sk=((ck*2+nk)/3).round(3).tolist()
    print(k,d[-14:],len(V),[len(x)//3 for x in L],'cap' if cap else '',kb,'KB');return dict(sk=sk,hr=hr.round(3).tolist(),st=st,bd=bd,o=1 if ib[1] else 0)
Ad='Adults/Male_Adult_';Pr='Professions/'
HEADS=dict(a=(Pr+'Sports_Male_02','short',0),b=(Pr+'Sports_Male_03','locs',.3),c=(Ad+'16','short',0),d=(Ad+'12','buzz',0),e=(Pr+'Sports_Male_04','short',.2),f=(Ad+'10','mid',0),g=(Ad+'01','mid',0),h=(Ad+'02','mid',0),i=(Ad+'04','curl',1),j=(Ad+'06','long',0),k=(Ad+'07','fade',.2),l=(Ad+'08','fade',0),m=(Ad+'11','buzz',0),n=(Ad+'20','short',.3),o=(Pr+'Medical_Male_01','mid',.4),p=(Pr+'Sports_Male_01','short',.7),q=(Pr+'Business_Male_01','mid',0),r=(Pr+'Business_Male_02','short',0),s=(Pr+'Business_Male_03','short',0),t=(Pr+'Business_Male_04','bald',0),u=(Pr+'Business_Male_05','buzz',.4),v=(Pr+'Business_Male_06','short',.2),x=(Ad+'13','old',0),y=(Ad+'05','old',1),z=(Pr+'Business_Male_07','old',0))
if __name__=='__main__':
    import sys
    if sys.argv[1:] and 'grid' not in sys.argv:[mkhead(k,*HEADS[k]) for k in sys.argv[1:]];sys.exit()
    b=b'';ks='';
    for k,v in HEADS.items():
        d=grid(model(glob.glob(R+'Avatars/'+v[0]+'/Export/*facial.fbx')[0],[]));b+=d;ks+=k
    write(OUT+'faces.bin',dict(k=ks,n=GN,w=GW,s=len(d)),b);print('faces',len(b)//1024)
    if 'grid' in sys.argv:sys.exit()
    mkbody();T={k:mkhead(k,*v) for k,v in HEADS.items()};json.dump(T,open('/tmp/heads.json','w'))
    o=base.copy();kk=MS['skin'];big=cv2.resize(K,(Z,Z),interpolation=cv2.INTER_NEAREST);ref=np.median(o[kk&(Y>1.0)],0);o[kk]=np.clip(o[kk]/ref*.62,0,1);boot=~kk&~(MS['torso']|MS['sleeve']|MS['shorts']|MS['sock'])&(Y<.2);g=o[boot].mean(1,keepdims=True);o[boot]=g;o[~kk&~boot]=.6
    Image.fromarray((o*255+.5).astype(np.uint8)).resize((1024,1024),Image.LANCZOS).save(OUT+'body.webp',quality=84,method=6);Image.open(A+'Textures/m301_body_normal.tga').resize((1024,1024),Image.LANCZOS).save(OUT+'bodyn.webp',quality=88,method=6)
    import shutil;shutil.copy('/home/claude/heads/Microsoft-Rocketbox/LICENSE.md',OUT+'LICENSE.txt')
    addlm();beard()
    print(sum(os.path.getsize(OUT+f) for f in os.listdir(OUT))//1024,'KB')

"""Packs what the game needs into public/models/men: python3 pack.py [body] [faces] [hair] [beards] [strands]
body.bin   the one body: points, movement weights, levels, and how the lids, the mouth and the brows move. Head and body apart
<f>.bin    a face: where the same points are on him, and his normals
<f>c, <f>n his skin, and the fine shapes. <f>h, <f>m the same twice as large, for close to
h_<cut>    the light hair of a cut, its picture and what its roots do to the skin. s_<cut>.bin: hair by hair, for a picture close up
beards     how dense and how light every beard is, over one part of the chart; d_<n>.bin hair by hair"""
import sys,json,struct,os
import lod,men,faces
from common import *
from PIL import Image
from scipy.ndimage import gaussian_filter as gf
from scipy.spatial import cKDTree
OUT=os.path.abspath(os.path.join(os.path.dirname(__file__),'../../public/models/men'))+'/';os.makedirs(OUT,exist_ok=True)
FC=list(faces.ALL);HW,HH=lod.AT['head'][2:];CUTS=['rakat','snagg','kort','crop','sidbena','bakat','mittbena','lang','lockar','knut','mohawk','waves','afro','twists','cornrows'];BN=[1,2,3,4,5,6,7,8,9]
# levels of head and body, triangles
lod.BUD=dict(skin=(17000,3260,800,290),eyes=(420,130,84,16),mouth=(400,60,20,0),socket=(600,110,0,0),shirt=(8500,1650,480,200),shorts=(3200,620,190,86),socks=(1900,430,150,64),boots=(1306,560,210,70))
CAR=(.40,.25,.60,.50)  # the part of the head's chart where beards grow: x y w h
def ready(k):
    D=lod.load(k);D['parts']={}
    for nm,of,c in D['h']['parts']:
        a,b=of//3,(of+c)//3;D['parts'][nm]=(D['parts'][nm][0] if nm in D['parts'] else a,b)
    return D
def fist(D,k):
    import anim;m_=anim.Man(k);G={'LeftHand':np.eye(3),'RightHand':np.eye(3)}
    for q,g in(('Left',1),('Right',-1)):m_.fist(G,q,g,.42)
    nb=[b.split(':')[1] for b in D['h']['bones']];J=np.array(D['h']['at']);R_=np.tile(np.eye(3),(52,1,1));T_=J.copy()
    for i,b in enumerate(nb):
        p=D['h']['par'][i]
        if 'Hand' in b and b in G:R_[i]=G[b];T_[i]=T_[p]+R_[p]@(J[i]-J[p]) if 'Hand' in nb[p] else J[i]
    B_=D['V'][:,16:20].astype(int);W__=D['V'][:,20:24]/255.;X=np.einsum('vk,vkij,vkj->vi',W__,R_[B_],D['P'][:,None]-J[B_])+(T_[B_]*W__[...,None]).sum(1);N=np.einsum('vk,vkij,vj->vi',W__,R_[B_],D['N']);N/=np.linalg.norm(N,axis=1,keepdims=True)+1e-9;h_=np.isin(B_,[i for i,b in enumerate(nb) if 'Hand' in b]).any(1);D['P']=np.where(h_[:,None],X,D['P']);D['N']=np.where(h_[:,None],N,D['N']);D['h']['at']=T_.round(5).tolist()
NM=dict(Hips='Pelvis',Spine='Spine',Spine1='Spine1',Spine2='Spine2',Neck='Neck',Head='Head')
for Q_,l_ in(('Left','L'),('Right','R')):
    for a_,b_ in(('Shoulder',' Clavicle'),('Arm',' UpperArm'),('ForeArm',' Forearm'),('Hand',' Hand'),('UpLeg',' Thigh'),('Leg',' Calf'),('Foot',' Foot'),('ToeBase',' Toe0')):NM[Q_+a_]=l_+b_
    for i_,f_ in enumerate(('Thumb','Index','Middle','Ring','Pinky')):
        for j_ in(1,2,3):NM[f'{Q_}Hand{f_}{j_}']=f'{l_} Finger{i_}'+(str(j_-1) if j_>1 else '')
def rig_(D):
    """the bones by the names the game knows them by, with a root under them and the eyes on top"""
    h=D['h'];hd=1+[b.split(':')[1] for b in h['bones']].index('Head');return dict(bones=['']+[NM[b.split(':')[1]] for b in h['bones']]+['LEye','REye'],par=[-1]+[p+1 for p in h['par']]+[hd,hd],at=[h['at'][0]]+h['at']+h['eye'])
def moves(D):
    """the recorded movements, made on the bones of the men the game had before: turned over to these. Every limb points the way it did"""
    from scipy.spatial.transform import Rotation as Ro
    rd=lambda f:(lambda b:(json.loads(b[4:4+struct.unpack('<I',b[:4])[0]]),b[4+struct.unpack('<I',b[:4])[0]:]))(open(W_+f,'rb').read());H,raw=rd('rb_moves.bin');B,_=rd('rb_body.bin');N=rig_(D);ob=B['bones'];oa=np.array(B['at']);na=np.array(N['at']);nb=N['bones'];oi=ob.index;ni=nb.index
    u=lambda v:v/np.linalg.norm(v)
    def arc(a,b):a,b=u(a),u(b);v=np.cross(a,b);s=np.linalg.norm(v);return Ro.identity() if s<1e-7 else Ro.from_rotvec(v/s*np.arctan2(s,a@b))
    def frame(at,ix,s):w=at[ix(s+' Hand')];f=u(at[ix(s+' Finger2')]-w);a=at[ix(s+' Finger1')]-at[ix(s+' Finger4')];a=u(a-f*(a@f));return np.stack([f,a,np.cross(f,a)],1)
    nx={'Thigh':'Calf','Calf':'Foot','Clavicle':'UpperArm','UpperArm':'Forearm','Forearm':'Hand'};A={}
    for b in nb:
        q=b.split(' ')
        if len(q)<2:A[b]=Ro.identity();continue
        s,n=q
        if n in nx:c=f'{s} {nx[n]}';A[b]=arc(na[ni(c)]-na[ni(b)],oa[oi(c)]-oa[oi(b)])
        elif n=='Hand' or n.startswith('Finger'):
            hnd=Ro.from_matrix(frame(oa,oi,s)@frame(na,ni,s).T)
            if n=='Hand':A[b]=hnd;continue
            base=n[:7];j=int(n[7:] or 0);c=f'{s} {base}{j+1}';b0=b
            if c not in nb:c=b;b0=f'{s} {base}'+(str(j-1) if j>1 else '')
            A[b]=arc(hnd.apply(na[ni(c)]-na[ni(b0)]),oa[oi(c)]-oa[oi(b0)])*hnd
        else:A[b]=Ro.identity()
    w0=H['b']*4+4;d=np.frombuffer(raw,'<i2');w1=len(nb)*4+4;out=[];C={};o=0;ak=lambda a,i:a[i('L Foot')][1];k=(na[ni('L Thigh')][1]-ak(na,ni))/(oa[oi('L Thigh')][1]-ak(oa,oi));print('legs',round(k,3))
    for nm,c in H['c'].items():
        q=d[c['o']:c['o']+c['n']*w0].reshape(c['n'],w0);r=np.zeros((c['n'],w1),'<i2')
        for i,b in enumerate(nb):
            z=(Ro.from_quat(q[:,oi(b)*4:oi(b)*4+4]/32767.)*A[b]).as_quat();r[:,i*4:i*4+4]=np.round(z*32767)
        p=q[:,H['b']*4:H['b']*4+3]/32767.*2;hip=na[ni('Pelvis')][1]-na[ni('L Thigh')][1];h0=oa[oi('Pelvis')][1]-oa[oi('L Thigh')][1];p=np.stack([p[:,0]*k,(p[:,1]-h0-ak(oa,oi))*k+ak(na,ni)+hip,p[:,2]*k],1);r[:,len(nb)*4:len(nb)*4+3]=np.round(p/2*32767);C[nm]={**c,'o':o};o+=r.size;out.append(r.tobytes())
    j=json.dumps(dict(b=len(nb),c=C),separators=(',',':')).encode();j+=b' '*(-(len(j)+4)%4);open(OUT+'moves.bin','wb').write(struct.pack('<I',len(j))+j+b''.join(out))
def q16(P):return np.round((P-[0,1,0])/1.1*32767).astype('<i2')
def save(a,f,q,**k):Image.fromarray((np.clip(a,0,1)*255).round().astype('u1')).save(OUT+f+'.webp',quality=q,method=5,**k)
def small(a,w,h):return np.stack([np.asarray(Image.fromarray(a[...,i].astype('f4')).resize((w,h),Image.BOX if a.shape[1]>=w else Image.BICUBIC)) for i in range(a.shape[2])],-1)
def main(what):
    if 'body' in what:what=list(what)+['faces','beards','strands']  # they count its points: never one without the others
    D=ready('base');fist(D,'base');pt=D['parts'];I=D['I'];tri=lambda nm:I[slice(*pt[nm])];headset=np.unique(np.concatenate([tri(n) for n in('head','mouth','socket','eyes')]))
    # where the head is sewn to the neck it is the same for all: nothing moves there, whoever he is and whatever he does
    hv=np.unique(tri('head'));bv=np.unique(tri('body'));dd,_=cKDTree(D['P'][bv]).query(D['P'][hv]);ring=hv[dd<2e-5];SEW=np.ones(len(D['P']));SEW[hv]=sm(0,.014,cKDTree(D['P'][ring]).query(D['P'][hv])[0]);print('sewn',len(ring))
    FD={}
    def face(k):
        if k not in FD:
            b=ready(k);P=D['P'].copy();N=D['N'].copy();ao=D['ao'].copy()
            for n in('head','mouth','socket','eyes'):
                s=b['I'][slice(*b['parts'][n])];assert len(s)==len(tri(n)),n;P[tri(n)]=b['P'][s];N[tri(n)]=b['N'][s];ao[tri(n)]=np.minimum(b['ao'][s],D['ao'][tri(n)]+.25)
            lo_=D['P'][:,1]<1.4;P[lo_]=D['P'][lo_];N[lo_]=D['N'][lo_]  # a fingertip shares the chart of the mouth: it stays with the hand
            s_=SEW[:,None];P=D['P']+(P-D['P'])*s_;N=D['N']+(N-D['N'])*s_;N/=np.linalg.norm(N,axis=1,keepdims=True)+1e-9;ao=D['ao']+(ao-D['ao'])*SEW
            FD[k]=dict(D=b,P=P,N=N,ao=ao)
        return FD[k]
    c=W_+'mh_pack.npz'
    lod.P0=D['P'];P0=D['P'];own=np.full(len(P0),'',object)
    for nm in pt:
        if nm in lod.AT or nm in('mouth','socket','eyes'):own[np.unique(tri(nm))]=nm
    UV=np.zeros((len(P0),2))
    for nm in lod.AT:
        m=own==nm
        if m.any():UV[m]=lod.place(nm,np.full((m.sum(),2),.5) if nm.startswith('band') or nm in('mouth','socket') else D['U'][m])
    HP=('head','mouth','socket','eyes');order=['head','eyes','mouth','socket'];bo_=['body','shirt','shorts','socks','boots','band0','band1','band2']
    if 'body' in what or not os.path.exists(c):
        Ps=[D['P']]+[face(k)['P'] for k in('b','f','j','n')];ey=np.array(D['h']['eye']).mean(0);w=np.ones(len(P0));hd=np.unique(tri('head'));w[hd]=7.;fr=P0[hd];w[hd]*=1+2.5*np.exp(-(((fr-ey-[0,-.03,.01])/[.055,.065,.05])**2).sum(1));sb=np.unique(tri('shirt'));w[sb]=1+5*np.exp(-((P0[sb]-[0,ey[1]-.19,.0])**2).sum(1)/.09**2);bd=np.concatenate([P0[np.unique(tri(b))] for b in('band0','band1','band2')]);w[sb]*=1+7*np.exp(-(cKDTree(bd).query(P0[sb])[0]/.008)**2);bo=np.unique(tri('body'));w[bo]=np.where((np.abs(P0[bo,0])>.44)&(P0[bo,1]>.7),2.6,1.);w[bo]*=np.where(D['z'][bo]==11,.10,1.)
        R={};sk=lod.simplify(Ps,np.r_[tri('head'),tri('body')],w,lod.BUD['skin']);ish=own=='head';R['head']=[t[ish[t].all(1)] for t in sk];R['body']=[t[~ish[t].all(1)] for t in sk]
        for nm in('eyes','mouth','socket','shirt','shorts','socks','boots'):R[nm]=lod.simplify(Ps,tri(nm),w if nm=='shirt' else np.ones(len(P0)),[max(b,0) for b in lod.BUD[nm]])
        for nm in('band0','band1','band2'):R[nm]=[lod.ring(tri(nm),l,nm) for l in range(4)]
        for nm in R:print(nm,[len(r) for r in R[nm]])
        hdr=rig_(D);raw=b'';mo=morphs(D)
        for key,parts in(('H',order),('B',bo_)):
            lev=np.full(len(P0),9)
            for l in range(4):
                for nm in parts:
                    if len(R[nm][l]):u=np.unique(R[nm][l]);lev[u]=np.minimum(lev[u],3-l)
            use=np.where(lev<9)[0];use=use[np.argsort(lev[use],kind='stable')];mp=np.full(len(lev),-1);mp[use]=np.arange(len(use));o=np.zeros((len(use),24),'u1');o[:,:6]=q16(P0[use]).view('u1').reshape(-1,6);o[:,6]=D['z'][use];o[:,7]=np.round(SEW[use]*127) if key=='H' else 0;o[:,8:11]=np.round(D['N'][use]*127).astype('i1').view('u1');o[:,11]=np.round(D['ao'][use]*127);o[:,12:16]=np.round(np.clip(UV[use],0,1)*65535).astype('<u2').view('u1').reshape(-1,4);o[:,16:24]=D['V'][use,16:24];o[:,16:20]+=1;ey_=D['z'][use]==1;o[ey_,16]=np.where(P0[use][ey_,0]>0,len(hdr['bones'])-2,len(hdr['bones'])-1)
            ix=[];L=[];n=0
            for l in range(4):
                s=n
                for nm in parts:
                    if len(R[nm][l]):ix.append(mp[R[nm][l]].ravel());n+=R[nm][l].size
                L.append([s*2,n-s,int((lev<=3-l).sum())])
            ix=np.concatenate(ix);assert ix.max()<65536;hdr[key]=dict(n=len(use),idx=len(ix),lod=L);raw+=o.tobytes()
            if key=='H':H_=use;raw+=np.round(np.clip(mo[use]*SEW[use][:,None,None]/.02,-1,1)*127).astype('i1').tobytes();raw+=b'\0'*(-len(raw)%4)
            raw+=ix.astype('<u2').tobytes();raw+=b'\0'*(-len(raw)%4)
            print(key,'points',len(use),L)
        hdr['box']=CAR;j=json.dumps(hdr,separators=(',',':')).encode();j+=b' '*(-(len(j)+4)%4);open(OUT+'body.bin','wb').write(struct.pack('<I',len(j))+j+raw);np.savez(c,use=H_)
        # the fine shapes of the clothes, and skin for arms and legs
        cl=np.concatenate([tri(n) for n in('body','shirt','shorts','socks','boots')]);NS=2048;B=bake(UV,np.stack([cl,cl],2),np.c_[D['N'],D['ao']],NS,NS);on=B[...,4]>0;n=B[...,:3]/(np.linalg.norm(B[...,:3],axis=-1,keepdims=True)+1e-9);A=lod.fill(np.concatenate([n*.5+.5,np.clip(B[...,3:4],.12,1)],-1),on);a=small(A,1024,1024);a[...,:3]=a[...,:3]*2-1;a[...,:3]=a[...,:3]/(np.linalg.norm(a[...,:3],axis=-1,keepdims=True)+1e-9)*.5+.5;save(a,'bodyn',90,exact=True)
        C=np.ones((1024,1024,3))*.5;x,y,w_,h_=[int(round(v*1024)) for v in lod.AT['body']];C[y:y+h_,x:x+w_]=np.asarray(Image.open(W_+'mh_base_b.webp').convert('RGB').resize((w_,h_),Image.LANCZOS))/255.;x,y,w_,h_=[int(round(v*1024)) for v in lod.AT['boots']];C[y:y+h_,x:x+w_]=np.asarray(Image.open(W_+'mh_boot.webp').convert('RGB').resize((w_,h_),Image.LANCZOS))/255.;C=small(lod.fill(np.repeat(np.repeat(C,2,0),2,1),on),1024,1024);save(C,'body',88)
        eye();Image.open(W_+'mh_boot.webp').convert('RGB').resize((512,512),Image.LANCZOS).save(OUT+'boots.webp',quality=88,method=5)
    H_=np.load(c)['use'];hb=face
    if 'faces' in what:
        info={}
        for k in FC:
            f=face(k);r=np.zeros((len(H_),12),'u1');r[:,:6]=q16(f['P'][H_]).view('u1').reshape(-1,6);r[:,8:11]=np.round(f['N'][H_]*127).astype('i1').view('u1');r[:,11]=np.round(f['ao'][H_]*127);open(OUT+k+'.bin','wb').write(r.tobytes())
            t=tri('head');NS=2048;w_,h_=int(HW*NS),int(HH*NS);B=bake(D['U'],np.stack([t,t],2),np.c_[f['N'],f['ao']],w_,h_);on=B[...,4]>0;n=B[...,:3]/(np.linalg.norm(B[...,:3],axis=-1,keepdims=True)+1e-9);A=lod.fill(np.concatenate([n*.5+.5,np.clip(B[...,3:4],.12,1)],-1),on);b=f['D'];b['parts']['head']=pt['head']
            fc=dict(h=b['h'],I=I,U=D['U'].copy(),P=f['P'],parts=dict(head=pt['head']),st=[])
            for nm in('brows','lashes'):
                s=b['parts'][nm];n0=len(fc['P']);t2=b['I'][s[0]:s[1]];u=np.unique(t2);m=np.full(len(b['P']),-1);m[u]=np.arange(len(u))+n0;fc['P']=np.r_[fc['P'],b['P'][u]];fc['U']=np.r_[fc['U'],b['U'][u]];fc['parts'][nm]=(len(fc['I']),len(fc['I'])+len(t2));fc['I']=np.r_[fc['I'],m[t2]]
            C=lod.paint_face(fc,k,np.asarray(Image.open(W_+f'mh_{k}_h.webp').convert('RGB'))/255.);C=small(C,w_,h_);C=lod.fill(C,B[...,4]>.75)
            # the pores and creases of the skin on top of the big shapes, close to
            Q=bake(D['U'],np.stack([t,t],2),f['P']*100,w_,h_);tx=lod.fill(Q[...,:3],Q[...,3]>0);dx=np.gradient(gf(tx,(1,1,0)),axis=1);dy=np.gradient(gf(tx,(1,1,0)),axis=0);dx/=np.linalg.norm(dx,axis=-1,keepdims=True)+1e-9;dy/=np.linalg.norm(dy,axis=-1,keepdims=True)+1e-9;g=small(np.asarray(Image.open(W_+f'mh_{k}_hn.webp').convert('RGB'))/255.*2-1,w_,h_);g=np.where(np.abs(g)<.02,0,g);n=A[...,:3]*2-1-(dx*g[...,:1]+dy*g[...,1:2])*1.5;Af=A.copy();Af[...,:3]=n/(np.linalg.norm(n,axis=-1,keepdims=True)+1e-9)*.5+.5
            for z,(a,b_) in((1,('h','m')),(2,('c','n'))):
                save(small(C,w_//z,h_//z),k+a,88 if z==1 else 89,exact=True);a=small(Af if z==1 else A,w_//z//(1 if z==1 else 2),h_//z//(1 if z==1 else 2));save(a,k+b_,86,exact=True)
            sk=np.array([int(faces.ALL[k]['skin'][i:i+2],16) for i in(1,3,5)])/255;info[k]=dict(sk=sk.round(3).tolist(),hr=(np.array([int(faces.ALL[k]['hair'][i:i+2],16) for i in(1,3,5)])/255).round(3).tolist(),ey=faces.ALL[k]['eye'],lm=marks(k,f));print(k,end=' ',flush=True)
        json.dump(info,open(W_+'faces.json','w'),separators=(',',':'));print()
    if 'hair' in what:
        for q in CUTS:
            b=bytearray(open(W_+f'mhh_base_{q}.bin','rb').read());m=4+struct.unpack('<I',b[:4])[0];n_=json.loads(b[4:m])['n'];v=np.frombuffer(b,'u1',n_*24,m).reshape(-1,24).copy();v[:,16]+=1;b[m:m+n_*24]=v.tobytes();open(OUT+f'h_{q}.bin','wb').write(b)
            Image.open(W_+f'mhh_base_{q}.webp').save(OUT+f'h_{q}.webp',quality=86,method=5);Image.open(W_+f'mhh_base_{q}_r.webp').save(OUT+f'h_{q}r.webp',quality=86,method=5)
    if 'beards' in what:
        Z=np.load(W_+'mh_beards.npz');h,w=Z['d1'].shape;x,y=int(CAR[0]*w),int(CAR[1]*h);a,b=w-x,int(CAR[3]*h)
        for k in BN:
            d=Z[f'd{k}'];out=d.copy();out[y:y+b,x:x+a]=0;assert out.max()<12,(k,out.max())
        sh=np.concatenate([np.concatenate([np.asarray(Image.fromarray(Z[q+str(k)][y:y+b,x:x+a]).resize((512,512),Image.LANCZOS)) for q in 'dt'],1) for k in BN]);Image.fromarray(sh).save(OUT+'beards.webp',quality=84,method=5)
        U=D['U'][H_];ish=own[H_]=='head';xy=np.stack([np.clip(U[:,1]*h-.5,0,h-1),np.clip(U[:,0]*w-.5,0,w-1)]);from scipy.ndimage import map_coordinates
        th=np.stack([np.where(ish,map_coordinates(Z[f'h{k}'].astype('f4'),xy,order=1)*np.clip((.985-U[:,0])/.07,0,1),0) for k in BN],1);open(OUT+'beards.bin','wb').write(np.round(th).astype('u1').tobytes())
    if 'moves' in what:moves(D)
    if 'strands' in what:strands(D,H_)
def morphs(D):
    from build import S1
    X=size(men.MEN['base']);k=X[:13380,1].max()/1.7;t=lambda *q:sum(target('expression/units/caucasian/'+n)*v for n,v in q)*k;from build import blink
    L=[blink(X),t(('mouth-corner-puller',.9)),t(('mouth-retraction',.35),('mouth-upward-retraction',.55),('mouth-part-later',.5)),t(('mouth-open',.8)),t(('eye-left-slit',.8),('eye-right-slit',.8)),t(('eyebrows-left-down',.8),('eyebrows-right-down',.8)),t(('eyebrows-left-inner-up',.9),('eyebrows-right-inner-up',.9)),t(('mouth-depression',.9))]
    P=S1@X;tr=cKDTree(P);d,j=tr.query(D['P']);M=np.stack([(S1@l)[j] for l in L],1);M[d>.004]=0;z=D['z'];M[z==1]=0;return M
def marks(k,f):
    """where nose, lips, eyes, jaw, cheeks and brows are, for the sliders"""
    from common import CH,EY;X=size(men.MEN[k])[:13380];c=CH[:13380];ne=lambda p:X[np.linalg.norm(c-np.array(p),axis=1).argmin()].round(4).tolist();eL,eR=EY(size(men.MEN[k]));no=c[(np.abs(c[:,0])<.5)&(c[:,1]>-6)&(c[:,1]<-1)];nt=no[no[:,2].argmax()]
    return dict(nose=ne(nt),lip=ne([0,-6.6,nt[2]-1.2]),low=ne([0,-7.9,nt[2]-1.3]),chin=ne([0,-11.2,nt[2]-2.]),eL=eL.round(4).tolist(),eR=eR.round(4).tolist(),jL=ne([6.2,-7.5,-5.5]),jR=ne([-6.2,-7.5,-5.5]),kL=ne([5.2,-2.6,-.6]),kR=ne([-5.2,-2.6,-.6]),bL=ne([3.2,2.1,1.2]),bR=ne([-3.2,2.1,1.2]),bM=ne([0,1.6,2.]),cL=ne([2.5,-7.2,.5]),cR=ne([-2.5,-7.2,.5]))
def eye():
    w=256;im=Image.open(W_+'mh_eye.webp').convert('RGB').resize((w,w),3);b=(np.asarray(im)/255.)**2.2;y,x=np.mgrid[0:w,0:w]/w;r=np.min([np.hypot(x-cx,y-cy)/.285 for cx,cy in((.2905,.7095),(.7055,.2965))],0);ir=np.clip((.34-r)/.04,0,1);l=np.minimum(b@[.5,.35,.15],.026);g=(.16+l*46)*(1.15-.73*np.clip((r-.17)/.13,0,1));pu=np.clip((.135-r)/.02,0,1);g=g*(1-pu)+.0015*pu;o=b*[1.1,.98,.89]*.43*(1-ir[...,None])+np.clip(g*.35,0,1)[...,None]*ir[...,None];save(np.dstack([np.clip(o,0,1)**(1/2.2),1-.9*ir]),'eye',92,exact=True)
def strands(D,H_):
    """thinned out and made wider by as much: what a picture close up can carry"""
    Hp=D['P'][H_];tr=cKDTree(Hp)
    for q,keep in [(c,dict(cornrows=.07,lockar=.16,afro=.13,twists=.13).get(c,.11)) for c in CUTS if c not in('rakat','snagg','waves')]+[(f'b{n}',.34) for n in BN if n not in(1,6)]:
        b=open(W_+f'mhs_base_{q}.bin','rb').read();m=struct.unpack('<I',b[:4])[0];H=json.loads(b[4:4+m]);o=4+m;raw=b'';st=[];rt=b'';O=np.array(H['ho']);r=np.random.default_rng(5)
        for nm,of,pts,seg in H['strands']:
            a=np.frombuffer(b,'u1',pts*12,o+of).reshape(-1,12)[:-1].reshape(-1,seg,12);a=a[r.permutation(len(a))[:max(1,int(len(a)*keep))]];s2=min(seg,dict(lockar=15,afro=11,twists=12).get(q,8))
            if s2<seg:a=a[:,np.round(np.linspace(0,seg-1,s2)).astype(int)]
            P=a[:,0,:6].copy().view('<i2')/32767*H['hs']*32767+O;_,j=tr.query(P);st.append([nm,len(raw),len(a)*s2+1,s2]);raw+=a.tobytes()+bytes(12);rt+=j.astype('<u2').tobytes() if q[0]=='b' and q[1].isdigit() else b''
        raw+=rt;j=json.dumps(dict(strands=st,ho=H['ho'],hs=H['hs'],wd=round(keep**-.62,3)),separators=(',',':')).encode();j+=b' '*(-(len(j)+4)%4);open(OUT+('s_' if q[0]!='b' or not q[1].isdigit() else 'd_')+(q if not(q[0]=='b' and q[1].isdigit()) else q[1:])+'.bin','wb').write(struct.pack('<I',len(j))+j+raw)
if __name__=='__main__':main(sys.argv[1:] or ['body','faces','hair','beards','strands','moves'])

"""The light hair of a cut, made from its strands (groom.py).
hairlod.py <man|all> <cut,cut|all>  ->  mhh_<man>_<cut>.bin (shells in three levels), .webp (what the strands look like from outside), _r.webp (what the roots do to the skin)
Seen from a point inside the head the hair is a landscape. One picture of it, the crown in the middle and no seam, holds for every dot of the outermost strands: how light they are, how open
they lie, how high they reach, which way they run and how closely they stand. The inner shell lies where the eye gets no further, the outer one where the last tips are: there only the strands that
reach that high are drawn. Reads from MHIN when it is set, otherwise from where the others are written"""
import sys,os,glob,json
from common import *
from PIL import Image
from scipy.ndimage import gaussian_filter as gf,distance_transform_edt as edt
import lod
IN=os.environ.get('MHIN',W_);A3=np.array([0,.8,-.6]);A1=np.array([1.,0,0]);A2=np.cross(A3,A1);RM=.927;N=1024
CARDS=230  # tufts that stand out of a straight cut, close up only: two triangles each
LEV=((860,620),(185,110),(88,0))
def hair_uv(d):
    """direction -> place on the picture, 0..1"""
    z=d@A3;r=np.sqrt(np.maximum(0,(1-z)/2))/RM;q=np.stack([d@A1,d@A2],-1);q/=np.linalg.norm(q,axis=-1,keepdims=True)+1e-9;return .5+.49*q*r[...,None]
def uv_dir(u):
    q=(u-.5)/.49;r=np.linalg.norm(q,axis=-1);s=np.clip(r*RM,0,1);z=1-2*s*s;h=np.sqrt(np.maximum(0,1-z*z));q=q/(r[...,None]+1e-9);return A3*z[...,None]+(A1*q[...,:1]+A2*q[...,1:])*h[...,None]
def head(b):
    n=struct.unpack('<I',b[:4])[0];return json.loads(b[4:4+n]),4+n
def turns(P):
    """how much a hair turns, degrees a centimetre"""
    d=np.diff(P,axis=1);L=np.linalg.norm(d,axis=2);t=d/(L[...,None]+1e-9);return float(np.median(np.degrees(np.arccos(np.clip((t[:,1:]*t[:,:-1]).sum(2),-1,1))).sum(1)/(L.sum(1)*100+1e-6))),float(np.median(L.sum(1)))
def along(A,a,n):
    """every channel of A drawn out n dots each way along the direction a"""
    from scipy.ndimage import map_coordinates
    h,w=a.shape;y0,x0=np.mgrid[0:h,0:w].astype('f4');S=A.copy();W=1.;c,s_=np.cos(a),np.sin(a)
    for sg in(1,-1):
        x,y=x0.copy(),y0.copy();dx,dy=c*sg,s_*sg
        for i in range(1,n+1):
            x+=dx;y+=dy;g=(.5+.5*np.cos(np.pi*i/(n+1)));S+=g*np.stack([map_coordinates(A[...,q],[y,x],order=1,mode='nearest') for q in range(A.shape[2])],-1);W+=g
            j=np.clip(y+.5,0,h-1).astype(int),np.clip(x+.5,0,w-1).astype(int);ex,ey=c[j],s_[j];f=np.where(ex*dx+ey*dy<0,-1,1);dx,dy=ex*f,ey*f
    return S/W
def make(k,cut):
    f=IN+f'mhs_{k}_{cut}';b=open(f+'.bin','rb').read();h,o=head(b);m=open(IN+f'mh_{k}.bin','rb').read();H,_=head(m);ho=np.array(h['ho']);c0=ho+[0,.02,-.085]
    Z=np.full(N*N,-1,np.int64);M=128;T_=None;S=[];rs=[];uid=0
    wd=dict(sides=.014,top=.017,fly=.012,line=.007);dat=[];nms=[]
    for nm,of,pts,seg in h['strands']:
        if nm in('beard','fly'):continue  # hairs that fly alone would lift the whole shell
        a=np.frombuffer(b,'u1',pts*12,o+of).reshape(-1,12)[:-1];a=a[:len(a)//seg*seg].reshape(-1,seg,12);P=(a[...,:6].copy().view('<i2')*h.get('hs',.30/32767)+ho-c0).astype('f4');nms.append(nm);dat.append((P,a[...,6:].astype('f4')/255,wd.get(nm,.014)));rs.append(P[:,0])
    q=[(turns(P),len(P)) for (P,_,_),nm in zip(dat,nms) if nm=='top'];(tu_,ln_),_n=max(q,key=lambda a:a[1]);straight=tu_<45 and ln_>.015
    # the skull under it
    R0=np.concatenate(rs);ln=np.linalg.norm(R0,axis=1);ij=np.clip((hair_uv(R0/ln[:,None])*M).astype(int),0,M-1);a=np.zeros((M,M));w=np.zeros((M,M));np.add.at(a,(ij[:,1],ij[:,0]),ln);np.add.at(w,(ij[:,1],ij[:,0]),1);on=w>0;r0=np.where(on,a/np.maximum(w,1),0);i=edt(~on,return_distances=False,return_indices=True);r0=gf(r0[i[0],i[1]],1.2)
    from scipy.ndimage import map_coordinates
    hm=max(.006,float(np.percentile(np.concatenate([np.linalg.norm(P[:,-1]-P[:,0],axis=1) for P,_,_ in dat]),99))*1.02);nb=72;D=np.zeros((M,M,nb));keep=[]
    r=np.random.default_rng(1)
    for P,Q,wi in dat:
        L=np.linalg.norm(np.diff(P,axis=1),axis=2);n=np.clip(np.ceil(L/.0006),1,24).astype(int)
        for s in range(P.shape[1]-1):
            e=np.repeat(np.arange(len(P)),n[:,s]);t=(np.arange(len(e))-np.repeat(np.cumsum(n[:,s])-n[:,s],n[:,s])+r.random(len(e)))/n[e,s];p=P[e,s]*(1-t[:,None])+P[e,s+1]*t[:,None];R=np.linalg.norm(p,axis=1);d=p/R[:,None];u=hair_uv(d);z=map_coordinates(r0,[u[:,1]*M-.5,u[:,0]*M-.5],order=1,mode='nearest');hh=R-z;x=np.clip((u*M).astype(int),0,M-1);np.add.at(D,(x[:,1],x[:,0],np.clip(hh/hm*nb,0,nb-1).astype(int)),L[e,s]/n[e,s]*100*wi)
            tg=(P[:,s+1]-P[:,s])[e];tg/=np.linalg.norm(tg,axis=1,keepdims=True)+1e-9;zz=d@A3;q=np.stack([d@A1,d@A2],1);q/=np.linalg.norm(q,axis=1,keepdims=True)+1e-9;et=(A1*q[:,:1]+A2*q[:,1:])*zz[:,None]-A3*np.sqrt(np.maximum(0,1-zz*zz))[:,None];ep=-A1*q[:,1:]+A2*q[:,:1];a_=(tg*et).sum(1);b_=(tg*ep).sum(1);tu=a_*q[:,0]-b_*q[:,1];tv=a_*q[:,1]+b_*q[:,0];l=np.hypot(tu,tv)+1e-9;tu/=l;tv/=l
            id_=Q[e,s,1];rr=Q[e,s,0]*(1-t)+Q[e,s+1,0]*t;tone=(.55+1.0*id_)*(.70+.60*rr*rr);ao=Q[e,s,5]*(1-t)+Q[e,s+1,5]*t
            y=np.clip((u*N).astype(int),0,N-1);at=y[:,1]*N+y[:,0];key=(np.clip((hh/hm+.2)*40000,0,65535).astype(np.int64)<<32)|(uid+np.arange(len(e)));np.maximum.at(Z,at,key);win=Z[at]==key;keep.append((uid+np.nonzero(win)[0],np.stack([tone,ao,hh/hm,tu*tu-tv*tv,2*tu*tv],1)[win].astype('f4')));uid+=len(e)
    ids=np.concatenate([a for a,_ in keep]);val=np.concatenate([a for _,a in keep]);hit=Z>=0;j=np.searchsorted(ids,Z[hit]&0xffffffff);I=np.zeros((N*N,5),'f4');I[hit]=val[j];I=I.reshape(N,N,5);hit=hit.reshape(N,N).astype('f4')
    # smaller, by what is there; where there is nothing the nearest goes on
    def half(a):return a.reshape(N//2,2,N//2,2,-1).mean((1,3))
    hv=half(hit)[...,0];J=half(I*hit[...,None])/np.maximum(hv,.01)[...,None];i=edt(hv<.2,return_distances=False,return_indices=True);J=J[i[0],i[1]];cov=np.clip(gf(hv,.6)*1.05,0,1);Ht=np.clip(J[...,2],0,1);sm_=gf(Ht,7);sh_=min(1.,hm/.025);rel=.5+np.clip((Ht-sm_)/(sm_*.55+.02)*.5,-.5,.5)*sh_;op=np.clip(J[...,1],0,1)*(.45+.75*rel);J[...,0]=np.clip(J[...,0]*.94+.45*sh_*(J[...,0]-gf(J[...,0],3)),.25,2);op=op*np.clip(((.27 if straight else .28)+.22*(1-sh_))/np.median(op[hv>.5]),.9,2.6);op=np.clip(op+.9*sh_*(op-gf(op,3)),.02,1)  # averaging took the single hairs away: some of their contrast back  # a short cut has no locks that shade each other
    if straight:
        # straight hair: long thin strokes the way it runs, no blobs where tips are seen from the end
        w=hv+.02;a=.5*np.arctan2(gf(J[...,4]*w,5),gf(J[...,3]*w,5)).astype('f4');rn=np.random.default_rng(2);fine=rn.normal(size=(N//2,N//2)).astype('f4');wide=gf(rn.normal(size=(N//2,N//2)),1.3)*4.6
        Q=along(np.stack([J[...,0],op,Ht,cov,fine,wide],-1).astype('f4'),a,20);st=Q[...,4]/Q[...,4].std()*.75+Q[...,5]/Q[...,5].std()*.3
        sl=np.clip(gf(Ht,6)*hm/.010,0,1);J[...,0]=np.clip(Q[...,0]*(1+.17*st),.25,2);om=gf(Q[...,1],9);op=np.clip((om+(Q[...,1]-om)*.85)*(1+(.09+.15*sl)*st),.03,1);Ht=np.clip(Q[...,2]*(1+.16*st),0,1);cov=np.clip(Q[...,3]*1.35,0,1)*(1 if hm<.02 else np.clip((gf(Ht,3)*hm/.010-.10)/.30,0,1));J[...,3]=np.cos(2*a);J[...,4]=np.sin(2*a)
    th=np.clip((gf(D.sum(2)/((2*RM*.5/.49/M)**2*4*(r0*100)**2)[...],.8)-.12)/.75,0,1);th=np.asarray(Image.fromarray((th*th*(3-2*th)).astype('f4')).resize((N//2,N//2),Image.BICUBIC));th=np.maximum(np.clip(th,0,1),np.clip((gf(Ht,2)*hm-.03)/.03,0,1));cov=cov*(.15+.85*th)*(1. if straight else .60+.40*sh_)  # thin hair lets the skin through
    from scipy.ndimage import label as lab_
    lb,n_=lab_(cov>.22);ar=np.bincount(lb.ravel());ar[0]=0;cov=np.where((lb>0)&(ar[lb]<ar.max()*.05),0,cov)  # no loose flakes on the skin
    out=np.zeros((N//2,N,3));out[:,:N//2]=np.stack([J[...,0]/2,op,Ht],-1);out[:,N//2:]=np.stack([J[...,3]*.5+.5,J[...,4]*.5+.5,cov],-1);Image.fromarray((np.clip(out,0,1)*255).round().astype('u1')).save(W_+f'mhh_{k}_{cut}.webp',quality=86,method=5)
    # how far in the eye gets
    px=uv_dir((np.stack(np.meshgrid(np.arange(M),np.arange(M)),-1)+.5)/M);cell=(2*RM*.5/.49/M)**2*4*(r0*100)**2;tau=np.cumsum(D[:,:,::-1],2)/cell[...,None];tot=tau[...,-1]
    def at_(t):
        g=tau>=t;f_=np.where(g.any(2),nb-np.argmax(g,2),0.)/nb;return f_
    h1=at_(1.1);h2=at_(.10);den=gf(tot,1.);sh=gf(np.clip(den/1.2,0,1),1.);h1=gf(h1,1.3)*sh;h1=gf(h1,1.2) if straight else h1;h2=np.maximum(gf(h2,2. if straight else .8)*np.clip(sh*1.3,0,1),h1+.01)
    from scipy.ndimage import median_filter
    h2=np.minimum(h2,np.maximum(median_filter(h2,13 if straight else 9)*(3. if ln_>.12 else 1.18 if straight else 1.3),h1*(.9 if straight else 1.))+.02);h1=np.minimum(h1,h2)  # one tuft is not a roof
    if straight:
        # hair that stands: the shells stay lower and the tufts make the outline
        P=np.concatenate([P[:,[-3,-1]] for (P,_,_),nm in zip(dat,nms) if nm=='top']);e=P[:,1]/np.linalg.norm(P[:,1],axis=1,keepdims=True);t=P[:,1]-P[:,0];t/=np.linalg.norm(t,axis=1,keepdims=True)+1e-9;std=float(np.clip((np.median((t*e).sum(1))-.15)/.5,0,1))*(ln_<.12);tall=std>.8;h1=h1*(1-(.34 if tall else .20*std));h2=h2*(1-(.40 if tall else .16*std));print('stands',round(std,2),end=' ')
    mask=den>.10;from scipy.ndimage import label;lb,_n=label(mask);mask=lb==np.bincount(lb[mask]).argmax()
    if hm<.008:
        from scipy.ndimage import binary_closing,binary_opening,binary_fill_holes
        mask=binary_opening(binary_fill_holes(binary_closing(np.pad(mask,6),iterations=4))[6:-6,6:-6],iterations=2);lb,_n=label(mask);mask=lb==np.bincount(lb[mask]).argmax()  # a shaved head: one whole piece, or the points between the holes cannot be taken away
    long_=ln_>.18
    if long_:mask=mask&~((c0+px*(r0+h1*hm)[...,None])[...,1]<ho[1]-.052)  # what hangs below is a sheet of its own
    gr=np.arange(M*M).reshape(M,M);q=np.stack([gr[:-1,:-1],gr[:-1,1:],gr[1:,1:],gr[1:,:-1]],-1)[mask[:-1,:-1]&mask[:-1,1:]&mask[1:,1:]&mask[1:,:-1]];T=np.r_[q[:,[0,1,2]],q[:,[0,2,3]]]
    V=[];NN=[];hs=[];IX=[[],[],[]];base=0
    nca=CARDS+(130 if straight and tall else 0);cards=straight and tu_>12 and ln_<.18;LV=((500 if straight and tall else 620,1478-(500 if straight and tall else 620)-2*nca),)+LEV[1:] if cards else LEV
    for ly,hh in enumerate((h1,h2)):
        for l,bud in enumerate(LV):
            if not bud[ly]:continue
            y=(hh if not(l==2) else h1*.7+h2*.3);X=(c0+px*(r0+y*hm+.0004)[...,None]).reshape(-1,3);n=np.zeros_like(X);c=np.cross(X[T[:,1]]-X[T[:,0]],X[T[:,2]]-X[T[:,0]])
            for a in range(3):np.add.at(n,T[:,a],c)
            n/=np.linalg.norm(n,axis=1,keepdims=True)+1e-12;tt=T
            if (n*px.reshape(-1,3)).sum()<0:n=-n;tt=T[:,::-1]
            lod.P0=X;t=lod.simplify([X],tt,np.ones(len(X)),[bud[ly]])[0];u,t=np.unique(t,return_inverse=True);V.append(X[u]);NN.append(n[u]);hs.append(np.stack([y.ravel()[u],np.full(len(u),float(ly))],1));IX[l].append(t.ravel()+base);base+=len(u)
    nsh=base;nsheet=0
    if long_:
        Q=[]
        for (P,_,_),nm in zip(dat,nms):
            if nm!='top':continue
            for t in(0,.5):Q.append((P[:,1:]*(1-t)+P[:,:-1]*t).reshape(-1,3))
        Q=np.concatenate(Q)+c0;ax=ho+[0,0,-.08];q=Q-ax;az=np.degrees(np.arctan2(q[:,0],-q[:,2]));rr=np.hypot(q[:,0],q[:,2]);y0=-.004;y1=float(np.percentile(q[:,1],.3));AZ=np.linspace(-110,110,45);YY=np.linspace(y0,y1,9);G=np.full((9,45),np.nan);C=np.zeros((9,45))
        for i,yy in enumerate(YY):
            m_=np.abs(q[:,1]-max(yy,y1+.006))<.008;a_,r_=az[m_],rr[m_]
            for j,z_ in enumerate(AZ):
                s_=np.abs(a_-z_)<4;C[i,j]=s_.sum()
                if s_.sum()>25:G[i,j]=np.percentile(r_[s_],96)+.003
        ok=(C[2:]>C[2:].max()*.02).mean(0)>.45;ja=np.nonzero(ok)[0];lo,hi=ja.min(),ja.max();i=edt(np.isnan(G),return_distances=False,return_indices=True);G=gf(G[i[0],i[1]],(1.,1.2));W_s=(c0+px*(r0+h2*hm*.97)[...,None])[mask]-ax;za=np.degrees(np.arctan2(W_s[:,0],-W_s[:,2]));zr=np.hypot(W_s[:,0],W_s[:,2]);Gs=np.array([[max([0.,*zr[(np.abs(W_s[:,1]-y)<.006)&(np.abs(za-z_)<5)]]) for z_ in AZ] for y in YY]);Gs=gf(np.maximum.accumulate(Gs,0),(0,1.));print('sheet',AZ[lo],AZ[hi],'down to',round(y1*100,1),end=' ')
        for l,(nx,ny) in enumerate(((22,5),(10,3),(5,2))):
            az_=np.linspace(AZ[lo],AZ[hi],nx+1);yy=np.linspace(y0,y1,ny+1);gy,ga=np.meshgrid(yy,np.linspace(-1,1,nx+1),indexing='ij');u_=(gy-y0)/(y1-y0);g0=ga.copy();ga=ga*(82-20*np.sqrt(u_));g_=np.maximum(map_coordinates(G,[u_*8,(ga-AZ[0])/(AZ[1]-AZ[0])],order=1),map_coordinates(Gs,[u_*8,(ga-AZ[0])/(AZ[1]-AZ[0])],order=1))+.002;a=np.radians(ga);dx=np.stack([np.sin(a),0*a,-np.cos(a)],-1);X=ax+dx*g_[...,None]+np.stack([0*a,gy,0*a],-1);V.append(X.reshape(-1,3));NN.append(dx.reshape(-1,3));hs.append(np.stack([g0*.5+.5,u_],-1).reshape(-1,2));e=np.arange((nx+1)*(ny+1)).reshape(ny+1,nx+1);qd=np.stack([e[:-1,:-1],e[:-1,1:],e[1:,1:],e[1:,:-1]],-1).reshape(-1,4)+base;IX[l].append(qd[:,[0,1,2,0,2,3]].ravel());base+=e.size
        nsheet=base
    if cards:
        # a tuft is a slip along a hair near the top of the landscape: its tip a little longer than the hair, its width across it
        A=[];B=[]
        for (P,_,_),nm in zip(dat,nms):
            if nm=='line':continue
            L=np.linalg.norm(np.diff(P,axis=1),axis=2);c_=np.c_[np.zeros(len(P)),np.cumsum(L,1)];l=c_[:,-1];back=np.minimum(l*.75,.034);i=np.argmax(c_>=(l-back)[:,None],1);ok=l>.009;A.append(P[np.arange(len(P)),i][ok]);B.append(P[:,-1][ok])
        A=np.concatenate(A);B=np.concatenate(B);R=np.linalg.norm(B,axis=1);u=hair_uv(B/R[:,None]);co=[u[:,1]*M-.5,u[:,0]*M-.5];hh=(R-map_coordinates(r0,co,order=1,mode='nearest'))/hm;top=(hh>map_coordinates(h1,co,order=1,mode='nearest')*.9)&(hh<map_coordinates(h2,co,order=1,mode='nearest')*1.35+.12);top&=map_coordinates(gf(tot,2.),co,order=1,mode='nearest')>.9;q=np.nonzero(top)[0];q=r.permutation(q)[:6000];X=B[q];sel=[0];d=np.linalg.norm(X-X[0],axis=1)
        for _ in range(nca-1):j=int(d.argmax());sel.append(j);d=np.minimum(d,np.linalg.norm(X-X[j],axis=1))
        q=q[sel];a=A[q];b_=B[q];t=b_-a;l=np.linalg.norm(t,axis=1,keepdims=True);t/=l+1e-9;e=(a+b_)/2;e/=np.linalg.norm(e,axis=1,keepdims=True);w=np.cross(t,e);rd=np.cross(t,r.normal(size=t.shape));w=w/(np.linalg.norm(w,axis=1,keepdims=True)+1e-9);rd/=np.linalg.norm(rd,axis=1,keepdims=True)+1e-9;up=np.abs((t*e).sum(1,keepdims=True));w=w*(1-up)+rd*up*1.2;w/=np.linalg.norm(w,axis=1,keepdims=True)+1e-9;wd_=np.clip(l*.42,.005,.016 if tall else .011)
        tip=b_+t*(l*(.22 if tall else .06)+.003);c4=np.stack([a-w*wd_,a+w*wd_,tip+w*wd_,tip-w*wd_],1)+c0;nc=len(q);V.append(c4.reshape(-1,3));NN.append(np.repeat(t,4,0));sd=np.arange(nc)%250;hs.append(np.stack([(sd[:,None]+np.array([.02,.98,.98,.02])).ravel()/256,np.tile([0.,0.,1.,1.],nc)],1));i=base+np.arange(nc)[:,None]*4;IX[0].append(np.concatenate([i+[0,1,2],i+[0,2,3]]).ravel());base+=nc*4
    V=np.concatenate(V);n=np.concatenate(NN);hs=np.concatenate(hs);o_=np.zeros((len(V),24),'u1');o_[:,:6]=np.round((V-[0,1,0])/1.1*32767).astype('<i2').view('u1').reshape(-1,6);o_[:,6]=12;o_[nsh:,6]=13;o_[nsh:nsheet,6]=14;o_[:,8:11]=np.round(n*127).astype('i1').view('u1');o_[:,11]=127;o_[:,12:16]=np.round(np.clip(hs,0,1)*65535).astype('<u2').view('u1').reshape(-1,4);o_[:,16]=H['bones'].index('mixamorig:Head');o_[:,20]=255
    ld=[];c=0
    for l in range(3):s=sum(len(a) for a in IX[l]);ld.append(dict(o=c,c=s));c+=s
    ix=np.concatenate([np.concatenate(a) for a in IX]);hd=dict(n=len(V),idx=len(ix),lod=ld,ho=c0.round(5).tolist(),hm=round(hm,5),cut=cut,name=k);j=json.dumps(hd,separators=(',',':')).encode();j+=b' '*(-(len(j)+4)%4);raw=struct.pack('<I',len(j))+j+o_.tobytes()+ix.astype('<u2').tobytes();open(W_+f'mhh_{k}_{cut}.bin','wb').write(raw)
    Image.open(f+'.webp').convert('L').resize((256,480),Image.BOX).save(W_+f'mhh_{k}_{cut}_r.webp',quality=88,method=5);print(k,cut,'triangles',[q['c']//3 for q in ld],'points',len(V),'kB',len(raw)//1024,[os.path.getsize(W_+f'mhh_{k}_{cut}{e}.webp')//1024 for e in('','_r')],'high cm',round(hm*100,1),flush=True)
if __name__=='__main__':
    for k in(list(lod.men.MEN) if sys.argv[1]=='all' else sys.argv[1].split(',')):
        for c in([os.path.basename(x)[len(f'mhs_{k}_'):-4] for x in sorted(glob.glob(IN+f'mhs_{k}_*.bin'))] if sys.argv[2]=='all' else sys.argv[2].split(',')):make(k,c)

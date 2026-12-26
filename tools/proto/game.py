"""the same men, packed for the match: 28 bytes a point, joints as places only, kit painted by the game itself"""
import os,json,glob
import pack as PK
from kit import *
OUT='/home/claude/tekkersclub/public/models/rb/';os.makedirs(OUT,exist_ok=True)
MOR=dict(blink=['AK_09_EyeBlinkLeft','AK_10_EyeBlinkRight'],smile=['AU_12_LipCornerPuller'],grin=['HB_07_MouthSmile'],jaw=['AK_25_JawOpen'],squint=['AK_19_EyeSquintLeft','AK_20_EyeSquintRight'],browDn=['AK_01_BrowDownLeft','AK_02_BrowDownRight'],browUp=['AK_04_BrowOuterUpLeft','AK_05_BrowOuterUpRight','AK_03_BrowInnerUp'])
W_=sum(MOR.values(),[])
body=model(A+'Export/Sports_Male_02_facial.fbx',W_);bh=body
ZI={}
for z,(k,L) in enumerate(idx.items()):
    for i in L:ZI[i]=z          # shorts torso sleeve sock skin
def zone_of(tri_uv):
    q=(np.array([tri_uv[:,0].mean(),1-tri_uv[:,1].mean()])*1024).astype(int);i=l[min(1023,max(0,q[1])),min(1023,max(0,q[0]))];return ZI.get(int(i),5)
def kituv(p,n):
    a=(np.arctan2(-(p[:,2]+.012)/.125,p[:,0]/.19)/(2*np.pi))%1
    if np.ptp(a)>.5:a=np.where(a<.5,a+1,a)
    return np.stack([a,np.interp(-p[:,1],[-1.512,-1.245,-.955],[0,.52,.995])],1)
def make(k,d):
    D=R+'Avatars/'+d+'/';h=model(glob.glob(D+'Export/*facial.fbx')[0],W_);K_=PK.order(body['M'],PK.keepbones(body['M']));keys={};V=[];ib=[[],[],[]];S=[];mor={m:[[],[]] for m in MOR};cap=k in'df';off=0
    for m,flt in((body,0),(h,1)):
        w=np.zeros((len(m['V']),len(K_)))
        for j,b in enumerate(m['bones']):
            q=b
            while q not in K_:q=m['M'][q]['par']
            w[:,K_.index(q)]+=m['w'][:,j]
        ix=np.argsort(-w,1)[:,:4];wv=np.take_along_axis(w,ix,1);wv/=wv.sum(1,keepdims=True);wb=np.round(wv*255).astype(int);wb[:,0]+=255-wb.sum(1);inv={}
        for f in range(len(m['vi'])):
            mt=m['mats'][m['mt'][f] if len(m['mt'])>1 else 0];g=2 if 'opac' in mt else 1 if 'head' in mt else 0;vi=m['vi'][f];p=m['V'][vi];c=0
            if flt==0 and g:
                if not(cap and g==1 and p[:,1].mean()<1.52):continue
                g=0;c=1
            elif flt and not g:continue
            z=6 if c else zone_of(m['uv'][f]) if g==0 else 7
            ku=kituv(p,0) if z==1 else np.zeros((3,2))
            for q in range(3):
                v=int(vi[q]);uv=np.array([.381,1-.576]) if c else m['uv'][f,q];nn=m['N'][f,q];y=(flt,v,g,z,tuple(uv.round(5)),tuple(nn.round(2)),tuple(ku[q].round(3)))
                if y not in keys:
                    keys[y]=len(V);V.append((p[q]-(nn*.011 if c else 0),z,nn,uv,ku[q],ix[v],wb[v]));
                    if flt:inv.setdefault(v,[]).append(keys[y])
                ib[g].append(keys[y])
        if flt:
            for a,L in MOR.items():
                acc={}
                for s in L:
                    I,E=m['sh'][s]
                    for i,e in zip(I,E):
                        if np.abs(e).max()>3e-5:acc[int(i)]=acc.get(int(i),0)+e
                for i,e in acc.items():
                    for j in inv.get(i,[]):mor[a][0].append(j);mor[a][1].append(e)
    n=len(V);a=np.zeros(n,dtype=[('p','<i2',3),('z','<i2'),('n','i1',4),('u','<u2',2),('k','<u2',2),('b','u1',4),('w','u1',4)])
    a['p']=np.round(np.stack([v[0] for v in V])/2*32767);a['z']=[v[1] for v in V];a['n'][:,:3]=np.round(np.stack([v[2] for v in V])*127);u=np.stack([v[3] for v in V]);a['u']=np.round(np.stack([u[:,0]%1.00001,(1-u[:,1])%1.00001],1)*65535);a['k']=np.round(np.stack([v[4] for v in V])/2*65535);a['b']=np.stack([v[5] for v in V]);a['w']=np.stack([v[6] for v in V])
    mh=[];mb=b''
    for m_,(I,E) in mor.items():
        s=max(1e-6,float(np.abs(E).max()));mh.append([m_,len(I),s]);mb+=np.array(I,'<u2').tobytes()+(b'\0\0' if len(I)%2 else b'')+np.round(np.array(E)/s*32767).astype('<i2').tobytes()+(b'\0\0' if len(I)%2 else b'')
    def world(M,b):
        c=[]
        while b:c.append(b);b=M[b]['par']
        R0=np.eye(3);t=np.zeros(3)
        for q in c[::-1]:x=M[q];t=t+R0@x['t'];R0=R0@x['pre']@x['r']
        return t
    I=np.concatenate([np.array(x,'<u2') for x in ib]);hd=json.dumps(dict(n=n,idx=[len(x) for x in ib],bones=[b[6:] for b in K_],par=[K_.index(body['M'][b]['par']) if body['M'][b]['par'] else -1 for b in K_],at=[world(body['M'],b).round(5).tolist() for b in K_],mor=mh),separators=(',',':')).encode();hd+=b' '*(-(len(hd)+4)%4)
    open(OUT+k+'.bin','wb').write(np.uint32(len(hd)).tobytes()+hd+a.tobytes()+I.tobytes()+(b'\0\0' if len(I)%2 else b'')+mb)
    hc=glob.glob(D+'Textures/*head_color.tga')[0];im=Image.open(hc).convert('RGB');im.resize((1024,1024),Image.LANCZOS).save(OUT+k+'.webp',quality=86,method=6);Image.open(hc.replace('_color','_normal')).convert('RGB').resize((512,512),Image.LANCZOS).save(OUT+k+'n.webp',quality=88,method=6)
    op=glob.glob(D+'Textures/*opac*color.tga')
    if op:Image.open(op[0]).resize((512,512),Image.LANCZOS).save(OUT+k+'o.webp',quality=86,method=6)
    q=np.asarray(im).astype(float)/255;z=q.shape[0];nk=(np.median(q[int(z*.42):int(z*.55),int(z*.40):int(z*.60)].reshape(-1,3),0)+2*np.median(q[int(z*.27):int(z*.33),int(z*.36):int(z*.43)].reshape(-1,3),0))/3;hr=np.median(q[int(z*.06):int(z*.14),int(z*.12):int(z*.30)].reshape(-1,3),0);print(k,n,[len(x)//3 for x in ib],os.path.getsize(OUT+k+'.bin')//1024,'KB skin',nk.round(3).tolist(),'hair',hr.round(3).tolist());return nk,hr
if __name__=='__main__':
    for k,(d,*_) in MEN.items():make(k,d)
    # shared: the photographed skin and boots, folds, and a map of shade (r) and trim (g)
    big=cv2.resize(K,(Z,Z),interpolation=cv2.INTER_NEAREST);o=base.copy();kk=MS['skin'];ref=np.median(o[kk&(Y>1.0)],0);o[kk]=np.clip(o[kk]/ref*.62,0,1);boot=~kk&~(MS['torso']|MS['sleeve']|MS['shorts']|MS['sock'])&(Y<.2);g=o[boot].mean(1,keepdims=True);o[boot]=g;o[~kk&~boot]=.6
    Image.fromarray((o*255+.5).astype(np.uint8)).resize((1024,1024),Image.LANCZOS).save(OUT+'body.webp',quality=84,method=6);Image.open(A+'Textures/m301_body_normal.tga').resize((1024,1024),Image.LANCZOS).save(OUT+'bodyn.webp',quality=88,method=6)
    hole=np.zeros((Z,Z),np.uint8);hole[900:1060,900:1140]=1-big[900:1060,900:1140];dd=cv2.distanceTransform(1-hole,cv2.DIST_L2,5);s=(np.abs(X)-.2)*.75+(1.44-Y)*.66;T=(dd<20)&MS['torso'];T|=MS['sleeve']&(s>np.percentile(s[MS['sleeve']&(big>0)],93));T|=MS['sock']&((Y>.405)|(Y<.385)&(Y>.372))
    q=np.dstack([np.clip(F/1.2,0,1),cv2.GaussianBlur(T.astype(np.float32),(0,0),1.6),np.zeros((Z,Z))]);Image.fromarray((q*255).astype(np.uint8)).resize((1024,1024),Image.LANCZOS).save(OUT+'map.webp',quality=90,method=6)
    shutil_=__import__('shutil');shutil_.copy('/home/claude/heads/Microsoft-Rocketbox/LICENSE.md',OUT+'LICENSE.txt')

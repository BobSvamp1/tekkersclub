from conv import *
import os
from PIL import Image
S='/home/claude/heads/proto/site/';os.makedirs(S,exist_ok=True)
MO=dict(blinkL=['AK_09_EyeBlinkLeft'],blinkR=['AK_10_EyeBlinkRight'],squint=['AK_19_EyeSquintLeft','AK_20_EyeSquintRight'],wide=['AK_21_EyeWideLeft','AK_22_EyeWideRight'],smileL=['AK_44_MouthSmileLeft'],smileR=['AK_45_MouthSmileRight'],browIn=['AK_03_BrowInnerUp'],browDn=['AK_01_BrowDownLeft','AK_02_BrowDownRight'],browOL=['AK_04_BrowOuterUpLeft'],browOR=['AK_05_BrowOuterUpRight'],jaw=['AK_25_JawOpen'],cheek=['AK_07_CheekSquintLeft','AK_08_CheekSquintRight'],press=['AK_36_MouthPressLeft','AK_37_MouthPressRight'],frown=['AK_30_MouthFrownLeft','AK_31_MouthFrownRight'],upper=['AK_48_MouthUpperUpLeft','AK_49_MouthUpperUpRight'],au12=['AU_12_LipCornerPuller'],hb=['HB_07_MouthSmile'],stretch=['AK_46_MouthStretchLeft','AK_47_MouthStretchRight'])
WANT=sum(MO.values(),[])
def keepbones(M):
    fac=[]
    for b in M:
        q=b;f=0
        while q:
            if M[q]['par']=='Bip01 Head' and b not in('Bip01 REye','Bip01 LEye'):f=1
            q=M[q]['par']
        if f or 'Nub' in b or 'Footsteps' in b or not b.startswith('Bip01'):fac.append(b)
    return[b for b in M if b not in fac]
def order(M,K):
    o=[]
    def go(p):
        for b in K:
            if M[b]['par']==p:o.append(b);go(b)
    go(None);return o
BONES=None;CAP=0
def pack(name,src,tex,head=None):
    global BONES
    m=model(src,WANT);M=m['M'];K=order(M,keepbones(M))
    if BONES is None:BONES=K
    assert K==BONES,(set(K)^set(BONES))
    parts=[(m,None)]
    if head:
        h=model(head,WANT);parts=[(m,'body'),(h,'head')]
    vb=[];ib=[[],[],[]];off=0;mor={k:[[],[]] for k in MO};tone=[]
    for m,flt in parts:
        w=np.zeros((len(m['V']),len(K)))
        for j,b in enumerate(m['bones']):
            q=b
            while q not in K:q=m['M'][q]['par']
            w[:,K.index(q)]+=m['w'][:,j]
        # bind matrices: the head keeps its own neck
        keys={};vs=[];src=[]
        for f in range(len(m['vi'])):
            mt=m['mats'][m['mt'][f] if len(m['mt'])>1 else 0];g=2 if 'opac' in mt else 1 if 'head' in mt else 0
            cap=flt=='body' and g==1 and CAP and m['V'][m['vi'][f],1].mean()<1.52
            if (flt=='body' and g and not cap) or flt=='head' and not g:continue
            if cap:g=0
            for c in range(3):
                v=int(m['vi'][f,c]);UV=np.array([.381,1-.576]) if cap else m['uv'][f,c];k=(v,g,cap,tuple(UV.round(5)),tuple(m['N'][f,c].round(2)))
                if k not in keys:keys[k]=len(vs);vs.append((v,g,UV,m['N'][f,c],cap));src.append(v)
                ib[g].append(off+keys[k])
        src=np.array(src);ix=np.argsort(-w[src],1)[:,:4];wv=np.take_along_axis(w[src],ix,1);wv/=wv.sum(1,keepdims=True);wb=np.round(wv*255).astype(int);wb[:,0]+=255-wb.sum(1)
        a=np.zeros(len(vs),dtype=[('p','<f4',3),('n','i1',4),('u','<f4',2),('b','u1',4),('w','u1',4)]);a['p']=m['V'][src]-np.stack([v[3] for v in vs])*np.array([[.011 if v[4] else 0] for v in vs]);a['n'][:,:3]=np.round(np.stack([v[3] for v in vs])*127);a['n'][:,3]=[v[1] for v in vs];u=np.stack([v[2] for v in vs]);u[:,1]=1-u[:,1];a['u']=u;a['b']=ix;a['w']=wb;vb.append(a)
        inv={};[inv.setdefault(v,[]).append(i) for i,v in enumerate(src)]
        for k,L in MO.items():
            for s in L:
                I,D=m['sh'][s]
                for i,d in zip(I,D):
                    if np.abs(d).max()>2e-5:
                        for j in inv.get(int(i),[]):mor[k][0].append(off+j);mor[k][1].append(d)
        off+=len(vs)
    V=np.concatenate(vb);hv=np.where(V['n'][:,3]>0)[0];r0=int(hv.min());print(name,len(V),[len(x)//3 for x in ib],'headverts',len(hv),r0)
    body=parts[0][0];ibm=[]
    for b in K:
        if b in body['B']:T=body['B'][b]
        else:
            T=np.eye(4);q=b;ch=[]
            while q:ch.append(q);q=M[q]['par']
            R0=np.eye(3);t0=np.zeros(3)
            for q in ch[::-1]:x=M[q];t0=t0+R0@x['t'];R0=R0@x['pre']@x['r']
            T[:3,:3]=R0;T[:3,3]=t0*100
        T=T.copy();T[:3,3]/=100;ibm+=np.linalg.inv(T)[:3].ravel().round(6).tolist()
    # one spare: a head from another man sits where this neck is
    if head:
        i=body['M'];d=body['B']['Bip01 Head'][:3,3]/100-h['B']['Bip01 Head'][:3,3]/100;print('head shift',d.round(4));V['p'][hv]+=d
    mh=[];mb=b''
    for k,(I,D) in mor.items():
        s=max(1e-6,float(np.abs(D).max()));mh.append([k,len(I),s]);mb+=np.array(I,'<u2').tobytes()+(b'\0\0' if len(I)%2 else b'')+np.round(np.array(D)/s*32767).astype('<i2').tobytes()+(b'\0\0' if len(I)%2 else b'')
    rest=[[*M[b]['t'].round(5).tolist(),*mat2q((M[b]['pre']@M[b]['r'])[None])[0].round(5).tolist()] for b in K]
    I=np.concatenate([np.array(x,'<u2') for x in ib]);hd=json.dumps(dict(n=len(V),idx=[len(x) for x in ib],head=r0,ibm=ibm,rest=rest,mor=mh,bones=K,par=[K.index(M[b]['par']) if M[b]['par'] else -1 for b in K]),separators=(',',':')).encode();hd+=b' '*(-(len(hd)+4)%4)
    open(S+name+'.bin','wb').write(np.uint32(len(hd)).tobytes()+hd+V.tobytes()+I.tobytes()+(b'\0\0' if len(I)%2 else b'')+mb)
    for k,(f,z,q) in tex.items():
        if f:Image.open(f).resize((z,z),Image.LANCZOS).save(S+name+'_'+k+'.webp',quality=q,method=6)
    print(os.path.getsize(S+name+'.bin')//1024,'KB')
P=R+'Avatars/Professions/';A=R+'Avatars/Adults/'
if __name__=='__main__':
    T=lambda d,m,**k:{'body':(f'{d}/Textures/{m}_body_color.tga',2048,84),'bodyn':(f'{d}/Textures/{m}_body_normal.tga',1024,90),'head':(f'{d}/Textures/{m}_head_color.tga',2048,86),'headn':(f'{d}/Textures/{m}_head_normal.tga',1024,90),**k}
    pack('a',P+'Sports_Male_02/Export/Sports_Male_02_facial.fbx',T(P+'Sports_Male_02','m301'))
    pack('b',P+'Sports_Male_03/Export/Sports_Male_03_facial.fbx',T(P+'Sports_Male_03','m300'))
    AN={'idle':'m_idle_neutral_01','idle2':'m_idle_neutral_03','look':'m_idle_look_around_01','leg':'m_idle_shake_leg_01','breathe':'m_idle_breathe_01','walk':'m_walk_neutral','run':'m_run_neutral','fast':'m_run_fast_01','cheer':'m_cheer_01','cheer2':'m_cheer_02','cheer3':'m_cheer_03','cheer4':'m_cheer_04','clap':'m_claphands_01'}
    import glob
    out={};blob=b''
    for k,f in AN.items():
        a,n=anim(glob.glob(R+f'Animations/*/{f}.max.fbx')[0]);n=min(n,420);tr=[];q=[]
        for j,b in enumerate(BONES):
            Q=mat2q(a[b]['r'][:n]);
            for i in range(1,n):
                if Q[i]@Q[i-1]<0:Q[i]*=-1
            q.append(Q);t=a[b]['t'][:n]
            if np.ptp(t,axis=0).max()>.002 or b in('Bip01','Bip01 Pelvis','Bip01 Spine','Bip01 L Thigh','Bip01 R Thigh'):tr.append((j,t))
        out[k]=dict(n=n,o=len(blob),tr=[j for j,_ in tr]);blob+=np.round(np.stack(q,1)*32767).astype('<i2').tobytes();blob+=np.round(np.clip(np.stack([t for _,t in tr],1)/8,-1,1)*32767).astype('<i2').tobytes();blob+=b'\0'*(-len(blob)%4);print(k,f,n,[BONES[j] for j in out[k]['tr']],a['Bip01']['t'][[0,n-1]].round(2).tolist())
    h=json.dumps(out,separators=(',',':')).encode();h+=b' '*(-(len(h)+4)%4);open(S+'anim.bin','wb').write(np.uint32(len(h)).tobytes()+h+blob);print(len(BONES),len(blob)//1024,'KB')

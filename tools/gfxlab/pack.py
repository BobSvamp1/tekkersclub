import json,struct,numpy as np,gzip,base64,os
from PIL import Image
I='/tmp/cap/day/';O='/home/claude/gfxlab/data/';os.makedirs(O,exist_ok=True)
C=json.load(open(I+'draws.json'));T=json.load(open(I+'tex.json'));L=json.load(open(I+'loop.json'))
buf=bytearray();idx=[]
def put(a):
  while len(buf)%4:buf.append(0)
  o=len(buf);buf.extend(np.ascontiguousarray(a).tobytes());return[o,len(buf)-o]
raw=lambda k:open(f'{I}b{k}.bin','rb').read()
def fl(d,l,n):
  a=d['at'].get(str(l));
  if not a:return None
  return np.frombuffer(raw(a['b']),np.float32).reshape(-1,n)
def tex(k,l=0):
  w,h,_=T[str(k)];return np.frombuffer(open(f'{I}t{k}_{l}.raw','rb').read(),np.uint8).reshape(h,w,4)
def save(n,a,q=92,alpha=True):
  im=Image.fromarray(a,'RGBA');im=im if alpha else im.convert('RGB');im.save(O+n+'.webp',quality=q,method=4,exact=True)
S={'meshes':[]};texn={}
for d in C:
  k=d['kind']
  if k in('m','ground','ball'):
    u=d['u'];P,N,U=fl(d,0,3),fl(d,1,3),fl(d,2,2);c=fl(d,4,3);c=c if c is not None else np.ones_like(P)
    M=np.array(u['uM']).reshape(4,4).T
    if k=='m':
      P=(np.c_[P,np.ones(len(P))]@M.T)[:,:3];R=M[:3,:3];N=N@R.T;N=N/np.maximum(np.linalg.norm(N,axis=1,keepdims=True),1e-6)
    V=np.c_[P,N,U,c].astype(np.float32);ix=np.frombuffer(raw(d['e']),np.uint32)[d['off']//4:d['off']//4+d['n']]
    t=d['T'].get('0') if u['uTexOn'][0]>.5 else None
    if t and t not in texn and k=='m':texn[t]='s%d'%len(texn);save(texn[t],tex(t),94)
    S['meshes'].append(dict(k=k,v=put(V),i=put(ix.astype(np.uint32)),n=len(ix),tex=texn.get(t),col=u['uCol'],spec=u['uSpec'][0],gl=u['uGloss'][0],em=u['uEm'][0],uv=u['uUVT'],bl=d['bl'],M=u['uM']))
f=[d for d in C if d['kind']=='fan'][0];S['fan']=dict(n=f['inst'],i=put(fl(f,3,4).astype(np.float32)),c=put((np.clip(np.c_[fl(f,4,3),np.zeros(f['inst'])],0,1)*255).astype(np.uint8)),s=put((np.clip(np.c_[fl(f,5,3),np.zeros(f['inst'])],0,1)*255).astype(np.uint8)))
save('fans',tex(f['T']['0']),90)
g=[d for d in C if d['kind']=='ground'][0];save('ground',tex(g['T']['0']),95,False);save('det',tex(g['T']['2']),90,False);S['detM']=g['u']['uDetM'];S['cam']=dict(vp=g['u']['uVP'],eye=g['u']['uEye'])
rb=[d for d in C if d['kind']=='rb'];bod=[d for d in rb if d['u']['uK'][0]==0];hd=[d for d in rb if d['u']['uK'][0]==1];lo=[d for d in rb if d['u']['uK'][0]==2];print(len(bod),len(hd),len(lo))
def strip(d):
  a=np.frombuffer(raw(d['at']['0']['b']),np.uint8).reshape(-1,d['at']['0']['st'])[:,:28]
  ix=np.frombuffer(raw(d['e']),np.uint16)[d['off']//2:d['off']//2+d['n']]
  us,inv=np.unique(ix,return_inverse=True);return a[us],inv.astype(np.uint16)
a,ix=strip(bod[0]);S['body']=dict(v=put(a),i=put(ix),n=len(ix));print('body',len(a),len(ix))
S['men']=[];kits={}
hv=0
for d in bod:
  m={k:d['u'][k] for k in('uPal','uGl','uFat','uSk','uSr','uHr','uSf','uBd','uBw','uBc','uEy','uBr','uHl') if k in d['u']};t=d['T']['2'];kits.setdefault(t,len(kits));m['kit']=kits[t];S['men'].append(m)
cur=-1;it=iter(rb)
for d in rb:
  k=d['u']['uK'][0]
  if k==0:cur+=1
  elif k==1:
    a,ix=strip(d);hv+=len(a);S['men'][cur]['h']=dict(v=put(a),i=put(ix),n=len(ix),ly=d['u']['uLy'])
  else:
    a,ix=strip(d);t=d['T']['6'];n='h%d'%t
    if n not in texn:texn[n]=n;save(n,tex(t),92)
    S['men'][cur]['l']=dict(v=put(a),i=put(ix),n=len(ix),tex=n)
print('heads',hv,'kits',len(kits),{T[str(k)][0] for k in kits})
W=max(T[str(k)][0] for k in kits);H=W//2;K=np.zeros((H*len(kits),W,4),np.uint8)
for t,i in kits.items():K[i*H:(i+1)*H]=np.array(Image.fromarray(tex(t),'RGBA').resize((W,H),Image.LANCZOS))
save('kits',K,93,False);S['kitS']=[W,H,len(kits)]
d=rb[0]['T'];save('bt',tex(d['0']),94,False);save('bn',tex(d['1']),96,False);save('bm',tex(d['3']),94,False);save('beard',tex(d['8']),92,False)
for n,k in(('ha',d['4']),('hn',d['5'])):
  w,h,l=T[str(k)];used=sorted({int(v) for m in S['men'] if 'h' in m for v in m['h']['ly'][:2]});S[n]=[w,h,len(used)]
  save(n,np.concatenate([tex(k,x) for x in used]),93 if n=='ha' else 95)
S['lay']=used
B=np.array([[m for m in f['rb']] for f in L],np.float32);print(B.shape);B=B.reshape(len(L),23,-1,4);S['bones']=B.shape[2]
S['loop']=dict(n=len(L),b=put(B.astype(np.float16)),ball=[f['ball'][12:15] for f in L],balls=[f['ball'][:12] for f in L])
json.dump(S,open(O+'scene.json','w'));z=gzip.compress(bytes(buf),9);open(O+'geo.json','w').write(json.dumps({'z':base64.b64encode(z).decode()}));print(len(buf),len(z))

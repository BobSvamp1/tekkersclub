"""python3 warp.py <face> <n>: a beard from the common head laid on this face, for the viewer"""
import sys,json,struct;from common import *;import men as _m;from scipy.spatial import cKDTree
k=sys.argv[1];A=size(_m.MEN['base'])[:13380]*100;B=size(_m.MEN[k])[:13380]*100;t=cKDTree(A)
for n in sys.argv[2].split(','):
    b=open(W_+f'mhs_base_b{n}.bin','rb').read();m=struct.unpack('<I',b[:4])[0];H=json.loads(b[4:4+m]);o=4+m;raw=bytearray(b[o:]);O=np.array(H['ho'])*100
    for nm,of,pts,seg in H['strands']:
        q=np.frombuffer(raw,'u1',pts*12,of).reshape(-1,12).copy();P=q[:-1,:6].copy().view('<i2')/32767*30+O;r=P[::seg];d,j=t.query(r,k=4);w=1/(d+.05)**2;w/=w.sum(1,keepdims=True);D=((B-A)[j]*w[...,None]).sum(1);P=P+np.repeat(D,seg,0);q[:-1,:6]=np.round((P-O)/30*32767).astype('<i2').view('u1').reshape(-1,6);raw[of:of+pts*12]=q.tobytes()
    open(W_+f'mhs_{k}_b{n}.bin','wb').write(b[:o]+bytes(raw))

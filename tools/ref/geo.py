import struct,json,numpy as np
b=open('/home/claude/tekkersclub/public/models/head.bin','rb').read();n0=struct.unpack('<I',b[:4])[0];h=json.loads(b[4:4+n0]);o=4+n0;n=h['n']
V=np.frombuffer(b,np.uint8,n*28,o+h['v']).reshape(n,28);S=V.copy()
P=np.frombuffer(S[:,0:6].tobytes(),'<i2').reshape(n,3)/32767*2.
A=np.frombuffer(S[:,8:12].tobytes(),'i1').reshape(n,4)/127.
U=np.frombuffer(S[:,12:16].tobytes(),'<i2').reshape(n,2)/32767.*2
C=S[:,24:28].copy();M=C[:,3]>>4
I=np.frombuffer(b,'<u2',h['t']+h['s'],o+h['i']);F=I[:h['t']].reshape(-1,3);W=np.frombuffer(b,'<u2',n,o+h['w'])
eye=np.array(h['eye']);er=h['er']
SH={}
for nm,c,s,a,d in h['m']:
    SH[nm]=(np.frombuffer(b,'<u2',c,o+a),np.frombuffer(b,'i1',c*3,o+d).reshape(-1,3)*s)
if __name__=='__main__':
    print(n,F.shape,np.unique(M,return_counts=True),U.min(0),U.max(0),P.min(0),P.max(0),eye,er)
    f=F[(M[F]==1).all(1)];uv=U[f].mean(1);p=P[f].mean(1)
    for nm,(x,y,z) in dict(noset=(0,1.655,.15),chin=(0,1.585,.13),brow=(.03,1.712,.13),earL=(.08,1.68,.03),fore=(0,1.75,.12),mouth=(0,1.62,.14)).items():
        i=np.argmin(((p-[x,y,z])**2).sum(1));print(nm,p[i].round(3),uv[i].round(3))

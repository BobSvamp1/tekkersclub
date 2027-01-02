"""A small reader of binary FBX animation: world positions and turns of every joint, pictures at hz. Local tool: FBX files stay out of the repo"""
import struct,zlib,sys,numpy as np
from scipy.spatial.transform import Rotation as R
def parse(f):
    b=open(f,'rb').read();assert b[:18]==b'Kaydara FBX Binary';v=struct.unpack('<I',b[23:27])[0];big=v>=7500;h=25 if big else 13
    def node(p):
        e,n,l=struct.unpack('<QQQ' if big else '<III',b[p:p+h-1]);k=b[p+h-1]
        if e==0:return None,p+h
        name=b[p+h:p+h+k].decode();p+=h+k;P=[]
        for _ in range(n):
            t=chr(b[p]);p+=1
            if t in 'YCIFDL':
                s=dict(Y='<h',C='<?',I='<i',F='<f',D='<d',L='<q')[t];z=struct.calcsize(s);P.append(struct.unpack(s,b[p:p+z])[0]);p+=z
            elif t in 'SR':z=struct.unpack('<I',b[p:p+4])[0];P.append(b[p+4:p+4+z]);p+=4+z
            else:
                c,en,z=struct.unpack('<III',b[p:p+12]);d=b[p+12:p+12+z] ;p+=12+(z if en else c*dict(f=4,d=8,l=8,i=4,b=1)[t])
                if not en:d=b[p-c*dict(f=4,d=8,l=8,i=4,b=1)[t]:p]
                else:d=zlib.decompress(d)
                P.append(np.frombuffer(d,dict(f='<f4',d='<f8',l='<i8',i='<i4',b='?')[t]))
        C=[]
        while p<e:
            c,p=node(p)
            if c is None:break
            C.append(c)
        return (name,P,C),e
    p=27;T=[]
    while p<len(b)-200:
        n,p=node(p)
        if n is None:break
        T.append(n)
    return T,v
def load(f,hz=60):
    T,v=parse(f);top={n[0]:n for n in T};ob=top['Objects'][2];M={};CV={};CN={};kid=lambda n,k:next((c for c in n[2] if c[0]==k),None)
    for n in ob:
        if n[0]=='Model':
            pr={q[1][0].decode():q[1][4:] for q in kid(n,'Properties70')[2]};M[n[1][0]]=dict(name=n[1][1].split(b'\0')[0].decode().split(':')[-1],pr=pr)
        elif n[0]=='AnimationCurve':CV[n[1][0]]=(kid(n,'KeyTime')[1][0]/46186158000.,kid(n,'KeyValueFloat')[1][0])
        elif n[0]=='AnimationCurveNode':CN[n[1][0]]={q[1][0].decode()[-1]:q[1][4] for q in kid(n,'Properties70')[2] if q[1][0].startswith(b'd|')and len(q[1])>4}
    par={};cu={};ch={}
    for c in top['Connections'][2]:
        a=c[1]
        if a[0]==b'OO' and a[1] in M:
            if a[2] in M:par[a[1]]=a[2]                    # not the layer it is shown on
        elif a[0]==b'OP' and a[1] in CN and a[2] in M:ch.setdefault(a[2],{})[a[3].decode()]=a[1]
        elif a[0]==b'OP' and a[1] in CV:cu.setdefault(a[2],{})[a[3].decode()[-1]]=a[1]
    t1=max(c[0][-1] for c in CV.values());t=np.arange(0,t1+1e-6,1/hz);n=len(t);vec=lambda m,k,d:np.array([float(x) for x in M[m]['pr'].get(k,d)[:3]])
    def chan(m,k,d):
        o=np.repeat(vec(m,k,d)[None],n,0);c=ch.get(m,{}).get(k)
        if c:
            for i,a in enumerate('XYZ'):
                if a in cu.get(c,{}):x=CV[cu[c][a]];o[:,i]=np.interp(t,x[0],np.unwrap(x[1],period=360) if 'Rot' in k else x[1])
                elif a in CN[c]:o[:,i]=CN[c][a]
        return o
    W={};rest={}
    def go(m):
        if m in W:return W[m]
        pre=R.from_euler('xyz',vec(m,'PreRotation',(0,0,0)),degrees=True);r=pre*R.from_euler('xyz',chan(m,'Lcl Rotation',(0,0,0)),degrees=True);tr=chan(m,'Lcl Translation',(0,0,0));s=vec(m,'Lcl Scaling',(1,1,1))
        r0=pre;p0=vec(m,'Lcl Translation',(0,0,0))
        if par.get(m) in M:q,p,sc,a,b=go(par[m]);W[m]=(q*r,p+q.apply(tr*sc),sc*s,a*r0,b+a.apply(p0*sc))
        else:W[m]=(r,tr,s,r0,p0)
        return W[m]
    for m in M:go(m)
    return t,{M[m]['name']:dict(R=w[0].as_matrix(),P=w[1],R0=w[3].as_matrix(),P0=w[4]) for m,w in W.items()},v
if __name__=='__main__':
    for f in sys.argv[1:]:
        t,B,v=load(f);print(f[-24:],v,'s',t[-1],len(B),list(B)[:70]);H=B['Hips']['P'];print('hips',H[::6].round(0).tolist())
        for k in('LeftFoot','RightFoot'):print(k,B[k]['P'][::6].round(0).tolist())

import struct,zlib,sys
import numpy as np
def load(fn):
    b=open(fn,'rb').read();assert b[:18]==b'Kaydara FBX Binary';ver=struct.unpack('<I',b[23:27])[0];big=ver>=7500
    def node(p):
        if big:e,n,l=struct.unpack('<QQQ',b[p:p+24]);p+=24
        else:e,n,l=struct.unpack('<III',b[p:p+12]);p+=12
        nl=b[p];p+=1;name=b[p:p+nl].decode('latin1');p+=nl
        if e==0:return None,p
        pr=[]
        for _ in range(n):
            t=chr(b[p]);p+=1
            if t in'YCIFDLB':
                f,s={'Y':('<h',2),'C':('<b',1),'B':('<b',1),'I':('<i',4),'F':('<f',4),'D':('<d',8),'L':('<q',8)}[t];pr.append(struct.unpack(f,b[p:p+s])[0]);p+=s
            elif t in'SR':k=struct.unpack('<I',b[p:p+4])[0];pr.append(b[p+4:p+4+k]);p+=4+k
            else:
                c,en,k=struct.unpack('<III',b[p:p+12]);p+=12;d=b[p:p+k];p+=k
                if en:d=zlib.decompress(d)
                pr.append(np.frombuffer(d,{'f':'<f4','d':'<f8','l':'<i8','i':'<i4','b':'i1'}[t]))
        ch=[]
        while p<e:
            c,p=node(p)
            if c is None:break
            ch.append(c)
        return(name,pr,ch),e
    p=27;out=[]
    while p<len(b):
        n,p=node(p)
        if n is None:break
        out.append(n)
    return ver,out
def ch(n,k):return[c for c in n[2] if c[0]==k]
def props(n):
    r={}
    for P in ch(n,'Properties70'):
        for q in ch(P,'P'):r[q[1][0].decode()]=q[1][4:]
    return r
def scene(fn):
    ver,T=load(fn);O=[n for n in T if n[0]=='Objects'][0];C=[n for n in T if n[0]=='Connections'][0]
    M={};cn={};cv={}
    for o in O[2]:
        i=o[1][0]
        if o[0]=='Model':M[i]={'name':o[1][1].split(b'\0')[0].decode(),'type':o[1][2].decode(),'p':props(o)}
        elif o[0]=='AnimationCurveNode':cn[i]={'name':o[1][1].split(b'\0')[0].decode(),'d':props(o),'c':{}}
        elif o[0]=='AnimationCurve':cv[i]=(ch(o,'KeyTime')[0][1][0]/46186158000.,ch(o,'KeyValueFloat')[0][1][0])
    par={}
    for c in C[2]:
        t,a,b2=c[1][0],c[1][1],c[1][2]
        if a in M and b2 in M:par[a]=b2
        elif a in cv and b2 in cn:cn[b2]['c'][c[1][3].decode()]=cv[a]
        elif a in cn and b2 in M:M[b2].setdefault('a',{})[c[1][3].decode()]=cn[a]
    G=props([n for n in T if n[0]=='GlobalSettings'][0])
    return ver,M,par,G
if __name__=='__main__':
    ver,M,par,G=scene(sys.argv[1]);print(ver,{k:G[k] for k in('UpAxis','FrontAxis','UnitScaleFactor','CoordAxis') if k in G})
    for i,m in M.items():
        print(m['name'],'<-',M[par[i]]['name'] if i in par else None,m['type'],{k:[round(float(x),2) for x in m['p'][k][-3:]] for k in('Lcl Translation','PreRotation','Lcl Rotation','PostRotation','RotationOrder') if k in m['p'] and len(m['p'][k])>=3},{k:{a:(len(t[0]),round(float(t[0][-1]),2)) for a,t in v['c'].items()} for k,v in m.get('a',{}).items()})

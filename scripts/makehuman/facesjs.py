"""puts the table of the faces (pv/faces.json) into src/graphics/men.js, and RBQ after the files"""
import json,re,os,hashlib
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../');f=R+'src/graphics/men.js';s=open(f).read();J=json.load(open('/home/claude/pv/faces.json'))
t='{'+',\n '.join(k+':'+re.sub(r'"(\w+)":',r'\1:',json.dumps(v,separators=(',',':'))).replace('"',"'").replace('-0.0,','0,') for k,v in J.items())+'}'
s=re.sub(r'const RBH=.*?;\n','const RBH='+t.replace('\\','')+';\n',s,count=1,flags=re.S)
d=R+'public/models/men/';x=hashlib.sha256()
for n in sorted(n for n in os.listdir(d)):x.update(open(d+n,'rb').read())
s=re.sub(r"RBQ='\?v=[0-9a-f]+'","RBQ='?v=%s'"%x.hexdigest()[:8],s);open(f,'w').write(s)

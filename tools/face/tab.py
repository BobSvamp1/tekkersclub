import json,re,subprocess,colorsys
tab=json.load(open('/tmp/fc/tab.json'));hair=json.load(open('hair.json'));K=sorted(map(int,tab))
v=''.join('''0030200003004001 4000300300040004 0060304000004003 4020416422111204 2240210124112221 2122212142411024 3301400202402041 3003340433003040 2021301334013204 2032033321402200
0330030203222000 0004203002000000 0202003020003034 0024004331133420 3304032310203241 0403340434404000 3030301303010040 3004030304004003 0404040040012034 0042322012240013
3402033013030310 3024031335240502 4240531354453325 0354142135202153 0414123416206211 4114201234203110 2034021400132301 4200223043141200 4231021014003301 4120131041021420
0413143104230014 1033310300210042 0224200413302203 3024302244251040 4112410222204132 2140134204414220 1404001463300030 4000300402041010 4010360040401311 3432430214030401'''.split());assert len(v)==len(K),(len(v),len(K));B=dict(zip(K,v))
B[4]='6';B[34]='6'
chk={12:'4',63:'4',396:'5',409:'5',420:'5',404:'5',385:'5',137:'4',54:'6',439:'6',645:'4',665:'4',699:'4',661:'4',646:'6',675:'6',294:'0',613:'4',595:'5',701:'1',343:'4',352:'4',414:'4',340:'4'}
for k,b in chk.items():assert B[k]==b,(k,B[k],b)
s=open('/home/claude/tekkersclub/public/index.html').read();ids=json.loads(re.search(r'PORTRAIT_IDS=(\[[\d,]*\])',s).group(1))
js=re.search(r"window\.\w+",s);nat=json.load(open('nat.json')) if __import__('os').path.exists('nat.json') else {}
AS={'JPN','KOR','CHN','PRK','VIE','THA'};NO={0,1,2,3,10,11,12,13,14,15,16}
pn={}
for i,q in enumerate(ids):pn.setdefault(q,nat.get(str(i)))
out='';import collections;C=collections.Counter()
h=lambda k,m:(k*2654435761>>7)%m
for k in range(max(K)+1):
  if k not in B:out+='0'*9;continue
  t=tab[str(k)];sk=[int(t[i:i+2],16) for i in(1,3,5)];L=sk[0]*.3+sk[1]*.59+sk[2]*.11;hr=hair[str(k)];l_=lambda c:sum(int(c[i:i+2],16)*w for i,w in((0,.3),(2,.59),(4,.11)));od=t[7:13];hr='%02x%02x%02x'%tuple(round(int(hr[i:i+2],16)*.35+int(od[i:i+2],16)*.65) for i in(0,2,4)) if l_(hr)<.68*l_(od) and l_(od)>75 else hr;hl=sum(int(hr[i:i+2],16)*w for i,w in((0,.3),(2,.59),(4,.11)));n=pn.get(k)
  e='s' if n==20 else 'f' if L<128 else 'm' if L<152 else 'c'
  eye=(h(k,3) if hl>70 else [0,1,3,4,4,3][h(k,6)] if n in NO else [4,4,5,5,3,5][h(k,6)]) if e=='c' else [5,6,4][h(k,3)] if e=='m' else 6
  hr={439:'a98f6c',473:'b39c78',668:'6b4e35',60:'7d6446',500:'a08a68',593:'1d1512'}.get(k,hr);C[e]+=1;out+=B[k]+e+str(eye)+hr
open('hdt.txt','w').write(out);print(C,len(out),collections.Counter(B.values()))

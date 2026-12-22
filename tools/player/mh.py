import numpy as np,json,os
D='/home/claude/makehumancommunity/makehuman/makehuman/data/'
def load():
  V=[];VT=[];F=[];g='';G={}
  for l in open(D+'3dobjs/base.obj'):
    s=l.split()
    if not s:continue
    if s[0]=='v':V.append([float(x) for x in s[1:4]])
    elif s[0]=='vt':VT.append([float(x) for x in s[1:3]])
    elif s[0]=='g':g=s[1]
    elif s[0]=='f':
      p=[x.split('/') for x in s[1:]];F.append((g,[int(x[0])-1 for x in p],[int(x[1])-1 if len(x)>1 and x[1] else 0 for x in p]))
  return np.array(V),np.array(VT),F
def target(V,name,w):
  f=D+'targets/'+name+'.target'
  if not os.path.exists(f):print('MISSING',name);return
  for l in open(f):
    s=l.split()
    if len(s)==4 and s[0][0]!='#':V[int(s[0])]+=w*np.array([float(x) for x in s[1:]])
def person(african=.34,asian=.33,cauc=.33,muscle=.8,weight=.42,ideal=.9,height=.55):
  V,VT,F=load()
  for r,w in(('african',african),('asian',asian),('caucasian',cauc)):target(V,f'macrodetails/{r}-male-young',w)
  mus={'maxmuscle':max(0,muscle*2-1),'averagemuscle':1-abs(muscle*2-1),'minmuscle':max(0,1-2*muscle)}
  we={'maxweight':max(0,weight*2-1),'averageweight':1-abs(weight*2-1),'minweight':max(0,1-2*weight)}
  he={'maxheight':max(0,height*2-1),'minheight':max(0,1-2*height)}
  for m,a in mus.items():
    for w,b in we.items():
      if a*b<=0:continue
      target(V,f'macrodetails/universal-male-young-{m}-{w}',a*b)
      if ideal:target(V,f'macrodetails/proportions/male-young-{m}-{w}-idealproportions',a*b*ideal)
      for h,c in he.items():
        if c>0:target(V,f'macrodetails/height/male-young-{m}-{w}-{h}',a*b*c)
  return V,VT,F
def joints(V):
  s=json.load(open(D+'rigs/default.mhskel'));J={k:V[v].mean(0) for k,v in s['joints'].items()}
  return {k:(J[b['head']],J[b['tail']],b['parent']) for k,b in s['bones'].items()}
def weights(n):
  w=json.load(open(D+'rigs/default_weights.mhw'))['weights'];return {k:(np.array([x[0] for x in v],int),np.array([x[1] for x in v])) for k,v in w.items()}

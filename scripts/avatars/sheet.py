"""All the profile pictures on one sheet: public/people.webp. The order is the order in PFP in src/career/feed.js: put new ones last"""
import os,sys
from PIL import Image
from cast import CAST
F=['a1','a2','a3','a4','a5','a6','a7','a8','a9','b1','b2','b3','b4','b5','b6','b7','b8','b9','c1','c2','c3','c4','c5','c6','c7','c8','c9','d1','d2','d3','d4','d5','d6','d7','d8','dog1','dog2','dog3','cat1','cat2','pint','ball','sunset','fjall','lake','vinyl','ground1','ground2','ground3','ground4','none1','none2','loyal','grump','legend','press','stats','pie','board','drawing','insider','rumour']
W=128;C=8;S=Image.new('RGB',(C*W,-(-len(F)//C)*W),(60,64,62))
for i,n in enumerate(F):S.paste(Image.open('/tmp/av/%s_%s.png'%('p' if n in CAST else 't',n)).convert('RGB').resize((W,W),Image.LANCZOS),(i%C*W,i//C*W))
o=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../public/people.webp');S.save(o,quality=72,method=6);print(S.size,os.path.getsize(o))

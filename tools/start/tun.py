import asyncio,base64,os
from playwright.async_api import async_playwright
TOD=os.environ.get('TOD','dusk');EX=float(os.environ.get('EX',45.16))
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    pg=await (await b.new_context(viewport={'width':1672,'height':941})).new_page();er=[];pg.on('pageerror',lambda e:er.append(str(e)[:300]));ev=lambda s:pg.evaluate("c=>window.__ev(c)",s)
    await pg.add_init_script('window.__rb=1');await pg.goto('http://localhost:8125/c.html');await pg.wait_for_timeout(900)
    await ev("S.tour=null;gateHide();Math.random=mulberry(5);S.gfx='high';0");await ev("ACT.mdCareer();0");await pg.wait_for_timeout(900)
    await ev("""{const K=CR._;K.stOff();const w=K.newWorld(4,79);K.C=w;w.my=w.div[2][4];const c=w.cl[w.my];c.c1='#16213f';c.c2='#e0a92e';c.pat='plain';const k=K.lookOf(23);k.kg=78;k.cm=185;k.rh='f';k.hr='#1d1410';k.bd=0;k.ls=null;
     w.me=K.addMan(w,w.my,K.newMe({f:'A',l:'',n:0,p:'ST',fc:23,num:9,k}));K.begin({});w.mq=[];
     const d=document.createElement('div');d.id='bx';d.style.cssText='position:fixed;inset:0;z-index:999;width:1672px;height:941px';document.body.append(d);const cs=document.createElement('style');cs.textContent='#bx canvas{width:100%%;height:100%%;opacity:1!important}';document.head.append(cs);
     window.OK=CR._.scOn(d,{k:w.my,men:[w.me],tod:'%s',init(h){const p=h.men[0];p.x=(%f+1.08)/68;p.y=26/105;p.yw=Math.PI;p.walk=1;h.m.flP=[[33,2.2,-10.2],[36.5,2.6,-10.6],[41,2.2,-10.2],[45.5,2.7,-10.8],[47.6,2.2,-10.2],[53,2.6,-10.6],[57,2.2,-10.2],[62,2.6,-10.6],[29,2.6,-10.6],[50,2.2,-10.2],[24,2.2,-10.2],[66,2.2,-10.2]];h.m.flare=2;h.m.g=[1,0]},
      step(h,t,dt){const p=h.men[0];p.vy=-1.35/105000;h.m.flare=2;const z=p.y*105+3.9;h.m.cam.eye=[%f,1.25,z];h.m.cam.at=[%f,1.25,z-10];h.m.cam.fov=35.8},fail(){}})}0"""%(TOD,EX,EX,EX))
    print(await ev("OK"))
    await ev("{const h=CR._.SC;cancelAnimationFrame(h.raf);window.__t=performance.now();for(let i=0;i<20;i++)CR._.scStep(h,__t+=33,33)}0")
    for _ in range(60):
      await pg.wait_for_timeout(200)
      if await ev("{const h=CR._.SC,g=h.m.g3;for(let i=0;i<2;i++)CR._.scStep(h,__t+=33,33);const q=g.rb;(q&&q.ok&&!q.mip&&q.sl.size>=1)?1:0}"):break
    await ev("{const h=CR._.SC;h.men[0].y=34/105;h.t=0;for(let i=0;i<70;i++){h.t+=40;CR._.scStep(h,__t+=40,40)}}0")
    for n in range(4):
      u=await ev("{const h=CR._.SC;for(let i=0;i<%d;i++){CR._.scStep(h,__t+=40,40)};h.cv.toDataURL('image/png')}"%(4 if n else 1));open(f'/tmp/art/tn{n}.png','wb').write(base64.b64decode(u.split(',')[1]))
    # the same picture without him: he steps aside for one frame
    n=3
    u=await ev("{const h=CR._.SC,p=h.men[0],s=h.o.step,x=p.x;h.o.step=(H,t,dt)=>{};h.m.cam.eye=h.m.cam.eye;p.vy=0;CR._.scStep(h,__t,0);window.A=h.cv.toDataURL('image/png');p.x=-3;CR._.scStep(h,__t,0);h.cv.toDataURL('image/png')}");open('/tmp/art/tn_b.png','wb').write(base64.b64decode(u.split(',')[1]))
    u=await ev("A");open('/tmp/art/tn_a.png','wb').write(base64.b64decode(u.split(',')[1]))
    print(er,await ev("JSON.stringify([CR._.SC.m.g3.rbErr,CR._.SC.m.g3.bg&&CR._.SC.m.g3.bg.n,CR._.SC.cv.width])"));await b.close()
asyncio.run(main())

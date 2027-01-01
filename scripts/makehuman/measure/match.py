import asyncio,sys,re
from playwright.async_api import async_playwright
W,H,out=int(sys.argv[1]),int(sys.argv[2]),sys.argv[3]
base=open('/tmp/pb/mm.py').read();T=base.split('    T="""',1)[1].split('"""')[0];CAMS=eval('('+base.split("for n,cam in (")[1].split('):\n      await ev(cam)')[0]+')')
src=open('/tmp/pb/aud.py').read();INIT=src.split('INIT="""')[1].split('"""')[0].replace('907','915');lab=open('/tmp/pb/lab.py').read();MEN=lab.split('MEN="""')[1].split('const KEY')[0]
LM=open('/tmp/t2/light.js').read();MH=open('/tmp/pb/mh.js').read()
CT="""(()=>{let t=0,d=0;const gl=M.g3.gl,o=gl.drawElements;gl.drawElements=function(a,c,...r){t+=c/3;d++;return o.call(this,a,c,...r)};const k=M.g3.sk;let a=[0,0];const f=rbDraw;rbDraw=function(...x){const t0=t,d0=d;f(...x);a=[t-t0,d-d0]};g3Frame(performance.now());rbDraw=f;gl.drawElements=o;return 'men: triangles '+a[0]+', calls '+a[1]})()"""
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']);c=await b.new_context(viewport={'width':W,'height':H});pg=await c.new_page();pg.on('pageerror',lambda e:print('ERR',str(e)[:600]));pg.on('console',lambda m:print('LOG',m.text[:700]) if m.type=='error' and 'favicon' not in m.text and '404' not in m.text else None)
    await pg.add_init_script('/*SEED*/let __s=12345;Math.random=()=>{__s=(__s+0x6D2B79F5)|0;let t=Math.imul(__s^__s>>>15,1|__s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}')
    E=lambda s:pg.evaluate("s=>window.__ev(s)",s);ev=lambda s:E("(()=>{"+s+";return 1})()")
    await pg.goto('http://localhost:8125/base2.html');await pg.wait_for_function('!!window.__ev');await ev("localStorage.setItem('tk_md','1');localStorage.setItem('tekkers-still','1');dlyOk=()=>false");await E(INIT)
    await ev("ACT.mdCareer()");await pg.wait_for_timeout(500);await ev(MEN+"const K=CR._,w=K.C;w.mq=[];w.tel=[];K.pz=null;if(w.nt&&w.nt.sq)w.nt.sq.seen=1;const q=w.pl[w.me];q.lk={...K.lookOf(3),...MEN.a};K.render()");await pg.wait_for_timeout(500);await ev("ACT.crPlay?ACT.crPlay():document.querySelector('#cr .tkband').click()")
    await pg.wait_for_function("window.__ev('!!M')",timeout=60000)
    await ev(MEN+"const L=CR._.lookOf,s=M.pl.find(p=>P[p.id].cust);window.__s=s?s.side:0;const t=M.pl.filter(p=>p.side===window.__s&&p!==s&&p.slot>0);window.__m=[s,t[3],t[4]].map(p=>p&&p.id);['d','j'].forEach((k,i)=>{const p=t[3+i];P[p.id]={...P[p.id],cust:{...L(3),...MEN[k]}};p.look3=p.build=p._k=p._c=null;p.rv=(p.rv||0)+1})")
    await pg.wait_for_timeout(1500);await E("(()=>{"+LM.split("if(typeof module")[0]+MH+";return 1})()");await E("window.__mh.load()")
    await ev("ACT.pmGo();M.q=[];M.el.querySelector('.vs').classList.add('off');e2Start(0)");await pg.wait_for_timeout(9000)
    await ev("M.paused=1");await pg.wait_for_timeout(300)
    sel=sys.argv[4].split(',') if len(sys.argv)>4 else None
    for n,cam in (('match','const b=M.ball;M.pcam={e:[b.x*68*.6+34*.4,15.5,b.y*105+27],a:[b.x*68*.7+34*.3,.6,b.y*105-3],fov:30}'),)+tuple(c for c in CAMS if c[0]!='dark'):
      if sel and n not in sel:continue
      if cam:await ev(cam)
      for on in ((0,1)):
        await ev(f"window.__mh.on={on};window.__mh.lod={1 if on==2 else 'undefined'}")
        for _ in range(8 if cam else 3):await ev("g3Frame(performance.now())");await pg.wait_for_timeout(150)
        await ev("g3Frame(performance.now())");await pg.screenshot(path=f'/tmp/pb/{out}_{n}_{on}.png',timeout=150000);print(out,n,'nya' if on==1 else 'nya, mellan' if on else 'dagens',await E(T),'|',await E(CT),flush=True)
    await b.close()
asyncio.run(main())

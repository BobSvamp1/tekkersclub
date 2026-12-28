import asyncio,sys,os
from playwright.async_api import async_playwright
# lab.shot.py out cam lt off old [w h]
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(args=['--enable-unsafe-webgpu','--use-webgpu-adapter=swiftshader','--enable-features=Vulkan'])
    W,H=int(os.environ.get('W',1280)),int(os.environ.get('H',720));pg=await b.new_page(viewport={'width':W,'height':H})
    pg.on('console',lambda m:print(m.type,m.text[:1200]) if m.type in('error','warning') else None);pg.on('pageerror',lambda e:print('PE',str(e)[:500]))
    first=1
    for a in sys.argv[1:]:
      o,cam,lt,off,old=a.split(':')
      if first:
        await pg.goto('http://127.0.0.1:8126/index.html?man=1&q=2');
        for i in range(90):
          await pg.wait_for_timeout(1000)
          if await pg.evaluate("LAB.EX.ready||(LAB.EX.err||[]).length||(!document.querySelector('#msg').hidden&&document.querySelector('#msg b').textContent!=='Laddar matchen')"):break
        print(await pg.evaluate("[LAB.EX.ready,LAB.EX.gpu,document.querySelector('#mt').textContent].join(' | ')"));first=0;await pg.evaluate("document.body.classList.add('hide')")
      await pg.evaluate(f"(()=>{{const S=LAB.S;S.cam={cam};S.lt='{lt}';for(const k in S.on)S.on[k]=!'{off}'.split(',').includes(k);S.old={old}==1;S.play=false;LAB.EX.setClock({os.environ.get('CK','6')})}})()")
      r=await pg.evaluate("(async()=>{const t=performance.now(),u=await LAB.EX.shot(5000);return [Math.round(performance.now()-t),(LAB.EX.err||[]).slice(0,3).map(s=>s.slice(0,600)),u]})()");print(o,r[:2])
      import base64;open(o,'wb').write(base64.b64decode(r[2].split(',')[1]))
    await b.close()
asyncio.run(main())

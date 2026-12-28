# captures one whole frame of the real match renderer (every mesh, texture, uniform) + a loop of bone matrices
import os,sys,json,base64
os.environ['PG']='cap.html'
src=open('/tmp/art/film5.py').read();i=src.index("DIR=r");exec(src[:i])
s=open('/tmp/t2/c.html').read();a="const vis=p=>{";assert s.count(a)==1;open('/tmp/t2/cap.html','w').write(s.replace(a,a+"if(window.__all)return true;").replace("r.lod=r.hpx>330?0:r.hpx>125?1:2","r.lod=window.__all?0:r.hpx>330?0:r.hpx>125?1:2"))
TOD,WX,SEED,ADV=sys.argv[1],sys.argv[2],int(sys.argv[3]),int(sys.argv[4]);OUT='/tmp/cap/'+sys.argv[5];os.makedirs(OUT,exist_ok=True)
HOOK=r"""(()=>{const P=WebGL2RenderingContext.prototype,w=(n,f)=>{const o=P[n];P[n]=function(...a){const r=o.apply(this,a);f(this,a,r);return r}};let id=1;const ID=o=>o?(o._id||(o._id=id++)):0;window.GO={B:new Map(),V:new Map(),P:new Map(),T:new Map()};
 const S=g=>g._s||(g._s={ab:null,eb0:null,vao:{_a:{},_e:null},pr:null,au:0,tx:{},bl:false});
 w('bindBuffer',(g,[t,b])=>{const s=S(g);if(t===g.ARRAY_BUFFER)s.ab=b;else if(t===g.ELEMENT_ARRAY_BUFFER)s.vao._e=b});
 w('bindVertexArray',(g,[v])=>{const s=S(g);s.vao=v||(s.v0=s.v0||{_a:{},_e:null});if(!s.vao._a)s.vao._a={}});
 const cp=d=>d==null||typeof d==='number'?null:new Uint8Array(d.buffer?d.buffer.slice(d.byteOffset,d.byteOffset+d.byteLength):d.slice(0));
 w('bufferData',(g,[t,d])=>{const s=S(g),b=t===g.ARRAY_BUFFER?s.ab:t===g.ELEMENT_ARRAY_BUFFER?s.vao._e:null;if(b)b._d=cp(d)});
 w('bufferSubData',(g,[t,o,d])=>{const s=S(g),b=t===g.ARRAY_BUFFER?s.ab:s.vao._e;if(b&&b._d)b._d.set(cp(d),o)});
 w('vertexAttribPointer',(g,[l,n,t,z,st,o])=>{const s=S(g);s.vao._a[l]={...s.vao._a[l],b:s.ab,n,t,z:z?1:0,st,o,i:0}});w('vertexAttribIPointer',(g,[l,n,t,st,o])=>{const s=S(g);s.vao._a[l]={...s.vao._a[l],b:s.ab,n,t,z:0,st,o,i:1}});
 w('vertexAttribDivisor',(g,[l,d])=>{const s=S(g);s.vao._a[l]={...s.vao._a[l],d}});
 w('shaderSource',(g,[sh,src])=>{sh._src=src});w('attachShader',(g,[p,s])=>{(p._sh=p._sh||[]).push(s._src)});w('useProgram',(g,[p])=>{S(g).pr=p});
 w('getUniformLocation',(g,[p,n],r)=>{if(r){r._n=n.replace('[0]','');r._p=p}});
 for(const n of['1f','2f','3f','4f','1i'])w('uniform'+n,(g,[l,...v])=>{if(l){(l._p._u=l._p._u||{})[l._n]=v}});for(const n of['1fv','2fv','3fv','4fv'])w('uniform'+n,(g,[l,v])=>{if(l){(l._p._u=l._p._u||{})[l._n]=Array.from(v)}});
 w('uniformMatrix4fv',(g,[l,t,v])=>{if(l){(l._p._u=l._p._u||{})[l._n]=Array.from(v)}});
 w('activeTexture',(g,[u])=>{S(g).au=u-g.TEXTURE0});w('bindTexture',(g,[t,x])=>{const s=S(g);s.tx[s.au]=x;if(x)x._t=t});w('texImage2D',(g,a)=>{const s=S(g),x=s.tx[s.au];if(!x||a[1])return;if(a.length>=9){x._w=a[3];x._h=a[4]}else{const i=a[5];x._w=i.width||i.naturalWidth;x._h=i.height||i.naturalHeight}});
 w('texStorage3D',(g,[t,l,f,W,H,D])=>{const s=S(g),x=s.tx[s.au];x._w=W;x._h=H;x._d3=D});w('texStorage2D',(g,[t,l,f,W,H])=>{const s=S(g),x=s.tx[s.au];x._w=W;x._h=H});
 w('enable',(g,[c])=>{if(c===g.BLEND)S(g).bl=true});w('disable',(g,[c])=>{if(c===g.BLEND)S(g).bl=false});
 const dr=(g,n,off,inst)=>{const C=window.CAP;if(!C)return;const s=S(g),p=s.pr,v=s.vao,u={};for(const k in p._u)u[k]=p._u[k];GO.g=g;const all=p._sh.join('');const kind=all.includes('uB[165]')?'rb':all.includes('uAw')?'fan':all.includes('uZen')?'sky':all.includes('uS[96]')?'sh':all.includes('uBs[12]')?'bg':/#define GROUND/.test(all)?'ground':/#define BALL/.test(all)?'ball':/#define INST/.test(all)?'inst':'m';
  const T={};for(const k in s.tx)if(s.tx[k]){T[k]=ID(s.tx[k]);GO.T.set(T[k],s.tx[k])}const at={};for(const k in v._a){const a=v._a[k];if(!a||!a.b)continue;at[k]={b:ID(a.b),n:a.n,t:a.t,z:a.z,st:a.st,o:a.o,i:a.i,d:a.d||0};GO.B.set(ID(a.b),a.b)}GO.B.set(ID(v._e),v._e);C.push({kind,n,off,inst,u,T,at,e:ID(v._e),bl:s.bl})};
 w('drawElements',(g,[m,n,t,o])=>dr(g,n,o,0));w('drawElementsInstanced',(g,[m,n,t,o,i])=>dr(g,n,o,i));
 window.b64=u=>{let s='';for(let i=0;i<u.length;i+=32768)s+=String.fromCharCode.apply(null,u.subarray(i,i+32768));return btoa(s)};
 window.texOut=async(id)=>{const g=GO.g,x=GO.T.get(id),W=x._w,H=x._h,L=x._d3||1,out=[];for(let l=0;l<L;l++){const f=g.createFramebuffer();g.bindFramebuffer(g.FRAMEBUFFER,f);if(x._d3)g.framebufferTextureLayer(g.FRAMEBUFFER,g.COLOR_ATTACHMENT0,x,0,l);else g.framebufferTexture2D(g.FRAMEBUFFER,g.COLOR_ATTACHMENT0,g.TEXTURE_2D,x,0);const b=new Uint8Array(W*H*4);g.readPixels(0,0,W,H,g.RGBA,g.UNSIGNED_BYTE,b);g.bindFramebuffer(g.FRAMEBUFFER,null);out.push(b64(b))}return{W,H,L,out}}})()"""
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    nc=b.new_context
    async def ctx(**k):
      c=await nc(**k);await c.add_init_script(HOOK);return c
    b.new_context=ctx
    pg,ev=await start(b,SEED,0);pg.on('pageerror',lambda e:print('ERR',str(e)[:300]))
    await pg.wait_for_timeout(4000)
    await ev(f"M.wx='{WX}';M.tod='{TOD}';0")
    await ev(f"adv({ADV});botStep=function(){{}};0")
    # draw now
    await ev("(()=>{const f=M.g3;if(f){const e=f.gl.getExtension('WEBGL_lose_context')}g3Frame=__g3;0})()")
    for k in range(3):await ev("__step(16);0");await pg.wait_for_timeout(1500)
    print(await ev("[M.g3?1:0,M.g3.W.key,!!M.g3.fan,M.e2.dead&&M.e2.dead.k,M.ball.x,M.ball.y].join()"))
    await pg.screenshot(path=OUT+'/shot.png')
    await ev("window.__all=1;__step(1);window.CAP=[];__step(8);window.C0=CAP;window.CAP=null;0")
    C=json.loads(await ev("JSON.stringify(C0)"));from collections import Counter;print(Counter(d['kind'] for d in C))
    # the loop
    fr=[]
    for f in range(int(os.environ.get('LOOP','60'))):
      await ev("__step(1000/30-.01);0") if 0 else None
      fr.append(json.loads(await ev("(()=>{window.CAP=[];__step(1000/30);const c=CAP;window.CAP=null;return JSON.stringify({rb:c.filter(d=>d.kind==='rb'&&d.u.uK[0]===0).map(d=>d.u.uB),ball:(c.find(d=>d.kind==='ball')||{u:{}}).u.uM,vp:c[0]&&c.find(d=>d.kind==='ground').u.uVP,eye:c.find(d=>d.kind==='ground').u.uEye})})()")))
    json.dump(fr,open(OUT+'/loop.json','w'));print('loop',len(fr),[len(x['rb']) for x in fr][:3],set(len(x['rb']) for x in fr))
    json.dump(C,open(OUT+'/draws.json','w'))
    B=json.loads(await ev("JSON.stringify([...GO.B.keys()])"))
    used={a['b'] for d in C for a in d['at'].values()}|{d['e'] for d in C}
    for k in used:
      d=await ev(f"b64(GO.B.get({k})._d)");open(f'{OUT}/b{k}.bin','wb').write(base64.b64decode(d))
    T={t for d in C for t in d['T'].values()};meta={}
    for t in T:
      try:
        o=await pg.evaluate(f"()=>texOut({t})");meta[t]=[o['W'],o['H'],o['L']]
        for l,x in enumerate(o['out']):open(f'{OUT}/t{t}_{l}.raw','wb').write(base64.b64decode(x))
      except Exception as e:print('tex',t,str(e)[:120])
    json.dump(meta,open(OUT+'/tex.json','w'));print(meta)
    await b.close()
asyncio.run(main())

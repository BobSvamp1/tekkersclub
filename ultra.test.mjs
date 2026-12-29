import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {client} from './tools/lab/lab.mjs';

const moduleSource=readFileSync(new URL('./public/ultra.js',import.meta.url),'utf8');

test('Ultra works before kick-off, is opt-in and bypassed on context recovery',()=>{
  const run=client();
  run(moduleSource);
  const found=run(`(()=>{
    window.setup(714);M.e2=null;
    const gl=new Proxy({}, {get(target,k){
      if(k in target)return target[k];
      if(k==='_ultra'||k==='_cut')return undefined;
      if(k==='isContextLost')return ()=>false;
      if(k==='createTexture')return ()=>{throw Error('ready')};
      if(k==='getProgramParameter')return (p,key)=>key===1?0:true;
      if(k==='ACTIVE_UNIFORMS')return 1;
      if(k==='getContextAttributes')return ()=>({antialias:true});
      return ()=>true;
    }});
    const result=[];
    // Stop after shader setup. No GPU or downloaded assets needed.
    for(const [mode,safe] of [['auto',false],['high',false],['smooth',false],['ultra',true],['ultra',false]]){
      GFX.v=mode;delete gl._ultra;
      try{g3New({getContext:()=>gl},safe)}catch(e){if(e.message!=='ready')throw e}
      result.push(!!gl._ultra);
    }
    return result;
  })()`);
  assert.deepEqual(found,[false,false,false,false,true]);
});

test('Ultra reuses targets, releases resized targets and stops on incomplete framebuffers',()=>{
  const win={};
  new Function('window',moduleSource)(win);
  let allocations=0,released=0,bound,ok=true;
  const gl=new Proxy({
    createFramebuffer(){allocations++;return {}},
    createTexture(){return {}},
    deleteTexture(){released++},
    bindFramebuffer(_,fb){bound=fb},
    FRAMEBUFFER_COMPLETE:1,
    checkFramebufferStatus(){return ok?1:0}
  },{get:(t,k)=>t[k]??(()=>{})});
  const fx=win.TKUltra.create(gl,()=>({p:{},U:{}}),[12,14]);
  assert.equal(fx.begin(800,450),true);
  assert.equal(fx.begin(800,450),true);
  assert.equal(allocations,1);
  assert.equal(fx.begin(450,800),true);
  assert.equal(released,2);
  ok=false;
  assert.equal(fx.begin(320,180),false);
  assert.equal(bound,null);
  assert.equal(fx.begin(320,180),false);
  assert.equal(allocations,3);
  assert.equal(released,6);
});

test('depth reconstruction matches both the broadcast clip plane and standard perspective',()=>{
  const run=client();
  for(const oblique of [false,true]){
    const errors=run(`(()=>{
      const eye=[90,30,52.5],view=g3Look(eye,[34,0,52.5],[0,1,0]);
      const p=g3Persp(.7,1.6,2,320);
      if(${oblique})g3Cut(p,view,eye,74.2);
      return [[34,0,52.5],[62,1,46],[9,0,56]].map(point=>{
        const [x,y,z]=g3Pt(view,...point);
        const ndc=(p[2]*x+p[6]*y+p[10]*z+p[14])/-z;
        const reconstructed=p[14]/(ndc-(p[2]*x/-z+p[6]*y/-z-p[10]));
        return Math.abs(reconstructed+z);
      });
    })()`);
    for(const error of errors)assert.ok(error<.001);
  }
});

test('guest preview is limited to loopback on the local static server',()=>{
  const html=readFileSync(new URL('./public/index.html',import.meta.url),'utf8');
  const mode=html.match(/const localDev=.*?;[\s\S]*?const localPreview=.*?;/)[0];
  const boot=html.match(/if\(!AC.token[^\n]*gateShow\(\);mdBoot\(\);/)[0];
  const check=new Function('location','AC','gateShow','mdBoot',mode+'\n'+boot);
  for(const [hostname,port,gate] of [['localhost','8080',false],['127.0.0.1','8080',false],['localhost','8787',true],['test.tekkersclub.com','8080',true],['tekkersclub.com','',true]]){
    const calls=[];
    check({hostname,port},{},()=>calls.push('login'),()=>calls.push('boot'));
    assert.deepEqual(calls,gate?['login','boot']:['boot']);
  }
});

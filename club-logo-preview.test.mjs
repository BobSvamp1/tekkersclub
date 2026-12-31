/* Regression: locally imported badges must appear before a career starts, in its editor, and in the active career without cross-database leaks. */
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {webcrypto} from 'node:crypto';
const script=readFileSync(new URL('./public/index.html',import.meta.url),'utf8').split('<script>')[1].split('</script>')[0];
function client(seed){
 const noop=()=>{},store=new Map();
 const node=new Proxy(function(){},{get(_,k){if(k===Symbol.toPrimitive)return()=>0;if(k==='getContext')return t=>t==='webgl2'?null:node;if(k==='querySelectorAll')return()=>[];if(k==='contains'||k==='matches')return()=>false;return node},set(){return true},apply(){return node},construct(){return node}});
 const editor={innerHTML:'',querySelector:()=>null};const doc={documentElement:node,body:node,head:node,createElement:()=>node,querySelector:s=>s.includes('.sh.in')?null:node,querySelectorAll:()=>[],getElementById:id=>id==='dbe'?editor:null,addEventListener:noop};
 const ctx={Image:class{set src(s){this._src=s;queueMicrotask(()=>this.onload&&this.onload())}},sent:[],document:doc,navigator:{userAgent:''},location:{search:'',hostname:'test.invalid',reload:noop},localStorage:{getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,v),removeItem:k=>store.delete(k)},sessionStorage:{getItem:()=>null,setItem:noop},matchMedia:node,requestAnimationFrame:noop,addEventListener:noop,ResizeObserver:node,MutationObserver:node,URLSearchParams,performance,crypto:webcrypto,setInterval:noop,setTimeout:()=>0,clearTimeout:noop,clearInterval:noop,TextEncoder,innerWidth:390,innerHeight:844,devicePixelRatio:1,history:node,console};
 ctx.fetch=(u,o)=>{ctx.sent.push([String(u),o&&o.method||'GET',o&&o.body||'']);return Promise.resolve({ok:true,status:200,json:async()=>({}),headers:{get:()=>null}})};
 ctx.window=ctx;ctx.Math=Object.create(Math);if(seed)ctx.Date=class extends Date{static now(){return 17e11}};if(seed)ctx.Math.random=()=>{seed=(seed*1103515245+12345)&0x7fffffff;return seed/0x7fffffff};const end=script.lastIndexOf('ntLoad();');
 new Function(...Object.keys(ctx),script.slice(0,end).replace('/* for the tests and the studio */_:{' ,`/* for the tests and the studio */_:{dxPreview,dxLogo,anyList,pickClubHTML,deDraw,deClub,crest: c=>crest(c),get preview(){return C0},draftSetup(d){root={querySelector:()=>null,dataset:{},innerHTML:''};draft={...start(),sd:9,f:'Test',l:'Player',fc:4,cn:0,dbo:d};},get draft(){return draft},set editor(d){DE={db:d,v:'db',q:'',n:d.countries[0].id}},`)+'\nwindow.runTest=source=>eval(source);\n'+script.slice(end).replace('ntLoad();','').replace('if(!AC.token)gateShow();mdBoot();',''))(...Object.values(ctx));ctx.runTest.sent=ctx.sent;ctx.runTest.seed=v=>{seed=v};return ctx.runTest}
const run=client();run(`S.snd=0;globalThis.K=CR._`);
const J=s=>JSON.parse(run(`JSON.stringify((()=>{${s}})())`)),A=async s=>JSON.parse(await run(`(async()=>JSON.stringify(await (async()=>{${s}})()))()`));

test('imported badges appear on the club selection screen before a career starts and remain isolated by database',async()=>{
 const q=await A(`const d=structuredClone(K.dbOfficial()),old=structuredClone(d);d.id='logo-preview-db';old.id='logo-old-db';const id=d.clubs[0].id;
 const make=async (id,key)=>{await K.DBS.put('assets',key,{buf:new Uint8Array([137,80,78,71]).buffer,type:'image/png'});await K.DBS.put('packs',id+':logos',{id:id+':logos',files:{[d.clubs[0].id]:key}})};
 await make(old.id,'old-logo');await make(d.id,'new-logo');const w=K.dbWorld(old,0,9);K.C=w;await K.dxLoad(w);
 K.draftSetup(d);await K.suOffers(K.draft);const preview=K.preview,previewUrl=K.crest({id,bd:'new-logo',c1:'#123456',c2:'#abcdef'}),oldUrl=K.crest(w.cl[0]);K.draft.any=1;const list=K.anyList(),picked=K.pickClubHTML();
 const oldStillActive=K.C===w&&K.dxLogo(id)==='old-logo';K.editor=d;await K.deDraw();const editorBadge=K.crest(K.deClub(d.clubs[0]));return {preview:preview.db.id,oldStillActive,hasPreview:list.includes(previewUrl)&&picked.includes(previewUrl),editor:editorBadge===previewUrl,oldDiffers:oldUrl!==previewUrl,activeAfterEditor:K.dxLogo(id)==='old-logo'}`);
 assert.deepEqual(q,{preview:'logo-preview-db',oldStillActive:true,hasPreview:true,editor:true,oldDiffers:true,activeAfterEditor:true});
});

// The movement lab: plays the same situations through the real match code and measures what the eye complains about.
//   node tools/lab/lab.mjs [path/to/index.html]         prints one table
// foot slide: how fast a boot that stands on the grass moves over it. pops: frames where a limb jumps. overlap: two men inside each other.
import {readFileSync} from 'node:fs';
import {webcrypto} from 'node:crypto';
const ROOT=new URL('../../',import.meta.url),file=process.argv[2]||new URL('public/index.html',ROOT),only=process.argv[3];
const script=readFileSync(file,'utf8').split('<script>')[1].split('</script>')[0];
let bin;
export function client(){
  const noop=()=>{},node=new Proxy(function(){},{get(_,k){if(k===Symbol.toPrimitive)return()=>0;if(k==='getContext')return t=>t==='webgl2'?null:node;if(k==='querySelectorAll')return()=>[];if(k==='contains'||k==='matches')return()=>false;return node},apply(){return node},construct(){return node}});
  const doc={hidden:false,documentElement:node,body:node,createElement:()=>node,querySelector:s=>s.includes('.sh.in')?null:node,querySelectorAll:()=>[],getElementById:()=>null,addEventListener:noop,removeEventListener:noop};
  const ctx={document:doc,navigator:{userAgent:''},location:{search:'',hostname:'test.invalid',reload:noop},localStorage:{getItem:()=>null,setItem:noop,removeItem:noop},matchMedia:node,requestAnimationFrame:noop,cancelAnimationFrame:noop,addEventListener:noop,ResizeObserver:node,MutationObserver:node,URLSearchParams,performance,crypto:webcrypto,setInterval:noop,clearInterval:noop,setTimeout:noop,clearTimeout:noop,fetch:()=>new Promise(noop),innerWidth:390,innerHeight:844,devicePixelRatio:1,history:node,console:{...console,warn:noop},CLM:noop};
  ctx.window=ctx;ctx.Math=Object.create(Math);const end=script.lastIndexOf('ntLoad();');
  new Function(...Object.keys(ctx),script.slice(0,end)+'\nwindow.runTest=s=>eval(s);\n'+script.slice(end))(...Object.values(ctx));
  bin??=readFileSync(process.env.MOVES||new URL('public'+ctx.runTest('MOVES_URL'),ROOT)).toString('base64');
  ctx.runTest(`S.snd=0;endMatch=()=>{M.over=1};window.setup=(seed,l=76,r=76)=>{Math.random=_rng=mulberry(seed);startMatch(aiTeam(CLUBS[0],l),aiTeam(CLUBS[1],r),{title:'lab'},()=>({mode:'none',c:0,n:''}));M.paused=0;M.noKM=1;M.speed=1;M.q.at(-1).fn();M.min=20};window.pad=()=>({jx:0,jy:0,me:null,press:null,mode:'att'});{const s='${bin}',b=Uint8Array.from(atob(s),c=>c.charCodeAt(0));mvParse(b.buffer)}`);
  return ctx.runTest;
}
const LIB=readFileSync(new URL('tools/lab/probe.js',ROOT),'utf8');
if(process.argv[1]&&process.argv[1].endsWith('lab.mjs')){
  const run=client();run(LIB);
  const L=(only?[only]:['moves','match']);
  if(L.includes('moves')){const r=JSON.parse(run('window.labMoves()'));console.log('situation'.padEnd(26)+'slide m/s  sliding%  into grass  pops  head jerk');for(const k in r)console.log(k.padEnd(26)+[r[k].slide.toFixed(2).padStart(9),(r[k].bad*100).toFixed(0).padStart(9),(r[k].low*100).toFixed(1).padStart(9)+'cm',String(r[k].pops).padStart(5),r[k].jerk.toFixed(3).padStart(10)].join(' '))}
  if(L.includes('match')){const r=JSON.parse(run('window.labMatch(+'+(process.env.N||6)+')'));for(const k in r)console.log(k.padEnd(34)+r[k])}
}

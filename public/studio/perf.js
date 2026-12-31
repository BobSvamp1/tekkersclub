/* Prestanda: the same match, the same pictures, the same cameras, every time. Measures what a picture costs on this device.
   Opened with ?studio=prestanda. Every picture is drawn from a match that is played by itself from the same dice, on a clock of its own, so two versions of the game or two
   computers can be laid beside each other. Nothing here is a guess: what the browser does not tell is left out ("saknas") */
import {makeBench,READY} from './gameplay/bench.js';
export const PERFV=1;
export const PLACES=[
 {id:'dag',n:'Dag, matchkamera',wx:'dry',tod:'day'},
 {id:'kvall',n:'Kväll, matchkamera',wx:'dry',tod:'night'},
 {id:'regn',n:'Regn, matchkamera',wx:'rain',tod:'day'},
 {id:'nara',n:'Närbild på bollhållaren',wx:'dry',tod:'day',near:1}];
const DT=1000/60;
const pct=(a,p)=>{const s=[...a].sort((x,y)=>x-y);return s[Math.min(s.length-1,Math.max(0,Math.ceil(s.length*p)-1))]},mean=a=>a.reduce((x,y)=>x+y,0)/Math.max(1,a.length);
/* the mean of the slowest one in a hundred */
const worst=a=>{const s=[...a].sort((x,y)=>y-x);return mean(s.slice(0,Math.max(1,Math.round(s.length/100))))};
const rest=ms=>new Promise(r=>setTimeout(r,ms)),paint=()=>new Promise(r=>requestAnimationFrame(r));
const heap=()=>performance.memory?performance.memory.usedJSHeapSize/1048576:null;
/* what goes to the graphics card in one picture: the calls are counted while it is drawn once more, never while the clock runs */
export function countCalls(gl,draw){const c={draw:0,tri:0,inst:0,program:0,texture:0,vao:0,uniform:0,upload:0,uploadKB:0,state:0,gen:0,all:0},own=[];
 const wrap=(k,f)=>{const o=gl[k];gl[k]=function(...a){c.all++;f&&f(a);return o.apply(gl,a)};own.push(k)},P=gl.TRIANGLES;
 for(const k in gl){if(typeof gl[k]!=='function'||/^(get|is|create|delete)/.test(k))continue;
  if(k==='drawElements')wrap(k,a=>{c.draw++;if(a[0]===P)c.tri+=a[1]/3});else if(k==='drawElementsInstanced')wrap(k,a=>{c.draw++;c.inst+=a[4];c.tri+=a[1]/3*a[4]});else if(k==='drawArrays')wrap(k,a=>{c.draw++;c.tri+=a[2]/3});else if(k==='drawArraysInstanced')wrap(k,a=>{c.draw++;c.inst+=a[3];c.tri+=a[2]/3*a[3]});
  else if(k==='useProgram')wrap(k,()=>c.program++);else if(k==='bindTexture')wrap(k,()=>c.texture++);else if(k==='bindVertexArray')wrap(k,()=>c.vao++);else if(/^uniform/.test(k))wrap(k,()=>c.uniform++);
  else if(/^(bufferSubData|bufferData|texSubImage|texImage)/.test(k))wrap(k,a=>{c.upload++;const d=a.find(v=>v&&v.byteLength);if(d)c.uploadKB+=d.byteLength/1024});else if(k==='generateMipmap')wrap(k,()=>c.gen++);else if(/^(enable|disable|blendFunc|depthMask|cullFace|colorMask)$/.test(k))wrap(k,()=>c.state++);else wrap(k)}
 try{draw()}finally{for(const k of own)delete gl[k]}return c}
/* the time the card itself spends, where the browser is allowed to say it */
function cardClock(gl){const x=gl.getExtension('EXT_disjoint_timer_query_webgl2');if(!x)return null;const Q=[],out=[];let q=null;
 return{out,begin(){q=gl.createQuery();gl.beginQuery(x.TIME_ELAPSED_EXT,q)},end(){gl.endQuery(x.TIME_ELAPSED_EXT);Q.push(q);this.read()},read(){while(Q.length&&gl.getQueryParameter(Q[0],gl.QUERY_RESULT_AVAILABLE)){const a=Q.shift();if(!gl.getParameter(x.GPU_DISJOINT_EXT))out.push(gl.getQueryParameter(a,gl.QUERY_RESULT)/1e6);gl.deleteQuery(a)}},left:()=>Q.length}}
export function makePerf(api){
 const G=api.labAPI(),px=new Uint8Array(4);let B=null,stop=0;
 const T={async open(o={}){const t0=performance.now();if(B)B.close();else B=makeBench(G);B.open(o);const M=G.M;M.lab.skip=()=>true;/* the game's own loop rests: the pictures are asked for here */
   let n=0;while(!M.g3||!M.g3.rdy){if(M.g3)G.menOk(performance.now());await rest(5);if(++n>12000)throw Error('Spelarna kom aldrig')}
   const g=M.g3;g.gl.readPixels(0,0,1,1,g.gl.RGBA,g.gl.UNSIGNED_BYTE,px);const ready=performance.now()-t0;
   /* everybody has his own face before anything is measured, or the first pictures would have fewer men in them */
   B.load({...READY[READY.length-1],ctl:'none',seed:4711,wx:o.wx||'dry'});B.pause(0);for(let i=0;i<600&&!(G.dressed()&&g.fan);i++){g.noAuto=1;M.lab.eye=()=>({e:[90,40,52],a:[34,0,52],fov:62});G.g3Frame(1e6-1e4+i);await rest(20)}M.lab.eye=null;return ready},
  /* one picture: the match a sixtieth on, the camera, the buttons, the drawing. now is the clock of the run, not the one on the wall */
  step(now,near){const M=G.M,g=M.g3;const a=performance.now();if(M.shotP)M.shotP=0;G.e2Tick(DT,now);const b=performance.now();G.camStep(DT);G.e2Show(M.e2,1);G.hudSync(now);g.last=now-DT;g.ft=8;if(near)M.lab.eye=T.eye;else M.lab.eye=null;const c=performance.now();G.g3Frame(now);const d=performance.now();G.e2Show(M.e2,0);return[b-a,c-b,d-c]},
  eye(){const M=G.M,b=M.ball,x=b.x*68,z=b.y*105;return{e:[x+5,2.2,z+7],a:[x,1,z],fov:30}},
  /* a place, from the first picture. sync: wait for the card after each picture, so that the time is the whole cost and not what fits between two screen refreshes */
  async run(P,{frames=900,warm=150,sync=1,show=()=>{},count=1}={}){stop=0;const M=G.M,g=M.g3,gl=g.gl;g.noAuto=1;B.load({...READY[READY.length-1],ctl:'none',seed:4711,wx:P.wx});B.pause(0);const card=cardClock(gl);let now=1e6;const R={sim:[],rest:[],draw:[],all:[]},r0=Math.random;Math.random=G.mulberry(99);
   try{for(let i=0;i<warm+frames&&!stop;i++){now+=DT;const on=i>=warm,q=performance.now();if(on&&card)card.begin();const t=T.step(now,P.near);if(on&&card)card.end();if(sync)gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px);const w=performance.now()-q;
     if(on){R.sim.push(t[0]);R.rest.push(t[1]);R.draw.push(t[2]);R.all.push(w)}if(i%30===0){show(i/(warm+frames));await paint()}}
    if(card)for(let i=0;i<40&&card.left();i++){await paint();card.read()}
    const cpu=R.sim.map((v,i)=>v+R.rest[i]+R.draw[i]),o={id:P.id,frames:R.all.length,cpu:mean(cpu),cpu99:pct(cpu,.99),sim:mean(R.sim),simMax:Math.max(...R.sim),draw:mean(R.draw),rest:mean(R.rest),all:mean(R.all),fps:1000/mean(R.all),low:1000/worst(R.all),p99:pct(R.all,.99),gpu:card&&card.out.length>frames*.5?mean(card.out):null,heap:heap(),W:g.cv.width,H:g.cv.height,print:B.print()};
    if(count){now+=DT;o.calls=countCalls(gl,()=>T.step(now,P.near))}return o}finally{Math.random=r0;B.pause(1)}},
  /* the way it runs in a match: as often as the screen asks. Hiccups show here */
  async live(P,secs=20,show=()=>{}){const M=G.M,g=M.g3;stop=0;g.noAuto=1;B.load({...READY[READY.length-1],ctl:'none',seed:4711,wx:P.wx});B.pause(0);const D=[];let now=1e6,last=await paint();const t0=last;while(last-t0<secs*1000&&!stop){now+=DT;const t=await paint(),d=t-last;last=t;const k=Math.min(50,d);const M=G.M;G.e2Tick(k,now);G.camStep(k);G.e2Show(M.e2,1);G.hudSync(now);g.last=now-k;G.g3Frame(now);G.e2Show(M.e2,0);if(t-t0>1500)D.push(d);if(D.length%30===0)show((last-t0)/secs/1000)}B.pause(1);return{fps:1000/mean(D),low:1000/worst(D),over:D.filter(v=>v>mean(D)*1.6).length,n:D.length}},
  stop(){stop=1},close(){if(B)B.close();B=null},get G(){return G},get bench(){return B}};return T}
const css=`.tkp{position:fixed;inset:0;z-index:2147483000;overflow:auto;background:#0a0e19;color:#e9edf6;font:500 15px/1.45 var(--bd)}.tkp header{display:flex;align-items:center;gap:10px;padding:0 12px;border-bottom:1px solid #232b40;overflow-x:auto}.tkp main{max-width:980px;margin:0 auto;padding:22px 16px 60px}.tkp h1{font:800 30px/1.1 var(--hd);margin:0 0 6px}.tkp p{margin:0 0 14px;max-width:66ch;color:#b6c0d8}.tkp button{font:700 17px/1 var(--hd);min-height:44px;padding:0 18px;border:0;border-radius:6px;background:#ffc83d;color:#10141f;cursor:pointer;margin:0 8px 8px 0}.tkp button.b{background:#232c44;color:#fff}.tkp button:disabled{opacity:.45;cursor:default}.tkp progress{width:100%;height:8px;accent-color:#ffc83d}.tkp .w{overflow-x:auto;margin:18px 0}.tkp table{border-collapse:collapse;width:100%;font-variant-numeric:tabular-nums}.tkp th,.tkp td{text-align:right;padding:8px 10px;border-bottom:1px solid #232b40;white-space:nowrap}.tkp th:first-child,.tkp td:first-child{text-align:left}.tkp th{color:#93a0bf;font-weight:600}.tkp small{color:#93a0bf}.tkps{position:fixed;left:12px;bottom:12px;z-index:2147483001;background:#0a0e19;color:#fff;padding:8px 12px;font:600 15px var(--bd)}`;
const f=(v,d=1)=>v==null||!Number.isFinite(v)?'saknas':v.toFixed(d);
export async function start(api){const st=document.createElement('style');st.textContent=css;document.head.append(st);const T=makePerf(api),el=document.createElement('div');el.className='tkp';document.body.append(el);window.tkPerf=T;
 let last=null,KEY='tk-perf-1',old=null;try{old=JSON.parse(localStorage.getItem(KEY))}catch(e){}
 const card=()=>{const gl=api.M&&api.M.g3&&api.M.g3.gl;if(!gl)return'';const x=gl.getExtension('WEBGL_debug_renderer_info');return String(gl.getParameter(x?x.UNMASKED_RENDERER_WEBGL:gl.RENDERER))};
 const table=(R,O)=>{const row=(n,k,d,g=1)=>`<tr><td>${n}</td>${R.places.map((p,i)=>{const v=k(p),o=O&&O.places[i]&&k(O.places[i]);return`<td>${f(v,d)}${o!=null&&Number.isFinite(o)&&v!=null?` <small>(${f(o,d)})</small>`:''}</td>`}).join('')}</tr>`;
  return`<div class="w"><table><thead><tr><th></th>${R.places.map(p=>`<th>${p.n}</th>`).join('')}</tr></thead><tbody>${row('FPS utan skärmens tak',p=>p.fps)}${row('1 % lägsta',p=>p.low)}${row('CPU per bild, ms',p=>p.cpu,2)}${row('därav matchmotor, ms',p=>p.sim,2)}${row('GPU per bild, ms',p=>p.gpu,2)}${row('Hela bilden, ms',p=>p.all,2)}${row('Draw calls',p=>p.calls.draw,0)}${row('Trianglar, tusen',p=>p.calls.tri/1000,0)}${row('Anrop till grafiken',p=>p.calls.all,0)}${row('Minne (JavaScript), MB',p=>p.heap,0)}${row('Match redo, sekunder',p=>p.ready/1000,1)}</tbody></table></div><p><small>${R.card}. ${R.places[0].W} × ${R.places[0].H} bildpunkter. ${navigator.userAgent}</small></p>${O?'<p><small>Inom parentes: mätningen du sparade.</small></p>':''}${R.live?`<p>I skärmens takt: ${f(R.live.fps)} FPS, 1 % lägsta ${f(R.live.low)}, ${R.live.over} hack på ${R.live.n} bilder.</p>`:''}`};
 const draw=(m='')=>{el.innerHTML=`<header>${api.nav()}</header><main><h1>Prestanda</h1><p>Spelar samma match med samma kameror varje gång och mäter vad varje bild kostar på din dator. Stäng andra flikar och låt fönstret vara lika stort varje gång. Det tar ungefär två minuter.</p><button data-r>Mät</button><button class="b" data-s ${last?'':'disabled'}>Spara som jämförelse</button><button class="b" data-c ${last?'':'disabled'}>Kopiera resultat</button>${m}${last?table(last,old):old?table(old):''}</main>`;api.bind(el);
  el.querySelector('[data-r]').onclick=go;el.querySelector('[data-s]').onclick=()=>{old=last;try{localStorage.setItem(KEY,JSON.stringify(old))}catch(e){}draw('<p>Sparat. Nästa mätning visas bredvid.</p>')};el.querySelector('[data-c]').onclick=async()=>{try{await navigator.clipboard.writeText(JSON.stringify(last));draw('<p>Kopierat.</p>')}catch(e){draw(`<p>Det gick inte att kopiera. Markera texten:</p><textarea rows="6" style="width:100%">${JSON.stringify(last)}</textarea>`)}}};
 const go=async()=>{el.hidden=true;const s=document.createElement('div');s.className='tkps';document.body.append(s);const R={v:PERFV,places:[]};try{for(const P of PLACES){s.textContent=P.n+': startar';const ready=await T.open(P),o=await T.run(P,{show:u=>s.textContent=`${P.n}: ${Math.round(u*100)} %`});R.places.push({...o,n:P.n,ready});R.card=card();if(P===PLACES[0])R.live=await T.live(P,20,u=>s.textContent=`I skärmens takt: ${Math.round(u*100)} %`)}last=R;T.close();s.remove();el.hidden=false;draw()}catch(e){console.error(e);s.remove();el.hidden=false;draw(`<p role="alert">Mätningen gick inte att göra klart: ${String(e.message||e)}</p>`)}};
 draw();if(/[?&]kor\b/.test(location.search))go()}

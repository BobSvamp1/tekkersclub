/* sounds have dice of their own: how a kick sounds must never change what happens next in the match */
const sndR=Math.random;
/* ---------- UI plumbing ---------- */
/* ---------- sound (synthesised, no files) ---------- */
const SND={ctx:null,on:S.snd!==0,amb:null,nb:null,last:{}};
function ac(){if(!SND.on)return null;if(!SND.ctx){try{SND.ctx=new(window.AudioContext||window.webkitAudioContext)();SND.out=SND.ctx.createDynamicsCompressor();SND.out.connect(SND.ctx.destination)}catch(e){SND.on=false;return null}}/* iPhones call it 'interrupted' after a phone call */if(SND.ctx.state!=='running'&&!document.hidden)SND.ctx.resume().catch(()=>{});return SND.ctx}
/* put away or locked: the crowd must not go on in your pocket */
document.addEventListener('visibilitychange',()=>{const c=SND.ctx;if(!c)return;if(document.hidden)c.suspend().catch(()=>{});else if(SND.on)c.resume().catch(()=>{})});
function nbuf(c){if(SND.nb)return SND.nb;const b=c.createBuffer(1,c.sampleRate*2,c.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=sndR()*2-1;return SND.nb=b}
/* under a name of its own, for files where tone means something else */const beep=(...a)=>tone(...a);
function tone(fq,dur,{type='sine',vol=.2,at=0,slide=0,att=.005}={}){const c=ac();if(!c)return;try{const t=c.currentTime+at,o=c.createOscillator(),g=c.createGain();o.type=type;o.frequency.setValueAtTime(fq,t);if(slide)o.frequency.exponentialRampToValueAtTime(Math.max(20,fq*slide),t+dur);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+att);g.gain.exponentialRampToValueAtTime(.0001,t+dur);o.connect(g).connect(SND.out);o.start(t);o.stop(t+dur+.05)}catch(e){}}
function noise(dur,{vol=.2,at=0,type='bandpass',fq=1000,q=1,f2=0,att=.01}={}){const c=ac();if(!c)return;try{const t=c.currentTime+at,sr=c.createBufferSource(),fl=c.createBiquadFilter(),g=c.createGain();sr.buffer=nbuf(c);sr.loop=true;sr.loopStart=sndR();fl.type=type;fl.frequency.setValueAtTime(fq,t);if(f2)fl.frequency.exponentialRampToValueAtTime(f2,t+dur);fl.Q.value=q;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+att);g.gain.exponentialRampToValueAtTime(.0001,t+dur);sr.connect(fl).connect(g).connect(SND.out);sr.start(t,sndR());sr.stop(t+dur+.05)}catch(e){}}
const once=(k,ms)=>{const n=performance.now();if(SND.last[k]&&n-SND.last[k]<ms)return false;SND.last[k]=n;return true};
const SFX={
 tap:()=>once('tap',60)&&tone(1350,.045,{type:'triangle',vol:.05}),
 coin:()=>once('coin',250)&&(tone(1318,.1,{type:'square',vol:.035}),tone(1760,.28,{type:'square',vol:.035,at:.07})),
 shake:()=>{for(let i=0;i<7;i++)noise(.09,{vol:.06+.025*i,at:i*.15,fq:250+i*90,q:3})},
 rise:d=>{tone(180,d,{type:'sawtooth',vol:.04,slide:5,att:d*.6});noise(d,{vol:.1,fq:600,f2:7000,att:d*.85})},
 boom:()=>{tone(85,1,{vol:.55,slide:.35});noise(1.1,{vol:.32,type:'lowpass',fq:1400,f2:120})},
 sting:()=>{tone(110,.5,{vol:.45,slide:.5});noise(.4,{vol:.12,type:'lowpass',fq:600})},
 reveal:()=>{SFX.boom();[523,659,784,1047,1319].forEach((fq,i)=>tone(fq,1.6,{type:'triangle',vol:.07,at:.08+i*.05}))},
 card:i=>tone(520+i*80,.12,{type:'triangle',vol:.05}),
 whistle:n=>{lvEv('s','whistle',n);for(let i=0;i<n;i++){const at=i*.45,d=i===n-1&&n>1?.8:.3;tone(2950,d,{vol:.09,at,att:.02});tone(3180,d,{vol:.05,at,att:.02});noise(d,{vol:.03,at,type:'highpass',fq:4000})}},
 /* boot on ball: a low body, the slap of the leather and, for a real shot, some air behind it */
 kick:v=>{v=v||1;lvEv('s','kick',v);const k=Math.min(1.35,.45+v*.45),p=.94+sndR()*.12;tone(128*p,.10+.05*k,{vol:.20*k,slide:.42,att:.002});noise(.05+.03*k,{vol:.20*k,type:'lowpass',fq:1500*p,f2:260,att:.002});noise(.022,{vol:.07*k,fq:2600*p,q:.8,att:.001});if(v>=1.4){tone(62,.22,{vol:.26,slide:.5,att:.003});noise(.16,{vol:.05,fq:900,f2:2400,q:.7,att:.03,at:.02})}},
 touch:()=>{if(!once('touch',150))return;const p=.9+sndR()*.2;tone(170*p,.05,{vol:.028,slide:.6,att:.002});noise(.03,{vol:.030,type:'lowpass',fq:900*p,f2:300,att:.002})},
 /* the ball coming down on the grass, two bodies meeting, and your own man's boots when he runs. Heard when it happens, from what happens. No luck in here: the match draws from the same well */
 bounce:v=>{lvEv('s','bounce',v);if(!once('bnc',70))return;tone(96,.07,{vol:.05+.10*v,slide:.5,att:.002});noise(.05,{vol:.03+.07*v,type:'lowpass',fq:700,f2:200,att:.002})},
 body:v=>{lvEv('s','body',v);if(!once('bdy',260))return;tone(74,.10,{vol:.06+.14*v,slide:.6,att:.003});noise(.09,{vol:.04+.08*v,type:'lowpass',fq:520,f2:160,att:.004})},
 step:v=>{if(!once('stp',90))return;noise(.045,{vol:.010+.016*v,type:'lowpass',fq:620,f2:240,att:.004})},
 net:v=>{lvEv('s','net',v);v=v||1;noise(.42,{vol:.13*v,fq:3600,f2:1300,q:.5,att:.02});noise(.2,{vol:.07*v,type:'highpass',fq:5200,att:.01,at:.03})},
 post:()=>{lvEv('s','post');for(const[f,d,a]of[[512,.9,.11],[1187,.6,.06],[1893,.4,.035],[2741,.22,.02]])tone(f,d,{vol:a,att:.001});noise(.03,{vol:.16,type:'lowpass',fq:2200,f2:500,att:.001})},
 tackle:()=>{lvEv('s','tackle');if(!once('tkl',120))return;tone(92,.12,{vol:.18,slide:.5,att:.002});noise(.16,{vol:.13,type:'lowpass',fq:1100,f2:220,att:.004});noise(.12,{vol:.04,fq:2400,q:.6,att:.02,at:.02})},
 glove:v=>{lvEv('s','glove',v);v=v||1;tone(118,.09,{vol:.16*v,slide:.55,att:.002});noise(.055,{vol:.20*v,fq:950,q:.7,att:.002})},
 /* k: how much of the stand it is. In a big match the noise does not end with the first shout */
 roar:(k=1)=>{lvEv('s','roar');crowdPlay('cheer',.55*k,.35,1.8,2.2);if(k===1&&M&&M.big&&M.big.v>1)crowdPlay('cheer',.36,.7,1.7,1.8,1.7)},
 clap:(k=1)=>{if(once('clap',2200))crowdPlay('clap',.30*k,.35,1.3,1.4)},
 beat:(k=1)=>crowdPlay('beat',.24*k,.02,3.5,.9),
 /* whistles from the stands: a dozen of them, never quite the same note */
 jeer:(k=1)=>{if(!once('jeer',2600))return;const q=k*crwK();crowdPlay('ooh',.20*k,.25,.6,.8);for(let i=0;i<11;i++){const f=1900+sndR()*1300;tone(f,.45+sndR()*.6,{vol:(.008+sndR()*.012)*q,at:sndR()*.7,slide:.84+sndR()*.36,att:.06})}},
 ooh:()=>{lvEv('s','ooh');crowdPlay('ooh',.42,.12,.5,1)},
 win:()=>[523,659,784,1047,1319].forEach((fq,i)=>tone(fq,.55,{type:'triangle',vol:.07,at:i*.09})),
 lose:()=>[392,330,262].forEach((fq,i)=>tone(fq,.6,{type:'triangle',vol:.07,at:i*.18}))};
/* crowd: built once from hundreds of tiny filtered "voices", so it sounds like people rather than static */
/* crowd: built once from hundreds of tiny filtered "voices", so it sounds like people rather than static.
   The synthesis is heavy, so it runs in a background worker and never blocks the game. */
function crowdSynth(){const SR=22050,mk=(sec)=>{const n=Math.floor(SR*sec);return[new Float32Array(n),new Float32Array(n)]};
 const grain=(L,R,at,dur,f0,f1,q,amp,pan,shape)=>{const n=Math.floor(dur*SR),st=Math.floor(at*SR),N=L.length;let x1=0,x2=0,y1=0,y2=0,b0=0,a1=0,a2=0;const gl=Math.sqrt(1-pan),gr=Math.sqrt(pan);
  for(let i=0;i<n;i++){if((i&63)===0){const f=f0+(f1-f0)*(i/n),w=2*Math.PI*f/SR,al=Math.sin(w)/(2*q),a0=1+al;b0=al/a0;a1=-2*Math.cos(w)/a0;a2=(1-al)/a0}
   const x=sndR()*2-1,y=b0*x-b0*x2-a1*y1-a2*y2;x2=x1;x1=x;y2=y1;y1=y;const t=i/n,e=shape?Math.pow(Math.sin(Math.PI*Math.pow(t,.55)),1.4):Math.sin(Math.PI*t)**2,v=y*e*amp,k=(st+i)%N;L[k]+=v*gl;R[k]+=v*gr}};
 const pink=(L,R,amp,lp)=>{let b0=0,b1=0,b2=0,l=0,r=0;for(let i=0;i<L.length;i++){const w=sndR()*2-1;b0=.99765*b0+w*.099;b1=.963*b1+w*.2965;b2=.57*b2+w*1.0526;const p=(b0+b1+b2+w*.1848)*.12;l+=(p-l)*lp;r+=((sndR()*2-1)*.12-r)*lp*.5;L[i]+=l*amp;R[i]+=(l*.8+r*.4)*amp}};
 const norm=(b,peak)=>{let m=0;for(let ch=0;ch<2;ch++){const d=b[ch];for(let i=0;i<d.length;i++)m=Math.max(m,Math.abs(d[i]))}const k=peak/(m||1);for(let ch=0;ch<2;ch++){const d=b[ch];for(let i=0;i<d.length;i++)d[i]*=k}};
 /* the bed: low rumble plus a constant murmur of voices; it loops without a seam because grains wrap around */
 const bed=mk(6),bL=bed[0],bR=bed[1];pink(bL,bR,.28,.22);
  for(let i=0;i<700;i++){const f=300+sndR()*1200;grain(bL,bR,sndR()*6,.3+sndR()*.5,f,f*(.92+sndR()*.16),1.3+sndR()*1.5,.3+sndR()*.3,sndR(),1)}
  norm(bed,.5);
 /* the cheer for a goal: thousands of voices rising together */
 const ch=mk(4.2),cL=ch[0],cR=ch[1];pink(cL,cR,.7,.3);
 for(let i=0;i<420;i++){const at=sndR()*.5+sndR()*1.3,f=450+sndR()*1500;grain(cL,cR,at,.5+sndR()*.9,f*.92,f*(1.04+sndR()*.2),1.4+sndR()*2,.35+sndR()*.4,sndR(),1)}
 norm(ch,.9);
 /* the "ooh" for a near miss: an o-vowel that rises and falls */
 const oh=mk(1.8),oL=oh[0],oR=oh[1];
 for(let i=0;i<170;i++){const f=320+sndR()*300;grain(oL,oR,sndR()*.22,1.1+sndR()*.5,f*1.1,f*.82,2.5+sndR()*2,.5+sndR()*.5,sndR(),1)}
 for(let i=0;i<70;i++){const f=700+sndR()*500;grain(oL,oR,sndR()*.2,1+sndR()*.4,f*1.1,f*.85,2.5,.22,sndR(),1)}
 norm(oh,.8);
 return{bed,cheer:ch,ooh:oh}}

function crowdPrep(){if(SND.cbP)return SND.cbP;SND.cbP=new Promise(res=>{let w,u;try{u=URL.createObjectURL(new Blob(['onmessage=()=>{const r=('+crowdSynth+')();postMessage(r,[r.bed[0].buffer,r.bed[1].buffer,r.cheer[0].buffer,r.cheer[1].buffer,r.ooh[0].buffer,r.ooh[1].buffer])}'],{type:'text/javascript'}));w=new Worker(u)}catch(e){res(null);return}
 w.onmessage=e=>{SND.cr=e.data;w.terminate();URL.revokeObjectURL(u);res(SND.cr)};w.onerror=()=>{w.terminate();URL.revokeObjectURL(u);SND.cbP=null;res(null)};w.postMessage(0)});return SND.cbP}
function crowdBufs(c){if(SND.cb&&SND.cb.ctx===c)return SND.cb;if(!SND.cr){crowdPrep();return null}
 const mk=a=>{const b=c.createBuffer(2,a[0].length,22050);b.copyToChannel(a[0],0);b.copyToChannel(a[1],1);return b};SND.cb={ctx:c,bed:mk(SND.cr.bed),cheer:mk(SND.cr.cheer),ooh:mk(SND.cr.ooh)};return SND.cb}
setTimeout(()=>{try{crowdPrep()}catch(e){}},2500);
/* six hundred people do not sound like fifty thousand */const crwK=()=>{const m=typeof M!=='undefined'&&M,a=m&&m.st&&m.st.ar;return(a?[1,.72,.40][a.lv]:1)*(m&&m.big?[.82,1,1.2,1.35][m.big.v]:1)};
function crowdPlay(buf,vol,att,hold,rel,at=0){vol*=crwK();const c=ac();if(!c)return;try{const b=crowdBufs(c);if(!b)return;if(!b[buf])b[buf]=handBuf(c,buf);const sr=c.createBufferSource(),g=c.createGain(),t=c.currentTime+at;sr.buffer=b[buf];sr.playbackRate.value=.94+sndR()*.12;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+att);g.gain.setValueAtTime(vol,t+att+hold);g.gain.exponentialRampToValueAtTime(.0005,t+att+hold+rel);sr.connect(g).connect(SND.out);sr.start(t);sr.stop(t+att+hold+rel+.1)}catch(e){}}
/* hands: 'clap' is a stand applauding, 'beat' the same hands in time. Made the first time they are needed */
function handBuf(c,k){const SR=22050,T=k==='beat'?4.6:3.2,b=c.createBuffer(2,SR*T|0,SR),L=b.getChannelData(0),R0=b.getChannelData(1),beat=[0,.62,1.24,1.55,1.86,2.48,2.79,3.10,3.41];
 const hit=(at,a,pan)=>{const n=SR*(.010+sndR()*.012)|0,st=at*SR|0,f=.16+sndR()*.30;let y=0,z=0;for(let i=0;i<n;i++){const x=(sndR()*2-1)*Math.exp(-i/n*5);y+=(x-y)*f*1.6;z+=(y-z)*.10;const v=(y-z)*a,q=st+i;if(q>=0&&q<L.length){L[q]+=v*Math.sqrt(1-pan);R0[q]+=v*Math.sqrt(pan)}}};
 if(k==='beat')for(const t of beat)for(let i=0;i<70;i++)hit(t+.05+(sndR()+sndR()-1)*.045,.35+sndR()*.5,sndR());
 else for(let i=0;i<1500;i++){const t=sndR()*T;hit(t,(.3+sndR()*.6)*Math.min(1,t*3),sndR())}
 let m=0;for(const d of[L,R0])for(let i=0;i<d.length;i++)m=Math.max(m,Math.abs(d[i]));for(const d of[L,R0])for(let i=0;i<d.length;i++)d[i]*=.8/(m||1);return b}
function ambStart(){const c=ac();if(!c||SND.amb)return;const tok=SND.ambTok={};
 const go=()=>{const cb=crowdBufs(c);if(!cb||SND.ambTok!==tok||SND.amb)return;try{const sr=c.createBufferSource(),fl=c.createBiquadFilter(),g=c.createGain();sr.buffer=cb.bed;sr.loop=true;fl.type='lowpass';fl.frequency.value=3800;g.gain.setValueAtTime(0,c.currentTime);g.gain.linearRampToValueAtTime(.06*AMBK*crwK(),c.currentTime+1.5);sr.connect(fl).connect(g).connect(SND.out);sr.start();SND.amb={sr,g,fl}}catch(e){}};
 if(SND.cr)go();else crowdPrep().then(go)}
const AMBK=2.6;
const ambLevel=v=>{v*=crwK();if(SND.amb){const t=SND.ctx.currentTime;SND.amb.g.gain.setTargetAtTime(v*AMBK,t,.45);SND.amb.fl.frequency.setTargetAtTime(1800+v*16000,t,.4)}};
function ambStop(){SND.ambTok=null;if(!SND.amb)return;try{SND.amb.g.gain.setTargetAtTime(0,SND.ctx.currentTime,.2);SND.amb.sr.stop(SND.ctx.currentTime+1)}catch(e){}SND.amb=null}
const sndIco=()=>SND.on?'<svg viewBox="0 0 24 24"><path d="M4 9h4l5-4v14l-5-4H4Z"/><path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12"/></svg>':'<svg viewBox="0 0 24 24"><path d="M4 9h4l5-4v14l-5-4H4Z"/><path d="m17 9 5 6m0-6-5 6"/></svg>';
let cur='home',cf='All',busy=false,shownCoins=0;
function setCoins(){if(S.coins>shownCoins){SFX.coin();coinFly(Math.min(12,3+Math.round(Math.log10(S.coins-shownCoins+1)*2)))}const el=$('#cv'),from=shownCoins,to=S.coins,t0=performance.now();shownCoins=to;const f=n=>{const k=Math.min(1,(n-t0)/700);el.textContent=fmt(from+(to-from)*(1-(1-k)**3));if(k<1)requestAnimationFrame(f)};requestAnimationFrame(f)}
let tT;function toast(m){const t=$('#toast');t.textContent=m;t.classList.add('on');clearTimeout(tT);tT=setTimeout(()=>t.classList.remove('on'),2200)}
function renderTop(){const sb=$('.snd');if(sb&&!sb.innerHTML)sb.innerHTML='<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="3.2"/><path d="M12 2.8v2.6M12 18.6v2.6M21.2 12h-2.6M5.4 12H2.8M18.5 5.5l-1.8 1.8M7.3 16.7l-1.8 1.8M18.5 18.5l-1.8-1.8M7.3 7.3 5.5 5.5"/><circle cx="12" cy="12" r="6.6"/></svg>';const T=myT();$('#top .pcrest').innerHTML=crest(myClub());$('#tn').textContent=S.name;{const n=(S.name||'').length,e=$('#tn');e.style.fontSize=n>16?'14px':n>13?'15.5px':n>11?'17px':''}$('#tr').innerHTML=`OVR ${T.rating} · <i>Chem </i>${T.chem}/33`}
function go(v){cur=v;document.body.dataset.v=v;if(v==='home'&&dlyOk()&&dlyState().can&&S.dlySeen!==dlyDay(Date.now())){S.dlySeen=dlyDay(Date.now());setTimeout(()=>{if(cur==='home'&&dlyOk())dlySheet()},700)}if(v==='home'&&NT&&ntDue())setTimeout(ntLoad,0);if(frBoost&&!M)frUnset();renderTop();nuHints();document.querySelectorAll('#nav button').forEach(b=>b.classList.toggle('on',b.dataset.v===(v==='draft'||v==='league'||v==='friends'?'play':v)));const el=$('#view'),TABS=['home','squad','play','store','club'],tab=x=>TABS.indexOf(x==='draft'||x==='league'||x==='friends'?'play':x),a=tab(goPrev),b2=tab(v),dir=a<0||b2<0||a===b2?0:b2>a?1:-1;goPrev=v;
 el.innerHTML=VIEWS[v]();el.scrollTop=0;el.style.setProperty('--dx',dir*26+'px');el.classList.remove('fade');void el.offsetWidth;el.classList.add('fade');segIn(el)}
/* the chosen tab is always wholly in view, however many there are */function segIn(el){for(const g of el.querySelectorAll?el.querySelectorAll('.seg'):[]){const b=g.querySelector('.on');if(b&&g.scrollWidth>g.clientWidth+2)g.scrollLeft=Math.max(0,b.offsetLeft-g.offsetLeft-(g.clientWidth-b.offsetWidth)/2)}}
var goPrev=null;
function sheet(html){const d=document.createElement('div');d.className='sh';d.innerHTML=`<div class="shb" data-a="close"></div><div class="shp"><i class="grab"></i>${html}</div>`;$('#ov').append(d);requestAnimationFrame(()=>requestAnimationFrame(()=>d.classList.add('in')));return d}
function tap(el,ms=1e9){return new Promise(res=>{let done=0,t;const f=()=>{if(done)return;done=1;if(IN.tap===f)IN.tap=null;el.removeEventListener('pointerdown',f);clearTimeout(t);res()};t=setTimeout(f,ms);setTimeout(()=>{if(done)return;el.addEventListener('pointerdown',f);IN.tap=f},120)})}

const VIEWS={},ACT={};

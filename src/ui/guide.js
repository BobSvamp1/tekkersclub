/* ---------- first-time guide ---------- */
const TOUR=[
 {t:'Welcome to Tekkers Club',x:'Start with bronze players and work your way up through ten divisions.',b:"Let's go"},
 {s:'#top .prof',t:'Make it yours',x:'Tap the name to rename your club and design a crest.',w:'club',b:'Later'},
 {s:'#nav [data-v=store]',t:'Free packs',x:'Two free Bronze Packs are waiting in the Store.',w:'store'},
 {s:'[data-a=openOwn]',t:'Open a pack',x:'Tap Open. Every player you get joins your club.',w:'pack',skip:()=>!S.packs.length},
 {s:'#nav [data-v=squad]',t:'Pick your XI',x:'Put your new signings in the team.',w:'squad'},
 {s:'.pitch',t:'Chemistry',x:'Tap a player to see him, tap again to swap. Hold to see his card. Same club, league or nation links them up.',b:'Got it',top:1},
 {s:'#nav [data-v=play]',t:'Matchday',x:'Season, cups and the Draft all live here.',w:'play'},
 {s:'[data-a=sPlay]',t:'First game',x:'Kick off. Wins bring coins and promotion.',w:'match'}];
let tourEl=null,tourShown=-1;
function tourNext(){S.tour=(S.tour||0)+1;if(S.tour>=TOUR.length)S.tour=null;save();tourShown=-1;tourTick()}
ACT.tourNext=()=>tourNext();ACT.tourSkip=()=>{S.tour=null;save();tourTick()};
ACT.tourHit=()=>{const st=TOUR[S.tour];const el=st&&st.s&&document.querySelector(st.s);if(el)el.click();if(st&&st.w==='pack')tourNext()};
function tourTick(){if(S.tour==null||S.tour>=TOUR.length){if(tourEl){tourEl.remove();tourEl=null}return}
 const st=TOUR[S.tour];
 if((st.w==='store'||st.w==='squad'||st.w==='play')&&cur===st.w)return tourNext();
 if(st.w==='match'&&M)return tourNext();
 if(st.w==='club'&&cur==='hq')return tourNext();
 if(st.skip&&st.skip())return tourNext();
 const blocked=busy||M||cur==='hq'||$('#ov').children.length>0,tg=st.s&&document.querySelector(st.s);
 if(!tourEl){tourEl=document.createElement('div');tourEl.id='tour';document.body.append(tourEl)}
 if(blocked||(st.s&&!tg)){tourEl.style.display='none';return}
 tourEl.style.display='';
 if(tourShown!==S.tour){tourShown=S.tour;if(tg&&tg.closest('#view'))tg.scrollIntoView({block:'center',behavior:'smooth'});
  const n=TOUR.length,foot=`<div class="tf"><button class="sk" data-a="tourSkip">Skip guide</button><span class="tn">${S.tour+1} / ${n}</span>${st.b?`<button class="btn sm" data-a="tourNext">${st.b}</button>`:''}</div>`;
  tourEl.className=st.s?'':'modal';tourEl.innerHTML=`${st.s?'<div class="th" data-a="tourHit"></div>':'<div class="bg"></div>'}<div class="tb"><small>Coach</small><b>${st.t}</b><p>${st.x}</p>${foot}</div>`}
 if(tg){const r=tg.getBoundingClientRect(),pad=6,h=tourEl.querySelector('.th'),tb=tourEl.querySelector('.tb');
  Object.assign(h.style,{left:(r.left-pad)+'px',top:(r.top-pad)+'px',width:(r.width+pad*2)+'px',height:(r.height+pad*2)+'px'});
  h.style.pointerEvents=st.b&&!st.w?'none':'auto';
  const below=!st.top&&r.bottom+200<innerHeight;tb.style.top=below?(r.bottom+16)+'px':'';tb.style.bottom=below?'':(st.top?'auto':(innerHeight-r.top+16)+'px');if(st.top&&!below){tb.style.top=Math.max(12,r.top-tb.offsetHeight-14)+'px';if(r.top-tb.offsetHeight-14<12){tb.style.top='';tb.style.bottom='calc(env(safe-area-inset-bottom) + 90px)'}}}}
setInterval(()=>{try{tourTick()}catch(e){}},250);

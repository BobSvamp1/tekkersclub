document.addEventListener('error',event=>{
 const img=event.target,id=img?.dataset?.portrait;
 if(id==null||!P[id]||!img.closest('.photo'))return;
 const ph=img.closest('.ph'),box=ph||img.closest('.pf');if(box)box.innerHTML=ph?face(P[id],1):face(P[id]);
},true);
function card(p,cls=''){const lb=p.pos==='GK'?GKK:SK,x=xtra(p);
 return`<div class="card t-${tier(p)}${p.evo?' evo':''} ${cls}" data-pid="${p.id}"><i class="ed"></i><i class="fr"></i><i class="pn"></i>${p.evo?'<i class="evb">EVO</i>':''}${cardPhoto(p)}<div class="r"><b>${p.ovr}</b><span>${p.pos}</span></div><i class="dv d1"></i>${flag(p.nat)}<i class="dv d2"></i><div class="cr">${crest(p.ck||CLUBS[p.club])}</div><div class="nm"><span${nmFit(p.last,4.55)}>${esc(p.last)}</span></div><div class="st">${p.st.map((v,i)=>`<span><b>${v}</b>${lb[i]}</span>`).join('')}</div><i class="stamp" aria-hidden="true"><s></s></i><i class="gl"></i></div>`}
// Pick by the card's natural position, even when played out of position.
const MINI_STATS={
 GK:[0,1,3], CB:[0,4,5], LB:[0,2,4], RB:[0,2,4],
 CDM:[2,4,5], CM:[2,3,4], CAM:[1,2,3], LM:[0,2,3], RM:[0,2,3],
 LW:[0,1,3], RW:[0,1,3], ST:[0,1,3]
};
function miniStats(p){
 const labels=p.pos==='GK'?GKK:SK;
 return (MINI_STATS[p.pos]||MINI_STATS.CM).map(i=>[labels[i],p.st[i]]);
}
/* a long name gets smaller letters instead of three dots. Measured once per name in the card's own typeface (again when that has loaded); w: how many ems of room there are */
const NMW=new Map();let NMC=null;
function nmFit(t,w){t=String(t||'').toUpperCase();let k=NMW.get(t);if(k===undefined){try{if(!NMC){NMC=document.createElement('canvas').getContext('2d');if(document.fonts&&document.fonts.addEventListener)document.fonts.addEventListener('loadingdone',()=>NMW.clear())}NMC.font="900 100px 'Big Shoulders TC','Arial Narrow',sans-serif";k=+NMC.measureText(t).width/100}catch(e){k=0}if(!(k>0))k=0;NMW.set(t,k)}
 return k>w?` style="--nf:${Math.max(.6,w/k).toFixed(3)}"`:''}
const mini=(p,ch,stats=miniStats(p))=>`<div class="mini t-${tier(p)}${p.evo?' evo':''}"><i class="ed"></i><i class="fr"></i><i class="pn"></i>${cardPhoto(p)}<div class="r"><b>${p.ovr}</b><span>${p.pos}</span></div><div class="nm"><span${nmFit(p.last,4.5)}>${esc(p.last)}</span></div><div class="key-stats">${stats.map(([label,value])=>`<span><b>${value}</b><small>${label}</small></span>`).join('')}</div></div><div class="chd">${[0,1,2].map(i=>`<i class="${i<ch?'on':''}"></i>`).join('')}</div>`;
/* Foil wrappers share the same top seam across all pack sizes. */
const packArt=(k,big=false)=>{
 const d=PACKS[k],a=d.art||k,count=d.c+' player'+(d.c===1?'':'s'),tag=d.mini?'<b>MINI</b><small>'+count.toUpperCase()+'</small>':d.c===1?'<b>1</b><small>PLAYER</small>':'',f='/packs/'+a;
 /* the sharp picture is only fetched for the one shown large */
 return '<div class="pack pk-'+a+(big?' big':'')+'" role="img" aria-label="'+esc(d.n)+', '+count+'"><img class="foil" src="'+f+'.webp"'+(big?' srcset="'+f+'.webp 380w, '+f+'-2x.webp 760w" sizes="236px" style="background:url('+f+'.webp) 0 0/100% 100%"':'')+' alt="" draggable="false">'+(big?'<i class="sheen"></i>':'')+(tag?'<span class="foilTag">'+tag+'</span>':'')+'</div>';
};
/* swipe across the top of the pack to tear the strip off: the torn part folds up from the finger as one flap */
function tearOpen(o,lift,F){return new Promise(res=>{
 const pk=lift.querySelector('.pack'),TL=.066;const cut=document.createElement('div');cut.className='pkcut';cut.style.setProperty('--tl',(TL*100)+'%');pk.before(cut);cut.append(pk);
 const strip=document.createElement('div');strip.className='pkstrip';const mouth=document.createElement('i');mouth.className='pkmouth';const guide=document.createElement('i');guide.className='pkguide';
 lift.append(strip,mouth,guide);let W=0,H=0,SH=0,flat=null,peel=null;
 const mk=cls=>{const d=document.createElement('div');d.className='pkpart '+cls;d.setAttribute("aria-hidden","true");d.innerHTML=pk.outerHTML;const c=d.firstChild;c.style.width=W+'px';return d};
 const build=()=>{W=pk.offsetWidth;H=pk.offsetHeight;SH=H*TL;strip.style.width=W+'px';strip.style.height=(SH+2)+'px';mouth.style.top=guide.style.top=SH+'px';mouth.style.width=W+'px';
  strip.innerHTML='';flat=mk('flat');peel=mk('peel');strip.append(flat,peel)};
 build();
 let p=0,dir=0,x0=null,base=0,pid=null,lastX=0,lastT=0,vel=0,tick=-1,done=0;
 const jag=(a,b)=>{const n=Math.max(2,Math.round(Math.abs(b-a)/7)),pts=[];for(let i=0;i<=n;i++){const x=a+(b-a)*i/n;pts.push(`${x.toFixed(1)}px ${(SH+2-(i%2?3.5:0)).toFixed(1)}px`)}return pts};
 const paint=()=>{const d=dir||1,xc=d>0?p*W:(1-p)*W;
  if(p<=0){flat.style.clipPath='none';peel.style.clipPath='polygon(0 0,0 0,0 0)';peel.style.transform=''}
  else if(d>0){flat.style.clipPath=`inset(0 0 0 ${xc}px)`;peel.style.clipPath=`polygon(0 0,${xc}px 0,${jag(xc,0).join(',')})`}
  else{flat.style.clipPath=`inset(0 ${W-xc}px 0 0)`;peel.style.clipPath=`polygon(${xc}px 0,${W}px 0,${jag(W,xc).join(',')})`}
  const a=p<=0?0:Math.min(32,8+p*34);peel.style.transformOrigin=`${xc}px ${SH}px`;peel.style.transform=`rotate(${(d*a).toFixed(1)}deg) translateY(${(-p*4).toFixed(1)}px)`;
  mouth.style.transformOrigin=d<0?'100% 50%':'0 50%';mouth.style.transform=`scaleX(${p.toFixed(3)})`;o.style.setProperty('--pull',p.toFixed(3))};
 paint();
 const spark=()=>{if(!F)return;const r=lift.getBoundingClientRect(),x=r.left+(dir<0?W*(1-p):W*p),y=r.top+SH,c=getComputedStyle(o).getPropertyValue('--glow').trim()||'#fff';for(let i=0;i<3;i++)fxP(F,{x,y,vx:(Math.random()-.5)*.25,vy:-Math.random()*.25,g:.0006,dr:.98,r:1.2+Math.random()*1.6,tr:10,life:300+Math.random()*300,col:Math.random()<.5?'#fff':c})};
 const fin=()=>{if(done)return;done=1;IN.tear=null;window.removeEventListener('resize',resize);window.removeEventListener('keydown',key,true);['pointerdown','pointermove','pointerup','pointercancel'].forEach((ev,k)=>o.removeEventListener(ev,[dn,mv,up,up][k]));p=1;paint();guide.remove();cut.style.clipPath=`polygon(${jag(0,W).join(',')},${W*1.4}px ${SH+2}px,${W*1.4}px ${H*1.4}px,${-W*.4}px ${H*1.4}px,${-W*.4}px ${SH+2}px)`;
  SFX.tear();vib([20,20,40]);lift.closest('.pxpk').classList.add('open');const d=dir||1;
  peel.style.transition=flat.style.transition='transform .75s cubic-bezier(.3,.6,.2,1),opacity .75s';
  requestAnimationFrame(()=>{peel.style.transform=`translate(${d*W*.8}px,${-H*.5}px) rotate(${d*60}deg)`;peel.style.opacity='0'});
  if(F){const r=lift.getBoundingClientRect();fxBurst(F,r.left+W/2,r.top+SH,40,['#fff','#ffe9a8','#fff'],.8)}
  const h=o.querySelector('.pxhint');if(h)h.classList.add('off');setTimeout(()=>{strip.remove();res()},700)};
 /* only the top of the pack can be torn: from a little above the seam to just below it, and a thumb's width outside the sides */
 const onTop=(e,m)=>{const b=pk.getBoundingClientRect();return e.clientY>b.top-34-m&&e.clientY<b.top+Math.max(SH*2.2,52)+m&&e.clientX>b.left-44-m&&e.clientX<b.right+44+m};
 const dn=e=>{if(done||x0!=null||!onTop(e,0))return;x0=e.clientX;base=p;pid=e.pointerId;lastX=e.clientX;lastT=performance.now();vel=0;try{o.setPointerCapture(pid)}catch(_){}guide.style.display='none'};
 const mv=e=>{if(x0==null||e.pointerId!==pid)return;e.preventDefault();/* a finger that slides away pulls nothing; back on the seam it goes on from there */if(!onTop(e,26)){x0=e.clientX;base=p;return}const dx=e.clientX-x0;if(!dir){if(Math.abs(dx)<6)return;dir=dx>0?1:-1}
  const now=performance.now(),dt=Math.max(1,now-lastT);vel=vel*.5+((e.clientX-lastX)/dt)*dir*.5;lastX=e.clientX;lastT=now;
  const np=clamp(base+dx*dir/(W*.85),0,1);if(np>p){p=np;paint();spark();const t=Math.floor(p*14);if(t>tick){tick=t;vib(6);noise(.045,{vol:.06+p*.05,fq:2200+t*180,q:.8,att:.004})}}
  if(p>=1)fin()};
 const up=e=>{if(x0==null||e.pointerId!==pid)return;x0=null;try{o.releasePointerCapture(pid)}catch(_){}
  if(e.type==='pointerup'&&(p>=.52||(p>.3&&vel>.9&&performance.now()-lastT<100)))return fin();
  if(p<.02){p=dir=0;paint()}guide.style.display=''};
 const resize=()=>{build();paint()};
 const key=e=>{if(!e.repeat&&(e.key==='Enter'||e.key===' ')){e.preventDefault();e.stopImmediatePropagation();fin()}};
 /* with a pad: hold A, or push the stick to one side, and the strip comes off for as long as you do. Let go early and it falls back */
 IN.tear={step(a,x,dt){if(done||x0!=null)return;const on=a||Math.abs(x)>.35;if(on){if(!dir)dir=x<-.35&&!a?-1:1;const v=a?1:x*dir;if(v>0){p=Math.min(1,p+dt/750*v);guide.style.display='none';paint();spark();const t=Math.floor(p*14);if(t>tick){tick=t;vib(6);noise(.045,{vol:.06+p*.05,fq:2200+t*180,q:.8,att:.004})}}if(p>=1)fin()}
  else if(p>0){if(p>=.52)return fin();p=Math.max(0,p-dt/260);if(p===0){dir=0;tick=-1;guide.style.display=''}paint()}}};
 o.addEventListener('pointerdown',dn);o.addEventListener('pointermove',mv);o.addEventListener('pointerup',up);o.addEventListener('pointercancel',up);
 window.addEventListener('resize',resize);window.addEventListener('keydown',key,true)})}
const trophy=()=>`<svg viewBox="0 0 48 48" class="tro"><path class="f" d="M14 6h20v8c0 8-4.5 13-10 13S14 22 14 14Z"/><path class="s" d="M14 9H7c0 7 3.5 10 8 10M34 9h7c0 7-3.5 10-8 10" fill="none" stroke-width="3"/><path class="f" d="M21 27h6v6h-6ZM15 40c0-4 4-6 9-6s9 2 9 6v2H15Z"/><path d="M19 9v6c0 4 2 7 4 8" stroke="#fff" stroke-opacity=".5" stroke-width="2" fill="none"/></svg>`;
const arrow='<svg viewBox="0 0 24 24"><path d="M5 12h14m-6-6 6 6-6 6"/></svg>';
const pencil='<svg viewBox="0 0 24 24"><path d="M4 20h4L19 9l-4-4L4 16v4Z"/></svg>';

/* broadcast-style perspective used by the squad pitch and the match */
function proj(x,y){const s=.74+.26*y;return{x:.5+(x-.5)*.88*s,y:.06+.88*(y*(.84+.16*y)),s}}
const PITCH_SVG=(()=>{const pr=(x,y)=>{const q=proj(x,y);return(q.x*100).toFixed(2)+' '+(q.y*130).toFixed(2)};
 const path=(pts,cl)=>`M${pts.map(p=>pr(p[0],p[1])).join('L')}${cl?'Z':''}`;
 const circ=(cx,cy,r,keep=()=>1)=>{const o=[];for(let i=0;i<=48;i++){const a=i/48*Math.PI*2,x=cx+Math.cos(a)*r/68,y=cy+Math.sin(a)*r/105;if(keep(y))o.push([x,y])}return o};
 let s=`<svg viewBox="0 0 100 130" preserveAspectRatio="none"><path d="${path([[-.08,-.07],[1.08,-.07],[1.08,1.07],[-.08,1.07]],1)}" fill="#155a33"/>`;
 for(let i=0;i<14;i++)s+=`<path d="${path([[0,i/14],[1,i/14],[1,(i+1)/14],[0,(i+1)/14]],1)}" fill="${i%2?'#1d7a42':'#23884b'}"/>`;
 const bx=20.16/68,bd=16.5/105,gx=9.16/68,gd=5.5/105;
 const lines=[path([[0,0],[1,0],[1,1],[0,1]],1),path([[0,.5],[1,.5]]),path(circ(.5,.5,9.15)),
  path([[.5-bx,0],[.5-bx,bd],[.5+bx,bd],[.5+bx,0]]),path([[.5-bx,1],[.5-bx,1-bd],[.5+bx,1-bd],[.5+bx,1]]),
  path([[.5-gx,0],[.5-gx,gd],[.5+gx,gd],[.5+gx,0]]),path([[.5-gx,1],[.5-gx,1-gd],[.5+gx,1-gd],[.5+gx,1]]),
  path(circ(.5,11/105,9.15,y=>y>bd)),path(circ(.5,1-11/105,9.15,y=>y<1-bd))];
 s+=`<g fill="none" stroke="rgba(255,255,255,.78)" stroke-width=".42" stroke-linejoin="round">${lines.map(d=>`<path d="${d}"/>`).join('')}</g>`;
 [[.5,.5],[.5,11/105],[.5,1-11/105]].forEach(([x,y])=>{const q=proj(x,y);s+=`<circle cx="${q.x*100}" cy="${q.y*130}" r=".6" fill="#fff"/>`});
 [0,1].forEach(y=>{const a=proj(.5-3.66/68,y),b=proj(.5+3.66/68,y),h=3.4*a.s,d=y?1.5:-1.5;
  s+=`<path d="M${a.x*100} ${a.y*130}V${a.y*130-h+d}H${b.x*100}V${b.y*130}" fill="none" stroke="#fff" stroke-width=".7"/><path d="M${a.x*100} ${a.y*130-h}H${b.x*100}L${b.x*100+1} ${b.y*130+d-h/2}H${a.x*100-1}Z" fill="rgba(255,255,255,.18)"/>`});
 return s+`<defs><radialGradient id="vg" cx=".5" cy=".4" r=".75"><stop offset=".55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".55"/></radialGradient></defs><rect width="100" height="130" fill="url(#vg)"/></svg>`})();

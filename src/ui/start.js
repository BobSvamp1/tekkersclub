/* ---------- the first screen: your club or your career ----------
   Shown when the game is opened. The one you played last comes first. Only on the test site until the career is ready. */
const CAREER=localDev||/^test\.|tekkersclub-test/.test(location.hostname);
const mdLast=v=>{try{if(v)localStorage.setItem('tk_mode',v);return localStorage.getItem('tk_mode')}catch(e){return v||null}};
let CR=null;
function mdBoot(){if(!CAREER||document.body.classList.contains('gated'))return;const b=document.createElement('button');b.className='mdb';b.dataset.a='mode';b.textContent='Career';const t=$('#top');if(t&&t.querySelector&&!t.querySelector('.mdb'))t.querySelector('.bell').before(b);
 let seen=0;try{seen=sessionStorage.getItem('tk_md');sessionStorage.setItem('tk_md','1')}catch(e){}
 /* the page reloads itself now and then (a newer save, for example): straight back to where you were */if(seen&&mdLast()){if(mdLast()==='career')ACT.mdCareer();return}mdShow()}
/* One picture cut in two by the slant from the career posters. The side you played last is open and shows what is waiting there; the other
   is a sliver you can press, and then the cut moves over */
function mdShow(){let g=document.getElementById('md');if(!g){g=document.createElement('div');g.id='md';document.body.append(g)}
 const top3=S.squad.xi.map(i=>P[i]).filter(Boolean).map(p=>trained(p)).sort((a,b)=>b.ovr-a.ovr).slice(0,3),q=CR&&CR.sum?CR.sum():null,se=S.season,np=S.packs?S.packs.length:0,on=mdLast()==='career'?'career':mdLast()==='club'||S.rec.w+S.rec.d+S.rec.l>0?'club':'career';
 const side=(k,cls,title,short,art,who,next,act,go,more='')=>`<section class="mdp ${cls}" data-k="${k}">${art}<div class="mdt"><h2>${title}</h2><p class="mds">${short}</p><div class="mdi"><div><p class="mdw">${who}</p>${next}<button class="btn mdgo" data-a="${act}">${go}</button>${more}</div></div></div><button class="mdo" data-a="mdPick" data-v="${k}" aria-label="${title}"></button></section>`,
  row=(a,b)=>`<div class="mdn">${a}<span>${b}</span></div>`;
 const car=q?side('career','mdk own" style="--k:'+q.col,'Career',`${esc(q.f)} ${esc(q.l)}, ${esc(q.club)}`,`<i class="mdnr" aria-hidden="true">${q.num}</i>${q.pic?`<img class="mdm${q.full?' full':''}" src="${q.pic}" alt="">`:''}`,`<b>${esc(q.f)} ${esc(q.l)}</b>${esc(q.club)}${q.lg?', '+esc(q.lg):''}`,q.h?row(`<i>${q.h.c}</i><i>${q.a.c}</i>`,`<b>${esc(q.h.n)} – ${esc(q.a.n)}</b>${q.t}${q.big?', derby':''}`):q.t?row('',`<b>${esc(q.t)}</b>`):'','mdCareer','Continue career','<button class="btn2 mdall" data-a="mdSaves">Your careers</button>')
  :side('career','mdk','Career','Create your player','','Be one player. Choose your age and your club, and see how far you get.','','mdCareer','Create your player');
 const club=side('club','mdc','Club',`${esc(S.name)}, Division ${se.div}`,`<i class="mdl"></i><span class="mdx" aria-hidden="true">${top3.map((p,i)=>`<i class="c${i}">${card(p)}</i>`).join('')}</span>`,`<b>${esc(S.name)}</b>Division ${se.div}, ${se.pts} point${se.pts===1?'':'s'} after ${se.m} match${se.m===1?'':'es'}`,np?row(`<i class="pk">${packArt(S.packs[0])}</i>`,`<b>${np} pack${np>1?'s':''} to open</b>Waiting in your store`):'','mdClub','Go to your club');
 g.className='';g.innerHTML=`<header><i></i>Tekkers Club<button data-a="dbe">Database editor</button>${GEAR('mdst')}</header><div class="mdg">${car+club}</div>`;document.body.classList.add('mdon');inNavOff();mdSide(on,1)}
/* open one side. The first time both stand equal and the cut slides into place */
function mdSide(k,first){const L=document.querySelectorAll('#md .mdp'),set=()=>{for(const e of L){const on=e.dataset.k===k,i=e.querySelector('.mdi'),o=e.querySelector('.mdo');e.classList.toggle('on',on);i.inert=!on;o.hidden=on}};if(first&&!matchMedia('(prefers-reduced-motion:reduce)').matches)requestAnimationFrame(()=>requestAnimationFrame(set));else set()}
ACT.mdPick=k=>{mdSide(k);const b=document.querySelector(`#md .mdp[data-k=${k==='career'?'career':'club'}] .mdgo`);if(b)setTimeout(()=>{/* with a controller its frame goes along, otherwise the focus of the page: never both, that is two marks */if(IN.nav){if(b.isConnected&&document.activeElement)document.activeElement.blur();if(b.isConnected)inFocus(b)}else b.focus({preventScroll:true})},320)};
const mdHide=()=>{const g=document.getElementById('md');document.body.classList.remove('mdon');if(g){g.classList.add('out');setTimeout(()=>g.remove(),260)}};
ACT.mode=()=>{if(M)return;if(CR)CR.hide();mdShow()};
ACT.mdClub=()=>{mdLast('club');if(CR)CR.hide();mdHide();go('home')};
ACT.mdSaves=()=>ACT.mdCareer('saves');
ACT.mdCareer=async v=>{const b=document.querySelector('#md .mdk');if(b)b.classList.add('wait');try{await CR.open(v&&(typeof v==='object'&&v.new||v==='saves')?v:null);mdLast('career');mdHide()}catch(e){if(b)b.classList.remove('wait');else mdShow();toast('Could not load the career. Check your connection')}};

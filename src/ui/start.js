/* ---------- the first screen: your club or your career ----------
   Shown when the game is opened. The one you played last comes first. Only on the test site until the career is ready. */
const CAREER=localDev||/^test\.|tekkersclub-test/.test(location.hostname);
const mdLast=v=>{try{if(v)localStorage.setItem('tk_mode',v);return localStorage.getItem('tk_mode')}catch(e){return v||null}};
function mdBoot(){if(!CAREER||document.body.classList.contains('gated'))return;const b=document.createElement('button');b.className='mdb';b.dataset.a='mode';b.textContent='Career';const t=$('#top');if(t&&t.querySelector&&!t.querySelector('.mdb'))t.querySelector('.bell').before(b);
 let seen=0;try{seen=sessionStorage.getItem('tk_md');sessionStorage.setItem('tk_md','1')}catch(e){}
 /* the page reloads itself now and then (a newer save, for example): straight back to where you were */if(seen&&mdLast()){if(mdLast()==='career')ACT.mdCareer();return}mdShow()}
/* Two sheets of paper cut by the slant from the shirt's two strokes: his colour with him on it, and the yellow of the house with your team. The side you
   played last is the big one. One press goes in */
function mdShow(){let g=document.getElementById('md');if(!g){g=document.createElement('div');g.id='md';document.body.append(g)}
 const q=CR&&CR.sum?CR.sum():null,se=S.season,np=S.packs?S.packs.length:0,on=mdLast()==='career'?'career':mdLast()==='club'||S.rec.w+S.rec.d+S.rec.l>0?'club':'career',nw=!q;
 const side=(k,o)=>`<section class="cv cv-${k}${o.c||''}" data-k="${k}" style="${o.st}">${TKBARS}${tkPrint(o.p)}${o.pic}<div class="cv-t"><h2>${o.h}</h2><p>${o.t}</p>${o.n||''}<span class="tkband">${o.go}</span></div><button class="mdo" data-a="${o.a}" data-v="${k}" aria-label="${o.go}"></button></section>`;
 const car=q?side('career',{st:tkPaper(q.paper||'#1d3c8f'),p:q.l,h:'Career',t:`${esc(q.f)} ${esc(q.l)}, ${esc(q.club)}${q.lg?', '+esc(q.lg):''}`,pic:q.shot||q.pic?`<img class="cv-m${q.shot?'':q.full?' full':' bust'}" src="${q.shot||q.pic}" alt="">`:'',n:q.h?`<div class="cv-n"><i>${q.away?q.h.c:q.a.c}</i><span><b>${esc(q.away?q.h.n:q.a.n)} ${q.away?'away':'at home'}</b>${q.t}${q.big?', derby':''}</span></div>`:q.t?`<div class="cv-n"><span><b>${esc(q.t)}</b></span></div>`:'',go:'Continue career',a:'mdCareer'})
  :side('career',{c:' new',st:tkPaper('#d3dad7'),p:'Your name',h:'Career',t:'Be one player. Choose your age and your club, and see how far you get.',pic:'<img class="cv-m" id="mdnew" alt="" hidden>',go:'Create your player',a:'mdCareer'});
 const club=side('club',{st:tkPaper(TKY),p:S.name,h:'Club',t:`${esc(S.name)}, Division ${se.div}. ${se.pts} point${se.pts===1?'':'s'} after ${se.m} match${se.m===1?'':'es'}`,pic:clubPic('cv-m cv-3'),n:np?`<div class="cv-n"><i class="pk">${packArt(S.packs[0])}</i><span><b>${np} pack${np>1?'s':''} to open</b>Waiting in your store</span></div>`:'',go:'Go to your club',a:'mdClub'});
 const lk=(a,t)=>`<button data-a="${a}">${t}</button>`;
 g.className='tk';g.innerHTML=`<header style="color:${tkInk(q?q.paper:'#d3dad7')}"><i></i><b>Tekkers Club</b></header><div class="cvs">${car+club}</div><footer>${CR&&CR.any&&CR.any()?lk('mdSaves','Careers'):''}${lk('dbe','Databases')}${lk('settings','Settings')}</footer>`;document.body.classList.add('mdon');inNavOff();mdSide(on);clubShot().then(()=>{/* nobody yet: the outline of a man, and the name is up to you */const e=document.getElementById('mdnew');if(e&&CR&&CR.nobody)CR.nobody().then(u=>{if(u&&e.isConnected){e.src=u;e.hidden=false}})})}
/* which of the two is the big one */
function mdSide(k){for(const e of document.querySelectorAll('#md .cv'))e.classList.toggle('on',e.dataset.k===k)}
ACT.mdPick=k=>{mdSide(k);const b=document.querySelector(`#md .cv[data-k=${k==='career'?'career':'club'}] .mdo`);if(b)inFocus(b)};
const mdHide=()=>{const g=document.getElementById('md');document.body.classList.remove('mdon');if(g){g.classList.add('out');setTimeout(()=>g.remove(),260)}};
ACT.mode=()=>{if(M)return;if(CR)CR.hide();mdShow()};
ACT.mdClub=()=>{mdLast('club');if(CR)CR.hide();mdHide();go('home')};
ACT.mdSaves=()=>ACT.mdCareer('saves');
ACT.mdCareer=async v=>{const b=document.querySelector('#md .cv-career');if(b)b.classList.add('wait');try{await CR.open(v&&(typeof v==='object'&&v.new||v==='saves')?v:null);mdLast('career');mdHide()}catch(e){if(b)b.classList.remove('wait');else mdShow();toast('Could not load the career. Check your connection')}};

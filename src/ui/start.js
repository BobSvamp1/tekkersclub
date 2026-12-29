/* ---------- the first screen: your club or your career ----------
   Shown when the game is opened. The one you played last comes first. Only on the test site until the career is ready. */
const CAREER=localDev||/^test\.|tekkersclub-test/.test(location.hostname);
const mdLast=v=>{try{if(v)localStorage.setItem('tk_mode',v);return localStorage.getItem('tk_mode')}catch(e){return v||null}};
let CR=null;
function mdBoot(){if(!CAREER||document.body.classList.contains('gated'))return;const b=document.createElement('button');b.className='mdb';b.dataset.a='mode';b.textContent='Career';const t=$('#top');if(t&&t.querySelector&&!t.querySelector('.mdb'))t.querySelector('.bell').before(b);
 let seen=0;try{seen=sessionStorage.getItem('tk_md');sessionStorage.setItem('tk_md','1')}catch(e){}
 /* the page reloads itself now and then (a newer save, for example): straight back to where you were */if(seen&&mdLast()){if(mdLast()==='career')ACT.mdCareer();return}mdShow()}
function mdShow(){let g=document.getElementById('md');if(!g){g=document.createElement('div');g.id='md';document.body.append(g)}
 const top3=S.squad.xi.map(i=>P[i]).filter(Boolean).map(p=>trained(p)).sort((a,b)=>b.ovr-a.ovr).slice(0,3),last=mdLast();let line='';try{const d=JSON.parse(localStorage.getItem('tekkers-career:'+(AC.user&&AC.user.id||'guest')));if(d&&d.pl&&d.pl[d.me])line=`${esc(d.pl[d.me].f)} ${esc(d.pl[d.me].l)}, ${esc(d.cl[d.my].n)}`}catch(e){}
 const club=`<button class="mdp mdc" data-a="mdClub"><span class="mdx" aria-hidden="true">${top3.map((p,i)=>`<i class="c${i}">${card(p)}</i>`).join('')}</span><span class="mdt"><b>Club</b><em>Open packs, build your team and climb the divisions.</em><u>${esc(S.name)}, Division ${S.season.div}</u></span></button>`,
 car=`<button class="mdp mdk" data-a="mdCareer"><span class="mdt"><b>Career</b><em>Be one player. Choose your age and your club, and see how far you get.</em><u>${line||'Create your player'}</u></span></button>`;
 g.innerHTML=`<header><i></i>Tekkers Club<button data-a="dbe">Database editor</button></header><div class="mdg">${last==='career'?car+club:club+car}</div>`;document.body.classList.add('mdon');inNavOff()}
const mdHide=()=>{const g=document.getElementById('md');document.body.classList.remove('mdon');if(g){g.classList.add('out');setTimeout(()=>g.remove(),260)}};
ACT.mode=()=>{if(M)return;if(CR)CR.hide();mdShow()};
ACT.mdClub=()=>{mdLast('club');if(CR)CR.hide();mdHide();go('home')};
ACT.mdCareer=async()=>{const b=document.querySelector('#md .mdk');if(b)b.classList.add('wait');try{await CR.open();mdLast('career');mdHide()}catch(e){if(b)b.classList.remove('wait');else mdShow();toast('Could not load the career. Check your connection')}};

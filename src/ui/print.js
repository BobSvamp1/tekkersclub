/* ---------- the printed look: a flat sheet of colour, big letters pressed on it, and a man standing in front ----------
   Three things carry it everywhere. The paper: the club's own colour, white before there is a club, yellow for the house. The print: a name or a day
   as wide as the sheet, always behind the man. And the maker's two strokes from the chest of the shirt, for whatever is counted or chosen */
const TKY='#ffd60a',TKT='#101211',tkInk=h=>lum(h)>.52?TKT:'#ffffff';
/* how wide a word is in the letters of the print, counted in their own size; the style sheet divides the sheet by it */
let tkX=null;const tkW=t=>{try{tkX=tkX||document.createElement('canvas').getContext('2d');tkX.font="900 100px 'Big Shoulders TC','Arial Narrow',sans-serif";const w=tkX.measureText(t).width/100;if(w>.1)return w}catch(e){}return t.length*.5};
const tkUp=t=>String(t).toLocaleUpperCase('en'),tkPrint=(t,c='')=>{const s=/raw/.test(c)?String(t):tkUp(t);return`<b class="tkp ${c}" aria-hidden="true" style="--fw:${Math.max(1.5,tkW(s)).toFixed(3)}">${esc(s)}</b>`};
/* the letters may arrive after the page */if(document.fonts&&document.fonts.ready)document.fonts.ready.then(()=>{for(const e of document.querySelectorAll('.tkp'))e.style.setProperty('--fw',Math.max(1.5,tkW(e.textContent)).toFixed(3))});
/* a sheet in this colour: what is written on it, and its darker and lighter shade */
/* the sheet at the top of a page: its colour, the word printed on it, what it is and what can be done */const tkHead=(col,word,small,title,more='',env='studio')=>`<section class="tkh h-${env}" style="${tkPaper(col)}">${tkEnv(env)}${tkPrint(word)}<div>${small?`<p>${small}</p>`:''}<h1>${title}</h1>${more}</div></section>`;
const tkPaper=h=>`--pa:${h};--pi:${tkInk(h)};--ek:${tkInk(h)===TKT?1:0}`,tkMarks=(L,c='')=>`<span class="tkm ${c}" aria-hidden="true">${L.map(x=>`<i class="${x}"></i>`).join('')}</span>`;
/* another club's sheet beside the yellow one: a club that is yellow itself comes in its second colour *//* a colour is moved towards black, or white under black ink, until small words can be read on it (4.5 to one) */const tkL=h=>{const n=parseInt(h.slice(1),16),f=v=>{v/=255;return v<=.03928?v/12.92:Math.pow((v+.055)/1.055,2.4)};return .2126*f(n>>16)+.7152*f(n>>8&255)+.0722*f(n&255)},tkRead=h=>{const w=tkInk(h)!==TKT;for(let i=0;i<20&&(w?1.05/(tkL(h)+.05):(tkL(h)+.05)/.056)<4.5;i++){const n=parseInt(h.slice(1),16);h='#'+[n>>16,n>>8&255,n&255].map(v=>Math.round(w?v*.95:v+(255-v)*.06).toString(16).padStart(2,'0')).join('')}return h},tkOther=c=>{const q=h=>{const n=parseInt(h.slice(1),16);return Math.hypot((n>>16)-255,(n>>8&255)-214,(n&255)-10)},h=c.c1||'#1c2f6b';return tkRead(q(h)>95?h:c.c2&&q(c.c2)>95?c.c2:'#101211')};
const TKBARS='<i class="tkb" aria-hidden="true"></i>';
/* the place a page is set in: one of the rooms from scripts/rooms, lit in grey and coloured by the sheet it lies on (see rooms.css). The two strokes stay on the first screen and at home in the club, where they are the badge of the house */
const tkEnv=n=>`<i class="env e-${n}" aria-hidden="true"></i>`;
/* the career, once it has been read in (src/career). It is asked for the big pictures as well */
let CR=null;
/* three of your eleven in your own shirt, taken by the game's camera the first time. Until then, or on a device that cannot: their cards */
const clubTop=()=>S.squad.xi.map(i=>P[i]).filter(Boolean).map(p=>trained(p)).sort((a,b)=>b.sp-a.sp||b.ovr-a.ovr).slice(0,3),clubPicK=()=>JSON.stringify([clubTop().map(p=>p.id),S.club]);
const clubPic=c=>{const u=CR&&CR.pic&&CR.pic('team',clubPicK());return u?`<img class="${c}" data-team src="${u}" alt="">`:`<span class="${c} cards" data-team aria-hidden="true">${clubTop().map((p,i)=>`<i class="c${i}">${card(p)}</i>`).join('')}</span>`};
async function clubShot(){if(!CR||!CR.team||!document.querySelector('[data-team]')||clubTop().length<3)return;const k=clubPicK();if(!await CR.team(k,clubTop().map(p=>p.id),myClub())||k!==clubPicK())return;for(const e of document.querySelectorAll('[data-team]')){const d=document.createElement('div');d.innerHTML=clubPic(e.className.replace(' cards','')+' in');e.replaceWith(d.firstChild)}}

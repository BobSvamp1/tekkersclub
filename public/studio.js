/* Tekkers Club: the studio. Not part of the game: it is only fetched when the address holds ?studio.
   This file only knows which tools there are and lets you go from one to the other. Each tool lives on its own in public/studio/ and is fetched when it is opened.
   A new tool: write it, add a line to TOOLS. start(api) gets what the game lends out, with nav() (the row of tools as HTML, to put in its own top bar) and bind(element) */
window.tkStudio=game=>{
'use strict';
const script=(src,fn)=>()=>new Promise((ok,no)=>{const q=document.createElement('script');q.src=src;q.onload=()=>ok(window[fn]);q.onerror=no;document.head.append(q)});
const TOOLS=[
 {id:'scener',n:'Scener',t:'Målgester, kameror och andra scener',load:script('/studio/scenes.js','tkScenes')},
 {id:'gameplay',n:'Gameplay',t:'Hur matchen känns: spelare, boll, passningar, skott',load:()=>import('/studio/gameplay/main.js').then(m=>m.start)},
 {id:'prestanda',n:'Prestanda',t:'Vad varje bild kostar på den här datorn',load:()=>import('/studio/perf.js').then(m=>m.start)}
];
const KEY='tk-studio-tool',asked=new URLSearchParams(location.search).get('studio');let last='';try{last=localStorage.getItem(KEY)||''}catch(e){}
const now=TOOLS.find(t=>t.id===asked)||TOOLS.find(t=>t.id===last)||TOOLS[0];try{localStorage.setItem(KEY,now.id)}catch(e){}
const css=document.createElement('style');css.textContent='.stn{display:flex;flex:none;gap:0;margin-right:6px}.stn a{display:grid;place-items:center;min-height:36px;padding:0 12px;color:#aab4cd;text-decoration:none;font:700 18px/1 var(--hd);border-bottom:3px solid transparent;border-top:3px solid transparent}.stn a:hover{color:#fff}.stn a[aria-current]{color:#fff;border-bottom-color:#ffc83d}.stn a:focus-visible{outline:2px solid #7fd3ff;outline-offset:-2px}';document.head.append(css);
const url=id=>{const q=new URLSearchParams(location.search);q.set('studio',id);return location.pathname+'?'+q};
/* what descriptors must stay alive (M is read when it is needed): the game's own object is kept as it is, with two more things on it */
const api=Object.create(game,{nav:{value:()=>`<nav class="stn" aria-label="Verktyg i studion">${TOOLS.map(t=>`<a href="${url(t.id)}" data-tool="${t.id}" title="${t.t}"${t===now?' aria-current="page"':''}>${t.n}</a>`).join('')}</nav>`},
 /* a tool may have something to put away before the page is left */
 bind:{value:(el,leave)=>el.addEventListener('click',e=>{const a=e.target.closest('.stn a');if(!a)return;e.preventDefault();if(a.dataset.tool===now.id)return;if(leave&&leave()===false)return;location.assign(a.href)})}});
now.load().then(f=>f(api)).catch(e=>{console.error(e);const d=document.createElement('div');d.setAttribute('role','alert');d.style.cssText='position:fixed;inset:0;z-index:100000;display:grid;place-content:center;gap:12px;background:#0a0e19;color:#fff;font:500 16px/1.4 var(--bd);text-align:center;padding:24px';d.innerHTML=`<p>Verktyget kunde inte laddas. Kontrollera nätet och ladda om sidan.</p>${api.nav()}`;document.body.append(d);api.bind(d)});
};

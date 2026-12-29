/* ---------- actions ---------- */
ACT.nav=v=>go(v);
ACT.snd=()=>{SND.on=!SND.on;S.snd=SND.on?1:0;save();if(!SND.on)ambStop();else{ac();SFX.tap();if(M&&!M.over)ambStart()}if(document.querySelector('#ov .sets'))setOpen()};
/* .bye: a dialog on its way out; it takes no more taps and no longer counts as open */
ACT.close=()=>{const l=[...document.querySelectorAll('#ov .sh:not(.bye)')].pop();if(!l)return;l.classList.remove('in');l.classList.add('bye');setTimeout(()=>l.remove(),320)};
const EMB_COLS=['#0c9b5f','#14532d','#f5c542','#ffffff','#111827','#1d4ed8','#0ea5e9','#c8102e','#7c3aed','#f97316','#ec4899','#64748b'];
let ED=null;
const edC=()=>Object.assign({},ED,{ab:(ED.ab||'').trim().toUpperCase()||abbr(ED.name||'XI')});
function edRender(){const b=$('#edx');if(!b)return;const sp=b.closest('.shp'),st=sp.scrollTop,c=edC(),cap=v=>v[0].toUpperCase()+v.slice(1);
 const row=(k,list,lab)=>`<h4 class="rd">${lab}</h4><div class="chips wrap">${list.map(v=>`<button class="chip${ED[k]===v?' on':''}" data-a="ed" data-v="${k}:${v}">${cap(v)}</button>`).join('')}</div>`;
 const sw=(k,lab)=>`<h4 class="rd">${lab}</h4><div class="sws">${EMB_COLS.map(v=>`<button class="swt${ED[k]===v?' on':''}" style="background:${v}" data-a="ed" data-v="${k}:${v}" aria-label="${lab} ${v}"></button>`).join('')}</div>`;
 b.innerHTML=`<h3>Club identity</h3><div class="edp"><div class="edc">${crest(c)}</div><div class="edk"><span>Home kit</span><i style="background:linear-gradient(90deg,${c.c1} 72%,${c.c2} 72%)"></i><span style="margin-top:10px">Badge and kit update everywhere, including matches.</span></div></div>
 <label class="lbl">Club name<input maxlength="24" value="${esc(ED.name)}" autocomplete="off" data-in="name"></label>
 <label class="lbl">Badge initials<input maxlength="3" value="${esc(ED.ab||'')}" placeholder="${esc(abbr(ED.name||'XI'))}" autocomplete="off" data-in="ab"></label>
 ${row('sh',Object.keys(EMB_SH),'Shape')}${row('pat',['plain','halves','stripes','hoops','sash'],'Pattern')}${row('sym',Object.keys(EMB_SYM),'Symbol')}${sw('c1','Primary colour')}${sw('c2','Secondary colour')}
 <button class="btn w" data-a="edSave" style="margin-top:18px">Save club</button>`;sp.scrollTop=st}
ACT.ed=v=>{const i=v.indexOf(':');ED[v.slice(0,i)]=v.slice(i+1);edRender()};
ACT.edSave=()=>{if(ED.c1===ED.c2)return toast('Pick two different colours');if(badName(ED.name)||badName(ED.ab))return toast('That name is not allowed. Pick another one');S.name=(ED.name||'').trim().slice(0,24)||S.name;S.club={sh:ED.sh,pat:ED.pat,sym:ED.sym,c1:ED.c1,c2:ED.c2,ab:(ED.ab||'').trim().toUpperCase().slice(0,3)};ED=null;save();ACT.close();go(cur);toast('Club updated')};
document.addEventListener('input',e=>{const k=e.target.dataset.in;if(!k||!ED)return;ED[k]=e.target.value;const pv=$('#edx .edc');if(pv)pv.innerHTML=crest(edC())});

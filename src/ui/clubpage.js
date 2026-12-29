/* ---------- club page: badge, kits and stadium (opened from the badge in the top bar) ---------- */
let HQ=null;
const HQ_KROWS=[['c1','Base colour'],['c2','Pattern colour'],['sl','Sleeves'],['tr','Collar and cuffs'],['nu','Shirt number'],['sh','Shorts'],['so','Socks'],['gk','Goalkeeper']];
const HQ_GRN={stripes:'Stripes',wide:'Wide stripes',checks:'Checks',diagonal:'Diagonal',circles:'Circles',plain:'Plain'},HQ_GTN={classic:'Classic',deep:'Deep green',bright:'Bright',autumn:'Autumn'};
const HQ_NETS=['#f0f4fa','#111827','#facc15','#c8102e','#1d4ed8','#0c9b5f'];
function hqInit(){const c=JSON.parse(JSON.stringify(S.club||{}));HQ={tab:HQ&&HQ.tab||'kits',kw:'h',from:cur==='hq'?(HQ&&HQ.from)||'home':cur,
 d:{name:S.name,sh:c.sh||'shield',pat:c.pat||'plain',sym:c.sym||'none',c1:c.c1||'#0c9b5f',c2:c.c2||'#f5c542',ab:c.ab||'',kits:{h:kitGet(c,'h'),a:kitGet(c,'a')},st:stGet(c)}};HQ.o=JSON.stringify(HQ.d)}
const hqDirty=()=>HQ&&JSON.stringify(HQ.d)!==HQ.o;
const hqClub=()=>{const d=HQ.d;return{sh:d.sh,pat:d.pat,sym:d.sym,c1:d.c1,c2:d.c2,ab:(d.ab||'').trim().toUpperCase()||abbr(d.name||'XI')}};
ACT.rename=()=>{hqInit();go('hq')};
ACT.hqTab=v=>{HQ.tab=v;HQ.part=null;hqRe(1)};
ACT.hqKw=v=>{HQ.kw=v;hqRe()};
ACT.hqSub=v=>{HQ.last=null;(HQ.sub=HQ.sub||{})[HQ.tab]=v;hqRe(1)};
ACT.hqSet=v=>{const [grp,k,val]=v.split('|'),d=HQ.d;HQ.last=k;
 if(grp==='b')d[k]=val;
 else if(grp==='k'){const kt=d.kits[HQ.kw];if(k==='c1'&&kt.sl===kt.c1)kt.sl=val;kt[k]=val}
 else if(grp==='s')d.st[k]=val;
 tone(880,.03,{type:'triangle',vol:.03});hqRe()};
ACT.hqSwap=()=>{const k=HQ.d.kits[HQ.kw];[k.c1,k.c2]=[k.c2,k.c1];if(k.sl===k.c2)k.sl=k.c1;hqRe()};
ACT.hqBadgeCols=()=>{const k=HQ.d.kits[HQ.kw],d=HQ.d;k.c1=d.c1;k.c2=d.c2;k.sl=d.c1;k.tr=d.c2;k.nu=d.c2;k.so=d.c1;hqRe()};
ACT.hqRand=()=>{const k=HQ.d.kits[HQ.kw],cs=KIT_COLS,r=()=>pick(cs);let a=r(),b=r();while(colD(a,b)<140)b=r();Object.assign(k,{pat:pick(KIT_PATS),c1:a,c2:b,sl:R()<.6?a:b,tr:R()<.5?b:a===cs[0]?cs[4]:cs[0],co:pick(KIT_CO),sh:R()<.5?a:pick(['#ffffff','#111827',b]),so:R()<.5?a:b});k.nu=lum(k.c1)>.55?'#111827':'#ffffff';hqRe()};
ACT.hqReset=()=>{hqInit();hqRe()};
ACT.hqBack=()=>{if(hqDirty())return sheet(`<h3>Leave without saving?</h3><p class="note">Your changes to the club will be lost.</p><button class="btn w" data-a="hqSave">Save changes</button><button class="lnk" data-a="hqDrop" style="margin-top:8px;width:100%">Discard changes</button>`);const f=HQ.from;HQ=null;go(f||'home')};
ACT.hqDrop=()=>{ACT.close();const f=HQ.from;HQ=null;go(f||'home')};
ACT.hqSave=()=>{const d=HQ.d,nm=(d.name||'').trim();if(document.querySelector('#ov .sh'))ACT.close();
 if(!nm)return toast('Give your club a name');if(d.c1===d.c2)return toast('Pick two different badge colours');
 if(badName(nm)||badName(d.ab))return toast('That name is not allowed. Pick another one');
 if(d.st.tifo==='text'&&(!d.st.tx.trim()||badName(d.st.tx)))return toast(d.st.tx.trim()?'That banner text is not allowed':'Write something for the banner');
 const clean=k=>{const o={};for(const x of['pat','c1','c2','sl','tr','co','sh','so','nu','gk'])o[x]=k[x];return o};
 S.name=nm.slice(0,24);S.club={sh:d.sh,pat:d.pat,sym:d.sym,c1:d.c1,c2:d.c2,ab:(d.ab||'').trim().toUpperCase().slice(0,3),kits:{h:clean(d.kits.h),a:clean(d.kits.a)},st:{...d.st,tx:(d.st.tx||'').slice(0,18)}};
 save();HQ.o=JSON.stringify(HQ.d);renderTop();toast('Club saved');hqRe()};
/* The stage (3D) stays put while the options below it are redrawn, so nothing jumps when you try things out */
function hqRe(top){const v=$('#view');if(cur!=='hq'||!v)return;const o=v.querySelector('.ec-ho');if(!o)return;const st=o.scrollTop,vs=v.scrollTop;
 v.querySelector('.ec-hh').innerHTML=hqHead();v.querySelector('.ec-ht').innerHTML=hqTabs();v.querySelector('.ec-hc').innerHTML=hqOver();o.innerHTML=hqOpts();v.querySelector('.ec-hv').hidden=!hqDirty();
 v.querySelector('.ec-hs').dataset.t=HQ.tab;o.scrollTop=top?0:st;v.scrollTop=top?0:vs;hqDraw();h3Sync()}
const HQ_SUB={badge:{name:'Name',sh:'Shape',sym:'Symbol',pat:'Pattern',col:'Colours'},kits:{pat:'Pattern',col:'Colours',co:'Collar'},stadium:{gr:'Grass',tifo:'Banner',ad:'Boards',fans:'Stands',goal:'Goals'}};
const hqSub=()=>{const k=Object.keys(HQ_SUB[HQ.tab]),x=HQ.sub&&HQ.sub[HQ.tab];return k.includes(x)?x:k[HQ.tab==='badge'?1:0]};
const hqHead=()=>`<button class="ec-hb" data-a="hqBack" aria-label="Back"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.600" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg></button><h1>Edit club</h1>${hqDirty()?'<button class="btn2 sm" data-a="hqReset">Undo all</button>':''}`;
const hqTabs=()=>['badge','kits','stadium'].map((v,i)=>`<button class="${HQ.tab===v?'on':''}" data-a="hqTab" data-v="${v}">${['Badge','Kits','Stadium'][i]}</button>`).join('');
const hqOver=()=>HQ.tab==='badge'?`<div class="ec-hcr">${crest(hqClub())}</div><b>${esc(HQ.d.name||'Your club')}</b>`:HQ.tab==='kits'?`<div class="ec-hkw"><button class="${HQ.kw==='h'?'on':''}" data-a="hqKw" data-v="h">Home</button><button class="${HQ.kw==='a'?'on':''}" data-a="hqKw" data-v="a">Away</button></div>`:'';
function hqOpts(){const d=HQ.d,t=HQ.tab,k=d.kits[HQ.kw],q=hqSub();
 const tiles=(grp,key,cur0,items,cls='')=>`<div class="ec-hg ${cls}">${items.map(([v,lab,inner])=>`<button class="${cur0===v?'on':''}" data-a="hqSet" data-v="${grp}|${key}|${v}">${inner}<span>${lab}</span></button>`).join('')}</div>`;
 const opts=(grp,key,cur0,o)=>`<div class="ec-hr">${Object.entries(o).map(([v,l])=>`<button class="${cur0===v?'on':''}" data-a="hqSet" data-v="${grp}|${key}|${v}">${l}</button>`).join('')}</div>`;
 const pal=(grp,key,cur0,cols)=>{const own=!cols.includes(cur0);return`<div class="ec-hp">${cols.map(c=>`<button class="${cur0===c?'on':''}" style="--c:${c};--k:${lum(c)>.5?'#10141f':'#fff'}" data-a="hqSet" data-v="${grp}|${key}|${c}" aria-label="Colour ${c}"></button>`).join('')}<label class="${own?'on':''}" style="${own?`--c:${cur0};--k:${lum(cur0)>.5?'#10141f':'#fff'}`:''}" title="Pick your own colour"><input type="color" value="${cur0}" data-hqc="${grp}|${key}" aria-label="Pick your own colour"></label></div>`};
 const parts=(list,cur0,src)=>`<div class="ec-hq2">${list.map(([key,lab])=>`<button class="${cur0===key?'on':''}" data-a="hqPart" data-v="${key}"><i style="background:${src[key]}"></i>${lab}</button>`).join('')}</div>`;
 let h=`<div class="ec-hu">${Object.entries(HQ_SUB[t]).map(([v,l])=>`<button class="${q===v?'on':''}" data-a="hqSub" data-v="${v}">${l}</button>`).join('')}</div>`;
 if(t==='badge'){const bc=hqClub(),pt=HQ.part==='c2'?'c2':'c1',m=x=>`<b class="ec-hm">${crest({...bc,...x})}</b>`;
  h+=q==='name'?`<div class="ec-hi"><label><span>Club name</span><input maxlength="24" value="${esc(d.name)}" autocomplete="off" data-hq="name"></label><label class="ab"><span>Initials</span><input maxlength="3" value="${esc(d.ab)}" placeholder="${esc(abbr(d.name||'XI'))}" autocomplete="off" data-hq="ab"></label></div>`
  :q==='sh'?tiles('b','sh',d.sh,Object.keys(EMB_SH).map(v=>[v,EMB_N[v],m({sh:v})]))
  :q==='sym'?tiles('b','sym',d.sym,Object.keys(EMB_SYM).map(v=>[v,EMB_SN[v],m({sym:v})]))
  :q==='pat'?tiles('b','pat',d.pat,EMB_PAT.map(v=>[v,EMB_PN[v],m({pat:v})]))
  :parts([['c1','Main colour'],['c2','Second colour']],pt,d)+pal('b',pt,d[pt],EMB_COLS)}
 else if(t==='kits'){const pts=HQ_KROWS.filter(([key])=>key!=='c2'||k.pat!=='plain'),pt=pts.some(([key])=>key===HQ.part)?HQ.part:'c1';
  h+=q==='pat'?tiles('k','pat',k.pat,KIT_PATS.map(v=>[v,KIT_PN[v],`<canvas data-kp="${v}" width="10" height="10"></canvas>`]))
  :q==='co'?tiles('k','co',k.co,[['v','V-neck'],['crew','Crew neck'],['polo','Polo']].map(([v,l])=>[v,l,`<canvas data-kc="${v}" width="10" height="10"></canvas>`]),'big')
  :parts(pts.map(([key,lab])=>[key,{tr:'Collar',nu:'Number',gk:'Keeper'}[key]||lab.replace(' colour','')]),pt,k)+pal('k',pt,k[pt],KIT_COLS);
  h+=`<div class="ec-ha"><button class="btn2" data-a="hqBadgeCols">Use badge colours</button><button class="btn2" data-a="hqSwap">Swap colours</button><button class="btn2" data-a="hqRand">Surprise me</button></div><p class="ec-hn">You wear the home kit in every match. If it clashes, the other team changes.</p>`}
 else{const s=d.st;
  h+=q==='gr'?tiles('s','gr',s.gr,ST_GR.map(v=>[v,HQ_GRN[v],`<canvas data-gr="${v}" width="10" height="10"></canvas>`]),'gr')+`<h4>Shade</h4><div class="ec-hr">${Object.entries(ST_GT).map(([v,[a,b2]])=>`<button class="${s.gt===v?'on':''}" data-a="hqSet" data-v="s|gt|${v}"><i style="background:linear-gradient(90deg,${a} 50%,${b2} 50%)"></i>${HQ_GTN[v]}</button>`).join('')}</div>`
  :q==='tifo'?opts('s','tifo',s.tifo,{off:'No banner',name:'Club name',text:'Own text'})+(s.tifo==='text'?`<div class="ec-hi"><label><span>Text on the banner</span><input maxlength="18" value="${esc(s.tx)}" autocomplete="off" data-hq="tx" placeholder="Come on you reds"></label></div>`:'')+'<p class="ec-hn">The banner hangs behind the goal in your home kit colours.</p>'
  :q==='ad'?opts('s','ad',s.ad,{spons:'Sponsors',mix:'Mixed',club:'Your club'})+'<p class="ec-hn">The boards around the pitch, in every match you play.</p>'
  :q==='fans'?opts('s','fans',s.fans,{mix:'Mixed crowd',club:'Your colours'})+'<h4>Seats</h4>'+pal('s','seat',s.seat,ST_SEAT)
  :'<h4>Corner flags</h4>'+pal('s','fl',s.fl,KIT_COLS)+'<h4>Goal nets</h4>'+pal('s','net',s.net,HQ_NETS)}
 return h}
VIEWS.hq=()=>{if(!HQ)hqInit();requestAnimationFrame(()=>{hqDraw();h3Go()});
 return`<div class="ec-hx"><div class="ec-hh">${hqHead()}</div><section class="ec-hs" data-t="${HQ.tab}"><canvas class="hqkit" width="10" height="10"></canvas><canvas class="hqst" width="10" height="10"></canvas><div class="ec-hc">${hqOver()}</div></section><div class="ec-hw"><nav class="ec-ht">${hqTabs()}</nav><div class="ec-ho">${hqOpts()}</div><div class="ec-hv"${hqDirty()?'':' hidden'}><button class="btn w" data-a="hqSave">Save changes</button></div></div></div>`};
document.addEventListener('input',e=>{const v=e.target.dataset&&e.target.dataset.hqc;if(!v||!HQ)return;const[g,k]=v.split('|'),c=e.target.value;if(!HEX.test(c))return;const kt=HQ.d.kits[HQ.kw];HQ.last=k;
 if(g==='b')HQ.d[k]=c;else if(g==='s')HQ.d.st[k]=c;else{if(k==='c1'&&kt.sl===kt.c1)kt.sl=c;kt[k]=c}
 const l=e.target.parentElement;l.style.setProperty('--c',c);l.style.setProperty('--k',lum(c)>.5?'#10141f':'#fff');const o=$('#view .ec-hc');if(o)o.innerHTML=hqOver();h3Sync()});
document.addEventListener('change',e=>{if(e.target.dataset&&e.target.dataset.hqc)hqRe()});

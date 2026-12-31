VIEWS.draft=()=>{const d=S.draft;if(!d)return VIEWS.play();
 const head=(m='',t)=>tkHead('#7a3ff0','Draft',{form:'Step 1 of 3',cap:'Step 2 of 3',pick:'Step 3 of 3',play:DRN[d.round],done:'Draft complete'}[d.step],t||{form:'Pick a formation',cap:'Pick your captain',pick:'Pick your squad'}[d.step],m,'cloth');
 if(d.step==='form')return head()+`<div class="fgrid">${Object.keys(FORM).map(k=>`<button class="tl fopt" data-a="dForm" data-v="${k}">${formSVG(k)}<b>${FN[k]}</b></button>`).join('')}</div>`;
 if(d.step==='cap')return head('<p>He starts in his own position. Pick one of five.</p>')+`<div class="grid">${d.capOpts.map(id=>`<button class="cell" data-a="dCap" data-v="${id}">${card(P[id],'shine')}</button>`).join('')}</div>`;
 const T=team(d.xi,d.f),left=d.xi.filter(x=>x==null).length;
 if(d.step==='pick')return head(left?`<p>${left} pick${left>1?'s':''} left</p>`:'<button class="tkband" data-a="dLock">Lock in squad</button>')+sqbarHTML(T)+pitchHTML(d.f,d.xi,T,'dSlot');
 const lad=`<div class="ladder">${DRN.map((n,r)=>`<div class="${r<d.wins?'won':r===d.round&&d.step==='play'?'nx':''}"><i></i><span>${n}</span></div>`).join('')}</div>`;
 const rt=`<h2 class="h">Rewards</h2><div class="rws">${DRAFT.rw.map((x,w)=>`<div class="${w===d.wins?'on':''}"><b>${w}</b><span>win${w===1?'':'s'}</span><div class="sbr">${rwText(x)}</div></div>`).join('')}</div>`;
 if(d.step==='play'){const o=d.opps[d.round];return head(`<p>Rated ${o.rating}</p><button class="tkband" data-a="dPlay">Play match</button>`,esc(o.name))+lad+sqbarHTML(T)+rt+`<button class="lnk" data-a="dQuit">Retire from draft</button>`}
 return head(`<p>${rwText(DRAFT.rw[d.wins])}</p><button class="tkband" data-a="dClaim">Claim rewards</button>`,`${d.wins} win${d.wins===1?'':'s'}`)+lad};

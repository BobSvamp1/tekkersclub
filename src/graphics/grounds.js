// Visual presets, independent of ARV geometry. No gameplay or save state.
/* the time of the year (M.szn, only in a career): the leaves on the trees, the land around, how tired the grass is and how hard the pitch has been used by then */
const SZN={summer:{leaf:['#3f6a2f','#4c7a36','#5a7f38','#38602d'],birch:[85,113,59],land:'#466133',grass:['#6f8a3a',0],load:0},
 autumn:{leaf:['#b0752a','#c08a2e','#9a4f24','#7f7a30'],birch:[176,132,46],land:'#5f6336',grass:['#8a8b3c',.16],load:.10},
 winter:{leaf:['#6b6252','#5d564a','#776c5a','#544f45'],birch:[112,102,88],land:'#5c6142',grass:['#7f8048',.34],load:.26},
 spring:{leaf:['#6f9a3c','#7fa746','#5d8a35','#8aa84e'],birch:[118,150,66],land:'#54713a',grass:['#7d9a40',.06],load:.20}},szn=()=>SZN[M&&M.szn]||SZN.summer;
const GROUND_PROFILES={
 grassroots:{quality:.52,maintenance:.46,density:.66,variation:.94,wear:.78,soil:.75,mud:.75,moisture:.22,drainage:.38,lineWear:.6,irregularity:.85,pattern:'wide',surface:'natural'},
 regional:{quality:.69,maintenance:.68,density:.8,variation:.55,wear:.48,soil:.44,mud:.46,moisture:.19,drainage:.61,lineWear:.34,irregularity:.5,pattern:'stripes',surface:'natural'},
 professional:{quality:.87,maintenance:.86,density:.92,variation:.29,wear:.27,soil:.24,mud:.25,moisture:.14,drainage:.83,lineWear:.17,irregularity:.21,pattern:'stripes',surface:'natural'},
 elite:{quality:.98,maintenance:.98,density:.99,variation:.14,wear:.08,soil:.07,mud:.12,moisture:.13,drainage:.96,lineWear:.05,irregularity:.08,pattern:'stripes',surface:'hybrid'}
};
function groundProfile(st,weather,conditions={}){
 const ar=st.ar,options=st.environment||{};
 const tier=Object.hasOwn(GROUND_PROFILES,options.tier)?options.tier:
  ar?.lv===2?'grassroots':ar?.lv===1?'regional':ar?.lv===0&&ar.sd%3!==1?'elite':'professional';
 const p={...GROUND_PROFILES[tier]},unit=x=>Math.min(1,Math.max(0,x));
 for(const k of Object.keys(p))if(typeof p[k]==='number'&&Number.isFinite(options[k]))p[k]=unit(options[k]);
 if(['natural','hybrid','synthetic'].includes(options.surface))p.surface=options.surface;
 if(ST_GR.includes(options.pattern))p.pattern=options.pattern;
 else if(st.gr&&ST_GR.includes(st.gr))p.pattern=st.gr;
 const load=Number.isFinite(conditions.load)?unit(conditions.load):0;
 const water=unit(p.moisture+(weather==='rain'?.86:0)*(1-.68*p.drainage));
 const loss=unit((1-p.quality)*.42+(1-p.maintenance)*.34+load*.52+water*(1-p.drainage)*.48);
 const earth=p.surface==='synthetic'?0:p.surface==='hybrid'?.65:1;
 return {...p,tier,seed:ar?.sd||0,water,loss,traffic:unit(p.wear+.45*loss+.3*load),
  exposed:earth*unit(p.soil+.58*loss),slurry:earth*water*water*p.mud,
  /* the village ground: every small one of the shape the changing room and the wood were laid out for */local:options.site==='asmyra'&&ar?.lv===2&&ar.sd%ARV[2].length===0};
}
/* whose ground it is, short enough for a board */
const homeName=()=>{const c=M&&M.A||{},n=String(c.name||c.ab||'').toUpperCase();return n.length>18?String(c.ab||n.slice(0,18)).toUpperCase():n||'BYGDENS IF'};
function localBoards(){
 const c=g3Cv(512,384),ctx=c.getContext('2d'),r=mulberry(112);
 const panels=[['BYGDENS TRÄ','#e2ddcb','#264735'],['FJÄLLBYGDENS EL','#254359','#f6e3ae'],['BYGDEBAGERIET','#eadfc6','#833629'],
 ['MYRÅNS ÅKERI','#90362a','#fff2dd'],['SKOG & MARK','#2d5040','#f9f4dc'],[homeName(),'#e5e3d8','#204366']];
 ctx.textAlign='center';ctx.textBaseline='middle';
 panels.forEach(([label,bg,fg],i)=>{
  const y=64*i;
  ctx.fillStyle=bg;ctx.fillRect(0,y,512,64);
  ctx.fillStyle=fg;ctx.font=(i%2?'italic 800 36px sans-serif':'bold 34px serif');
  ctx.fillText(label,256,y+33,438);
  for(const x of [6,503])ctx.fillRect(x,y+5,3,54);
  ctx.fillStyle='rgba(56,38,26,.14)';
  for(let j=0;j<90;j++)ctx.fillRect(r()*512,y+49+r()*14,1+r()*7,r()*3);
 });
 return c;
}

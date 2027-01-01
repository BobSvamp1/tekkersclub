/* ---------- the seasons: what the weather and the light are on the day of a match ----------
   It follows from the date in the calendar and from where the ground lies, and it is the same every time the match is opened. For every month from January:
   how likely snow on the pitch, rain, and a match under the lights are. North: Sweden and its like. Middle: England, Germany. South: Spain, Italy */
const CLIM={north:{s:[.96,.94,.55,.10,0,0,0,0,0,.05,.45,.90],r:[.02,.03,.15,.25,.18,.14,.16,.20,.26,.34,.28,.06]},
 middle:{s:[.78,.70,.18,.02,0,0,0,0,0,0,.10,.66],r:[.14,.16,.30,.28,.20,.16,.14,.18,.24,.32,.38,.22]},
 south:{s:[.34,.26,.03,0,0,0,0,0,0,0,.02,.26],r:[.24,.24,.24,.20,.10,.05,.03,.05,.12,.24,.30,.28]}},
 CLNAT={Sweden:'north',Norway:'north',Finland:'north',Denmark:'north',Iceland:'north',Russia:'north',Estonia:'north',Latvia:'north',Lithuania:'north',Canada:'north',Spain:'south',Italy:'south',Portugal:'south',Greece:'south',Turkey:'south',Croatia:'south',Morocco:'south',Algeria:'south',Egypt:'south',Brazil:'south',Argentina:'south',Mexico:'south',Australia:'south'},
 YEAR=['winter','winter','spring','spring','spring','summer','summer','summer','autumn','autumn','autumn','winter'];
/* d: the date. nat: the country of the ground. k: a number of its own for this match */
function seasonDay(d,nat,k){const m=d.getUTCMonth(),q=CLIM[CLNAT[nat]||'middle'],r=rnd(C.seed*7+k*131+d.getTime()/864e5),u=r(),v=r(),l=r(),a=r(),dark=[.52,.42,.30,.24,.20,.16,.16,.22,.28,.36,.46,.54][m],low=dark+[.20,.20,.18,.18,.18,.18,.18,.18,.20,.22,.22,.20][m];
 const tod=l<dark?'night':l<low?'dusk':'day',w=q.s[m],snow=u<w,rain=!snow&&v<q.r[m]/(1-Math.min(.9,w)*.5);
 /* deep in the winter it lies thick, at both ends of it there are only patches left */return{szn:YEAR[m],wx:snow?'snow':rain?'rain':tod==='night'?'night':'day',tod,...(snow?{sn:+(.34+.34*w+.28*(a-.5)).toFixed(2),fall:r()<.34?1:0}:{})}}
/* the next match of the club, and one for the country. Big finals in the summer are played in the heat */
const clubDay=(n,home)=>seasonDay(dOf(C.season,n.t),cntIn(cnOf(home)).nat,n.t),
 landDay=(N,home)=>{const c=N.where!=='q',d=c?new Date(Date.UTC(2026+C.season,5,12+(N.i||0)*4)):dOf(C.season,C.t);return seasonDay(d,c?'Spain':NATIONS[home]&&NATIONS[home].n,900+(N.i||0))};

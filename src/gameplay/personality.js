/* ---------- what kind of footballer he is ---------- */
/* two men with the same numbers do not make the same choice. A nature comes from what he is good at and a little from who he is: the same man is always the same. [name, what the others
   say about him, what he leans on, where he plays]. It tips a choice that is close, it never makes a bad one good */
const NAT={shoot:['Shoots on sight','He sees the goal before he sees you.',s=>s[1]-s[2],'ST LW RW CAM CM'],thru:['Looks for the killer ball','Start your run early. He has already seen it.',s=>s[2]-s[1]*.5-s[5]*.5,'CAM CM LW RW CDM ST'],
 drib:['Takes his man on','Give him the ball and give him room.',s=>s[3]*.7+s[0]*.3-s[2],'LW RW LM RM CAM ST LWB RWB'],safe:['Keeps it simple','He hardly ever gives it away.',s=>s[2]*.6+s[4]*.4-s[3],'CB CDM CM LB RB'],
 long:['Plays it early and long','Look up when he gets it. It comes at once.',s=>s[2]*.6+s[5]*.4-s[3],'CB CDM CM LB RB']};
const natOf=(pos,st,name)=>{if(pos==='GK'||!st)return null;let h=7;for(const c of name)h=(h*31+c.charCodeAt(0))|0;let b=null,bs=5;for(const k in NAT){if(!NAT[k][3].split(' ').includes(pos))continue;const v=e2cl(NAT[k][2](st),-14,14)*.6+hsh(h+k.charCodeAt(0)*131)%19;if(v>bs){bs=v;b=k}}return b&&bs>11?{k:b,v:e2cl(.45+(bs-11)/22,.45,1)}:null};
const NATC=new WeakMap();
function e2Nature(p){const c=P[p.id];if(!c||!p.slot)return null;let q=NATC.get(c);if(q===undefined)NATC.set(c,q=natOf(c.pos,c.st,(c.first||'')+c.last));return q}
/* what it is worth to him, on top of what it is worth */
function e2Lean(n,o,c,dg,press){if(!n||o.side===0&&M.ctl&&M.ctl.me===o)return 0;const v=n.v,p=c.k==='pass',u=Math.max(0,c.u);
 switch(n.k){
  case'shoot':return c.k==='shot'?v*(.30*u+(dg<24?.012:0)):p&&dg<20?-.006*v:0;
  case'thru':return p&&c.mode==='t'&&c.ps>.5?v*(.24*u+.016):p&&c.mode==='g'&&(c.ty-o.e.y)*e2dir(o.side)>9&&c.ps>.55?v*(.10*u+.004):c.k==='shot'&&dg>16?-.12*u*v:0;
  case'drib':return c.k==='drib'?v*(.10*u+(press>.15&&press<.8?.007:.003)):c.k==='skill'?v*(.12*u+.012):0;
  case'safe':return p&&c.mode==='g'&&c.ps>.82&&c.d<22?v*.007:p&&c.ps<.7?-.012*v:c.k==='drib'||c.k==='skill'?-.006*v:0;
  case'long':return p&&c.mode==='l'&&!c.cross&&c.d>24&&c.ps>.55?v*.025:c.k==='hold'||c.k==='drib'?-.003*v:0;
 }return 0}

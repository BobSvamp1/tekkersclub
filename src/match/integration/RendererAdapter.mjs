import { matchLength, matchClamp } from '../core/Math.mjs';
// Keep the previous tick in pitch units. Only interpolate for the draw call.
export function markFrame(E,M){for(const p of M.pl){const e=p.e,o=e.o||(e.o={});o.x=e.x;o.y=e.y;o.ph=p.ph;o.pose=p.pose;o.pt=p.pt;o.dr=p.drive;o.cu=p.cut}
 const b=E.ball,o=b.o||(b.o={});o.x=b.x;o.y=b.y;o.z=b.z;const r=M.ref&&M.ref.e;if(r){const q=r.o||(r.o={});q.x=r.x;q.y=r.y}}
export function showFrame(E,on,M){const T=E.show||(E.show=[]);if(!on){if(!E.shown)return;E.shown=0;for(const f of T)f[0].x=f[1],f[0].y=f[2],f[0].ph=f[3],f[0].pt=f[4],f[0].drive=f[5],f[0].cut=f[6];const b=M.ball,s=E.sb;b.x=s[0];b.y=s[1];b.z=s[2];return}
 if(E.shown||!E.on||E.rep||M.rep||M.on==='guest'||M.over||!E.ball.o)return;const w=matchClamp(E.rem,0,1),v=1-w,b=E.ball,k=b.o;E.shown=1;T.length=0;
 for(const p of M.pl){const e=p.e,o=e.o;if(p.gone||!o)continue;T.push([p,p.x,p.y,p.ph,p.pt,p.drive,p.cut]);if(Math.abs(e.x-o.x)+Math.abs(e.y-o.y)>.9)continue;
  p.x-=(e.x-o.x)*v/68;p.y-=(e.y-o.y)*v/105;p.ph-=(p.ph-o.ph)*v;if(o.dr!=null){p.drive-=(p.drive-o.dr)*v;p.cut-=(p.cut-o.cu)*v}if(p.pose)p.pt=Math.max(o.pose===p.pose&&p.pt>=o.pt?o.pt:0,p.pt-v*1000/60)}
 const r=M.ref,q=r&&r.e&&r.e.o;if(q){T.push([r,r.x,r.y,r.ph,r.pt,r.drive,r.cut]);if(Math.abs(r.e.x-q.x)+Math.abs(r.e.y-q.y)<.9){r.x-=(r.e.x-q.x)*v/68;r.y-=(r.e.y-q.y)*v/105}}
 E.sb=[M.ball.x,M.ball.y,M.ball.z];if(Math.abs(b.x-k.x)+Math.abs(b.y-k.y)<1.5){M.ball.x-=(b.x-k.x)*v/68;M.ball.y-=(b.y-k.y)*v/105;M.ball.z-=(b.z-k.z)*v/3.2}}
export function syncFrame(E,M){const b=E.ball;M.ball.x=b.x/68;M.ball.y=b.y/105;M.ball.z=b.z/3.2;M.carrier=E.own||(E.dead&&E.dead.gkh?E.dead.taker:null);{const D=E.dead,tk=D&&D.k==='throw'&&D.taker;M.held=tk&&matchLength(tk.e.x-D.x,tk.e.y-D.y)<1.6?tk:null}M.carSide=E.own?E.own.side:E.lts;
 for(const p of M.pl){const e=p.e;if(!e)continue;p.x=e.x/68;p.y=e.y/105;p.vx=e.vx/68000;p.vy=e.vy/105000}
 if(M.ref&&M.ref.e){const r=M.ref.e;M.ref.ph=(M.ref.ph||0)+Math.min(1,Math.hypot(r.x-M.ref.x*68,r.y-M.ref.y*105))*2;
 M.ref.x=r.x/68;M.ref.y=r.y/105;M.ref.vx=r.vx/68000;M.ref.vy=r.vy/105000}}

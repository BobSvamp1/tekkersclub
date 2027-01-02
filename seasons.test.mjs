/* the seasons of a career (src/career/seasons.js): the calendar decides the weather, and it is the same each time the match is opened */
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const src=readFileSync(new URL('./src/career/seasons.js',import.meta.url),'utf8');
const mulberry=a=>()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const day=new Function('C','rnd',src+';return seasonDay')({seed:907},mulberry),at=(y,m,d)=>new Date(Date.UTC(y,m,d));
const many=(m,nat)=>Array.from({length:400},(_,i)=>day(at(2026+i%20,m,1+i%27),nat,i%38));
test('there is snow on the pitch in the winter, most of all in the north, and never in the summer',()=>{
 const s=(m,n)=>many(m,n).filter(x=>x.wx==='snow').length/400;
 assert.ok(s(0,'Sweden')>.9);assert.ok(s(0,'England')>.68&&s(0,'England')<.88);assert.ok(s(0,'Spain')<.45&&s(0,'Spain')>.2);assert.ok(s(0,'A country of his own')>.6);
 for(const n of['Sweden','England','Spain'])for(const m of[4,5,6,7,8])assert.equal(s(m,n),0);
});
test('the same match has the same weather each time, and everything in it can be drawn',()=>{
 for(let m=0;m<12;m++)for(const x of many(m,'Sweden')){assert.ok(['day','night','rain','snow'].includes(x.wx)&&['day','dusk','night'].includes(x.tod)&&['winter','spring','summer','autumn'].includes(x.szn));if(x.wx==='snow')assert.ok(x.sn>=.2&&x.sn<=.95&&(x.fall===0||x.fall===1),JSON.stringify(x));if(x.wx==='night')assert.equal(x.tod,'night')}
 assert.deepEqual(day(at(2027,0,9),'Sweden',20),day(at(2027,0,9),'Sweden',20));
});
test('falling snow is part of the ground: nothing of it is painted on the glass, and no roof or lens gets any',()=>{
 const hud=readFileSync(new URL('./src/ui/hud.js',import.meta.url),'utf8'),sn=readFileSync(new URL('./src/graphics/snow.js',import.meta.url),'utf8'),fr=readFileSync(new URL('./src/graphics/frame.js',import.meta.url),'utf8');
 assert.match(hud,/function wxDraw\(c,W,H\)\{[^\n]*if\(M\.wx!=='rain'\)return/);assert.ok(fr.indexOf('flakeDraw(g,dt)')>fr.indexOf('skDraw(g,rigs)')&&fr.indexOf('flakeDraw(g,dt)')<fr.indexOf('dofDraw(g);postDraw(g)'));
 /* a flake stays in its place when the box moves with the camera */const mod=(a,b)=>a-b*Math.floor(a/b),at=(s,c)=>mod(s-c,76)+c;for(const s of[3,40,71])assert.ok(Math.abs(at(s,-20)-at(s,-18))<1e-9||Math.abs(Math.abs(at(s,-20)-at(s,-18))-76)<1e-9);assert.match(sn,/q=mod\(s-uC,uB\),p=q\+uC/)});

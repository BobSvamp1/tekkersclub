/* the game is written in src and put together by scripts/build.mjs */
import test from 'node:test';
import assert from 'node:assert/strict';
import {execFileSync,spawnSync} from 'node:child_process';
import {cpSync,mkdtempSync,readFileSync,writeFileSync,rmSync,mkdirSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';
const root=fileURLToPath(new URL('.',import.meta.url));
const copy=fn=>{const d=mkdtempSync(join(tmpdir(),'tk-'));try{for(const x of['src','scripts'])cpSync(join(root,x),join(d,x),{recursive:true});mkdirSync(join(d,'public'));cpSync(join(root,'public/index.html'),join(d,'public/index.html'));return fn(f=>join(d,f),(...a)=>spawnSync(process.execPath,[join(d,'scripts/build.mjs'),...a],{encoding:'utf8'}))}finally{rmSync(d,{recursive:true,force:true})}};
const swap=(f,a,b)=>{const t=readFileSync(f,'utf8');assert.ok(t.includes(a),a);writeFileSync(f,t.replace(a,()=>b))};

test('the page is what src gives, and no file is longer than a person can read',()=>{
 execFileSync(process.execPath,['scripts/build.mjs','--check'],{cwd:root});
 for(const m of readFileSync(join(root,'src/page.html'),'utf8').matchAll(/^@@ (.+\.js)$/gm))assert.ok(readFileSync(join(root,'src',m[1]),'utf8').split('\n').length<=620,m[1]+' should be divided');
});
test('a change in the page can be taken back into the file it belongs to, and is never lost by building',()=>copy((f,run)=>{
 swap(f('public/index.html'),'worn*.62*grass','worn*.61*grass');swap(f('public/index.html'),'<title>','<title>New ');
 assert.equal(run('--check').status,1);const b=run();assert.equal(b.status,1);assert.match(b.stderr,/--adopt/);
 const a=run('--adopt');assert.equal(a.status,0,a.stderr);assert.deepEqual(a.stdout.match(/^src\/\S+$/gm).sort(),['src/graphics/grass.js','src/page.html']);
 assert.ok(readFileSync(f('src/graphics/grass.js'),'utf8').includes('worn*.61*grass'));
 const c=run();assert.equal(c.status,0,c.stderr);assert.equal(run('--check').status,0);
}));
test('mistakes are told with the file they are in: a name used twice, a file nobody asks for, code that does not hold',()=>copy((f,run)=>{
 const ui=f('src/ui/hud.js'),t=readFileSync(ui,'utf8');
 writeFileSync(ui,t+'function e2Ball(){}\n');assert.match(run().stderr,/e2Ball.*gameplay\/ball\.js.*ui\/hud\.js/);
 writeFileSync(ui,'const zz=;\n'+t);assert.match(run().stderr,/src\/ui\/hud\.js:1/);
 writeFileSync(ui,t);writeFileSync(f('src/ui/lost.js'),'\n');assert.match(run().stderr,/lost\.js/);
}));

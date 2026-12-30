/* Puts the game together: src/page.html says which files and in what order, public/index.html is what comes out.
   node scripts/build.mjs           build
   node scripts/build.mjs --check   only say whether public/index.html is what src would give
   node scripts/build.mjs --adopt   somebody has changed public/index.html by hand: take those changes back into src
   See src/README.md */
import {readFileSync,writeFileSync,existsSync,readdirSync,mkdirSync} from 'node:fs';
import {dirname} from 'node:path';
import {createHash} from 'node:crypto';
import {Script} from 'node:vm';
import {matchBundle} from './match-bundle.mjs';
const SRC=new URL('../src/',import.meta.url),PAGE=new URL('../public/index.html',import.meta.url),read=u=>readFileSync(u,'utf8').replace(/\r\n/g,'\n');
const sha=s=>createHash('sha256').update(s).digest('hex').slice(0,16),mark=f=>`/* @file src/${f} */`,MARK=/^\/\* @file src\/(\S+) \*\/$/,STAMP=/<!-- built from src: ([0-9a-f]{16}) -->\n?$/;
const stop=t=>{console.error(t);process.exit(1)};
const shell=read(new URL('page.html',SRC)),parts=[...shell.matchAll(/^@@ (.+)$/gm)].map(m=>m[1]);
const old=existsSync(PAGE)?read(PAGE):'',stamp=(old.match(STAMP)||[])[1],body=old.replace(STAMP,''),byHand=!!old&&stamp!==sha(body);

function build(){
 const seen=new Set();
 const page=shell.replace(/^@@ (.+)$/gm,(_,f)=>{
  if(f==='match-bundle')return matchBundle();
  if(seen.has(f))stop(`src/page.html names ${f} twice`);seen.add(f);
  const u=new URL(f,SRC);if(!existsSync(u))stop(`src/${f} is named in src/page.html but is not there`);
  const t=read(u).replace(/\n*$/,'');
  /* a profile of numbers is a plain JSON file: in the page it gets a name */
  return mark(f)+'\n'+(f.endsWith('.json')?'const GP_FILE=\n'+JSON.stringify(JSON.parse(t),null,1)+'\n;':t);
 });
 /* a file nobody asks for would be code that is never run */
 for(const d of new Set(parts.filter(f=>f.includes('/')).map(f=>f.split('/')[0])))for(const f of readdirSync(new URL(d+'/',SRC),{recursive:true}).map(f=>d+'/'+String(f).replace(/\\/g,'/')))if(/\.(js|css)$/.test(f)&&!seen.has(f))stop(`src/${f} is not named in src/page.html`);
 /* the files share one scope: two functions with the same name would quietly replace each other. The career and its databases have a scope of their own */
 const names={game:new Map(),career:new Map()};
 for(const f of parts)if(f.endsWith('.js')){const N=names[/^(career|database)\//.test(f)?'career':'game'];for(const m of read(new URL(f,SRC)).matchAll(/^(?:async )?function (\w+)\(/gm)){if(N.has(m[1]))stop(`${m[1]} is written both in src/${N.get(m[1])} and in src/${f}`);N.set(m[1],f)}}
 try{new Script(page.split('<script>')[1].split('</script>')[0],{filename:'public/index.html'})}catch(e){stop(where(page,e))}
 return page;
}
/* a mistake in the code is told as a file and a line in src, not as a line in the whole page */
function where(page,e){const n=+(String(e.stack).match(/index\.html:(\d+)/)||[])[1],L=page.slice(page.indexOf('<script>')).split('\n');let f='',k=0;for(let i=0;i<n;i++){const m=(L[i]||'').match(MARK);if(m){f=m[1];k=0}else k++}return`${e.message}${f?`\n  src/${f}:${k}`:''}`}

function adopt(){
 const out=new Map(),keep=[];let at=null,skip=false;
 for(const l of body.split('\n')){
  const m=l.match(MARK);
  if(m){at=m[1];out.set(at,[]);keep.push('@@ '+at);continue}
  if(/^\/\/ <match-bundle/.test(l)){skip=true;at=null;keep.push('@@ match-bundle');continue}
  if(/^\/\/ <\/match-bundle>/.test(l)){skip=false;continue}
  if(skip)continue;
  if(at&&(l==='</style>'||l==='}'&&out.get(at)&&at===parts.filter(f=>f.endsWith('.js')).at(-1)))at=null;
  if(at)out.get(at).push(l);else keep.push(l);
 }
 if(!out.size)stop('public/index.html has no file marks: it comes from before the code was divided. Put the change into src by hand, or merge it onto a newer version first.');
 if(!body.includes(matchBundle()))stop('The part between the match-bundle marks was changed. It is written in src/match: make the change there.');
 let n=0;const put=(f,t)=>{const u=new URL(f,SRC);if(existsSync(u)&&read(u)===t)return;mkdirSync(dirname(u.pathname),{recursive:true});writeFileSync(u,t);console.log('src/'+f);n++};
 for(const[f,L]of out)if(f.endsWith('.json'))put(f,JSON.stringify(JSON.parse(L.slice(1,L.indexOf(';')).join('\n')),null,1)+'\n');else put(f,L.join('\n').replace(/\n*$/,'')+'\n');put('page.html',keep.join('\n'));
 console.log(n?`${n} file${n>1?'s':''} updated from public/index.html. Now run node scripts/build.mjs`:'Nothing to take over');
}

if(process.argv.includes('--adopt')){adopt();process.exit(0)}
const next=build().replace(/\n*$/,'\n'),done=next+`<!-- built from src: ${sha(next)} -->\n`;
if(done!==old){
 if(process.argv.includes('--check'))stop(byHand?'public/index.html was changed by hand. Run node scripts/build.mjs --adopt to take the change into src, or --force to throw it away.':'src has changed. Run node scripts/build.mjs');
 if(byHand&&stamp&&body!==next&&!process.argv.includes('--force'))stop('public/index.html was changed by hand since it was built. Run node scripts/build.mjs --adopt to take the change into src, or --force to throw it away.');
 writeFileSync(PAGE,done);console.log('public/index.html is built');
}

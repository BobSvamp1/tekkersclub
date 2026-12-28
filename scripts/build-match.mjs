import {readFileSync,writeFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {Script} from 'node:vm';
const html=new URL('../public/index.html',import.meta.url);
const page=readFileSync(html,'utf8');
const modules=[
 'core/Math','core/FixedStep','core/MatchState','core/MatchEngine',
 'animation/Locomotion','animation/FootIK','physics/PlayerPhysics',
 'physics/ContactSolver','physics/BallPhysics','ai/Positioning',
 'gameplay/Strike','gameplay/Dribbling',
 'integration/BroadcastCamera','integration/RendererAdapter','integration/InputAdapter','integration/CareerAdapter'
];
const names=new Set(),parts=[];
for(const path of modules){
 const url=new URL('../src/match/'+path+'.mjs',import.meta.url);
 await import(url);
 const code=readFileSync(url,'utf8');
 // Only named imports from earlier modules and exported function declarations.
 const body=code.replace(/^import \{ ([\w, ]+) \} from '([^']+)';$/gm,(_,ids,source)=>{
  if(!modules.slice(0,modules.indexOf(path)).some(id=>new URL('../src/match/'+id+'.mjs',import.meta.url).href===new URL(source,url).href))throw Error(source);
  for(const name of ids.split(', '))if(!names.has(name))throw Error(name);
  return '';
 }).replace(/^export function (\w+)\(/gm,(_,name)=>{
  if(names.has(name))throw Error('Duplicate '+name);
  names.add(name);
  return 'function '+name+'(';
 });
 parts.push('// src/match/'+path+'.mjs\n'+body.trim());
}
const hash=s=>createHash('sha256').update(s).digest('hex');
const block=/^\/\/ <match-bundle(?: ([a-f0-9]+))?>\n([\s\S]*?)^\/\/ <\/match-bundle>/gm;
const found=[...page.matchAll(block)];
if(found.length!==1)throw Error('Expected one match bundle');
const [[old,digest,previous]]=found;
if(digest?hash(previous)!==digest:previous!=='')throw Error('Inline bundle modified. Move changes to src/match before rebuilding.');
const source=parts.join('\n\n')+'\n';
const next=page.replace(old,()=>'// <match-bundle '+hash(source)+'>\n'+source+'// </match-bundle>');
new Script(next.split('<script>')[1].split('</script>')[0]);
if(next!==page){
 if(process.argv.includes('--check'))throw Error('Run node scripts/build-match.mjs');
 writeFileSync(html,next);
}

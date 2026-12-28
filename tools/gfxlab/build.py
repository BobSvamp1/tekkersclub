import shutil,glob,os
b='/home/claude/gfxlab/';o=b+'dist/';os.makedirs(o,exist_ok=True)
s=open(b+'page.html').read().replace('/*SHADERS*/',open(b+'shaders.js').read());open(o+'index.html','w').write(s)
for f in glob.glob(b+'data/*'):shutil.copy(f,o)
shutil.copy('/home/claude/nyui/bigshoulders.woff',o) if os.path.exists('/home/claude/nyui/bigshoulders.woff') else print('font?')

"""Build single-file copies of every lesson (CSS and scripts inlined) for phones and offline use.
usage: python3 tools/build_standalone.py OUTDIR"""
import re,sys,glob,os
root=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));out=sys.argv[1];os.makedirs(out,exist_ok=True)
asset=lambda n:open(os.path.join(root,'assets',n),encoding='utf8').read()
def links(html,unit):
  html=re.sub(r'(?:\.\./)?u(\d+)/l(\d+)\.html',lambda m:f'JW-Arabic-U{m.group(1)}-L{m.group(2)}.html',html)
  html=re.sub(r"(['\"])l(\d+)\.html",lambda m:f'{m.group(1)}JW-Arabic-U{unit}-L{m.group(2)}.html',html)
  html=html.replace("href:'l'+n+'.html",f"href:'JW-Arabic-U{unit}-L'+n+'.html").replace('<a href="l${n}.html">',f'<a href="JW-Arabic-U{unit}-L${{n}}.html">')
  return html.replace('../index.html','JW-Arabic-Course.html')
for f in sorted(glob.glob(os.path.join(root,'u*','l*.html'))):
  unit=re.search(r'u(\d+)',f).group(1);n=re.search(r'l(\d+)\.html',f).group(1);h=open(f,encoding='utf8').read()
  h=h.replace('<link rel="stylesheet" href="../assets/jw.css">','<style>\n'+asset('jw.css')+'\n</style>')
  h=re.sub(r'<script src="\.\./assets/([\w.]+)"></script>',lambda m:'<script>\n'+asset(m.group(1)).replace('</script>','<\\/script>')+'\n</script>',h)
  open(os.path.join(out,f'JW-Arabic-U{unit}-L{n}.html'),'w',encoding='utf8').write(links(h,unit))
idx=open(os.path.join(root,'index.html'),encoding='utf8').read()
idx=idx.replace('<link rel="stylesheet" href="assets/jw.css">','<style>\n'+asset('jw.css')+'\n</style>')
open(os.path.join(out,'JW-Arabic-Course.html'),'w',encoding='utf8').write(links(idx,'1'))
print('built',len(glob.glob(os.path.join(out,'*.html'))),'files')

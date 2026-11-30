"""Build single-file copies of every lesson (CSS and scripts inlined) for phones and offline use.
usage: python3 tools/build_standalone.py OUTDIR"""
import re,sys,glob,os
root=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));out=sys.argv[1];os.makedirs(out,exist_ok=True)
asset=lambda n:open(os.path.join(root,'assets',n),encoding='utf8').read()
import json
# English for Phases 2–3 (units 7–15): each standalone lesson carries only the entries it uses (tools/en2)
EN={};ENR=[]
if os.path.exists(os.path.join(root,'tools','en2','en2.tsv')):
  for l in open(os.path.join(root,'tools','en2','en2.tsv'),encoding='utf8'):
    if '\t' in l:k,v=l.rstrip('\n').split('\t',1);EN[k]=v
  ENR=[l.rstrip('\n').split('\t',1) for l in open(os.path.join(root,'tools','en2','rules.tsv'),encoding='utf8') if '\t' in l]
  BY=json.load(open(os.path.join(root,'tools','en2','bylesson.json'),encoding='utf8'))
def en_script(key):
  keys=set(BY.get('global',[]))|set(BY.get(key,[]))
  sub={k:EN[k] for k in sorted(keys) if k in EN}
  return '<script>\nJW.EN='+json.dumps(sub,ensure_ascii=False,separators=(',',':')).replace('</','<\\/')+';JW.ENR='+json.dumps(ENR,ensure_ascii=False,separators=(',',':')).replace('</','<\\/')+';\n</script>'
def links(html,unit):
  html=re.sub(r'(?:\.\./)?u(\d+)/l(\d+)\.html',lambda m:f'JW-Arabic-U{m.group(1)}-L{m.group(2)}.html',html)
  html=re.sub(r"(['\"])l(\d+)\.html",lambda m:f'{m.group(1)}JW-Arabic-U{unit}-L{m.group(2)}.html',html)
  html=html.replace("href:'l'+n+'.html",f"href:'JW-Arabic-U{unit}-L'+n+'.html").replace('<a href="l${n}.html">',f'<a href="JW-Arabic-U{unit}-L${{n}}.html">')
  return html.replace('../index.html','JW-Arabic-Course.html')
for f in sorted(glob.glob(os.path.join(root,'u*','l*.html'))):
  unit=re.search(r'u(\d+)',f).group(1);n=re.search(r'l(\d+)\.html',f).group(1);h=open(f,encoding='utf8').read();bil='JW.bilingual(' in h
  h=h.replace('<link rel="stylesheet" href="../assets/jw.css">','<style>\n'+asset('jw.css')+'\n</style>')
  h=re.sub(r'<script src="\.\./assets/([\w.]+)"></script>',lambda m:'<script>\n'+asset(m.group(1)).replace('</script>','<\\/script>')+'\n</script>',h)
  key=f'u{unit}/l{n}.html'
  if EN and 7<=int(unit)<=15 and not bil:
    i=h.index('</script>',h.index('/* ---------- helpers'))+len('</script>');h=h[:i]+'\n'+en_script(key)+h[i:]
  open(os.path.join(out,f'JW-Arabic-U{unit}-L{n}.html'),'w',encoding='utf8').write(links(h,unit))
idx=open(os.path.join(root,'index.html'),encoding='utf8').read()
idx=idx.replace('<link rel="stylesheet" href="assets/jw.css">','<style>\n'+asset('jw.css')+'\n</style>')
open(os.path.join(out,'JW-Arabic-Course.html'),'w',encoding='utf8').write(links(idx,'1'))
print('built',len(glob.glob(os.path.join(out,'*.html'))),'files')

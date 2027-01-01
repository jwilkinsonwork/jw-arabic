#!/usr/bin/env python3
"""Shamela epub (unzipped dir) -> plain text, one page per block, editor footnotes (footnote spans, or text after a ____ rule) and page footers dropped.
usage: python3 -I epub2txt.py DIR OUT.txt"""
import sys,os,re,html
d,out=sys.argv[1],sys.argv[2]
files=[]
for r,_,fs in os.walk(d):
    for f in fs:
        if f.lower().endswith(('.xhtml','.html','.htm')): files.append(os.path.join(r,f))
def key(p):
    m=re.findall(r'\d+',os.path.basename(p)); return (int(m[-1]) if m else -1,p)
files.sort(key=key); res=[]
for p in files:
    s=open(p,encoding='utf8',errors='replace').read()
    b=re.search(r'<body[^>]*>(.*)</body>',s,flags=re.S); s=b.group(1) if b else s
    s=re.sub(r'<span class="footnote-hr">.*?</span>|<span class="footnote">.*?</span>','',s,flags=re.S)   # editor's footnotes
    s=re.sub(r'<div class="center">\s*الجزء:.*?</div>','',s,flags=re.S)                                   # page footer
    s=re.sub(r'<(br|/p|/div|/h\d)[^>]*>','\n',s); s=html.unescape(re.sub(r'<[^>]+>','',s))
    s=re.split(r'\n\s*_{5,}',s)[0]          # drop the footnote block
    res.append(f'# PAGE {os.path.basename(p)}\n'+s.strip())
open(out,'w',encoding='utf8').write('\n'.join(res)); print(len(files),'pages ->',out)
